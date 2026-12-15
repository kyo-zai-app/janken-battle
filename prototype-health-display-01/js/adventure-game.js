// Read-only overlay alongside the combat state. Test counters never seed play.
const adventureGame=(()=>{
 const panel=document.getElementById('adventure-map'), view=mapLab.create(panel,mapLab.read());
 let wins=0;
 return {
  reset(){wins=0;view.update(mapLab.read(),0)},
  refresh(){view.update(mapLab.read(),wins)},
  sample(v){v=mapLab.clean(v??mapLab.read());wins=v.sample;view.update(v,wins)},
  win(){view.move(++wins)}
 };
})();
