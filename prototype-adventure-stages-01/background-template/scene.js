/* Adventure evaluation only; battle reports the completed round, never reads this UI. */
(()=>{
'use strict';
if(typeof tuning!=='undefined'&&tuning.embedded)return;
const arena=document.querySelector('#arena'),art=document.querySelector('#background-art'),game=document.querySelector('#game');
const catalog=window.adventureCatalog, initial=catalog.map(x=>x.id), info=new Map(catalog.map(x=>[x.id,x]));
const params=new URLSearchParams(location.search);
let order=[...initial], id=info.has(params.get('forest'))?params.get('forest'):order[0], count=0,auto=true;
let live, token=0, running=Promise.resolve(), pending=false, retiring, retireTimer, soft=false;
let motion=params.get('motion')!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
const button=document.createElement('button'),panel=document.createElement('section');
button.id='forest-picker';button.type='button';button.setAttribute('aria-controls','forest-tools');
panel.id='forest-tools';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','冒険ステージの評価');
panel.innerHTML=`<header><strong>冒険ステージ評価 01</strong><button type="button" data-close>閉じる</button></header>
<p id="forest-status" role="status"></p>
<label for="forest-pick">移動先</label><select id="forest-pick"></select>
<div class="forest-actions"><button type="button" data-auto></button><button type="button" data-motion></button><button type="button" data-full></button></div>
<details><summary>ステージ順序を変更</summary><ol id="stage-order"></ol><button type="button" data-reset>初期順序に戻す</button></details>
<p id="stage-message" role="status"></p><a href="./gallery.html" target="_blank" rel="noopener">8ステージの画像ギャラリー</a>`;
arena.append(button,panel);
const q=s=>panel.querySelector(s), picker=q('select'), list=q('ol'), msg=q('#stage-message');
const next=()=>order[(order.indexOf(id)+1)%order.length];
function fullState(){
 const on=soft||!!(document.fullscreenElement||document.webkitFullscreenElement);
 document.body.classList.toggle('forest-full',on);
 q('[data-full]').textContent=on?'全画面評価を終了':'全画面評価';
}
function render(reorder=false){
 const label=info.get(id).label, pos=order.indexOf(id)+1;
 button.textContent=document.body.classList.contains('forest-full')?'森':pos+'/8 '+label+' · '+count+'/3勝';
 button.setAttribute('aria-label',pos+'/8 '+label+'、'+count+'/3勝、冒険ステージの設定');
 art.dataset.wins=count;
 q('#forest-status').textContent=pos+'/8 '+label+'　'+count+'/3勝（次：'+info.get(next()).label+'）';
 for(const [k,v,name] of [['auto',auto,'自動進行'],['motion',motion,'環境演出']]){
  q('[data-'+k+']').textContent=name+' '+(v?'ON':'OFF');
  q('[data-'+k+']').setAttribute('aria-pressed',String(v));
 }
 if(reorder){
  picker.replaceChildren(...order.map((key,i)=>new Option((i+1)+' · '+info.get(key).label+'　'+info.get(key).name,key)));
  list.replaceChildren(...order.map((key,i)=>{
   const li=document.createElement('li'), label=document.createElement('span');
   label.textContent=info.get(key).label;li.append(label);
   for(const step of [-1,1]){
    const b=document.createElement('button');b.type='button';b.textContent=step<0?'↑':'↓';
    b.setAttribute('aria-label',info.get(key).label+(step<0?'を上へ':'を下へ'));
    b.disabled=i+step<0||i+step>=order.length;
    b.onclick=()=>{[order[i],order[i+step]]=[order[i+step],order[i]];orderChanged();list.children[i+step].querySelector(step<0?'button':'button:last-child').focus()};
    li.append(b);
   }
   return li;
  }));
 }
 picker.value=id;fullState();
}
const factories=new Map(), warmed=new Map();
const baseFor=id=>new URL('./forests/'+id+'/',document.baseURI);
function preload(id){
 if(warmed.has(id))return warmed.get(id);
 const bundle=Promise.all(info.get(id).images.map(file=>{
  const img=new Image();img.src=new URL(file,baseFor(id));
  return img.decode ? img.decode().then(()=>img) : new Promise((ok,no)=>{img.onload=()=>ok(img);img.onerror=no;if(img.complete&&img.naturalWidth)ok(img)});
 })).catch(e=>{warmed.delete(id);throw e});
 warmed.set(id,bundle);return bundle;
}
function factory(id){
 if(factories.has(id))return Promise.resolve(factories.get(id));
 return new Promise((ok,no)=>{
  const s=document.createElement('script');s.src=new URL('scene.js',baseFor(id));delete window.mountForest;
  s.onload=()=>{const f=window.mountForest;delete window.mountForest;s.remove();if(typeof f==='function'){factories.set(id,f);ok(f)}else no(Error('No scene factory'))};
  s.onerror=()=>{s.remove();no(Error('Scene could not load'))};document.head.append(s);
 });
}
function trackMotion(){if(live)live.scene.setMotion(motion&&!game.hidden&&!document.hidden)}
function trim(){for(const key of warmed.keys())if(key!==id&&key!==next())warmed.delete(key);preload(next()).catch(()=>{})}
function dropRetiring(){clearTimeout(retireTimer);retiring?._dispose?.();retiring?.remove();retiring=null}
function renderPaint(){return new Promise(ok=>{if(document.hidden){ok();return}const t=setTimeout(ok,120);requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(t);ok()}))})}
function switchTo(target,kind){
 const gen=++token;pending=true;
 msg.textContent=info.get(target).label+'を準備中';
 running=running.then(async()=>{
  if(gen!==token)return;
  let layer, scene;
  try{
   const [mount]=await Promise.all([factory(target),preload(target)]);
   if(gen!==token)return;
   layer=document.createElement('div');layer.className='adventure-layer';
   const still=document.createElement('div'),m=document.createElement('div');
   still.className='adventure-still';m.className='adventure-motion';layer.append(still,m);art.append(layer);
   scene=mount({still,motion:m,base:baseFor(target)});scene.setMotion(false);
   await Promise.all([...still.querySelectorAll('img')].map(x=>x.decode?x.decode():Promise.resolve()));
   await renderPaint();
   if(gen!==token){scene.destroy();layer.remove();return}
   dropRetiring();
   const old=live;
   if(old){old.scene.setMotion(false);retiring=old.layer}
   live={scene,layer};scene=null;
   live.layer.classList.add('shown');
   if(old){
    // Keep the old image during the fade, but do not run its animation.
    retireTimer=setTimeout(dropRetiring,270);
    retiring._dispose=()=>old.scene.destroy();
   }
   id=target;if(kind!=='initial')count=0;
   art.dataset.forest=id;trackMotion();msg.textContent='';render();trim();
  }catch(error){
   scene?.destroy();layer?.remove();
   if(gen===token){msg.textContent='背景を読み込めませんでした。現在の森を表示しています。';render();console.error(error)}
  }finally{if(gen===token)pending=false}
 });
}
function orderChanged(){
 if(pending&&count===3){++token;pending=false;switchTo(next(),'auto')}
 render(true);trim();
}
function toggle(on){panel.hidden=!on;button.setAttribute('aria-expanded',String(on))}
button.onclick=e=>{e.stopPropagation();toggle(panel.hidden)};
panel.onclick=e=>e.stopPropagation();
q('[data-close]').onclick=()=>{toggle(false);button.focus()};
picker.onchange=()=>switchTo(picker.value,'manual');
q('[data-reset]').onclick=()=>{order=[...initial];orderChanged()};
q('[data-auto]').onclick=()=>{
 auto=!auto;
 if(!auto&&pending&&count===3){++token;pending=false;msg.textContent=''}
 if(auto&&!pending&&count===3)switchTo(next(),'auto');
 render();
};
q('[data-motion]').onclick=()=>{motion=!motion;trackMotion();render()};
q('[data-full]').onclick=async()=>{
 if(soft)soft=false;
 else if(document.fullscreenElement||document.webkitFullscreenElement){
  try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{}
 }else{
  try{await (document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement)}
  catch{}
  soft=!(document.fullscreenElement||document.webkitFullscreenElement);toggle(false);
 }
 fullState();render();
};
['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>{fullState();render()}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!panel.hidden){toggle(false);button.focus()}else if(soft){soft=false;fullState();render()}}});
document.addEventListener('visibilitychange',trackMotion);
new MutationObserver(trackMotion).observe(game,{attributes:true,attributeFilter:['hidden']});
arena.addEventListener('adventure:round-finished',e=>{
 if(e.detail!=='win'||!auto)return;
 if(count<3)count++;
 render();
 if(count===3&&!pending)switchTo(next(),'auto');
});
render(true);toggle(false);switchTo(id,'initial');
})();
