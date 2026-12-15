/* Only the hero artwork layer. Combat calls impact once, and clear at input /
   navigation. No control over the round clock, input lock, sound or enemy. */
const heroReaction=(()=>{
  const config={mode:'M02',duration:600};
  const ids={win:'pose-V03-B',loss:'pose-D02'};
  let active=false,timeout=0,assetState='loading';
  const fighter=()=>el('heroF');
  function clear(){
    if(!active)return;
    clearTimeout(timeout);timeout=0;active=false;
    const f=fighter();delete f.dataset.reaction;delete f.dataset.reactionKind;
    heroPortrait.idle();
  }
  function impact(outcome,hold=false){
    if(config.mode==='M00'||!ids[outcome]||assetState!=='ready'||compareState.facing!=='front')return false;
    clear();
    const f=fighter();
    f.style.setProperty('--reaction-ms',config.duration+'ms');
    heroPortrait.select(ids[outcome]);active=true;
    f.dataset.reactionKind=outcome;f.dataset.reaction=config.mode;
    if(!hold)timeout=setTimeout(clear,config.duration);
    return true;
  }
  function loaded(){
    assetState=Object.values(ids).every(heroPortrait.isLoaded)?'ready':'failed';
    document.body.dataset.reactionAssets=assetState;
    updateHint();
  }
  function updateHint(){
    const msg=el('reaction-hint');
    if(msg)msg.textContent=compareState.facing!=='front'?'後ろ向きの比較では現行の反応になります。':
      assetState==='loading'?'反応の絵を準備中。':'failed'===assetState?'絵を読み込めなかったため現行の反応になります。':
      config.mode==='M00'?'M00では元の反応を再生します。表示時間はM01〜M03で使います。':
      '到達した瞬間に姿勢を切り替えます。結果を表示する場合はウインドウが閉じるまで保持します。';
  }
  function settings(){
    clear();
    config.mode=compareState.reaction;
    config.duration=compareState.reactionTime;
    updateHint();
  }
  return {impact,clear,loaded,settings,config,state:()=>assetState};
})();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!model.busy)heroReaction.clear()});
window.addEventListener('pagehide',()=>{if(!model.busy)heroReaction.clear()});

const sheets={turn2:['新・改善','基準演出']};
const variants=Object.keys(sheets);
let visual=variants.at(-1);
const icon=(hand,side='back')=>/^(rock|scissors|paper)$/.test(hand)?'H06-'+hand+'-'+side:'hand-'+hand;
const activeSymbol=id=>id.startsWith('hand-')?icon(id.slice(5)):
 /^prop-(paper|bundle)$/.test(id)?'lesson-'+id:
 /^(prop)-(rock|scissors)$/.test(id)?(visual==='pass3'?'pass3-'+id:actionArt(id)):id;

'use strict';
const HANDS=Object.freeze(['rock','scissors','paper']);
const DEFEATS=Object.freeze({rock:'scissors',scissors:'paper',paper:'rock'});
const RELATION=Object.freeze({rock:'crush',scissors:'cut',paper:'wrap'});
// Pure draw: only completed/accepted rounds enter this session's nine-hand history.
function chooseOpponent(history=[],random=Math.random){
  const recent=history.slice(-9), last=recent[recent.length-1];
  const lastFive=recent.slice(-5);
  if(lastFive.length===5){
    // With a two-in-a-row cap, five rounds contain at least two distinct hands:
    // at most one hand can be due, and it cannot also be the last hand.
    const due=HANDS.find(hand=>!lastFive.includes(hand));
    if(due!==undefined)return due;
  }
  const blocked=recent.length>=2&&last===recent[recent.length-2]?last:null;
  const weights=HANDS.map(hand=>hand===blocked?0:0.85**recent.filter(h=>h===hand).length);
  let ticket=random()*weights.reduce((sum,w)=>sum+w,0);
  for(let i=0;i<weights.length;i++){
    if(ticket<weights[i])return HANDS[i];
    ticket-=weights[i];
  }
  // Protect the very upper floating-point edge without returning a banned hand.
  return HANDS[weights[2]>0?2:1];
}
function resolveRound(left,right){
  if(!HANDS.includes(left)||!HANDS.includes(right))throw new TypeError('invalid hand');
  if(left===right)return {outcome:'tie',effect:'tie',winner:null};
  const won=DEFEATS[left]===right,winner=won?left:right;
  return {outcome:won?'win':'loss',effect:RELATION[winner],winner};
}
function nextFoe(current,outcome){return outcome==='win'?(current+1)%4:current}
if(typeof module!=='undefined')module.exports={HANDS,chooseOpponent,resolveRound,nextFoe};

const el=id=>document.getElementById(id);
const labels={rock:'グー',scissors:'チョキ',paper:'パー',unknown:'ひみつ',wait:'まだ'};
const words={win:'かち',tie:'あいこ',loss:'まけ'};
const model={mode:null,foe:0,opponent:null,opponentHistory:[],busy:false,result:null,played:0};
const game=el('game'),menu=el('menu'),arena=el('arena'),fx=el('fx');
// Paint the complete hero bitmaps without an SVG symbol or image viewport.
const heroPortrait=(()=>{
 const origin=el('hero-origin'),plane=el('hero-portrait'),look=el('heroLook');
 const sparks=plane.querySelector('svg'),rig=el('hero-size-art'), boot=[92.8,150];
 const ids=['hero','hero-back','forest-cast-M01','pose-V03-B','pose-D02'];
 const frames=new Map(ids.map(id=>{
  const source=el(id).querySelector('image'), bitmap=new Image();
  const [x,y,w,h]=['x','y','width','height'].map(k=>Number(source.getAttribute(k)));
  const aspect=source.getAttribute('preserveAspectRatio');
  bitmap.alt='';bitmap.draggable=false;bitmap.hidden=true;bitmap.dataset.pose=id;
  bitmap.style.objectFit=aspect==='none'?'fill':'contain';
  bitmap.style.objectPosition=aspect==='xMidYMax meet'?'center bottom':'center';
  look.append(bitmap);
  return [id,{x,y,w,h,bitmap}];
 }));
 let showing=null,geometry='';
 function select(id){
  const bitmap=frames.get(id).bitmap;
  if(showing===bitmap)return;
  if(showing)showing.hidden=true;
  bitmap.hidden=false;showing=bitmap;look.dataset.pose=id;
 }
 function idle(){select(compareState.facing==='front'?'hero':'hero-back')}
 function fit(){
  const {width:ws,height:hs}=getComputedStyle(origin);
  const w=parseFloat(ws),h=parseFloat(hs),k=tuningGame.get('heroScale')/100;
  if(!w||!h||!origin.clientHeight)return;
  const key=[w,h,k].join('/');
  if(key===geometry)return;
  geometry=key;
  const px=Math.min(w/192,h/150), dx=(w-192*px)/2,dy=(h-150*px)/2;
  const X=x=>boot[0]+(x-boot[0])*k, Y=y=>boot[1]+(y-boot[1])*k;
  const entries=[...frames.values()];
  // Include the full victory halo as well as all 5 image rectangles.
  const pad=8/px;
  const x0=X(Math.min(54,...entries.map(p=>p.x)))-pad;
  const y0=Y(Math.min(-35,...entries.map(p=>p.y)))-pad;
  const x1=X(Math.max(174,...entries.map(p=>p.x+p.w)))+pad;
  const y1=Y(Math.max(84,...entries.map(p=>p.y+p.h)))+pad;
  const dimensions={'paint-x':dx+x0*px,'paint-y':dy+y0*px,'paint-w':(x1-x0)*px,'paint-h':(y1-y0)*px,
   'frame-x':w/2-dx-x0*px,'frame-y':h-dy-y0*px,'boot-x':(boot[0]-x0)*px,'boot-y':(boot[1]-y0)*px,
   'reference-w':192*px*k,'reference-h':150*px*k};
  for(const [n,v] of Object.entries(dimensions))plane.style.setProperty('--hero-'+n,v+'px');
  sparks.setAttribute('viewBox',[x0,y0,x1-x0,y1-y0].join(' '));
  rig.setAttribute('transform',`translate(${boot.join(' ')}) scale(${k}) translate(${-boot[0]} ${-boot[1]})`);
  for(const {x,y,w,h,bitmap} of entries)Object.assign(bitmap.style,{
   left:(X(x)-x0)*px+'px',top:(Y(y)-y0)*px+'px',width:w*px*k+'px',height:h*px*k+'px'
  });
 }
 new ResizeObserver(fit).observe(origin);
 const image=id=>frames.get(id)?.bitmap;
 const isLoaded=id=>Boolean(image(id)?.complete&&image(id).naturalWidth);
 return {ids,select,idle,fit,image,isLoaded};
})();
// Paint whole forest-spirit bitmaps in an HTML plane. Do not depend on
// browser SVG overflow for any part of an animated spirit.
const forestActors=(()=>{
 const labels=['E01','E02','E03','E04'];
 const foe=el('foeF'), body=el('foeSprite'), origin=el('foe-origin');
 const palms=HANDS.map(hand=>icon(hand,'palm'));
 const sources=[...labels.flatMap(i=>[i+'-normal',i+'-hit']),...palms];
 const nodes=new Map(),decoded=new Map(),svgReady=new Set();
 let assets=null,casting=false,pending=null,hitId=null,departed=false;
 let hitAt=0,hitDuration=0,exitClock=0,entranceClock=0,entering=false,holdingHit=false;
 let unlock=null,displayed=null,badge=null;
 let fit=0;
 const metrics=Object.fromEntries(labels.flatMap(id=>['normal','hit'].map(p=>{
   const key=id+'-'+p,image=el(key).querySelector('image');
   return [key,Object.fromEntries(['x','y','width','height'].map(k=>[k,Number(image.getAttribute(k))]))];
 })));
 function fitStage(){
   const id=arena.dataset.spirit,h=arena.clientHeight;
   if(!id||!h||!origin.clientHeight)return;
   const css=getComputedStyle(origin), w=parseFloat(css.width),box=parseFloat(css.height),top=parseFloat(css.top);
   if(!w||!box||!Number.isFinite(top))return;
   const px=Math.min(w/192,box/150), artScale=px*tuningGame.get('spiritScale')/100;
   const poses=['normal','hit'].map(p=>id+'-'+p);
   const entries=poses.map(k=>metrics[k]);
   const up=artScale*Math.max(...entries.map(p=>150-p.y));
   const half=artScale*Math.max(...entries.map(p=>Math.max(96-p.x,p.x+p.width-96)));
   const wide=2*half, foot=(box+150*px)/2;
   // Size the paint box once for both poses, including 2px AA padding.
   // None of the art crosses the sides of this compositing layer.
   const pad=2, y=foot-up-pad;
   const styles={'portrait-w':wide+pad*2,'portrait-h':up+pad*2,'portrait-y':y,
    'portrait-pivot':box-y,'spirit-travel-x':w*.33,'spirit-travel-y':box*.15,'spirit-travel-apex':w*.09};
   for(const [k,v] of Object.entries(styles))body.style.setProperty('--'+k,v+'px');
   for(const [i, key] of poses.entries()){
    const n=nodes.get(key),p=entries[i];if(!n)continue;
    Object.assign(n.style,{left:(half+pad+(p.x-96)*artScale)+'px',
     top:(up+pad+(p.y-150)*artScale)+'px',width:p.width*artScale+'px',height:p.height*artScale+'px'});
   }
   // Keep only the independent arena-boundary safety margin. This does not
   // prevent individual-image clipping and is not the fix for that problem.
   const floor=top-fit+foot,vh=innerHeight/100;
   const hop=id==='E01'?Math.min(30,Math.max(15,vh*3.3)):Math.min(47,Math.max(18,vh*5.5));
   const next=Math.max(0,Math.ceil(up*1.026+wide*.032+hop+7-floor));
   if(next!==fit){fit=next;foe.style.setProperty('--foe-fit',fit+'px');}
 }

 function impactAnchor(stage){
   return [stage.foeImpact[0],stage.foeImpact[1]+fit/(arena.clientHeight||1)];
 }
 new ResizeObserver(fitStage).observe(arena);

 function clearCast(){
   if(casting){casting=false;heroPortrait.idle();}
 }
 function cast(){
   if(compareState.facing==='front'){casting=true;heroPortrait.select('forest-cast-M01');}
 }
 function selectArt(id){
   if(displayed)displayed.hidden=true;
   displayed=nodes.get(id);
   displayed.hidden=false;
   body.dataset.pose=id;
 }
 function showBadge(hand){
   if(badge)badge.setAttribute('visibility','hidden');
   badge=nodes.get(icon(hand,'palm'));
   el('foeHand').toggleAttribute('hidden',Boolean(badge));
   if(badge)badge.removeAttribute('visibility');else use(el('foeHand'),icon(hand,'palm'));
 }
 function clearEntrance(){
   clearTimeout(entranceClock);entering=false;
   foe.classList.remove('foe-appear','spirit-jump');
 }
 function landed(){
   if(!entering)return;
   clearEntrance();
   release();
 }
 function show(i,arrive=false){
   clearTimeout(exitClock);clearEntrance();
   pending=null;hitId=null;departed=false;hitAt=0;hitDuration=0;holdingHit=false;
   foe.classList.remove('spirit-out','spirit-out-fade','spirit-dusting','spirit-recap-hold','spirit-recap-exit');
   arena.dataset.spirit=labels[i];
   selectArt(labels[i]+'-normal');
   fitStage();
   if(arrive){
     entering=true;
     foe.classList.add('foe-appear','spirit-jump','spirit-dusting');
     entranceClock=setTimeout(landed,285+65);
   }
 }
 function hitEnemy(hold=false){
   if(hitId)return;
   hitId=labels[model.foe];
   selectArt(hitId+'-hit');
   const dilation=100/compareState.speed-1;
   hitAt=performance.now();
   hitDuration=600+180*dilation;
   holdingHit=hold;
   if(holdingHit){
     foe.style.setProperty('--spirit-hold-ms',(hitDuration/2)+'ms');
     foe.classList.add('spirit-out','spirit-recap-hold');return;
   }
   foe.style.setProperty('--spirit-out-ms',hitDuration+'ms');
   foe.classList.add('spirit-out','spirit-out-fade');
   exitClock=setTimeout(exitDone,hitDuration+65);
 }
 function dismissHit(){
   if(!holdingHit||!hitId)return;
   holdingHit=false;hitDuration/=2;hitAt=performance.now();
   foe.style.setProperty('--spirit-out-ms',hitDuration+'ms');
   foe.classList.replace('spirit-recap-hold','spirit-recap-exit');
   exitClock=setTimeout(exitDone,hitDuration+65);
 }
 function openingDelay(){
   return departed?0:Math.max(0,hitAt+hitDuration-60-performance.now());
 }
 function release(){
   if(entering||pending!==null||!unlock)return;
   const cb=unlock;unlock=null;cb();
 }
 function replace(){
   if(pending!==null&&departed)show(pending,true);
   release();
 }
 function exitDone(){
   if(!hitId||departed)return;
   clearTimeout(exitClock);departed=true;replace();
 }
 function queueNext(i){pending=i;if(!hitId)departed=true;replace();}
 function whenSettled(cb){unlock=cb;release();}
 foe.addEventListener('animationend',e=>{
   if(e.animationName==='spirit-dust-tail'&&e.target===foe.querySelector('.spirit-dust')){
     foe.classList.remove('spirit-dusting');return;
   }
   if(e.target!==body)return;
   if(e.animationName==='spirit-hop'){landed();return}
   if(e.animationName==='spirit-recoil-fade'||e.animationName==='spirit-recap-fade')exitDone();
 });
 function directImage(id){
   if(nodes.has(id))return nodes.get(id);
   const palm=palms.includes(id);
   const node=palm?el(id).querySelector('image').cloneNode(false):new Image();
   if(palm){
    node.removeAttribute('href');node.setAttribute('visibility','hidden');
    el('foeHand').parentElement.append(node);
   }else{
    node.hidden=true;node.alt='';node.draggable=false;node.dataset.pose=id;
    body.append(node);
   }
   nodes.set(id,node);return node;
 }
 function checkLoad(img,url,cache,html=false){
   return new Promise(resolve=>{
     const done=ok=>{
       clearTimeout(timeout);
       img.removeEventListener('load',loaded);img.removeEventListener('error',failed);
       if(!ok){if(html)img.removeAttribute('src');else img.removeAttribute('href');}
       resolve(ok);
     };
     const loaded=()=>{if(html)cache.set(url,img);else cache.add(img);done(true);};
     const failed=()=>done(false);
     const timeout=setTimeout(failed,14000);
     img.addEventListener('load',loaded,{once:true});img.addEventListener('error',failed,{once:true});
     if(html)img.src=url;else img.setAttribute('href',url);
   });
 }
 function preload(){
   if(assets)return assets;
   document.documentElement.dataset.forestArt='loading';
   // Await the actual on-stage nodes plus bitmap decoding before enabling play.
   // Successful assets stay warm if a transient network error requires a retry.
   assets=Promise.all([...sources,...heroPortrait.ids,
     ...HANDS.map(h=>icon(h))].map(async id=>{
     const url=el(id).querySelector('image').getAttribute('href');
     const direct=sources.includes(id)?directImage(id):heroPortrait.image(id);
     const palm=palms.includes(id);
     const nodeReady=!palm||svgReady.has(direct)||checkLoad(direct,url,svgReady);
     const img=(palm?null:direct)||decoded.get(url)||new Image();
     const loaded=decoded.has(url)||await checkLoad(img,url,decoded,true);
     if(!loaded){await nodeReady;return false;}
     // WebKit may reject decode on an otherwise loaded image. The live node's
     // own load event still has to succeed; do not wait indefinitely on decode.
     if(typeof img.decode==='function'){
       let timer;
       try{await Promise.race([img.decode(),new Promise(r=>{timer=setTimeout(r,5000)})]);}catch{}
       finally{clearTimeout(timer);}
     }
     return nodeReady;
   })).then(results=>{
     heroReaction.loaded();
     const ok=results.every(Boolean);
     document.documentElement.dataset.forestArt=ok?'ready':'incomplete';
     if(!ok)assets=null;
     return ok;
   });
   return assets;
 }
 return {preload,show,showBadge,cast,clearCast,hitEnemy,dismissHit,queueNext,whenSettled,openingDelay,fitStage,impactAnchor};
})();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!model.busy)forestActors.clearCast()});
window.addEventListener('pagehide',()=>forestActors.clearCast());

// Geometry is shared by art, preview, launch, contact, arrival, and the card pile.
const expandedStage=Object.freeze({
 heroX:.218,foeX:.735,foeY:.404,own:[.434,.696,1.66],rival:[.610,.207,1.83],
 heroImpact:[.405,.697], foeImpact:[.740,.327], contact:[.559,.449], pile:[.390,.894]
});
const oldStage=Object.freeze({
 own:[.377,.692,1.66],rival:[.655,.241,1.83],foeImpact:[.795,.366],
 contact:[.555,.452],pile:[.335,.894]
});
function stageLayout(){return compareState.layoutStudy==='expanded'?expandedStage:oldStage;}
function heroStagePoint(x,y){
 const k=tuningGame.get('heroScale')/100;
 if(k===1)return [x,y];
 const rect=arena.getBoundingClientRect(), m=el('hero-size-art').ownerSVGElement.getScreenCTM();
 if(!m||!arena.clientWidth||!arena.clientHeight)return [x,y];
 const boot=new DOMPoint(92.8,150).matrixTransform(m);
 const px=(boot.x-rect.left-arena.clientLeft)/arena.clientWidth;
 const py=(boot.y-rect.top-arena.clientTop)/arena.clientHeight;
 return [px+(x-px)*k,py+(y-py)*k];
}

// Mid-coat point shared by M01 and D02 in the original 192 × 150 art.
// Apply the actual painted figure's transform (including the boot-pivot scale).
function heroBodyInFx(at){
 const m=el('hero-size-art').getScreenCTM(), r=arena.getBoundingClientRect();
 if(!m||!arena.clientWidth||!arena.clientHeight)return null;
 const {x,y}=new DOMPoint(99,80).matrixTransform(m);
 return at((x-r.left-arena.clientLeft)/arena.clientWidth,(y-r.top-arena.clientTop)/arena.clientHeight);
}
function heroArrival(at,start,scale,effect){
 const body=heroBodyInFx(at);
 if(!body)return null;
 const dx=body[0]-start[0],dy=body[1]-start[1],length=Math.hypot(dx,dy)||1;
 // The blade tip leads further than the rocky edge or the wrapped stone.
 // Let the front edge enter the coat instead of placing the entire prop on it.
 const front=scale*({crush:29,cut:35,wrap:31}[effect]??18);
 const bulk=scale*({crush:10,wrap:8}[effect]??0);
 return [body[0]-dx/length*front,body[1]-dy/length*front+bulk];
}
const arenaTools=el('arena-tools'), gear=el('gear'), headerTools=document.querySelector('.top-tools');
const showDeveloperEntry=true; // Turn off only for release; developer.html stays available.
const showDrawingEntry=new URLSearchParams(location.search).get('draw-study')==='1';
function closeGear(){el('arena-toolbox').hidden=true;gear.setAttribute('aria-expanded','false')}
function syncStage(){
 const expanded=!game.hidden&&stageLayout()===expandedStage;
 const target=expanded?el('arena-toolbox'):headerTools;
 arenaTools.hidden=!expanded;
 el('page').toggleAttribute('data-expanded',expanded);
 arena.dataset.layoutStudy=stageLayout()===expandedStage?'expanded':'current';
 closeGear();
 el('tuning-open').hidden=!showDeveloperEntry;
 el('bench-open').hidden=!showDrawingEntry||!game.hidden;
 for(const id of ['compare-open','open','tuning-open'])target.append(el(id));
}
function toolsFocus(original){
 const next=!arenaTools.hidden?gear:original;next.focus({preventScroll:true});
}
for(const [key,value] of Object.entries({'hero-x':expandedStage.heroX,'foe-x':expandedStage.foeX,
 'foe-y':expandedStage.foeY,'rival-x':expandedStage.rival[0],'rival-y':expandedStage.rival[1]})){
 arena.style.setProperty('--step3-'+key,value*100+'%');
}
gear.addEventListener('click',()=>{
 const tools=el('arena-toolbox'),open=tools.hidden;
 tools.hidden=!open;gear.setAttribute('aria-expanded',String(open));
 if(open)el('compare-open').focus({preventScroll:true});
});
el('arena-toolbox').addEventListener('click',e=>{if(e.target.closest('button,a'))closeGear()});
arenaTools.addEventListener('keydown',e=>{if(e.key==='Escape'&&!el('arena-toolbox').hidden){closeGear();gear.focus();e.stopPropagation()}});
document.addEventListener('pointerdown',e=>{if(!arenaTools.contains(e.target))closeGear()},{passive:true});

const pickButtons=[...document.querySelectorAll('.choice')];
function use(node,id){node.setAttribute('href','#'+activeSymbol(id))}
// A preview belongs to the next selection, never to the previous result.
function showOpponentPreview(hand){
  forestActors.showBadge(hand);
  el('foeName').textContent=labels[hand];
  el('foeBadge').dataset.hand=hand;
  el('foeBadge').setAttribute('aria-label','あいての手：'+labels[hand]);
}
function setBusy(value){
  el('foeBadge').hidden=value||!model.mode||healthGame.locked();
  model.busy=value;el('gear').disabled=value;if(value)closeGear();arena.dataset.busy=String(value);el('open').disabled=value;el('bench-open').disabled=value;el('compare-open').disabled=value;
  const cannotPick=value||healthGame.locked();
  for(const button of pickButtons){button.setAttribute('aria-disabled',String(cannotPick));button.disabled=cannotPick;}
}
function ready(){
  roundRecap.reset();
  healthGame.settle();
  if(healthGame.locked()){model.opponent=null;setBusy(false);return}
  // Both modes commit the opponent's hand BEFORE any player input.
  model.opponent=tuning.embedded?null:chooseOpponent(model.opponentHistory);
  showOpponentPreview(model.mode==='see'&&model.opponent?model.opponent:'unknown');
  for(const b of pickButtons)b.setAttribute('aria-pressed','false');
  setBusy(false);
}
function enterMode(mode,keyboard,initialFoe=0,arrival=true){
  model.opponentHistory.length=0;
  if(!tuning.embedded){adventureGame.reset();healthGame.start();}
  model.mode=mode;model.foe=initialFoe;model.result=null;model.played=0;
  menu.hidden=true;game.hidden=false;el('open').hidden=false;el('compare-open').hidden=false;
  el('hint').hidden=mode==='see';
  el('announce').textContent='';
  syncStage();heroPortrait.fit();setBusy(true);
  forestActors.show(initialFoe,arrival);
  forestActors.whenSettled(()=>{
    ready();
    if(keyboard)pickButtons[0].focus({preventScroll:true});
  });
}
const modeButtons=['see','hide'].map(el);
let startingMode=false;
function startModeButtons(){
  modeButtons.forEach(button=>button.disabled=false);
  forestActors.preload();
}
for(const button of modeButtons)button.addEventListener('click',async e=>{
  if(startingMode||menu.hidden||!el('comparison').hidden||!el('bench').hidden)return;
  startingMode=true;
  const keyboard=e.detail===0,status=el('forest-status');
  // Keep audio permission inside the original touch/click event.
  stageSound.enter();
  modeButtons.forEach(b=>b.setAttribute('aria-disabled','true'));
  if(document.documentElement.dataset.forestArt!=='ready'){
    status.textContent='もりの じゅんびちゅう…';status.hidden=false;
  }
  const ok=await forestActors.preload();
  startingMode=false;
  modeButtons.forEach(b=>b.removeAttribute('aria-disabled'));
  if(!ok){
    stageSound.exit();
    status.textContent='もりの えを よみこめませんでした。もういちど おしてね。';
    status.hidden=false;
    return;
  }
  status.hidden=true;
  if(!el('comparison').hidden||!el('bench').hidden){stageSound.exit();return;}
  enterMode(button.id,keyboard);
});
const returnConfirm=el('return-confirm');
function askReturn(show){
  if(show&&(model.busy||game.hidden))return;
  returnConfirm.hidden=!show;el('page').inert=show;
  (show?el('return-stay'):gear).focus({preventScroll:true});
}
el('open').addEventListener('click',()=>askReturn(true));
el('return-stay').addEventListener('click',()=>askReturn(false));
el('return-yes').addEventListener('click',()=>{
  if(returnConfirm.hidden||model.busy)return;
  askReturn(false);
  stageSound.exit();roundRecap.reset();forestActors.clearCast();heroReaction.clear();
  game.hidden=true;menu.hidden=false;el('open').hidden=true;model.mode=null;syncStage();
  el('foeF').classList.remove('foe-appear');el('see').focus({preventScroll:true});
});
returnConfirm.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();askReturn(false);return;}
  if(e.key==='Tab'){
    e.preventDefault();
    (document.activeElement===el('return-stay')?el('return-yes'):el('return-stay')).focus();
  }
});
function showResult(left,right,round){
  el('announce').textContent='じぶん '+labels[left]+'、あいて '+labels[right]+'。'+words[round.outcome]+'。'+(round.outcome==='win'?'つぎの あいて。':'おなじ あいて。');
}
