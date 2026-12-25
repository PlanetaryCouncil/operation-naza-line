// ---------- the thermobaric bomb has its own advert: no bodies, no outrage ----------
// A cheap late-night commercial. The words are the author's. The truth under it stays: people were there.
const SALESMAN=`<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M14 150 L24 96 Q60 78 96 96 L106 150Z" fill="#1fa6a0"/><path d="M14 150L24 96M34 150L40 90M54 150L55 87M74 150L70 87M92 150L84 91" stroke="#ff5fa2" stroke-width="3"/><path d="M18 128H102M21 110H99" stroke="#ffe14a" stroke-width="3"/><path d="M46 86 L60 112 L74 86Z" fill="#fff"/><path d="M60 94l-7 9 7 36 7-36z" fill="#ff2d1f"/><ellipse cx="60" cy="52" rx="27" ry="32" fill="#f0b07c"/><path d="M31 44Q28 10 62 12 96 12 90 46 84 26 58 27 38 28 31 44Z" fill="#3a2010"/><path d="M42 40l13 4M65 44l13-4" stroke="#3a2010" stroke-width="4"/><circle cx="49" cy="50" r="4" fill="#111"/><circle cx="71" cy="50" r="4" fill="#111"/><path d="M40 62Q60 90 80 62Z" fill="#fff" stroke="#111" stroke-width="2"/><path d="M50 63v9M60 63v12M70 63v9" stroke="#111"/><path d="M96 98 L112 66" stroke="#1fa6a0" stroke-width="15"/><circle cx="113" cy="60" r="9" fill="#f0b07c"/><path d="M113 56V38" stroke="#f0b07c" stroke-width="7" stroke-linecap="round"/></svg>`;
let kapoofT=0;
function kapoof(n){
  if(sim||!n) return; const e=$('kapoof'); clearTimeout(kapoofT);
  e.innerHTML=`<div class="burst"></div><div class="man">${SALESMAN}</div><b data-t="KAPOOF">KAPOOF</b><em>No bodies!</em><strong>PEKABOO</strong><u>Nothing to see!</u><s>0% outrage</s><p>${n} ${n===1?'person was':'people were'} there. Families searched and found nothing to bury.</p>`;
  e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); kapoofT=setTimeout(()=>e.classList.remove('on'),4600);
}
