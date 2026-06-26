import { palette,zoom,offsetX,offsetY,setOffset,setPalette,setZoom,paletteNames, setJuliaMode,setTarget, getZoom,getOffsetX,getOffsetY,getPalette } from "./state.js";
import { render,canvas } from "./render.js";
import { paletteButton,updatePaletteTheme  } from "./ui.js";

const keyMap ={
  'r' : () =>{
    setTarget(1,-2.5,-1.5);
  },

  '+': () => {
    setTarget(getZoom() * 1.5, getOffsetX(), getOffsetY());
  },

  '-': () => {
    setTarget(getZoom() / 1.5, getOffsetX(), getOffsetY());
  },

  'p' : ()=>{
    setPalette((getPalette()+1)%4);
    paletteButton.innerHTML = `Palette: ${paletteNames[getPalette()]}`;
    updatePaletteTheme();
    render();
  },

  's' :()=>{
    const link =  document.createElement('a');
    link.download = `fractal-zoom- ${getZoom().toFixed(0)}.png`;
    link.href = canvas.toDataURL();
    link.click();
  }

};

document.addEventListener('keydown', (event) =>{
  if(event.key.toLowerCase() === 'j'){
    setJuliaMode(true);
    render();
    return;
  }
  const handler = keyMap[event.key.toLowerCase()];
  if(handler) handler();
});

document.addEventListener('keyup', (event) => {
  if(event.key.toLowerCase() === 'j'){
    setJuliaMode(false);
    render();
  }
});



