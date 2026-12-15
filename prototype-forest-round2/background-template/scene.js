/* Local round 2 preview only. Does not change battle state, actors, or timings. */
(()=>{
 'use strict';
 if(window.tuning?.embedded || (typeof tuning!=='undefined'&&tuning.embedded))return;
 const arena=document.querySelector('#arena'), art=document.querySelector('#background-art'), game=document.querySelector('#game');
 const button=document.createElement('button');
 button.id='forest-picker';button.type='button';button.textContent='森の比較';
 button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','forest-tools');
 const panel=document.createElement('section');panel.id='forest-tools';panel.hidden=true;
 panel.setAttribute('aria-label','背景の比較');
 panel.innerHTML='<header><strong>森の背景比較・第2回</strong><button type="button" data-close>閉じる</button></header>'
 +'<label for="forest-pick">背景</label><select id="forest-pick"></select>'
 +'<div class="forest-actions"><button type="button" data-motion aria-pressed="true">環境演出 ON</button>'
 +'<button type="button" data-full aria-pressed="false">全画面評価</button></div>'
 +'<p id="forest-status" role="status"></p><a href="./gallery.html" target="_blank" rel="noopener">画像と動画の一覧</a>';
 arena.append(button,panel);
 const pick=panel.querySelector('select'), motion=panel.querySelector('[data-motion]'),
 full=panel.querySelector('[data-full]'),status=panel.querySelector('#forest-status');
 const ids=Array.isArray(window.forestCatalog)?window.forestCatalog:[];
 pick.append(new Option('白抜き（基準）','white'));
 for(const id of ids)pick.append(new Option('森 '+id,id));
 let live=null,generation=0,sequence=Promise.resolve(), userMotion=true,softFull=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 userMotion=!reduced.matches;
 const cache=new Map(),baseRoot=new URL('./forests/',document.baseURI);
 function getFactory(id){
  if(cache.has(id))return Promise.resolve(cache.get(id));
  const base=new URL(id+'/',baseRoot);
  return new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.src=new URL('scene.js',base).href;
   delete window.mountForest;
   s.onload=()=>{
    const mount=window.mountForest;delete window.mountForest;s.remove();
    if(typeof mount!=='function'){reject(Error('scene.js has no mountForest'));return}
    const entry={base,mount};cache.set(id,entry);resolve(entry);
   };
   s.onerror=()=>{s.remove();reject(Error('scene.js could not load'))};
   document.head.append(s);
  });
 }
 function setMotion(){
  motion.textContent='環境演出 '+(userMotion?'ON':'OFF');
  motion.setAttribute('aria-pressed',String(userMotion));
  if(live)live.setMotion(userMotion&&!document.hidden&&!game.hidden);
 }
 async function apply(id,token){
  if(token!==generation)return;
  status.textContent=id==='white'?'白抜きに切り替え中':'森 '+id+' を準備中';
  try{
   const entry=id==='white'?null:await getFactory(id);
   if(token!==generation)return;
   if(live){live.destroy();live=null}
   const still=document.createElement('div'),motionLayer=document.createElement('div');
   still.id='background-still';motionLayer.id='background-motion';
   art.replaceChildren(still,motionLayer);
   if(entry){
    const scene=entry.mount({still,motion:motionLayer,base:entry.base});
    if(!scene||typeof scene.setMotion!=='function'||typeof scene.destroy!=='function')throw Error('Incomplete scene');
    live=scene;
   }
   art.dataset.forest=id;setMotion();
   status.textContent=id==='white'?'白抜き（基準）を表示中':'森 '+id+' を表示中';
   button.textContent=id==='white'?'森の比較':'森 '+id;
  }catch(error){
   if(token!==generation)return;
   status.textContent='背景を切り替えられませんでした。白抜きに戻せます。';
   console.error(error);
  }
 }
 function choose(id){const token=++generation;sequence=sequence.then(()=>apply(id,token));}
 function toggle(open){
  panel.hidden=!open;button.setAttribute('aria-expanded',String(open));
  if(open)pick.focus();
 }
 function fullState(){
  const n=!!(document.fullscreenElement||document.webkitFullscreenElement||softFull);
  document.body.classList.toggle('forest-full',n);
  full.textContent=n?'全画面評価を終了':'全画面評価';
  full.setAttribute('aria-pressed',String(n));
 }
 async function fullAction(){
  if(softFull){softFull=false;fullState();return}
  if(document.fullscreenElement||document.webkitFullscreenElement){
   try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{}
   fullState();return;
  }
  try{
   const el=document.documentElement,req=el.requestFullscreen||el.webkitRequestFullscreen;
   if(!req)throw Error('No Fullscreen API');
   await req.call(el);
   if(!document.fullscreenElement&&!document.webkitFullscreenElement)softFull=true;
  }catch{softFull=true}
  fullState();toggle(false);
 }
 button.addEventListener('click',e=>{e.stopPropagation();toggle(panel.hidden)});
 panel.addEventListener('click',e=>e.stopPropagation());
 panel.querySelector('[data-close]').addEventListener('click',()=>{toggle(false);button.focus()});
 pick.addEventListener('change',()=>choose(pick.value));
 motion.addEventListener('click',()=>{userMotion=!userMotion;setMotion()});
 full.addEventListener('click',fullAction);
 document.addEventListener('fullscreenchange',fullState);
 document.addEventListener('webkitfullscreenchange',fullState);
 document.addEventListener('visibilitychange',setMotion);
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(!panel.hidden){toggle(false);button.focus()}else if(softFull){softFull=false;fullState()}
 });
 const requested=new URLSearchParams(location.search).get('forest');
 pick.value=ids.includes(requested)?requested:(ids[0]||'white');
 if(new URLSearchParams(location.search).get('motion')==='off')userMotion=false;
 setMotion();
 const onGame=()=>{
  if(!game.hidden&&art.dataset.forest!==pick.value)choose(pick.value);
  setMotion();
 };
 new MutationObserver(onGame).observe(game,{attributes:true,attributeFilter:['hidden']});
 onGame();
})();
