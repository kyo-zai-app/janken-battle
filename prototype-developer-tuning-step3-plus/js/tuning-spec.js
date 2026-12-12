/* Tuning: schema revision is the trial boundary. Change it when adopting new baselines. */
const tuning = (() => {
 const revision='janken.tuning.step3-plus.v1';
 const predecessors=['janken.tuning.step3.v1','janken.tuning.step1.v1'];
 const replaced={handScale:150,recapY:0,recapX:0};
 const categories={timing:'演出の時間',scale:'表示の倍率',position:'結果ウインドウの位置'};
 const registry={
  recapHold:{label:'結果ウインドウの静止時間',category:'timing',base:900,min:0,max:5000,step:10,unit:'秒',divisor:1000,help:'開閉の時間は含みません。'},
  tieHold:{label:'あいこの静止時間',category:'timing',base:450,min:0,max:5000,step:10,unit:'秒',divisor:1000},
  recapEnter:{label:'ウインドウの出現時間',category:'timing',base:150,min:0,max:1500,step:10,unit:'秒',divisor:1000},
  recapExit:{label:'ウインドウの消滅時間',category:'timing',base:150,min:0,max:1500,step:10,unit:'秒',divisor:1000},
  victoryDelay:{label:'命中から勝利演出まで',category:'timing',base:500,min:0,max:2000,step:10,unit:'秒',divisor:1000,help:'通常速度での時間。低速時は従来と同じ補正がかかります。'},
  heroScale:{label:'主人公の倍率',category:'scale',base:110,min:55,max:220,step:1,unit:'%',help:'旧112%の表示を100%とした倍率。'},
  spiritScale:{label:'敵キャラクターの倍率',category:'scale',base:120,min:60,max:240,step:1,unit:'%',help:'敵4体それぞれのサイズ比較前を100%とします。'},
  handScale:{label:'結果ウインドウ内の手の大きさ',category:'scale',base:220,min:75,max:300,step:1,unit:'%',help:'従来の100%に対する倍率。枠全体の倍率は変えません。'},
  wordScale:{label:'勝敗文字の大きさ',category:'scale',base:100,min:50,max:200,step:1,unit:'%',help:'採用済みB案の文字が100%。'},
  recapY:{label:'結果ウインドウの上下位置',category:'position',base:130,min:-384,max:384,step:1,unit:'px',help:'基準ステージ高768px。＋で下。端では自動で収まるよう調整します。'},
  recapX:{label:'結果ウインドウの左右位置',category:'position',base:10,min:-512,max:512,step:1,unit:'px',help:'基準ステージ幅1024px。＋で右。端では自動で収まるよう調整します。'}
 };
 const featured=['recapHold','tieHold','handScale','wordScale','recapY','recapX'];
 Object.values(registry).forEach(Object.freeze);
 Object.freeze(registry);
 const keys=Object.keys(registry);
 const baseline=()=>Object.fromEntries(keys.map(k=>[k,registry[k].base]));
 function clampValue(k,v){
  const s=registry[k];if(typeof v!=='number'||!Number.isFinite(v))return s.base;
  return Math.min(s.max,Math.max(s.min,s.min+Math.round((v-s.min)/s.step)*s.step));
 }
 function normalize(values){
  return Object.fromEntries(keys.map(k=>[k,clampValue(k,values?.[k])]));
 }
 function read(){
  try{
   const saved=localStorage.getItem(revision);
   if(saved!==null)return JSON.parse(saved)||{};
   for(const key of predecessors){
    const previous=JSON.parse(localStorage.getItem(key))||null;
    if(!previous)continue;
    const current={...previous.current};
    for(const id of Object.keys(replaced))delete current[id];
    const favorites=Array.isArray(previous.favorites)?previous.favorites.map(f=>
     f&&typeof f==='object'?{...f,values:{...replaced,...f.values}}:f):[];
    return {...previous,current,favorites};
   }
  }catch{}
  return {};
 }
 function store(state){
  try{ localStorage.setItem(revision,JSON.stringify(state));return true; }catch{return false}
 }
 const format=(k,v)=>registry[k].divisor?(v/registry[k].divisor).toFixed(2):String(v);
 const embedded=window.parent!==window&&new URLSearchParams(location.search).get('tuning-preview')==='1';
 return {revision,categories,registry,featured,keys,baseline,normalize,clampValue,format,read,store,embedded};
})();
