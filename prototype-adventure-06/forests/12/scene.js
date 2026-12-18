(()=>{
(() => {
'use strict';
factories["12"]=({still,motion,base})=>{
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
canopy('#253474','#f6f2ff',969,630,-.4,.84);
pendulum(80,111,234,210,'M154 126 Q173 127 192 133 Q208 142 218 136 L211 144 C262 160 236 216 290 224 Q298 234 290 243 Q283 263 247 266 Q242 278 234 283 Q225 299 215 289 L207 292 Q205 308 190 301 L176 303 Q159 303 146 290 Q121 304 103 284 Q122 266 113 220 Q109 195 123 171 L117 171 Q146 138 154 126Z',159,127,1.25,.039,.4,[704,114,159,158]);
pendulum(246,17,210,187,'M316 23 Q330 32 376 47 L355 52 C413 64 380 120 435 127 Q441 142 417 147 Q411 167 390 165 Q390 176 367 177 Q345 195 322 179 Q313 188 300 173 Q279 180 263 161 Q281 150 278 101 Q277 70 301 50 L277 73Z',317,27,1.34,.044,1.01,[461,5,75,88]);
pendulum(514,108,119,115,'M544 118 L586 131 L573 136 C610 137 593 175 620 182 Q609 190 604 187 Q608 198 583 196 Q579 213 568 204 Q560 209 551 201 Q541 212 527 203 Q537 192 532 165 L539 146 L529 154Z',547,118,1.44,.069,-.7,[728,60,52,104]);
layer(0,0,710,451,(g,t)=>{
  for(const [x,y,r,f] of [[190,251,140,.4],[349,135,133,1.01],[577,184,73,-.7]]){
    const pulse=.5+.36*sin(t*1.65+f*1.9)+.14*sin(t*3.1+f);
    haze(g,x,y,r*1.24,r*1.04,'#ffbe47',.045+.14*pulse);
    haze(g,x,y,r*.69,r*.62,'#fff794',.06+.18*pulse);
    haze(g,x+6,y+r*.09,r*.29,r*.18,'#fffcd2',.13+.32*pulse);
  }
  for(const [x,y] of [[244,123],[324,207],[429,57],[464,80],[639,133],[488,227]]){
    const p=.42+.41*sin(t*2.1+x);
    haze(g,x,y,20,20,'#ffc044',p*.7);
    oval(g,x,y,2.8,2.3,'#fffadb',p)
  }
});
function lights(x,y,w,h,specs){
  layer(x,y,w,h,(g,t)=>{
    for(const [cx,cy,rx,ry,r,phase] of specs){
      const a=t*(.57+.018*phase)+phase;
      const X=cx+rx*(.82*sin(a)+.18*cos(3.05*a));
      const Y=cy+ry*(.78*cos(1.77*a)+.22*sin(3.28*a));
      const p=(.5+.5*sin(t*1.82+phase*3))**1.3;
      const u=.08+.9*p;
      haze(g,X,Y,r*9,r*9,'#ffbd43',.41*u);
      haze(g,X,Y,r*3.9,r*3.9,'#ffce63',u);
      oval(g,X,Y,r*(.53+.47*u),r*(.55+.57*u),'#fffbc5',u)
    }
  })
}
lights(0,0,712,478,[[53,215,31,70,2.9,.9],[205,321,90,78,4.3,1.35],[441,207,77,63,3.6,2.8],[518,66,67,45,3.2,4.2],[608,247,71,65,2.9,6.7],[114,375,67,72,2.8,7.4],[252,98,71,40,1.9,3.3]]);
lights(1210,88,238,636,[[1365,241,58,82,2.8,2],[1300,419,68,70,3,4.8],[1379,583,35,101,4.6,3.9]]);
lights(990,720,458,366,[[1300,900,83,59,5.3,.3],[1120,978,63,67,3.8,2.11],[1370,857,41,69,3.9,6.61]]);

}
};
})();

})();