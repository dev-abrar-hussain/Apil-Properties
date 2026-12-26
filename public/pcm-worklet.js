// /public/pcm-worklet.js
// Enhanced MIC AudioWorklet for 16 kHz mono PCM + adaptive VAD
// - Downsamples to 16 kHz mono with ~20 ms frames (320 samples)
// - Applies optional gain, simple low-pass, adaptive noise gate
// - Reports RMS level in dB to main thread
// - Emits Int16 PCM frames as ArrayBuffers for streaming
// - Includes a clear RNNoise WASM hook placeholder

class PcmDownsampler {
  /**
   * @param {number} srcRate - incoming AudioContext sampleRate (e.g. 48000)
   * @param {number} dstRate - target sample rate (16_000 Hz)
   * @param {number} frameMs - desired frame length in ms (20 ms => 320 samples @ 16k)
   */
  constructor(srcRate, dstRate = 16000, frameMs = 20) {
    this.srcRate = srcRate;
    this.dstRate = dstRate;
    this.frameMs = frameMs;

    // 20 ms @ 16 kHz => 320 samples per frame
    this.ratio = srcRate / dstRate;
    this.dstFrameSamples = Math.round((dstRate * frameMs) / 1000); // ~320

    // Circular-ish buffer for source samples
    this.srcBuf = new Float32Array(0);
    this.srcLen = 0;

    // Fractional read position for linear interpolation
    this.phase = 0;

    // One-pole low-pass filter state (helps anti-aliasing during downsampling)
    this.lpf_y = 0;
    this.lpf_a = this._onePoleAlpha(4000, srcRate); // ~4 kHz cutoff for 16k target
  }

  _onePoleAlpha(fc, fs) {
    const x = Math.exp((-2 * Math.PI * fc) / fs);
    return 1 - x;
  }

  _ensure(extra) {
    const need = this.srcLen + extra;
    if (need <= this.srcBuf.length) return;
    const cap = Math.max(need, Math.ceil(this.srcBuf.length * 1.5) || 2048);
    const nb = new Float32Array(cap);
    if (this.srcLen) nb.set(this.srcBuf.subarray(0, this.srcLen));
    this.srcBuf = nb;
  }

  _append(src) {
    this._ensure(src.length);
    this.srcBuf.set(src, this.srcLen);
    this.srcLen += src.length;
  }

  _consumePrefix(n) {
    if (n <= 0) return;
    if (n >= this.srcLen) {
      this.srcLen = 0;
      return;
    }
    this.srcBuf.copyWithin(0, n, this.srcLen);
    this.srcLen -= n;
  }

  /**
   * Consume incoming Float32 mono samples, produce zero or more
   * Int16 frames at dstRate with fixed dstFrameSamples length.
   *
   * @param {Float32Array} srcFloatMono
   * @returns {Int16Array[]} list of PCM frames, each length === dstFrameSamples
   */
  consume(srcFloatMono) {
    this._append(srcFloatMono);

    const outFrames = [];
    // Minimum source samples we need to safely synthesize one output frame
    const needMin = Math.ceil(this.dstFrameSamples * this.ratio) + 2;

    while (this.srcLen >= needMin) {
      const outI16 = new Int16Array(this.dstFrameSamples);
      let phase = this.phase;

      for (let i = 0; i < this.dstFrameSamples; i++) {
        const srcPos = phase;
        const i0 = srcPos | 0;
        const frac = srcPos - i0;
        const i1 = i0 + 1 < this.srcLen ? i0 + 1 : i0;

        // Linear interpolation
        let s =
          this.srcBuf[i0] * (1 - frac) +
          this.srcBuf[i1] * frac;

        // One-pole low-pass filter for anti-aliasing
        this.lpf_y += this.lpf_a * (s - this.lpf_y);
        const y = this.lpf_y;

        // Clip to [-1, 1] then convert to Int16
        const clipped = Math.max(-1, Math.min(1, y));
        outI16[i] = (clipped * 32767) | 0;

        phase += this.ratio;
      }

      const consumed = phase | 0;
      this._consumePrefix(consumed);
      this.phase = phase - consumed;

      outFrames.push(outI16);
    }

    return outFrames;
  }
}

/**
 * RNNoise hook (placeholder).
 *
 * In the future, you can integrate a WASM-compiled RNNoise here.
 * Signature idea:
 *   function rnnoiseProcess(monoFloat32) -> Float32Array denoised
 *
 * NOTE:
 * - This must be a synchronous call in an AudioWorklet.
 * - Keep processing per frame very light to avoid glitching.
 */
function rnnoiseProcess(mono) {
  // TODO: integrate RNNoise WASM here.
  // For now, pass-through:
  return mono;
}

class PCMWorklet extends AudioWorkletProcessor {
  constructor() {
    super();

    // Downsample from context sampleRate (e.g. 48000) to 16000 Hz, 20 ms frames
    this.ds = new PcmDownsampler(sampleRate, 16000, 20);

    // Metering / VAD support
    this.mCtr = 0;
    this.mAcc = 0;

    // Adaptive noise floor estimate for simple noise gate
    this.noise = 0.003;

    // External gain multiplier for quiet voices (can be changed from main thread)
    this.gainMultiplier = 2.0;

    this.port.onmessage = (e) => {
      const msg = e.data;
      if (msg && msg.type === "setGain") {
        this.gainMultiplier = msg.value;
      }
    };
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || input.length === 0) return true;

    // Mix to mono if stereo
    const chL = input[0] || new Float32Array(128);
    const chR = input[1] || null;
    let mono = chL;

    if (chR) {
      const n = Math.min(chL.length, chR.length);
      mono = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        mono[i] = 0.5 * (chL[i] + chR[i]);
      }
    } else {
      // Make a copy so we can modify in-place without touching original buffer
      mono = new Float32Array(mono);
    }

    // Apply frontend gain for quiet voices.
    // Backend can assume roughly normalized [-1, 1] audio.
    for (let i = 0; i < mono.length; i++) {
      mono[i] *= this.gainMultiplier;
    }

    // 🔊 RNNoise hook: if you integrate RNNoise, do it here.
    // mono = rnnoiseProcess(mono);

    // Compute RMS for this block (for VAD + UI level meter)
    let sumsq = 0;
    for (let i = 0; i < mono.length; i++) {
      const s = mono[i];
      sumsq += s * s;
    }
    const rms = Math.sqrt(sumsq / Math.max(1, mono.length));

    // Adaptive noise floor:
    // - Tracks typical ambient RMS level.
    // - Slowly increases when ambient noise rises, slowly decays otherwise.
    this.noise =
      0.998 * this.noise +
      0.002 * Math.min(rms, this.noise * 1.3 + 5e-4);

    // Threshold for our simple noise gate:
    // - Slightly above noise floor.
    // - Minimum clamp at 0.002 so we don't zero out everything.
    const thr = Math.max(this.noise * 1.3, 0.002);

    // Apply very lightweight noise gate: small samples near noise floor go to 0.
    for (let i = 0; i < mono.length; i++) {
      if (Math.abs(mono[i]) < thr) mono[i] = 0;
    }

    // Level metering to main thread every few blocks.
    // The main thread uses this for VAD decisions based on dB.
    this.mAcc += rms;
    if (++this.mCtr >= 5) {
      const avg = this.mAcc / this.mCtr;
      const db = 20 * Math.log10(avg + 1e-9);
      this.port.postMessage({ type: "level", db });
      this.mCtr = 0;
      this.mAcc = 0;
    }

    // Downsample → 16 kHz mono → fixed 20 ms frames → post as Int16 ArrayBuffers.
    const frames = this.ds.consume(mono);
    for (const f16 of frames) {
      // Each frame should be dstFrameSamples (≈320) * 2 bytes = ~640 bytes
      const ab = f16.buffer.slice(
        f16.byteOffset,
        f16.byteOffset + f16.byteLength
      );
      this.port.postMessage(ab, [ab]);
    }

    return true;
  }
}

registerProcessor("pcm-worklet", PCMWorklet);
