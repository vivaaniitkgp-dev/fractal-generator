import { miniCanvas } from "./dom.js";
import { zoom,offsetX,offsetY, getOffsetY, getOffsetX, getZoom } from "./state.js";
import { mandelbrot } from "./mandelbrot.js";

const miniCtx = miniCanvas.getContext('2d');
const miniImgData = miniCtx.createImageData(200,150);

export function renderMiniMapBackground(){
  for(let y = 0; y < 150; y++){
    for(let x = 0; x < 200; x++){
      const cx = -2.5 + (x/200) * 4;
      const cy = -1.5 + (y/150) * 3;
      const iter = mandelbrot(cx,cy,50);
      const t = iter/50;
      const v = iter === 50 ? 0 : Math.round(t*255);
      const idx = ( y*200 + x)*4;

      miniImgData.data[idx] = v;
      miniImgData.data[idx+1] = v;
      miniImgData.data[idx+2] = v;
      miniImgData.data[idx+3] = 255;
    }
  }
  miniCtx.putImageData(miniImgData,0,0);
}

export function renderMiniMapViewport(){
  miniCtx.putImageData(miniImgData,0,0);

  const rectX = (getOffsetX() + 2.5) / 4 * 200;
  const rectY = (getOffsetY()+1.5)/3*150;
  const rectW = (4/getZoom())/4*200;
  const rectH = (3/getZoom())/3*150;

  miniCtx.strokeStyle = 'rgba(255,255,0,0.8)';
  miniCtx.lineWidth = 1;
  miniCtx.strokeRect(rectX,rectY,rectW,rectH);
}





