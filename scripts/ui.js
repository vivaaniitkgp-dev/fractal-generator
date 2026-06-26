import { zoom,offsetX,offsetY,setOffset,palette,setPalette,setZoom,paletteNames, zoomHistory,colorCycle, setTarget, setColorCycle,getPalette,getColorCycle,getZoom } from "./state.js";
import { render,canvas } from "./render.js";
import { zoomDiv,coordDisplay, miniCanvas,progressBar } from "./dom.js";


export const paletteButton = document.createElement('button');
paletteButton.innerHTML = `Palette: ${paletteNames[getPalette()]}`;


paletteButton.addEventListener('click',()=>{
  setPalette((getPalette()+1)%4);
  paletteButton.innerHTML = `Palette: ${paletteNames[getPalette()]}`;
  updatePaletteTheme();
  render();
});

const resetButton = document.createElement('button');
resetButton.innerHTML = 'RESET';


resetButton.addEventListener('click',()=>{
  setTarget(1,-2.5,-1.5);
});

const ssButton =  document.createElement('button');

ssButton.addEventListener('click',()=>{
  const link =  document.createElement('a');
  link.download = `fractal-zoom- ${getZoom().toFixed(0)}.png`;
  link.href = canvas.toDataURL();
  link.click();
});

ssButton.innerHTML = 'SCREENSHOT';


const controls = document.createElement('div');
controls.classList.add('controls');
document.querySelector('.canvas-wrapper').appendChild(controls);

const infoPanel = document.createElement('div');
infoPanel.classList.add('info-panel');
document.querySelector('.canvas-wrapper').appendChild(infoPanel);

infoPanel.appendChild(zoomDiv);
infoPanel.appendChild(coordDisplay);

paletteButton.classList.add('control-btn');
controls.appendChild(paletteButton);

resetButton.classList.add('control-btn');
controls.appendChild(resetButton);

ssButton.classList.add('control-btn');
controls.appendChild(ssButton);

const backButton =document.createElement('button');
backButton.innerHTML = 'BACK';
backButton.classList.add('control-btn');
controls.appendChild(backButton);

backButton.addEventListener('click', ()=>{
  if(zoomHistory.length === 0) return;
  const prev = zoomHistory.pop();
  setTarget(prev.zoom,prev.offsetX,prev.offsetY);
  render();
})

const cycleButton = document.createElement('button');
cycleButton.innerHTML = 'COLOR CYCLE : OFF';
cycleButton.classList.add('control-btn');
controls.appendChild(cycleButton);

cycleButton.addEventListener('click', () =>{
  setColorCycle(!getColorCycle());
  cycleButton.innerHTML = `COLOR CYCLE: ${getColorCycle() ? 'ON' : 'OFF'}`;
});

document.querySelector('.canvas-wrapper').appendChild(miniCanvas);
document.querySelector('.canvas-wrapper').appendChild(progressBar);


const shortcutsPanel = document.createElement('div');
shortcutsPanel.classList.add('shortcuts-panel');
document.body.appendChild(shortcutsPanel);

shortcutsPanel.innerHTML = `
  <div class="shortcuts-title">KEYBOARD SHORTCUTS</div>
  <div class="shortcut-item"><span class="key">R</span><span class="shortcut-desc">Reset view</span></div>
  <div class="shortcut-item"><span class="key">+</span><span class="shortcut-desc">Zoom in</span></div>
  <div class="shortcut-item"><span class="key">-</span><span class="shortcut-desc">Zoom out</span></div>
  <div class="shortcut-item"><span class="key">P</span><span class="shortcut-desc">Cycle palette</span></div>
  <div class="shortcut-item"><span class="key">S</span><span class="shortcut-desc">Screenshot</span></div>
  <div class="shortcut-item"><span class="key">J</span><span class="shortcut-desc">Julia mode (hold)</span></div>
`;

export function updatePaletteTheme(){
  controls.className= 'controls';
  controls.classList.add(`palette-${getPalette()}`);
}

updatePaletteTheme();

