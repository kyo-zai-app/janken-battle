// Comparison affects rendering only. It never draws an opponent hand or alters a round.
const compareOptions = {

  recapLayout:{label:'結果ウインドウの並び',values:['vertical','horizontal'],initial:'horizontal',names:['A　縦型','B　横型']},
  recapTime:{label:'戦闘結果の静止表示時間',values:[0,900,1500,2500],initial:900,names:['なし','標準　0.90秒','1.50秒','2.50秒']},
  speed:{label:'学習速度',values:[100,75,60],initial:100,names:['通常 100%','低速 75%','さらに低速 60%']},
  launchVersion:{label:'戦闘演出',values:['base','draft','ribbon','sprout'],initial:'sprout',names:['現行版','新・第1案','新・第2案','新演出版（第3案）']},
  launchPosition:{label:'手の前後位置',values:[0,1,2],initial:1,names:['① キャラ寄り','② 標準','③ 戦闘中央寄り']},
  reactionTime:{label:'ポーズの表示時間',values:[400,600],initial:600,names:['みじかい','ふつう']},
  heroPosition:{label:'主人公の位置',values:[0,4.5,9],initial:9,names:['現状','中央寄り ①','中央寄り ②']},
  layout:{label:'操作ボタンの配置',values:['left','inset'],initial:'inset',names:['C　左端1列','D　画面内']},
  depth:{label:'奥行き',values:[70,80,90,100,120,140,160],initial:160},
  facing:{label:'主人公の向き',values:['front','back'],initial:'front',names:['斜め前','斜め後ろ']},
  hand:{label:'相手の手',values:[100,125,150,175,200],initial:150},
  attack:{label:'固有攻撃の大きさ',values:[125,150],initial:125,names:['ふつう','おおきい']}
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
const fixedCombat = Object.freeze({layoutStudy:'expanded',tieTail:'short',reaction:'M03',celebrationDelay:500,spiritSize:120,heroScale:110,recapSize:150});
const combatStorage = 'janken.combat.settings.v1';
// Keep this comparison separate from the old theme, ratios and trial lengths.
const priorRecapStorage = 'janken.recap-art-study.v1';
const earlierRecapStorage = 'janken.battle-window-balance.v1';
const letteringRecapStorage = 'janken.recap-lettering.v1';
const recapStorage = 'janken.recap-orientation.v1';
const savedCombatKeys = Object.freeze(['speed','reactionTime','attack']);
const savedRecapKeys = Object.freeze(['recapLayout','recapTime']);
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
  return {
    ...combatPreferences(storedObject(combatStorage),savedCombatKeys),
    ...combatPreferences({recapTime:storedObject(letteringRecapStorage).recapTime??storedObject(priorRecapStorage).recapTime??storedObject(earlierRecapStorage).recapTime,...storedObject(recapStorage)},savedRecapKeys)
  };
}
function saveCombatPreferences(){
  try{
    const take=keys=>Object.fromEntries(keys.map(key=>[key,compareState[key]]));
    // The older prototype shares this origin; don't erase its comparison values.
    localStorage.setItem(combatStorage,JSON.stringify({...storedObject(combatStorage),...take(savedCombatKeys)}));
    localStorage.setItem(recapStorage,JSON.stringify(take(savedRecapKeys)));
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
if(!tuning.embedded)saveCombatPreferences();

for(const [key,opt] of Object.entries(compareOptions)){
  if(key==='recapLayout')continue; // STEP 4 designs are horizontal; preserve the earlier saved preference.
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
  // Scale only the art around the shared ground axis of all normal/impact PNGs.
  // Leave the animated SVG, ground shadow, dust and attack coordinates alone.
  const spiritScale=tuningGame.get('spiritScale')/100;
  el('foeSprite').setAttribute('transform',`translate(96 150) scale(${spiritScale}) translate(-96 -150)`);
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
  const heroScale=tuningGame.get('heroScale')/100;
  el('hero-size-art').setAttribute('transform',`translate(92.8 150) scale(${heroScale}) translate(-92.8 -150)`);
  css.setProperty('--hand-scale',compareState.hand/100);
  heroReaction.settings();
  use(el('heroLook'),compareState.facing==='front'?'hero':'hero-back');
  arena.dataset.depth=String(compareState.depth);
  arena.dataset.attack=String(compareState.attack);
}
function showComparison(open){
  if(model.busy||game.hidden) return;
  if(open)heroReaction.clear();
  comparison.hidden=!open;
  el('page').inert=open;
  if(open){el('compare-status').textContent='';el('compare-close').focus({preventScroll:true})}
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
  applyComparison();el('compare-status').textContent=saveCombatPreferences()?'初期値にもどしました':'初期値にもどしました。このブラウザでは保存できません。';
});
comparison.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();showComparison(false);return}
  if(event.key!=='Tab')return;
  const all=[el('compare-close'),...comparison.querySelectorAll('input:checked'),el('compare-reset')];
  if(event.shiftKey&&document.activeElement===all[0]){event.preventDefault();all.at(-1).focus()}
  else if(!event.shiftKey&&document.activeElement===all.at(-1)){event.preventDefault();all[0].focus()}
});
function sizeArena(){
  if(!arena.clientHeight)return;
  arena.style.setProperty('--board-height',arena.clientHeight+'px');
}
new ResizeObserver(sizeArena).observe(arena);
applyComparison();

