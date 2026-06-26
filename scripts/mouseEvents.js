import { setOffset, setMouseCoords, zoomHistory, setTarget, getJuliaMode, getOffsetX, getOffsetY, getZoom } from "./state.js";
import { render,canvas} from "./render.js";


function getMouseCoords(event){
  const rect = canvas.getBoundingClientRect();
  const pixelX = event.clientX -rect.left;
  const pixelY = event.clientY -rect.top;

  return{
    pixelX,
    pixelY
  };

}

function convertToFractal(pixelX,pixelY){
  let cx = getOffsetX() + (pixelX/800)*(4/getZoom());
  let cy = getOffsetY() + (pixelY/600)*(3/getZoom());

  return {cx,cy};
}

function handleZoom(event){
  const {pixelX,pixelY} = getMouseCoords(event);
  const {cx,cy} = convertToFractal(pixelX,pixelY);
  const newZoom = getZoom()*1.5;
  setTarget(newZoom, cx-(2/newZoom), cy-(1.5/newZoom));
  
}

function handleWheel(event){
  event.preventDefault();
  
  const {pixelX, pixelY} = getMouseCoords(event);
  const {cx, cy} = convertToFractal(pixelX, pixelY);

  zoomHistory.push({zoom :getZoom(), offsetX: getOffsetX(), offsetY:getOffsetY()});

  const newZoom = event.deltaY < 0 ? getZoom() * 1.5 : getZoom() / 1.5;
  setTarget(newZoom, cx-(2/newZoom), cy-(1.5/newZoom));

}

canvas.addEventListener('wheel', handleWheel, {passive: false});


let isPanning = false;
let panStartX = 0,panStartY = 0;
let dragOriginX = 0, dragOriginY = 0;

function handleMouseDown(event){

  isPanning = true;

  const coords = getMouseCoords(event);
  panStartX = coords.pixelX;
  panStartY = coords.pixelY;
  dragOriginX = coords.pixelX;
  dragOriginY = coords.pixelY;

  canvas.style.cursor = 'grabbing';

}

let renderTimer = null;

function handleMouseMove(event){
  const {pixelX,pixelY} = getMouseCoords(event);
  const {cx,cy} = convertToFractal(pixelX,pixelY);
  setMouseCoords(cx,cy);
  if(isPanning){
    const deltaX = pixelX - panStartX;
    const deltaY = pixelY - panStartY;

    const fractalDeltaX= (deltaX/800)*(4/getZoom());
    const fractalDeltaY= (deltaY/600)*(3/getZoom());

    const newX = getOffsetX() - fractalDeltaX;
    const newY = getOffsetY() -fractalDeltaY;
    
    setOffset(newX, newY);
    setTarget(getZoom(), newX, newY);

    panStartX = pixelX;
    panStartY = pixelY;

    clearTimeout(renderTimer);
    renderTimer= setTimeout(render,50);

  }

  if(getJuliaMode()){
    clearTimeout(renderTimer);
    renderTimer= setTimeout(render,50);
  }
}

function handleMouseUp(event){
  isPanning = false;

  const {pixelX: currentX, pixelY: currentY} = getMouseCoords(event);
  const deltaX = currentX - dragOriginX;
  const deltaY = currentY - dragOriginY;

  if(Math.abs(deltaX) < 5 && Math.abs(deltaY) < 5){
    handleZoom(event);
  }

  canvas.style.cursor = 'crosshair';
}

canvas.addEventListener('mousedown', handleMouseDown);
canvas.addEventListener('mousemove', handleMouseMove);
canvas.addEventListener('mouseup', handleMouseUp);
canvas.addEventListener('mouseleave',()=>{isPanning = false;});