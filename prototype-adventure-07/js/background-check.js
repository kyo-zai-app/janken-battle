// Dedicated comparison only. Uses real combat, with the same opponent and no progression.
(()=>{
 if(new URLSearchParams(location.search).get('test')!=='1')return;
 const normal=new URL(location.href);normal.search='';
 const panel=document.createElement('dialog');
 panel.id='check-panel';panel.style.cssText='width:min(540px,94vw);max-height:92dvh;line-height:1.6';
 panel.innerHTML=`<h2>背景の動きを比較</h2>
 <p>同じ森で、岩・はさみ・紙の攻撃を受けます。<br>背景の動きだけを切り替えて、自動で12戦します。</p>
 <label>背景<select id="where"></select></label>
 <div id="results"></div>
 <button id="run" disabled>準備中…</button>
 <p><a style="color:#325b46" href="${normal.href}">通常のゲームへ</a></p>`;
 document.body.append(panel);
 const where=panel.querySelector('#where'),run=panel.querySelector('#run'),results=panel.querySelector('#results');
 const banner=document.createElement('div');
 banner.style.cssText='position:absolute;top:2%;left:2%;background:#fff8e9;color:#38523a;font:600 clamp(14px,2vw,22px) system-ui;padding:6px 16px;border-radius:18px;pointer-events:none';
 banner.hidden=true;stage.append(banner);
 panel.oncancel=e=>e.preventDefault();panel.showModal();
 const waitReady=setInterval(()=>{
  if(!bf.sceneCheck||right.disabled||stage.classList.contains('preparing'))return;
  clearInterval(waitReady);
  for(const {id,name} of bf.sceneCheck.scenes)where.add(new Option(name,id));
  where.value='R2-B2';run.disabled=false;run.textContent='比較をはじめる';
 },100);
 let invalid=false;
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&run.disabled)invalid=true});
 run.onclick=async()=>{
  panel.close();run.disabled=true;invalid=false;window.checkForest=where.value;
  const rows=[],test=bf.sceneCheck;
  let condition=true;
  window.receiveRound=(m,forest)=>rows.push({...m,forest,condition});
  const ready=async()=>{while(state!=='battle'||bf.statusBattle().busy)await delay(75)};
  await begin(0);await ready();
  const names=['岩','はさみ','紙'];
  for(let i=0;i<12&&!invalid;i++){
   const move=i%3;
   condition=i<3||i>=9;
   test.setEffects(condition);test.prepare(move);
   banner.textContent=(i+1)+' / 12　'+names[move]+'　背景 '+(condition?'あり':'静止');
   banner.hidden=false;await delay(520);
   if(invalid)break;
   test.launch(move);await ready();
  }
  banner.hidden=true;backHome();delete window.receiveRound;
  const summary=on=>{
   const set=rows.filter(r=>r.condition===on),dt=set.flatMap(r=>r.dt);
   const fps=1000*dt.length/dt.reduce((a,b)=>a+b,0);
   return '<tr><th>'+(on?'動きあり':'静止')+'</th><td>'+fps.toFixed(1)+'</td><td>'+Math.max(...dt).toFixed(1)+' ms</td><td>'+dt.filter(v=>v>=33.45).length+' 回</td></tr>'
  };
  results.innerHTML=invalid||rows.length!==12?'<p>計測を中断しました。画面を開いたまま再試行してください。</p>':
   '<h3>'+where.selectedOptions[0].text+' ／ 各6戦</h3><table style="width:100%;font-size:16px"><tr><th>背景</th><th>平均FPS</th><th>最大間隔</th><th>33.4ms超</th></tr>'+summary(true)+summary(false)+'</table><p>最大間隔は描画処理の間が最も長く空いた時間です。小さいほど滑らかさの目安になります。</p>';
  run.disabled=false;run.textContent='もう一度比較する';panel.showModal()
 };
})();
