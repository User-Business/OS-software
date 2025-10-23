// Simulação de hardware básico: disco e áudio
export class DiskDevice {
  read(path){
    return new Promise(res => setTimeout(() => res({ path, bytes: 65536, data: 'FAKE_AUDIO_DATA'}), 220));
  }
}

export class AudioDevice {
  constructor(updateUi){
    this.queue = 0;
    this.level = 0;
    this.underruns = 0;
    this.interval = null;
    this._updateUi = updateUi;
  }
  consume(){
    if(this.queue > 0){
      this.queue--;
      this.level = Math.max(0, this.level - 5);
    } else {
      this.underruns++;
      this._updateUi();
    }
    this._updateUi();
  }
  start(){
    if(this.interval) return;
    this.interval = setInterval(() => this.consume(), 20);
  }
  stop(){
    clearInterval(this.interval);
    this.interval = null;
  }
  writeBuffer(){
    this.queue += 1;
    this.level = Math.min(100, this.level + 5);
    this._updateUi();
  }
  reset(){
    this.queue = 0; this.level = 0;
    this._updateUi();
  }
}
