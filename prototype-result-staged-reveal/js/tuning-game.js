/* Thin integration: the game owns its clocks; a round snapshots only its visual tuning. */
const tuningGame=(()=>{
 const raw=tuning.embedded?{}:tuning.read();
 let design=tuning.defaultDesign,values=tuning.normalValues(raw);
 let presentation=tuning.presentation(raw.presentation);
 let scenario=null, pending=false;
 const get=key=>values[key];
 function timings(teacherTime){
  if(!teacherTime)return {enabled:false,hold:0,tie:0,open:get('recapEnter'),close:get('recapExit'),delay:get('victoryDelay')};
  // A factory profile follows the teacher's duration exactly. Explicit dev changes
  // substitute their own hold; preview is always evaluated against the factory 0.90s.
  const time=tuning.embedded?900:teacherTime;
  return {enabled:true,hold:get('recapHold')===900?time:get('recapHold'),
   tie:get('tieHold')===450?time/2:get('tieHold'),open:get('recapEnter'),close:get('recapExit'),delay:get('victoryDelay')};
 }
 function snapshot(){
  return {...timings(tuning.embedded?900:compareState.recapTime),hand:get('handScale'),word:get('wordScale'),x:get('recapX'),y:get('recapY'),design,appearance:tuning.appearanceOnly(values),presentation,firstHand:get('firstHand'),handGapTime:get('handGapTime'),lossDelay:get('lossDelay'),handEnter:get('handEnter'),wordEnter:get('wordEnter')};
 }
 function configure(p){
  if(!tuning.embedded||model.busy||pending)return false;
  design=tuning.validDesign(p.design);values=tuning.normalize(p.values,design);presentation=tuning.presentation(p.presentation);scenario={...p};
  compareState.speed=[100,75,60].includes(p.speed)?p.speed:100;
  applyComparison();
  return true;
 }
 function play(){
  if(!scenario||model.busy||pending||!tuning.embedded)return false;
  stageSound.enter();
  if(!model.mode){
   // The usual image-preparation gate has already passed before Play is enabled.
   enterMode('see',false,scenario.foe,false);
  }else{
   model.foe=scenario.foe;forestActors.show(model.foe);
   heroReaction.clear();forestActors.clearCast();ready();
  }
  model.opponent=scenario.right;showOpponentPreview(scenario.right);
  // Normal mode selection has a short entrance during which audio can unlock.
  // Preview omits the entrance; allow the same audio engine to become ready
  // before frame zero, without adding time to the battle or blocking on audio.
  const until=performance.now()+420;
  function start(){
   const sound=stageSound.inspect(),p=sound.prefs;
   if(!sound.verified&&performance.now()<until&&
    ((p.musicOn&&p.music)||(p.seOn&&p.se)||(p.impactOn&&p.impact))){
    pending=true;setTimeout(start,35);return;
   }
   pending=false;
   // Start decorative idle sways at the same phase before sampling attack anchors.
   for(const id of ['heroF','foeF']){
    const art=el(id).querySelector('.creature');
    for(const a of art.getAnimations?.()||[])if(a.animationName==='breathe')a.currentTime=0;
   }
   pick(scenario.left);
  }
  start();
  return pending||model.busy;
 }
 function applySaved(v,d,p){
  design=d===undefined?tuning.defaultDesign:tuning.validDesign(d);
  const saved=v===undefined?tuning.read():null;
  values=saved?tuning.normalValues(saved):tuning.normalize(v,design);
  presentation=tuning.presentation(saved?.presentation??p);applyComparison();
 }
 return {get,snapshot,configure,play,applySaved,busy:()=>pending||model.busy};
})();
