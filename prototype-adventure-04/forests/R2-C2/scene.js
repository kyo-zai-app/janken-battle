(()=>{
// Forest tableau, 1448 x 1086. Layers are private to this instance.
factories["R2-C2"] = ({still,motion,base}) => {
  const W=1448,H=1086, TAU=Math.PI*2, {sin,cos,pow,min,max,abs}=Math;
  const spriteList=[["bell",1205,246,129,123,1297,257,5.6,4.7,2],["bells",1284,278,123,126,1373,290,4.8,4.7,2.35],["chime",1211,612,184,200,1335,635,5.1,5.3,0.6],["chimes",1058,800,235,234,1255,828,3.9,5.2,0.9],["oak",1205,40,240,174,1262,55,3.3,5.7,3],["shoot",247,838,178,140,301,970,5.3,4.2,0.1],["foliage",0,649,170,174,7,816,3.2,4.9,1.25]];
  const add=(parent,tag,style)=>{
    const e=document.createElement(tag);
    e.style.cssText='pointer-events:none;position:absolute;display:block;user-select:none;max-width:none;max-height:none;'+style;
    parent.appendChild(e);return e;
  };
  const plate=add(still,'div','left:0;top:0;transform-origin:0 0');
  const stage=add(motion,'div','left:0;top:0;transform-origin:0 0');
  function sprite(parent,name,x,y,w,h,a,b) {
    const e=add(parent,'img','left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;transform-origin:'+(a-x)+'px '+(b-y)+'px');
    e.alt=''; e.draggable=false;e.src=new URL(name+'.webp',base).href;
    return e;
  }
  sprite(plate,'plate',0,0,W,H,0,0);
  const moving=spriteList.map(s=>sprite(stage,...s));
  function place(){
    let w=still.clientWidth,h=still.clientHeight;
    if(!w||!h)return;
    let sx=Math.max(w/W,h/H*.97),sy=Math.max(h/H,sx*.87);
    let transform='translate('+((w-W*sx)*.5)+'px,'+((h-H*sy)*0.31)+'px) scale('+sx+','+sy+')';
    plate.style.transform=stage.style.transform=transform;
  }
  const observer=new ResizeObserver(place);observer.observe(still);place();
  function surface(x,y,w,h){
    let c=add(stage,'canvas','left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;');
    c.width=w;c.height=h;return c.getContext('2d');
  }
  // Lights gathering at the old gate, echoes among the bluebells.
  const portal=surface(0,0,608,564),bells=surface(1040,195,408,826);
  function halo(c,x,y,r,color) {
    let g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'rgba(255,201,91,0)');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function atmosphere(t,active){
    portal.clearRect(0,0,608,564);bells.clearRect(0,0,408,826);
    if(!active)return;
    halo(portal,333,266,195,'rgba(255,255,183,'+(.26+.18*sin(t*1.27))+')');
    for(let j=0;j<17;j++){
      let c=j<11?portal:bells;
      let k=j*2.399963;
      let f=(t/(8+j%5)+k)%1;
      let x=j<11?305+125*cos(k)+38*sin(9*f+k):247+79*cos(k)+32*sin(7*f+k);
      let y=j<11?451-343*f+28*sin(k):291+330*cos(k)-138*f+20*sin(11*f);
      let r=2.4+1.8*cos(k);
      c.globalAlpha=sin(Math.PI*f)*(.74+.26*sin(t*3+k));
      halo(c,x,y,6*r,'#ffdf61');
      c.fillStyle='#fffec9';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.globalAlpha=1;
    }
  }

  let running=false,dead=false,raf=0,last=0,t=0;
  function paint(t,active){
    moving.forEach((el,i)=>{
      const [name,x,y,w,h,ox,oy,deg,period,phase]=spriteList[i];
      const a=t*TAU/period-phase;
      const strength=.78+.22*sin(t*.91+phase);
      const angle=active?deg*strength*(.77*sin(a)+.23*sin(2.13*a+.4)):0;
      el.style.transform='rotate('+angle+'deg)';
    });
    atmosphere(t,active);
  }
  function frame(now){
    if(!running||dead)return;
    if(!last||now-last>=29){
      if(last)t+=min(100,now-last)*.001;
      last=now; paint(t,true);
    }
    raf=requestAnimationFrame(frame);
  }
  function setMotion(on){
    if(dead)return;
    cancelAnimationFrame(raf);running=!!on;last=0;
    paint(t,running);
    if(running)raf=requestAnimationFrame(frame);
  }
  setMotion(true);
  return {setMotion,destroy(){dead=true;running=false;cancelAnimationFrame(raf);observer.disconnect();plate.remove();stage.remove()}};
};

})();