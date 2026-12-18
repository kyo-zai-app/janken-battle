(()=>{
factories["R2-A1"]=({still,motion,base})=>{
  const N=1,{cos,sin,PI}=Math;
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
  if(N===1){
    [[6,620,1,-3,6,.05],[16,696,1.05,33,5,.1],[931,688,1,-24,5,1.7],[997,656,1.25,-16,6,1.88],
      [983,477,.91,-5,5,1.52],[990,488,.78,-42,7,1.61],[14,335,.58,18,4,.8],[446,197,.34,15,6,.78]].forEach(v=>sprig(...v));
    // The narrow lanes leave the diagonal line between the actors empty.
    for(const [x,y,d,k,s] of [[319,257,10,.17,27],[66,460,10,.55,35],[920,501,11,.88,27],[422,187,9,.42,32]]){
      const e=add(motion,'leaf',x,-37,s,s*1.48,'');
      steps.push(t=>{
        const p=(k+t/d)%1;
        e.style.transform='translate('+(121*sin(p*12+k)+57*cos(p*8))+'%,'+((y+40)*100*p/(s*1.48))+'%) rotate('+(90+60*sin(p*13)+38*cos(p*14))+'deg) scaleY('+(cos(p*15)*.8+.2)+')';
        e.style.opacity=.92*Math.min(1,Math.max(0,(.91-p)*10));
      });
    }
    for(let j=0;j<10;j++){
      const e=add(motion,'',j<6?111+j*31:715+j*22,j<6?150+(j%3)*24:355+(j%3)*52,16+j*2,9+j,'background:radial-gradient(ellipse,#fff8b6bb,transparent 72%)');
      steps.push(t=>{e.style.opacity=.35+.33*cos(t*1.6+j);e.style.transform='translateX('+(j*4*sin(t+j))+'%)'});
    }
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