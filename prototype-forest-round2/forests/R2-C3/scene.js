// Forest tableau, 1448 x 1086. Layers are private to this instance.
window.mountForest = ({still,motion,base}) => {
  const W=1448,H=1086, TAU=Math.PI*2, {sin,cos,pow,min,max,abs}=Math;
  const spriteList=[["fruit",336,57,356,286,505,76,2.3,5.1,0],["cherry",854,37,116,133,902,48,6.3,4.8,1.1],["top",549,0,210,193,579,4,2.9,5.7,2.45],["spear",10,781,390,213,98,992,1.6,6.1,1.35],["red",0,668,223,239,1,893,3.4,4.2,1],["rust",0,530,174,185,0,698,4.2,4.7,0.4],["oak",1148,441,300,237,1444,510,1.55,5.2,2.7]];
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
    let transform='translate('+((w-W*sx)*.5)+'px,'+((h-H*sy)*0.19)+'px) scale('+sx+','+sy+')';
    plate.style.transform=stage.style.transform=transform;
  }
  const observer=new ResizeObserver(place);observer.observe(still);place();
  function surface(x,y,w,h){
    let c=add(stage,'canvas','left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;');
    c.width=w;c.height=h;return c.getContext('2d');
  }
  // A rolling gust: a dry leaf dips to the verge, the next one lifts.
  const c=surface(0,0,1448,850);
  const arena=motion.closest('#arena');let strength=1;
  function atmosphere(t,active){
    c.clearRect(0,0,1448,850);if(!active)return;
    strength+=((arena?.dataset.busy==='true' ? .10 : 1)-strength)*.23;
    c.globalAlpha=strength;
    for(let i=0;i<4;i++){
      let q=(t/(12+1.23*i)+[.03,.38,.58,.79][i])%1;
      let x=1505-1620*q+54*sin(15*q+i);
      let y=[666,505,181,378][i]+[54,44,74,63][i]*sin(14*q+i)+58*cos(5*q+1.3*i);
      let scale=[1.22,.84,.64,.84][i];
      c.save();c.translate(x,y);
      if(i!==2){
        c.save();c.translate(-9,91-49*sin(14*q+i));c.scale(scale,.24*scale);
        let g=c.createRadialGradient(0,0,0,0,0,38);
        g.addColorStop(0,'rgba(108,59,12,.24)');g.addColorStop(1,'rgba(108,59,12,0)');c.fillStyle=g;c.fillRect(-38,-38,76,76);c.restore();
      }
      c.rotate(.61*cos(q*24+i)+q*3+i);c.scale(scale,(.13+.87*cos(q*29+i))*scale);
      c.strokeStyle='#a95a29';c.lineWidth=1.75;c.lineJoin='round';c.lineCap='round';
      c.fillStyle=['#db712d','#fbb927','#dd952d','#ea9230'][i];
      c.beginPath();c.moveTo(-23,1);c.quadraticCurveTo(-15,-14,-4,-6);c.quadraticCurveTo(-7,-21,10,-11);c.lineTo(6,-5);c.quadraticCurveTo(19,-11,24,-2);c.quadraticCurveTo(21,8,7,5);c.quadraticCurveTo(12,19,-4,12);c.lineTo(-5,7);c.quadraticCurveTo(-20,14,-23,1);c.fill();c.stroke();
      c.beginPath();c.moveTo(-32,4);c.quadraticCurveTo(-11,-2,19,0);c.moveTo(-5,0);c.lineTo(4,-8);c.moveTo(-7,0);c.lineTo(1,7);c.stroke();c.restore();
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
