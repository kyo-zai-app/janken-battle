// Shape, placement, and display only. Combat owns the live health count.
const healthLab=(()=>{
 const key='janken.health-lab.01';
 const styles={HP01:'絵本型',HP02:'装飾型',HP03:'簡潔型'};
 const presets={top:'画面上部',hero:'主人公の近く',bottom:'画面下部',free:'自由配置'};
 const defaults=Object.freeze({style:'HP01',enabled:true,preset:'top',x:0,y:0,scale:100,gapX:5,gapY:4,max:3,sample:3,recover:false,lossMS:320,gainMS:420});
 const limits={x:[-400,400],y:[-300,300],scale:[30,250],gapX:[0,40],gapY:[0,40],max:[1,10],lossMS:[0,1500],gainMS:[0,1500]};
 const round=(n,a,b,f)=>n!==null&&n!==''&&Number.isFinite(+n)?Math.min(b,Math.max(a,Math.round(+n))):f;
 const clean=(raw={})=>{
  raw=raw||{};
  const o={...defaults,style:Object.hasOwn(styles,raw.style)?raw.style:defaults.style,
   preset:Object.hasOwn(presets,raw.preset)?raw.preset:defaults.preset,enabled:raw.enabled!==false,recover:raw.recover===true};
  for(const [k,[a,b]] of Object.entries(limits))o[k]=round(raw[k],a,b,o[k]);
  o.sample=round(raw.sample,0,o.max,o.max);
  return o;
 };
 const read=()=>{try{return clean(JSON.parse(localStorage.getItem(key)))}catch{return clean()}};
 const write=o=>{try{localStorage.setItem(key,JSON.stringify(clean(o)));return true}catch{return false}};
 function geometry(o,w,h){
  const base=Math.min(34,Math.max(20,h*.053)),size=base*o.scale/100;
  const coords={top:[w*.032,h*.039],hero:[w*.127,h*.22],bottom:[w*.032,h*.817],free:[0,0]};
  const [x,y]=coords[o.preset];
  return {size,left:x+o.x,top:y+o.y};
 }
 const shapes={
  HP01:'M20 8C15 1 5 3 3.8 11.7 2.7 19.7 10 25.3 20 33.2 29.6 25.5 37.8 19.5 36.6 11.5 35.4 3.1 25.2 1.4 20 8Z',
  HP02:'M20 7.5C15.7 1.7 5.7 2.3 3.7 10.8 1.4 20.6 12.6 28.2 20 34 27.4 28.2 38.6 20.6 36.3 10.8 34.3 2.3 24.3 1.7 20 7.5Z',
  HP03:'M20 8C14.1.6 3.5 4 3.5 12.8 3.5 20.1 11.1 26.5 20 33.6 28.9 26.5 36.5 20.1 36.5 12.8 36.5 4 25.9.6 20 8Z'
 };
 function art(style){
  const d=shapes[style];
  // HP01 only: warm pigment and paper instead of a glossy sticker.
  if(style==='HP01')return `<svg viewBox="0 0 40 38" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
   <path d="${d}" fill="#ded1a9" stroke="#775b43" stroke-width="2.12" stroke-linejoin="round"/>
   <path d="M6.3 14.8q1.6 7.4 13.8 16.4 9.3-6.7 12.7-12.9-6.9 6.2-12.6 8.8-8.1-4.1-13.9-12.3Z" fill="#a48559" opacity=".29"/>
   <path d="m9.7 12.4 1.6-2.4m.2 4.7 2.7-3.6m-.6 6.1 2.1-2.3m11.1 6.1 1.9-2.5" fill="none" stroke="#97815e" stroke-width=".65" opacity=".38" stroke-linecap="round"/>
   <g class="hp-fill">
    <path d="${d}" fill="#b86555" stroke="#714438" stroke-width="2.14" stroke-linejoin="round"/>
    <path d="M6.2 13.1q.5-5.7 5.5-6.6 3.9-.9 7.3 3.1-1.4 6-7.4 9.8-4.3-1.5-5.4-6.3Z" fill="#d89a72" opacity=".34"/>
    <path d="M6.1 15.6q3.8 8.1 14.1 12.4 9.4-5.1 13.4-11.8-1.8 6.2-13.4 15-9.3-6.5-14.1-15.6Z" fill="#803e38" opacity=".29"/>
    <path d="m8.9 12.1 2.1-2.3m-.9 4.5 3.8-3.4m-.8 5.1 2.2-2.3m6 7.7 2.7-2.1m.8 4.6 4.3-4.5m-9.7 7.9 2.2-1.7" fill="none" stroke="#f1bd86" stroke-width=".64" opacity=".29" stroke-linecap="round"/>
    <path d="M4.3 13.4Q4 7.2 10.4 5m10.2 27.7q7.4-5.5 10.6-10.1" fill="none" stroke="#633b31" stroke-width=".67" stroke-linecap="round" opacity=".68"/>
   </g>
   <g class="hp-light" fill="#fff3ac" stroke="#926a41" stroke-width=".45"><path d="M20 1q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6Zm12 18q1 3 4 4-3 1-4 4-1-3-4-4 3-1 4-4Z"/></g>
  </svg>`;
  const outline={HP02:'#725435',HP03:'#532a31'}[style];
  const colour={HP02:'#b6494e',HP03:'#c43e4b'}[style];
  const gold=style==='HP02';
  const detail={
   HP02:'<path d="M7 14q0 7 13 16 11-9 13-16-7 7-13 8-6-1-13-8Z" fill="#862f45" opacity=".66"/><path d="M10 12q2-3 5-2m12 0 2 1" fill="none" stroke="#ffdca7" stroke-width="1.6" stroke-linecap="round"/><path d="m20 18 2.7 3.8-2.7 4-2.7-4Z" fill="#ebbc75" opacity=".9"/>',
   HP03:'<path d="M8.7 12.8q.5-3 4.4-4.1" fill="none" stroke="#ffd2b6" stroke-width="2.2" stroke-linecap="round"/>'
  }[style];
  const rim=gold?`<path d="${d}" fill="none" stroke="#e4b970" stroke-width="2.6"/><path d="M7 8q4-4 9-.7m13 1.3 3-1.3" fill="none" stroke="#ffebac" stroke-linecap="round" stroke-width="1.15"/>`:'';
  return `<svg viewBox="0 0 40 38" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
   <path d="${d}" fill="#fff6db" fill-opacity=".94" stroke="#fff0ce" stroke-width="5.2"/>
   <path d="${d}" fill="#e8e5d2" stroke="#857765" stroke-width="${style==='HP03'?2.65:2}"/>
   <path d="M10 13q.6-4 4.8-4m-.8 14 6 5" stroke="#b4a894" fill="none" stroke-width="1.15" stroke-linecap="round"/>
   <g class="hp-fill"><path d="${d}" fill="${colour}" stroke="${outline}" stroke-width="${gold?4.25:style==='HP03'?2.85:2.15}"/>${detail}${rim}</g>
   <g class="hp-light" fill="#fff3ac" stroke="#926a41" stroke-width=".45"><path d="M20 1q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6Zm12 18q1 3 4 4-3 1-4 4-1-3-4-4 3-1 4-4Z"/></g>
  </svg>`;
 }
 function create(box,initial){
  let o=clean(initial), cells=[],at=0;
  const anim=new Map();
  function clear(){for(const a of anim.values())a.cancel();anim.clear()}
  function fit(){
   if(!box.classList.contains('hp-overlay'))return;
   const w=box.parentNode.clientWidth,h=box.parentNode.clientHeight;
   const {size,left,top}=geometry(o,w,h);
   box.style.setProperty('--hp-size',size+'px');box.style.left=left+'px';box.style.top=top+'px';
  }
  function record(n){
   at=n;box.dataset.hp=String(n);box.dataset.maximum=String(o.max);
   box.setAttribute('aria-label',`たいりょく ${n} / ${o.max}`);
   cells.forEach((el,i)=>el.dataset.full=String(i<n));
  }
  function set(n){clear();record(round(n,0,o.max,o.max))}
  function update(v,n){
   clear();o=clean(v);box.hidden=!o.enabled;
   box.style.setProperty('--hp-gap-x',o.gapX+'px');box.style.setProperty('--hp-gap-y',o.gapY+'px');
   cells=Array.from({length:o.max},()=>{
    const el=document.createElement('span');el.className='hp-cell';el.innerHTML=art(o.style);return el;
   });
   box.replaceChildren(...cells);fit();set(n);
  }
  function change(n){
   n=round(n,0,o.max,at);const before=at;
   if(n===before)return;
   clear();record(n);
   const loss=n<before, ms=loss?o.lossMS:o.gainMS;
   if(!ms||!o.enabled)return;
   const el=cells[loss?n:before], face=el?.querySelector('svg');
   if(!face?.animate)return;
   const add=(node,frames)=>{const a=node.animate(frames,{duration:ms,easing:'ease-out'});anim.set(node,a);a.onfinish=()=>{if(anim.get(node)===a)anim.delete(node)}};
   if(loss){
    add(face,[{transform:'translateX(0)'},{transform:'translateX(-2px)'},{transform:'translateX(2px)'},{transform:'translateX(-1px)'},{transform:'translateX(0)'}]);
    add(face.querySelector('.hp-fill'),[{opacity:1,offset:0},{opacity:1,offset:.18},{opacity:0,offset:.8},{opacity:0,offset:1}]);
   }else{
    add(face,[{transform:'scale(1)'},{transform:'scale(1.13)',offset:.36},{transform:'scale(1)'}]);
    add(face.querySelector('.hp-fill'),[{opacity:0},{opacity:1,offset:.6},{opacity:1}]);
    add(face.querySelector('.hp-light'),[{opacity:0},{opacity:1,offset:.3},{opacity:0}]);
   }
  }
  if(box.classList.contains('hp-overlay'))new ResizeObserver(fit).observe(box.parentNode);
  update(o,o.max);
  return {update,set,change,get count(){return at}};
 }
 return {styles,presets,limits,defaults,geometry,clean,read,write,create};
})();

// Overlay only: the game sends a completed win, the map owns no combat clock.
