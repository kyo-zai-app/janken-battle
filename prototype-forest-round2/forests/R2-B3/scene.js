// One painted plate, one independent transparent atlas. Scene coordinates = original pencil artwork.
window.mountForest = ({still,motion,base})=>{
  const parts=[[204,102,7,0,1,93,91,173,74],[936,57,7,96,1,127,93,862,45],[1229,136,7,226,1,125,103,1154,127],[1369,680,-5,354,1,116,64,1282,653],[1290,836,3,473,1,166,80,1171,796]];
  const W=1448,H=1086, {sin,cos,PI}=Math;
  const node=(tag,parent)=>{const el=document.createElement(tag);el.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;user-select:none';el.setAttribute('aria-hidden','true');parent.appendChild(el);return el};
  const plate=node('img',still), layer=node('canvas',motion), atlas=new Image();
  plate.alt='';plate.draggable=false;plate.src=new URL('meadow.webp',base);
  layer.width=W;layer.height=H;
  const ctx=layer.getContext('2d');
  const shape=(d,fill,stroke,width=1)=>{let path=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(path)}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(path)}};
  function oval(x,y,w,h,color,angle=0) {
    ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,2*PI);ctx.fillStyle=color;ctx.fill();
  }
  function sprite(index,x,y,angle,sx=1,sy=1,center=false){
    const [a,b,,u,v,w,h,l,t]=parts[index];
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(sx,sy);
    ctx.drawImage(atlas,u,v,w,h,center?-w/2:l-a,center?-h/2:t-b,w,h);ctx.restore();
  }
  function scenery(t){
  // Distant birds fly over the pass, spaced and phased individually, behind the frame.
  let u=(t+3.7)%19,lead=272+67*u;
  for(let j=0;j<7;j++){
    const x=lead-37*(j%4)-13*(j>3?1:0),y=151-5.5*u+(j<4?-11*j:11*(j-3))+5*sin(t*.91-j*.39);
    if(x<410||x>950)continue;
    ctx.globalAlpha=.8*Math.min(1,(x-410)/61,(950-x)/73);
    let k=sin(4.9*t-j*1.91),r=j%2?.76:.94;
    ctx.save();ctx.translate(x,y);ctx.scale(r,r);
    shape('M-15 '+(-4-9*k)+' Q-8 '+(-4-6*k)+' 0 -1Q6 '+(-9-6*k)+' 13 '+(-8-8*k)+' Q4 '+(-3-2*k)+' 0 3 Q-8 '+(-2-5*k)+' -15 '+(-4-9*k)+'Z','#48465b');
    oval(1,.5,4,1.5,'#48465b');ctx.restore();
  }ctx.globalAlpha=1
}
function visitors(t){
  // Separate maple leaves spiral down opposite edges; shadows settle before the leaf does.
  for(let j=0;j<5;j++){
    const k=(t/(6.3+.61*j)+[.07,.4,.73,.19,.59][j])%1,u=Math.min(1,k*1.28),a=u*PI*4+j;
    let x=[1281,107,1157,271,1237][j]+(j%2?1:-1)*(93*u+67*sin(a)+37*cos(a*1.91));
    let floor=[658,286,757,387,531][j],y=-73+(floor+73)*u+23*sin(a*1.56)*sin(u*PI);
    let scale=[.46,.32,.57,.23,.31][j];
    ctx.globalAlpha=Math.min(1,(1-k)*10);
    if(u>.34)oval(x+24*(1-u),floor+6,scale*59,scale*11,'rgba(112,66,44,'+(.05+.23*u*u)+')',-.08);
    let flat=Math.min(1,(1-u)*12);
    sprite(j%2?0:1,x,y,(-.26+flat*(.84*sin(a+.6)+.51*cos(a*1.7))),scale,scale*(.47+flat*(.16+.84*Math.abs(cos(a*1.62))-.47)),true);
  }ctx.globalAlpha=1
}

  function paint(t){
    ctx.clearRect(0,0,W,H);ctx.lineJoin='round';ctx.lineCap='round';
    scenery(t);
    parts.forEach(([x,y,strength],i)=>{
      const clock=t-x*.0017;
      const turn=(sin(clock*2.2)+.46*sin(clock*3.2+i*.79)+.21*cos(clock*4.3-i))*(.54+.19*sin(clock*1.36));
      sprite(i,x,y,turn*strength*PI/180)
    });
    visitors(t);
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
    destroy(){live=on=false;cancelAnimationFrame(id);atlas.onload=null;plate.remove();layer.remove()}
  }
}
