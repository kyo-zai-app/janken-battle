// Comparison affects rendering only. It never draws an opponent hand or alters a round.
const compareOptions = {
  spiritReaction:{label:'森の精の被弾演技',values:['current','held','fade'],initial:'fade',names:['旧版（短い退場）','現行分割版（反動・退場）','仕上げ版（その場で消滅）']},
  spiritEntrance:{label:'森の精の登場',values:['current','jump'],initial:'jump',names:['現行分割版','B案（飛び出し・着地）']},

  speed:{label:'学習速度',values:[100,75,60],initial:100,names:['通常 100%','低速 75%','さらに低速 60%']},
  launchVersion:{label:'戦闘演出',values:['base','draft','ribbon','sprout'],initial:'sprout',names:['現行版','新・第1案','新・第2案','新演出版（第3案）']},
  launchPosition:{label:'手の前後位置',values:[0,1,2],initial:1,names:['① キャラ寄り','② 標準','③ 戦闘中央寄り']},
  previous:{label:'前回結果表示',values:['yes','no'],initial:'no',names:['あり','なし']},
  reactionTime:{label:'ポーズの表示時間',values:[400,600],initial:600,names:['みじかい','ふつう']},
  heroPosition:{label:'主人公の位置',values:[0,4.5,9],initial:9,names:['現状','中央寄り ①','中央寄り ②']},
  heroScale:{label:'主人公の大きさ',values:[100,112,124],initial:112},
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
const fixedCombat = Object.freeze({layoutStudy:'expanded',tieTail:'short',reaction:'M03'});
const combatStorage = 'janken.combat.settings.v1';
const savedCombatKeys = Object.freeze(['speed','reactionTime','attack']);
const spiritStorage='janken.spirit.reaction.v2';
function loadSpiritPreference(){
  try{
    const value=localStorage.getItem(spiritStorage);
    if(compareOptions.spiritReaction.values.includes(value))return value;
  }catch{}
  return compareOptions.spiritReaction.initial;
}

function loadSpiritEntrance(){
  try{
    const value=localStorage.getItem('janken.spirit.entrance.v1');
    if(compareOptions.spiritEntrance.values.includes(value))return value;
  }catch{}
  return compareOptions.spiritEntrance.initial;
}

function combatPreferences(raw){
  let saved={};
  try{
    const data=JSON.parse(raw);
    if(data&&typeof data==='object'&&!Array.isArray(data))saved=data;
  }catch{}
  return Object.fromEntries(savedCombatKeys.map(key=>{
    const {initial,values}=compareOptions[key], value=saved[key];
    const valid=values.find(v=>v===value||(typeof value==='string'&&String(v)===value));
    return [key,valid??initial];
  }));
}
function loadCombatPreferences(){
  try{return combatPreferences(localStorage.getItem(combatStorage))}
  catch{return combatPreferences(null)}
}
function saveCombatPreferences(){
  try{
    const stored=Object.fromEntries(savedCombatKeys.map(key=>[key,compareState[key]]));
    localStorage.setItem(combatStorage,JSON.stringify(stored));
    localStorage.setItem(spiritStorage,compareState.spiritReaction);
    localStorage.setItem('janken.spirit.entrance.v1',compareState.spiritEntrance);
    return true;
  }catch{return false}
}
const compareState=Object.assign(
  Object.fromEntries(Object.entries(compareOptions).map(([key,opt])=>[key,opt.initial])),
  loadCombatPreferences(),{spiritReaction:loadSpiritPreference(),spiritEntrance:loadSpiritEntrance()}
);
for(const [key,value] of Object.entries(fixedCombat)){
  Object.defineProperty(compareState,key,{value,enumerable:true,writable:false,configurable:false});
}
saveCombatPreferences();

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
  game.dataset.previous=compareState.previous;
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
  css.setProperty('--hero-magnify',compareState.heroScale/100);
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

