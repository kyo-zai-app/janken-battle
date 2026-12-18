(()=>{
factories["41"] = function ({still, motion, base}) {
  const node=(parent,css,svg='')=>{
    const n=document.createElement('div');
    n.style.cssText='position:absolute;pointer-events:none;'+css;
    if(svg) n.innerHTML=svg;
    parent.append(n);
    return n;
  };
  const paint=node(still,'inset:0;overflow:hidden;background:#efdfbf');
  const full=node(paint,'top:0;left:0;width:100%;height:124%;background-size:100% 100%;background-repeat:no-repeat');
  full.style.backgroundImage='url("'+new URL('wood.webp',base).href+'")';
  node(paint,'inset:0;background:radial-gradient(ellipse at 51% 40%,transparent 38%,#28484431 80%,#28474462 100%),linear-gradient(to top,#1758453d,transparent 45%),linear-gradient(155deg,transparent 35%,#36745117 61%,transparent 72%)');
  const world=node(motion,'inset:0;overflow:hidden;');
  const stage=node(world,'top:0;left:0;width:100%;height:124%');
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
  // A visitor to the fiddlehead, gliding, hovering and alighting.
  const butterfly=spot(338,126,78,'aspect-ratio:1;');
  const inner=node(butterfly,'inset:0;');
  const wing=`<svg viewBox="0 0 43 78" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><g stroke-linejoin="round" stroke="#434052">
    <path fill="#48738a" stroke-width="1.6" d="M41 41Q16 5 4 9Q-3 14 7 34Q9 38 17 41Q9 48 17 55Q15 62 23 63Q28 70 36 62L41 47Z"/>
    <path fill="#80caca" stroke-width=".9" d="M40 43Q13 9 12 19Q6 33 23 39L35 41Q15 39 21 54Q26 65 36 56Z"/>
    <path d="M41 43Q17 29 13 20M40 43L18 35M40 43L24 57M40 43L21 49" fill="none" opacity=".55" stroke-width=".7"/>
    <path fill="#b4e0d1" stroke="none" d="M33 39Q22 33 19 27Q26 30 33 39M35 49Q32 58 29 54Z"/>
    <g fill="#fff6c8" stroke="none"><circle cx="7" cy="14.8" r="2.2"/><circle cx="6.1" cy="21.5" r="1.4"/><circle cx="8" cy="27" r="1.2"/><circle cx="21" cy="58" r="1.6"/><circle cx="28" cy="61.5" r="1.3"/></g></g></svg>`;
  for(const side of [1,-1]){
    const w=node(inner,'top:0;left:0;width:50%;height:100%;transform-origin:right 50%',wing);
    cycle(w,[1,.85,.27,.63,.95,1].map(x=>({transform:'scaleX('+x*side+')'})),.35);
  }
  node(inner,'inset:0',`<svg viewBox="0 0 86 78" width="100%" height="100%"><ellipse cx="43" cy="46" rx="2.4" ry="12" fill="#423740"/><circle cx="43" cy="35" r="3.1" fill="#342e37"/><path d="M43 34Q42 25 36 24M43 34Q44 25 50 24" fill="none" stroke-width="1.3" stroke="#443744"/></svg>`);
  const stops=[[0,-310,151,.25,.74],[.085,-204,82,.83,.87],[.16,-90,80,.76,1],[.24,-34,10,.27,.93],[.34,-34,14,.32,.93],[.44,80,24,1.0,.84],[.54,145,-6,.13,.69],[.64,170,20,.22,.68],[.74,224,6,.08,.55],[.86,170,-58,-.42,.52],[.92,100,-102,-.78,.55],[1,-310,151,.25,.74]];
  cycle(butterfly,stops.map(([offset,x,y,a,s])=>({offset,easing:'ease-in-out',transform:'translate('+x+'%,'+y+'%) rotate('+a+'rad) scale('+s+')',opacity:offset===0||offset>=.92?0:1})),15,2.85);
  cycle(inner,[0,-8,1,6,0].map(y=>({transform:'translateY('+y+'%)'})),1.85,.21,'ease-in-out');
  for(const [x,y,s,t] of [[282,364,4,2],[196,388,6,6],[379,257,5,1],[503,197,5,4],[497,370,3,2.5],[1284,310,6,7],[1351,377,6,3],[1273,424,5,0],[1260,399,5,2],[593,252,4,1]]){
    const dust=spot(x,y,s,'border-radius:50%;aspect-ratio:1;background:#fffed7;box-shadow:0 0 4px 2px #ffef84aa');
    cycle(dust,[{transform:'translate(0,0)',opacity:0},{transform:'translate(260%,-460%)',opacity:.95},{transform:'translate(870%,-1300%)',opacity:0}],6.6+s/4,t);
  }
  glow(917,101,245,'#fff7a159',6.5,1.4);
  glow(432,129,178,'#fff49a69',5.4,1.8);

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