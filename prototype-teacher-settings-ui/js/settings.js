// Comparison affects rendering only. It never draws an opponent hand or alters a round.
const compareOptions = {
  speed:{label:'あそぶ はやさ',values:tuning.learningSpeeds,initial:100,names:['ゆっくり','ふつう','はやい']},
  hand:{label:'あいての ての おおきさ',values:[150,175,200],initial:150,names:['ふつう','おおきい','もっと おおきい']},
  skipMode:{label:'けっかの スキップ',values:['never','tap','always'],initial:'tap',names:['しない','タップでスキップ','いつもスキップ']}
};
// 140 keeps the far landing above mid-height; the foreground figure is cropped by the stage.
const depths={
  70:{x:73,base:80,h:45},
  80:{x:72,base:75,h:40},
  90:{x:71,base:69,h:36},
  100:{x:70,base:62,h:32},
  120:{x:69,base:54,h:28},
  140:{x:68,base:47,h:25},
  160:{x:67,base:40,h:21}
};
const comparison=el('comparison'), compareTrigger=el('compare-open');
// Freeze accepted decisions separately from the values this browser may remember.
const fixedCombat = Object.freeze({layoutStudy:'expanded',tieTail:'short',reaction:'M03',celebrationDelay:500,spiritSize:120,heroScale:110,recapSize:150,
 reactionTime:600,attack:125,recapLayout:'horizontal',launchVersion:'sprout',launchPosition:1,heroPosition:9,layout:'inset',depth:160,facing:'front'});
const teacherStorage='janken.teacher.final-trial.v2';
const teacherKeys=Object.keys(compareOptions);
function storedObject(key){
  try{
    const data=JSON.parse(localStorage.getItem(key));
    if(data&&typeof data==='object'&&!Array.isArray(data))return data;
  }catch{}
  return {};
}
function combatPreferences(saved,keys){
  return Object.fromEntries(keys.map(key=>{
    const {initial,values}=compareOptions[key], value=saved[key];
    const valid=values.find(v=>v===value||(typeof value==='string'&&String(v)===value));
    return [key,valid??initial];
  }));
}
function loadCombatPreferences(){
  const current=storedObject(teacherStorage);
  const previous=storedObject('janken.teacher.final-trial.v1');
  const legacy=storedObject('janken.combat.settings.v1');
  // Keep prior trial storage intact. Unsupported hand sizes (100/125) use 150.
  return combatPreferences({speed:legacy.speed,...previous,...current},teacherKeys);
}
function saveCombatPreferences(){
  try{
    localStorage.setItem(teacherStorage,JSON.stringify(Object.fromEntries(teacherKeys.map(k=>[k,compareState[k]]))));
    return true;
  }catch{return false}
}
const compareState=Object.assign(
  Object.fromEntries(Object.entries(compareOptions).map(([key,opt])=>[key,opt.initial])),
  loadCombatPreferences()
);
for(const [key,value] of Object.entries(fixedCombat)){
  Object.defineProperty(compareState,key,{value,enumerable:true,writable:false,configurable:false});
}


for(const [key,opt] of Object.entries(compareOptions)){
  const row=document.createElement('fieldset'), title=document.createElement('legend');
  title.textContent=opt.label;row.append(title);row.dataset.setting=key;
  const choices=document.createElement('div');choices.className='compare-choices';
  for(const [i,value] of opt.values.entries()){
    const label=document.createElement('label'), input=document.createElement('input'), span=document.createElement('span');
    input.type='radio';input.name=key;input.value=String(value);input.checked=value===compareState[key];
    span.textContent=opt.names?opt.names[i]:value+'%';label.append(input,span);choices.append(label);
    input.addEventListener('change',()=>{
      if(!input.checked||model.busy)return;
      compareState[key]=value;applyComparison();el('compare-status').textContent=saveCombatPreferences()?'':'このブラウザでは設定を保存できません。';
    });
  }
  row.append(choices);el('comparison-controls').append(row);
}
function applyComparison(){
  syncStage();
  arena.dataset.launchVersion=compareState.launchVersion;
  for(const i of comparison.querySelectorAll('input[name=launchPosition]'))i.disabled=compareState.launchVersion==='base';
  const d=depths[compareState.depth], css=arena.style;
  game.dataset.layout=compareState.layout;
  // Move the same controls, preserving their listeners, tab order, and current round.
  const choices=el('choices');
  if(compareState.layout==='inset'){
    if(choices.parentNode!==arena)arena.append(choices);
  }else if(choices.parentNode!==game)game.insertBefore(choices,el('announce'));
  css.setProperty('--foe-x',d.x+'%');
  css.setProperty('--foe-y',d.base+'%');
  css.setProperty('--foe-h',d.h+'%');
  css.setProperty('--badge-y',Math.max(17,d.base-d.h*.99)+'%');
  css.setProperty('--hero-shift',compareState.heroPosition+'%');
  // Keep the old 112% box intact. Scale its art and effects at the boot point.
  css.setProperty('--hero-magnify',1.12);
  heroPortrait.fit();
  css.setProperty('--hand-scale',compareState.hand/100);
  heroReaction.settings();
  heroPortrait.idle();
  arena.dataset.depth=String(compareState.depth);
  arena.dataset.attack=String(compareState.attack);
  forestActors.fitStage();
}
function showComparison(open){
  if(model.busy||(!el('bench').hidden&&open))return;
  if(open)heroReaction.clear();
  comparison.hidden=!open;
  el('page').inert=open;
  if(open){el('compare-status').textContent='';comparison.querySelector('.teacher-scroll').scrollTop=0;el('compare-close').focus({preventScroll:true})}
  else toolsFocus(compareTrigger);
}
compareTrigger.addEventListener('click',()=>showComparison(true));
el('compare-close').addEventListener('click',()=>showComparison(false));
el('compare-reset').addEventListener('click',()=>{
  if(model.busy)return;
  for(const [key,opt] of Object.entries(compareOptions)){
    compareState[key]=opt.initial;
    comparison.querySelector('input[name="'+key+'"][value="'+opt.initial+'"]').checked=true;
  }
  applyComparison();const audioOK=stageSound.reset();el('compare-status').textContent=saveCombatPreferences()&&audioOK?'はじめの せっていに もどしました':'はじめの せっていに もどしました。このブラウザでは保存できません。';
});
comparison.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();showComparison(false);return}
  if(event.key!=='Tab')return;
  const all=[...comparison.querySelectorAll('button,summary,a,input:not([type=radio]),input[type=radio]:checked')].filter(n=>!n.disabled&&n.getClientRects().length&&(!n.closest('details')||n.matches('summary')||n.closest('details').open));
  if(event.shiftKey&&document.activeElement===all[0]){event.preventDefault();all.at(-1).focus()}
  else if(!event.shiftKey&&document.activeElement===all.at(-1)){event.preventDefault();all[0].focus()}
});
function sizeArena(){
  if(!arena.clientHeight)return;
  arena.style.setProperty('--board-height',arena.clientHeight+'px');
}
new ResizeObserver(sizeArena).observe(arena);
applyComparison();

