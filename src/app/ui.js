import { $, el } from '../utils/dom.js';

export function bindUI(kernel, player){
  // Botões do app
  $('#btnLoad').onclick = () => player.load().then(() => $('#state').textContent='loaded');
  $('#btnPlay').onclick = () => { player.play(); $('#state').textContent='playing'; };
  $('#btnPause').onclick = () => { player.pause(); $('#state').textContent='paused'; };
  $('#btnStop').onclick  = () => { player.stop();  $('#state').textContent='idle';   };

  $('#btnCpu').onclick = () => player.cpuBurst();
  $('#btnOpenAgain').onclick = () => player.reopen();

  // Kernel controls
  $('#btnSpawn').onclick = () => kernel.spawn('tarefa', 300);
  $('#timeslice').oninput = (e) => {
    kernel.setTimeslice(parseInt(e.target.value,10));
    $('#ts').textContent = e.target.value;
  };

  // Memória
  $('#btnAlloc').onclick = () => kernel.alloc(0, 8);
  $('#btnFree').onclick  = () => kernel.free(0);

  // UI loop
  function refresh(){
    const st = kernel.debug();
    // Processos
    const pl = $('#procList'); pl.innerHTML='';
    const items=[]; if(st.running) items.push(st.running);
    st.ready.forEach(p=>items.push(p)); st.blocked.forEach(p=>items.push(p));
    items.forEach(p => {
      const s=p.state;
      const cls = s==='RUNNING'?'ok': s==='BLOCKED'?'warn': s==='DONE'?'small':'';
      pl.appendChild(el('div','pill', `<div><b>pid ${p.pid}</b> · ${p.name}</div><div class="small ${cls}">${s}${p.blockReason? ' ('+p.blockReason+')':''}</div>`));
    });
    // Memória
    $('#freePages').textContent = st.freePages;
    $('#swapCnt').textContent   = st.swapCnt;
    const mm = $('#memMap'); mm.innerHTML='';
    const grouped = {};
    for(const [pg,own] of st.pageOwner.entries()){ grouped[own] = grouped[own] || []; grouped[own].push(pg); }
    Object.entries(grouped).forEach(([pid, pages]) => mm.appendChild(el('div','pill mono', `<span>pid ${pid}</span><span class="small">páginas: ${pages.length}</span>`)));

    // Cache
    $('#hit').textContent  = st.hit;
    $('#miss').textContent = st.miss;

    // Áudio
    $('#bufLevel').value     = st.audio.level;
    $('#bufQueued').textContent = st.audio.queue;
    $('#xruns').textContent  = st.audio.xruns;

    requestAnimationFrame(refresh);
  }
  refresh();
}
