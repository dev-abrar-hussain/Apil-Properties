"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";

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
const PLAYER_URL = resolveURL("/pcm-player.js");

const wsURL = () => {
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(API_HOST);
  const scheme = isLocal
    ? typeof window !== "undefined" && window.location.protocol === "https:"
      ? "wss://"
      : "ws://"
    : "wss://";
  return `${scheme}${API_HOST}/assistant_stream_live?api_key=${encodeURIComponent(API_KEY)}`;
};

// Audio Settings
const DUCK_GAIN_ACTIVE = 0.0;
const DUCK_GAIN_CANDIDATE = 0.4;
const DUCK_GAIN_IDLE = 1.0;
const DUCK_RC_ATTACK = 0.008;
const DUCK_RC_RELEASE = 0.05;

// Enhanced PCM Player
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
      if (msg?.type==="flush"){ this.queue.length=0; this.pullIndex=0; return; }
      if (msg?.type==="setSeq"){ this.expectedSeq=msg.seq; return; }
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

    // Apply gain
    for(let i=0;i<mono.length;i++) mono[i] *= this.gainMultiplier;

    // Adaptive noise gate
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

    // Send level info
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

// Worklet loader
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

export default function Home() {
  // Refs
  const logEl = useRef(null);
  const statusEl = useRef(null);
  const micFill = useRef(null);
  const dbEl = useRef(null);
  const answerEl = useRef(null);
  // const resultsEl = useRef(null);
  const micStatusEl = useRef(null);

  // States
  const [connected, setConnected] = useState(false);
  const [botSpeaking, setBotSpeaking] = useState(false);
  const [userSpeaking, setUserSpeaking] = useState(false);
  const [fmt, setFmt] = useState({ rate: 24000, channels: 1, fmt: "s16le" });
  const [micGainMultiplier, setMicGainMultiplier] = useState(2.0);
  const [vadDbThreshold, setVadDbThreshold] = useState(-32);
  const [properties, setProperties] = useState([]);

  // Audio context refs
  const wsRef = useRef(null);
  const micCtxRef = useRef(null);
  const workletNodeRef = useRef(null);
  const micStreamRef = useRef(null);
  const micGainNodeRef = useRef(null);
  const playCtxRef = useRef(null);
  const ttsGainRef = useRef(null);
  const playerNodeRef = useRef(null);

  // VAD state refs
  const vadStateRef = useRef("idle");
  const lastDbAboveAtRef = useRef(0);
  const vadEnterAtRef = useRef(0);
  const uttStartAtRef = useRef(0);
  const bytesSinceUttStartRef = useRef(0);
  const currentTtsSeqRef = useRef(-1);
  const expectedTtsSeqRef = useRef(-1);
  const playerModuleLoadedRef = useRef(false);

  // Enhanced VAD settings
  const VAD_MIN_START_MS = 100;
  const VAD_MIN_UTT_MS = 250;
  const VAD_END_TAIL_MS = 200;
  const MIN_PCM_BYTES = 4800;

  const log = useCallback((...args) => {
    const timestamp = new Date().toISOString().split("T")[1].split(".")[0];
    const message = `[${timestamp}] ${args.join(" ")}`;
    console.log(message);
    if (logEl.current) {
      logEl.current.textContent += message + "\n";
      logEl.current.scrollTop = logEl.current.scrollHeight;
    }
  }, []);

  const setStatus = useCallback((txt, pill) => {
    if (statusEl.current) {
      statusEl.current.textContent = txt;
      statusEl.current.className = "";
      if (pill) {
        statusEl.current.innerHTML = `${txt} <span class="pill ${pill}">${pill.toUpperCase()}</span>`;
      }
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
    async (reason = "user_interrupt") => {
      log(`🛑 Stopping audio: ${reason}`);

      if (playCtxRef.current?.state === "running") {
        try {
          await playCtxRef.current.suspend();
        } catch {}
      }

      if (playerNodeRef.current) {
        try {
          playerNodeRef.current.port.postMessage({ type: "flush" });
          setTimeout(
            () => playerNodeRef.current?.port.postMessage({ type: "flush" }),
            1
          );
        } catch {}
      }

      currentTtsSeqRef.current = -1;
      expectedTtsSeqRef.current = -1;

      setTimeout(async () => {
        if (playCtxRef.current?.state === "suspended") {
          try {
            await playCtxRef.current.resume();
          } catch {}
        }
      }, 20);

      duckTo(DUCK_GAIN_IDLE);
      setBotSpeaking(false);
      if (micStatusEl.current)
        micStatusEl.current.textContent = "— ready to listen";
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
        setUserSpeaking(false);
        if (micStatusEl.current)
          micStatusEl.current.textContent = "— ready to listen";
      } else if (newState === "candidate") {
        uttStartAtRef.current = vadEnterAtRef.current;
        bytesSinceUttStartRef.current = 0;
        duckTo(DUCK_GAIN_CANDIDATE);
        setUserSpeaking(true);
        if (micStatusEl.current)
          micStatusEl.current.textContent = "— listening...";
      } else if (newState === "active") {
        duckTo(DUCK_GAIN_ACTIVE);
        setUserSpeaking(true);
        if (micStatusEl.current)
          micStatusEl.current.textContent = "— recording";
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

  const ensurePlayerReady = useCallback(async () => {
    if (!playCtxRef.current) {
      playCtxRef.current = new (window.AudioContext ||
        window.webkitAudioContext)({
        sampleRate: fmt.rate,
      });
      playerModuleLoadedRef.current = false;
    }

    if (!ttsGainRef.current) {
      ttsGainRef.current = playCtxRef.current.createGain();
      ttsGainRef.current.gain.value = DUCK_GAIN_IDLE;
      ttsGainRef.current.connect(playCtxRef.current.destination);
    }

    if (!playerModuleLoadedRef.current) {
      await addWorkletModuleWithFallback(
        playCtxRef.current,
        PLAYER_URL,
        PLAYER_SRC
      );
      playerModuleLoadedRef.current = true;
    }

    if (!playerNodeRef.current) {
      playerNodeRef.current = new AudioWorkletNode(
        playCtxRef.current,
        "pcm-player",
        {
          processorOptions: { channels: fmt.channels },
        }
      );
      playerNodeRef.current.connect(ttsGainRef.current);
    }
  }, [fmt]);

  // Beautiful Property Cards Component
  const PropertyCard = ({ property }) => (
    console.log("Rendering property:", property),
    (
      <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-bold text-gray-800 line-clamp-2">
              {property.title || property.name || "Property"}
            </h3>
            {property.price && (
              <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold ml-4 whitespace-nowrap">
                ${property.price.toLocaleString()}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            {property.bedroom && (
              <div className="flex items-center text-gray-600">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                <span className="text-sm">{property.bedroom} Bedrooms</span>
              </div>
            )}
            {property.category && (
              <div className="flex items-center text-gray-600">
                <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                <span className="text-sm">{property.category}</span>
              </div>
            )}
            {property.city && (
              <div className="flex items-center text-gray-600">
                <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                <span className="text-sm">{property.city}</span>
              </div>
            )}
            {property.community_area && (
              <div className="flex items-center text-gray-600">
                <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></div>
                <span className="text-sm">{property.community_area}</span>
              </div>
            )}
          </div>

          <a
            href={`/${property.slug}`}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
            View Details
          </a>
        </div>
      </div>
    )
  );

  const onMicLevel = useCallback(
    (db) => {
      if (dbEl.current) dbEl.current.textContent = `${db.toFixed(1)} dB`;
      if (micFill.current) {
        micFill.current.style.width = `${Math.max(0, Math.min(100, Math.round(((db + 90) / 90) * 100)))}%`;
      }

      const now = performance.now();

      if (db >= vadDbThreshold) {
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
      vadDbThreshold,
      botSpeaking,
      enterState,
      shouldEOU,
      stopAllAudio,
      send,
      log,
    ]
  );

  const hangup = useCallback(() => {
    stopAllAudio("hangup");
    [workletNodeRef, micGainNodeRef, micCtxRef, playCtxRef].forEach((ref) => {
      try {
        if (ref.current?.disconnect) ref.current.disconnect();
        else if (ref.current?.close) ref.current.close();
      } catch {}
    });
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    wsRef.current?.close();

    // Reset refs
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
    setStatus("Idle");
    enterState("idle");
    setProperties([]);
  }, [stopAllAudio, setStatus, enterState]);

  const startCall = useCallback(async () => {
    if (connected) return;
    setStatus("Requesting mic…", "blue");

    try {
      micStreamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation:
            document.getElementById("echoCancel")?.checked ?? true,
          noiseSuppression:
            document.getElementById("noiseSup")?.checked ?? true,
          autoGainControl: document.getElementById("autoGain")?.checked ?? true,
          channelCount: 1,
          sampleRate: { ideal: 48000 },
          sampleSize: { ideal: 16 },
        },
      });

      micCtxRef.current = new (window.AudioContext ||
        window.webkitAudioContext)();
      if (micCtxRef.current.state === "suspended") {
        await micCtxRef.current.resume().catch(() => {});
      }

      const src = micCtxRef.current.createMediaStreamSource(
        micStreamRef.current
      );
      micGainNodeRef.current = micCtxRef.current.createGain();
      micGainNodeRef.current.gain.value = micGainMultiplier;
      src.connect(micGainNodeRef.current);

      workletNodeRef.current = await createMicWorkletNode(micCtxRef.current);
      micGainNodeRef.current.connect(workletNodeRef.current);

      workletNodeRef.current.port.onmessage = (evt) => {
        const d = evt.data;
        if (d instanceof ArrayBuffer) {
          if (vadStateRef.current !== "idle") {
            bytesSinceUttStartRef.current += d.byteLength;
          }
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(d);
          }
          return;
        }
        if (d?.type === "level") onMicLevel(d.db);
      };

      log("🎤 Mic ready with gain control");
      setStatus("Connecting…", "blue");

      const url = wsURL();
      log("🔗 Connecting:", url);
      wsRef.current = new WebSocket(url);
      wsRef.current.binaryType = "arraybuffer";

      wsRef.current.onopen = () => {
        setConnected(true);
        setStatus("On Call", "green");
        log("📞 Call started");
        send({
          reference_audio:
            document.getElementById("ref")?.value || "happywav.wav",
          language: "en",
        });
      };

      wsRef.current.onclose = (e) => {
        setConnected(false);
        setStatus("Idle");
        log("📞 Call ended", e.code, e.reason || "");
        stopAllAudio("call_ended");
        enterState("idle");
      };

      wsRef.current.onerror = (e) => {
        log("❌ WS error", e?.message || e);
        setStatus("Error", "red");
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
            setFmt(m);
            try {
              await ensurePlayerReady();
            } catch (err) {
              log("❌ ensurePlayerReady failed:", err?.message || err);
            }
            return;
          }

          if (m.type === "tts_start") {
            const seq = m.seq || 0;
            currentTtsSeqRef.current = seq;
            expectedTtsSeqRef.current = seq;

            setBotSpeaking(true);
            if (micStatusEl.current)
              micStatusEl.current.textContent = "— bot speaking";

            try {
              await ensurePlayerReady();
              if (playerNodeRef.current) {
                playerNodeRef.current.port.postMessage({
                  type: "setSeq",
                  seq: seq,
                });
              }
            } catch {}

            duckTo(
              vadStateRef.current === "active"
                ? DUCK_GAIN_ACTIVE
                : vadStateRef.current === "candidate"
                  ? DUCK_GAIN_CANDIDATE
                  : DUCK_GAIN_IDLE
            );
            return;
          }

          if (m.type === "tts_end") {
            const seq = m.seq || 0;
            if (seq === currentTtsSeqRef.current) {
              setBotSpeaking(false);
              if (micStatusEl.current)
                micStatusEl.current.textContent = "— ready to listen";
              if (vadStateRef.current === "idle") duckTo(DUCK_GAIN_IDLE);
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
            setProperties(m.data.properties || []);
            return;
          }

          if (m.type === "llm_text") {
            if (answerEl.current) answerEl.current.textContent = m.text;
            return;
          }

          if (m.type === "error") {
            log("❌ Server error:", m.message);
            setStatus("Error", "red");
            return;
          }

          // Log other control messages
          if (m.type === "style_ready") log("🎵 Voice ready");
          else if (m.type === "rx_info") log(`📡 RX ${m.rate}/${m.fmt}`);
          else if (m.type === "first_speech")
            log(`⚡ First speech: ${m.total}s`);
          else if (m.type === "asr_partial_info") log(`🎙️ ASR: ${m.seconds}s`);
          else if (m.type === "asr_ignored") log(`⚠️ Ignored: "${m.text}"`);
          else log("🎛️ Control:", m.type);

          return;
        }

        // Binary audio
        try {
          if (!playerNodeRef.current) await ensurePlayerReady();

          if (currentTtsSeqRef.current === expectedTtsSeqRef.current) {
            const ab = evt.data.slice(0);
            playerNodeRef.current.port.postMessage(ab, [ab]);
          }
        } catch (e) {
          log("❌ Audio failed:", e?.message || e);
        }
      };
    } catch (err) {
      log("❌ Start failed:", err?.message || err);
      hangup();
    }
  }, [
    connected,
    micGainMultiplier,
    setStatus,
    log,
    onMicLevel,
    ensurePlayerReady,
    duckTo,
    send,
    stopAllAudio,
    enterState,
    hangup,
  ]);

  // Real-time gain updates
  const handleGainChange = useCallback((value) => {
    setMicGainMultiplier(value);
    if (micGainNodeRef.current) {
      micGainNodeRef.current.gain.value = value;
    }
    if (workletNodeRef.current) {
      try {
        workletNodeRef.current.port.postMessage({ type: "setGain", value });
      } catch {}
    }
  }, []);

  // Handle page visibility
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === "visible") {
        try {
          await micCtxRef.current?.resume();
        } catch {}
        try {
          await playCtxRef.current?.resume();
        } catch {}
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-6xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="text-center py-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Enhanced Voice AI Assistant
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Advanced voice assistant with improved sensitivity, real-time gain
            control, and instant audio interruption capabilities
          </p>
        </div>

        {/* Main Controls */}
        <div className="bg-white shadow-xl rounded-2xl p-8 backdrop-blur-sm border border-gray-100">
          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-6 mb-8">
            <button
              onClick={startCall}
              disabled={connected}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-green-600 to-green-700 text-white font-bold text-lg hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl">
              {connected ? "Connected" : "Start Call"}
            </button>

            <button
              onClick={hangup}
              disabled={!connected}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-red-600 to-red-700 text-white font-bold text-lg hover:from-red-700 hover:to-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl">
              End Call
            </button>

            <div
              ref={statusEl}
              className="ml-auto px-6 py-3 rounded-full text-lg font-semibold bg-gray-100 text-gray-700">
              Idle
            </div>
          </div>

          {/* Audio Controls */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6 mb-8">
            <h3 className="text-xl font-bold text-gray-800 mb-6">
              Audio Settings
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Microphone Gain */}
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-gray-700">
                  Microphone Gain:
                  <span className="ml-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-mono">
                    {micGainMultiplier.toFixed(1)}x
                  </span>
                </label>
                <input
                  type="range"
                  min="0.1"
                  max="3.0"
                  step="0.1"
                  value={micGainMultiplier}
                  onChange={(e) => handleGainChange(parseFloat(e.target.value))}
                  className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
              </div>

              {/* Voice Threshold */}
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-gray-700">
                  Voice Threshold:
                  <span className="ml-2 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-mono">
                    {vadDbThreshold} dB
                  </span>
                </label>
                <input
                  type="range"
                  min="-50"
                  max="-15"
                  step="1"
                  value={vadDbThreshold}
                  onChange={(e) => setVadDbThreshold(parseInt(e.target.value))}
                  className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
              </div>
            </div>
          </div>

          {/* Voice & Audio Options */}
          <div className="flex flex-wrap items-center gap-6 mb-8">
            <div className="flex items-center gap-3">
              <label className="font-semibold text-gray-700">Voice:</label>
              <select
                id="ref"
                className="border-2 border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white">
                <option value="happywav.wav">Happy</option>
                <option value="angrywav.wav">Angry</option>
                <option value="sadwav.wav">Sad</option>
              </select>
            </div>

            {[
              { id: "echoCancel", label: "Echo Cancellation" },
              { id: "noiseSup", label: "Noise Suppression" },
              { id: "autoGain", label: "Auto Gain Control" },
            ].map(({ id, label }) => (
              <label
                key={id}
                className="flex items-center gap-2 cursor-pointer">
                <input
                  id={id}
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700 font-medium">
                  {label}
                </span>
              </label>
            ))}
          </div>

          {/* Mic Level Display */}
          <div className="bg-gray-900 rounded-xl p-4">
            <div className="flex items-center gap-6 text-sm">
              <span className="text-gray-300 font-semibold min-w-20">
                Mic Level:
              </span>
              <div className="flex-1 max-w-md h-4 bg-gray-700 rounded-full overflow-hidden">
                <span
                  ref={micFill}
                  className="block h-full w-0 bg-gradient-to-r from-green-400 to-yellow-400 transition-all duration-100"
                />
              </div>
              <code
                ref={dbEl}
                className="text-green-400 min-w-20 font-mono text-sm font-bold">
                -∞ dB
              </code>
              <span
                ref={micStatusEl}
                className="text-gray-300 min-w-32 font-medium">
                — ready to listen
              </span>

              {/* Voice State Indicators */}
              <div className="flex gap-4">
                <div
                  className={`flex items-center gap-2 ${userSpeaking ? "text-green-400" : "text-gray-500"}`}>
                  <div
                    className={`w-2 h-2 rounded-full ${userSpeaking ? "bg-green-400 animate-pulse" : "bg-gray-500"}`}
                  />
                  <span className="text-xs font-semibold">USER</span>
                </div>
                <div
                  className={`flex items-center gap-2 ${botSpeaking ? "text-blue-400" : "text-gray-500"}`}>
                  <div
                    className={`w-2 h-2 rounded-full ${botSpeaking ? "bg-blue-400 animate-pulse" : "bg-gray-500"}`}
                  />
                  <span className="text-xs font-semibold">AI</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Assistant Response */}
        <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Assistant Response
          </h3>
          <div
            ref={answerEl}
            className="bg-gradient-to-r from-blue-50 to-purple-50 border-l-4 border-blue-400 rounded-lg p-6 min-h-20 text-gray-800 font-medium leading-relaxed"
            style={{ whiteSpace: "pre-wrap" }}
          />
        </div>

        {/* Beautiful Property Cards */}
        {properties.length > 0 && (
          <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-100">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">
              Found {properties.length} Properties
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property, index) => (
                <PropertyCard key={index} property={property} />
              ))}
            </div>
          </div>
        )}

        {/* Debug Section */}
        <details className="hidden bg-white shadow-lg rounded-xl border border-gray-100">
          <summary className="p-4 cursor-pointer font-semibold text-gray-700 hover:bg-gray-50 rounded-t-xl transition-colors">
            🔍 Debug Logs & System Information
          </summary>
          <div className="border-t p-4">
            <div className="bg-gray-900 rounded-lg p-4">
              <pre
                ref={logEl}
                className="text-xs text-green-400 font-mono whitespace-pre-wrap overflow-auto max-h-64 leading-relaxed"
              />
            </div>
          </div>
        </details>
      </div>

      {/* Enhanced Styles */}
      <style jsx>{`
        .pill {
          padding: 4px 12px;
          border-radius: 9999px;
          font-size: 12px;
          font-weight: 600;
          margin-left: 8px;
        }
        .pill.green {
          background: #d1fae5;
          color: #065f46;
        }
        .pill.blue {
          background: #dbeafe;
          color: #1e3a8a;
        }
        .pill.red {
          background: #fee2e2;
          color: #991b1b;
        }

        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 24px;
          width: 24px;
          border-radius: 50%;
          background: linear-gradient(135deg, #3b82f6, #1d4ed8);
          cursor: pointer;
          border: 3px solid #ffffff;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
          transition: all 0.2s ease;
        }

        .slider::-webkit-slider-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 16px rgba(59, 130, 246, 0.6);
        }

        .slider::-moz-range-thumb {
          height: 24px;
          width: 24px;
          border-radius: 50%;
          background: linear-gradient(135deg, #3b82f6, #1d4ed8);
          cursor: pointer;
          border: 3px solid #ffffff;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
        }

        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}
