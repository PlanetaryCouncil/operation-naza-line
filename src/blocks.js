// The loading bar: a row of yellow concrete blocks from one edge of the screen to the other. Each one stands a little crooked, always the same way.
const BLOCKS=(()=>{ const bar=ROOT.querySelector('#bar'), jit=(i,k)=>{ const x=Math.sin(i*127.1+k*311.7)*43758.5453; return x-Math.floor(x)-.5; }; let B=[], w=0, h=0, on=-1;
  const lay=()=>{ w=bar.clientWidth; h=bar.clientHeight; B.forEach(b=>b.remove()); on=-1; if(!w||!h){ B=[]; return; } const n=Math.ceil(w/(h*1.02))+1, step=w/(n-1);
    B=Array.from({length:n},(_,i)=>{ const b=document.createElement('b'), y=jit(i,2); b.style.cssText=`left:${(i*step-h/2+jit(i,1)*h*.11).toFixed(1)}px;bottom:${(-y*h*.09).toFixed(1)}px;z-index:${Math.round(50+y*40)};rotate:${(jit(i,3)*3.4).toFixed(2)}deg;scale:${(1+jit(i,4)*.09).toFixed(3)};background-position:${(i*3+Math.floor(i/8))%8/7*100}% 0`; bar.append(b); return b; }); };
  return p=>{ if(bar.clientWidth!==w||bar.clientHeight!==h) lay(); // Show the first block before the renderer starts its initial scene.
    const n=Math.max(1,Math.round(p*B.length)); if(n===on) return; on=n; B.forEach((b,i)=>b.classList.toggle('on',i<n)); }; })();
