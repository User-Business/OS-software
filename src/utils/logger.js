import { $ , el } from './dom.js';
export function log(msg){
  const l = $('#log');
  const time = new Date().toLocaleTimeString();
  const line = el('div','',`<span class="small">${time}</span> – ${msg}`);
  l.appendChild(line);
  l.scrollTop = l.scrollHeight;
}
