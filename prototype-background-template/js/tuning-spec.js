/* Tuning: schema revision is the trial boundary. Change it when adopting new baselines. */
const tuning = (() => {
 const revision='janken.tuning.hand-type.v1';
 const previousTeacher='janken.tuning.teacher-finish.v1';
 const previousSound='janken.tuning.extra-sfx.v1';
 const learningSpeeds=Object.freeze([75,100,130]);
 const previousInput='janken.tuning.battle-input-polish.v1';
 const previousPolish='janken.tuning.summon-independent.v1';
 const previousIndependent='janken.tuning.summon-duration.v1';
 const previousDuration='janken.tuning.battle-summon.v1';
 const previousSummon='janken.tuning.battle-finish.v1';
 const previousFinish='janken.tuning.opponent-draw.v1';
 const previousDraw='janken.tuning.scissors-free.v1';
 const previousScissors='janken.tuning.attack-free.v1';
 const previousFree='janken.tuning.attack-anticipation.v1';
 const previousAttack='janken.tuning.attack-tempo.v1';
 const priorTempo='janken.tuning.recap-rhythm.v1';
 const previousRhythm='janken.tuning.recap-stages.v1';
 const previousFormal='janken.tuning.formal.v1';
 const previousStep4Plus='janken.tuning.step4-plus.v1';
 const previousStep4='janken.tuning.step4.v1';
 const fixedPositionKeys=['recapY','recapX'];
 const updatedS2Keys=['panelWidth','panelHeight','panelBorder','panelColor','handGap','dividerWidth'];
 const previousPlus='janken.tuning.step3-plus.v1';
 const predecessors=['janken.tuning.step3.v1','janken.tuning.step1.v1'];
 const replaced={handScale:150,recapY:0,recapX:0};
 const authored=Object.freeze({crush:990,cut:1040,wrap:1110});
 // These stage clocks are authored independently; total is not inherited
 // from the material. All times are ms since material release at normal speed.
 const freeAttacks=Object.freeze({
  C04:Object.freeze({meet:750,cue:910,pass:1010,hit:1310,total:1470}),
  G05:Object.freeze({meet:710,cue:1110,pass:1215,hit:1500,total:1690}),
  P05:Object.freeze({meet:780,cue:1110,pass:1380,hit:1740,total:1920})
 });
 const attackChoices={
  crush:Object.freeze({G01:'現行版',G02:'重さをためて突破',G03:'強い加速と豪快な突破',G04:'引きのタメ＋押し切る破壊',G05:'刃を押し返して砕く'}),
  cut:Object.freeze({C01:'現行版',C02:'加速して鋭く切断',C03:'急加速の一閃',C04:'引き、刃を通して切り抜ける'}),
  wrap:Object.freeze({P01:'現行版',P02:'しなやかな捕獲と加速',P03:'深いタメと投げ返し',P04:'引きのタメ＋しなやかな捕獲',P05:'しなって受け、振り返す'})
 };
 const motionBase={crush:'G05',cut:'C04',wrap:'P05'};
 const rateBase={crush:61,cut:67,wrap:58};
 const effects={crush:'グー',cut:'チョキ',wrap:'パー'};
 // Authored normal-speed clocks shared by the arena and the displayed seconds.
 const summonLead=460;
 const summonExtra=Object.freeze({plain:0,mist:250,gust:185,seal:295});
 const launchMotions=Object.freeze({plain:'S01 現行',mist:'S02 けむりの召喚',gust:'S03 森の風を束ねる',seal:'S04 金色の刻印'});
 // Normal-speed milliseconds. FX length is the old latest fade end (paper's
 // longer entrance), rounded to the UI's 10ms step. S01 has no visible FX.
 const summonDefaults=Object.freeze({
  plain:[50,0,460],mist:[400,250,490],gust:[570,190,970],seal:[450,0,700]
 });
 const summonFields=[
  ['summonFx','S-T01｜召喚演出時間',50],
  ['summonHandStart','S-T02｜手の出現タイミング',0],
  ['summonHandTime','S-T03｜手の動作時間',50]
 ];
 const summonModeKeys=mode=>summonFields.map(([key])=>key+mode[0].toUpperCase()+mode.slice(1));
 const summonKeys=Object.keys(launchMotions).flatMap(summonModeKeys);
 // Registry-backed choices and per-sample settings travel with the same
 // profile as visual tuning (current, favorite, baseline, preview, export).
 const soundChoices=Object.freeze({
  A:Object.freeze({A00:'無音（現行）',A01:'決定ボタンを押す41',A02:'決定ボタンを押す33',A03:'可愛く輝く1',A04:'きらーん2',A05:'キラッ1',A06:'キラッ2'}),
  B:Object.freeze({B00:'無音（現行）',B01:'パッ',B02:'パパッ',B03:'ペタッ',B04:'スイッチを押す'})
 });
 const soundLevels={A01:100,A02:58,A03:72,A04:60,A05:72,A06:85,B01:70,B02:44,B03:60,B04:35};
 const soundNames={A:'コマンド選択音',B:'結果の手の表示音'};
 const soundSettings=(values,group)=>{
  const id=values[group+'-T01'];
  return {id,volume:values[group+'-T02-'+id]??0,offset:values[group+'-T03-'+id]??0};
 };
 const categories={extraSound:'追加効果音の全候補',summon:'戦闘開始の召喚時間',attack:'固有攻撃の演技と長さ',winTiming:'勝利の間合い',lossTiming:'敗北の間合い',timing:'演出の時間',scale:'表示の倍率',position:'結果ウインドウの位置',appearance:'結果ウインドウの形と色'};
 const attackKeys=Object.keys(authored).flatMap(k=>[k+'Motion',k+'Duration']);
 const registry={
  ...Object.fromEntries(Object.entries(soundChoices).flatMap(([group,choices])=>[
   [group+'-T01',{label:group+'-T01｜'+soundNames[group]+'の種類',category:'extraSound',type:'choice',unit:'音源ID',base:group==='A'?'A01':'B03',choices}],
   ...Object.keys(choices).slice(1).flatMap(id=>[
    [group+'-T02-'+id,{label:group+'-T02｜音量（'+id+'）',category:'extraSound',unit:'%',base:soundLevels[id],min:0,max:100,step:1}],
    [group+'-T03-'+id,{label:group+'-T03｜再生時刻（'+id+'）',category:'extraSound',unit:'秒',base:0,min:group==='A'?0:-200,max:group==='A'?500:200,step:10,divisor:1000}]
   ])
  ])),
  ...Object.fromEntries(Object.keys(launchMotions).flatMap(mode=>summonModeKeys(mode).map((key,i)=>[key,{
   label:summonFields[i][1]+'（'+launchMotions[mode].slice(0,3)+'）',category:'summon',
   mode,base:summonDefaults[mode][i],min:summonFields[i][2],max:1500,step:10,unit:'秒',divisor:1000
  }]))),
  ...Object.fromEntries(Object.entries(authored).flatMap(([k,ms])=>[
   [k+'Motion',{label:effects[k]+'の演技',category:'attack',type:'choice',unit:'演技ID',base:motionBase[k],choices:attackChoices[k]}],
   [k+'Duration',{label:effects[k]+'の長さ',category:'attack',unit:'%',base:rateBase[k],min:50,max:120,step:1,authored:ms,help:'準備・結果表示は変更しません。下の秒数は学習速度100％のときです。'}]
  ])),

  W01:{label:'W01｜命中からウインドウまで',category:'winTiming',base:200,min:0,max:1000,step:10,unit:'秒',divisor:1000},
  W02:{label:'W02｜ウインドウから自分の手まで',category:'winTiming',base:530,min:0,max:1000,step:10,unit:'秒',divisor:1000},
  W03:{label:'W03｜自分の手から相手の手まで（A案）',category:'winTiming',base:530,min:0,max:1000,step:10,unit:'秒',divisor:1000},
  W04:{label:'W04｜相手の手から勝利文字まで',category:'winTiming',base:490,min:0,max:1000,step:10,unit:'秒',divisor:1000},
  W05:{label:'W05｜勝利文字から勝利音・光まで',category:'winTiming',base:0,min:0,max:1000,step:10,unit:'秒',divisor:1000},
  W06:{label:'W06｜勝利音・光から消滅開始まで',category:'winTiming',base:770,min:0,max:5000,step:10,unit:'秒',divisor:1000},
  L01:{label:'L01｜被弾からウインドウまで',category:'lossTiming',base:150,min:0,max:1000,step:10,unit:'秒',divisor:1000},
  L02:{label:'L02｜ウインドウから自分の手まで',category:'lossTiming',base:480,min:0,max:1000,step:10,unit:'秒',divisor:1000},
  L03:{label:'L03｜自分の手から相手の手まで（A案）',category:'lossTiming',base:480,min:0,max:1000,step:10,unit:'秒',divisor:1000},
  L04:{label:'L04｜相手の手から敗北文字まで',category:'lossTiming',base:500,min:0,max:1000,step:10,unit:'秒',divisor:1000},
  L05:{label:'L05｜敗北文字から消滅開始まで',category:'lossTiming',base:450,min:0,max:5000,step:10,unit:'秒',divisor:1000},
  tieHold:{label:'あいこの静止時間',category:'timing',base:400,min:0,max:5000,step:10,unit:'秒',divisor:1000},
  recapEnter:{label:'ウインドウの出現時間',category:'timing',base:700,min:0,max:1500,step:10,unit:'秒',divisor:1000},
  recapExit:{label:'ウインドウの消滅時間',category:'timing',base:0,min:0,max:1500,step:10,unit:'秒',divisor:1000},
  handEnter:{label:'手の出現演出時間',category:'timing',base:0,min:0,max:500,step:10,unit:'秒',divisor:1000},
  wordEnter:{label:'結果文字の出現演出時間',category:'timing',base:500,min:0,max:500,step:10,unit:'秒',divisor:1000},
  heroScale:{label:'主人公の倍率',category:'scale',base:110,min:55,max:220,step:1,unit:'%',help:'旧112%の表示を100%とした倍率。'},
  spiritScale:{label:'敵キャラクターの倍率',category:'scale',base:120,min:60,max:240,step:1,unit:'%',help:'敵4体それぞれのサイズ比較前を100%とします。'},
  handScale:{label:'結果ウインドウ内の手の大きさ',category:'scale',base:220,min:75,max:300,step:1,unit:'%',help:'従来の100%に対する倍率。枠全体の倍率は変えません。'},
  wordScale:{label:'勝敗文字の大きさ',category:'scale',base:125,min:50,max:200,step:1,unit:'%',help:'採用済みB案の文字を100%とした倍率。'},
  recapY:{label:'結果ウインドウの上下位置',category:'position',base:95,min:-384,max:384,step:1,unit:'px',help:'基準ステージ高768px。＋で下。端では自動で収まるよう調整します。'},
  recapX:{label:'結果ウインドウの左右位置',category:'position',base:35,min:-512,max:512,step:1,unit:'px',help:'基準ステージ幅1024px。＋で右。端では自動で収まるよう調整します。'},
  panelWidth:{label:'ウインドウの横幅',category:'appearance',base:100,min:50,max:200,step:1,unit:'%'},
  panelHeight:{label:'ウインドウの縦幅',category:'appearance',base:100,min:50,max:200,step:1,unit:'%'},
  panelRadius:{label:'角の丸み',category:'appearance',base:16,min:0,max:40,step:1,unit:'px'},
  panelBorder:{label:'枠線の太さ',category:'appearance',base:2,min:0,max:20,step:1,unit:'px'},
  panelColor:{label:'背景色',category:'appearance',base:'#FFF5DA',type:'color',unit:'HEX'},
  panelOpacity:{label:'背景の不透明度',category:'appearance',base:98,min:0,max:100,step:1,unit:'%'},
  handGap:{label:'左右の手の間隔',category:'appearance',base:100,min:50,max:200,step:1,unit:'%'},
  dividerWidth:{label:'区切り線の太さ',category:'appearance',base:2,min:0,max:10,step:1,unit:'px'},
  frameColor:{label:'枠線の色',category:'appearance',base:'#684630',type:'color',unit:'HEX'},
  dividerColor:{label:'区切り線の色',category:'appearance',base:'#875F48',type:'color',unit:'HEX'},
  outcomeGap:{label:'自分の手と勝敗文字の間隔',category:'appearance',base:5,min:0,max:80,step:1,unit:'px'}
 };
 const looks=Object.freeze({
  a2:Object.freeze({label:'A2 木の枝と羊皮紙'}),
  s1:Object.freeze({label:'S1 まっすぐな枠',frameColor:'#344640',dividerColor:'#62776D',panelRadius:0,panelBorder:2,panelColor:'#FBFDF5',panelOpacity:100,handGap:100,dividerWidth:3,outcomeGap:4}),
  s2:Object.freeze({label:'S2 やわらかな角',panelWidth:80,panelHeight:93,panelBorder:4,panelColor:'#FFE6BB',handGap:90,dividerWidth:5}),
  s3:Object.freeze({label:'S3 森の色合い',frameColor:'#41583D',dividerColor:'#678061',panelRadius:9,panelBorder:4,panelColor:'#EDF4DC',panelOpacity:97,dividerWidth:2,outcomeGap:5})
 });
 const defaultDesign='s2',validDesign=d=>Object.prototype.hasOwnProperty.call(looks,d)?d:defaultDesign;
 const victoryKeys=Object.keys(registry).filter(k=>registry[k].category==='winTiming');
 const lossKeys=Object.keys(registry).filter(k=>registry[k].category==='lossTiming');
 const featured=['handEnter','wordEnter','recapEnter','recapExit','tieHold','wordScale','handScale','recapY','recapX'];
 Object.values(registry).forEach(Object.freeze);
 Object.freeze(registry);
 const keys=Object.keys(registry);
 const appearance=keys.filter(k=>registry[k].category==='appearance');
 const orders=Object.freeze({together:'現行：同時表示',sequential:'A案：自分 → 相手 → 勝敗',hands:'B案：双方の手 → 勝敗'});
 const wordMotions=Object.freeze({simple:'シンプルな出現',pop:'軽く拡大して戻る'});
 const handMotions=Object.freeze({plain:'H01 現行',mist:'H02 森のけむり',gust:'H03 風のうず',seal:'H04 光の召喚印'});
 const defaultLaunch='seal';
 const handFonts=Object.freeze({F00:'F00 現行（端末標準）',F01:'F01 絵本の筆づかい',F02:'F02 弾むゲーム文字',F03:'F03 森の丸ゴシック（推奨）'});
 const defaultHandFont='F03';
 const presentation=v=>({
  order:Object.prototype.hasOwnProperty.call(orders,v?.order)?v.order:'sequential',
  wordMotion:Object.prototype.hasOwnProperty.call(wordMotions,v?.wordMotion)?v.wordMotion:'pop',
  handMotion:Object.hasOwn(handMotions,v?.handMotion)?v.handMotion:'plain',
  launchMotion:Object.hasOwn(launchMotions,v?.launchMotion)?v.launchMotion:defaultLaunch,
  handFont:Object.hasOwn(handFonts,v?.handFont)?v.handFont:defaultHandFont
 });
 const baseValue=(k,d)=>looks[validDesign(d)][k]??registry[k].base;
 const baseline=d=>Object.fromEntries(keys.map(k=>[k,baseValue(k,d)]));
 function clampValue(k,v,d){
  const s=registry[k];
  if(s.type==='choice')return typeof v==='string'&&Object.hasOwn(s.choices,v)?v:s.base;
  if(s.type==='color')return typeof v==='string'&&/^#[0-9A-F]{6}$/i.test(v)?v.toUpperCase():baseValue(k,d);
  if(typeof v!=='number'||!Number.isFinite(v))return baseValue(k,d);
  return Math.min(s.max,Math.max(s.min,s.min+Math.round((v-s.min)/s.step)*s.step));
 }
 function normalize(values,d){
  return Object.fromEntries(keys.map(k=>[k,clampValue(k,values?.[k],d)]));
 }
 function appearanceOnly(values){
  return Object.fromEntries(appearance.map(k=>[k,values[k]]));
 }
 function generalOnly(values){
  return Object.fromEntries(keys.filter(k=>!appearance.includes(k)).map(k=>[k,values[k]]));
 }
 function savedDesign(raw){return validDesign(raw.design)}
 // The active draft starts at the new values for changed keys; archived favorites
 // keep all old explicit numbers, regardless of the active look.
 function migrate(raw){
  const current={...raw.current};
  for(const k of fixedPositionKeys)delete current[k];
  if(savedDesign(raw)==='s2')for(const k of updatedS2Keys)delete current[k];
  const s2={...raw.looks?.s2};
  for(const k of updatedS2Keys)delete s2[k];
  const oldS2={panelWidth:100,panelHeight:100,panelBorder:2,panelColor:'#FFF5DA',handGap:100,dividerWidth:2};
  const favorites=Array.isArray(raw.favorites)?raw.favorites.map(f=>{
   if(!f||typeof f!=='object')return f;
   const previousLook=f.design==='s2'?oldS2:{};
   return {...f,values:{recapY:130,recapX:10,...previousLook,...f.values}};
  }):[];
  return {...raw,current,looks:{...raw.looks,s2},favorites};
 }
 // Older working copies no longer override the final four baselines. An
 // explicit favorite retains its old values and color defaults on request.
 function migrateFinal(raw){
  const current={...raw.current};
  for(const k of fixedPositionKeys)delete current[k];
  const colorKeys=['frameColor','dividerColor'];
  if(savedDesign(raw)==='s2')for(const k of colorKeys)delete current[k];
  const s2={...raw.looks?.s2};
  for(const k of colorKeys)delete s2[k];
  const oldColors={frameColor:'#655940',dividerColor:'#8B7755'};
  const favorites=Array.isArray(raw.favorites)?raw.favorites.map(f=>{
   if(!f||typeof f!=='object')return f;
   return {...f,values:{recapY:105,recapX:20,...(f.design==='s2'?oldColors:{}),...f.values}};
  }):[];
  return {...raw,current,looks:{...raw.looks,s2},favorites};
 }
 function normalValues(raw){
  const shared=generalOnly(raw.current??{});
  return normalize({...shared,...(savedDesign(raw)===defaultDesign?appearanceOnly(raw.current??{}):raw.looks?.[defaultDesign])},defaultDesign);
 }
 function upgrade(raw){
  const current={...raw.current};delete current.wordScale;
  const favorites=Array.isArray(raw.favorites)?raw.favorites.map(f=>f&&typeof f==='object'
    ?{...f,values:{wordScale:100,...f.values}}:f):[];
  return {...raw,current,favorites};
 }
 // The active draft inherits unrelated adjustments, but does not import any
 // timing values into the new relative fields.
 function migrateRhythm(raw){
  const current={...raw.current};
  for(const k of [...victoryKeys,...lossKeys,'recapHold','victoryDelay','firstHand','handGapTime','lossDelay'])delete current[k];
  return {...raw,current};
 }
 // Shared by the round and the live totals. Only intervals leading up to
 // the result/celebration follow learning speed; display duration stays literal.
 function timeline(values,order,outcome,speed=100){
  const win=outcome==='win',rate=100/speed;
  const closeDuration=values.recapExit;
  if(order==='together'){
   const start=win?Math.round(500*rate):0;
   return {windowAt:start,selfAt:start,otherAt:start,wordAt:start,fxAt:win?start:null,closeAt:start+values.recapEnter+900,endAt:start+values.recapEnter+900+closeDuration};
  }
  const k=win?'W':'L',get=n=>values[k+'0'+n];
  const a=get(1),b=a+get(2),c=b+(order==='hands'?0:get(3)),d=c+get(4);
  const at=t=>Math.round(t*rate), fxAt=win?at(d+get(5)):null;
  const closeAt=(win?fxAt:at(d))+(win?get(6):get(5));
  return {windowAt:at(a),selfAt:at(b),otherAt:at(c),wordAt:at(d),fxAt,closeAt,endAt:closeAt+closeDuration};
 }
 // Start this trial at the measured S2/result values, without modifying older trial storage.
 function migrateTempo(raw){
  const current={...raw.current};
  for(const k of ['W01', 'W02', 'W03', 'W04', 'W05', 'W06', 'L01', 'L02', 'L03', 'L04', 'L05', 'tieHold', 'recapEnter', 'recapExit', 'handEnter', 'wordEnter'].concat(attackKeys))delete current[k];
  const play={...raw.play};delete play.showA;delete play.showB;
  if(savedDesign(raw)!==defaultDesign)Object.assign(current,appearanceOnly(raw.looks?.s2??{}));
  return {...raw,current,design:defaultDesign,presentation:presentation(),play};
 }
 const attackProfile=(effect,values)=>{
  const motion=clampValue(effect+'Motion',values[effect+'Motion']);
  const percent=clampValue(effect+'Duration',values[effect+'Duration']);
  const free=freeAttacks[motion]??null,base=free?.total??authored[effect];
  return {motion,percent,free,base,duration:base*percent/100};
 };
 // Only the newly adopted numbers replace old current values. Named snapshots
 // keep their original numbers for deliberate A/B comparisons.
 function migrateScissors(raw){
  const current={...raw.current};
  for(const k of [...attackKeys,'W01'])delete current[k];
  if(savedDesign(raw)!==defaultDesign)Object.assign(current,appearanceOnly(raw.looks?.s2??{}));
  return {...raw,current,design:defaultDesign,presentation:presentation()};
 }
 function readPredecessor(){
   const drawPrior=JSON.parse(localStorage.getItem(previousDraw))||null;
   if(drawPrior)return drawPrior;
   const scissorsPrior=JSON.parse(localStorage.getItem(previousScissors))||null;
   if(scissorsPrior)return migrateScissors(scissorsPrior);
   const freePrior=JSON.parse(localStorage.getItem(previousFree))||null;
   if(freePrior)return migrateScissors(freePrior);
   // Preserve the entire preceding trial, including custom result and A/B values.
   const previous=JSON.parse(localStorage.getItem(previousAttack))||null;
   if(previous)return migrateScissors(previous);
   const prior=JSON.parse(localStorage.getItem(priorTempo))||null;
   if(prior)return migrateTempo(prior);
   const staged=JSON.parse(localStorage.getItem(previousRhythm))||null;
   if(staged)return migrateTempo(migrateRhythm(staged));
   const formal=JSON.parse(localStorage.getItem(previousFormal))||null;
   if(formal)return upgrade(formal);
   const step4Plus=JSON.parse(localStorage.getItem(previousStep4Plus))||null;
   if(step4Plus)return upgrade(migrateFinal(step4Plus));
   const step4=JSON.parse(localStorage.getItem(previousStep4))||null;
   if(step4)return upgrade(migrateFinal(migrate(step4)));
   const plus=JSON.parse(localStorage.getItem(previousPlus))||null;
   if(plus)return upgrade(migrateFinal(migrate(plus)));
   for(const key of predecessors){
    const previous=JSON.parse(localStorage.getItem(key))||null;
    if(!previous)continue;
    const current={...previous.current};
    for(const id of Object.keys(replaced))delete current[id];
    const favorites=Array.isArray(previous.favorites)?previous.favorites.map(f=>
     f&&typeof f==='object'?{...f,values:{...replaced,...f.values}}:f):[];
    return upgrade(migrateFinal(migrate({...previous,current,favorites})));
   }
  return {};
 }
 function summonProfile(mode,values){
  if(!Object.hasOwn(launchMotions,mode))mode='plain';
  const [fx,handStart,handTime]=summonModeKeys(mode).map(key=>clampValue(key,values?.[key]));
  const handEnd=handStart+handTime;
  return {mode,extra:summonExtra[mode],fx,handStart,handTime,handEnd,duration:Math.max(fx,handEnd)};
 }
 function revisedSummons(raw){
  // New working defaults supersede just the evaluated values, not named snapshots.
  const current={...raw.current},play={...raw.play};
  for(const key of ['summonFxMist','summonHandTimeMist','summonHandTimeGust','summonFxSeal','summonHandStartSeal','summonHandTimeSeal'])delete current[key];
  for(const [slot,show] of [['a','showA'],['b','showB']]){
   if(play[show]&&!String(play[slot]).startsWith('fav-'))play[show]={...play[show],launchMotion:defaultLaunch};
  }
  return {...raw,current,play,presentation:{...raw.presentation,launchMotion:defaultLaunch}};
 }
 function read(){
  try{
   const saved=localStorage.getItem(revision);
   if(saved!==null)return JSON.parse(saved)||{};
   const teacherPrior=localStorage.getItem(previousTeacher);
   if(teacherPrior!==null)return JSON.parse(teacherPrior)||{};
   const soundPrior=JSON.parse(localStorage.getItem(previousSound));
   if(soundPrior){
    const current={...soundPrior.current};
    // Active draft starts from the four evaluated choices. Named profiles
    // still reproduce the exact sounding or silent variants they saved.
    for(const key of ['A-T01','A-T02-A01','B-T01','B-T02-B03'])delete current[key];
    return {...soundPrior,current};
   }
   const inputPrior=JSON.parse(localStorage.getItem(previousInput));
   if(inputPrior)return inputPrior;
   const polishPrior=JSON.parse(localStorage.getItem(previousPolish));
   if(polishPrior)return revisedSummons(polishPrior);
   const independentPrior=JSON.parse(localStorage.getItem(previousIndependent));
   if(independentPrior)return revisedSummons(independentPrior);
   const durationPrior=JSON.parse(localStorage.getItem(previousDuration));
   if(durationPrior)return revisedSummons(durationPrior);
   const summonPrior=JSON.parse(localStorage.getItem(previousSummon));
   if(summonPrior)return revisedSummons(summonPrior);
   const finishPrior=JSON.parse(localStorage.getItem(previousFinish));
   if(finishPrior)return revisedSummons(finishPrior);
   const prior=readPredecessor(), current={...prior.current};
   for(const k of ['crushDuration','cutMotion','cutDuration','wrapDuration','L01'])delete current[k];
   return revisedSummons(prior.current?{...prior,current}:prior);
  }catch{return {}}
 }
 function store(state){
  try{ localStorage.setItem(revision,JSON.stringify(state));return true; }catch{return false}
 }
 const format=(k,v)=>registry[k].divisor?(v/registry[k].divisor).toFixed(2):String(v);
 const embedded=window.parent!==window&&new URLSearchParams(location.search).get('tuning-preview')==='1';
 return {handFonts,defaultHandFont,learningSpeeds,soundChoices,soundSettings,authored,defaultLaunch,summonLead,summonKeys,summonModeKeys,summonProfile,freeAttacks,attackKeys,attackProfile,timeline,victoryKeys,lossKeys,revision,categories,registry,featured,keys,baseline,baseValue,normalize,clampValue,format,read,store,embedded,looks,defaultDesign,validDesign,savedDesign,normalValues,appearance,appearanceOnly,generalOnly,orders,wordMotions,handMotions,launchMotions,presentation};
})();
