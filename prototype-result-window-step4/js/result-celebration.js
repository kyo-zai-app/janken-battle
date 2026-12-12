/* The result owns a snapshot of the completed round, not the live hand badges.
   Its clock never depends on audio, and its off mode does not delay ready(). */
const roundRecap=(()=>{
 const panel=el('round-recap'), hero=el('heroF');
 let current=null;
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
  const tune=tuningGame.snapshot(), display=round.outcome==='tie'?tune.tie:tune.hold;
  const visible=tune.enabled&&(display+tune.open+tune.close>0);
  current={left,right,round,tune,display,visible,celebrated:round.outcome!=='win',size:compareState.recapSize,layout:'horizontal',
   delay:Math.round(tune.delay*100/compareState.speed),
   resolved:false,closed:!visible,done:null,timers:[]};
 }
 function later(tx,task,ms){
  tx.timers.push(setTimeout(()=>{if(current===tx)task(tx)},ms));
 }
 function release(tx){
  if(!tx.closed||!tx.celebrated||!tx.done)return;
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
  later(tx,hide,tx.tune.close);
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
  const bounds=(p,half,edge)=>half+9>=edge/2?edge/2:clamp(p,half+9,edge-half-9);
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
   // A wide card can graze the wand even when its overlapping area is small.
   // Prefer a candidate that keeps the bright point at least 5px clear.
   const overWand=panel.dataset.layout==='horizontal'&&light&&
    Math.abs(cx-(light.x-ox))<halfW+5&&Math.abs(cy-(light.y-oy))<halfH+5;
   const cost=(overWand?1:0)+Math.hypot((cx-preferredX)/w,(cy-midY)/h)*2+
    (5*overlap(heroFace,cx,cy)+5*overlap(foeFace,cx,cy)+(glow?8*overlap(glow,cx,cy):0))/(w*h);
   if(cost<best){best=cost;x=cx;y=cy}
  }
  // Explicit offsets are relative to the automatic anchor, then clamped.
  x=bounds(x+current.tune.x*w/1024,halfW,w);
  y=bounds(y+current.tune.y*h/768,halfH,h);
  panel.style.setProperty('--recap-x',`${(100*x/w).toFixed(3)}%`);
  panel.style.setProperty('--recap-y',`${(100*y/h).toFixed(3)}%`);
 }
 new ResizeObserver(()=>{
  if(current&&!panel.hidden&&panel.dataset.phase==='open')placeRecap(current.round.outcome);
 }).observe(arena);
 function show(tx){
  showResult(tx.left,tx.right,tx.round);
  if(!tx.visible)return;
  use(el('recap-enemy'),icon(tx.right,'palm'));
  use(el('recap-player'),icon(tx.left));
  el('recap-outcome').textContent={win:'かち',loss:'まけ',tie:'あいこ'}[tx.round.outcome];
  const {hand,word,open,close:closeMs}=tx.tune;
  panel.style.setProperty('--tune-hand',String(hand/150));
  panel.style.setProperty('--tune-word',String(word/100));
  panel.style.setProperty('--tune-open',open+'ms');
  panel.style.setProperty('--tune-close',closeMs+'ms');
  panel.dataset.outcome=tx.round.outcome;
  panel.dataset.size=tx.size;
  panel.dataset.layout=tx.layout;
  panel.dataset.design=tx.tune.design;
  if(tx.tune.design!=='a2'){
   const a=tx.tune.appearance,style=panel.style;
   for(const [key,value] of Object.entries({
    'width':a.panelWidth/100,'height':a.panelHeight/100,'radius':a.panelRadius+'px','border':a.panelBorder+'px',
    'color':a.panelColor,'opacity':a.panelOpacity/100,'spacing':a.handGap/100,'rule':a.dividerWidth+'px','gap':a.outcomeGap+'px'
   }))style.setProperty('--panel-'+key,String(value));
  }
  panel.hidden=false;
  placeRecap(tx.round.outcome);
  panel.dataset.phase='open';
  later(tx,close,open+tx.display);
 }
 function celebrate(tx){
  hero.style.setProperty('--celebration-ms',compareState.reactionTime+'ms');
  hero.dataset.celebration=tx.visible?'held':'brief';
  tx.celebrated=true;
  battleSound.celebrated();show(tx);
  if(!tx.visible){
   // Keep enough of the flash to read it, but don't hold the turn open.
   later(tx,()=>{delete hero.dataset.celebration;heroReaction.clear();},
     Math.max(compareState.reactionTime-tx.delay,Math.min(compareState.reactionTime,450)));
   release(tx);
  }
 }
 function impact(outcome){
  const tx=current;
  if(!tx||tx.resolved)return false;
  tx.resolved=true;
  battleSound.arrived(outcome);
  const shown=heroReaction.impact(outcome,outcome==='win'||tx.visible);
  if(outcome==='win'){
   forestActors.hitEnemy(tx.visible);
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
