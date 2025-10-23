import { Kernel } from './kernel/kernel.js';
import { PlayerApp } from './app/player.js';
import { bindUI } from './app/ui.js';

function updateAudioUI(){
  // UI atualiza no loop via kernel.debug()
}

const kernel = new Kernel(updateAudioUI);
const player = new PlayerApp(kernel);

bindUI(kernel, player);

console.log('Mini‑Lab pronto. Use os botões para demonstrar o fluxo.');
