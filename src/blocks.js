// The loading bar: a row of yellow concrete blocks from one edge of the screen to the other. Each one stands a little crooked, always the same way.
const BLOCKS=(()=>{ const bar=ROOT.querySelector('#bar'), jit=(i,k)=>{ const x=Math.sin(i*127.1+k*311.7)*43758.5453; return x-Math.floor(x)-.5; }; let B=[], w=0, h=0, on=-1;
  const lay=()=>{ w=bar.clientWidth; h=bar.clientHeight; B.forEach(b=>b.remove()); on=-1; if(!w||!h){ B=[]; return; } const n=Math.ceil(w/(h*1.02))+1, step=w/(n-1);
    B=Array.from({length:n},(_,i)=>{ const b=document.createElement('b'), y=jit(i,2); b.style.cssText=`left:${(i*step-h/2+jit(i,1)*h*.11).toFixed(1)}px;bottom:${(-y*h*.09).toFixed(1)}px;z-index:${Math.round(50+y*40)};rotate:${(jit(i,3)*3.4).toFixed(2)}deg;scale:${(1+jit(i,4)*.09).toFixed(3)};background-position:${(i*3+Math.floor(i/8))%8/7*100}% 0`; bar.append(b); return b; }); };
  // Stagger missed drops after the first scene has kept the browser busy.
  // The loader leaves 350ms after completion, so finish within that window.
  let timer=0, target=0, delay=70;
  function next(){
    timer=0;
    if(on>=target||on>=B.length) return;
    B[on++].classList.add('on');
    if(on<target) timer=setTimeout(next,delay);
  }
  return p=>{
    if(bar.clientWidth!==w||bar.clientHeight!==h) lay();
    if(!B.length) return;
    const n=Math.min(B.length,Math.max(1,Math.round(p*1.08*B.length))); // a little ahead of the number: they fall from the top of the screen, and the last one has to be down in time
    if(on<0||n<target){
      clearTimeout(timer); timer=0; on=0;
      B.forEach(b=>b.classList.remove('on'));
    }
    target=n;
    delay=Math.min(75,210/Math.max(1,target-on));
    if(!timer&&on<target) next();
  };
})();
