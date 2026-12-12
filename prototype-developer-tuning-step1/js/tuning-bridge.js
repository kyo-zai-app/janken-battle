if(tuning.embedded){
 document.body.dataset.tuningPreview='';
 // Use the actual game, with no playable controls inside the preview frame.
 document.getElementById('page').inert=true;
 window.tuningPreview={
  ready:()=>document.documentElement.dataset.forestArt==='ready',
  prepare:()=>forestActors.preload(),
  play:scenario=>tuningGame.configure(scenario)&&tuningGame.play(),
  busy:tuningGame.busy,
  stop:()=>stageSound.exit(),
  unlock:()=>stageSound.enter()
 };
}
