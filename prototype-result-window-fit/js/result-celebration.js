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
  delete arena.dataset.recapOpen;delete hero.dataset.celebration;
 }
 function start(left,right,round){
  reset();
  const display=compareState.recapTime;
  current={left,right,round,display,size:compareState.recapSize,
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
  delete arena.dataset.recapOpen;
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
 function show(tx){
  showResult(tx.left,tx.right,tx.round);
  if(!tx.display)return;
  use(el('recap-enemy'),icon(tx.right,'palm'));
  use(el('recap-player'),icon(tx.left));
  el('recap-outcome').textContent=words[tx.round.outcome];
  panel.dataset.outcome=tx.round.outcome;
  panel.dataset.size=tx.size;
  panel.dataset.phase='open';
  panel.hidden=false;arena.dataset.recapOpen='';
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
