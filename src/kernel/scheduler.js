import { log } from '../utils/logger.js';

export class RoundRobinScheduler {
  constructor(getTimeslice){
    this.ready = [];
    this.blocked = [];
    this.running = null;
    this._getTimeslice = getTimeslice;
    this._tickHandle = null;
  }
  spawn(name, workMs=300){
    const p = { pid: RoundRobinScheduler._pid++, name, state: 'READY', remaining: workMs, sliceLeft: this._getTimeslice(), blockReason: null, held: 0 };
    this.ready.push(p);
    log(`spawn pid=${p.pid} (${p.name})`);
    return p;
  }
  find(pid){
    return [this.running, ...this.ready, ...this.blocked].filter(Boolean).find(p => p.pid === pid);
  }
  start(){
    if(this._tickHandle) return;
    this._tickHandle = setInterval(() => this._step(), 20);
  }
  stop(){
    clearInterval(this._tickHandle);
    this._tickHandle = null;
  }
  _unblockReadyNow(){
    for(let i=0;i<this.blocked.length;i++){
      const b = this.blocked[i];
      if(b.unblockAt && performance.now() >= b.unblockAt){
        b.state = 'READY';
        b.blockReason = null;
        this.ready.push(b);
        this.blocked.splice(i,1);
        i--;
      }
    }
  }
  _step(){
    this._unblockReadyNow();
    if(!this.running){
      this.running = this.ready.shift();
      if(this.running){
        this.running.state = 'RUNNING';
        this.running.sliceLeft = this._getTimeslice();
      }
    }
    if(!this.running) return;
    const quantum = 20;
    const work = Math.min(quantum, this.running.sliceLeft, this.running.remaining);
    this.running.remaining -= work;
    this.running.sliceLeft -= work;
    if(this.running.remaining <= 0){
      this.running.state = 'DONE';
      log(`pid=${this.running.pid} terminou`);
      this.running = null;
    } else if(this.running.sliceLeft <= 0){
      this.running.state = 'READY';
      this.ready.push(this.running);
      this.running = null;
    }
  }
}
RoundRobinScheduler._pid = 1;
