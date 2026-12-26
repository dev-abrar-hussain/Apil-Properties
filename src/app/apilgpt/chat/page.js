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

// Configuration constants
const API_HOST = "apilproperties.com";
const API_KEY = qp("key") || "amlak2025";
const WORKLET_URL = resolveURL(qp("worklet") || "/pcm-worklet.js"); 
const PLAYER_URL = resolveURL(qp("player") || "/pcm-player.js"); 

const wsScheme =
  typeof window !== "undefined" && window.location.protocol === "https:"
    ? "wss://"
    : "ws://";
const wsURL = () => {
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(API_HOST);
  const scheme = isLocal ? wsScheme : "wss://";
  return `${scheme}${API_HOST}/assistant_stream_live?api_key=${encodeURIComponent(API_KEY)}`;
};

const VAD_DB_THRESHOLD = -30;
const VAD_SILENCE_TAILMS = 260;
const DUCK_GAIN_ACTIVE = 0.0;
const DUCK_GAIN_IDLE = 1.0;
const DUCK_RC_ATTACK = 0.015;
const DUCK_RC_RELEASE = 0.09;

// DIAGNOSTIC PCM Player with extensive logging and debugging
const PLAYER_SRC = `
class PCMPlayer extends AudioWorkletProcessor {
  constructor(options){
    super();
    this.channels = (options.processorOptions && options.processorOptions.channels) || 1;
    this.queue = [];
    this.pullIndex = 0;
    
    // Diagnostic variables
    this.totalChunksReceived = 0;
    this.totalSamplesReceived = 0;
    this.totalSamplesPlayed = 0;
    this.playbackStartTime = null;
    this.firstChunkTime = null;
    this.isPlaying = false;
    this.underrunCount = 0;
    this.processCallCount = 0;
    this.lastLogTime = 0;
    
    // Store first few chunks for analysis
    this.firstChunks = [];
    this.maxStoredChunks = 5;
    
    this.port.onmessage = (e) => {
      const msg = e.data;
      const now = currentTime * 1000; // Convert to milliseconds
      
      if (msg && msg.type === "flush") {
        this.port.postMessage({
          type: "diagnostic",
          event: "flush",
          stats: {
            chunksReceived: this.totalChunksReceived,
            samplesReceived: this.totalSamplesReceived,
            samplesPlayed: this.totalSamplesPlayed,
            underruns: this.underrunCount,
            processCalls: this.processCallCount
          }
        });
        
        this.queue.length = 0;
        this.pullIndex = 0;
        this.isPlaying = false;
        this.totalChunksReceived = 0;
        this.totalSamplesReceived = 0;
        this.totalSamplesPlayed = 0;
        this.underrunCount = 0;
        this.processCallCount = 0;
        this.playbackStartTime = null;
        this.firstChunkTime = null;
        this.firstChunks = [];
        return;
      }
      
      if (msg && msg.type === "start_playback") {
        this.isPlaying = true;
        this.playbackStartTime = now;
        this.port.postMessage({
          type: "diagnostic",
          event: "playback_started",
          timestamp: now,
          queueLength: this.queue.length,
          bufferedSamples: this.getTotalBufferedSamples()
        });
        return;
      }
      
      if (msg instanceof ArrayBuffer) {
        const i16 = new Int16Array(msg);
        const out = new Float32Array(i16.length);
        for (let i = 0; i < i16.length; i++) {
          out[i] = i16[i] / 32768;
        }
        
        this.totalChunksReceived++;
        this.totalSamplesReceived += out.length;
        
        if (this.totalChunksReceived === 1) {
          this.firstChunkTime = now;
          this.port.postMessage({
            type: "diagnostic",
            event: "first_chunk",
            timestamp: now,
            chunkSize: out.length,
            firstSamples: Array.from(out.slice(0, 10)) // First 10 samples
          });
        }
        
        // Store first few chunks for analysis
        if (this.firstChunks.length < this.maxStoredChunks) {
          this.firstChunks.push({
            index: this.totalChunksReceived,
            size: out.length,
            timestamp: now,
            firstSamples: Array.from(out.slice(0, 5)),
            rms: Math.sqrt(out.reduce((sum, val) => sum + val * val, 0) / out.length)
          });
        }
        
        this.queue.push(out);
        
        // Auto-start after first chunk (immediate playback for diagnosis)
        if (!this.isPlaying && this.totalChunksReceived === 1) {
          this.isPlaying = true;
          this.playbackStartTime = now;
          this.port.postMessage({
            type: "diagnostic",
            event: "auto_started",
            timestamp: now,
            trigger: "first_chunk"
          });
        }
        
        // Send periodic stats
        if (this.totalChunksReceived % 5 === 0) {
          this.port.postMessage({
            type: "diagnostic",
            event: "chunk_stats",
            chunksReceived: this.totalChunksReceived,
            samplesReceived: this.totalSamplesReceived,
            queueLength: this.queue.length,
            bufferedSamples: this.getTotalBufferedSamples()
          });
        }
      }
    };
  }
  
  getTotalBufferedSamples() {
    let total = 0;
    for (let i = 0; i < this.queue.length; i++) {
      if (i === 0) {
        total += this.queue[i].length - this.pullIndex;
      } else {
        total += this.queue[i].length;
      }
    }
    return total;
  }
  
  process(_in, outs) {
    this.processCallCount++;
    const out = outs[0];
    const frames = out[0].length;
    const now = currentTime * 1000;
    
    // Initialize output with silence
    for (let ch = 0; ch < out.length; ch++) {
      out[ch].fill(0);
    }
    
    // Log every 1000 process calls or when important events happen
    const shouldLog = this.processCallCount % 1000 === 0 || 
                     (this.processCallCount < 100 && this.processCallCount % 10 === 0);
    
    if (!this.isPlaying) {
      if (shouldLog) {
        this.port.postMessage({
          type: "diagnostic",
          event: "waiting_for_playback",
          processCount: this.processCallCount,
          queueLength: this.queue.length
        });
      }
      return true;
    }
    
    if (this.queue.length === 0) {
      this.underrunCount++;
      if (this.underrunCount % 100 === 1) { // Log first and every 100th underrun
        this.port.postMessage({
          type: "diagnostic",
          event: "underrun",
          count: this.underrunCount,
          processCount: this.processCallCount,
          samplesPlayed: this.totalSamplesPlayed
        });
      }
      return true;
    }
    
    let w = 0;
    while (w < frames && this.queue.length > 0) {
      const head = this.queue[0];
      const avail = head.length - this.pullIndex;
      const need = frames - w;
      const take = Math.min(avail, need);
      
      for (let ch = 0; ch < out.length; ch++) {
        out[ch].set(head.subarray(this.pullIndex, this.pullIndex + take), w);
      }
      
      w += take;
      this.pullIndex += take;
      this.totalSamplesPlayed += take;
      
      if (this.pullIndex >= head.length) {
        this.queue.shift();
        this.pullIndex = 0;
      }
    }
    
    // Send detailed diagnostic info periodically
    if (shouldLog) {
      this.port.postMessage({
        type: "diagnostic",
        event: "process_stats",
        processCount: this.processCallCount,
        samplesPlayed: this.totalSamplesPlayed,
        queueLength: this.queue.length,
        underruns: this.underrunCount,
        playbackStartTime: this.playbackStartTime,
        firstChunkTime: this.firstChunkTime,
        timeSinceStart: this.playbackStartTime ? now - this.playbackStartTime : null
      });
    }
    
    return true;
  }
}
registerProcessor("pcm-player", PCMPlayer);
`;

const MIC_WORKLET_SRC = `
class PcmDownsampler{ constructor(srcRate,dstRate=16000,frameMs=20){ this.srcRate=srcRate; this.dstRate=dstRate; this.frameMs=frameMs; this.ratio=srcRate/dstRate; this.srcBuf=new Float32Array(0); this.dstFrameSamples=Math.round(dstRate*frameMs/1000); }
  _append(src){ const tmp=new Float32Array(this.srcBuf.length+src.length); tmp.set(this.srcBuf,0); tmp.set(src,this.srcBuf.length); this.srcBuf=tmp; }
  _genOneFrame(){ const need=Math.ceil(this.dstFrameSamples*this.ratio)+2; if(this.srcBuf.length<need) return null; const out=new Int16Array(this.dstFrameSamples);
    for(let i=0;i<this.dstFrameSamples;i++){ const pos=i*this.ratio; const i0=Math.floor(pos); const i1=Math.min(i0+1,this.srcBuf.length-1); const frac=pos-i0; const s=this.srcBuf[i0]*(1-frac)+this.srcBuf[i1]*frac; const clip=Math.max(-1,Math.min(1,s)); out[i]=Math.round(clip*32767); }
    const consumed=Math.floor(this.dstFrameSamples*this.ratio); this.srcBuf=this.srcBuf.subarray(consumed); return out;
  }
  consume(srcFloats){ this._append(srcFloats); const frames=[]; for(;;){ const f=this._genOneFrame(); if(!f) break; frames.push(f);} return frames; }
}
class PCMWorklet extends AudioWorkletProcessor{
  constructor(){ super(); this.ds=new PcmDownsampler(sampleRate,16000,20); this.mCtr=0; this.mAcc=0; }
  process(inputs){ const input=inputs[0]; if(!input||!input[0]) return true; const ch0=input[0];
    let sumsq=0; for(let i=0;i<ch0.length;i++){ const s=ch0[i]; sumsq+=s*s; }
    const rms=Math.sqrt(sumsq/Math.max(1,ch0.length)); this.mAcc+=rms; if(++this.mCtr>=10){ const avg=this.mAcc/this.mCtr; const db=20*Math.log10(avg+1e-9); this.port.postMessage({type:"level",db}); this.mCtr=0; this.mAcc=0; }
    const frames=this.ds.consume(ch0); for(const f16 of frames){ const ab=f16.buffer.slice(f16.byteOffset,f16.byteOffset+f16.byteLength); this.port.postMessage(ab,[ab]); }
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
    await ctx.audioWorklet.addModule(blobURL);
    URL.revokeObjectURL(blobURL);
    console.log("Worklet loaded:", url, "(via blob)");
    return true;
  } catch (e) {
    console.log(
      "Worklet fetch failed, falling back to inline bundled code:",
      url,
      e?.message || e
    );
    try {
      const blob = new Blob([inlineSrc], { type: "text/javascript" });
      const blobURL = URL.createObjectURL(blob);
      await ctx.audioWorklet.addModule(blobURL);
      URL.revokeObjectURL(blobURL);
      console.log("Worklet loaded from inline bundled code");
      return true;
    } catch (e2) {
      console.log("Inline bundled worklet load failed:", e2?.message || e2);
      return false;
    }
  }
}

async function createMicWorkletNode(ctx) {
  let loaded = await addWorkletModuleWithFallback(
    ctx,
    WORKLET_URL,
    MIC_WORKLET_SRC
  );
  if (!loaded) throw new Error("Mic worklet module could not be loaded");
  try {
    return new AudioWorkletNode(ctx, "pcm-worklet", {
      numberOfInputs: 1,
      numberOfOutputs: 0,
      channelCount: 1,
    });
  } catch (e) {
    console.log(
      "Mic node create failed, forcing inline fallback:",
      e?.message || e
    );
    const blob = new Blob([MIC_WORKLET_SRC], { type: "text/javascript" });
    const blobURL = URL.createObjectURL(blob);
    await ctx.audioWorklet.addModule(blobURL);
    URL.revokeObjectURL(blobURL);
    return new AudioWorkletNode(ctx, "pcm-worklet", {
      numberOfInputs: 1,
      numberOfOutputs: 0,
      channelCount: 1,
    });
  }
}

export default function Home() {
  const logEl = useRef(null);
  const statusEl = useRef(null);
  const micFill = useRef(null);
  const dbEl = useRef(null);
  const answerEl = useRef(null);
  const resultsEl = useRef(null);
  const diagnosticsEl = useRef(null);

  const [connected, setConnected] = useState(false);
  const [botSpeaking, setBotSpeaking] = useState(false);
  const [userTalking, setUserTalking] = useState(false);
  const [dropLateAudio, setDropLateAudio] = useState(false);
  const [fmt, setFmt] = useState({ rate: 24000, channels: 1, fmt: "s16le" });

  const wsRef = useRef(null);
  const micCtxRef = useRef(null);
  const workletNodeRef = useRef(null);
  const micStreamRef = useRef(null);
  const playCtxRef = useRef(null);
  const ttsGainRef = useRef(null);
  const playerNodeRef = useRef(null);
  const lastVoiceAtRef = useRef(0);
  const lastBargeAtRef = useRef(0);
  
  // Diagnostic tracking
  const diagnosticData = useRef({
    ttsStartTime: null,
    firstAudioChunk: null,
    playbackStartTime: null,
    networkTimings: [],
    audioChunks: []
  });

  const log = useCallback((...a) => {
    const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
    const message = `[${timestamp}] ${a.join(" ")}`;
    console.log(message);
    if (logEl.current) {
      logEl.current.textContent += message + "\n";
      logEl.current.scrollTop = logEl.current.scrollHeight;
    }
  }, []);

  const logDiagnostic = useCallback((data) => {
    const timestamp = performance.now();
    const message = `DIAG [${timestamp.toFixed(2)}ms]: ${JSON.stringify(data)}`;
    console.log(message);
    if (diagnosticsEl.current) {
      diagnosticsEl.current.textContent += message + "\n";
      diagnosticsEl.current.scrollTop = diagnosticsEl.current.scrollHeight;
    }
  }, []);

  const setStatus = useCallback((txt, pill) => {
    if (statusEl.current) {
      statusEl.current.textContent = txt;
      statusEl.current.className = "";
      if (pill)
        statusEl.current.innerHTML = `${txt} <span class="pill ${pill}">${pill.toUpperCase()}</span>`;
    }
  }, []);

  const duck = useCallback((on) => {
    if (!ttsGainRef.current || !playCtxRef.current) return;
    const t = playCtxRef.current.currentTime;
    const target = on ? DUCK_GAIN_ACTIVE : DUCK_GAIN_IDLE;
    const tau = on ? DUCK_RC_ATTACK : DUCK_RC_RELEASE;
    ttsGainRef.current.gain.cancelScheduledValues(t);
    ttsGainRef.current.gain.setTargetAtTime(target, t, tau);
  }, []);

  const send = useCallback(
    (cmdObj) => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(JSON.stringify(cmdObj));
        } catch (e) {
          log("WS send error:", e);
        }
      }
    },
    [log]
  );

  const barge = useCallback(
    (reason = "vad") => {
      const t = performance.now();
      if (t - lastBargeAtRef.current < 250) return;
      lastBargeAtRef.current = t;
      send({ cmd: "barge" });
      log(`BARGE → (${reason})`);
      setBotSpeaking(false);
      setDropLateAudio(true);
      try {
        playerNodeRef.current?.port.postMessage({ type: "flush" });
      } catch (e) {
        log("Player flush error:", e);
      }
      duck(true);
    },
    [send, log, duck]
  );

  const renderResults = useCallback((list) => {
    if (!resultsEl.current) return;
    if (!Array.isArray(list) || list.length === 0) {
      resultsEl.current.innerHTML = "<em>No properties to show.</em>";
      return;
    }
    const rows = list
      .map(
        (p) => `
      <tr><td>${p.category || ""}</td><td>${p.bedroom ?? ""}</td><td>${p.city || ""}</td>
          <td>${p.community_area || ""}</td><td>${p.price ? String(p.price) : ""}</td>
          <td>${p.title || p.name || ""}</td></tr>`
      )
      .join("");
    resultsEl.current.innerHTML = `<table border="1" cellspacing="0" cellpadding="6">
      <thead><tr><th>Category</th><th>Beds</th><th>City</th><th>Community</th><th>Price</th><th>Title</th></tr></thead>
      <tbody>${rows}</tbody></table>`;
  }, []);

  const onMicLevel = useCallback(
    (db) => {
      if (dbEl.current) dbEl.current.textContent = `${db.toFixed(1)} dB`;
      if (micFill.current)
        micFill.current.style.width = `${Math.max(0, Math.min(100, Math.round(((db + 90) / 90) * 100)))}%`;

      const now = performance.now();
      if (db >= VAD_DB_THRESHOLD) {
        if (!userTalking) {
          setUserTalking(true);
          if (botSpeaking) {
            duck(true);
            barge("talk-over");
          } else {
            duck(true);
          }
        }
        lastVoiceAtRef.current = now;
        return;
      }
      if (userTalking && now - lastVoiceAtRef.current >= VAD_SILENCE_TAILMS) {
        setUserTalking(false);
        duck(false);
        setDropLateAudio(false);
        send({ cmd: "flush" });
        log("EOU → flush");
      }
    },
    [userTalking, botSpeaking, duck, barge, send, log]
  );

  const ensureOutputGraph = useCallback(async () => {
    if (typeof window === "undefined") return;
    if (!playCtxRef.current)
      playCtxRef.current = new (window.AudioContext ||
        window.webkitAudioContext)({ sampleRate: fmt.rate });
    if (!ttsGainRef.current) {
      ttsGainRef.current = playCtxRef.current.createGain();
      ttsGainRef.current.gain.value = DUCK_GAIN_IDLE;
      ttsGainRef.current.connect(playCtxRef.current.destination);
    }
    if (!playerNodeRef.current) {
      const ok = await addWorkletModuleWithFallback(
        playCtxRef.current,
        PLAYER_URL,
        PLAYER_SRC
      );
      if (!ok) throw new Error("Player worklet failed to load");
      playerNodeRef.current = new AudioWorkletNode(
        playCtxRef.current,
        "pcm-player",
        { processorOptions: { channels: fmt.channels } }
      );
      
      // Enhanced diagnostic message handling
      playerNodeRef.current.port.onmessage = (e) => {
        const data = e.data;
        if (data && data.type === "diagnostic") {
          logDiagnostic(data);
          
          if (data.event === "first_chunk") {
            diagnosticData.current.firstAudioChunk = {
              timestamp: data.timestamp,
              size: data.chunkSize,
              samples: data.firstSamples
            };
            
            const ttsToFirstAudio = data.timestamp - diagnosticData.current.ttsStartTime;
            log(`TIMING: TTS start to first audio chunk: ${ttsToFirstAudio.toFixed(2)}ms`);
          }
          
          if (data.event === "auto_started" || data.event === "playback_started") {
            diagnosticData.current.playbackStartTime = data.timestamp;
            
            if (diagnosticData.current.firstAudioChunk) {
              const audioToPlayback = data.timestamp - diagnosticData.current.firstAudioChunk.timestamp;
              const ttsToPlayback = data.timestamp - diagnosticData.current.ttsStartTime;
              log(`TIMING: First audio to playback start: ${audioToPlayback.toFixed(2)}ms`);
              log(`TIMING: Total TTS to playback start: ${ttsToPlayback.toFixed(2)}ms`);
            }
          }
        }
      };
      
      playerNodeRef.current.connect(ttsGainRef.current);
    }
    return playCtxRef.current;
  }, [fmt, log, logDiagnostic]);

  const hangup = useCallback(() => {
    try {
      playerNodeRef.current?.port.postMessage({ type: "flush" });
    } catch (e) {
      log("Player flush on hangup error:", e);
    }
    try {
      workletNodeRef.current?.disconnect();
    } catch (e) {
      log("Worklet disconnect on hangup error:", e);
    }
    try {
      micCtxRef.current?.close();
    } catch (e) {
      log("MicCtx close on hangup error:", e);
    }
    try {
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
    } catch (e) {
      log("MicStream stop on hangup error:", e);
    }
    try {
      wsRef.current?.close();
    } catch (e) {
      log("WS close on hangup error:", e);
    }

    wsRef.current = null;
    micCtxRef.current = null;
    micStreamRef.current = null;
    workletNodeRef.current = null;
    playCtxRef.current = null;
    ttsGainRef.current = null;
    playerNodeRef.current = null;

    setConnected(false);
    setBotSpeaking(false);
    setUserTalking(false);
    setStatus("Idle");
    
    // Reset diagnostic data
    diagnosticData.current = {
      ttsStartTime: null,
      firstAudioChunk: null,
      playbackStartTime: null,
      networkTimings: [],
      audioChunks: []
    };
  }, [log, setStatus]);

  const startCall = useCallback(async () => {
    if (connected) return;
    setStatus("Requesting mic…", "blue");

    try {
      if (typeof window === "undefined" || !navigator.mediaDevices) {
        throw new Error("MediaDevices not supported in this environment.");
      }

      micStreamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: document.getElementById("echoCancel").checked,
          noiseSuppression: document.getElementById("noiseSup").checked,
          autoGainControl: false,
          channelCount: 1,
        },
      });
      micCtxRef.current = new (window.AudioContext ||
        window.webkitAudioContext)();
      if (micCtxRef.current.state === "suspended")
        await micCtxRef.current
          .resume()
          .catch((e) => log("MicCtx resume failed:", e));

      const src = micCtxRef.current.createMediaStreamSource(
        micStreamRef.current
      );
      workletNodeRef.current = await createMicWorkletNode(micCtxRef.current);
      src.connect(workletNodeRef.current);

      workletNodeRef.current.port.onmessage = (evt) => {
        const d = evt.data;
        if (d instanceof ArrayBuffer) {
          if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(d);
          }
          return;
        }
        if (d && d.type === "level") onMicLevel(d.db);
      };
      log("Mic worklet ready");

      setStatus("Connecting…", "blue");
      wsRef.current = await connectWS(log);

      wsRef.current.onopen = () => {
        setConnected(true);
        setStatus("On Call", "green");
        log("WS open");
        send({
          reference_audio: document.getElementById("ref").value,
          language: "en",
        });
      };
      wsRef.current.onclose = (e) => {
        setConnected(false);
        setBotSpeaking(false);
        setUserTalking(false);
        setStatus("Idle");
        log("WS closed", e.code, e.reason || "");
        try {
          playerNodeRef.current?.port.postMessage({ type: "flush" });
        } catch (e) {
          log("Player flush on close error:", e);
        }
      };
      wsRef.current.onerror = (e) => {
        log("WS error", e?.message || e);
        setStatus("Error", "red");
      };

      wsRef.current.onmessage = async (evt) => {
        const messageTimestamp = performance.now();
        
        if (typeof evt.data === "string") {
          let m;
          try {
            m = JSON.parse(evt.data);
          } catch {
            log("TEXT:", evt.data);
            return;
          }
          if (m.type === "audio_format") {
            setFmt(m);
            log(`Audio format: ${m.rate}Hz, ${m.channels}ch, ${m.fmt}`);
            try {
              await ensureOutputGraph();
            } catch (err) {
              log("ensureOutputGraph failed:", err?.message || err);
            }
            return;
          }
          if (m.type === "tts_start") {
            diagnosticData.current.ttsStartTime = messageTimestamp;
            log(`TTS START at ${messageTimestamp.toFixed(2)}ms`);
            logDiagnostic({
              event: "tts_start",
              timestamp: messageTimestamp,
              environment: window.location.hostname === 'localhost' ? 'localhost' : 'live_server'
            });
            
            setBotSpeaking(true);
            setDropLateAudio(false);
            
            try {
              await ensureOutputGraph();
            } catch (e) {
              log("EnsureOutputGraph on tts_start failed:", e);
            }
            duck(userTalking);
            
            // NO DELAY - immediate playback for diagnosis
            log("Starting immediate playback for diagnostic purposes");
            try {
              playerNodeRef.current?.port.postMessage({ type: "start_playback" });
            } catch (e) {
              log("Start playback error:", e);
            }
            
            return;
          }
          if (m.type === "tts_end") {
            setBotSpeaking(false);
            if (!userTalking) duck(false);
            log("TTS END");
            return;
          }
          if (m.type === "stop_audio") {
            setBotSpeaking(false);
            setDropLateAudio(true);
            log("STOP AUDIO received - flushing current audio but keeping infrastructure");
            
            // FIXED: Only flush current audio, don't destroy the infrastructure
            try {
              playerNodeRef.current?.port.postMessage({ type: "flush" });
            } catch (e) {
              log("Player flush on stop_audio error:", e);
            }
            
            // DON'T destroy the nodes - keep them for next response
            // This was the bug causing "No player node available"
            
            logDiagnostic({
              event: "stop_audio_handled",
              timestamp: performance.now(),
              action: "flushed_but_preserved_nodes"
            });
            
            return;
          }
          if (m.type === "rx_info") {
            log(`RX ${m.rate}/${m.fmt}`);
            return;
          }
          if (m.type === "first_speech") {
            log(
              `FIRST total=${m.total}s llm=${m.llm_first_sentence}s tts=${m.tts_render}s`
            );
            return;
          }
          if (m.type === "asr_final") {
            log(`ASR FINAL [${m.source}]: ${m.text}`);
            return;
          }
          if (m.type === "asr_partial_info") {
            log(`ASR partial seconds=${m.seconds}`);
            return;
          }
          if (m.type === "asr_ignored") {
            log(`ASR IGNORED (${m.reason}): "${m.text}"`);
            return;
          }
          if (m.type === "error") {
            log("Server error:", m.message);
            setStatus("Error", "red");
            return;
          }
          if (m.type === "search_results") {
            log(`SEARCH: found=${m.data.found} (showing ${m.data.count})`);
            log(JSON.stringify(m.data.properties, null, 2));
            renderResults(m.data.properties);
            return;
          }
          if (m.type === "llm_text") {
            if (answerEl.current) answerEl.current.textContent = m.text;
            log("LLM TEXT:", m.text);
            return;
          }
          log("CTRL:", m);
          return;
        }

        // AUDIO DATA HANDLING WITH EXTENSIVE DIAGNOSTICS AND RECOVERY
        if (dropLateAudio) {
          log("DROPPING LATE AUDIO - dropLateAudio flag is true");
          return;
        }
        
        try {
          const audioTimestamp = performance.now();
          const ab = evt.data.slice(0);
          
          // Track audio chunks for analysis
          diagnosticData.current.audioChunks.push({
            timestamp: audioTimestamp,
            size: ab.byteLength,
            timeSinceTtsStart: diagnosticData.current.ttsStartTime ? 
              audioTimestamp - diagnosticData.current.ttsStartTime : null
          });
          
          // Log detailed info for first 10 chunks
          if (diagnosticData.current.audioChunks.length <= 10) {
            const chunkNum = diagnosticData.current.audioChunks.length;
            const timeSinceTts = diagnosticData.current.ttsStartTime ? 
              audioTimestamp - diagnosticData.current.ttsStartTime : 'unknown';
            
            log(`AUDIO CHUNK ${chunkNum}: ${ab.byteLength} bytes, ${timeSinceTts.toFixed(2)}ms after TTS start`);
            
            // Analyze first chunk audio content
            if (chunkNum === 1) {
              const int16 = new Int16Array(ab);
              const samples = Array.from(int16.slice(0, 10));
              const rms = Math.sqrt(int16.reduce((sum, val) => sum + (val/32768) * (val/32768), 0) / int16.length);
              log(`FIRST CHUNK ANALYSIS: samples=${samples.join(',')}, RMS=${rms.toFixed(4)}`);
              
              logDiagnostic({
                event: "first_audio_received",
                timestamp: audioTimestamp,
                size: ab.byteLength,
                samples: samples,
                rms: rms,
                timeSinceTtsStart: timeSinceTts
              });
            }
          }
          
          // CRITICAL: Check if player node exists, try to recover if not
          if (!playerNodeRef.current) {
            log("ERROR: No player node available for audio chunk - attempting recovery");
            
            logDiagnostic({
              event: "audio_recovery_attempt",
              timestamp: performance.now(),
              chunkSize: ab.byteLength,
              hasPlayCtx: !!playCtxRef.current,
              hasTtsGain: !!ttsGainRef.current
            });
            
            try {
              await ensureOutputGraph();
              log("Recovery successful - player node recreated");
              
              // Now try to send the audio chunk
              if (playerNodeRef.current) {
                playerNodeRef.current.port.postMessage(ab, [ab]);
                log("Audio chunk sent after recovery");
              } else {
                log("CRITICAL: Recovery failed - still no player node");
              }
            } catch (e) {
              log("Recovery failed:", e?.message || e);
            }
          } else {
            // Normal case - player node exists
            playerNodeRef.current.port.postMessage(ab, [ab]);
          }
          
        } catch (e) {
          log("Audio push failed:", e?.message || e);
          logDiagnostic({
            event: "audio_push_error",
            timestamp: performance.now(),
            error: e?.message || e,
            hasPlayerNode: !!playerNodeRef.current
          });
        }
      };

      log("Mic + worklet started, diagnostic mode enabled");
    } catch (err) {
      log("Start failed:", err?.message || err);
      hangup();
    }
  }, [
    connected,
    setStatus,
    log,
    logDiagnostic,
    onMicLevel,
    ensureOutputGraph,
    duck,
    userTalking,
    botSpeaking,
    send,
    dropLateAudio,
    hangup,
    renderResults,
  ]);

  // Helper to connect WS
  const connectWS = async (logFunc) => {
    const url = wsURL();
    logFunc("WS try:", url);
    const _ws = new WebSocket(url);
    _ws.binaryType = "arraybuffer";
    return new Promise((resolve, reject) => {
      _ws.onopen = () => {
        logFunc("WS connected:", url);
        resolve(_ws);
      };
      _ws.onerror = (e) => {
        logFunc("WS error", e);
        reject(e);
      };
    });
  };

  // Clear diagnostic logs
  // const clearLogs = useCallback(() => {
  //   if (logEl.current) logEl.current.textContent = "";
  //   if (diagnosticsEl.current) diagnosticsEl.current.textContent = "";
  //   diagnosticData.current = {
  //     ttsStartTime: null,
  //     firstAudioChunk: null,
  //     playbackStartTime: null,
  //     networkTimings: [],
  //     audioChunks: []
  //   };
  // }, []);

  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === "visible") {
        try {
          await micCtxRef.current?.resume();
        } catch (e) {
          log("MicCtx resume on visibility change failed:", e);
        }
        try {
          await playCtxRef.current?.resume();
        } catch (e) {
          log("PlayCtx resume on visibility change failed:", e);
        }
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [log]);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
  <head>
    <title>Assistant Call</title>
  </head>

  <div className="max-w-3xl mx-auto space-y-6">
    {/* Header */}
    <h1 className="text-2xl font-bold text-gray-800">Assistant Call</h1>
    <p className="text-gray-600">
      Start a conversation with your AI assistant. Use the controls below to begin.
    </p>

    {/* Controls */}
    <div className="bg-white shadow rounded-xl p-6 flex flex-wrap items-center gap-3">
      <button
        id="start"
        onClick={startCall}
        disabled={connected}
        className="px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
      >
        ▶ Start Call
      </button>
      <button
        id="stop"
        onClick={hangup}
        disabled={!connected}
        className="px-5 py-2.5 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
      >
        ⏹ Hang Up
      </button>

      <span
        id="status"
        ref={statusEl}
        className="ml-auto text-sm font-medium text-gray-600"
      >
        Idle
      </span>
    </div>

    {/* Settings */}
    <div className="bg-white shadow rounded-xl p-6 flex flex-wrap items-center gap-5">
      <div>
        <label className="font-medium mr-2">Voice:</label>
        <select
          id="ref"
          className="border rounded-lg px-3 py-2 text-sm focus:ring focus:ring-blue-200"
        >
          <option value="happywav.wav" selected>
            happywav.wav
          </option>
          <option value="angrywav.wav">angrywav.wav</option>
          <option value="sadwav.wav">sadwav.wav</option>
        </select>
      </div>

      <label className="flex items-center gap-2">
        <input id="echoCancel" type="checkbox" defaultChecked />
        <span className="text-sm">Echo Cancellation</span>
      </label>

      <label className="flex items-center gap-2">
        <input id="noiseSup" type="checkbox" defaultChecked />
        <span className="text-sm">Noise Suppression</span>
      </label>

      {/* Mic Level */}
      <div className="flex items-center gap-2 ml-auto">
        <span className="text-sm text-gray-600">Mic:</span>
        <div className="w-40 h-2 bg-gray-200 rounded-full overflow-hidden">
          <span
            id="micFill"
            ref={micFill}
            className="block h-full w-0 bg-blue-500 transition-all"
          ></span>
        </div>
        <code id="db" ref={dbEl} className="text-xs text-gray-500">
          -Inf dB
        </code>
      </div>
    </div>

    {/* Assistant Answer */}
    <div
      id="answer"
      ref={answerEl}
      className="bg-blue-50 border border-blue-200 text-gray-800 rounded-lg p-4 text-base shadow-sm"
    ></div>

    <div id="results" ref={resultsEl}></div>
  </div>
</div>

  );
}