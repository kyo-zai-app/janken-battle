if(tuning.embedded){
 document.body.dataset.tuningPreview='';
 // Use the actual game, with no playable controls inside the preview frame.
 document.getElementById('page').inert=true;
 window.tuningPreview={
  ready:()=>document.documentElement.dataset.forestArt==='ready',
  prepare:()=>forestActors.preload(),
  play:scenario=>{if(!tuningGame.configure(scenario))return false;adventureGame.sample(scenario.map);healthGame.start(scenario.hp,true);return tuningGame.play()},
  busy:tuningGame.busy,
  stop:()=>stageSound.exit(),
  unlock:()=>stageSound.enter()
 };
}
else{
 // Keep the actual game document alive: the same opponent, lesson settings and
 // input-ready turn remain underneath. The studio and preview own no game state.
 const link=el('tuning-open'), page=el('page');
 let studio=null;
 link.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  e.preventDefault();
  if(model.busy||studio)return;
  const frame=document.createElement('iframe');
  frame.id='tuning-studio-frame';frame.title='開発者モード';
  frame.allow='autoplay; clipboard-write';
  frame.src='./developer.html?in-game=1';
  studio=frame;
  closeGear();
  page.inert=true;
  stageSound.exit();
  document.body.append(frame);
 });
 window.tuningHost={
  close(source,values,presentation){
   if(!studio||studio.contentWindow!==source)return false;
   const frame=studio;studio=null;
   frame.remove();
   page.inert=false;
   tuningGame.applySaved(values,undefined,presentation);
   adventureGame.refresh();
   healthGame.refresh();
   if(model.mode)stageSound.enter();
   toolsFocus(link);
   return true;
  }
 };
}
