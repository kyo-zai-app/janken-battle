const cover=document.getElementById("cover");
function render(q){
 const d=ctx2,w=1448,h=1086,p=q*q*(3-2*q);d.clearRect(0,0,w,h);
 if(mode==='A'){cover.style.opacity=1-p;return}
 if(mode==='B'){
 let x=w*(1.16-1.38*p),r=180*Math.sin(pi*q),slant=148;
 cover.style.clipPath='polygon(0 0,'+x/w*100+'% 0,'+(x-slant)/w*100+'% 100%,0 100%)';
 d.save();d.transform(1,0,-slant/h,1,x,0);let g=d.createLinearGradient(-r,0,70,0);
 for(let [k,c] of [[0,'#39261800'],[.27,'#37241560'],[.28,'#c4a16e'],[.42,'#ffeecc'],[.59,'#fffbea'],[.77,'#dac395'],[.78,'#432d1c66'],[1,'#34231100']])g.addColorStop(k,c);
 d.fillStyle=g;d.fillRect(-r,0,r+70,h);d.fillStyle='#fff0cc';d.beginPath();d.moveTo(-.7*r,h);d.lineTo(-1.65*r,h);d.quadraticCurveTo(-.72*r,h-r*.42,-.7*r,h-1.6*r);d.fill();d.restore();return}
 let x=p*1.8-.4,mask='linear-gradient(102deg,transparent '+(x-.13)*100+'%,black '+(x+.13)*100+'%)';cover.style.webkitMaskImage=mask;cover.style.maskImage=mask;
 for(let i=0;i<45;i++){let a=i*2.399,y=(i*137%1100)+65*S(a+q*8),s=12+i%7*5;
 d.save();d.translate(w*x+145*S(a)+(.5-y/h)*245,y);d.rotate(a+q*(3+i%4));d.scale(s,s*(.18+.7*Math.abs(S(a+q*9))));d.fillStyle=['#c5cf5a','#79973c','#dfb547','#94b746','#618636'][i%5];d.beginPath();d.moveTo(-1,0);d.quadraticCurveTo(-.3,-.96,1,0);d.quadraticCurveTo(.1,.85,-1,0);d.fill();d.lineWidth=.035;d.strokeStyle='#fff4b6ac';d.beginPath();d.moveTo(-1,0);d.lineTo(.8,0);d.stroke();d.restore()}
}
function controls(lock){stage.classList.toggle('busy',lock);buttons.forEach(b=>b.disabled=lock);again.disabled=homeBtn.disabled=state!=='battle';sound.disabled=lock}
function reset(){bf.stageExit?.();cover.style.cssText='';ctx2.clearRect(0,0,1448,1086);change(false);state='home';controls(false);play(true);playClip(0)}
homeBtn.onclick=()=>{if(!bf.statusBattle().busy)reset()};buttons.forEach(b=>b.onclick=()=>{mode=b.dataset.type;buttons.forEach(t=>t.setAttribute('aria-pressed',b===t));if(state==="battle"&&!bf.statusBattle().busy)reset()});
