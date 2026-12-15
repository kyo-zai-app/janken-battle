(() => {
'use strict';
window.mountForest=({still,motion,base})=>{
  const W=1448,H=1086, tau=2*Math.PI, {min,max,sin,cos,pow,PI}=Math;
  const art=new Image();
  art.alt='';
  art.style.cssText='position:absolute;inset:0;display:block;width:100%;height:100%;max-width:none;object-fit:fill';
  still.appendChild(art);
  const layers=[],nodes=[];
  function layer(x,y,w,h,draw) {
    const c=document.createElement('canvas');c.width=w;c.height=h;
    c.style.cssText='position:absolute;left:'+(100*x/W)+'%;top:'+(100*y/H)+'%;width:'+(100*w/W)+'%;height:'+(100*h/H)+'%;pointer-events:none';
    motion.appendChild(c);nodes.push(c);
    const ctx=c.getContext('2d');ctx.translate(-x,-y);
    layers.push(t=>{ctx.clearRect(x,y,w,h);draw(ctx,t)});
  }
  let lighting=null,id=0,loaded=false,enabled=true,dead=false,origin=0,last=-1;
  function paint(t){for(const f of layers)f(t)}
  function run(now){
     if(!enabled || dead || !loaded)return;
     if(!origin) origin=now;
     if(now-last>=1000/30-.35){paint((now-origin)/1000);last=now}
     id=requestAnimationFrame(run);
  }
  function halt(){
     cancelAnimationFrame(id);id=0;
     origin=0;last=-1;
  }
  art.onload=()=>{
     if(dead)return;
     init();loaded=true;
     if(enabled)id=requestAnimationFrame(run);
  };
  art.src=new URL("paper.webp",base).href;
  return {setMotion(on){
      if(dead || enabled===!!on)return;
      enabled=!!on;halt();
      if(enabled && loaded)id=requestAnimationFrame(run);
      else nodes.forEach(c=>c.getContext('2d').clearRect(-W,-H,3*W,3*H));
    },
    destroy(){dead=true;halt();art.onload=null;art.remove();lighting?.remove();nodes.forEach(n=>n.remove());layers.length=0}
  };
  // A traced paper cutout rotates at its stem. Only the thin strip uncovered
  // by its edge uses the stationary underpainting, sampled once at mount.
  function pendulum(x,y,w,h,path,px,py,speed,amp,phase,donor){
    const matte=new Path2D(path);
    function stamp(source){
      const c=document.createElement('canvas');c.width=w;c.height=h;
      const g=c.getContext('2d');g.translate(-x,-y);g.clip(matte);
      g.drawImage(art,...source,x,y,w,h);
      return c;
    }
    const front=stamp([x,y,w,h]),back=stamp(donor);
    layer(x,y,w,h,(g,t)=>{
      g.drawImage(back,x,y);
      g.save();g.translate(px,py);
      const a=speed*t+phase;
      g.rotate(amp*(.65*sin(a)+.25*sin(1.84*a+.72)+.1*sin(.51*a-.33)));
      g.drawImage(front,x-px,y-py);g.restore();
    })
  }
  function oval(g,x,y,w,h,color,alpha=1,tilt=0) {
    g.globalAlpha=alpha;g.fillStyle=color;g.beginPath();
    g.ellipse(x,y,w,h,tilt,0,tau);g.fill();g.globalAlpha=1
  }
  function haze(g,x,y,w,h,color,a,angle=0){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(w,h);
    const fill=g.createRadialGradient(0,0,0,0,0,1);
    fill.addColorStop(0,color);fill.addColorStop(.50,color+'81');fill.addColorStop(1,color+'00');
    g.fillStyle=fill;g.globalAlpha=a;g.fillRect(-1,-1,2,2);g.restore();
  }
  // Sun and shade painted once. No displacement of the floor, trunks or stones.
  function canopy(tint,light,x,y,tilt,strength){
    const c=document.createElement('canvas');c.width=724;c.height=543;
    c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    const g=c.getContext('2d');g.scale(.5,.5);
    haze(g,5,805,645,490,tint,.17*strength,-.38);
    haze(g,1430,792,495,520,tint,.19*strength,.25);
    haze(g,650,1110,660,290,tint,.14*strength);
    let s=98;
    function rand(){s=(s*16807)%2147483647;return s/2147483647}
    for(const [cx,cy,n] of [[5,660,45],[1400,700,37],[760,1080,31],[350,835,13],[1085,815,14]]){
      for(let i=0;i<n;i++){
        const a=rand()*tau,r=rand()**.63;
        const dx=cx+cos(a)*r*390,dy=cy+sin(a)*r*168;
        haze(g,dx,dy,35+rand()*115,11+rand()*43,rand()<.29?light:tint,strength*(.04+rand()*.079),tilt+rand()*.28-.14);
      }
    }
    haze(g,x,y,570,126,light,.14*strength,tilt);
    still.appendChild(c);
    lighting=c;
  }
  function frac(x){return x-Math.floor(x)}

function init(){
canopy('#355448','#fff9ba',840,517,-.28,1);
pendulum(247,39,51,156,'M266 47 L272 46 Q277 49 273 63 Q286 46 285 65 L276 70 Q292 68 285 87 L275 81 Q289 94 283 108 L275 100 L281 118 L275 125 L282 137 L276 142 L282 151 L278 162 L281 176 L277 188 L273 176 L274 158 L269 154 L271 143 L265 145 L265 131 L271 123 L263 128 L264 113 L271 102 Q257 115 261 99 L267 90 Q253 94 261 76 L268 68 L258 68 Z',269,48,1.52,.042,.5,[286,39,37,156]);
pendulum(302,2,93,243,'M344 6 L359 6 L355 28 Q380 17 375 44 L365 45 L376 54 L373 73 L355 60 Q381 76 370 93 L363 88 Q377 102 370 112 L356 99 L355 125 Q371 124 370 149 L357 143 Q376 153 369 163 L359 162 Q375 168 368 186 L354 180 L356 192 Q369 195 354 229 L353 215 Q341 204 349 194 L349 180 L337 194 L339 173 L347 171 L344 164 L331 167 L331 149 L342 140 L329 143 Q328 129 344 125 L349 113 L339 118 L345 101 L327 113 Q323 83 345 83 L344 69 L327 83 Q320 52 343 49 L340 30 L323 40 L324 20 L341 21Z',350,8,1.38,.038,.16,[298,2,21,243]);
layer(89,80,462,295,(g,t)=>{
  // Two levels of water: streaks bend over the lip, then run straight down.
  g.save();g.lineCap='round';
  function cascade(x,y,w,h,d,n,rate){
    for(let j=1;j<=n;j++){
      const f=frac(j*.61803),u=frac(t*(rate+.12*sin(j))+j*.75488);
      const side=x+w*f+1.6*sin(j*9+u*3);
      const depth=y+f*10;
      const len=.04+.12*frac(j*.381);
      const alpha=.48*sin(PI*u)**.69;
      g.beginPath();g.lineWidth=1.6+4*frac(j*.477);
      g.strokeStyle=(j%6?'#ffffe6':'#287e8a');
      for(let m=0;m<=4;m++){
        const p=u+(m/4-.5)*len;
        const dx=side+d*(1-(1-p)**3);
        const dy=depth+h*p**1.23;
        if(m===0)g.moveTo(dx,dy);else g.lineTo(dx,dy);
      }
      g.globalAlpha=alpha;g.stroke();
    }
    g.globalAlpha=1;
  }
  cascade(115,98,73,91,21,33,1.23);
  cascade(173,208,115,85,37,49,1.37);
  for(let i=0;i<34;i++){
    const p=frac(t*(.89+.2*sin(i))+i*.618),f=frac(i*.7182);
    const x=211+f*126+(f-.5)*70*p,y=303+9*sin(i*.893)-4*p*(1-p)*(14+30*frac(i*.423));
    const r=(1.1+3*frac(i*.451))*sin(PI*p)**.45;
    oval(g,x,y,r,r*1.15,'#fffdf0',.8*sin(PI*p)**.4)
  }
  for(let j=0;j<34;j++){
    const u=frac(t*.79+j*.3187),x=201+138*frac(j*.774)+12*u*sin(j);
    oval(g,x,298+9*cos(j*3)-7*sin(PI*u),5+5*u,2+4*u,'#fffeef',.57*sin(PI*u))
  }
  for(let i=0;i<6;i++){
    const p=frac(t*.33+i/6),r=49+173*p;
    g.lineWidth=1.3+2.3*(1-p);
    g.strokeStyle='#fffdea';g.globalAlpha=.56*sin(PI*p)**.5;
    g.beginPath();g.ellipse(274,305,r,r*.24,-.02,-.10+.08*sin(i),.29+.19*sin(i+.42)+.22);g.stroke();
    g.beginPath();g.ellipse(274,305,r,r*.24,-.02,1.01+.25*sin(i),1.54+.33*sin(i));g.stroke();
  }
  g.restore();
});
layer(1042,723,406,363,(g,t)=>{
  for(const [x,y,phase] of [[1385,787,1],[1247,989,2.1],[1164,989,3.9],[1431,769,5.3]]){
     const u=max(0,cos(t*1.53+phase))**8;
     if(u>.01){
       haze(g,x,y,22,22,'#fffde2',.62*u);
       oval(g,x,y,12*u,1.75,'#ffffea',u,-.29);
       oval(g,x,y,1.8,12*u,'#ffffea',u,-.29)
     }
  }
})

}
};
})();
