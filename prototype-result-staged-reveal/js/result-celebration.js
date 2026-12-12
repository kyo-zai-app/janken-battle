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
  const paced=round.outcome!=='tie'&&tune.presentation.order!=='together';
  const speedScale=100/compareState.speed;
  const delay=Math.round(tune.delay*speedScale);
  const wordAt=round.outcome==='win'?delay:Math.round(tune.lossDelay*speedScale);
  const selfAt=Math.min(wordAt,Math.round(tune.firstHand*speedScale));
  const otherAt=tune.presentation.order==='hands'?selfAt:Math.min(wordAt,selfAt+Math.round(tune.handGapTime*speedScale));
  const visible=tune.enabled&&(display+tune.open+tune.close>0);
  current={left,right,round,tune,display,visible,celebrated:round.outcome!=='win',size:compareState.recapSize,layout:'horizontal',
   delay,paced,wordAt,selfAt,otherAt,openedAt:null,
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
 // Calibrated with STEP 4 / S2, requested offsets and the default replay's
 // mushroom win. Curves use only the arena dimensions, never animated art.
 function placeRecap(){
  const w=arena.clientWidth,h=arena.clientHeight;
  if(!w||!h)return;
  const scale=Number(panel.dataset.size)/100;
  const halfW=panel.offsetWidth*scale/2,halfH=panel.offsetHeight*scale/2;
  const bounds=(p,half,edge)=>half+9>=edge/2?edge/2:clamp(p,half+9,edge-half-9);
  const blend=(value,a,b,left,right)=>left+(right-left)*clamp((value-a)/(b-a),0,1);
  const aspect=w/h;
  const refX=aspect<1.795?blend(aspect,1.44,1.795,.5627,.51469):blend(aspect,1.795,2.20,.51469,.49073);
  const refY=blend(h,302,357,.59208,.5985);
  // The measured visual target already includes +20 / +105, so apply only deltas.
  const x=bounds((refX+(current.tune.x-20)/1024)*w,halfW,w);
  const y=bounds((refY+(current.tune.y-105)/768)*h,halfH,h);
  panel.style.setProperty('--recap-x',(100*x/w).toFixed(3)+'%');
  panel.style.setProperty('--recap-y',(100*y/h).toFixed(3)+'%');
 }
 new ResizeObserver(()=>{
  if(current&&!panel.hidden&&panel.dataset.phase==='open')placeRecap();
 }).observe(arena);
 function openPanel(tx,part){
  if(tx.openedAt!==null)return;
  tx.openedAt=performance.now();
  use(el('recap-enemy'),icon(tx.right,'palm'));
  use(el('recap-player'),icon(tx.left));
  el('recap-outcome-glyph').textContent={win:'かち',loss:'まけ',tie:'あいこ'}[tx.round.outcome];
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
    'color':a.panelColor,'frame-color':a.frameColor,'divider-color':a.dividerColor,'opacity':a.panelOpacity/100,'spacing':a.handGap/100,'rule':a.dividerWidth+'px','gap':a.outcomeGap+'px'
   }))style.setProperty('--panel-'+key,String(value));
  }
  panel.dataset.part=part;
  panel.dataset.handMotion=tx.paced&&tx.tune.handEnter>0?'fade':'plain';
  const motion=tx.tune.presentation.wordMotion;
  panel.dataset.wordMotion=tx.round.outcome!=='tie'&&tx.tune.wordEnter>0&&(tx.paced||motion==='pop')?motion:'instant';
  panel.style.setProperty('--tune-hand-enter',tx.tune.handEnter+'ms');
  panel.style.setProperty('--tune-word-enter',tx.tune.wordEnter+'ms');
  panel.hidden=false;
  placeRecap();
  panel.dataset.phase='open';
 }
 function hands(tx){
  if(!tx.visible||!tx.paced)return;
  const tick=(part,t)=>{
   if(t>=tx.wordAt)return; // The word callback reveals any still-pending hand first.
   const act=()=>{openPanel(tx,part);panel.dataset.part=part};
   if(t===0)act();else later(tx,act,t);
  };
  if(tx.selfAt===tx.otherAt)tick('hands',tx.selfAt);
  else{tick('self',tx.selfAt);tick('hands',tx.otherAt)}
 }
 function show(tx){
  showResult(tx.left,tx.right,tx.round);
  if(!tx.visible)return;
  openPanel(tx,'all');
  panel.dataset.part='all';
  // A phased round spends its opening time before the word whenever possible.
  // Traditional and tie timing still measure the hold after opening.
  const hold=tx.paced?Math.max(tx.display,tx.tune.open-(performance.now()-tx.openedAt)):tx.tune.open+tx.display;
  later(tx,close,hold);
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
   hands(tx);
   later(tx,celebrate,tx.delay);
  }else{
   hands(tx);
   if(tx.paced&&tx.visible&&tx.wordAt>0)later(tx,show,tx.wordAt);
   else show(tx);
  }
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
