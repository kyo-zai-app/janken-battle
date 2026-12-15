const layoutLab=(()=>{
 function report(values,base){
  return Object.entries(base).map(([id,baseline])=>({id,baseline,current:values[id],changed:values[id]!==baseline,
   ...(id==='sample'?{scope:'preview-only'}:{})}));
 }
 function exportLayout(){
  const adventureMap=mapLab.read(),health=healthLab.read();
  return {adventureMap,health,layoutChanges:{adventureMap:report(adventureMap,mapLab.defaults),health:report(health,healthLab.defaults)}};
 }
 return {export:exportLayout};
})();
(()=>{
 const $=id=>document.getElementById(id), panel=$('hp-lab'), fields=[...panel.querySelectorAll('[name]')];
 const f=k=>panel.querySelector('[name='+k+']'),text=$('hp-copy-text'),note=$('hp-note'),box=$('hp-preview');
 let o=healthLab.read();
 const view=healthLab.create(box,o);
 for(const [id,spec] of [['style',healthLab.styles],['preset',healthLab.presets]]){
  f(id).replaceChildren(...Object.entries(spec).map(([k,v])=>new Option(id==='style'?k+' '+v:v,k)));
 }
 for(const [id,[min,max]] of Object.entries(healthLab.limits))Object.assign(f(id),{min,max,step:1});
 function sync(){
  for(const e of fields){if(e.type==='checkbox')e.checked=o[e.name];else e.value=o[e.name]}
  f('sample').max=o.max;
  box.style.setProperty('--hp-size',30*o.scale/100+'px');
  $('hp-loss').disabled=$('hp-gain').disabled=!o.enabled;
  view.update(o,o.sample);
 }
 function save(){
  note.textContent=healthLab.write(o)?'この端末に保存しました。':'この端末には保存できませんでした。';text.hidden=true;
 }
 for(const e of fields)e.addEventListener('change',()=>{
  const key=e.name,value=e.type==='checkbox'?e.checked:(e.value||o[key]);
  o=healthLab.clean({...o,[key]:value});sync();save();
 });
 $('hp-loss').addEventListener('click',()=>{
  const n=Math.max(1,o.sample);view.set(n);view.change(n-1);note.textContent=`減少の見本：${n} → ${n-1}`;
 });
 $('hp-gain').addEventListener('click',()=>{
  const n=Math.min(o.max-1,o.sample);view.set(n);view.change(n+1);note.textContent=`回復の見本：${n} → ${n+1}`;
 });
 $('hp-reset').addEventListener('click',()=>{o=healthLab.clean();sync();save()});
 $('hp-full').addEventListener('click',()=>$('map-full').click());
 $('hp-copy').addEventListener('click',async()=>{
  const data=JSON.stringify({app:'じゃんけんの もり',prototype:'health-display-01',...layoutLab.export(),action:$('policy').value,comment:$('comment').value.trim()},null,2);
  try{await navigator.clipboard.writeText(data);text.hidden=true;note.textContent='地図と体力の調整値をコピーしました。'}
  catch{text.value=data;text.hidden=false;text.focus();text.select();note.textContent='選択したテキストをコピーしてください。'}
 });
 sync();
})();
