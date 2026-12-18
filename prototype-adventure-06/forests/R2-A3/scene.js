(()=>{
factories["R2-A3"]=({still,motion,base})=>{
  const N=3,{cos,sin,PI}=Math;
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
  if(N===3){
    [[10,640,.98,6,3,.32],[115,751,.94,3,4,.1],[999,523,.88,-34,4,2.4],[950,700,.94,-23,4,2.66],[998,651,1.23,-8,4,2.9],[28,333,.53,22,3,.9]].forEach(v=>sprig(...v));
    const halo=add(motion,'',100,-56,264,264,'background:radial-gradient(circle,#fff064b8,#ffe36152 26%,transparent 66%)');
    steps.push(t=>halo.style.opacity=.79+.19*cos(.91*t));
    for(let j=0;j<18;j++){
      const x=j<11?88+(j*61)%346:887+j*33%112, y=j<11?64+j*71%113:132+j*79%275;
      const v=9+j%4*4, e=add(motion,'',x,y,v,v,'background:radial-gradient(circle,#fffbdc 6%,#fae461 13%,#fdcb4190 18%,transparent 66%)');
      steps.push(t=>{
        const u=t*.6+j*3;
        e.style.transform='translate('+(130*cos(u)+52*sin(u*2.17))+'%,'+(90*sin(u)+40*sin(u*2.5))+'%)';
        e.style.opacity=Math.pow(.5+.5*cos(t*1.85+3.7*j),2);
      });
    }
  }
  if(N>=2){
    // The paired wings hinge independently of the flight path.
    const glider=(x,y,d,k)=>{
      const e=add(motion,'',x,y,d,d);
      const wings=[-1,1].map(side=>add(e,'',side===1?500:0,160,500,375,'background:url("'+new URL('wing.webp',base).href+'") center/100% 100% no-repeat;transform-origin:'+(side===1?0:100)+'% 50%;'));
      add(e,'',455,269,90,133,'background:#c08650;border-radius:50%');
      steps.push(t=>{
        const p=t+k, speed=N===2?.99:.61, a=p*speed;
        e.style.transform='translate('+((N===2?104:132)*sin(a)+34*cos(2.3*a))+'%,'+(36*sin(a*2.43)+13*cos(4.24*a))+'%) rotate('+(18*cos(a)-26)+'deg)';
        const pulse=(.62+.38*sin(p*(N===2?27:14)));
        wings.forEach((wing,j)=>wing.style.transform='scaleX('+((j?1:-1)*pulse)+') rotate('+(12*cos(p*18))+'deg)');
      });
    };
    {glider(210,95,48,.2);glider(290,67,35,2.9)}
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