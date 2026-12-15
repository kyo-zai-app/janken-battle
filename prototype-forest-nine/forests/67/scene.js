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
canopy('#6f3944','#fffada',598,491,.39,1.18);
pendulum(762,24,122,118,'M776 33 C795 41 843 62 864 53 Q875 52 867 66 Q872 73 865 79 Q869 87 863 89 Q851 113 842 101 L833 90 L836 107 Q831 120 821 115 Q816 122 810 118 Q803 122 800 118 Q784 121 788 105 C804 80 808 49 776 34Z',777,33,1.7,.064,.8,[886,84,64,97]);
pendulum(545,9,109,89,'M596 14 Q591 37 629 39 Q645 31 646 47 Q638 50 638 61 Q638 69 628 75 Q617 82 610 72 L607 65 Q608 90 589 81 Q582 85 575 79 Q567 84 559 75 Q566 64 565 55 L553 38 Q581 58 596 14Z',596,14,1.66,.07,1.27,[591,117,80,34]);
layer(154,102,451,321,(g,t)=>{
  const p=.5+.5*sin(1.26*t);
  haze(g,350,211,97,83,'#fffbd9',.21+.21*p);
  haze(g,401,295,194,47,'#ffeb9a',.16+.1*p,.78);
  for(let i=0;i<14;i++){
    const q=frac(t*(.086+.015*sin(i))+i*.638);
    const x=336+98*sin(i*1.413)+q*32+sin(q*PI*3+i)*16;
    const y=340-173*q+27*cos(i);
    const a=(.45+.45*sin(t*1.98+i))*sin(q*PI);
    haze(g,x,y,9,8,'#fff6ae',a*.73);
    oval(g,x,y,1+1.3*frac(i*.617),1.93,'#ffffcc',a);
  }
});
const fan=new Path2D('M0 8 C-4 3 -18 4 -17 -3 Q-19 -7 -14 -8 Q-13 -14 -9 -12 Q-7 -16 -1 -12 L0 -5 L2 -13 Q6 -16 11 -12 Q17 -12 16 -8 Q21 -4 17 -1 C15 3 6 2 0 8 Z');
function swirl(g,x,y,scale,rot,tip,alpha,red){
  g.save();g.translate(x,y);g.rotate(rot);g.scale(scale,scale*tip);
  g.strokeStyle=red?'#ab5823':'#ae701c';g.lineCap='round';g.globalAlpha=alpha;
  g.lineWidth=1.33;g.beginPath();g.moveTo(0,7);g.quadraticCurveTo(1,13,-3,18);g.stroke();
  const f=g.createLinearGradient(-8,-12,4,8);
  f.addColorStop(0,red?'#fff497':'#fff89a');f.addColorStop(.37,red?'#f9a241':'#ffda4f');
  f.addColorStop(1,red?'#d36229':'#efa823');
  g.fillStyle=f;g.fill(fan);g.lineWidth=1.05;g.stroke(fan);
  g.lineWidth=.88;g.globalAlpha=alpha*.45;g.strokeStyle='#fff6ab';
  for(let i=-3;i<=3;i++){
    if(!i)continue;
    g.beginPath();g.moveTo(0,6);g.lineTo(i*4.86,-12+i*i*.94);g.stroke();
  }
  g.restore();
}
function fall(x,y,w,h,tracks){
  layer(x,y,w,h,(g,t)=>{
    for(const [x0,x1,y1,size,period,start,wave,red] of tracks){
      const p=frac(t/period+start);
      if(p>=.78)continue;
      const q=min(1,p/.65),a=PI*4.24*q+wave;
      const k=max(0,1-q**6),dx=sin(a)*size*68*k;
      const cx=x0+(x1-x0)*q+dx;
      const cy=-25+(y1+25)*q+sin(a*2+.1)*11*k;
      const opacity=min(1,(.78-p)/.11,q*14);
      if(q>.73)haze(g,cx+10,y1+6,size*27,size*8,'#885127',opacity*(q-.73)*.8);
      swirl(g,cx,cy,size,1.14*sin(a+.32)*k+.72+red*.67,.38+.61*k*(.5+.5*sin(2.6*a)),opacity,red);
    }
  });
}
fall(0,0,664,597,[[58,227,518,1.25,9.7,.07,.31,0],[516,393,321,.73,8,.46,2.33,1],[69,126,350,.87,8.4,.78,.51,1]]);
fall(1203,0,245,710,[[1341,1322,635,1.1,9.8,.40,1.33,1],[1417,1376,407,.7,9.7,.92,3.9,0]]);

}
};
})();
