
export function mandelbrot(cx,cy,maxIter){
  let zR = 0, zI = 0;
  let iter = 0;

  while(zR*zR + zI*zI <= 4 && iter < maxIter){
    const newR = zR*zR - zI*zI + cx;
    const newI  = 2*zR*zI + cy;
    zR = newR; zI = newI;
    iter++;
  }

  if(iter === maxIter) return maxIter;

  return iter - Math.log(Math.log(zR*zR + zI*zI))/Math.log(2);

}

export function julia(zR,zI,cR,cI,maxIter){
  let iter = 0;

  while(zR*zR + zI*zI <= 4 && iter < maxIter){
    const newR = zR*zR - zI*zI + cR;
    const newI  = 2*zR*zI + cI;
    zR = newR; zI = newI;
    iter++;
  }

  if(iter === maxIter) return maxIter;

  return iter - Math.log(Math.log(zR*zR + zI*zI))/Math.log(2);

}