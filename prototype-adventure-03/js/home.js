if(location.protocol==='file:'){document.getElementById('local').hidden=false;document.getElementById('stage').hidden=true;throw Error('Use localhost')}
const main=document.querySelector('main');main.className='t1 a';let sub=false;
function change(v){sub=v;main.classList.toggle('sub',v);rule.hidden=v;back.hidden=ask.hidden=!v;left.textContent=v?'10かい':'ダンジョン';right.textContent=v?'20かい':'むげん'}
rule.onclick=()=>rules.showModal();
document.querySelectorAll('input[type=range]').forEach(r=>r.oninput=()=>r.nextElementSibling.value=r.value+'%');
function result(name){choice.textContent=name;done.showModal()}
left.onclick=()=>sub?result('ダンジョン　10かい'):change(true);right.onclick=()=>result(sub?'ダンジョン　20かい':'むげん');back.onclick=()=>change(false);
pauseGame.append(gear.querySelector("svg").cloneNode(true));
gear.onclick=()=>settings.showModal();
const options={hand:0,life:0,heal:1};let heartsNum=3;
function draw(){
 for(const key in options)document.querySelectorAll('#'+key+' button').forEach((el,i)=>{el.setAttribute('aria-pressed',i===options[key]);el.onclick=()=>{options[key]=i;draw()}});
 document.querySelector('#rules small').textContent=options.life?'ハートが 0に なると おわり':'まけても つづけられる';document.querySelector('#extra small').textContent=options.heal?'ハートが 1つ もどる':'ハートは ふえない';extra.hidden=!options.life;count.value=heartsNum;minus.disabled=heartsNum===1;plus.disabled=heartsNum===10;
 hearts.innerHTML='<span>♥</span>'.repeat(heartsNum);
 rules.dataset.preview=JSON.stringify({showOpponent:!options.hand,enabled:!!options.life,max:heartsNum,recover:!!options.heal})
}
minus.onclick=()=>{heartsNum=Math.max(1,heartsNum-1);draw()};plus.onclick=()=>{heartsNum=Math.min(10,heartsNum+1);draw()};draw()
