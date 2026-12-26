// Enhanced PCM Player with sequence tracking and better audio control
class PCMPlayer extends AudioWorkletProcessor {
  constructor(options){
    super();
    this.channels = (options.processorOptions && options.processorOptions.channels) || 1;
    this.queue = [];         // array of Float32Array
    this.pullIndex = 0;      // read offset in head buffer
    this.currentSeq = -1;    // current sequence number
    this.expectedSeq = -1;   // expected sequence number

    this.port.onmessage = (e) => {
      const msg = e.data;
      
      if (msg && msg.type === "flush"){
        this.queue.length = 0;
        this.pullIndex = 0;
        return;
      }
      
      if (msg && msg.type === "setSeq") {
        this.expectedSeq = msg.seq;
        return;
      }
      
      if (msg instanceof ArrayBuffer){
        const i16 = new Int16Array(msg);
        const out = new Float32Array(i16.length);
        for (let i = 0; i < i16.length; i++) {
          out[i] = i16[i] / 32768;
        }
        this.queue.push(out);
      }
    };
  }

  process(_in, outs){
    const out = outs[0];
    const frames = out[0].length;

    // Zero fill all channels
    for (let ch = 0; ch < out.length; ch++) {
      out[ch].fill(0);
    }

    let w = 0;
    while (w < frames) {
      if (!this.queue.length) break;
      
      const head = this.queue[0];
      const avail = head.length - this.pullIndex;
      const need = frames - w;
      const take = Math.min(avail, need);

      // Copy mono audio to all output channels
      const src = head.subarray(this.pullIndex, this.pullIndex + take);
      for (let ch = 0; ch < out.length; ch++) {
        out[ch].set(src, w);
      }

      w += take;
      this.pullIndex += take;
      
      if (this.pullIndex >= head.length) {
        this.queue.shift();
        this.pullIndex = 0;
      }
    }
    
    return true;
  }
}

registerProcessor("pcm-player", PCMPlayer);