/* Thin integration: the game owns its clocks; a round snapshots only its visual tuning. */
const tuningGame=(()=>{
 const raw=tuning.embedded?{}:tuning.read();
 let design=tuning.defaultDesign,values=tuning.normalValues(raw);
 let presentation=tuning.presentation(raw.presentation);
 const renderHandFont=()=>{document.documentElement.dataset.handFont=presentation.handFont;};
 renderHandFont();
 let scenario=null, pending=false;
 const get=key=>values[key];
 function timings(){
  return {hold:900,tie:get('tieHold'),
   skipMode:tuning.embedded?'never':compareState.skipMode,open:get('recapEnter'),close:get('recapExit')};
 }
 function snapshot(){
  return {...timings(),hand:get('handScale'),word:get('wordScale'),
   x:get('recapX'),y:get('recapY'),design,appearance:tuning.appearanceOnly(values),presentation,
   handEnter:get('handEnter'),wordEnter:get('wordEnter'),values};
 }
 function configure(p){
  if(!tuning.embedded||model.busy||pending)return false;
  design=tuning.validDesign(p.design);values=tuning.normalize(p.values,design);presentation=tuning.presentation(p.presentation);renderHandFont();scenario={...p};
  compareState.speed=tuning.learningSpeeds.includes(p.speed)?p.speed:100;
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
  presentation=tuning.presentation(saved?.presentation??p);renderHandFont();applyComparison();
 }
 return {get,launchMotion:()=>presentation.launchMotion,summon:()=>tuning.summonProfile(presentation.launchMotion,values),attack:key=>tuning.attackProfile(key,values),snapshot,configure,play,applySaved,busy:()=>pending||model.busy};
})();
