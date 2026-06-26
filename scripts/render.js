import { setZoom, setOffset, setHueOffset, getZoom, getOffsetX, getOffsetY, getJuliaMode, getMouseRe, getMouseIm, getTargetZoom, getTargetOffsetX, getTargetOffsetY, getHueOffset, getColorCycle } from "./state.js";
import { getColor } from "./colorPalettes.js";
import { mandelbrot,julia } from "./mandelbrot.js";
import { zoomDiv,coordDisplay,progressFill } from "./dom.js";
import { renderMiniMapViewport } from "./minimap.js";
 
export const canvas = document.getElementById('canvas');
export const ctx = canvas.getContext("2d");
export const imgDta = ctx.createImageData(800,600);

export function render(){
  let maxIter = getJuliaMode() ? Math.min(50,Math.floor(100 * Math.log(getZoom() + 1))) : Math.floor(100 * Math.log(getZoom() + 1));
  for(let y = 0; y < 600; y++){
    for(let x = 0; x < 800;x++){
      let cx = getOffsetX() + (x/800)*(4/getZoom());
      let cy = getOffsetY() + (y/600)*(3/getZoom());

      let iters = getJuliaMode()?julia(cx,cy,getMouseRe(),getMouseIm(),maxIter):mandelbrot(cx,cy,maxIter);
      let color = getColor(iters,maxIter);

      let idx = (y*800+x)*4;

      imgDta.data[idx] = color.r;
      imgDta.data[idx+1] = color.g;
      imgDta.data[idx+2] = color.b;
      imgDta.data[idx+3] = 255;
    }

    if(y%50 === 0){
      progressFill.style.width = `${(y/600)*100}%`;
    }

  }

  progressFill.style.width = '100%';
  setTimeout(() =>progressFill.style.width = '0%',300);


  ctx.putImageData(imgDta,0,0);

  zoomDiv.innerHTML = `ZOOM : ${getZoom().toFixed(2)}`;

  let re = getOffsetX() + (2/getZoom());
  let im = getOffsetY() + (1.5/getZoom());
  coordDisplay.innerHTML = `Re: ${re.toFixed(6)} | Im: ${im.toFixed(6)}`;

  renderMiniMapViewport();

  const centerX = 400;
  const centerY = 300;
  const size = 10;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(centerX - size, centerY);
  ctx.lineTo(centerX + size, centerY);
  ctx.moveTo(centerX, centerY - size);
  ctx.lineTo(centerX, centerY + size);
  ctx.stroke();

}

export function startAnimationLoop(){
  function loop(){
    const dx = getTargetOffsetX() -getOffsetX();
    const dy = getTargetOffsetY() - getOffsetY();
    const dz = getTargetZoom() -getZoom();

    let needsRender = false;

    if(Math.abs(dz) > 0.001 || Math.abs(dx) > 0.0001 || Math.abs(dy) > 0.0001 ){
      setZoom(getZoom() + dz *0.15);
      setOffset(getOffsetX() + dx*0.15,getOffsetY()+dy*0.15);
      needsRender = true;
    }
    
    if(getColorCycle()){
      setHueOffset((getHueOffset() + 0.5) % 360);
      needsRender = true;
    }

    if(needsRender) render();

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

