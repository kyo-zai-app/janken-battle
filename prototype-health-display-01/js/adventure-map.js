// Overlay only: the game sends a completed win, the map owns no combat clock.
const mapLab=(()=>{
 const key='janken.map-lab.health-01', modes={MAP02:'曲がり道（採用）',off:'非表示'};
 const defaults=Object.freeze({style:'MAP02',side:'right',x:-28,y:60,scale:135,goal:10,sample:0,ms:420});
 const lim=(v,min,max,f)=>Number.isFinite(+v)&&v!==null&&v!==''?Math.min(max,Math.max(min,Math.round(+v))):f;
 const clean=(v={})=>{v=v||{};const goal=+v.goal===20?20:10;return {
  style:Object.hasOwn(modes,v.style)?v.style:defaults.style,side:v.side==='left'?'left':'right',
  x:lim(v.x,-400,400,defaults.x),y:lim(v.y,-300,300,defaults.y),scale:lim(v.scale,30,250,defaults.scale),
  goal,sample:lim(v.sample,0,goal,0),ms:lim(v.ms,0,1200,420)
 }};
 const read=()=>{try{return clean(JSON.parse(localStorage.getItem(key)))}catch{return clean()}};
 const write=v=>{try{localStorage.setItem(key,JSON.stringify(clean(v)));return true}catch{return false}};
 const F=n=>+n.toFixed(2), landmarks=[.2,.5,.8];
 const pos=(style,p)=>{
  const y=345-296*p;
  const x=style==='MAP01'?49:style==='MAP02'?49+16*Math.sin(4*Math.PI*p+.18)+3*Math.sin(7*Math.PI*p):49+14*Math.sin(6*Math.PI*p-.65)*Math.sin(Math.PI*p)**.37;
  return [F(x),F(y)];
 };
 const twig=(x,y,flip=1)=>`<g transform="translate(${x} ${y}) scale(${flip} 1)" fill="none" stroke="#869173" stroke-width=".8" stroke-linecap="round"><path d="M0 9Q4 4 4 0m-1 5Q1 1-2 3q0 3 5 2m1-2q5-4 7-2-1 3-7 2"/></g>`;
 const icons=[
  '<path d="M-10 5q9-14 20 0m-18 0 2 3m6-3v3m6-3-1 3M-10 8q10 2 20 0" fill="none" stroke="#546f71" stroke-width="1.5"/><path d="M-11 11q3-2 6 0t6 0t7 0" fill="none" stroke="#729390"/>',
  '<path d="M-9 6-4-5 1 0l3-8 6 14z" fill="#c1b7a2" stroke="#716d61" stroke-width="1.4"/><path d="m-4-5 2 8m6-11 1 9" fill="none" stroke="#8d887b"/>',
  '<path d="M-7 6q5-7 6-13 6 6 8 14M-7 7H8M1-6v14" fill="none" stroke="#627e65" stroke-width="1.4"/><path d="M-6 5q-6 0-4-5 2-3 6 1m7 2q4-7 7-4 2 4-4 5" fill="#a1a36d" stroke="#688168" stroke-width=".8"/>'
 ];
 function art(o){
  const trail='M'+Array.from({length:81},(_,i)=>pos(o.style,i/80).join(',')).join('L');
  const decoration=o.style==='MAP01'
   ? twig(18,61)+twig(76,321,-1)+'<path d="M29 75v251m40-251v251" fill="none" stroke="#a8a389" stroke-width=".65" stroke-dasharray="1 5" opacity=".65"/>'
   : o.style==='MAP02'
   ? [53,96,145,197,246,295,336].map((y,i)=>twig(i%2?75:17,y,i%2?-1:1)).join('')+'<path d="M22 113q-8 31 0 50m56 11q10 30 1 58M22 258q-8 27 1 48" fill="none" stroke="#a9af82" stroke-width="4" opacity=".23"/>'
   : landmarks.map((p,i)=>{
     const [x,y]=pos(o.style,p), dx=i%2===0?26:-26, k=x+dx;
     return `<path d="M${x} ${y}h${dx}" fill="none" stroke="#938369" stroke-width="1" stroke-dasharray="2 3"/><g transform="translate(${k} ${y})"><path d="M-13-2Q-13-13-2-14 13-15 13-2 14 13 1 14-14 14-13-2Z" fill="#e7ddbb" stroke="#968f6c" stroke-width=".75"/>${icons[i]}</g>`;
    }).join('')+twig(17,67)+twig(74,323,-1);
  const nodes=Array.from({length:o.goal+1},(_,i)=>{
   const [x,y]=pos(o.style,i/o.goal), landmark=i>0&&i<o.goal&&o.style==='MAP03'&&landmarks.includes(i/o.goal);
   return `<circle class="map-dot" cx="${x}" cy="${y}" r="${i===0?4.3:landmark?4.1:o.goal===20?3.1:3.9}"/>`;
  }).join('');
  const [gx,gy]=pos(o.style,1);
  return `<svg viewBox="0 0 98 388" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
   <path d="M12 6Q49 3 86 7l5 10-2 76 3 107-2 117 1 54-7 11-36-2-35 2-6-10 2-77L6 203l3-114-2-72Z" fill="#f7edce" fill-opacity=".94" stroke="#80674f" stroke-width="2"/>
   <path d="M16 13Q48 10 82 14l2 22m-68 0-1-20m1 344 2 14 60-2 4-12" fill="none" stroke="#b99d71" stroke-width="1.15" stroke-linecap="round"/>
   <path d="M11 50q4 35 2 64m73 114q-4 35-1 53M14 313v17" fill="none" stroke="#d1b98c" stroke-width="2" opacity=".55"/>
   <text x="49" y="28" text-anchor="middle" class="map-title">もりの みち</text>
   ${decoration}
   <path d="${trail}" fill="none" stroke="#bcac82" stroke-width="7" stroke-linecap="round"/>
   <path d="${trail}" fill="none" stroke="#ede1ba" stroke-width="4.5" stroke-linecap="round"/>
   <path class="map-route" d="${trail}" fill="none" stroke="#557861" stroke-width="4" stroke-linecap="round"/>
   ${nodes}
   <g class="map-seed" transform="translate(${gx} ${gy})">
    <g class="map-rays" fill="none" stroke="#ae7834" stroke-width="1.5" stroke-linecap="round"><path d="M-16 0h-5m37 0h5M-11-10l-4-4m26 4 4-4M0-15v-4M-11 10l-4 4m26-4 4 4"/></g>
    <path d="M0-8Q-3-13-8-11q2 5 7 5M1-8q2-6 8-6-1 5-8 7" fill="#8c9b5c" stroke="#596342" stroke-width="1.25"/>
    <path d="M-1-7q-7 1-6 7 1 7 7 9Q8 5 8-1q0-5-9-6Z" fill="#d3a659" stroke="#855933" stroke-width="1.45"/>
    <path d="M-4-3q5 0 5 7" fill="none" stroke="#f2d49a" stroke-width="1.75" stroke-linecap="round"/>
   </g>
   <g class="map-traveller">
    <path d="M0 8-4 3Q-12 3-11-4q0-7 11-8 11 1 11 8Q12 3 4 3Z" fill="#fbefe0" stroke="#3f6754" stroke-width="1.7"/>
    <path d="M-4-4q1-5 4-5t4 5m-9 0h10" fill="#a5794b" stroke="#745137" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M-3-2q3 3 6 0" fill="none" stroke="#ae6a4b" stroke-width="1.3" stroke-linecap="round"/>
   </g>
   <text x="49" y="369" text-anchor="middle" class="map-count"></text>
  </svg>`;
 }
 function create(box,initial){
  let o=clean(initial),at=0,raf=0,r=null,marker,dots,route,count;
  box.classList.add('map-sheet');
  function cancel(){cancelAnimationFrame(raf);raf=0}
  function fit(){
   if(!box.classList.contains('map-overlay'))return;
   const {clientWidth:w,clientHeight:h}=box.parentNode;if(!w||!h)return;
   // Calibrate once to the adopted placement from map-01, then apply raw
   // developer offsets and scale. No fit-to-screen or overlap correction.
   const top=o.side==='right'?Math.max(52,h*.13):h*.022+6;
   const bottom=h*(o.side==='right'?.24:.19),maxH=Math.max(1,h-top-bottom);
   const refH=Math.min(maxH*.91,h*.69*1.35,w*.106*388/98), refW=refH*98/388;
   const refInset=Math.max(4,Math.min(w*.132-refW,7-28*(o.side==='left'?1:-1)));
   const refX=o.side==='left'?refInset:w-refInset-refW;
   const refY=Math.min(h-bottom-refH,top+Math.min(10,(maxH-refH)/2)+60);
   box.style.cssText=`width:${refW*o.scale/135}px;height:${refH*o.scale/135}px;top:${refY+o.y-60}px;left:${refX+o.x+28}px`;
  }
  function set(n){
   cancel();at=lim(n,0,o.goal,0);box.dataset.step=String(at);
   box.classList.toggle('map-finished',at>=o.goal);
   box.setAttribute('aria-label',`もりの みち。 ${at} / ${o.goal}しょう`);
   if(!r)return;
   const [x,y]=pos(o.style,at/o.goal);
   marker.setAttribute('transform',`translate(${x} ${y})`);
   dots.forEach((d,i)=>d.classList.toggle('map-passed',i<=at));
   const length=route.getTotalLength();
   // Dot positions use the vertical parameter, not constant arc length.
   let travelled=0,a=pos(o.style,0);
   for(let i=1;i<=Math.round(80*at/o.goal);i++){
    const b=pos(o.style,i/80);travelled+=Math.hypot(b[0]-a[0],b[1]-a[1]);a=b;
   }
   route.style.strokeDasharray=`${travelled} ${length+1}`;
   count.textContent=`${at} / ${o.goal}`;
  }
  function update(v,n=at){
   cancel();o=clean(v);box.hidden=o.style==='off';
   if(box.hidden){box.replaceChildren();r=null;set(n);return}
   box.innerHTML=art(o);r=box.firstElementChild;
   marker=r.querySelector('.map-traveller');dots=r.querySelectorAll('.map-dot');route=r.querySelector('.map-route');count=r.querySelector('.map-count');
   fit();set(n);
  }
  function move(n){
   cancel();n=lim(n,0,o.goal,0);
   if(n===at)return;
   const from=at;
   if(!r||!o.ms||matchMedia('(prefers-reduced-motion: reduce)').matches){set(n);return}
   const start=performance.now();
   const frame=t=>{
    const p=Math.min(1,(t-start)/o.ms);
    const [x,y]=pos(o.style,(from+(n-from)*p*p*(3-2*p))/o.goal);
    marker.setAttribute('transform',`translate(${x} ${y})`);
    if(p<1)raf=requestAnimationFrame(frame);else set(n);
   };
   raf=requestAnimationFrame(frame);
  }
  if(box.classList.contains('map-overlay'))new ResizeObserver(fit).observe(box.parentNode);
  update(initial);
  return {update,set,move,cancel,get step(){return at}};
 }
 return {defaults,modes,clean,read,write,create};
})();
