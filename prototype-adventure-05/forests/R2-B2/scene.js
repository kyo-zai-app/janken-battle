(()=>{
// One painted plate, one independent transparent atlas. Scene coordinates = original pencil artwork.
factories["R2-B2"] = ({still,motion,base})=>{
  const parts=[[915,42,6,0,1,64,160,864,50],[1039,70,5,67,1,66,153,988,77],[1077,161,5,136,1,53,171,1042,165],[1188,129,6,192,1,50,154,1155,127],[1278,90,8,245,1,55,134,1251,91],[1364,742,-4,303,1,164,152,1284,640]];
  const W=1448,H=1086, {sin,cos,PI}=Math;
  const node=(tag,parent)=>{const el=document.createElement(tag);el.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;user-select:none';el.setAttribute('aria-hidden','true');parent.appendChild(el);return el};
  const plate=node('img',still), atlas=new Image();
  plate.alt='';plate.draggable=false;plate.src=new URL('meadow.webp',base);
  // Same native pixel grid and clock. Only the pool, canopy and right bank move.
  function area(x,y,w,h){
    const c=node('canvas',motion); c.width=w;c.height=h;
    Object.assign(c.style,{inset:'auto',left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'});
    const g=c.getContext('2d');g.translate(-x,-y);g.lineJoin='round';g.lineCap='round';
    return {c,begin(){g.clearRect(x,y,w,h);return g}};
  }
  const pool=area(0,125,570,280),canopy=area(810,0,550,375),bank=area(1240,600,208,240);
  let ctx;
  const outlines=new Map();
  const shape=(d,fill,stroke,width=1)=>{if(!outlines.has(d))outlines.set(d,new Path2D(d));const path=outlines.get(d);if(fill){ctx.fillStyle=fill;ctx.fill(path)}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(path)}};
  function oval(x,y,w,h,color,angle=0) {
    ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,2*PI);ctx.fillStyle=color;ctx.fill();
  }
  function sprite(index,x,y,angle,sx=1,sy=1,center=false){
    const [a,b,,u,v,w,h,l,t]=parts[index];
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(sx,sy);
    ctx.drawImage(atlas,u,v,w,h,center?-w/2:l-a,center?-h/2:t-b,w,h);ctx.restore();
  }
  function scenery(t){
  // Discrete droplets, catches in the pool, rings at the foot of the cascade.
  for(let i=0;i<18;i++){
    const k=(t*(1.4+.27*sin(i))+i*.487)%1;
    let x=99+74*(.5+.5*sin(i*1.64))+11*k,y=151+58*k*k;
    ctx.globalAlpha=.64*sin(k*PI);
    oval(x,y,1.35,3+k*9,'#fff8d9',-.16)
  }
  for(let i=0;i<23;i++){
    let k=(t*(.87+.29*cos(i))+i*.413)%1;
    let x=145+55*sin(i*2.32)+13*k*cos(i*2.2),y=217+5*sin(i)-Math.abs(18*cos(i))*sin(k*PI);
    ctx.globalAlpha=.72*sin(k*PI);
    oval(x,y,3.7,3,'#fffdef')
  }
  for(let i=0;i<32;i++){
    const k=(t*.53+i*.618)%1,x=266+250*sin(i*5.724)+k*12,y=232+53*(1+cos(i*3.2))-.14*x+25;
    if(y<222||y>338-.133*x)continue;
    ctx.globalAlpha=.64*sin(k*PI);oval(x,y,5+18*sin(PI*k),1.75,'#fff6c9',-.026);
  }
  for(let i=0;i<7;i++){
    const k=(t*.46+i*.38)%1,x=[124,136,91,161,263,452,77][i],y=[226,226,248,232,295,256,364][i];
    ctx.beginPath();ctx.ellipse(x,y,18+70*k,3.7+8*k,-.025,.16,PI*1.86);
    ctx.lineWidth=1.9;ctx.strokeStyle='#fcffec';ctx.globalAlpha=.60*sin(PI*k);
    ctx.stroke();
  }ctx.globalAlpha=1;
}
function visitors(t){
  // A hovering kingfisher-blue damselfly reflected in the still pool.
  let q=Math.tanh(2.9*sin(.68*t-.7)),x=336+110*q+13*cos(t*2.3), y=224+28*q+11*sin(2.55*t)+1.4*cos(11*t);
  oval(x,292-12*q,27,3,'rgba(27,76,65,.22)');
  ctx.save();ctx.translate(x,y);ctx.scale(.9,.9);ctx.rotate(.15*sin(t*3));
  for(let k of [-1,1]){
    ctx.save();ctx.scale(k,.59+.26*cos(t*21));
    shape('M0 0 Q27 -31 36 -22 Q38 -13 0 2Z M0 1Q31 -5 32 6Q27 13 0 3Z','#f4ffefda','#567771',1.15);
    shape('M3 -2L29 -19 M3 1L25 4',null,'#ffffff',1);
    ctx.restore();
  }
  shape('M0 -6Q3 -3 5 3L14 26 9 24 -2 6Q-4 0 0 -6Z','#53a8b7','#354457',1.8);
  oval(-2,-5,5,4,'#28425d');oval(-4,-6,1.5,1.5,'#bae6e8');
  ctx.restore();
}

  function paint(t){
    ctx=pool.begin();
    scenery(t);visitors(t);
    ctx=canopy.begin();
    parts.forEach(([x,y,strength],i)=>{
      if(i===5)ctx=bank.begin();
      const clock=t-x*.0017;
      const turn=(sin(clock*2.2)+.46*sin(clock*3.2+i*.79)+.21*cos(clock*4.3-i))*(.54+.19*sin(clock*1.36));
      sprite(i,x,y,turn*strength*PI/180)
    });
  }
  let live=true,ready=false,on=true,id=0,elapsed=0,prev=0;
  function tick(now){
    if(!on||!live||!ready)return;
    if(!prev||now-prev>=31){
      if(prev)elapsed+=Math.min(75,now-prev)*.001;
      prev=now;paint(elapsed)
    }
    id=requestAnimationFrame(tick)
  }
  atlas.onload=()=>{if(!live)return;ready=true;paint(0);if(on)id=requestAnimationFrame(tick)};
  atlas.src=new URL('canopy.webp',base);
  return {
    setMotion(value){
      on=!!value;cancelAnimationFrame(id);prev=0;
      if(!live||!ready)return;
      if(on)id=requestAnimationFrame(tick);else{elapsed=0;paint(0)}
    },
    destroy(){live=on=false;cancelAnimationFrame(id);atlas.onload=null;plate.remove();for(const a of [pool,canopy,bank])a.c.remove()}
  }
}

})();