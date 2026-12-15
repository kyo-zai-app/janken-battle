(()=>{
 const $=id=>document.getElementById(id), panel=$('map-lab'), fields=[...panel.querySelectorAll('[name]')];
 const note=$('map-note'), copy=$('map-copy-text');
 const view=mapLab.create($('map-lab-preview'),mapLab.read());
 let o=mapLab.read();
 const menu=panel.querySelector('[name=style]');
 menu.replaceChildren(...Object.entries(mapLab.modes).map(([id,label])=>new Option(id==='off'?label:id+' '+label,id)));
 function sync(render=true){
  for(const f of fields)f.value=o[f.name];
  panel.querySelector('[name=sample]').max=o.goal;
  $('map-replay').disabled=o.style==='off';
  if(render)view.update(o,o.sample);
 }
 function save(){
  note.textContent=mapLab.write(o)?'この端末に保存しました。':'この端末には保存できませんでした。';
  copy.hidden=true;
 }
 for(const f of fields)f.addEventListener('change',()=>{
  o=mapLab.clean({...o,[f.name]:f.value||o[f.name]});
  sync();save();
 });
 $('map-reset').addEventListener('click',()=>{o=mapLab.clean();sync();save()});
 $('map-replay').addEventListener('click',()=>{
  const from=Math.min(o.sample,o.goal-1);
  view.set(from);view.move(from+1);
  note.textContent=`${from} → ${from+1} 勝。通常の対戦には反映しません。`;
 });
 $('map-full').addEventListener('click',()=>{
  document.querySelector('[data-tab=play]').click();
  $('full').click();
 });
 $('map-copy').addEventListener('click',async()=>{
  const data=JSON.stringify({app:'じゃんけんの もり',prototype:'health-display-01',...layoutLab.export(),action:$('policy').value,comment:$('comment').value.trim()},null,2);
  try{await navigator.clipboard.writeText(data);copy.hidden=true;note.textContent='地図と体力の調整値をコピーしました。'}
  catch{copy.value=data;copy.hidden=false;copy.focus();copy.select();note.textContent='選択したテキストをコピーしてください。'}
 });
 sync();
})();
