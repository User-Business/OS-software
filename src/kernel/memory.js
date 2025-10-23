export class MemoryManager {
  constructor(totalPages=64){
    this.totalPages = totalPages;
    this.freePages = totalPages;
    this.pageOwner = new Map(); // page -> pid
    this.nextPage = 0;
    this.swapCount = 0;
  }
  alloc(pid, n){
    let got = 0;
    while(got < n){
      if(this.freePages > 0){
        this.pageOwner.set(this.nextPage++, pid);
        this.freePages--; got++;
      } else {
        // swap simples: remove primeira página de outro processo
        const victim = [...this.pageOwner.entries()].find(([pg,owner]) => owner !== pid);
        if(victim){
          this.pageOwner.delete(victim[0]);
          this.swapCount++;
          this.freePages++;
        } else break;
      }
    }
    return got;
  }
  free(pid){
    let freed = 0;
    for(const [pg, owner] of [...this.pageOwner.entries()]){
      if(owner === pid){
        this.pageOwner.delete(pg);
        this.freePages++; freed++;
      }
    }
    return freed;
  }
  grouped(){
    const g = {};
    for(const [pg,owner] of this.pageOwner.entries()){
      g[owner] = g[owner] || [];
      g[owner].push(pg);
    }
    return g;
  }
}
