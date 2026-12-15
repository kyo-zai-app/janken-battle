// Forest tableau, 1448 x 1086. Layers are private to this instance.
window.mountForest = ({still,motion,base}) => {
  const W=1448,H=1086, TAU=Math.PI*2, {sin,cos,pow,min,max,abs}=Math;
  const spriteList=[["twig",12,0,528,160,73,145,1.35,5.5,0],["sprig",72,91,161,156,78,201,2.8,5,0.45],["fern",55,633,188,206,73,815,4.1,4.8,2],["scroll",0,584,161,235,71,819,2.2,4.8,1.55],["arum",1100,507,348,257,1423,594,1.7,6.5,3],["leaf",1308,7,140,243,1449,95,2.2,5.2,0.5],["gold",261,826,110,107,292,923,6,4.9,1.6]];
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
    let transform='translate('+((w-W*sx)*.5)+'px,'+((h-H*sy)*0.11)+'px) scale('+sx+','+sy+')';
    plate.style.transform=stage.style.transform=transform;
  }
  const observer=new ResizeObserver(place);observer.observe(still);place();
  function surface(x,y,w,h){
    let c=add(stage,'canvas','left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;');
    c.width=w;c.height=h;return c.getContext('2d');
  }
  // Glitter paths follow the two reaches of the stream; petals settle and drift downstream.
  const ctx=surface(0,0,736,455);
  const gleams=[[370,307,84,17],[310,337,123,18],[317,348,136,15],[253,372,109,21],[216,324,65,11],[191,356,48,10],[284,367,80,22],[600,213,-55,16],[632,237,-29,12]];
  function atmosphere(t,active) {
    const c=ctx;c.clearRect(0,0,736,455);
    if(!active)return;
    c.lineCap='round';
    gleams.forEach(([x,y,d,dy],j)=>{
      let p=(t/(1.8+.35*(j%4))+j*.267)%1,alpha=sin(p*Math.PI);
      x-=d*p;y+=dy*p+2*sin(p*TAU);
      c.globalAlpha=.92*alpha;
      c.strokeStyle='#fbfce0';c.lineWidth=j<7?3:1.8;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-7,y-1,x-22*alpha,y+2);c.stroke();
      c.beginPath();c.moveTo(x+5,y-2);c.lineTo(x+8,y-2);c.stroke();
    });
    for(let j=0;j<3;j++){
      let q=(t/(9+j*.4)+[.25,.67,.93][j])%1;
      let f=min(1,q/.73),g=max(0,(q-.73)/.27);
      let x=159+j*36+(106-j*14)*f+sin(f*10+2*j)*42-g*108;
      let y=38+f*296+15*sin(8*f+j)+g*23;
      c.save();c.translate(x,y);c.globalAlpha=min(1,q*10,(1-q)*7);
      if(g>0){
        c.lineWidth=2;c.strokeStyle='#f9ffe3';c.beginPath();c.ellipse(0,0,27*g+5,8*g+3,0,0,TAU);c.stroke();
      }
      c.scale(1,g ? .55 : .64+.27*sin(f*23));
      c.rotate(g?.2:1.8*sin(f*13+j));
      c.fillStyle='#ffebd3';c.strokeStyle='#a9714d';c.lineWidth=1.6;
      c.beginPath();c.moveTo(-12,0);c.bezierCurveTo(-10,-8,9,-13,10,-2);c.quadraticCurveTo(7,-1,11,2);c.bezierCurveTo(8,11,-6,9,-12,0);c.fill();c.stroke();c.restore();
    }
    c.globalAlpha=1;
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
