// Original kana for the picture-book variant. Each line follows normal stroke
// order. The visible vector is decorative; the live result stays Japanese text.
const paintedKana = {
 "か": [
  "M8 21C15 18 22 16 29 16C36 16 35 24 33 33C31 42 29 44 23 43",
  "M25 7C23 17 19 29 12 42",
  "M39 14C44 18 47 23 48 28"
 ],
 "ち": [
  "M9 17C21 17 33 15 45 12",
  "M28 7C25 15 22 23 19 31C26 26 35 24 40 28C48 35 39 45 23 44"
 ],
 "ま": [
  "M10 13C22 14 34 13 44 11",
  "M11 23C21 25 35 23 43 21",
  "M27 6C28 15 28 22 28 35C28 43 24 45 17 44C10 44 9 39 14 36C22 32 33 35 43 43"
 ],
 "け": [
  "M13 9C10 20 9 33 13 40L17 33",
  "M24 20C32 21 42 20 48 18",
  "M37 7C39 17 39 28 36 36C34 41 30 44 26 45"
 ],
 "あ": [
  "M10 15C21 16 33 15 43 12",
  "M25 6C22 14 21 20 20 28C20 34 21 39 23 42",
  "M35 20C31 33 24 42 15 44C7 46 6 38 12 31C18 24 28 21 36 23C51 26 48 40 36 45"
 ],
 "い": [
  "M12 13C9 24 10 34 15 39C18 43 21 41 24 35",
  "M35 15C43 20 47 27 48 34"
 ],
 "こ": [
  "M12 15C22 12 32 13 42 15L37 19",
  "M14 29C7 38 16 42 27 42C34 42 39 42 44 40"
 ]
};
function paintRecapWord(label,outcome,variant){
 const word=words[outcome], chars=Array.from(word);
 const text=document.createElement('span');
 text.textContent=word;
 label.replaceChildren(text);
 if(variant!=='c')return;
 const create=(tag,attrs)=>{
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,v));
  return node;
 };
 const image=create('svg',{class:'recap-kana','aria-hidden':'true',viewBox:`0 0 ${chars.length*55} 52`});
 chars.forEach((ch,i)=>{
  const g=create('g',{transform:`translate(${i*55},0)`});
  paintedKana[ch].forEach((d,k)=>{
   const width=k===0?6: k===1?5.8:5.4;
   g.append(create('path',{d,fill:'none',stroke:'currentColor','stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'}));
  });
  image.append(g);
 });
 label.append(image);
}
/* The result owns a snapshot of the completed round, not the live hand badges.
   Its clock never depends on audio, and its off mode does not delay ready(). */
const roundRecap=(()=>{
 const panel=el('round-recap'), hero=el('heroF');
 let current=null;
 const slide=150;
 function reset(){
  if(current){
   current.timers.forEach(clearTimeout);
   if(current.round.outcome==='win')heroReaction.clear();
  }
  current=null;
  panel.hidden=true;delete panel.dataset.phase;
  delete hero.dataset.celebration;
 }
 function start(left,right,round){
  reset();
  const display=compareState.recapTime;
  current={left,right,round,display,size:compareState.recapSize,letter:compareState.recapLetter,
   delay:Math.round(compareState.celebrationDelay*100/compareState.speed),
   resolved:false,closed:display===0,done:null,timers:[]};
 }
 function later(tx,task,ms){
  tx.timers.push(setTimeout(()=>{if(current===tx)task(tx)},ms));
 }
 function release(tx){
  if(!tx.closed||!tx.done)return;
  const done=tx.done;tx.done=null;done();
 }
 function hide(tx){
  panel.hidden=true;delete panel.dataset.phase;
  tx.closed=true;release(tx);
 }
 function close(tx){
  panel.dataset.phase='close';
  if(tx.round.outcome==='win'){
   delete hero.dataset.celebration;
   heroReaction.clear();
   forestActors.dismissHit();
  }else if(tx.round.outcome==='loss')heroReaction.clear();
  later(tx,hide,slide);
 }
 // Read the visible art, not the oversized SVG viewport or the offscreen boot.
 // This is sampled once at opening (and after a real resize), never per animation frame.
 function placeRecap(outcome){
  const rect=arena.getBoundingClientRect(), w=arena.clientWidth,h=arena.clientHeight;
  const ox=rect.left+arena.clientLeft,oy=rect.top+arena.clientTop;
  if(!w||!h)return;
  const art=el('heroLook'), id=art.getAttribute('href').slice(1);
  const source=el(id)?.querySelector('image'), foe=el('foeSprite').querySelector('image:not([visibility])');
  if(!source||!foe)return;
  const box=(node,image,trim)=>{
   const m=node.getScreenCTM();
   if(!m)return null;
   let x=image.x.baseVal.value,y=image.y.baseVal.value;
   let width=image.width.baseVal.value,height=image.height.baseVal.value;
   // Idle uses xMidYMax meet inside a full viewBox. The actual sprite is narrow.
   if(trim){
    const fitted=height*(id==='hero'?333/680:339/641);
    x+=(width-fitted)/2;width=fitted;
   }
   const pts=[[x,y],[x+width,y],[x,y+height],[x+width,y+height]]
     .map(([a,b])=>new DOMPoint(a,b).matrixTransform(m));
   return {l:clamp(Math.min(...pts.map(p=>p.x))-ox,0,w),r:clamp(Math.max(...pts.map(p=>p.x))-ox,0,w),
    t:clamp(Math.min(...pts.map(p=>p.y))-oy,0,h),b:clamp(Math.max(...pts.map(p=>p.y))-oy,0,h)};
  };
  const a=box(art,source,id==='hero'||id==='hero-back'),b=box(foe,foe,false);
  if(!a||!b)return;
  const scale=Number(panel.dataset.size)/100, halfW=panel.offsetWidth*scale/2,halfH=panel.offsetHeight*scale/2;
  const bounds=(p,half,edge)=>clamp(p,half+9,Math.max(half+9,edge-half-9));
  const midX=(a.l+a.r+b.l+b.r)/4, midY=(a.t+a.b+b.t+b.b)/4;
  const gapMid=(a.r+b.l)/2;
  const preferredX=(midX+gapMid)/2;
  let x=bounds(preferredX,halfW,w),y=bounds(midY,halfH,h);
  // Keep the burst's bright core and the face areas outside the card when possible.
  const face=(p)=>({l:p.l+(p.r-p.l)*.18,r:p.r-(p.r-p.l)*.18,t:p.t,b:p.t+(p.b-p.t)*.65});
  const heroFace=face(a),foeFace=face(b);
  const overlap=(p,cx,cy)=>Math.max(0,Math.min(p.r,cx+halfW)-Math.max(p.l,cx-halfW))
   *Math.max(0,Math.min(p.b,cy+halfH)-Math.max(p.t,cy-halfH));
  const m=el('hero-size-art').getScreenCTM();
  const light=outcome==='win'&&m?new DOMPoint(114,22).matrixTransform(m):null;
  const radius=light?Math.hypot(m.a,m.b)*22:0;
  const glow=light?{l:light.x-ox-radius,r:light.x-ox+radius,t:light.y-oy-radius,b:light.y-oy+radius}:null;
  let best=Infinity;
  for(const dy of [0,-.04,.04,-.08,.08])for(const dx of [0,.025,-.025,.05,-.05,.075,-.075]){
   const cx=bounds(preferredX+w*dx,halfW,w),cy=bounds(midY+h*dy,halfH,h);
   const cost=Math.hypot((cx-preferredX)/w,(cy-midY)/h)*2+
    (5*overlap(heroFace,cx,cy)+5*overlap(foeFace,cx,cy)+(glow?8*overlap(glow,cx,cy):0))/(w*h);
   if(cost<best){best=cost;x=cx;y=cy}
  }
  panel.style.setProperty('--recap-x',`${(100*x/w).toFixed(3)}%`);
  panel.style.setProperty('--recap-y',`${(100*y/h).toFixed(3)}%`);
 }
 new ResizeObserver(()=>{
  if(current&&!panel.hidden&&panel.dataset.phase==='open')placeRecap(current.round.outcome);
 }).observe(arena);
 function show(tx){
  showResult(tx.left,tx.right,tx.round);
  if(!tx.display)return;
  use(el('recap-enemy'),icon(tx.right,'palm'));
  use(el('recap-player'),icon(tx.left));
  paintRecapWord(el('recap-outcome'),tx.round.outcome,tx.letter);
  panel.dataset.outcome=tx.round.outcome;
  panel.dataset.size=tx.size;
  panel.dataset.letter=tx.letter;
  panel.hidden=false;
  placeRecap(tx.round.outcome);
  panel.dataset.phase='open';
  later(tx,close,slide+(tx.round.outcome==='tie'?tx.display/2:tx.display));
 }
 function celebrate(tx){
  hero.style.setProperty('--celebration-ms',compareState.reactionTime+'ms');
  hero.dataset.celebration=tx.display?'held':'brief';
  battleSound.celebrated();show(tx);
  if(!tx.display){
   // Keep enough of the flash to read it, but don't hold the turn open.
   later(tx,()=>{delete hero.dataset.celebration;heroReaction.clear();},
     Math.max(compareState.reactionTime-tx.delay,Math.min(compareState.reactionTime,450)));
  }
 }
 function impact(outcome){
  const tx=current;
  if(!tx||tx.resolved)return false;
  tx.resolved=true;
  battleSound.arrived(outcome);
  const shown=heroReaction.impact(outcome,outcome==='win'||Boolean(tx.display));
  if(outcome==='win'){
   forestActors.hitEnemy(Boolean(tx.display));
   later(tx,celebrate,tx.delay);
  }else show(tx);
  return shown;
 }
 function tie(){
  const tx=current;
  if(!tx||tx.resolved)return;
  tx.resolved=true;battleSound.tie();show(tx);
 }
 function afterBattle(done){
  const tx=current;
  if(!tx){done();return;}
  if(!tx.resolved){
   // A heavily throttled view may reach the animation watchdog first.
   forestActors.clearCast();
   if(tx.round.outcome==='tie')tie();
   else impact(tx.round.outcome);
  }
  tx.done=done;release(tx);
 }
 return {start,impact,tie,afterBattle,reset};
})();
