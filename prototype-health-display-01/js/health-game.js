// A prototype session. Existing modes, draw history, and battle clocks are unmodified.
const healthGame=(()=>{
 const box=document.getElementById('health-display'), end=document.getElementById('health-end');
 const view=healthLab.create(box,healthLab.read());
 let o=healthLab.read(), maximum=o.max, hp=maximum, depleted=false, preview=false;
 function render(){view.update({...o,max:maximum},hp)}
 function start(v,forPreview=false){
  o=healthLab.clean(v??healthLab.read());maximum=o.max;preview=forPreview;hp=preview?o.sample:maximum;
  depleted=false;end.hidden=true;render();
 }
 function apply(outcome){
  if(!o.enabled||depleted)return;
  if(outcome==='loss'&&hp>0){view.change(--hp);if(hp===0)depleted=true}
  if(outcome==='win'&&o.recover&&hp>0&&hp<maximum)view.change(++hp);
 }
 function refresh(){o=healthLab.read();render()}
 return {start,apply,refresh,settle(){end.hidden=!depleted},locked:()=>depleted&&!preview};
})();
