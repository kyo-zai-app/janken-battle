const study=(id)=>document.getElementById(id);
let scene='crush', selection='', playing=0;
const studySvg=(id,box)=>`<svg viewBox="${box}" aria-hidden="true"><use data-source="${id}" href="#${activeSymbol(id)}"/></svg>`;
const names={crush:'石 × ハサミ',cut:'ハサミ × 紙',wrap:'紙 × 石'};
const sides={crush:['rock','scissors'],cut:['scissors','paper'],wrap:['paper','rock']};
function benchButton(parent,label,onAction){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',onAction);study(parent).append(b);return b;
}
const versionTabs={};
Object.assign(names,{tieR:'あいこ・グー',tieS:'あいこ・チョキ',tieP:'あいこ・パー'});
const sceneTabs=Object.fromEntries(Object.entries(names).map(([s,label])=>[s,benchButton('scene-tabs',label,()=>{
  scene=s;for(const b of sideButtons)b.disabled=s.startsWith('tie');refreshPerf();Object.entries(sceneTabs).forEach(([n,b])=>b.setAttribute('aria-pressed',String(n===s)));startStudio();
})]));
const hands={rock:'グー',scissors:'チョキ',paper:'パー'};
const props=['石','ハサミ','紙'];
const signs=Object.fromEntries(Object.entries(hands).map(([name,label])=>{
  const b=benchButton('study-hands',label,()=>{
    selection=name;for(const [h,button] of Object.entries(signs))button.setAttribute('aria-pressed',String(h===name));
  });
  b.innerHTML=studySvg('hand-'+name,'0 0 100 84')+'<span>'+label+'</span>';
  b.setAttribute('aria-pressed','false');
  return [name,b];
}));
study('study-mini').innerHTML=Object.keys(hands).map(name=>studySvg('hand-'+name,'0 0 100 84')).join('');
study('study-props').innerHTML=Object.keys(hands).map((name,i)=>`<figure>${studySvg('prop-'+name,'0 0 100 100')}<figcaption>${props[i]}</figcaption></figure>`).join('');
let previewSide=1;
const sideButtons=[...study('story-side').querySelectorAll('button')];
for(const b of sideButtons){
 b.addEventListener('click',()=>{
   previewSide=Number(b.dataset.side);
   for(const other of sideButtons)other.setAttribute('aria-pressed',String(b===other));
   startStudio();
 });
}
const perfNames={A:['現行','細かな粒子もSVGで描く基準版。'],B:['質感のみ画像','粒子のパターンだけを透明PNGへ。輪郭と動きはAと同じ。'],C:['パーツも画像','石・ハサミ・手などを透明PNGへ。包む紙は形を変えられるベクターのまま。'],D:['描画更新も最適化','Cの画像で、同じ属性の再書き込みやパーツ検索を省く。']};
const tieLabel={rock:'あいこ・グー',scissors:'あいこ・チョキ',paper:'あいこ・パー'};
const tiePair={tieR:'rock',tieS:'scissors',tieP:'paper'};
const previewGeo={1:storyGeometry([68,101],[253,43],[160,71],.82,.70,1),'-1':storyGeometry([68,101],[253,43],[160,71],.82,.70,-1)};
let previewIsCold=false;
let pendingMode=0;
function routeLabel(){
  return tiePair[scene]?tieLabel[tiePair[scene]]:names[scene]+(previewSide===1?'／じぶん勝ち':'／あいて勝ち');
}
function rememberMeasure(m,preview=true){
  if(!m)return;
  if(preview)lastBench=m;else lastGame=m;
  rowsPerf.push(m);
  if(rowsPerf.length>144)rowsPerf.shift();
  refreshPerf();
}
const fixed=(n,d=1)=>n.toFixed(d);
function summaryGroup(samples){
  if(!samples.length)return null;
  const dt=samples.flatMap(s=>s.dt),draw=samples.flatMap(s=>s.draw);
  return {count:samples.length,fps:1000*dt.length/dt.reduce((a,b)=>a+b,0),avg:dt.reduce((a,b)=>a+b,0)/dt.length,p95:percentile(dt,.95),long:100*dt.filter(d=>d>33.4).length/dt.length,max:Math.max(...dt),ms:samples.reduce((a,b)=>a+b.ms,0)/samples.length,cpu95:percentile(draw,.95)};
}
function refreshPerf(){
  const body=el('perf-table');if(!body)return;
  const route=routeLabel();
  body.replaceChildren();
  for(const mode of modesPerf){
    const raw=rowsPerf.filter(s=>s.mode===mode&&s.route===route&&s.label==='auto');
    const manual=rowsPerf.filter(s=>s.mode===mode&&s.route===route&&s.label==='preview');
    const g=summaryGroup(raw.length?raw.slice(-3):manual.slice(-3));
    const c=cold.get(mode);
    const tr=document.createElement('tr');
    const cells=g?[mode,g.count,fixed(g.fps),fixed(g.avg),fixed(g.p95),fixed(g.long)+'%',fixed(g.max),fixed(g.ms,0),fixed(g.cpu95,2)]:[mode,'–','–','–','–','–','–','–','–'];
    cells.push(c?c.ok?(fixed(c.ms,0)+' ms / '+c.fresh+'枚'):'展開失敗':'–');
    for(const val of cells){const td=document.createElement('td');td.textContent=val;tr.append(td);}
    body.append(tr);
  }
  const recentFirst=rowsPerf.filter(r=>r.label==='first'&&r.route===route);
  el('perf-first').textContent=recentFirst.length?'各方式の初回再生（準備後のp95間隔）：'+recentFirst.slice(-4).map(r=>r.mode+' '+fixed(r.p95)+' ms').join(' ／ '):'';
  const last=lastGame||lastBench;
  el('perf-last').textContent=last?
    `直近${last.label==='game'?'の実戦':'の試し場'}：${last.mode}${last.label==='game'?' / '+last.reaction+' / '+(last.poseMs/1000).toFixed(2)+'秒':''}${last.diag?'（待機揺れ停止）':''} / ${last.route} / ${fixed(last.fps)} fps相当 / p95 ${fixed(last.p95)} ms / 最長 ${fixed(last.max)} ms / 最初のrAFまで ${fixed(last.first)} ms`:'';
}
function suiteLock(value){
  for(const selector of ['#perf-choices button','#scene-tabs button','#story-side button','#bench-bg','#study-play','#study-time']){
    for(const e of document.querySelectorAll(selector))e.disabled=value||(e.matches('#story-side button')&&scene.startsWith('tie'));
  }
}
let playSettled=null;
function stopStudio(){
  cancelAnimationFrame(playing);playing=0;
  el('study-play').textContent='再生';
  const done=playSettled;playSettled=null;
  previewMeasure=null;
  if(done)done(null);
}
function kickPreview(label){
  stopStudio();
  const at=clockNow(), duration=(storyDuration[scene]||1135)/(compareState.speed/100);
  const m=label==='warmup'?null:newMeter(label,routeLabel());
  previewMeasure=m;
  paintStudio(0);el('study-play').textContent='停止';
  return new Promise(resolve=>{
    playSettled=resolve;
    function frame(now){
      const p=clamp((now-at)/duration);
      meterFrame(m,now,()=>paintStudio(p));
      if(p<1)playing=requestAnimationFrame(frame);
      else{
        const result=finishMeter(m);
        playing=0;playSettled=null;previewMeasure=null;
        el('study-play').textContent='再生';
        if(result&&label!=='warmup')rememberMeasure(result);
        resolve(result);
      }
    }
    playing=requestAnimationFrame(frame);
  });
}
function startStudio(){
  if(batchTask||pendingMode)return;
  kickPreview('preview');
}
function paintStudio(p){
  const layer=el('story-bench'),tie=el('perf-tie-layer');
  const hand=tiePair[scene], geo=previewGeo[previewSide];
  fastHidden(layer,Boolean(hand));fastHidden(tie,!hand);
  // Slider is updated only when its numeric value changes. No result table updates during RAF.
  const slider=el('study-time'),v=String(Math.round(p*1000));
  if(slider.value!==v)slider.value=v;
  const phase=p<.04?'構え':p<.40?'接近':p<.61?'決着':p<.91?'到達':'結果';
  if(el('study-phase').textContent!==phase)el('study-phase').textContent=phase;
  if(hand){
    if(tie.dataset.hand!==hand){
      tie.innerHTML=`<g>${vectorUse(activeSymbol('prop-'+hand),82)}</g><g>${vectorUse(activeSymbol('prop-'+hand),82)}</g><g fill="#fff8df" stroke="#e8c789" stroke-width="2"><circle cx="-13" cy="4" r="18"/><circle cx="9" cy="-9" r="20"/><circle cx="27" cy="9" r="12"/></g>`;
      tie.dataset.hand=hand;
    }
    const a=tie.children[0],b=tie.children[1],puff=tie.children[2];
    if(p<.32){
      const q=ease(p/.32);
      transform(a,mix(geo.S[0],147,q),mix(geo.S[1],69,q),-10*(1-q),.75);
      transform(b,mix(geo.T[0],173,q),mix(geo.T[1],72,q),10*(1-q),hand==='scissors'?-.69:.69,.69);
      a.style.opacity=b.style.opacity='1';fastHidden(puff,true);
    }else{
      const q=clamp((p-.32)/.42),k=ease(q);
      transform(a,160-17*(1-k),70,-22*q,.75-.24*k);
      transform(b,160+17*(1-k),70,22*q,(hand==='scissors'?-1:1)*(.69-.24*k),.69-.24*k);
      a.style.opacity=b.style.opacity=String(Math.max(0,1-q*1.6));
      transform(puff,160,70,0,.35+k);puff.style.opacity=String(Math.sin(Math.PI*q));fastHidden(puff,p>.75);
    }
  }else (renderMode==='D'?renderStoryFast:renderStory)(layer,scene,Math.min(p,.91),geo,visual);
}
async function switchPerf(next){
  if(batchTask||model.busy||pendingMode)return;
  stopStudio();pendingMode++;
  const elNote=el('perf-note');
  setRenderMode(next);
  elNote.textContent='素材を準備中…';
  el('bench-close').disabled=true; suiteLock(true);
  const prep=await predecode(next);
  pendingMode--;suiteLock(false);
  el('bench-close').disabled=false;paintStudio(0);refreshPerf();
  elNote.textContent=perfNames[next][1]+(prep.ok?'':'（画像の読み込みに失敗）');
}
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
async function runAuto(){
  if(batchTask){batchTask.stop=true;stopStudio();return;}
  if(model.busy||pendingMode||document.visibilityState!=='visible')return;
  const task={stop:false};batchTask=task;
  const selected=renderMode;
  const route=routeLabel();
  // Clear only previous automatic samples for this route.
  for(let i=rowsPerf.length-1;i>=0;i--)if(['auto','first'].includes(rowsPerf[i].label)&&rowsPerf[i].route===route)rowsPerf.splice(i,1);
  suiteLock(true);
  el('perf-auto').textContent='比較を停止';
  try{
    for(const mode of modesPerf){
      if(task.stop||document.visibilityState!=='visible')return;
      setRenderMode(mode);
      el('perf-status').textContent=mode+'：素材準備と初回再生';
      await predecode(mode);
      if(task.stop)return;
      await nextFrame();await nextFrame();if(task.stop)return;
      await kickPreview('first');
    }
    for(let r=0;r<3;r++)for(let i=0;i<4;i++){
      if(task.stop||document.visibilityState!=='visible')return;
      const mode=modesPerf[(i+r)%4];
      setRenderMode(mode);
      el('perf-status').textContent=mode+'：'+(r+1)+'/3';
      await nextFrame();await nextFrame();
      if(task.stop)return;
      await kickPreview('auto');
    }
  }finally{
    batchTask=null;setRenderMode(selected);suiteLock(false);
    el('perf-auto').textContent='A〜D 自動比較';
    el('perf-note').textContent=perfNames[selected][1];
    el('perf-status').textContent=task.stop?'中止しました':document.visibilityState==='visible'?'比較しました':'画面が非表示になったため中止';
    if(!el('bench').hidden)paintStudio(0);
    refreshPerf();
  }
}
function installPerf(){
  prepareRegistry();
  // Match the production turn2 switch before measuring: the static commands and menu
  // must use that build's hand and attack artwork as well as its animated parts.
  for(const u of el('page').querySelectorAll('use')){
    const id=u.getAttribute('href')?.slice(1);
    if(id&&/^(hand|prop)-(rock|paper|scissors|bundle)$/.test(id))u.setAttribute('href','#'+activeSymbol(id));
  }
  for(const mode of modesPerf){
    const b=benchButton('perf-choices',mode+' '+perfNames[mode][0],()=>switchPerf(mode));b.dataset.mode=mode;
  }
  setRenderMode('B');el('perf-note').textContent=perfNames.B[1];
  el('perf-ingame').addEventListener('change',e=>{compareMeter=e.currentTarget.checked;});
  el('perf-idle-diag').addEventListener('change',e=>{document.body.dataset.diagIdle=String(e.currentTarget.checked);});
  el('perf-auto').addEventListener('click',runAuto);
  el('perf-save').addEventListener('click',()=>{
    const keys=['mode','label','route','speed','reaction','poseMs','diag','frames','fps','avg','p95','long','max','ms','first','cpu95','dt','draw'];
    const esc=x=>'"'+(Array.isArray(x)?JSON.stringify(x):String(x??'')).replace(/"/g,'""')+'"';
    const csv='\ufeff'+[keys.join(','),...rowsPerf.map(o=>keys.map(k=>esc(o[k])).join(','))].join('\r\n');
    const a=document.createElement('a'),url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.href=url;a.download='janken-render-measurements.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
  });
  refreshPerf();
}

study('study-play').addEventListener('click',()=>{if(playing)stopStudio();else startStudio()});
study('study-time').addEventListener('input',e=>{stopStudio();paintStudio(+e.target.value/1000)});
study('bench-bg').addEventListener('click',e=>{
  const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',String(on));
  e.currentTarget.textContent=on?'森の背景':'無地の背景';study('study-stage').dataset.forest=String(on)
});
function showBench(open){
  if(model.busy||!el('audio-panel').hidden)return;
  if(open)heroReaction.clear();
  study('bench').hidden=!open;el('page').inert=open;
  if(open){study('bench-close').focus({preventScroll:true})}
  else{if(batchTask)batchTask.stop=true;stopStudio();toolsFocus(study('bench-open'))}
}
study('bench-open').addEventListener('click',()=>showBench(true));
study('bench-close').addEventListener('click',()=>showBench(false));
study('bench').addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();showBench(false)}
  if(e.key==='Tab'){
    const all=[...study('bench').querySelectorAll('button,input')];
    if(e.shiftKey&&document.activeElement===all[0]){e.preventDefault();all.at(-1).focus()}
    else if(!e.shiftKey&&document.activeElement===all.at(-1)){e.preventDefault();all[0].focus()}
  }
});
sceneTabs.crush.setAttribute('aria-pressed','true');sceneTabs.cut.setAttribute('aria-pressed','false');sceneTabs.wrap.setAttribute('aria-pressed','false');
installPerf();paintStudio(0);heroReaction.preload();forestActors.preload();predecode('B').then(refreshPerf);
const audioPanel=el('audio-panel'),audioOpen=el('mute');
function showAudio(open){
 if(open&&(model.busy||!el('bench').hidden||!comparison.hidden))return;
 audioPanel.hidden=!open;el('page').inert=open;
 if(open)el('audio-close').focus({preventScroll:true});else toolsFocus(audioOpen);
}
audioOpen.addEventListener('click',()=>showAudio(true));
el('audio-close').addEventListener('click',()=>showAudio(false));
audioPanel.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();showAudio(false);return;}
 if(e.key!=='Tab')return;
 const nodes=[...audioPanel.querySelectorAll('button,input,summary,a')].filter(n=>!n.disabled&&n.getClientRects().length);
 if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus();}
 else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus();}
});
stageSound.install();

