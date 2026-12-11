/* Only the hero artwork layer. Combat calls impact once, and clear at input /
   navigation. No control over the round clock, input lock, sound or enemy. */
const heroReaction=(()=>{
  const config={mode:'M02',duration:600};
  const ids={win:'pose-V03-B',loss:'pose-D02'};
  let active=false,timeout=0,assetState='loading';
  const art=()=>el('heroLook'), fighter=()=>el('heroF');
  function clear(){
    if(!active)return;
    clearTimeout(timeout);timeout=0;active=false;
    const f=fighter();delete f.dataset.reaction;delete f.dataset.reactionKind;
    use(art(),compareState.facing==='front'?'hero':'hero-back');
  }
  function impact(outcome){
    if(config.mode==='M00'||!ids[outcome]||assetState!=='ready'||compareState.facing!=='front')return false;
    clear();
    const f=fighter();
    f.style.setProperty('--reaction-ms',config.duration+'ms');
    use(art(),ids[outcome]);active=true;
    f.dataset.reactionKind=outcome;f.dataset.reaction=config.mode;
    timeout=setTimeout(clear,config.duration);
    return true;
  }
  async function preload(){
    const loads=Object.values(ids).map(async id=>{
      const url=el(id).querySelector('image').getAttribute('href');
      const bitmap=new Image();
      if(typeof bitmap.decode==='function'){
        bitmap.src=url;
        try{await bitmap.decode();return bitmap}catch{return null}
      }
      return await new Promise(resolve=>{
        bitmap.onload=()=>resolve(bitmap);
        bitmap.onerror=()=>resolve(null);
        bitmap.src=url;
      });
    });
    // Keep both decoded images alive but never place a second sprite on stage.
    const decoded=await Promise.all(loads);
    assetState=decoded.every(Boolean)?'ready':'failed';
    document.body.dataset.reactionAssets=assetState;
    heroReaction.decoded=decoded;
    updateHint();
  }
  function updateHint(){
    const msg=el('reaction-hint');
    if(msg)msg.textContent=compareState.facing!=='front'?'後ろ向きの比較では現行の反応になります。':
      assetState==='loading'?'反応の絵を準備中。':'failed'===assetState?'絵を読み込めなかったため現行の反応になります。':
      config.mode==='M00'?'M00では元の反応を再生します。表示時間はM01〜M03で使います。':
      '到達した瞬間に切り替えます。表示中でも次の手を選べます。';
  }
  function settings(){
    clear();
    config.mode=compareState.reaction;
    config.duration=compareState.reactionTime;
    updateHint();
  }
  return {impact,clear,preload,settings,config,state:()=>assetState};
})();
document.addEventListener('visibilitychange',()=>{if(document.hidden)heroReaction.clear()});
window.addEventListener('pagehide',()=>heroReaction.clear());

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
function chooseOpponent(random=Math.random){return HANDS[Math.floor(random()*3)]}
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
const model={mode:null,foe:0,opponent:null,busy:false,result:null,played:0};
const game=el('game'),menu=el('menu'),arena=el('arena'),fx=el('fx');
// Only the winning spirit's post-hit phase can hold the existing input lock.
const forestActors=(()=>{
 const labels=['E01','E02','E03','E04'];
 const foe=el('foeF'), shape=el('foeSprite'), hero=el('heroLook');
 const art=['forest-cast-M01',...labels.flatMap(i=>[i+'-normal',i+'-hit'])];
 const decoded=new Map();
 let casting=false,pending=null,hitId=null,departed=false;
 let hitAt=0,hitDuration=0,held=false;
 function clearCast(){
   if(casting){casting=false;use(hero,compareState.facing==='front'?'hero':'hero-back');}
 }
 function cast(){
   if(compareState.facing==='front'){casting=true;use(hero,'forest-cast-M01');}
 }
 function show(i,arrive=false){
   pending=null;hitId=null;departed=false;
   held=false;hitAt=0;hitDuration=0;
   foe.classList.remove('spirit-out','spirit-out-held','foe-appear');
   arena.dataset.spirit=labels[i];
   use(shape,labels[i]+'-normal');
   if(arrive)foe.classList.add('foe-appear');
 }
 function hitEnemy(){
   if(hitId)return;
   hitId=labels[model.foe];
   use(shape,hitId+'-hit');
   held=compareState.spiritReaction==='held';
   const dilation=100/compareState.speed-1;
   hitAt=performance.now();
   hitDuration=held?800+180*dilation:250+60*dilation;
   foe.style.setProperty('--spirit-out-ms',hitDuration+'ms');
   foe.classList.toggle('spirit-out-held',held);
   foe.classList.add('spirit-out');
 }
 function openingDelay(){
   // Start opening the cards during the last eighth of the retreat, without
   // interrupting the pose or extending the existing opening animation.
   return held&&!departed?Math.max(0,hitAt+hitDuration*.875-performance.now()):0;
 }
 function replace(){
   if(pending!==null)show(pending,true);
 }
 function queueNext(i){
   pending=i;
   if(departed||!hitId)replace();
 }
 // At the end of its existing open interval, ready() can never retain the outgoing spirit,
 // including background throttling or a browser that dropped animationend.
 foe.addEventListener('animationend',e=>{
   if(e.target!==shape.closest('svg')||!hitId||
      e.animationName!==(held?'spirit-recoil-hold-exit':'spirit-vanish'))return;
   departed=true;replace();
 });
 async function preload(){
   await Promise.all(art.map(async id=>{
     const image=new Image();
     const loaded=new Promise(resolve=>{image.onload=()=>resolve(true);image.onerror=()=>resolve(false);});
     image.src=el(id).querySelector('image').getAttribute('href');
     if(!await loaded)return;
     if(image.decode){try{await image.decode();}catch{return;}}
     decoded.set(id,image);
   }));
   document.documentElement.dataset.forestArt=decoded.size===art.length?'ready':'incomplete';
 }
 return {preload,show,cast,clearCast,hitEnemy,queueNext,replace,openingDelay};
})();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!model.busy){forestActors.clearCast();forestActors.replace()}});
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
const arenaTools=el('arena-tools'), gear=el('gear'), headerTools=document.querySelector('.top-tools');
function closeGear(){el('arena-toolbox').hidden=true;gear.setAttribute('aria-expanded','false')}
function syncStage(){
 const expanded=!game.hidden&&stageLayout()===expandedStage;
 const target=expanded?el('arena-toolbox'):headerTools;
 arenaTools.hidden=!expanded;
 el('page').toggleAttribute('data-expanded',expanded);
 arena.dataset.layoutStudy=stageLayout()===expandedStage?'expanded':'current';
 closeGear();
 for(const id of (expanded?['compare-open','mute','bench-open','open']:['bench-open','mute','compare-open','open']))if(el(id).parentElement!==target)target.append(el(id));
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
el('arena-toolbox').addEventListener('click',e=>{if(e.target.closest('button'))closeGear()});
arenaTools.addEventListener('keydown',e=>{if(e.key==='Escape'&&!el('arena-toolbox').hidden){closeGear();gear.focus();e.stopPropagation()}});
document.addEventListener('pointerdown',e=>{if(!arenaTools.contains(e.target))closeGear()},{passive:true});

const pickButtons=[...document.querySelectorAll('.choice')];
function use(node,id){node.setAttribute('href','#'+activeSymbol(id))}
function showHand(side,hand){
  use(el(side+'Hand'),icon(hand,side==='foe'?'palm':'back'));
  el(side+'Name').textContent=labels[hand];
  el(side+'Badge').dataset.hand=hand;
  el(side+'Badge').setAttribute('aria-label',(side==='hero'?'じぶん':'あいて')+'の手：'+labels[hand]);
}
function setBusy(value){
  model.busy=value;el('gear').disabled=value;if(value)closeGear();arena.dataset.busy=String(value);el('open').disabled=value;el('bench-open').disabled=value;el('compare-open').disabled=value;el('mute').disabled=value;
  for(const button of pickButtons){button.setAttribute('aria-disabled',String(value));button.disabled=value;}
}
function ready(){
  // Both modes commit the opponent's hand BEFORE any player input.
  model.opponent=chooseOpponent();
  showHand('hero','wait');
  showHand('foe',model.mode==='see'?model.opponent:'unknown');
  for(const b of pickButtons)b.setAttribute('aria-pressed','false');
  setBusy(false);
}
function enterMode(mode,keyboard){
  model.mode=mode;model.foe=0;model.result=null;model.played=0;
  menu.hidden=true;game.hidden=false;el('open').hidden=false;el('compare-open').hidden=false;
  el('modeTag').textContent=mode==='see'?'勝ってみよう':'じゃんけん対戦';
  el('hint').hidden=mode==='see';
  el('memory').hidden=true;el('empty').hidden=false;el('announce').textContent='';
  syncStage();forestActors.show(0);ready();
  if(keyboard)pickButtons[0].focus({preventScroll:true});
}
for(const mode of ['see','hide'])el(mode).addEventListener('click',e=>{
  if(menu.hidden||!el('audio-panel').hidden)return;
  stageSound.enter();
  enterMode(mode,e.detail===0);
});
el('open').addEventListener('click',e=>{
  if(model.busy)return;
  stageSound.exit();forestActors.clearCast();heroReaction.clear();
  game.hidden=true;menu.hidden=false;el('open').hidden=true;el('compare-open').hidden=true;model.mode=null;syncStage();
  el('foeF').classList.remove('foe-appear');
  if(e.detail===0)el('see').focus({preventScroll:true});
});
function showResult(left,right,round){
  use(el('lastL'),icon(left));use(el('lastR'),icon(right,'palm'));
  el('lastLN').textContent=labels[left];el('lastRN').textContent=labels[right];
  el('result').textContent=words[round.outcome];el('result').dataset.outcome=round.outcome;
  el('memory').hidden=false;el('empty').hidden=true;
  el('announce').textContent='じぶん '+labels[left]+'、あいて '+labels[right]+'。'+words[round.outcome]+'。'+(round.outcome==='win'?'つぎの あいて。':'おなじ あいて。');
}
