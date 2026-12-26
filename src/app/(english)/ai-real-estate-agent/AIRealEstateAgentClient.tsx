"use client";

import Image from "next/image";
import { useState, useEffect, useRef, useCallback } from "react";
import { Mic, Keyboard, Volume2, PhoneOff, X, Building, MapPin, Search, Moon, Sun, BedDouble, Bath, Maximize2 } from "lucide-react";

// --- Types & Constants ---
const API_URL = process.env.NEXT_PUBLIC_AI_AGENT_API_URL ?? "https://ai.apilproperties.com";
const AI_AGENT_WS_URL = process.env.NEXT_PUBLIC_AI_AGENT_WS_URL ?? "wss://ai.apilproperties.com/ws";
const DOMAIN_BASE_URL = process.env.NEXT_PUBLIC_DOMAIN_BASE_URL ?? "https://www.apilproperties.com";
const TARGET_RATE = 16000;

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  extra?: string;
  isInterim?: boolean;
}

interface Property {
  name: string;
  image_url?: string;
  display_price?: string;
  price?: string;
  full_location?: string;
  community_area?: string;
  district?: string;
  size_sq_ft?: string;
  size_sqft?: string;
  listing_type?: string;
  status?: string;
  bedrooms?: number;
  bedroom?: number;
  bathrooms?: number;
  bathroom?: number;
  developer?: string;
  detail_url?: string;
  slug?: string;
}

interface AudioQueueSlot {
  id: number;
  buf: AudioBuffer | null;
  ready: boolean;
  isFiller: boolean;
  propHighlight: number;
}

export default function RealEstateLiveAgent() {
  // --- UI States ---
  const [messages, setMessages] = useState<Message[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [isPropsOpen, setIsPropsOpen] = useState(false);
  const [mode, setMode] = useState<'voice' | 'text'>('voice');
  const [callStatus, setCallStatus] = useState<'offline' | 'online' | 'calling' | 'listening' | 'thinking' | 'speaking'>('online');
  const [callActive, setCallActive] = useState(false);
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSeniorMode, setIsSeniorMode] = useState(false);
  const [activeHighlightIndex, setActiveHighlightIndex] = useState(-1);
  const [interimTranscript, setInterimTranscript] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");

  // --- Logic Refs (Non-Reactive state) ---
  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | MediaStreamAudioSourceNode | null>(null);
  const currentPlaybackSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioSlotsRef = useRef<AudioQueueSlot[]>([]);
  const playbackGenerationRef = useRef(0);
  const queueRunningRef = useRef(false);
  const nextSlotIdRef = useRef(0);
  const chatIdRef = useRef<string | null>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const callActiveRef = useRef(false);
  const lastBargeInTimeRef = useRef(0);
  const lastAISpeakingTimeRef = useRef(0);
  const isAISpeakingRef = useRef(false); // Mirrors isAISpeaking state and stays current inside closures.
  const reconnectTimerRef = useRef<number | null>(null);
  const isUnmountingRef = useRef(false);
  const autoStartedRef = useRef(false);

  // --- Scroll to bottom ---
  useEffect(() => {
    const chatContainer = chatScrollRef.current;
    if (!chatContainer) return;

    chatContainer.scrollTo({
      top: chatContainer.scrollHeight,
      behavior: messages.length > 0 || !!interimTranscript ? 'smooth' : 'auto',
    });
  }, [messages, interimTranscript]);

  // --- Theme Sync ---
  useEffect(() => {
    const checkTheme = () => setIsSeniorMode(document.body.classList.contains('senior-mode'));
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // --- WebSocket Management ---
  const connectWS = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    if (reconnectTimerRef.current) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }

    const ws = new WebSocket(`${AI_AGENT_WS_URL}/voice`);
    wsRef.current = ws;

    ws.onopen = () => {
      setCallStatus('online');
      if (chatIdRef.current) {
        ws.send(JSON.stringify({ type: 'set_chat_id', chat_id: chatIdRef.current }));
      }
    };

    ws.onmessage = (e) => {
      if (typeof e.data === 'string') {
        try {
          handleWSMessage(JSON.parse(e.data));
        } catch {
          setCallStatus('offline');
        }
      } else {
        playBinaryPCM(e.data);
      }
    };

    ws.onclose = () => {
      setCallStatus('offline');
      if (isUnmountingRef.current) return;
      reconnectTimerRef.current = window.setTimeout(() => {
        reconnectTimerRef.current = null;
        connectWS();
      }, 2000);
    };

    ws.onerror = () => {
      setCallStatus('offline');
    };
  }, []);

  useEffect(() => {
    connectWS();
    return () => {
      isUnmountingRef.current = true;
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      wsRef.current?.close();
      stopAIAudio();
    };
  }, [connectWS]);

  // Auto-start call on first user interaction (browsers require gesture for mic + AudioContext)
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (autoStartedRef.current || callActiveRef.current) return;
      autoStartedRef.current = true;
      // Remove listeners immediately so it only fires once
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
      // Small delay to let WS settle if still connecting
      setTimeout(() => {
        if (!callActiveRef.current) startCall();
      }, 300);
    };

    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);
    window.addEventListener('touchstart', handleFirstInteraction);

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, []);

  // --- Audio Playback Logic ---
  const getPlaybackCtx = async () => {
    if (!playbackCtxRef.current || playbackCtxRef.current.state === 'closed') {
      playbackCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (playbackCtxRef.current.state === 'suspended') {
      await playbackCtxRef.current.resume();
    }
    return playbackCtxRef.current;
  };

  const stopAIAudio = () => {
    playbackGenerationRef.current++;
    audioSlotsRef.current = [];
    queueRunningRef.current = false;
    nextSlotIdRef.current = 0;
    if (currentPlaybackSourceRef.current) {
      try { currentPlaybackSourceRef.current.stop(); } catch {}
      currentPlaybackSourceRef.current = null;
    }
    isAISpeakingRef.current = false;
    setIsAISpeaking(false);
    if (callActiveRef.current) {
      setIsListening(true);
      setCallStatus('listening');
    }
    setActiveHighlightIndex(-1);
  };

  const playBinaryPCM = async (blob: Blob) => {
    setIsListening(false);
    isAISpeakingRef.current = true;
    setIsAISpeaking(true);

    const slotId = nextSlotIdRef.current++;
    const slot = { id: slotId, buf: null, ready: false, isFiller: false, propHighlight: -1 };
    audioSlotsRef.current.push(slot);

    const myGen = playbackGenerationRef.current;

    try {
      const ab = await blob.arrayBuffer();
      if (playbackGenerationRef.current !== myGen) return;

      const i16 = new Int16Array(ab);
      const f32 = new Float32Array(i16.length);
      for (let i = 0; i < i16.length; i++) f32[i] = i16[i] / 32768.0;

      const ctx = await getPlaybackCtx();
      const audioBuffer = ctx.createBuffer(1, f32.length, 24000);
      audioBuffer.getChannelData(0).set(f32);

      slot.buf = audioBuffer as any;
      slot.ready = true;
      drainQueue(myGen);
    } catch {
      slot.ready = true;
      drainQueue(myGen);
    }
  };

  const playAudioBase64 = (b64Data: string, isFiller: boolean, propHighlight?: number) => {
    setIsListening(false);
    isAISpeakingRef.current = true;
    setIsAISpeaking(true);

    const slotId = nextSlotIdRef.current++;
    const slot = { id: slotId, buf: null, ready: false, isFiller: !!isFiller, propHighlight: propHighlight !== undefined ? propHighlight : -1 };
    audioSlotsRef.current.push(slot);

    const myGen = playbackGenerationRef.current;
    const binary = atob(b64Data);
    const ab = new ArrayBuffer(binary.length);
    const view = new Uint8Array(ab);
    for (let i = 0; i < binary.length; i++) view[i] = binary.charCodeAt(i);

    getPlaybackCtx().then(ctx => {
      ctx.decodeAudioData(ab).then(audioBuffer => {
        if (playbackGenerationRef.current !== myGen) return;
        slot.buf = audioBuffer as any;
        slot.ready = true;
        drainQueue(myGen);
      }).catch(() => {
        if (playbackGenerationRef.current !== myGen) return;
        slot.ready = true;
        drainQueue(myGen);
      });
    });
  };

  const drainQueue = (myGen: number) => {
    if (queueRunningRef.current || playbackGenerationRef.current !== myGen) return;
    if (audioSlotsRef.current.length === 0 || !audioSlotsRef.current[0].ready) return;

    queueRunningRef.current = true;
    playNextSlot(myGen);
  };

  const playNextSlot = async (myGen: number) => {
    if (playbackGenerationRef.current !== myGen) { queueRunningRef.current = false; return; }

    while (audioSlotsRef.current.length > 0 && audioSlotsRef.current[0].ready && !audioSlotsRef.current[0].buf) {
      audioSlotsRef.current.shift();
    }

    if (audioSlotsRef.current.length === 0) {
      queueRunningRef.current = false;
      isAISpeakingRef.current = false;
      setIsAISpeaking(false);
      setActiveHighlightIndex(-1);
      if (callActiveRef.current) {
        setIsListening(true);
        setCallStatus('listening');
      }
      return;
    }

    const slot = audioSlotsRef.current.shift();
    if (!slot || !slot.ready || !slot.buf) {
      queueRunningRef.current = false;
      return;
    }

    const ctx = await getPlaybackCtx();
    if (playbackGenerationRef.current !== myGen) { queueRunningRef.current = false; return; }

    const source = ctx.createBufferSource();
    source.buffer = slot.buf;
    source.connect(ctx.destination);
    source.onended = () => {
      if (playbackGenerationRef.current !== myGen) { queueRunningRef.current = false; return; }
      currentPlaybackSourceRef.current = null;
      playNextSlot(myGen);
    };
    currentPlaybackSourceRef.current = source;
    source.start(0);
    isAISpeakingRef.current = true;
    setIsAISpeaking(true);
    lastAISpeakingTimeRef.current = Date.now();

    if (slot.propHighlight !== undefined && slot.propHighlight !== -1) {
      setActiveHighlightIndex(slot.propHighlight);
      setIsPropsOpen(true);
    }
  };

  // --- Voice Engine ---
  const startCall = async () => {
    if (callActiveRef.current) return;
    callActiveRef.current = true;
    setCallActive(true);
    setCallStatus('calling');
    setIsListening(true);
    setIsProcessing(false);

    try {
      micStreamRef.current = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1, sampleRate: { ideal: 48000 } }
      });

      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }
      const nativeRate = audioContextRef.current.sampleRate;
      const source = audioContextRef.current.createMediaStreamSource(micStreamRef.current);
      sourceNodeRef.current = source;

      processorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);
      processorRef.current.onaudioprocess = (e) => {
        const output = e.outputBuffer.getChannelData(0);
        for (let j = 0; j < output.length; j++) output[j] = 0;

        if (!callActiveRef.current || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

        const inputData = e.inputBuffer.getChannelData(0);
        let samples;
        if (nativeRate === TARGET_RATE) {
          samples = inputData;
        } else {
          const ratio = nativeRate / TARGET_RATE;
          const newLen = Math.floor(inputData.length / ratio);
          samples = new Float32Array(newLen);
          for (let i = 0; i < newLen; i++) samples[i] = inputData[Math.floor(i * ratio)];
        }

        const i16 = new Int16Array(samples.length);
        for (let i = 0; i < samples.length; i++) {
          const s = Math.max(-1, Math.min(1, samples[i]));
          i16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }
        wsRef.current.send(i16.buffer);
      };

      source.connect(processorRef.current);
      processorRef.current.connect(audioContextRef.current.destination);

      // Create and unlock the playback AudioContext while we're still inside the user gesture.
      try {
        const playbackCtx = await getPlaybackCtx();
        // Play a silent buffer to fully unlock playback on Safari/iOS.
        const buffer = playbackCtx.createBuffer(1, 1, 22050);
        const silentSrc = playbackCtx.createBufferSource();
        silentSrc.buffer = buffer;
        silentSrc.connect(playbackCtx.destination);
        silentSrc.start();
      } catch {
        // Ignore unlock failures; the existing call state handling is enough.
      }

      setCallStatus('listening');
    } catch {
      callActiveRef.current = false;
      setCallActive(false);
      setIsListening(false);
      setCallStatus(wsRef.current?.readyState === WebSocket.OPEN ? 'online' : 'offline');
    }
  };

  const endCall = () => {
    callActiveRef.current = false;
    setCallActive(false);
    setIsListening(false);
    setIsProcessing(false);
    setCallStatus(wsRef.current?.readyState === WebSocket.OPEN ? 'online' : 'offline');
    stopAIAudio();
    setInterimTranscript(null);

    processorRef.current?.disconnect();
    processorRef.current = null;
    sourceNodeRef.current?.disconnect();
    sourceNodeRef.current = null;
    micStreamRef.current?.getTracks().forEach(t => t.stop());
    micStreamRef.current = null;
    audioContextRef.current?.close().catch(() => {});
    audioContextRef.current = null;
  };

  const triggerBargeIn = () => {
    // Use the ref here because state can be stale inside closures.
    const recentlySpoke = (Date.now() - lastAISpeakingTimeRef.current) < 800;
    if (!isAISpeakingRef.current && !recentlySpoke) return;

    const now = Date.now();
    if (now - lastBargeInTimeRef.current < 300) return;
    lastBargeInTimeRef.current = now;

    stopAIAudio();
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'barge_in' }));
    }
  };

  // --- Message Handling ---
  const handleWSMessage = (msg: any) => {
    switch (msg.type) {
      case 'user_text':
        setInterimTranscript(null);
        setIsProcessing(false);
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', text: (msg.text || '').replace(/-/g, ' ') }]);
        if (callActiveRef.current) {
          setCallStatus('thinking');
        }
        break;
      case 'ai_text':
        setIsProcessing(false);
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', text: (msg.text || '').replace(/-/g, ' ') }]);
        if (msg.chat_id) chatIdRef.current = msg.chat_id;
        if (callActiveRef.current && !isAISpeakingRef.current) {
          setIsListening(true);
          setCallStatus('listening');
        }
        break;
      case 'ai_audio':
        playAudioBase64(msg.data, !!msg.is_filler, msg.prop_highlight);
        break;
      case 'interim_transcript':
        setInterimTranscript(msg.text);
        if (msg.text && msg.text.trim() && isAISpeakingRef.current) {
          const now = Date.now();
          if (now - lastBargeInTimeRef.current > 500) {
            triggerBargeIn(); // triggerBargeIn owns its own debounce (300ms)
          }
        }
        break;
      case 'highlight_property':
        if (typeof msg.index === 'number') {
          setActiveHighlightIndex(msg.index);
          if (msg.index >= 0) {
            setIsPropsOpen(true);
          }
        }
        break;
      case 'properties':
        if (msg.properties && msg.properties.length > 0) {
          setProperties(msg.properties);
          setIsPropsOpen(true);
        } else if (msg.did_search) {
          setProperties([]);
        }
        break;
      case 'barge_in_ack':
        stopAIAudio();
        break;
      case 'status':
        if (msg.status === 'transcribing') {
          setIsProcessing(false);
          if (callActiveRef.current) {
            setIsListening(false);
          }
        }
        if (msg.status === 'thinking') {
          setIsProcessing(true);
          setIsListening(false);
          setCallStatus('thinking');
        }
        if (msg.status === 'speaking') {
          setIsProcessing(false);
          setIsListening(false);
          setCallStatus('speaking');
        }
        if (msg.status === 'ready') {
          setIsProcessing(false);
          if (!isAISpeakingRef.current && callActiveRef.current) {
            setIsListening(true);
            setCallStatus('listening');
          }
        }
        break;
      case 'error':
        setIsProcessing(false);
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', text: "Error: " + msg.message }]);
        if (callActiveRef.current) {
          setIsListening(true);
          setCallStatus('listening');
        }
        break;
    }
  };

  const handleSendText = async () => {
    const text = inputText.trim();
    if (!text) return;
    setInputText("");
    
    if (isAISpeakingRef.current) triggerBargeIn();
    setIsProcessing(true);

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'text', text: text }));
    } else {
      try {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', text: text }]);
        const res = await fetch(`${API_URL}/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: text, chat_id: chatIdRef.current }),
        });
        if (res.ok) {
          const data = await res.json();
          chatIdRef.current = data.chat_id || chatIdRef.current;
          setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', text: data.response }]);
        }
      } catch {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', text: "Connection error." }]);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const formatPrice = (p: Property) => {
    let priceStr = p.display_price || 'Price on request';
    if ((!priceStr || priceStr === 'Price on request') && p.price) {
      try {
        const n = parseFloat(p.price);
        if (n >= 1_000_000) priceStr = 'AED ' + (n / 1_000_000).toFixed(2).replace(/\.?0+$/, '') + 'M';
        else if (n >= 1_000) priceStr = 'AED ' + Math.round(n).toLocaleString();
        else priceStr = 'AED ' + p.price;
      } catch { priceStr = 'AED ' + p.price; }
    }
    return priceStr;
  };

  const openPropertyInNewTab = (property: Property) => {
    const fallbackUrl = property.slug ? `${DOMAIN_BASE_URL}/property-detail/${property.slug}` : null;
    const rawPropertyUrl = property.detail_url || fallbackUrl;
    if (!rawPropertyUrl) return;

    const normalizedPropertyUrl = rawPropertyUrl.replace(
      /^https?:\/\/(?:www\.)?apilproperties\.com/i,
      'https://www.apilproperties.com'
    );

    window.open(normalizedPropertyUrl, '_blank', 'noopener,noreferrer');
  };

  const propertyLocation = (property: Property) =>
    property.full_location || [property.community_area, property.district].filter(Boolean).join(', ') || 'Dubai, UAE';

  return (
    <div id="agent-wrapper" className={`agent-wrapper bg-[#f4f7fa] text-[#1a1a24] h-[calc(100dvh-132px)] min-h-[520px] overflow-hidden antialiased relative
        ${isSeniorMode ? 'bg-[#05050a] text-[#eeeef5]' : ''}`}>
      
      {/* Ambient background orbs */}
      <div className="fixed top-[-20vh] left-[-15vw] w-[55vw] h-[55vw] bg-[radial-gradient(circle,rgba(147,51,234,0.07)_0%,transparent_70%)] pointer-events-none z-0"></div>
      <div className="fixed bottom-[-20vh] right-[-10vw] w-[45vw] h-[45vw] bg-[radial-gradient(circle,rgba(201,168,76,0.05)_0%,transparent_70%)] pointer-events-none z-0"></div>

      <div className={`app grid grid-rows-[68px_minmax(0,1fr)] h-full min-h-0 overflow-hidden relative z-10 transition-[grid-template-columns] duration-[380ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${isPropsOpen ? 'grid-cols-[1fr_380px]' : 'grid-cols-[1fr_0px]'}`}>
        
        {/* Header */}
        <div className={`header col-span-full px-8 flex items-center justify-between bg-white/90 border-b border-black/5 shadow-sm backdrop-blur-[20px] saturate-[1.4] relative z-10
            ${isSeniorMode ? 'bg-[rgba(8,8,15,0.85)] border-white/5 shadow-none' : ''}`}>
          <div className="flex items-center gap-4">
            <div className={`w-[1px] h-5 bg-black/10 hidden sm:block ${isSeniorMode ? 'bg-white/10' : ''}`}></div>
            <div className={`text-[0.72rem] text-[#64748b] tracking-wider hidden md:block font-bold ${isSeniorMode ? 'text-[#9898b8]' : ''}`}>REAL ESTATE AI AGENT</div>
          </div>

            {/* Theme toggle + right controls */}
            <div className="flex items-center gap-3">
              <div className={`flex gap-[2px] bg-[#f1f3f6] p-[3px] rounded-lg border border-black/5 ${isSeniorMode ? 'bg-[#0e0e18] border-white/5' : ''}`}>
                <button 
                    type="button"
	                  className={`px-3 py-[0.32rem] rounded-md text-[0.7rem] font-medium transition-all duration-200 tracking-wide flex items-center gap-1
	                    ${mode === 'voice' ? 'bg-gradient-to-br from-[#9333ea] to-[#7e22ce] text-white shadow-[0_2px_8px_rgba(147,51,234,0.3)]' : `text-[#64748b] ${isSeniorMode ? 'text-[#9898b8]' : ''}`}`}
	                  onClick={() => { setMode('voice'); if (callActive) endCall(); }}
	                >
                  <Mic size={12} /> Voice
                </button>
                <button 
                    type="button"
	                  className={`px-3 py-[0.32rem] rounded-md text-[0.7rem] font-medium transition-all duration-200 tracking-wide flex items-center gap-1
	                    ${mode === 'text' ? 'bg-gradient-to-br from-[#9333ea] to-[#7e22ce] text-white shadow-[0_2px_8px_rgba(147,51,234,0.3)]' : `text-[#64748b] ${isSeniorMode ? 'text-[#9898b8]' : ''}`}`}
	                  onClick={() => { setMode('text'); if (callActive) endCall(); }}
	                >
                  <Keyboard size={12} /> Text
                </button>
              </div>

              {/* Theme toggle */}
              <button
                type="button"
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95
                  ${isSeniorMode 
                    ? 'bg-[#1a1a2e] border-white/10 text-[#c084fc] hover:border-[rgba(192,132,252,0.4)]' 
                    : 'bg-[#f1f3f6] border-black/5 text-[#64748b] hover:border-[rgba(147,51,234,0.4)] hover:text-[#9333ea]'}`}
                title="Toggle dark/light mode"
                onClick={() => document.body.classList.toggle('senior-mode')}
              >
                {isSeniorMode ? <Sun size={14} /> : <Moon size={14} />}
              </button>

              <div className={`flex items-center gap-[0.4rem] bg-[rgba(46,213,115,0.08)] border border-[rgba(46,213,115,0.18)] rounded-full px-[0.8rem] py-[0.28rem] text-[0.7rem] font-medium text-[#2ed573]`} id="status-pill">
                <div className={`w-[6px] h-[6px] rounded-full bg-[#2ed573] shadow-[0_0_8px_#2ed573] ${callStatus !== 'offline' ? 'animate-pulse' : 'bg-red-500 shadow-red-500 animate-none'}`}></div>
                <span>{callStatus === 'offline' ? 'Reconnecting...' : 'Online'}</span>
              </div>
            </div>
        </div>

        {/* Left: Chat panel */}
        <div className={`chat-panel flex flex-col min-h-0 h-full border-r border-black/5 bg-[#f8fafc] overflow-hidden relative
            ${isSeniorMode ? 'bg-[#08080f] border-white/5' : ''}`}>
          <div ref={chatScrollRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-5 flex flex-col gap-[1rem] scroll-smooth custom-scrollbar w-full">
            {messages.length === 0 && !interimTranscript && (
              <div className="flex-1 flex flex-col items-center justify-center gap-[1rem] text-center p-8">
                <div className={`w-[76px] h-[76px] rounded-full bg-gradient-to-br from-[#ffffff] to-[#f1f3f6] flex items-center justify-center text-[1.9rem] border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.05)] relative ${isSeniorMode ? 'from-[#1a1a2e] to-[#0e0e18] border-[rgba(147,51,234,0.25)] shadow-[0_0_24px_rgba(147,51,234,0.08)]' : ''}`}>
                  <Volume2 className="text-[#9333ea]" />
                  <div className={`absolute inset-[-4px] rounded-full border border-purple-500/5 ${isSeniorMode ? 'border-[rgba(147,51,234,0.12)]' : ''}`}></div>
                </div>
                <h3 className={`text-[1rem] font-bold tracking-tight text-[#111827] ${isSeniorMode ? 'text-white' : ''}`}>Hi, I&apos;m Rizwan</h3>
                <p className={`text-[0.8rem] text-[#64748b] max-w-[240px] leading-[1.7] ${isSeniorMode ? 'text-[#9898b8]' : ''}`}>Your personal assistant. Ask me about apartments, villas, off-plan projects and more.</p>
              </div>
            )}
            
            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col max-w-[96%] sm:max-w-[92%] animate-msgIn mb-3 ${msg.role === 'user' ? 'self-end items-end' : 'self-start items-start'}`}>
                <div className={`p-[0.8rem_1.2rem] rounded-2xl leading-[1.6] text-[0.9375rem] font-medium shadow-[0_2px_8px_rgba(0,0,0,0.04)]
                  ${msg.role === 'user' 
                    ? 'bg-gradient-to-br from-[#9333ea] to-[#7e22ce] rounded-br-sm text-white shadow-[0_4px_15px_rgba(147,51,234,0.25)]' 
                    : `bg-white border border-[#e2e8f0] text-[#1e293b] rounded-bl-sm ${isSeniorMode ? 'bg-[#12101e] border-[#9333ea]/20 text-[#f8fafc] shadow-none' : ''}`
                  }`}>
                  {msg.text}
                </div>
                {msg.extra && <div className="text-[0.65rem] text-[#9898b8] mt-1 px-[6px]">{msg.extra}</div>}
              </div>
            ))}

            {interimTranscript && (
              <div className="flex flex-col max-w-[96%] sm:max-w-[92%] self-end items-end mb-3 opacity-60 italic text-[0.9375rem]">
                {interimTranscript}
              </div>
            )}

            {isProcessing && (
               <div className="flex flex-col max-w-[96%] sm:max-w-[92%] self-start items-start mb-3">
                 <div className={`bg-white border border-[#e2e8f0] rounded-2xl rounded-bl-sm p-[0.8rem_1.2rem] shadow-sm ${isSeniorMode ? 'bg-[#12101e] border-[#9333ea]/20 shadow-none' : ''}`}>
                   <div className="flex gap-1 items-center py-1">
                      <span className="w-[7px] h-[7px] bg-[#c084fc] rounded-full animate-bounce opacity-80" style={{animationDelay:'-0.32s'}}></span>
                      <span className="w-[7px] h-[7px] bg-[#c084fc] rounded-full animate-bounce opacity-80" style={{animationDelay:'-0.16s'}}></span>
                      <span className="w-[7px] h-[7px] bg-[#c084fc] rounded-full animate-bounce opacity-80"></span>
                   </div>
                 </div>
               </div>
            )}
          </div>

          {/* Input area */}
          <div className={`shrink-0 p-[0.9rem_1rem_1rem] bg-white/95 border-t border-black/5 backdrop-blur-[12px] ${isSeniorMode ? 'bg-[rgba(8,8,15,0.9)] border-white/5' : ''}`}>
            <div className={`flex items-center gap-2 bg-[#f1f3f6] border border-black/5 rounded-[24px] p-[0.35rem_0.4rem_0.35rem_1.1rem] transition-all duration-200 focus-within:border-[rgba(147,51,234,0.35)] focus-within:shadow-[0_0_0_3px_rgba(147,51,234,0.08)] ${isSeniorMode ? 'bg-[#0e0e18] border-white/10' : ''}`}>
              
              {mode === 'voice' ? (
                <>
                  <button 
                    type="button"
                    aria-label={isAISpeaking ? 'Interrupt assistant voice playback' : callActive ? 'End voice session' : 'Start voice session'}
                    className={`w-[38px] h-[38px] rounded-full border-none flex items-center justify-center cursor-pointer transition-all duration-150 hover:scale-110 active:scale-95 shrink-0 bg-gradient-to-br from-[#9333ea] to-[#7e22ce] text-white shadow-[0_2px_12px_rgba(147,51,234,0.35)]
                      ${isAISpeaking ? 'from-[#06b6d4] to-[#0891b2] animate-pulseMic' : ''}
                      ${callActive ? 'from-[#ff4757] to-[#c0392b] animate-pulseMic' : ''}`}
                    onClick={() => {
                      if (isAISpeaking) triggerBargeIn();
                      else if (callActive) endCall();
                      else startCall();
                    }}
                  >
                    {isProcessing ? <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" /> : 
                     isAISpeaking ? <Volume2 size={16} /> : 
                     callActive ? <PhoneOff size={16} /> : <Mic size={16} />}
                  </button>
                  <div className="flex-1 flex items-center justify-center gap-[3px] h-6">
                    {isListening ? (
                      [0,0.1,0.2,0.3,0.4].map(d => <div key={d} className="w-[3px] bg-[#9333ea] rounded-[2px] animate-wave h-3.5" style={{animationDelay:`${d}s`}}></div>)
                    ) : isAISpeaking ? (
                      <div className="text-[#9898b8] text-[0.82rem] text-center">AI is speaking... tap to interrupt</div>
                    ) : isProcessing ? (
                      <div className="text-[#9898b8] text-[0.82rem] text-center">Processing...</div>
                    ) : callActive ? (
                      <div className="text-[#9898b8] text-[0.82rem] text-center">Voice session is live. Speak naturally or tap to end.</div>
                    ) : (
                      <div className="text-[#9898b8] text-[0.82rem] text-center">Tap the mic, or interact anywhere once to connect.</div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <input 
                    type="text" 
                    placeholder="Ask about properties..." 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendText()}
                    className={`flex-1 bg-transparent border-none outline-none text-[0.875rem] font-inherit ${isSeniorMode ? 'text-[#eeeef5]' : 'text-[#1a1a24]'}`} 
                  />
                  <button 
                    type="button"
                    aria-label="Send property search query"
                    className="w-[38px] h-[38px] rounded-full border-none flex items-center justify-center cursor-pointer transition-all duration-150 hover:scale-110 active:scale-95 shrink-0 bg-gradient-to-br from-[#9333ea] to-[#7e22ce] text-white shadow-[0_2px_10px_rgba(147,51,234,0.3)]"
                    onClick={handleSendText}
                  >
                    <Search size={16} className="-rotate-90" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Properties panel */}
        <div className={`flex flex-col h-full min-h-0 bg-white border-l border-black/5 transition-all duration-[380ms] ease-[cubic-bezier(0.4,0,0.2,1)] overflow-hidden
            ${isSeniorMode ? 'bg-[#05050a] border-white/5' : ''}`}>
          <div className={`flex items-center justify-between p-[1.1rem_1.25rem_0.9rem_1.75rem] border-b border-black/5 shrink-0 bg-white backdrop-blur-[12px] ${isSeniorMode ? 'bg-[#05050a] border-white/5' : ''}`}>
            <div className="flex items-center gap-[0.65rem]">
              <span className={`text-[0.72rem] font-bold text-[#64748b] uppercase tracking-[0.12em] ${isSeniorMode ? 'text-[#9898b8]' : ''}`}>Property Suggestions</span>
              {properties.length > 0 && <span className="text-[0.68rem] font-black bg-[#9333ea]/10 text-[#9333ea] border border-[#9333ea]/15 rounded-full px-[10px] py-[3px] tracking-wide">{properties.length} found</span>}
            </div>
            <button className={`w-8 h-8 rounded-full border border-black/5 bg-[#f1f3f6] text-[#64748b] flex items-center justify-center cursor-pointer transition-all hover:bg-red-500/10 hover:text-red-500 ${isSeniorMode ? 'bg-[#1a1a2e] border-white/10 text-[#9898b8]' : ''}`} onClick={() => setIsPropsOpen(false)}>
              <X size={14} />
            </button>
          </div>
          
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-[1.25rem_1.5rem_2rem] custom-scrollbar">
            {properties.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center gap-4 text-center p-12">
                <Building size={80} className="text-[#9333ea] opacity-20" />
                <p className={`text-[0.8rem] text-[#9898b8] opacity-70 leading-[1.7] max-w-[280px]`}>Ask about properties and I&apos;ll show you the best matches here.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                  {properties.map((p, idx) => (
                    <div 
                      key={idx} 
                      className={`group bg-white border rounded-2xl overflow-hidden transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1 cursor-pointer animate-propIn flex flex-col
                        ${isSeniorMode ? 'bg-[#12101e] border-white/5 hover:border-[#9333ea]/30' : 'border-black/5 hover:border-[#9333ea]/20'}
                        ${activeHighlightIndex === idx 
                          ? 'border-[#9333ea] shadow-[0_0_20px_rgba(147,51,234,0.3)] -translate-y-1' 
                          : ''}`}
                      style={{ animationDelay: `${idx * 0.04}s` }}
                      role="button"
                      tabIndex={0}
                      aria-label={`Open listing for ${p.name}`}
                      onClick={() => openPropertyInNewTab(p)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          openPropertyInNewTab(p);
                        }
                      }}
                    >
                      
                      <div className="relative overflow-hidden h-44 bg-[#f1f3f6] flex-shrink-0">
                        {p.image_url ? (
                          <Image
                            src={p.image_url}
                            alt={p.name}
                            fill
                            sizes="(max-width: 1024px) 100vw, 380px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><Building size={32} className="opacity-10" /></div>
                        )}
                        {/* Overlay gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-60" />
                        {/* Badges */}
                        <div className="absolute bottom-3 left-3 flex gap-1.5">
                          {p.listing_type && (
                            <span className="px-2 py-0.5 rounded-md text-[0.6rem] font-extrabold uppercase bg-white/90 text-[#9333ea] shadow-sm backdrop-blur-sm tracking-wider">
                              {p.listing_type}
                            </span>
                          )}
                          {p.status && (
                            <span className="px-2 py-0.5 rounded-md text-[0.6rem] font-extrabold uppercase bg-[#9333ea]/90 text-white shadow-sm backdrop-blur-sm tracking-wider">
                              {p.status}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Card body */}
                      <div className="p-4 flex flex-col gap-1.5 flex-1">
                        <div className={`text-[0.95rem] font-extrabold truncate tracking-tight ${isSeniorMode ? 'text-white' : 'text-[#111827]'}`}>{p.name}</div>
                        <div className={`text-[0.75rem] flex items-center gap-1.5 ${isSeniorMode ? 'text-[#9898b8]' : 'text-[#64748b]'}`}>
                          <MapPin size={11} className="text-[#9333ea]/60 shrink-0" />
                          <span className="truncate">{propertyLocation(p)}</span>
                        </div>
                        <div className={`text-[1.1rem] font-[900] mt-1 ${isSeniorMode ? 'text-[#c084fc]' : 'text-[#9333ea]'}`}>{formatPrice(p)}</div>

                        {/* Specs row */}
                        {(p.bedrooms || p.bedroom || p.bathrooms || p.bathroom || p.size_sq_ft || p.size_sqft) && (
                          <div className={`flex items-center gap-3 mt-1 text-[0.68rem] ${isSeniorMode ? 'text-[#9898b8]' : 'text-[#94a3b8]'}`}>
                            {(p.bedrooms || p.bedroom) && (
                              <span className="flex items-center gap-1">
                                <BedDouble size={11} className="opacity-70" />
                                {p.bedrooms || p.bedroom} Bed
                              </span>
                            )}
                            {(p.bathrooms || p.bathroom) && (
                              <span className="flex items-center gap-1">
                                <Bath size={11} className="opacity-70" />
                                {p.bathrooms || p.bathroom} Bath
                              </span>
                            )}
                            {(p.size_sq_ft || p.size_sqft) && (
                              <span className="flex items-center gap-1">
                                <Maximize2 size={10} className="opacity-70" />
                                {p.size_sq_ft || p.size_sqft} sqft
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Card footer */}
                      <div className={`px-4 py-2.5 border-t text-[0.65rem] flex items-center justify-between
                        ${isSeniorMode ? 'border-white/5 bg-black/20' : 'border-black/5 bg-[#f8fafc]'}`}>
                        <span className={isSeniorMode ? 'text-[#9898b8]' : 'text-[#94a3b8]'}>
                          {p.developer || 'APIL Properties'}
                        </span>
                        <span className={`font-semibold text-[0.65rem] opacity-70 hover:opacity-100 transition-opacity ${isSeniorMode ? 'text-[#c084fc]' : 'text-[#9333ea]'}`}>
                          View 
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
