(() => {
 const $=id=>document.getElementById(id);
 const {registry,keys,format,baseline,baseValue,normalize,looks,validDesign,defaultDesign,appearanceOnly,generalOnly}=tuning;
 const raw=tuning.read(), initialDesign=tuning.savedDesign(raw);
 const hands=['rock','scissors','paper'],label={rock:'グー',scissors:'チョキ',paper:'パー'};
 const wins={rock:'scissors',scissors:'paper',paper:'rock'};
 const outcome=(l,r)=>l===r?'tie':wins[l]===r?'win':'loss';
 const profileKeys=['a','b'];
 const fav=(Array.isArray(raw.favorites)?raw.favorites:[]).filter(x=>x&&typeof x.id==='string'&&x.id.startsWith('fav-')&&typeof x.name==='string').slice(0,50).map(x=>({id:x.id,name:x.name.slice(0,45),design:x.design===undefined?'a2':validDesign(x.design),presentation:tuning.presentation(x.presentation),values:normalize(x.values,x.design===undefined?'a2':validDesign(x.design))}));
 const playDefaults=()=>({left:'rock',right:'scissors',foe:2,repeat:false,a:'base',b:'current',designA:defaultDesign,designB:defaultDesign,which:'a',speed:100,showA:tuning.presentation(),showB:tuning.presentation()});
 const state={
  presentation:tuning.presentation(raw.presentation),design:initialDesign,current:normalize(raw.current,initialDesign),favorites:fav,looks:{
   ...Object.fromEntries(Object.keys(looks).map(d=>[d,appearanceOnly(normalize(raw.looks?.[d],d))])),
   [initialDesign]:appearanceOnly(normalize(raw.current,initialDesign))
  },
  pins:Array.isArray(raw.pins)?keys.filter(k=>raw.pins.includes(k)):[],
  play:playDefaults(),
  open:raw.open&&typeof raw.open==='object'?{...raw.open}:{}
 };
 for(const k of ['left','right'])if(hands.includes(raw.play?.[k]))state.play[k]=raw.play[k];
 if([0,1,2,3].includes(raw.play?.foe))state.play.foe=raw.play.foe;
 if(raw.play?.repeat===true)state.play.repeat=true;
 function validProfile(v){return ['base','current'].includes(v)||state.favorites.some(f=>f.id===v)}
 for(const k of profileKeys)if(validProfile(raw.play?.[k]))state.play[k]=raw.play[k];
 for(const k of ['showA','showB'])if(raw.play?.[k])state.play[k]=tuning.presentation(raw.play[k]);
 for(const k of ['designA','designB'])if(raw.play?.[k])state.play[k]=validDesign(raw.play[k]);
 if(profileKeys.includes(raw.play?.which))state.play.which=raw.play.which;
 if(tuning.learningSpeeds.includes(raw.play?.speed))state.play.speed=raw.play.speed;
 $('preview-speed').value=String(state.play.speed);
 $('preview-speed').addEventListener('change',()=>{state.play.speed=Number($('preview-speed').value);save()});
 function tag(name,text,cls){
  const e=document.createElement(name);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;
 }
 function button(text,action,cls){
  const b=tag('button',text,cls);b.type='button';b.addEventListener('click',action);return b;
 }
 let toast=0;
 function say(text){
  $('notice').textContent=text;$('notice').hidden=false;clearTimeout(toast);
  toast=setTimeout(()=>$('notice').hidden=true,2800);
 }
 function save(){state.looks[state.design]=appearanceOnly(state.current);syncSoundRows();refreshSummonTotals();refreshSummonPreview();if(!tuning.store(state))say('端末に保存できません。この画面を閉じると調整値は失われます。')}
 function changed(key,value){
  state.current[key]=tuning.clampValue(key,value,state.design);
  syncRows(key);
  if(key.endsWith('Motion')&&tuning.attackKeys.includes(key))syncRows(key.replace(/Motion$/,'Duration'));
  refreshSummary();save();
 }
 const summonSeconds=ms=>(ms/1000).toFixed(2);
 const seconds=ms=>(ms/1000).toFixed(4).replace(/(\.\d{2,}?)0+$/, '$1');
 function syncRows(key,all=false){
  for(const row of $('controls').querySelectorAll('.tune-row[data-key="'+key+'"]')){
   const v=state.current[key],s=registry[key],pinned=state.pins.includes(key);
   const unit=['color','choice'].includes(s.type)?'':s.unit;
   row.querySelector('output').textContent=format(key,v)+unit;
   row.querySelector('.tune-base').textContent=format(key,baseValue(key,state.design))+unit;
   const disabled=state.design==='a2'&&s.category==='appearance';
   for(const c of row.querySelectorAll('.tune-inputs input,.tune-inputs button,[data-reset]'))c.disabled=disabled;
   if(s.type==='choice')row.querySelector('select').value=v;
   else{
    const num=row.querySelector('.tune-number');
    if(all||num!==document.activeElement)num.value=format(key,v);
    row.querySelector(s.type==='color'?'[type=color]':'[type=range]').value=String(v);
   }
   if(s.authored){
    const t=tuning.attackProfile(key.replace(/Duration$/,''),state.current);
    row.querySelector('.tune-seconds').textContent=seconds(t.duration)+'秒（'+t.motion+'の基準 '+seconds(t.base)+'秒）';
   }
   const pin=row.querySelector('[data-pin]');
   pin.textContent=pinned?'ピン解除':'ピン留め';pin.setAttribute('aria-pressed',String(pinned));
  }
 }
 function makeRow(k){
  const s=registry[k],row=tag('div',undefined,'tune-row');row.dataset.key=k;
  const choice=s.type==='choice',color=s.type==='color',unit=color?'':s.unit;
  const range=color?'#000000〜#FFFFFF':format(k,s.min)+'〜'+format(k,s.max)+unit;
  const intro=tag('div'),out=tag('output');
  const meta=tag('small');meta.append('現在 ',out,' ／ 基準 ',tag('span','','tune-base'));
  const bounds=tag('small',color?'#RRGGBB ／ '+range:'最小 '+format(k,s.min)+unit+' ／ 最大 '+format(k,s.max)+unit,'tune-bounds');
  intro.append(tag('h3',s.label),meta);
  if(!choice)intro.append(bounds);
  if(s.authored)intro.append(tag('small','','tune-seconds'));
  if(s.help)intro.append(tag('p',s.help));
  const group=tag('div',undefined,'tune-inputs'),slider=tag('input'),num=tag('input');
  if(choice){
   const selector=tag('select');
   selector.setAttribute('aria-label',s.label);
   selector.replaceChildren(...Object.entries(s.choices).map(([id,name])=>new Option(id+'：'+name,id)));
   selector.addEventListener('change',()=>changed(k,selector.value));
   group.append(selector);
  }else{
  slider.type=color?'color':'range';num.type='text';num.className='tune-number';
  // Signed values need a minus key; Safari's decimal pad often lacks it.
  num.inputMode=color||s.min<0?'text':s.divisor?'decimal':'numeric';
  num.autocomplete='off';num.spellcheck=false;num.maxLength=16;
  const d=s.divisor||1;
  if(!color)Object.assign(slider,{min:s.min,max:s.max,step:s.step});
  slider.setAttribute('aria-label',s.label+(color?' 色を選択':' スライダー'));num.setAttribute('aria-label',s.label+' 数値 '+s.unit+'、入力範囲 '+range);
  const error=tag('p','','tune-error');error.setAttribute('aria-live','polite');
  error.hidden=true;intro.append(error);
  let rejected=false;
  function direct(){
   const old=format(k,state.current[k]);
   if(num.value===old)return !rejected;
   const text=num.value.normalize('NFKC').trim().replace(/−/g,'-').replace(/,/g,'.');
   if(color){
    if(!/^#?[0-9a-f]{6}$/i.test(text)){
     rejected=true;error.hidden=false;error.textContent='16進数6桁で指定してください（例：#EDF4DC）。元の色を保持しました。';
     num.value=old;return false;
    }
    rejected=false;error.hidden=true;changed(k,'#'+text.replace(/^#/,'').toUpperCase());
    num.value=state.current[k];return true;
   }
   const value=/^[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)$/.test(text)?Number(text)*d:NaN;
   if(!Number.isFinite(value)||value<s.min-1e-7||value>s.max+1e-7){
    rejected=true;error.hidden=false;error.textContent='入力できる範囲は '+range+' です。元の値を保持しました。';
    num.value=old;return false;
   }
   rejected=false;error.hidden=true;error.textContent='';
   changed(k,value);num.value=format(k,state.current[k]);return true;
  }
  slider.addEventListener('input',()=>{error.hidden=true;changed(k,color?slider.value:slider.valueAsNumber)});
  function confirmInput(){direct();num.blur()}
  num.addEventListener('focus',()=>{rejected=false;error.hidden=true});
  num.addEventListener('change',direct);
  num.addEventListener('blur',direct);
  num.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();confirmInput()}});
  const confirm=button('確定',confirmInput,'tune-confirm');
  confirm.setAttribute('aria-label',s.label+'を確定');
  const nudge=(v,desc)=>{
   const b=button(v<0?'−':'＋',()=>changed(k,state.current[k]+v*s.step),'step');
   b.setAttribute('aria-label',s.label+' '+desc);return b;
  };
  if(color)group.append(slider,num,confirm);else group.append(slider,nudge(-1,'小さく'),num,nudge(1,'大きく'),confirm);
  }
  const actions=tag('div',undefined,'tune-actions');
  const pin=button('',()=>{
   const i=state.pins.indexOf(k);if(i===-1)state.pins.push(k);else state.pins.splice(i,1);
   renderGroup('pins',state.pins);keys.forEach(x=>syncRows(x));save();
  });pin.dataset.pin='';
  const reset=button('基準に戻す',()=>{changed(k,baseValue(k,state.design));syncRows(k,true)});reset.dataset.reset='';
  actions.append(pin,reset);
  row.append(intro,group,actions);return row;
 }
 function section(id,title,initial){
  const el=tag('details'),contents=tag('div');contents.id='group-'+id;
  el.open=state.open[id]??initial;
  el.addEventListener('toggle',()=>{state.open[id]=el.open;save()});
  el.append(tag('summary',title),contents);$('controls').append(el);
 }
 function renderGroup(id,items){
  const el=$('group-'+id);
  el.replaceChildren(...(items.length?items.map(makeRow):[tag('p','項目の「ピン留め」でここに追加できます。')]));
 }
 section('featured','今回の調整項目',true);
 const feature=$('group-featured'), timebar=tag('div',undefined,'design-toolbar rhythm-toolbar');
 const controls=tag('div',undefined,'rhythm-toggle'), totals=tag('output',undefined,'rhythm-totals');
 totals.setAttribute('aria-live','polite');
 let timingSide=raw.timingSide==='loss'?'loss':'win';
 const flip=side=>{timingSide=side;state.timingSide=side;renderTimings();save()};
 const winTab=button('勝利の時間',()=>flip('win')),lossTab=button('敗北の時間',()=>flip('loss'));
 controls.append(winTab,lossTab);
 const timingRows=tag('div');
 timebar.append(controls,totals,tag('p','通常速度・開発者モードの基準条件。表示順は上の「通常ゲームの結果表示」で選びます。教師設定のスキップとは独立して、全画面再生では設定した段階表示を確認できます。'));
 const soundRows=['A','B'].map(group=>{
  const section=tag('div');
  section.append(makeRow(group+'-T01'));
  for(const id of Object.keys(tuning.soundChoices[group]).slice(1)){
   const active=tag('div');active.dataset.activeSound=id;
   active.append(makeRow(group+'-T02-'+id),makeRow(group+'-T03-'+id));section.append(active);
  }
  return section;
 });
 function syncSoundRows(){
  for(const section of soundRows)for(const row of section.querySelectorAll('[data-active-sound]')){
   const id=row.dataset.activeSound;row.hidden=state.current[id[0]+'-T01']!==id;
  }
 }
 syncSoundRows();
 const summonTotals={};
 const summonGroups=Object.entries(tuning.launchMotions).map(([mode,name])=>{
  const box=tag('details'), total=tag('output',undefined,'rhythm-totals');
  box.dataset.summonGroup=mode;box.open=state.open['summon-'+mode]??(mode===state.presentation.launchMotion);
  box.addEventListener('toggle',()=>{state.open['summon-'+mode]=box.open;save()});
  total.setAttribute('aria-live','polite');summonTotals[mode]=total;
  box.append(tag('summary',name),total);
  if(mode==='plain')box.append(tag('p','S01には見える召喚エフェクトがありません。S-T01は発射時刻の計算だけに使います。'));
  box.append(...tuning.summonModeKeys(mode).map(makeRow));return box;
 });
 function refreshSummonTotals(){
  for(const [mode,o] of Object.entries(summonTotals)){
   const p=tuning.summonProfile(mode,state.current);
   o.textContent='発射まで '+summonSeconds(p.duration)+'秒 ／ 手の動作完了 '+summonSeconds(p.handEnd)+'秒（学習速度100％）';
  }
 }
 refreshSummonTotals();
 feature.append(tag('h2','追加効果音の比較'),tag('p','音量・再生時刻は音源ごとに保存されます。表示音は手が出る瞬間が0秒、マイナスで先、プラスで後です。再生タブで基準・現在・お気に入りを比較できます。'),...soundRows,tag('h2','戦闘開始の召喚時間'),tag('p','発射はエフェクトの終了と手の動作完了のうち、遅いほうです。案を開くと3項目を直接調整できます。固有攻撃の時間は変えません。'),...summonGroups,tag('h2','固有攻撃の比較'),tag('p','100％で選んだ演技本来の長さになります。表示秒数は固有攻撃だけです。あいこには適用しません。'),...tuning.attackKeys.map(makeRow),timebar,timingRows,...tuning.featured.map(makeRow));
 function refreshSummary(){
  const order=state.presentation.order,t=tuning.timeline(state.current,order,timingSide);
  const sec=v=>(v/1000).toFixed(2)+'秒';
  totals.textContent=tuning.orders[order]+' ｜ 文字 '+sec(t.wordAt)+(t.fxAt===null?'':' ／ 音・光 '+sec(t.fxAt))+' ／ 消滅完了 '+sec(t.endAt);
 }
 function renderTimings(){
  winTab.setAttribute('aria-pressed',timingSide==='win');lossTab.setAttribute('aria-pressed',timingSide==='loss');
  const list=timingSide==='win'?tuning.victoryKeys:tuning.lossKeys;
  timingRows.replaceChildren(...list.map(makeRow));
  list.forEach(k=>syncRows(k,true));refreshSummary();
 }
 state.timingSide=timingSide;renderTimings();
 section('pins','ピン留め',true);renderGroup('pins',state.pins);
 for(const [k,v] of Object.entries(tuning.categories)){
  section(k,v,false);renderGroup(k,keys.filter(x=>registry[x].category===k));
 }
 keys.forEach(k=>syncRows(k,true));
 // A tap on blank space does not consistently blur form inputs on iPad.
 document.addEventListener('pointerdown',e=>{
  const input=document.activeElement;
  if(input?.classList.contains('tune-number')&&e.target!==input)input.blur();
 },true);
 $('reset').addEventListener('click',()=>{
  state.looks[state.design]=appearanceOnly(state.current);
  state.design=defaultDesign;state.current=baseline(defaultDesign);describeDesign();state.presentation=tuning.presentation();renderPresentation('');keys.forEach(k=>syncRows(k,true));save();say('すべて基準値に戻しました');
 });
 const options=(el,items)=>el.replaceChildren(...items.map(([v,s])=>new Option(s,v)));
 const showKey=side=>side==='a'?'showA':'showB';
 const presentationFor=side=>side?state.play[showKey(side)]:state.presentation;
 function renderPresentation(side){
  const suffix=side?'-'+side:'',p=presentationFor(side);
  $('order'+suffix).value=p.order;
  $('word-motion'+suffix).value=p.wordMotion;
  $('hand-motion'+suffix).value=p.handMotion;
  $('launch-motion'+suffix).value=p.launchMotion;
  $('hand-font'+suffix).value=p.handFont;
  if(!side)refreshSummary();
 }
 for(const side of ['',...profileKeys]){
  const suffix=side?'-'+side:'';
  for(const [id,key,choices] of [['order','order',tuning.orders],['word-motion','wordMotion',tuning.wordMotions],['hand-motion','handMotion',tuning.handMotions],['launch-motion','launchMotion',tuning.launchMotions],['hand-font','handFont',tuning.handFonts]]){
   const el=$(id+suffix);
   options(el,Object.entries(choices));
   el.addEventListener('change',()=>{
    presentationFor(side)[key]=el.value;
    if(!side){
     if(key==='launchMotion')summonGroups.find(box=>box.dataset.summonGroup===el.value).open=true;
     refreshSummary();
    }
    save();
   });
  }
  renderPresentation(side);
 }
 const designOptions=Object.entries(looks).map(([id,d])=>[id,d.label]);
 for(const id of ['design','design-a','design-b'])options($(id),designOptions);
 const designKey=side=>side==='a'?'designA':'designB';
 function describeDesign(){
  $('design').value=state.design;
  $('design-note').textContent=state.design==='a2'
   ?'A2横型は比較原本です。形と色の11項目はS1〜S3で調整できます。'
   :'形と色はデザインごとに保存します。通常ゲームではS2の外観のみ使用します。時間・倍率・位置などは共通です。';
 }
 function selectDesign(d,values){
  state.looks[state.design]=appearanceOnly(state.current);
  const general=generalOnly(state.current);
  state.design=validDesign(d);
  state.current=normalize(values??{...general,...state.looks[state.design]},state.design);
  describeDesign();keys.forEach(k=>syncRows(k,true));refreshSummary();save();
 }
 describeDesign();
 $('design').addEventListener('change',()=>selectDesign($('design').value));
 for(const k of ['left','right']){
  options($(k),hands.map(h=>[h,label[h]]));$(k).value=state.play[k];
  $(k).addEventListener('change',()=>{state.play[k]=$(k).value;syncConditions();save()});
 }
 function syncConditions(){
  for(const k of ['left','right'])$(k).value=state.play[k];
  $('outcome').value=outcome(state.play.left,state.play.right);
 }
 $('outcome').addEventListener('change',()=>{
  const target=$('outcome').value,l=state.play.left;
  state.play.right=hands.find(r=>outcome(l,r)===target);
  syncConditions();save();
 });
 for(const k of ['foe','repeat','which'])$(k).addEventListener('change',()=>{
  state.play[k]=k==='foe'?$(k).selectedIndex:k==='repeat'?$(k).checked:$(k).value;save();
 });
 function renderPlay(){
  $('foe').selectedIndex=state.play.foe;$('repeat').checked=state.play.repeat;$('which').value=state.play.which;
  $('preview-speed').value=String(state.play.speed);
  for(const side of profileKeys){$('design-'+side).value=state.play[designKey(side)];renderPresentation(side)}
  syncConditions();
 }
 renderPlay();
 $('reset-play').addEventListener('click',()=>{
  state.play=playDefaults();renderPlay();renderProfiles();save();say('再生設定だけを初期値に戻しました');
 });
 function renderProfiles(){
  const choices=[['base','基準設定'],['current','現在の調整値'],...state.favorites.map(f=>[f.id,f.name])];
  for(const k of profileKeys){
   if(!validProfile(state.play[k]))state.play[k]=k==='a'?'base':'current';
   options($('profile-'+k),choices);$('profile-'+k).value=state.play[k];
  }
 }
 for(const side of profileKeys){
  const key=designKey(side);
  $('profile-'+side).addEventListener('change',()=>{
   state.play[side]=$('profile-'+side).value;
   const f=state.favorites.find(x=>x.id===state.play[side]);
   if(f){state.play[key]=f.design;state.play[showKey(side)]=tuning.presentation(f.presentation);renderPresentation(side)}
   else if(state.play[side]==='current')state.play[key]=state.design;
   $('design-'+side).value=state.play[key];save();
  });
  $('design-'+side).addEventListener('change',()=>{state.play[key]=validDesign($('design-'+side).value);save()});
 }
 function profile(design,side=state.play.which){
  const id=state.play[side];
  if(id==='base')return baseline(design);
  if(id==='current')return normalize({...generalOnly(state.current),...state.looks[design]},design);
  const f=state.favorites.find(x=>x.id===id);
  if(!f)return baseline(design);
  if(f.design===design)return f.values;
  // Keep explicit adjustments but use the target design defaults for untuned properties.
  const overrides=Object.fromEntries(tuning.appearance.filter(k=>f.values[k]!==baseValue(k,f.design)).map(k=>[k,f.values[k]]));
  return normalize({...generalOnly(f.values),...overrides},design);
 }
 function refreshSummonPreview(){
  for(const side of profileKeys){
   const p=tuning.summonProfile(presentationFor(side).launchMotion,profile(state.play[designKey(side)],side));
   $('summon-time-'+side).textContent='発射まで '+summonSeconds(p.duration*100/state.play.speed)+'秒（再生速度 '+state.play.speed+'％）';
  }
 }
 function renderFavorites(){
  const nodes=state.favorites.map(f=>{
   const row=tag('div',undefined,'favorite-item');
   row.append(tag('strong',f.name+' ／ '+looks[f.design].label),button('呼び出す',()=>{
    state.presentation=tuning.presentation(f.presentation);renderPresentation('');selectDesign(f.design,f.values);say(f.name+' を呼び出しました');
   }),button('上書き',()=>{
    if(!confirm('「'+f.name+'」を現在の値で上書きしますか？'))return;
    f.design=state.design;f.presentation={...state.presentation};f.values={...state.current};save();say('上書きしました');
   }),button('削除',()=>{
    if(!confirm('「'+f.name+'」を削除しますか？'))return;
    state.favorites=state.favorites.filter(x=>x!==f);renderFavorites();save();say('削除しました');
   }));
   return row;
  });
  $('favorites').replaceChildren(...(nodes.length?nodes:[tag('p','保存した設定はまだありません。')]));
  renderProfiles();
 }
 $('favorite-form').addEventListener('submit',e=>{
  e.preventDefault();const name=$('favorite-name').value.trim();
  if(!name){say('設定名を入力してください');return}
  if(state.favorites.some(x=>x.name===name)){say('同名の設定があります。「上書き」を使ってください');return}
  if(state.favorites.length>=50){say('お気に入りが50件あります。不要な設定を削除してください');return}
  state.favorites.push({id:'fav-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),name,design:state.design,presentation:{...state.presentation},values:{...state.current}});
  $('favorite-name').value='';renderFavorites();save();say('お気に入りに保存しました');
 });
 renderFavorites();refreshSummonPreview();
 const exportValue=(id,v)=>['color','choice'].includes(registry[id].type)?v:Number(format(id,v));
 $('copy').addEventListener('click',async()=>{
  const payload={app:'じゃんけんの もり',prototype:'prototype/health-display-01',schema:tuning.revision,
   ...layoutLab.export(),design:state.design,designName:looks[state.design].label,presentation:{...state.presentation},
   attacks:Object.fromEntries(Object.keys(tuning.authored).map(key=>{
    const p=tuning.attackProfile(key,state.current);
    return [key,{motion:p.motion,percent:p.percent,baseSeconds:p.base/1000,secondsAtNormalLearningSpeed:p.duration/1000}];
   })),
   choices:[{id:'launchMotion',baseline:tuning.defaultLaunch,current:state.presentation.launchMotion,changed:state.presentation.launchMotion!==tuning.defaultLaunch},
    {id:'handFont',baseline:tuning.defaultHandFont,current:state.presentation.handFont,changed:state.presentation.handFont!==tuning.defaultHandFont},
    ...['A','B'].map(group=>{const id=group+'-T01';return {id,baseline:baseValue(id,state.design),current:state.current[id],changed:state.current[id]!==baseValue(id,state.design)}})],
   summon:Object.fromEntries(Object.keys(tuning.launchMotions).map(mode=>{
    const p=tuning.summonProfile(mode,state.current);
    return [mode,{S_T01:p.fx/1000,S_T02:p.handStart/1000,S_T03:p.handTime/1000,releaseSeconds:p.duration/1000}];
   })),
   action:$('policy').value,comment:$('comment').value.trim(),settings:keys.map(id=>({
    id,label:registry[id].label,unit:registry[id].unit,baseline:exportValue(id,baseValue(id,state.design)),
    current:exportValue(id,state.current[id]),changed:state.current[id]!==baseValue(id,state.design)
   }))};
  const content='次の数値を確認し、指定の反映方針に沿って扱ってください。changed=true が変更項目です。\n'+JSON.stringify(payload,null,2);
  const field=$('export-text');field.value=content;$('export-label').hidden=false;
  try{await navigator.clipboard.writeText(content);say('指示と設定をコピーしました')}
  catch{field.focus();field.select();say('自動コピーできません。選択した内容をコピーしてください')}
 });
 let tab='adjust',frame=null,api=null,epoch=0,watch=0,loopTimer=0,started=null;
 const offsets={};
 function hint(text=''){
  const h=$('preview-hint');h.textContent=text;h.hidden=!text;
 }
 function target(run){
  const r=outcome(run.left,run.right),winning=r==='win'?run.left:run.right;
  const key={rock:'crush',scissors:'cut',paper:'wrap'}[winning];
  const attack=r==='tie'?null:tuning.attackProfile(key,run.values);
  const move=attack?attack.motion+'・'+seconds(attack.duration*100/run.speed)+'秒':'あいこ';
  $('full-target').textContent=run.side+'：'+move;
  const summon=tuning.summonProfile(run.presentation.launchMotion,run.values);
  $('full-target').title='発射まで '+summonSeconds(summon.duration*100/run.speed)+'秒／'+(attack?attack.percent+'%／':'')+run.profileName+'：'+({together:'現行',sequential:'A案',hands:'B案'}[run.presentation.order])+'／'+(run.presentation.wordMotion==='pop'?'拡大':'シンプル')+'／'+tuning.handMotions[run.presentation.handMotion]+'／'+tuning.launchMotions[run.presentation.launchMotion];
  for(const side of profileKeys)$('full-'+side).setAttribute('aria-pressed',String(run.side===side.toUpperCase()));
 }
 function dispose(){
  epoch++;clearInterval(watch);clearTimeout(loopTimer);watch=loopTimer=0;
  api?.stop();api=null;frame?.remove();frame=null;started=null;hint();
 }
 function mount(run){
  const gen=epoch;
  frame=tag('iframe');frame.title='対戦の全画面プレビュー';frame.inert=true;
  frame.setAttribute('allow','autoplay');frame.src='./index.html?tuning-preview=1';
  hint('素材を準備中…');
  frame.addEventListener('load',async()=>{
   if(gen!==epoch)return;
   try{
    const candidate=frame.contentWindow.tuningPreview;
    if(!candidate||!(await candidate.prepare())||!candidate.ready())throw new Error('preview unavailable');
    if(gen!==epoch)return;
    api=candidate;begin(run);
   }catch{
    if(gen===epoch)hint('読み込めませんでした。画面をタップして再試行');
   }
  },{once:true});
  $('frame').append(frame);
 }
 function capture(){
  const design=state.play[designKey(state.play.which)];
  return {left:state.play.left,right:state.play.right,foe:state.play.foe,speed:state.play.speed,design,map:mapLab.read(),hp:healthLab.read(),values:{...profile(design)},presentation:{...presentationFor(state.play.which)},
   side:state.play.which.toUpperCase(),profileName:$('profile-'+state.play.which).selectedOptions[0]?.textContent||''};
 }
 function begin(run){
  clearTimeout(loopTimer);
  if(!api||api.busy())return;
  hint();
  if(!api.play(run)){hint('再生できませんでした。画面をタップして再試行');return}
  started=run;target(run);
  clearInterval(watch);
  watch=setInterval(()=>{
   if(!api||api.busy())return;
   clearInterval(watch);watch=0;
   if(state.play.repeat)loopTimer=setTimeout(()=>{
    if(state.play.repeat&&document.body.classList.contains('full-preview')&&started===run)begin(run);
   },280);
   else{
    api.stop();hint('画面をタップして、もう一度');
   }
  },90);
 }
 function playFirst(run){
  target(run);
  if(!api||api.busy()){dispose();mount(run);return}
  begin(run);
 }
 for(const side of profileKeys)$('full-'+side).addEventListener('click',()=>{
  state.play.which=side;$('which').value=side;save();playFirst(capture());
 });
 function fullScreen(value){
  if(!value)dispose();
  document.body.classList.toggle('full-preview',value);
  $('stage').hidden=!value;
  if(value){playFirst(capture());$('stage-tap').focus({preventScroll:true})}
  else $('full').focus({preventScroll:true});
 }
 $('full').addEventListener('click',()=>fullScreen(true));
 $('stage-tap').addEventListener('click',()=>playFirst(capture()));
 $('exit-full').addEventListener('click',()=>fullScreen(false));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('full-preview'))fullScreen(false)});
 for(const b of document.querySelectorAll('[data-tab]'))b.addEventListener('click',()=>{
  const next=b.dataset.tab;if(next===tab)return;
  offsets[tab]=$('tab-'+tab).scrollTop;
  if(tab==='play')dispose();
  tab=next;
  for(const btn of document.querySelectorAll('[data-tab]')){
   const active=btn===b;btn.toggleAttribute('aria-current',active);if(active)btn.setAttribute('aria-current','true');
   $('tab-'+btn.dataset.tab).hidden=!active;
  }
  $('tab-'+tab).scrollTop=offsets[tab]||0;
 });
 let host=null;
 if(window.parent!==window&&new URLSearchParams(location.search).get('in-game')==='1'){
  try{host=window.parent.tuningHost}catch{}
 }
 $('return-game').addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||!host)return;
  e.preventDefault();dispose();
  if(!host.close(window,tuning.normalValues(state),state.presentation))location.href='./index.html';
 });
 window.addEventListener('pagehide',dispose);
 window.addEventListener('pageshow',e=>{if(e.persisted&&document.body.classList.contains('full-preview')&&!frame)fullScreen(false)});
})();
