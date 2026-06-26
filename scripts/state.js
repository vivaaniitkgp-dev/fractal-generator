export let zoom = 1;
export let offsetX = -2.5;
export let offsetY = -1.5;
export let palette = 0;

export let juliaMode = false;
export let mouseRe = 0;
export let mouseIm = 0;
export function setJuliaMode(v){juliaMode = v;}
export function setMouseCoords(r,i){mouseRe = r; mouseIm = i;}

export function setZoom(v){ zoom = v; }
export function setOffset(x, y){ offsetX = x; offsetY = y; }
export function setPalette(v){ palette = v; }

export const paletteNames = ['Rainbow', 'Fire', 'Ocean', 'GrayScale'];

export const zoomHistory = [];

export let targetZoom = 1;
export let targetOffsetX = -2.5;
export let targetOffsetY = -1.5;
export function setTarget(z,x,y){targetZoom =z; targetOffsetX = x; targetOffsetY = y;}

export let hueOffset = 0;
export function setHueOffset(v){hueOffset = v;}

export let colorCycle = false;
export function setColorCycle(v){colorCycle = v;}


export function getZoom(){ return zoom; }
export function getOffsetX(){ return offsetX; }
export function getOffsetY(){ return offsetY; }
export function getPalette(){ return palette; }
export function getJuliaMode(){ return juliaMode; }
export function getMouseRe(){ return mouseRe; }
export function getMouseIm(){ return mouseIm; }
export function getColorCycle(){ return colorCycle; }
export function getHueOffset(){ return hueOffset; }
export function getTargetZoom(){ return targetZoom; }
export function getTargetOffsetX(){ return targetOffsetX; }
export function getTargetOffsetY(){ return targetOffsetY; }


