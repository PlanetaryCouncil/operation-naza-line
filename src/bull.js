// ---------- bullshit level exceeded: a bull on a toilet, in the style of the KAPOOF advert ----------
// The author's idea and words. One drawing for both: the page (moving) and the poster (bullPicture). No text outside the bubble and the paper.
const BULL_SAYS=['Too much bullshit.','Even I don’t buy this anymore.'];
const BULLMAN=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 480" width="1080" height="1440" role="img" aria-label="A bull on a toilet: ${BULL_SAYS.join(' ')}">
<g stroke="#17100c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
<rect x="116" y="262" width="128" height="104" rx="9" fill="#dfe8ea"/><rect x="108" y="250" width="144" height="18" rx="7" fill="#fff"/><path d="M126 284h18" stroke="#8b979b" stroke-width="7"/>
<path d="M92 392Q98 440 136 452L130 470H230L224 452Q262 440 268 392Z" fill="#fff"/><path d="M116 414Q128 440 150 446" fill="none" stroke="#c4d0d3" stroke-width="5"/><ellipse cx="180" cy="390" rx="94" ry="17" fill="#eef4f5"/>
<path d="M104 372Q96 296 146 282H214Q264 296 256 372Q240 396 180 396 120 396 104 372Z" fill="#7b3f20"/>
<path d="M132 376Q98 372 92 396L90 444H128L132 404ZM228 376Q262 372 268 396L270 444H232L228 404Z" fill="#7b3f20"/>
<path d="M84 424Q108 416 132 424Q180 446 228 424Q252 416 276 424L272 450Q250 456 232 448Q180 462 128 448Q110 456 88 450Z" fill="#e8322a"/><g fill="#fff" stroke="none"><circle cx="102" cy="434" r="4.5"/><circle cx="122" cy="440" r="4.5"/><circle cx="148" cy="443" r="4.5"/><circle cx="180" cy="446" r="4.5"/><circle cx="212" cy="443" r="4.5"/><circle cx="238" cy="440" r="4.5"/><circle cx="258" cy="434" r="4.5"/></g>
<path d="M86 452H130L134 472H80ZM230 452H274L280 472H226Z" fill="#241a16"/><path d="M108 456V471M252 456V471" stroke="#6b5a50" stroke-width="3"/>
<path d="M122 296Q82 308 84 352L106 366L118 338ZM238 296Q278 308 276 352L254 366L242 338Z" fill="#7b3f20"/>
<path d="M100 312L180 322L260 312V390L180 401L100 390Z" fill="#f6f0df"/><path d="M180 322V401" stroke-width="2.5"/><path d="M112 352l56 6M112 362l56 6M112 372l56 6M112 382l40 4M192 358l56-6M192 368l56-6M192 378l56-6M192 388l34-4" stroke="#8f8878" stroke-width="3"/>
<path d="M84 344H110L112 368H82ZM250 344H276L278 368H248Z" fill="#241a16"/>
<path d="M136 190C104 194 82 176 80 140C94 162 114 168 144 164ZM224 190C256 194 278 176 280 140C266 162 246 168 216 164Z" fill="#f4e6c1"/>
<path d="M134 204Q100 192 88 210Q104 232 136 222ZM226 204Q260 192 272 210Q256 232 224 222Z" fill="#7b3f20"/><path d="M124 210Q108 204 99 212M236 210Q252 204 261 212" fill="none" stroke="#d98f78" stroke-width="6"/>
<path d="M130 196Q132 158 180 156Q228 158 230 196L222 262Q180 292 138 262Z" fill="#8f4b28"/>
<path d="M142 176Q136 152 158 158Q160 142 178 152Q192 140 202 156Q224 150 218 176Q206 166 198 180Q188 168 180 182Q170 168 162 180Q152 166 142 176Z" fill="#2b1911"/>
<ellipse cx="180" cy="266" rx="52" ry="34" fill="#eab597"/><ellipse cx="160" cy="253" rx="6" ry="9" transform="rotate(24 160 253)" fill="#3a1810" stroke="none"/><ellipse cx="200" cy="253" rx="6" ry="9" transform="rotate(-24 200 253)" fill="#3a1810" stroke="none"/><path d="M154 290Q180 279 206 290" fill="none"/>
<ellipse cx="159" cy="213" rx="14" ry="13" fill="#fff"/><ellipse cx="201" cy="213" rx="14" ry="13" fill="#fff"/><circle cx="161" cy="217" r="5" fill="#17100c"/><circle cx="199" cy="217" r="5" fill="#17100c"/>
<path d="M144 214Q146 198 159 198Q172 198 174 214ZM186 214Q188 198 201 198Q214 198 216 214Z" fill="#74391d"/><path d="M142 194L172 200M190 192Q204 180 218 190" fill="none" stroke-width="6"/>
<path d="M170 257A11 11 0 1 0 190 257" fill="none" stroke="#17100c" stroke-width="10"/><path d="M170 257A11 11 0 1 0 190 257" fill="none" stroke="#ffd23a" stroke-width="5"/>
<path d="M306 322H346" stroke="#8b979b" stroke-width="7"/><rect x="306" y="308" width="34" height="34" rx="5" fill="#fff"/><path d="M308 326V396l6-5 6 5 6-5 6 5V338" fill="#fff"/>
</g>
<text x="180" y="343" text-anchor="middle" textLength="112" lengthAdjust="spacingAndGlyphs" font-family="Georgia,serif" font-weight="700" font-size="21" fill="#17100c">EXCUSES</text>
<g class="bubble"><path d="M34 12H326Q344 12 344 30V104Q344 122 326 122H232L204 152L202 122H34Q16 122 16 104V30Q16 12 34 12Z" fill="#fff" stroke="#17100c" stroke-width="5" stroke-linejoin="round"/>
<text x="180" y="60" text-anchor="middle" textLength="288" lengthAdjust="spacingAndGlyphs" font-family="Impact,'Arial Black',sans-serif" font-size="38" fill="#e8322a">${BULL_SAYS[0].toUpperCase()}</text>
<text x="180" y="98" text-anchor="middle" textLength="288" lengthAdjust="spacingAndGlyphs" font-family="'Arial Black',Arial,sans-serif" font-weight="800" font-size="19" fill="#17100c">${BULL_SAYS[1]}</text></g></svg>`;
const bullImg=new Image(); bullImg.src='data:image/svg+xml,'+encodeURIComponent(BULLMAN); // loaded early: the poster is drawn at once
function bullPicture(x,w,h){ // the picture on the poster
  x.save(); x.beginPath(); x.rect(0,0,w,h); x.clip(); x.fillStyle='#ffcf1a'; x.fillRect(0,0,w,h); x.fillStyle='#ff5a1f'; x.translate(w/2,h*.6);
  for(let i=0;i<18;i++){ x.beginPath(); x.moveTo(0,0); x.arc(0,0,w*1.2,i*Math.PI/9,(i+.5)*Math.PI/9); x.fill(); }
  x.restore(); if(bullImg.complete&&bullImg.naturalWidth){ const k=h*.97, s=k*.75; x.drawImage(bullImg,(w-s)/2,h*.015,s,k); } }
const bullShow=()=>{ const e=document.createElement('div'); e.className='bullShow'; e.innerHTML=`<div class="burst"></div>${BULLMAN}`; return e; };
