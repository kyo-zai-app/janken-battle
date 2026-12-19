// Fetch only the visible edge tiles. Keep the original centre at its native resolution.
const landscape=matchMedia('(min-aspect-ratio:13334/10000)');
function edges(name){
 if(!landscape.matches)return [];
 return name==='CLEAR-R5-02'?[name+'-wide']:[name+'-0',name+'-1254']
}
function loadPainting(name,priority='low'){
 const image=new Image();
 image.fetchPriority=priority;
 image.src='assets/art/'+name+'.webp';
 return image.decode().then(()=>image)
}
Promise.allSettled([
 ...['home','logo','wood',...edges('home')].map(n=>loadPainting(n,'high')),
 document.fonts.load('32px T1','ダンジョンむげんルール')
]).then(results=>{
 if(results.some(r=>r.status==='rejected'))console.warn('Home asset decode incomplete');
 stage.classList.remove('preparing');
 performance.mark('home-art-ready');
 return true;
});
const finalNames=['CLEAR-R5-02','CLEAR-R6-B2','rest'];
const prepared=new Map();
function preparePicture(i){
 const key=i+'-'+landscape.matches;
 if(!prepared.has(key)){
  const p=pictures[i];
  if(!p.hasAttribute('src')){p.fetchPriority='low';p.src=p.dataset.src}
  const ready=Promise.all([p.decode(),...(i===2?edges("rest").map(n=>loadPainting(n)):[])])
   .catch(()=>{prepared.delete(key);return null});
  prepared.set(key,ready)
 }
 return prepared.get(key)
}
function warmEndings(goal,life){
 if(life){preparePicture(2);loadClip(4)}
 if(goal)[3,5,6].forEach(loadClip)
}
function freeEndings(){
 prepared.clear();
 for(const p of pictures){p.hidden=true;p.removeAttribute('src')}
 ending.removeAttribute('data-scene');
 [3,4,5,6].forEach(releaseClip);
}
// Stage the two choices separately, on already-settled wins before the final one.
window.prepareMilestone=(wins,goal)=>{
 if(goal && wins===goal-1)preloadTreasure();
 if(goal && wins===Math.floor(goal*.3))preparePicture(0);
 if(goal && wins===Math.floor(goal*.6))preparePicture(1);
};
