/* The result owns a snapshot of the completed round, not the live hand badges.
   Its clock never depends on audio, and its off mode does not delay ready(). */
const roundRecap=(()=>{
 const panel=el('round-recap'), hero=el('heroF');
 let current=null;
 function stopTimers(tx){tx.timers.forEach(clearTimeout);tx.timers.length=0;}
 function reset(){
  if(current){
   stopTimers(current);
   if(current.round.outcome==='win')heroReaction.clear();
  }
  current=null;
  stageSound.stopExtra();
  panel.hidden=true;delete panel.dataset.phase;
  delete hero.dataset.celebration;
 }
 function start(left,right,round){
  reset();
  const tune=tuningGame.snapshot(), display=round.outcome==='tie'?tune.tie:tune.hold;
  const paced=round.outcome!=='tie'&&tune.presentation.order!=='together';
  const delay=Math.round(500*100/compareState.speed);
  const visible=true; // Results in this trial are never disabled by saved teacher settings.
  const sounds=tuning.soundSettings(tune.values,'B');
  const timeline=paced&&visible?tuning.timeline(tune.values,tune.presentation.order,round.outcome,compareState.speed):null;
  const handAt=timeline?[timeline.selfAt,timeline.otherAt]:[round.outcome==='win'?delay:0];
  // Simultaneous hands are a single audible beat. Offsets are real seconds.
  const handCues=visible&&sounds.volume>0?[...new Set(handAt)].map(at=>({at:at+sounds.offset,fired:false})):[];
 
  current={left,right,round,tune,display,visible,celebrated:round.outcome!=='win',size:compareState.recapSize,layout:'horizontal',
   delay,paced,timeline,sounds,handCues,openedAt:null,resolved:false,launched:false,flightDone:false,queued:false,complete:false,closed:!visible,done:null,timers:[]};
 }
 function later(tx,task,ms){
  tx.timers.push(setTimeout(()=>{if(current===tx)task(tx)},ms));
 }
 function selected(){
  const tx=current;
  const {id,volume,offset}=tuning.soundSettings(tx.tune.values,'A');
  if(volume<=0)return;
  const play=()=>stageSound.cue(id,volume);
  if(offset===0)play();else later(tx,play,offset);
 }
 function handCue(tx,cue){
  if(cue.fired||tx.closed||tx.queued||tx.snapped)return;
  cue.fired=true;stageSound.cue(tx.sounds.id,tx.sounds.volume);
 }
 function beforeImpact(remaining){
  const tx=current;
  if(!tx||tx.resolved||remaining<=0)return;
  for(const cue of tx.handCues)if(cue.at<0&&remaining<=-cue.at)handCue(tx,cue);
 }
 function simpleCues(tx){
  for(const cue of tx.handCues){
   if(cue.fired)continue;
   const ms=cue.at;
   if(ms<=0)handCue(tx,cue);else later(tx,()=>handCue(tx,cue),ms);
  }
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
  if(tx.paced&&panel.dataset.windowMotion==='animated'&&tx.tune.close>0&&tx.tune.open>0&&performance.now()-tx.openedAt<tx.tune.open){
   const visual=getComputedStyle(panel);
   panel.style.setProperty('--recap-close-alpha',visual.opacity);
   panel.style.setProperty('--recap-close-transform',visual.transform);
  }
  panel.dataset.phase='close';
  if(tx.round.outcome==='win'){
   // At zero hold, let the cue play into the existing enemy transition.
   // This does not delay that transition or the next input.
   if(tx.paced&&tx.tune.values.W06===0){
    hero.dataset.celebration='brief';
    later(tx,()=>{delete hero.dataset.celebration;heroReaction.clear()},Math.min(compareState.reactionTime,450));
   }else{delete hero.dataset.celebration;heroReaction.clear()}
   forestActors.dismissHit();
  }else if(tx.round.outcome==='loss')heroReaction.clear();
  if(!tx.paced){
   if(tx.tune.close===0)hide(tx);else later(tx,hide,tx.tune.close);
  }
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
  panel.style.removeProperty('--recap-close-alpha');
  panel.style.removeProperty('--recap-close-transform');
  panel.dataset.part=part;
  const hands=tx.tune.presentation.handMotion;
  const summon=tx.round.outcome!=='tie'&&hands!=='plain';
  panel.dataset.handMotion=summon?hands:tx.paced&&tx.tune.handEnter>0?'fade':'plain';
  const motion=tx.tune.presentation.wordMotion;
  panel.dataset.wordMotion=tx.round.outcome!=='tie'&&tx.tune.wordEnter>0&&(tx.paced||motion==='pop')?motion:'instant';
  const authored={mist:365,gust:315,seal:290};
  panel.style.setProperty('--tune-hand-enter',(tx.tune.handEnter||(summon?authored[hands]:0))+'ms');
  panel.style.setProperty('--tune-word-enter',tx.tune.wordEnter+'ms');
  panel.hidden=false;
  placeRecap();
  panel.dataset.phase='open';
  panel.dataset.windowMotion=open===0?'instant':'animated';
  panel.dataset.closeMotion=closeMs===0?'instant':'animated';
 }
 function announce(tx){if(!tx.complete){tx.complete=true;showResult(tx.left,tx.right,tx.round)}}
 function show(tx){
  announce(tx);
  if(!tx.visible)return;
  openPanel(tx,'all');
  later(tx,close,tx.tune.open+tx.display);
 }
 function celebrate(tx){
  if(tx.celebrated)return;
  hero.style.setProperty('--celebration-ms',compareState.reactionTime+'ms');
  hero.dataset.celebration=tx.visible?'held':'brief';
  tx.celebrated=true;
  battleSound.celebrated();
  if(!tx.visible){
   later(tx,()=>{delete hero.dataset.celebration;heroReaction.clear();},
     Math.max(compareState.reactionTime-tx.delay,Math.min(compareState.reactionTime,450)));
   release(tx);
  }
 }
 function runPhases(tx){
  const {windowAt,selfAt,otherAt,wordAt,fxAt,closeAt,endAt}=
   tx.timeline;
  const events=[
   [windowAt,()=>openPanel(tx,'empty')],
   [selfAt,()=>{panel.dataset.part='self'}],
   [otherAt,()=>{panel.dataset.part='hands'}],
   [wordAt,()=>{panel.dataset.part='all';announce(tx)}],
   ...(fxAt===null?[]:[[fxAt,()=>celebrate(tx)]]),
   ...tx.handCues.map(cue=>[Math.max(0,cue.at),()=>handCue(tx,cue)]),
   [closeAt,()=>close(tx)],[endAt,()=>hide(tx)]
  ].sort((a,b)=>a[0]-b[0]);
  const origin=performance.now();
  let i=0;
  // Absolute offsets avoid accumulating timer lateness. Equal timestamps
  // execute in narrative order in the same callback, including literal zero.
  function next(){
   const elapsed=performance.now()-origin;
   while(i<events.length&&events[i][0]<=elapsed)events[i++][1]();
   if(i<events.length)later(tx,next,Math.ceil(events[i][0]-(performance.now()-origin)));
  }
  next();
 }
 function impact(outcome){
  const tx=current;
  if(!tx||tx.resolved)return false;
  tx.resolved=true;
  battleSound.arrived(outcome);
  healthGame.apply(outcome);
  const shown=heroReaction.impact(outcome,outcome==='win'||tx.visible);
  if(outcome==='win')forestActors.hitEnemy(tx.visible);
  if(tx.queued)return shown; // Impact stays in sync, but the result waits for flight to end.
  if(tx.paced&&tx.visible)runPhases(tx);
  else if(outcome==='win'){
   later(tx,()=>{celebrate(tx);show(tx)},tx.delay);simpleCues(tx);
  }else{show(tx);simpleCues(tx);}
  return shown;
 }
 function launched(){
  if(!current)return;
  current.launched=true;
  if(current.tune.skipMode==='always'&&current.round.outcome!=='tie')current.queued=true;
 }
 function snap(tx){
  tx.snapped=true;stopTimers(tx);
  openPanel(tx,'all');
  // Snap the entire composition to its final state, even mid-open.
  panel.dataset.windowMotion='instant';
  panel.dataset.handMotion='plain';panel.dataset.wordMotion='instant';panel.dataset.part='all';
  announce(tx);
  if(tx.round.outcome==='win')celebrate(tx);
  const hold=tx.tune.values[tx.round.outcome==='win'?'W06':'L05'];
  later(tx,()=>{
   close(tx);
   if(tx.paced){
    if(tx.tune.close===0)hide(tx);
    else later(tx,hide,tx.tune.close);
   }
  },hold);
 }
 function skip(){
  const tx=current;
  if(!tx||tx.tune.skipMode!=='tap'||tx.round.outcome==='tie'||tx.complete||tx.closed||tx.queued)return false;
  if(tx.launched&&!tx.flightDone){
   tx.queued=true;
   // On the hit tail, a partially opened result can already exist if timing
   // has been tuned very short. Freeze its progression until the shot ends.
   stopTimers(tx);
   return true;
  }
  if(!tx.resolved)return false; // No reservation during the summon.
  snap(tx);return true;
 }
 // One captured click, never forwarded to the input controls or replay UI.
 if(!tuning.embedded)game.addEventListener('click',e=>{
  if(!e.target.closest||e.target.closest('button,a,input,label,select,textarea,[role=button],[role=dialog]'))return;
  if(skip()){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 function tie(){
  const tx=current;
  if(!tx||tx.resolved)return;
  tx.resolved=true;battleSound.tie();show(tx);simpleCues(tx);
 }
 function afterBattle(done){
  const tx=current;
  if(!tx){done();return;}
  tx.flightDone=true;
  if(!tx.resolved){
   // A heavily throttled view may reach the animation watchdog first.
   forestActors.clearCast();
   if(tx.round.outcome==='tie')tie();
   else impact(tx.round.outcome);
  }
  tx.done=done;
  if(tx.queued){tx.queued=false;snap(tx);}
  release(tx);
 }
 return {start,selected,launched,beforeImpact,impact,tie,afterBattle,reset};
})();
