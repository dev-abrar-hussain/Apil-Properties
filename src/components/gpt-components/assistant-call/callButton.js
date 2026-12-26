"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";

const qp = (name) => {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get(name);
  return v && v.trim() ? v.trim() : null;
};

const resolveURL = (u) => {
  if (typeof window === "undefined") return u;
  try {
    return new URL(u, window.location.href).toString();
  } catch {
    return u;
  }
};

// Configuration
const API_HOST = "apilproperties.com";
const API_KEY = qp("key") || "amlak2025";
const WORKLET_URL = resolveURL("/pcm-worklet.js");
// const PLAYER_URL = resolveURL("/pcm-player.js");
const MIC_GAIN_MULTIPLIER = 2.0;
const VAD_DB_THRESHOLD = -32;

const wsURL = () => {
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(API_HOST);
  const scheme = isLocal
    ? typeof window !== "undefined" && window.location.protocol === "https:"
      ? "wss://"
      : "ws://"
    : "wss://";
  return `${scheme}${API_HOST}/assistant_stream_live?api_key=${encodeURIComponent(API_KEY)}`;
};

// Enhanced Audio Settings
const DUCK_GAIN_ACTIVE = 0.0;
const DUCK_GAIN_CANDIDATE = 0.4;
const DUCK_GAIN_IDLE = 1.0;
const DUCK_RC_ATTACK = 0.008;
const DUCK_RC_RELEASE = 0.05;

// Audio Playback Configuration (immediate playback like science tutor)
const SAMPLE_RATE = 24000;          // PCM sample rate
const CHANNELS = 1;                 // Mono audio
// const BYTES_PER_SAMPLE = 2;         // 16-bit PCM
// const PCM_RATE_DEFAULT = 24000;     // fallback rate

// Enhanced VAD Settings
const VAD_MIN_START_MS = 100;
const VAD_MIN_UTT_MS = 250;
const VAD_END_TAIL_MS = 200;
const MIN_PCM_BYTES = 4800;

// Simple PCM Player (immediate playback like science tutor)
const PLAYER_SRC = `
class PCMPlayer extends AudioWorkletProcessor {
  constructor(options){ 
    super(); 
    this.channels=(options.processorOptions?.channels)||1; 
    this.queue=[]; 
    this.pullIndex=0; 
    this.currentSeq=-1; 
    this.expectedSeq=-1;
    
    this.port.onmessage = (e)=>{ 
      const msg=e.data;
      if (msg?.type==="flush"){ 
        this.queue.length=0; 
        this.pullIndex=0; 
        return; 
      }
      if (msg?.type==="setSeq"){ this.expectedSeq=msg.seq; return; }
      
      // Handle raw ArrayBuffer (immediate playback)
      if (msg instanceof ArrayBuffer){ 
        const i16=new Int16Array(msg); 
        const out=new Float32Array(i16.length); 
        for(let i=0;i<i16.length;i++) out[i]=i16[i]/32768; 
        this.queue.push(out);
      }
    };
  }
  
  process(_in, outs){ 
    const out=outs[0]; 
    const frames=out[0].length; 
    for(let ch=0;ch<out.length;ch++) out[ch].fill(0);
    
    let w=0; 
    while(w<frames && this.queue.length){ 
      const head=this.queue[0]; 
      const avail=head.length-this.pullIndex; 
      const need=frames-w; 
      const take=Math.min(avail,need);
      
      for(let ch=0;ch<out.length;ch++) {
        out[ch].set(head.subarray(this.pullIndex,this.pullIndex+take), w);
      }
      
      w+=take; 
      this.pullIndex+=take;
      
      if(this.pullIndex>=head.length){ 
        this.queue.shift(); 
        this.pullIndex=0; 
      }
    }
    
    return true;
  }
}
registerProcessor("pcm-player", PCMPlayer);
`;

// Enhanced MIC Worklet
const MIC_WORKLET_SRC = `
class PcmDownsampler{ 
  constructor(srcRate,dstRate=16000,frameMs=20){ 
    this.srcRate=srcRate; 
    this.dstRate=dstRate; 
    this.ratio=srcRate/dstRate; 
    this.dstFrameSamples=Math.round(dstRate*frameMs/1000); 
    this.srcBuf=new Float32Array(0); 
    this.srcLen=0; 
    this.phase=0; 
    this.lpf_y=0; 
    this.lpf_a=this._onePoleAlpha(4000,srcRate); 
  }
  
  _onePoleAlpha(fc,fs){ return 1-Math.exp(-2*Math.PI*fc/fs); }
  
  _ensure(add){ 
    const need=this.srcLen+add; 
    if(need<=this.srcBuf.length) return; 
    const cap=Math.max(need, Math.ceil(this.srcBuf.length*1.5)||2048); 
    const nb=new Float32Array(cap); 
    if(this.srcLen) nb.set(this.srcBuf.subarray(0,this.srcLen)); 
    this.srcBuf=nb; 
  }
  
  _append(src){ this._ensure(src.length); this.srcBuf.set(src,this.srcLen); this.srcLen+=src.length; }
  
  _consumePrefix(n){ 
    if(n<=0) return; 
    if(n>=this.srcLen){ this.srcLen=0; return; } 
    this.srcBuf.copyWithin(0,n,this.srcLen); 
    this.srcLen-=n; 
  }
  
  consume(srcFloatMono){
    this._append(srcFloatMono);
    const out=[]; 
    const needMin=Math.ceil(this.dstFrameSamples*this.ratio)+2;
    
    while(this.srcLen>=needMin){
      const outI16=new Int16Array(this.dstFrameSamples);
      let phase=this.phase;
      
      for(let i=0;i<this.dstFrameSamples;i++){
        const srcPos=phase, i0=srcPos|0, frac=srcPos-i0, i1=(i0+1<this.srcLen)?i0+1:i0;
        let s=this.srcBuf[i0]*(1-frac)+this.srcBuf[i1]*frac;
        this.lpf_y += this.lpf_a * (s - this.lpf_y);
        const clipped=Math.max(-1,Math.min(1,this.lpf_y));
        outI16[i]=(clipped*32767)|0;
        phase += this.ratio;
      }
      
      const consumed=phase|0;
      this._consumePrefix(consumed);
      this.phase=phase-consumed;
      out.push(outI16);
    }
    return out;
  }
}

class PCMWorklet extends AudioWorkletProcessor{
  constructor(){ 
    super(); 
    this.ds=new PcmDownsampler(sampleRate,16000,20); 
    this.mCtr=0; 
    this.mAcc=0; 
    this.noise=0.003; 
    this.gainMultiplier=2.0;
    
    this.port.onmessage = (e) => {
      if (e.data?.type === "setGain") {
        this.gainMultiplier = e.data.value;
      }
    };
  }
  
  process(inputs){
    const input=inputs[0]; 
    if(!input?.[0]) return true;
    
    const chL=input[0]||new Float32Array(128); 
    const chR=input[1];
    let mono=chL; 
    
    if(chR){ 
      const n=Math.min(chL.length,chR.length); 
      mono=new Float32Array(n); 
      for(let i=0;i<n;i++) mono[i]=0.5*(chL[i]+chR[i]); 
    }

    for(let i=0;i<mono.length;i++) mono[i] *= this.gainMultiplier;

    let sumsq=0; 
    for(let i=0;i<mono.length;i++){ 
      const s=mono[i]; 
      sumsq+=s*s; 
    }
    const rms=Math.sqrt(sumsq/Math.max(1,mono.length));
    this.noise = 0.998*this.noise + 0.002*Math.min(rms, this.noise*1.3 + 5e-4);
    const thr = Math.max(this.noise*1.3, 0.002);
    
    for(let i=0;i<mono.length;i++) {
      if (Math.abs(mono[i]) < thr) mono[i]=0;
    }

    this.mAcc+=rms; 
    if(++this.mCtr>=5){ 
      const avg=this.mAcc/this.mCtr; 
      const db=20*Math.log10(avg+1e-9); 
      this.port.postMessage({type:"level",db}); 
      this.mCtr=0; 
      this.mAcc=0; 
    }

    const frames=this.ds.consume(mono);
    for(const f16 of frames){ 
      const ab=f16.buffer.slice(f16.byteOffset,f16.byteOffset+f16.byteLength); 
      this.port.postMessage(ab,[ab]); 
    }
    return true;
  }
}
registerProcessor("pcm-worklet", PCMWorklet);
`;

async function addWorkletModuleWithFallback(ctx, url, inlineSrc) {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const code = await res.text();
    const blob = new Blob([code], { type: "text/javascript" });
    const blobURL = URL.createObjectURL(blob);
    try {
      await ctx.audioWorklet.addModule(blobURL);
    } finally {
      URL.revokeObjectURL(blobURL);
    }
    return true;
  } catch (e) {
    console.log("Worklet fetch failed, using inline code:", e?.message);
    const blob = new Blob([inlineSrc], { type: "text/javascript" });
    const blobURL = URL.createObjectURL(blob);
    try {
      await ctx.audioWorklet.addModule(blobURL);
    } finally {
      URL.revokeObjectURL(blobURL);
    }
    return true;
  }
}

async function createMicWorkletNode(ctx) {
  await addWorkletModuleWithFallback(ctx, WORKLET_URL, MIC_WORKLET_SRC);
  return new AudioWorkletNode(ctx, "pcm-worklet", {
    numberOfInputs: 1,
    numberOfOutputs: 0,
    channelCount: 1,
  });
}

export default function VoiceCall() {
  const router = useRouter();
  const pathname = usePathname();
  const statusEl = useRef(null);
  const micFill = useRef(null);
  const answerEl = useRef(null);
  const resultsEl = useRef(null);

  const [connected, setConnected] = useState(false);
  const [botSpeaking, setBotSpeaking] = useState(false);
  const [userTalking, setUserTalking] = useState(false);
  // const [fmt, setFmt] = useState({ rate: 24000, channels: 1, fmt: "s16le" });
  const [isExpanded, setIsExpanded] = useState(false);
  const [micLevel, setMicLevel] = useState(-90);

  const wsRef = useRef(null);
  const micCtxRef = useRef(null);
  const workletNodeRef = useRef(null);
  const micStreamRef = useRef(null);
  const micGainNodeRef = useRef(null);
  const playCtxRef = useRef(null);
  const ttsGainRef = useRef(null);
  const playerNodeRef = useRef(null);

  const vadStateRef = useRef("idle");
  const lastDbAboveAtRef = useRef(0);
  const vadEnterAtRef = useRef(0);
  const uttStartAtRef = useRef(0);
  const bytesSinceUttStartRef = useRef(0);
  const currentTtsSeqRef = useRef(-1);
  const expectedTtsSeqRef = useRef(-1);
  const playerModuleLoadedRef = useRef(false);
  const botSpeakingRef = useRef(false);
  const lastLogTimeRef = useRef(0);
  const startedSeqSetRef = useRef(new Set());
  const endedSeqSetRef = useRef(new Set());
  const audioStoppingRef = useRef(false);
  const ttsEndTimerRef = useRef(null);

  const log = useCallback((...args) => {
    const timestamp = new Date().toISOString().split("T")[1].split(".")[0];
    const message = `[${timestamp}] ${args.join(" ")}`;
    console.log(message);
  }, []);

  const setStatus = useCallback((txt) => {
    if (statusEl.current) {
      statusEl.current.textContent = txt;
    }
  }, []);

  const duckTo = useCallback((value) => {
    if (!ttsGainRef.current || !playCtxRef.current) return;
    const t = playCtxRef.current.currentTime;
    const tau =
      value < ttsGainRef.current.gain.value ? DUCK_RC_ATTACK : DUCK_RC_RELEASE;
    ttsGainRef.current.gain.cancelScheduledValues(t);
    ttsGainRef.current.gain.setTargetAtTime(value, t, tau);
  }, []);

  const send = useCallback(
    (cmdObj) => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(JSON.stringify(cmdObj));
        } catch (e) {
          log("Send error:", e);
        }
      }
    },
    [log]
  );

  const stopAllAudio = useCallback(
    (reason = "user_interrupt") => {
      const now = Date.now();
      if (now - lastLogTimeRef.current > 1000) {
        log(`🛑 Stopping audio: ${reason}`);
        lastLogTimeRef.current = now;
      }

      // Clear any pending tts_end timer
      if (ttsEndTimerRef.current) {
        clearTimeout(ttsEndTimerRef.current);
        ttsEndTimerRef.current = null;
      }

      // CRITICAL: Invalidate sequence to reject old audio chunks in network pipeline
      expectedTtsSeqRef.current = -1;

      // Science tutor approach: suspend context immediately, then flush
      audioStoppingRef.current = true;

      if (playCtxRef.current && playCtxRef.current.state === 'running') {
        try {
          playCtxRef.current.suspend();
        } catch { }
      }

      // Multiple aggressive flushes
      if (playerNodeRef.current) {
        try {
          playerNodeRef.current.port.postMessage({ type: 'flush' });
          setTimeout(() => playerNodeRef.current?.port.postMessage({ type: 'flush' }), 1);
          setTimeout(() => playerNodeRef.current?.port.postMessage({ type: 'flush' }), 5);
        } catch { }
      }

      // Quick resume
      setTimeout(() => {
        if (playCtxRef.current && playCtxRef.current.state === 'suspended') {
          try {
            playCtxRef.current.resume();
          } catch { }
        }
        audioStoppingRef.current = false;
      }, 20);

      duckTo(DUCK_GAIN_IDLE);
      setBotSpeaking(false);
      botSpeakingRef.current = false;
    },
    [log, duckTo]
  );

  const enterState = useCallback(
    (newState) => {
      if (vadStateRef.current === newState) return;
      vadStateRef.current = newState;
      vadEnterAtRef.current = performance.now();

      if (newState === "idle") {
        duckTo(DUCK_GAIN_IDLE);
        setUserTalking(false);
      } else if (newState === "candidate") {
        uttStartAtRef.current = vadEnterAtRef.current;
        bytesSinceUttStartRef.current = 0;
        duckTo(DUCK_GAIN_CANDIDATE);
        setUserTalking(true);
      } else if (newState === "active") {
        duckTo(DUCK_GAIN_ACTIVE);
        setUserTalking(true);
      }
    },
    [duckTo]
  );

  const shouldEOU = useCallback((now) => {
    const dur = now - uttStartAtRef.current;
    return (
      dur >= VAD_MIN_UTT_MS && bytesSinceUttStartRef.current >= MIN_PCM_BYTES
    );
  }, []);

  const renderResults = useCallback((list) => {
    if (!resultsEl.current) return;
    if (!Array.isArray(list) || list.length === 0) {
      resultsEl.current.innerHTML = "";
      return;
    }

    const cards = list.map((p, i) => `
      <a href="property-detail/${p.slug}" key="${i}" class="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-4 border border-slate-200 hover:border-purple-300 transition-all duration-300 hover:shadow-lg">
        <div class="flex items-start justify-between mb-3">
          <h4 class="font-semibold text-slate-800 text-sm line-clamp-1">${p.title || p.name || 'Property'}</h4>
          <span class="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-700 font-medium">${p.category || 'N/A'}</span>
        </div>
        <div class="space-y-2 text-xs text-slate-600">
          <div class="flex items-center gap-2">
            <svg class="w-3 h-3 text-slate-400" fill="currentColor" viewBox="0 0 20 20"><path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"></path></svg>
            <span>${p.bedroom ?? 'N/A'} Beds • ${p.city || 'N/A'}</span>
          </div>
          ${p.community_area ? `<div class="flex items-center gap-2"><svg class="w-3 h-3 text-slate-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"></path></svg><span>${p.community_area}</span></div>` : ''}
          ${p.price ? `<div class="mt-2 pt-2 border-t border-slate-200"><span class="text-purple-700 font-bold text-sm">${p.price}</span></div>` : ''}
        </div>
      </a>
    `).join('');

    resultsEl.current.innerHTML = `<div class="grid grid-cols-1 gap-3">${cards}</div>`;
  }, []);

  const onMicLevel = useCallback(
    (db) => {
      setMicLevel(db);
      if (micFill.current) {
        micFill.current.style.width = `${Math.max(0, Math.min(100, Math.round(((db + 90) / 90) * 100)))}%`;
      }

      const now = performance.now();

      if (db >= VAD_DB_THRESHOLD) {
        lastDbAboveAtRef.current = now;
        if (vadStateRef.current === "idle") {
          enterState("candidate");
          if (botSpeaking) {
            stopAllAudio("user_started_speaking");
            send({ cmd: "barge" });
          }
        } else if (vadStateRef.current === "candidate") {
          if (now - vadEnterAtRef.current >= VAD_MIN_START_MS) {
            enterState("active");
          }
        }
        return;
      }

      if (vadStateRef.current === "candidate") {
        if (now - lastDbAboveAtRef.current >= 100) {
          enterState("idle");
        }
      } else if (vadStateRef.current === "active") {
        if (now - lastDbAboveAtRef.current >= VAD_END_TAIL_MS) {
          if (shouldEOU(now)) {
            send({ cmd: "flush" });
            log("✅ EOU → flush");
          } else {
            log("⚠️ EOU → skip (too short)");
          }
          enterState("idle");
        }
      }
    },
    [
      botSpeaking,
      enterState,
      shouldEOU,
      stopAllAudio,
      send,
      log,
    ]
  );

  // Ensure AudioWorklet player is ready (simple approach)
  const ensurePlayerReady = useCallback(async () => {
    if (playerNodeRef.current) return;
    if (!playCtxRef.current) {
      playCtxRef.current = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: SAMPLE_RATE });
    }
    if (!ttsGainRef.current) {
      ttsGainRef.current = playCtxRef.current.createGain();
      ttsGainRef.current.gain.value = DUCK_GAIN_IDLE;
      ttsGainRef.current.connect(playCtxRef.current.destination);
    }

    const blob = new Blob([PLAYER_SRC], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    if (!playerModuleLoadedRef.current) {
      try {
        await playCtxRef.current.audioWorklet.addModule(url);
        playerModuleLoadedRef.current = true;
      } catch (err) {
        log("❌ AudioWorklet load failed:", err?.message || err);
        throw err;
      }
    }

    playerNodeRef.current = new AudioWorkletNode(playCtxRef.current, "pcm-player", {
      processorOptions: { channels: CHANNELS }
    });
    playerNodeRef.current.connect(ttsGainRef.current);
  }, [log]);

  const hangup = useCallback(() => {
    stopAllAudio("hangup");
    [workletNodeRef, micGainNodeRef, micCtxRef, playCtxRef].forEach((ref) => {
      try {
        if (ref.current?.disconnect) ref.current.disconnect();
        else if (ref.current?.close) ref.current.close();
      } catch { }
    });
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    wsRef.current?.close();

    [
      wsRef,
      micCtxRef,
      micStreamRef,
      workletNodeRef,
      micGainNodeRef,
      playCtxRef,
      ttsGainRef,
      playerNodeRef,
    ].forEach((ref) => (ref.current = null));

    setConnected(false);
    setBotSpeaking(false);
    setUserTalking(false);
    setStatus("Idle");
    setMicLevel(-90);
    enterState("idle");
  }, [stopAllAudio, setStatus, enterState]);

  const startCall = useCallback(async () => {
    if (connected) return;
    setStatus("Initializing...");

    try {
      micStreamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation:
            document.getElementById("echoCancel")?.checked ?? true,
          noiseSuppression:
            document.getElementById("noiseSup")?.checked ?? true,
          autoGainControl: document.getElementById("autoGain")?.checked ?? false,
          channelCount: 1,
          sampleRate: { ideal: 48000 },
          sampleSize: { ideal: 16 },
        },
      });

      micCtxRef.current = new (window.AudioContext ||
        window.webkitAudioContext)();
      if (micCtxRef.current.state === "suspended") {
        await micCtxRef.current.resume().catch(() => { });
      }

      const src = micCtxRef.current.createMediaStreamSource(
        micStreamRef.current
      );
      micGainNodeRef.current = micCtxRef.current.createGain();
      micGainNodeRef.current.gain.value = MIC_GAIN_MULTIPLIER;
      src.connect(micGainNodeRef.current);

      workletNodeRef.current = await createMicWorkletNode(micCtxRef.current);
      micGainNodeRef.current.connect(workletNodeRef.current);

      workletNodeRef.current.port.onmessage = (evt) => {
        const d = evt.data;
        if (d instanceof ArrayBuffer) {
          if (vadStateRef.current !== "idle") {
            bytesSinceUttStartRef.current += d.byteLength;
          }
          // Always send mic data regardless of playback state
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(d);
          }
          return;
        }
        if (d?.type === "level") onMicLevel(d.db);
      };

      log("🎤 Mic ready");
      setStatus("Connecting...");

      const url = wsURL();
      log("🔗 Connecting:", url);
      wsRef.current = new WebSocket(url);
      wsRef.current.binaryType = "arraybuffer";

      wsRef.current.onopen = () => {
        setConnected(true);
        setStatus("Connected");
        log("📞 Call started");
        send({
          reference_audio:
            document.getElementById("ref")?.value || "happywav.wav",
          language: "en",
        });
      };

      wsRef.current.onclose = (e) => {
        setConnected(false);
        setStatus("Disconnected");
        log("📞 Call ended", e.code, e.reason || "");
        stopAllAudio("call_ended");
        enterState("idle");
      };

      wsRef.current.onerror = (e) => {
        log("❌ WS error", e?.message || e);
        setStatus("Error");
      };

      wsRef.current.onmessage = async (evt) => {
        if (typeof evt.data === "string") {
          let m;
          try {
            m = JSON.parse(evt.data);
          } catch {
            log("📄 TEXT:", evt.data);
            return;
          }

          if (m.type === "audio_format") {
            log(`🔊 Audio format: ${m.rate}Hz, ${m.channels}ch, ${m.fmt}`);
            // setFmt(m);
            try {
              await ensurePlayerReady();
            } catch (err) {
              log("❌ ensurePlayerReady failed:", err?.message || err);
            }
            return;
          }

          if (m.type === "tts_start") {
            const seq = m.seq || 0;

            // Debounce duplicate tts_start
            if (startedSeqSetRef.current.has(seq)) {
              return;
            }
            startedSeqSetRef.current.add(seq);

            try {
              await ensurePlayerReady();

              // CRITICAL: Flush OLD audio completely before accepting new sequence
              playerNodeRef.current?.port.postMessage({ type: 'flush' });
              await new Promise(resolve => setTimeout(resolve, 50)); // Wait for flush to complete

              // NOW set sequence - prevents old chunks from being accepted
              currentTtsSeqRef.current = seq;
              expectedTtsSeqRef.current = seq;

              // Immediate playback start (no jitter buffer wait)
              botSpeakingRef.current = true;
              setBotSpeaking(true);
              log(`🎙️ TTS Start (seq=${seq}) - immediate playback`);
            } catch (err) {
              log("❌ ensurePlayerReady failed:", err?.message || err);
            }
            return;
          }

          if (m.type === "tts_end") {
            const seq = m.seq || 0;

            // Debounce duplicate tts_end
            if (endedSeqSetRef.current.has(seq)) {
              return;
            }
            endedSeqSetRef.current.add(seq);

            if (seq === currentTtsSeqRef.current) {
              log(`🎙️ TTS End (seq=${seq}) - waiting 1.5s for audio to finish`);

              // Backend sends tts_end before audio finishes transmitting
              // Wait 1.5s grace period for AudioWorklet queue to drain
              if (ttsEndTimerRef.current) {
                clearTimeout(ttsEndTimerRef.current);
              }

              ttsEndTimerRef.current = setTimeout(() => {
                if (seq === currentTtsSeqRef.current && botSpeakingRef.current) {
                  log(`✅ Finalized botSpeaking=false after audio drain`);
                  setBotSpeaking(false);
                  botSpeakingRef.current = false;
                  if (vadStateRef.current === "idle") duckTo(DUCK_GAIN_IDLE);
                }
                ttsEndTimerRef.current = null;
              }, 1500);
            }
            return;
          }

          if (m.type === "barge_detected" || m.type === "stop_audio") {
            await stopAllAudio("server_interrupt");
            return;
          }

          if (m.type === "asr_final") {
            await stopAllAudio("new_question");
            log(`✅ ASR: "${m.text}"`);
            return;
          }

          if (m.type === "search_results") {
            log(`🔍 Found ${m.data.found} properties`);
            renderResults(m.data.properties || []);
            return;
          }

          if (m.type === "llm_text") {
            if (answerEl.current) answerEl.current.textContent = m.text;
            return;
          }

          if (m.type === "error") {
            log("❌ Server error:", m.message);
            setStatus("Error");
            return;
          }

          if (m.type === "style_ready") log("🎵 Voice ready");
          else if (m.type === "rx_info") log(`📡 RX ${m.rate}/${m.fmt}`);
          else if (m.type === "first_speech")
            log(`⚡ First speech: ${m.total}s`);
          else if (m.type === "asr_partial_info") log(`🎙️ ASR: ${m.seconds}s`);
          else if (m.type === "asr_ignored") log(`⚠️ Ignored: "${m.text}"`);
          else log("🎛️ Control:", m.type);

          return;
        }

        try {
          const ab = evt.data;

          // CRITICAL: Extract 4-byte sequence prefix from chunk
          if (ab.byteLength < 4) {
            log("⚠️ Audio chunk too small, skipping");
            return;
          }

          const seqView = new DataView(ab, 0, 4);
          const chunkSeq = seqView.getUint32(0, true); // little-endian
          const audioData = ab.slice(4); // Remove 4-byte prefix

          // IMPLICIT TTS START: If we receive a NEW sequence that is higher than expected,
          // assume tts_start arrived late or was missed.
          if (chunkSeq > expectedTtsSeqRef.current) {
            log(`⚠️ Implicit TTS Start (chunkSeq=${chunkSeq} > expected=${expectedTtsSeqRef.current})`);

            // 1. Update sequence tracking immediately
            expectedTtsSeqRef.current = chunkSeq;
            currentTtsSeqRef.current = chunkSeq;

            // 2. Set speaking state
            botSpeakingRef.current = true;
            setBotSpeaking(true);

            // 3. Ensure player is ready and flushed
            try {
              await ensurePlayerReady();
              // Flush any old audio from previous turns
              if (playerNodeRef.current) {
                playerNodeRef.current.port.postMessage({ type: 'flush' });
              }
            } catch (err) {
              log("❌ ensurePlayerReady failed during implicit start:", err?.message || err);
            }
          }

          // VALIDATE: Only play if chunk sequence matches expected sequence
          if (chunkSeq !== expectedTtsSeqRef.current) {
            log(`🚫 Rejecting old audio chunk (seq=${chunkSeq}, expected=${expectedTtsSeqRef.current})`);
            return;
          }

          // Ensure player exists (in case implicit start failed or normal flow missed it)
          if (!playerNodeRef.current) {
            try { await ensurePlayerReady(); } catch (e) { log("❌ Player init failed:", e); return; }
          }

          // Only enqueue if not stopping
          if (playerNodeRef.current && !audioStoppingRef.current) {
            // Send audio without sequence prefix for playback
            playerNodeRef.current.port.postMessage(audioData, [audioData]);
          }
        } catch (e) {
          log("❌ Audio enqueue failed:", e?.message || e);
        }
      };
    } catch (err) {
      log("❌ Start failed:", err?.message || err);
      hangup();
    }
  }, [
    connected,
    setStatus,
    log,
    onMicLevel,
    duckTo,
    send,
    stopAllAudio,
    enterState,
    hangup,
    renderResults,
    ensurePlayerReady,
  ]);

  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === "visible") {
        try {
          await micCtxRef.current?.resume();
        } catch { }
        try {
          await playCtxRef.current?.resume();
        } catch { }
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  if (pathname === "/ai-real-estate-agent") {
    return null;
  }

  return (
    <>
      {/* Premium Floating Button */}
      {!isExpanded && (
        <button
          onClick={() => router.push("/ai-real-estate-agent")}
          className="fixed bottom-4 right-28 group z-50"
        >
          <div className="relative">
            {/* Animated rings */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600 opacity-75 blur-2xl animate-pulse"></div>
            <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 opacity-50 animate-ping"></div>

            {/* Main button */}
            <div className="relative w-20 h-20 bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 rounded-full shadow-2xl flex items-center justify-center transform transition-all duration-300 hover:scale-110 hover:shadow-purple-500/50">
              <div className="absolute inset-0.5 bg-slate-900 rounded-full flex items-center justify-center">
                <svg className="w-9 h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Tooltip */}
          <div className="absolute bottom-24 right-0 bg-slate-900 text-white text-sm px-4 py-2.5 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300 whitespace-nowrap font-medium shadow-xl border border-slate-700">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              Talk to AI Assistant
            </div>
          </div>
        </button>
      )}

      {/* Premium Chat Interface */}
      {isExpanded && (
        <div className="fixed bottom-8 right-8 w-[440px] h-[680px] bg-slate-900 rounded-3xl shadow-2xl border border-slate-700 flex flex-col z-50 max-w-[calc(100vw-4rem)] max-h-[calc(100vh-4rem)] overflow-hidden backdrop-blur-xl">
          {/* Header with gradient */}
          <div className="relative flex items-center justify-between p-6 border-b border-slate-700/50 bg-gradient-to-br from-purple-900/30 via-slate-900 to-blue-900/30">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </div>
                {connected && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-slate-900 animate-pulse"></div>
                )}
              </div>
              <div>
                <h3 className="font-bold text-white text-lg">Voice Assistant</h3>
                <div className="flex items-center gap-2">
                  <span
                    ref={statusEl}
                    className={`text-xs font-medium ${connected ? 'text-green-400' : 'text-slate-400'
                      }`}
                  >
                    {connected ? 'Connected' : 'Idle'}
                  </span>
                  {botSpeaking && (
                    <div className="flex items-center gap-0.5">
                      <div className="w-1 h-3 bg-purple-400 rounded-full animate-pulse"></div>
                      <div className="w-1 h-4 bg-pink-400 rounded-full animate-pulse" style={{ animationDelay: '0.15s' }}></div>
                      <div className="w-1 h-3 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.3s' }}></div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsExpanded(false)}
              className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-all duration-200 border border-slate-700"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-6 overflow-y-auto bg-slate-950/50 space-y-4">
            {/* AI Response */}
            <div className="space-y-3">
              <div className="bg-gradient-to-br from-slate-800/80 to-slate-800/40 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-5 shadow-xl">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z"></path>
                      <path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.599.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z"></path>
                    </svg>
                  </div>
                  <span className="text-sm font-semibold text-slate-300">AI Assistant</span>
                </div>
                <div
                  ref={answerEl}
                  className="text-slate-200 text-sm leading-relaxed min-h-[1.25rem]"
                >
                  I&apos;m ready to assist you with property searches and questions!
                </div>
              </div>

              {/* Property Results */}
              <div
                ref={resultsEl}
                className="space-y-3"
              ></div>
            </div>

            {/* Voice Visualizer */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-5 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0">
                  {userTalking ? (
                    <div className="relative">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center animate-pulse">
                        <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="absolute inset-0 bg-green-500 rounded-xl animate-ping opacity-75"></div>
                    </div>
                  ) : connected ? (
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                      </svg>
                    </div>
                  ) : (
                    <div className="w-10 h-10 bg-slate-700 rounded-xl flex items-center justify-center">
                      <svg className="w-5 h-5 text-slate-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-300">Voice Input</span>
                    <span className="text-xs text-slate-400 font-mono tabular-nums">
                      {micLevel > -90 ? `${micLevel.toFixed(0)} dB` : 'Silent'}
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-900/80 rounded-full overflow-hidden border border-slate-700/50">
                    <div
                      ref={micFill}
                      className={`h-full rounded-full transition-all duration-100 ${userTalking
                        ? 'bg-gradient-to-r from-green-400 via-emerald-500 to-green-600'
                        : 'bg-gradient-to-r from-blue-400 via-purple-500 to-pink-600'
                        }`}
                      style={{ width: '0%' }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Settings & Controls */}
          <div className="p-6 border-t border-slate-700/50 space-y-4 bg-slate-900/80 backdrop-blur-sm">
            {/* Voice & Audio Settings */}
            <div className="flex items-center gap-3">
              <select
                id="ref"
                className="flex-1 text-sm bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-slate-200 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
              >
                <option value="happywav.wav">Happy Voice</option>
                <option value="angrywav.wav">Angry Voice</option>
                <option value="sadwav.wav">Sad Voice</option>
              </select>
            </div>

            {/* Audio Options */}
            <div className="flex items-center gap-4 text-xs">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  id="echoCancel"
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 text-purple-600 bg-slate-800 border-slate-600 rounded focus:ring-purple-500 focus:ring-2"
                />
                <span className="text-slate-300 group-hover:text-white transition-colors">Echo Cancel</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  id="noiseSup"
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 text-purple-600 bg-slate-800 border-slate-600 rounded focus:ring-purple-500 focus:ring-2"
                />
                <span className="text-slate-300 group-hover:text-white transition-colors">Noise Filter</span>
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={startCall}
                disabled={connected}
                className="flex-1 py-3.5 px-5 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed text-white text-sm font-bold shadow-lg hover:shadow-green-500/30 transition-all duration-300 flex items-center justify-center gap-2 transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {connected ? (
                  <>
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                    Live
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Start Call
                  </>
                )}
              </button>
              <button
                onClick={hangup}
                disabled={!connected}
                className="px-5 py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 disabled:from-slate-700 disabled:to-slate-700 disabled:cursor-not-allowed text-white shadow-lg hover:shadow-red-500/30 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
