(()=>{
const art=el('background-art'),catalog=window.adventureCatalog,cache=new Map(),boxes=[];
function overlay(cls){const b=document.createElement('div');b.className=cls;arena.append(b);return b}
const hearts=healthLab.create(overlay('hp-overlay'),healthLab.defaults),map=mapLab.create(overlay('map-overlay map-sheet'),mapLab.defaults);
let live,route,stage=0,wins=0,goal=0,hp,config,foe,done=false,playing=false;
function shuffle(prev){
 let a=catalog.map(c=>c.id);
 do{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}}while(a[0]===prev);
 return a.slice(0,goal===10?4:8)
}
function preload(id){
 if(!id)return;
 if(!cache.has(id))cache.set(id,Promise.all(Object.values(files[id]).map(src=>{let im=new Image;im.src=src;return im.decode().then(()=>im)})));
 return cache.get(id)
}
const testing=window.frameElement && new URLSearchParams(parent.location.search).get('test')==='1';
let effects=true;
function motion(){
 if(!live)return;
 live.scene.setMotion(playing&&effects&&!document.hidden);
 live.layer.querySelector('.adventure-motion').hidden=!effects;
}
if(testing){
 compareMeter=true;
 window.sceneCheck={
  scenes:catalog.map(({id,name})=>({id,name})),
  setEffects(v){if(effects!==v){effects=v;motion()}},
  prepare(i){model.opponent=HANDS[i];showOpponentPreview(model.opponent)},
  launch(i){pick(HANDS[(i+1)%3])}
 };
}
document.addEventListener('visibilitychange',motion);
async function switchTo(id){
 await preload(id);
 const old=live,layer=document.createElement('div');layer.className='adventure-layer';
 const still=document.createElement('div'),m=document.createElement('div');still.className='adventure-still';m.className='adventure-motion';layer.append(still,m);art.append(layer);
 const scene=factories[id]({still,motion:m,base:new URL("forests/"+id+"/",document.baseURI)});scene.setMotion(false);
 await Promise.all([...still.querySelectorAll('img')].map(im=>im.decode()));
 await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
 old?.scene.setMotion(false);live={layer,scene};layer.classList.add('shown');art.dataset.forest=id;motion();
 if(old)setTimeout(()=>{old.scene.destroy();old.layer.remove()},270);
 for(const key of cache.keys())if(key!==id)cache.delete(key);
 preload(route[stage+1]);
}
window.prefsFromHome=c=>{compareState.speed=c.speed;compareState.skipMode=c.skip;stageSound.update({seOn:true,impactOn:true,se:c.se,impact:c.se},false)};
window.beginAdventure=async(c)=>{
 config=c;goal=c.goal;wins=stage=0;done=false;playing=true;hp=c.max;route=shuffle();foe=Math.floor(Math.random()*4);
 if(testing){
  route=[parent.checkForest];foe=1;effects=true;
  config={...c,life:false,hand:0,speed:100,skip:'always'};c=config;
 }
 roundRecap.reset();forestActors.clearCast();heroReaction.clear();arenaFold.reset();window.prefsFromHome(c);
 document.body.className='wait';enterMode(c.hand?'hide':'see',false,foe,false);
 hearts.update({...healthLab.defaults,enabled:!!c.life,max:hp,recover:!!c.heal},hp);
 map.update({...mapLab.defaults,style:goal?'MAP02':'off',goal:goal||10},0);
 await switchTo(route[0])
};
window.arrive=()=>{document.body.className='jump';enterMode(model.mode,false,foe,true)};
window.reveal=()=>document.body.className='';
window.stageExit=()=>{playing=false;motion();stageSound.exit();game.hidden=true;model.mode=null;wins=0;hp=0;route=[]};
window.unlock=()=>stageSound.enter();
window.statusBattle=()=>({busy:model.busy,played:model.played,wins,goal,stage,hp,forest:art.dataset.forest});
const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
window.advance=async outcome=>{
 if(done)return true;
 if(outcome==='loss'&&config.life){
  hearts.change(--hp);
  if(hp===0){done=true;await wait(320);parent.finish(false);return true}
 }
 if(outcome!=='win')return false;
 wins++;
 parent.prepareMilestone?.(wins,goal);
 if(config.life&&config.heal&&hp<config.max)hearts.change(++hp);
 if(goal)map.move(wins);
 if(wins===goal){done=true;await wait(420);parent.finish(true);return true}
 const change=goal===10?[2,5,8].includes(wins):goal===20?[2,5,7,10,12,15,17].includes(wins):wins%3===0;
 if(change){
  if(goal)await wait(420);
  if(++stage===8){route=shuffle(route[7]);stage=0}
  await switchTo(route[stage]);await wait(240)
 }
 return false
};
prepareAttacks();
if(window.frameElement&&new URLSearchParams(parent.location.search).get('measure')==='1')compareMeter=true;
forestActors.preload().then(ok=>{window.loaded=ok});
})();
