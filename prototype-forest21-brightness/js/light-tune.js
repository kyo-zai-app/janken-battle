(() => {
const $=id=>document.getElementById(id), b=$('ltb'),s=$('lts'),panel=$('ltpanel'),buttons=[...document.querySelectorAll('#ltbar [data-preset]')];
const presets={A:[100,0],C:[112,8],D:[124,14]};
function apply(){const scene=$('wind-scene'); if(!scene)return;const br=+b.value,sh=+s.value;scene.style.filter=br===100&&sh===0?'none':`contrast(${100-sh}%) brightness(${br}%)`;$('ltbo').textContent=br+'%';$('ltso').textContent=sh+'%';buttons.forEach(el=>{const v=presets[el.dataset.preset];el.setAttribute('aria-pressed',String(v[0]===br&&v[1]===sh));});$('ltstatus').textContent='';$('ltvalues').hidden=true;}
function preset(key){[b.value,s.value]=presets[key];apply();}
function open(v){panel.hidden=!v;$('ltopen').setAttribute('aria-expanded',String(v));}
buttons.forEach(el=>el.addEventListener('click',()=>preset(el.dataset.preset)));b.addEventListener('input',apply);s.addEventListener('input',apply);$('ltopen').addEventListener('click',()=>open(panel.hidden));$('ltclose').addEventListener('click',()=>open(false));$('ltreset').addEventListener('click',()=>preset('A'));
$('ltcopy').addEventListener('click',async()=>{const value=`案21｜背景明るさ ${b.value}%／暗部持ち上げ ${s.value}%（contrast ${100-Number(s.value)}%）`; const t=$('ltvalues');t.value=value;t.hidden=false;try{await navigator.clipboard.writeText(value);$('ltstatus').textContent='コピーしました';}catch(e){t.focus();t.select();try{if(document.execCommand('copy')){$('ltstatus').textContent='コピーしました';return;}}catch(e){}$('ltstatus').textContent='下の調整値を選択してコピーしてください';}});
apply();})();