function backHome(){
 bf.stageExit();ending.hidden=true;freeEndings();moriBar.hidden=true;frameB.inert=true;reset();main.inert=false;frameB.style.visibility='hidden'
}
frameB.inert=true;frameB.style.visibility='hidden';
document.addEventListener('click',()=>{if(muted)toggle(true);else ac.resume()},{capture:true});
function showBattle(){window.battleBusy(bf.statusBattle().busy);if(!bf.sceneCheck)warmEndings(goal,options.life);state='battle';controls(false);frameB.inert=!!bf.sceneCheck;moriBar.hidden=!!bf.sceneCheck}
async function begin(n,retry=false){
 if(!bf.loaded||(!retry&&state!=='home')||(retry&&state!=='end'))return;
 goal=n;state='busy';main.inert=true;controls(true);bf.fxSilent=false;bf.unlock();ac.resume();stop(.52);
 await bf.beginAdventure({...readUI(),goal});
 frameB.style.visibility='visible';
 if(retry){
  bf.arrive();playClip(1);ending.style.opacity=0;await delay(450);ending.hidden=true;bf.reveal();
  while(bf.statusBattle().busy)await delay(20);showBattle();return
 }
 playClip(2);breeze();let began=performance.now(),phase=0;
 function step(now){let ms=now-began;if(ms>=100&&phase===0)phase=1;
 if(phase===1){render(Math.min(1,(ms-100)/800));if(ms>=900){cover.style.visibility='hidden';ctx2.clearRect(0,0,1448,1086);cancelAnimationFrame(frame);running=false;bf.arrive();playClip(1);phase=2}}
 if(ms>=1350&&phase===2){bf.reveal();phase=3}
 if(ms>=1570&&phase===3&&!bf.statusBattle().busy){showBattle();return}
 requestAnimationFrame(step)}requestAnimationFrame(step)
}
function delay(ms){return new Promise(ok=>setTimeout(ok,ms))}
const pictures=[...ending.querySelectorAll('img')];
window.finish=async clear=>{
 if(state!=='battle')return;state='ending';moriBar.hidden=true;frameB.inert=true;
 const index=clear?(Math.random()<.5?0:1):2;
 ending.dataset.scene=index;
 pictures.forEach((p,i)=>p.hidden=i!==index);
 endChoices.hidden=true;ending.hidden=false;ending.style.transition='none';ending.style.opacity=0;
 stop(.8);await Promise.all([delay(400),preparePicture(index)]);
 if(!pictures[index].naturalWidth){
  pictures[index].src=pictures[index].dataset.src;
  await pictures[index].decode().catch(()=>{});
 }
 if(clear){await treasure();}
 ending.style.transition='opacity 1.5s';ending.style.opacity=1;
 await delay(1500);bf.stageExit();await delay(clear?1000:700);playClip(clear?3:4);
 await delay(clear?1700:1000);ending.style.transition='opacity .42s';endChoices.hidden=false;state='end'
};
endHome.onclick=()=>{if(state==="end")backHome()};retryGame.onclick=()=>begin(goal,true);
left.onclick=()=>sub?begin(10):change(true);right.onclick=()=>begin(sub?20:0);
stage.classList.add('starting');
left.disabled=right.disabled=true;const check=setInterval(()=>{if(bf.loaded&&buf){clearInterval(check);stage.classList.remove('starting');performance.mark('play-ready');left.disabled=right.disabled=false}},80);
window.battleBusy=busy=>{
 pauseGame.disabled=leaveGame.disabled=busy
}
