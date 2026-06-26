import { palette,hueOffset, getPalette,getHueOffset } from "./state.js";

export function hslToRgb(h,s,l){
  s /= 100;
  l /= 100;

  const c  = (1-Math.abs(2*l-1))*s;
  const x = c*(1-Math.abs((h/60)%2-1));
  const m = l-c/2;

  let r,g,b;

  if(h < 60){
    r=c;g=x;b=0;
  }else if(h < 120){
    r=x;g=c;b=0;
  }else if(h < 180){
    r=0;g=c;b=x;
  }else if(h < 240){
    r=0;g=x;b=c;
  }else if(h < 300){
    r=x;g=0;b=c;
  }else{
    r=c;g=0;b=x;
  }

  return{
    r: Math.round((r+m)*255),
    g: Math.round((g+m)*255),
    b: Math.round((b+m)*255)
  };
}

export function getColor(iter,maxIter){
  if(iter === maxIter) return {r:0, g:0, b:0};

  const t = iter/maxIter;

  switch(getPalette()){
    case 0: return hslToRgb(t*360+getHueOffset(),100,50);
    case 1: return hslToRgb(t*60,100,50);
    case 2: return hslToRgb(180+t*60,100,50);
    case 3:{
      const v = Math.round(t*255);
      return {r : v, g:v, b:v};
    }
  }
}
