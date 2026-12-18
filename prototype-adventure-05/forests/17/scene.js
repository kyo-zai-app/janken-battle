(()=>{
factories["17"] = function ({still, motion, base}) {
  const node=(parent,css,svg='')=>{
    const n=document.createElement('div');
    n.style.cssText='position:absolute;pointer-events:none;'+css;
    if(svg) n.innerHTML=svg;
    parent.append(n);
    return n;
  };
  const paint=node(still,'inset:0;overflow:hidden;background:#efdfbf');
  const full=node(paint,'top:0;left:0;width:100%;height:146%;background-size:100% 100%;background-repeat:no-repeat');
  full.style.backgroundImage='url("'+new URL('wood.webp',base).href+'")';
  node(paint,'inset:0;background:radial-gradient(ellipse at 52% 44%,transparent 25%,#23396725 58%,#17194674 100%),linear-gradient(23deg,#24356272,transparent 54%)');
  const world=node(motion,'inset:0;overflow:hidden;');
  const stage=node(world,'top:0;left:0;width:100%;height:146%');
  const animations=[];
  const cycle=(n,frames,seconds,offset=0,easing='linear')=>{
    const a=n.animate(frames,{duration:seconds*1000,delay:-offset*1000,iterations:Infinity,easing});
    animations.push(a);
    return a;
  };
  const spot=(x,y,w,css,svg='')=>node(stage,'left:'+x/14.48+'%;top:'+y/10.86+'%;width:'+w/14.48+'%;'+css,svg);
  const glow=(x,y,size,color,seconds,offset)=>{
    const o=spot(x-size/2,y-size/2,size,'height:'+size/10.86+'%;border-radius:50%;background:radial-gradient('+color+',transparent 70%)');
    cycle(o,[{opacity:.08,transform:'scale(.7)'},{opacity:.9,transform:'scale(1.08)'},{opacity:.08,transform:'scale(.7)'}],seconds,offset,'ease-in-out');
  };
  for(const [x,y,r,t] of [[82,319,112,0],[56,377,81,.8],[119,398,85,1.6],[163,306,72,2.3],[1373,170,120,1],[1411,208,106,2.3]]){
    glow(x,y,r,'#ffdb78a8',5.6,t);
    glow(x,y,r*.48,'#fffabc',5.6,t);
  }
  for(const [x,y,w,lag] of [[199,238,104,0],[199,238,104,1.3],[284,214,55,.4],[170,254,53,2.7]]){
    const ring=spot(x-w/2,y-w*.064,w,'height:'+w*.128/10.86+'%;border-radius:50%;border:1px solid #d9fffe;border-right-color:transparent;box-shadow:0 2px 1px #1c639c78');
    cycle(ring,[{opacity:0,transform:'scale(.02)'},{opacity:.95,offset:.12,transform:'scale(.31)'},{opacity:.5,offset:.42,transform:'scale(.73)'},{opacity:0,offset:.77,transform:'scale(1)'},{opacity:0,transform:'scale(1)'}],4.8,lag);
  }
  glow(207,232,72,'#a9e9ea75',3.7,1.6);
  for(const [x,y,w,phase,angle] of [[245,200,46,.6,1],[106,294,40,3.1,1],[420,115,27,1.6,-1],[575,192,34,4.3,-1],[1356,251,50,2.8,-1],[1298,341,36,.2,-1],[1320,321,22,3.7,1],[350,205,22,.6,1]]){
    const light=spot(x,y,w,'aspect-ratio:1;border-radius:50%;background:radial-gradient(#fffdeb 0%,#fff6ad 9%,#ffde71a3 14%,#ffd05b38 38%,transparent 70%)');
    const p=(x,y)=>'translate('+x*angle+'%,'+y+'%)';
    cycle(light,[p(0,0),p(116,-80),p(154,-160),p(65,-132),p(-62,-51),p(0,0)].map(transform=>({transform})),9.9+w/8,phase*2,'ease-in-out');
    cycle(light,[0,.12,1,.71,.25,0].map(opacity=>({opacity})),3.45+w/23,phase,'ease-in-out');
  }

  let dead=false;
  return {
    setMotion(on){
      if(dead)return;
      for(const a of animations) on?a.play():a.pause();
      world.style.visibility=on?'visible':'hidden';
    },
    destroy(){
      dead=true;
      for(const a of animations) a.cancel();
      animations.length=0;
      paint.remove();world.remove();
    }
  };
};

})();