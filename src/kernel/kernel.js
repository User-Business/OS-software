import { DiskDevice, AudioDevice } from './hw.js';
import { PageCache } from './cache.js';
import { MemoryManager } from './memory.js';
import { RoundRobinScheduler } from './scheduler.js';
import { log } from '../utils/logger.js';

export class Kernel {
  constructor(uiUpdate){
    this._timeslice = 40;
    this.mem = new MemoryManager(64);
    this.cache = new PageCache(16);
    this.disk = new DiskDevice();
    this.audio = new AudioDevice(uiUpdate);
    this.sched = new RoundRobinScheduler(() => this._timeslice);
    this.sched.start();
  }
  setTimeslice(v){ this._timeslice = v; }
  spawn(name, work){ return this.sched.spawn(name, work); }
  find(pid){ return this.sched.find(pid); }

  // Syscalls
  async open(path, pid){
    const cached = this.cache.read(path);
    if(cached){ log(`VFS cache HIT '${path}'`); return cached; }
    const p = this.find(pid);
    if(p){ p.state='BLOCKED'; p.blockReason='I/O'; p.unblockAt = performance.now() + 220; this.sched.blocked.push(p); }
    const data = await this.disk.read(path);
    this.cache.write(path, data);
    log(`VFS miss → disco leu '${path}'`);
    return data;
  }
  alsaWrite(frames=960){
    this.audio.writeBuffer();
  }
  alloc(pid, pages){
    const got = this.mem.alloc(pid, pages);
    log(`malloc pid=${pid}: ${got} pág.`);
    const p = this.find(pid); if(p) p.held += got;
    return got;
  }
  free(pid){
    const f = this.mem.free(pid);
    log(`free pid=${pid}: ${f} pág.`);
    const p = this.find(pid); if(p) p.held = 0;
    return f;
  }
  debug(){
    const { ready, blocked, running } = this.sched;
    const { freePages, swapCount, pageOwner } = this.mem;
    return {
      ready, blocked, running,
      freePages, swapCnt: swapCount, pageOwner,
      hit: this.cache.hit, miss: this.cache.miss,
      audio: { level: this.audio.level, queue: this.audio.queue, xruns: this.audio.underruns }
    };
  }
}
