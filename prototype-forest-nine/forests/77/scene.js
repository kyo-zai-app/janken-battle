window.mountForest = function ({still, motion, base}) {
  const node=(parent,css,svg='')=>{
    const n=document.createElement('div');
    n.style.cssText='position:absolute;pointer-events:none;'+css;
    if(svg) n.innerHTML=svg;
    parent.append(n);
    return n;
  };
  const paint=node(still,'inset:0;overflow:hidden;background:#efdfbf');
  const full=node(paint,'top:0;left:0;width:100%;height:126%;background-size:100% 100%;background-repeat:no-repeat');
  full.style.backgroundImage='url("'+new URL('wood.webp',base).href+'")';
  node(paint,'inset:0;background:radial-gradient(ellipse 26% 28% at 71% 17%,#fff4d878 32%,transparent 90%),radial-gradient(ellipse at 56% 45%,transparent 37%,#6f333228 74%,#54334375 100%),linear-gradient(17deg,#6431445c,transparent 42%)');
  const world=node(motion,'inset:0;overflow:hidden;');
  const stage=node(world,'top:0;left:0;width:100%;height:126%');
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
  const fan=(fill,highlight)=>`<svg width="100%" height="100%" viewBox="0 0 76 68" xmlns="http://www.w3.org/2000/svg"><g stroke-linecap="round" stroke-linejoin="round">
    <path stroke="#925627" stroke-width="2" d="M40 22Q36 11 28 3" fill="none"/>
    <path fill="${fill}" stroke="#a65b23" stroke-width="1.35" d="M40 20Q37 28 60 37L73 41Q74 49 66 50Q66 56 58 56Q56 63 48 62Q46 65 41 64L39 45Q38 46 34 64Q28 66 24 62Q17 63 15 57Q10 59 9 53Q4 51 3 44Q4 42 10 40Q33 31 40 20Z"/>
    <path fill="${highlight}" d="M39 25Q34 40 7 45L23 45L13 52Q34 46 39 25M40 24Q46 41 64 44L54 46L58 50Q46 47 40 24M38 31L37 46L29 60L31 46Z"/>
    <path stroke="#ba7621" stroke-width=".85" opacity=".8" d="M39 25Q31 42 10 48M39 26Q29 46 16 53M39 27Q35 45 23 58M39 27Q37 51 31 59M40 26Q44 43 48 58M41 27Q47 44 57 56M41 26Q50 45 64 49M41 26Q52 40 69 44" fill="none"/></g></svg>`;
  const routes=[
    [279,56,49,10.4,3.1,82,489,1],
    [563,78,37,9.3,1.8,60,255,-1],
    [1301,68,52,12.8,6.4,45,377,-1],
    [112,129,42,11.9,8.6,82,260,1],
    [1277,271,31,9.7,.4,34,207,1]
  ];
  for(const [x,y,w,period,phase,span,fall,dir] of routes){
    const track=spot(x,y,w,'aspect-ratio:76/68;');
    const leaf=node(track,'inset:0;',dir>0?fan('#f9b629','#ffda55'):fan('#e99034','#fec142'));
    let frames=[];
    for(let i=0;i<=44;i++){
      let p=i/44, t=p*2.1*Math.PI*2, drift=Math.sin(t)*.76+p*.64;
      const dx=drift*span*dir,dy=fall*(p+.021*Math.sin(t*2));
      frames.push({offset:p*.8,transform:'translate('+dx/w*100+'%,'+dy/w*125+'%)',opacity:Math.min(1,p*12)});
    }
    const rest='translate('+(Math.sin(4.2*Math.PI)*.76+.64)*span*dir/w*100+'%,'+fall*(1+.021*Math.sin(8.4*Math.PI))/w*125+'%)';
    frames.push({offset:.90,transform:rest,opacity:.96},{offset:.96,transform:rest,opacity:0},{offset:1,transform:rest,opacity:0});
    cycle(track,frames,period,phase);
    cycle(leaf,Array.from({length:57},(_,i)=>{
      const p=i/56,t=p*4.2*Math.PI;
      return {offset:p*.80,transform:'rotate('+(Math.sin(t-.8)*dir*.96+.2)+'rad) scaleY('+((.64+Math.sin(t*1.62)*.36)*(1-Math.max(0,p-.9)*6))+')'};
    }).concat([{offset:1,transform:'rotate(.64rad) scaleY(.36)'}]),period,phase);
  }
  glow(438,150,306,'#fff7bd6e',7.2,.6);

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
