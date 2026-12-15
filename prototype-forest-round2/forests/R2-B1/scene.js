// One painted plate, one independent transparent atlas. Scene coordinates = original pencil artwork.
window.mountForest = ({still,motion,base})=>{
  const parts=[[108,35,7,0,1,103,134,54,33],[519,31,5,106,1,89,96,467,31],[576,52,9,198,1,100,122,534,46],[698,63,8,301,1,70,85,666,56],[1286,23,5,374,1,100,131,1206,6],[1371,1,6,477,1,101,130,1310,0],[1446,587,-3,581,1,149,91,1299,551]];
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
  // Broken-edged dapple from the upper bough, with butterflies crossing just the arch.
function scenery(t){
  for(let j=0;j<3;j++){
    let x=[1454,25,1430][j],y=[387,732,851][j];
    ctx.save();ctx.translate(x,y);if(j===1)ctx.scale(-1,1);
    ctx.beginPath();
    for(let i=0;i<41;i++){
      let k=1-Math.pow(i/41,.8), a=i*2.4, rad=1.6+1.3*sin(i*5.015);
      let dx=-k*355+cos(a)*rad*41+sin(t*2+i*.041)*17,dy=k*104+sin(a)*rad*33+sin(t*1.74+a)*6;
      let s=1.24-.57*k;ctx.save();ctx.translate(dx,dy);ctx.scale(s,s*.66);ctx.rotate(-.56+.5*sin(t*1.9+i));ctx.moveTo(-60,0);for(let [px,py] of [[-42,-5],[-48,-7],[-29,-12],[-33,-15],[-10,-18],[-18,-21],[0,-19],[16,-17],[32,-10],[36,-3],[31,10],[21,13],[23,15],[6,18],[-10,16],[-6,18],[-31,13],[-26,10],[-44,7],[-41,5],[-60,0]])ctx.lineTo(px,py);ctx.closePath();ctx.restore()
    }
    ctx.fillStyle='rgba(63,89,63,'+(.092+.026*sin(t*1.38+j))+')';ctx.fill();ctx.restore();
  }
}
function visitors(t){
  // Pair of sulphur butterflies meet at the sunlit tunnel and scatter.
  for(let i=0;i<2;i++){
    let a=t*(i?.91:1)+3.25*i,b=a*1.23;
    let x=286+72*cos(b)+22*sin(2.28*a),y=243+48*sin(a)+12*cos(a*2.77)+3*cos(a*11);
    ctx.save();ctx.translate(x,y);ctx.rotate(.47*cos(b));let k=i?.57:.88;
    ctx.scale(k,k);
    for(let j of [-1,1]){
      ctx.save();ctx.scale(j*(.18+.82*Math.abs(sin(a*12))),1);
      shape('M0 1 Q3 -10 16 -12 Q20 -3 13 1 C19 12 6 13 0 4Z',i?'#fff6d6':'#ffde72','#965631',1.4);
      shape('M3 0 Q7 -6 14 -8L10 -2Z M4 4L11 3 9 8Z','#fff5b6');
      oval(13,-5,1.6,1.6,'#ca7531');
      ctx.restore()
    }
    oval(0,0,1.5,5,'#7c4828');ctx.restore();
  }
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
