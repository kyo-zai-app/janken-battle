const layers=[],pi=Math.PI,S=Math.sin;
function surface(x,y,w,h,attach=true){
 const e=document.createElement('canvas');e.width=w;e.height=h;
 if(attach){e.style.cssText='transform:translateZ(0);position:absolute;pointer-events:none;left:'+x/14.48+'%;top:'+y/10.86+'%;width:'+w/14.48+'%;height:'+h/10.86+'%';main.insertBefore(e,main.firstChild)}
 return e.getContext('2d')
}
// Leave the painted scarf, branches and flowers in the original background.
function build(){
 const river=surface(310,535,410,290);
 const spots=[[221,36],[161,49],[91,68],[86,78],[130,96],[202,110],[222,126],[261,132],[209,146],[183,158],[122,175],[88,188],[125,210],[163,236],[205,242],[287,263],[338,269]];
 layers.push(t=>{river.clearRect(0,0,410,290);spots.forEach(([x,y],i)=>{
 let a=Math.max(0,S(t*pi*2*(4+i%4)/12+2.39*i))**9;
 river.fillStyle='rgba(255,255,232,'+(.9*a)+')';river.beginPath();river.ellipse(x,y,a*(5+i%6),1.35,0,0,pi*2);river.fill()
 })});
 const air=surface(0,0,1020,800);
 layers.push(t=>{air.clearRect(0,0,1020,800);for(let i=0;i<3;i++){
 let v=(t-.85-i*.54)/5.5;if(v<0||v>1)continue;
 air.save();air.globalAlpha=Math.min(1,v*9,(1-v)*5)*.91;air.translate(165+i*48+v*(685-i*85)+23*S(13*v),193+i*8+v*(447+i*54)+25*S(v*19+i));
 air.rotate(.4+1.25*S(16*v+i));air.scale(1-i*.12,.65+.34*S(23*v+i));air.fillStyle=['#d59c2b','#abb335','#deb13f'][i];air.beginPath();air.moveTo(-12,0);air.bezierCurveTo(-4,-9,5,-5,12,0);air.quadraticCurveTo(0,10,-12,0);air.fill();air.strokeStyle='#89601f';air.lineWidth=.9;air.beginPath();air.moveTo(-14,1);air.quadraticCurveTo(-8,-1,6,0);air.stroke();air.restore()
 }});
}
let start=0,last=-100,running=false,frame;
function paint(t){layers.forEach(fn=>fn(t))}
function loop(now){if(!running)return;if(now-last>=32){paint(((now-start)/1000+12)%12);last=now}frame=requestAnimationFrame(loop)}
function play(on){cancelAnimationFrame(frame);running=on;start=performance.now();last=-100;main.querySelectorAll('canvas').forEach(e=>e.getContext("2d").clearRect(0,0,e.width,e.height));still.setAttribute('aria-pressed',!on);wind.setAttribute('aria-pressed',on);if(on)loop(start)}
build();
wind.onclick=()=>play(true);still.onclick=()=>play(false);
play(true);main.dataset.ready='1';
