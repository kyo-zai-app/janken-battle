const sels=settings.querySelectorAll('select'),key='mori.adventure.settings.v1',defaults={hand:0,life:0,heal:1,max:3,speed:100,skip:'tap',bgm:15,se:70};
let goal=0;
function readUI(){return {...options,max:heartsNum,speed:[80,100,130][sels[0].selectedIndex],skip:['tap','always','never'][sels[1].selectedIndex],bgm:+vol[0].value,se:+vol[1].value}}
function save(){
 let c=readUI();try{localStorage.setItem(key,JSON.stringify(c))}catch{document.getElementById('storageWarn').hidden=false}
 if(state==='battle')bf.prefsFromHome(c);
 if(track)track.g.gain.setTargetAtTime(c.bgm/100,ac.currentTime,.03)
}
function apply(c){
 for(let k in options)options[k]=c[k]===1?1:0;
 heartsNum=Number.isInteger(c.max)&&c.max>=1&&c.max<=10?c.max:3;
 sels[0].selectedIndex=({80:0,100:1,130:2})[c.speed]??1;sels[1].selectedIndex=Math.max(0,['tap','always','never'].indexOf(c.skip));
 vol.forEach((v,i)=>{v.value=i?c.se:c.bgm;v.nextElementSibling.value=v.value+'%'});draw()
}
let saved;try{saved=JSON.parse(localStorage.getItem(key))}catch{}
apply({...defaults,...saved});rules.addEventListener('click',save);settings.addEventListener('input',save);settings.addEventListener('change',save);
restore.onclick=()=>{if(state==='home'&&confirm('ルールと せっていを もとに もどす？')){apply(defaults);save()}};
gear.onclick=()=>{restore.hidden=false;settings.showModal()};
pauseGame.onclick=()=>{if(state==='battle'&&!bf.statusBattle().busy){restore.hidden=true;settings.showModal()}};
leaveGame.onclick=()=>{if(state==='battle'&&!bf.statusBattle().busy)askHome.showModal()};
goHome.onclick=()=>{askHome.close();backHome()};
