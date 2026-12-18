(()=>{
factories["R2-A2"]=({still,motion,base})=>{
  const N=2,{cos,sin,PI}=Math;
  const parts=[],steps=[];
  function add(layer,name,x,y,w,h,rest='',tag='div'){
    const el=document.createElement(tag);
    const src=name?'background:url("'+new URL(name+'.webp',base).href+'") no-repeat center/100% 100%;':'';
    el.style.cssText='position:absolute;pointer-events:none;left:'+x/10+'%;top:'+y/7.5+'%;width:'+w/10+'%;height:'+h/7.5+'%;'+src+rest;
    layer.appendChild(el);
    if(layer===still||layer===motion)parts.push(el);
    return el;
  }
  const shades=[null,
   'radial-gradient(ellipse at 61% 44%,#ffed9610 33%,#3c64273a 71%,#102f2c65 100%),linear-gradient(118deg,transparent 20%,#f7ed8611 40%,#49754230 54%,transparent 60%)',
   'linear-gradient(120deg,#0d5a7230 0%,#60aaaf1a 22%,#fffcca16 41%,#6a859a32 62%,#9abfce0d 78%,#1e567c52),linear-gradient(0deg,#20496738,transparent 68%)',
   'radial-gradient(ellipse 66% 67% at 53% 49%,#ffdc760c 10%,#964a722d 46%,#251c6272 94%),linear-gradient(116deg,#30276922 9%,transparent 29%,#401f693a 44%,transparent 55%,#23265340 80%)'];
  const w=N===3?1020:1060,h=N===3?975:930;
  add(still,'forest',0,0,w,h,'filter:saturate('+(N===3?.83:.86)+')');
  add(still,'bank',0,0,1000,750);
  add(still,'',0,0,1000,750,'background:'+shades[N]);
  function sprig(x,y,s,a,swing,k){
    const el=add(motion,'sprig',x-88*s,y-177*s,176*s,185*s,'transform-origin:50% 95.676%;opacity:.9;filter:saturate(.88) brightness('+(N===3?.74:.95)+');');
    steps.push(t=>{
      const wind=sin(t*1.72+k)+.4*sin(t*3.6+k*.7)+.27*sin(t*2.1+k*.4);
      el.style.transform='rotate('+(a+swing*wind)+'deg)';
    });
  }
  if(N===2){
    [[7,684,.91,13,5,.1],[75,723,.68,21,5,.3],[1001,613,1.22,-13,4,2.7],[944,675,.86,-12,6,2.5],[74,308,.64,-11,6,.28],[302,246,.43,15,5,.77],[19,627,1,-8,4,.2]].forEach(v=>sprig(...v));
    // The two shelves of the cascade and the pool are each anchored to the illustration.
    const c=add(motion,'',0,0,315*w/980,253*h/735,'','canvas'); c.width=630;c.height=506;
    const g=c.getContext('2d');g.scale(2,2);g.lineCap='round';
    function thread(x,y,u,v,thick,alpha,col='#fff9db'){
      g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=thick;g.globalAlpha=alpha;g.strokeStyle=col;g.stroke();
    }
    steps.push(t=>{
      g.clearRect(0,0,315,253);
      for(const [x,y,s,H]of [[97,68,44,48],[149,131,58,51]]){
        for(let j=0;j<34;j++){
          const q=(j*.618+t*(1.19+.17*(j%5)))%1, a=x+j*s/34,b=y+sin(j*.3)*1.8;
          const end=Math.min(1,q+.06+.12*(j%4)/4),cnt=p=>a+20*Math.sqrt(p);
          thread(cnt(q),b+q*H,cnt(end),b+end*H,1+j%4,.69*sin(q*PI),j%3?'#fffdf4':'#95c5d0');
        }
        for(let j=0;j<22;j++){
          const p=(j*.618+t*(1.6+.13*(j%6)))%1,X=x+16+(j*.274%1)*s+((j%2)*2-1)*p*(9+j%8),Y=y+H+3-4*p*(1-p)*(6+j%10);
          thread(X,Y,X+1,Y,1.4+j%3,.93*sin(p*PI));
        }
      }
      for(let j=0;j<25;j++){
        const p=(j*.73+t*(.34+j%3*.05))%1;
        const X=185+(j*.31%1-.54)*110-29*p,Y=184+(j%4)*4+26*p;
        thread(X,Y,X+(8+j*.6)*sin(p*PI),Y-.45,1+j%2,.87*sin(p*PI));
      }
      g.globalAlpha=1;
    });
  }
  if(N>=2){
    // The paired wings hinge independently of the flight path.
    const glider=(x,y,d,k)=>{
      const e=add(motion,'',x,y,d,d);
      const wings=[-1,1].map(side=>add(e,'',side===1?500:0,160,500,375,'background:url("'+new URL('wing.webp',base).href+'") center/100% 100% no-repeat;transform-origin:'+(side===1?0:100)+'% 50%;'));
      if(N===2)add(e,'body',410,185,180,358);
      steps.push(t=>{
        const p=t+k, speed=N===2?.99:.61, a=p*speed;
        e.style.transform='translate('+((N===2?104:132)*sin(a)+34*cos(2.3*a))+'%,'+(36*sin(a*2.43)+13*cos(4.24*a))+'%) rotate('+(18*cos(a)-26)+'deg)';
        const pulse=(.62+.38*sin(p*(N===2?27:14)));
        wings.forEach((wing,j)=>wing.style.transform='scaleX('+((j?1:-1)*pulse)+') rotate('+(12*cos(p*18))+'deg)');
      });
    };
    if(N===2)glider(139,211,66,0);
  }
  let frame=0,start=null,time=0,go=false,dead=false;
  function draw(t){for(const cb of steps)cb(t)}
  function tick(now){
    if(!go||dead)return;
    if(start===null)start=now;
    if(now-start>31){time+=Math.min(.09,(now-start)*.001);start=now;draw(time)}
    frame=requestAnimationFrame(tick);
  }
  draw(0);
  function setMotion(value){
    if(dead||go===!!value)return;
    go=!!value;start=null;
    if(go)frame=requestAnimationFrame(tick);else cancelAnimationFrame(frame);
  }
  setMotion(true);
  return {setMotion,destroy(){setMotion(false);dead=true;parts.forEach(node=>node.remove())}};
};

})();