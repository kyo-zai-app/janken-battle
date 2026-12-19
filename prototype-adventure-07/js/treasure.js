music.push('chest/key.mp3','chest/sparkle.mp3');
function preloadTreasure(){
 for(const name of ['bg.webp','chest.png','seed.png']){
  const img=new Image();img.fetchPriority='low';img.src='chest/'+name
 }
}
async function treasure(){
 const f=document.createElement('iframe');
 f.title='たからばこ';f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:none;z-index:1;opacity:0;transition:opacity .35s;pointer-events:none';
 await new Promise(resolve=>{
  const fallback=setTimeout(resolve,12000);
  f.onload=()=>{
   const w=f.contentWindow,box=f.contentDocument?.querySelector('#box');
   if(!box||!box.onclick){resolve();return}
   clearTimeout(fallback);
   w.chestTap=()=>{ac.resume();chime(5,0,2);chime(6,.16,5)};
   w.chestDone=resolve;
   f.style.opacity=1;f.style.pointerEvents='auto';box.disabled=false
  };
  f.src='chest/index.html';ending.before(f)
 });
 f.style.pointerEvents='none';ending.style.zIndex='2';
 setTimeout(()=>{f.remove();ending.style.zIndex=''},1500)
}
function chime(i,offset,db){
 if(muted||!buffers[i]||+vol[1].value===0)return;
 const a=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+offset;
 a.buffer=buffers[i];a.connect(g).connect(ac.destination);
 const level=vol[1].value/70*10**(db/20);
 g.gain.setValueAtTime(level,t);
 if(i===6){
  g.gain.setValueAtTime(level,t+3.8);
  g.gain.linearRampToValueAtTime(0,t+4.8)
 }
 a.start(t)
}
