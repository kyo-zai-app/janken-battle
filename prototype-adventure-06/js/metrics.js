// Opt-in, session-local only. No network or persistent storage.
(()=>{
 if(new URLSearchParams(location.search).get('measure')!=='1')return;
 let count=0;const recent=[];
 const box=document.createElement('details');
 const title=document.createElement('summary'),report=document.createElement('textarea');
 box.append(title,report);
 report.readOnly=true;report.rows=9;report.wrap='off';
 report.style.cssText='width:100%;font:14px/1.6 monospace;color:#302717;background:#fffdf6';
 report.onclick=()=>report.select();
 settings.insertBefore(box,restore);
 const names={crush:'岩',cut:'はさみ',wrap:'紙',win:'勝',loss:'負',tie:'あいこ'};
 const stamp=k=>Math.round(performance.getEntriesByName(k)[0]?.startTime||0);
 function refresh(){
  title.textContent='計測記録（'+count+'戦）';
  report.value=['ホーム表示準備 '+stamp('home-art-ready')+' ms ／ 開始可能 '+stamp('play-ready')+' ms',
   '直近100戦・時間単位 ms ／ タップで全選択',
   '戦 背景 技 結果 速度 FPS 最大間隔 33.4ms超の回数',...recent].join('\n')
 }
 window.receiveRound=(m,forest)=>{
  const [move,result]=m.route.split(' / ');
  recent.unshift([++count,forest,result==='tie'?'―':names[move]||move,names[result]||result,m.speed+'%',m.fps.toFixed(1),m.max.toFixed(1),m.dt.filter(v=>v>33.45).length].join(' '));
  if(recent.length>100)recent.pop()
 };
 settings.addEventListener('toggle',refresh);
 settings.addEventListener('focusin',refresh);box.ontoggle=refresh;refresh()
})();
