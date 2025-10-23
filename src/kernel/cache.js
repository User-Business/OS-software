export class PageCache {
  constructor(max=16){
    this.map = new Map();
    this.max = max;
    this.hit = 0;
    this.miss = 0;
  }
  read(key){
    if(this.map.has(key)){
      this.hit++;
      return this.map.get(key);
    }
    this.miss++;
    return null;
  }
  write(key, val){
    this.map.set(key, val);
    if(this.map.size > this.max){
      const firstKey = this.map.keys().next().value;
      this.map.delete(firstKey);
    }
  }
}
