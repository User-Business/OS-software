import { log } from '../utils/logger.js';

export class PlayerApp {
  constructor(kernel){
    this.kernel = kernel;
    this.loaded = false;
    this.playing = false;
    this.decoderPid = null;
    this.appPid = null;
    this.audioCtx = null;
    this.osc = null; // beep para sinalizar 'som'
  }
  ensureApp(){
    if(!this.appPid){ this.appPid = this.kernel.spawn('player-ui', 10); }
  }
  async load(){
    this.ensureApp();
    const io = this.kernel.spawn('io-open', 100);
    await this.kernel.open('/music/track1.pcm', io.pid);
    this.loaded = true;
    log('faixa carregada');
  }
  startAudio(){
    if(!this.audioCtx){
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if(!this.osc){
      this.osc = this.audioCtx.createOscillator();
      this.osc.frequency.value = 440;
      this.osc.connect(this.audioCtx.destination);
    }
    try{ this.osc.start(); }catch{}
  }
  stopAudio(){
    if(this.osc){
      try{ this.osc.stop(); }catch{}
      this.osc.disconnect();
      this.osc = null;
    }
  }
  play(){
    if(!this.loaded){ log('carregue a faixa antes'); return; }
    if(this.playing) return;
    this.playing = true;
    this.kernel.audio.start();
    this.startAudio();

    this.decoderPid = this.kernel.spawn('decoder', 1200);
    // Alimenta o dispositivo de áudio com buffers periódicos (20ms)
    this.pump = setInterval(() => {
      if(!this.playing){ clearInterval(this.pump); return; }
      this.kernel.alsaWrite(960);
      // Simula o decoder consumindo CPU
      const st = this.kernel.debug();
      const dec = [st.running, ...st.ready, ...st.blocked].find(x => x && x.name==='decoder');
      if(dec) dec.remaining += 40;
    }, 20);
  }
  pause(){
    if(!this.playing) return;
    this.playing = false;
    this.stopAudio();
  }
  stop(){
    this.playing = false;
    this.stopAudio();
    this.kernel.audio.stop();
    this.kernel.audio.reset();
  }
  cpuBurst(){
    this.kernel.spawn('decode-burst', 500);
  }
  async reopen(){
    const io = this.kernel.spawn('io-open', 60);
    await this.kernel.open('/music/track1.pcm', io.pid);
  }
}
