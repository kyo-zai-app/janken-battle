/* Design annotations only. Read the live game geometry without changing game state. */
(()=>{
 'use strict';
 if(tuning.embedded)return;
 const ns='http://www.w3.org/2000/svg', $=s=>document.querySelector(s);
 const field=$('#arena'),game=$('#game'),toggle=$('#background-guide');
 const layer=document.createElementNS(ns,'svg');
 layer.id='background-guide-layer';
 layer.setAttribute('aria-hidden','true');layer.setAttribute('focusable','false');layer.hidden=true;layer.setAttribute('hidden','');
 document.body.append(layer);
 // Alpha bounds of the bundled actor images (threshold 16/255), fractions of the bitmap.
 const alpha={"e03-hit.webp": [0.009766, 0.008333, 0.992188, 0.991667], "hero.webp": [0.0, 0.0, 1.0, 1.0], "e03-normal.webp": [0.007634, 0.008333, 0.992366, 0.991667], "e04-normal.webp": [0.009202, 0.00625, 0.990798, 0.99375], "pose-d02.webp": [0.006515, 0.001493, 0.996743, 0.998507], "hero-back.webp": [0.0, 0.0, 1.0, 1.0], "e01-normal.webp": [0.009259, 0.004167, 0.990741, 0.995833], "forest-cast-m01.webp": [0.152318, 0.004412, 0.860927, 0.989706], "foe-0.webp": [0.0, 0.0, 1.0, 1.0], "e02-normal.webp": [0.008824, 0.00625, 0.991176, 0.99375], "e01-hit.webp": [0.010309, 0.00625, 0.989691, 0.99375], "e04-hit.webp": [0.011338, 0.010417, 0.988662, 0.989583], "e02-hit.webp": [0.012048, 0.00625, 0.990964, 0.99375], "pose-v03-b.webp": [0.003344, 0.00597, 0.996656, 0.998507]};
 const C={hero:'#237458',foe:'#98542a',fx:'#4779a0',ui:'#795a97'};
 const S=(tag,attrs={},parent=layer)=>{
  const e=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  parent.append(e);return e;
 };
 let on=false, raf=0, last=0,lastResult=null;
 const view=n=>n&&!n.closest('[hidden]')&&n.getClientRects().length>0;
 function imageBox(n){
  if(!view(n)||!n.naturalWidth)return null;
  const b=n.getBoundingClientRect(), m=alpha[(n.currentSrc||n.src).split('/').pop()]||[0,0,1,1];
  const fit=getComputedStyle(n).objectFit;
  let w=b.width,h=b.height,x=b.left,y=b.top;
  if(fit==='contain'){
   const k=Math.min(w/n.naturalWidth,h/n.naturalHeight),nw=n.naturalWidth*k,nh=n.naturalHeight*k;
   x+=(w-nw)/2;y+=(h-nh)*(getComputedStyle(n).objectPosition.includes('100%')?1:.5);w=nw;h=nh;
  }
  return {left:x+w*m[0],top:y+h*m[1],right:x+w*m[2],bottom:y+h*m[3]};
 }
 const screen=(m,x,y)=>{const a=new DOMPoint(x,y).matrixTransform(m);return [a.x,a.y]};
 const text=(p,x,y,t,color,where='start')=>{const node=S('text',{x,y,fill:color,'text-anchor':where},p);node.textContent=t;return node};
 const cl=(v,l,h)=>Math.max(l,Math.min(h,v));
 function draw(){
  layer.replaceChildren();
  if(!on||game.hidden)return;
  if(['#comparison','#audio-panel','#bench','#tuning-studio-frame','#return-confirm'].some(x=>view($(x))))return;
  const r=field.getBoundingClientRect(), w=field.clientWidth,h=field.clientHeight;
  if(!w||!h)return;
  const left=r.left+field.clientLeft,top=r.top+field.clientTop;
  const point=([x,y])=>[left+x*w,top+y*h];
  const defs=S('defs'),clip=S('clipPath',{id:'guide-clip'},defs);
  S('rect',{x:left,y:top,width:w,height:h,rx:14},clip);
  const art=S('g',{'clip-path':'url(#guide-clip)'});
  const outline=(p,b,c,dash='5 4')=>{
   if(!b||b.right-b.left<1||b.bottom-b.top<1)return;
   S('rect',{x:b.left,y:b.top,width:b.right-b.left,height:b.bottom-b.top,rx:6,fill:'none',stroke:c,'stroke-width':1.35,'stroke-dasharray':dash},p);
  };
  const hero=$('#heroLook img:not([hidden])'),foe=$('#foeSprite img:not([hidden])');
  outline(art,imageBox(hero),C.hero);
  outline(art,imageBox(foe),C.foe);
  // These are the same combat anchors consumed by animate()/animateLegacy().
  const st=stageLayout();
  const sy=(matchMedia('(max-height:330px) and (orientation:landscape)').matches?.72:.71)-.19*.12;
  const p=point(heroStagePoint(...(st.heroImpact||[.245+compareState.heroPosition/100,sy]))),
        q=point(st.contact), z=point(forestActors.impactAnchor(st));
  const unit=Math.min(w/640,h/220)||1;
  const size=unit*Math.min(compareState.attack/100,(w/unit)/258,(h/unit)/158);
  const landing=heroBodyInFx((x,y)=>point([x,y]));
  const d=[p,q,z].map(a=>a.join(',')).join(' ');
  const tube={points:d,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'};
  S('polyline',{...tube,stroke:C.fx,'stroke-width':Math.max(34,220*size),'stroke-opacity':.09},art);
  if(landing)S('line',{x1:q[0],y1:q[1],x2:landing[0],y2:landing[1],stroke:C.fx,'stroke-width':Math.max(34,170*size),'stroke-opacity':.06,'stroke-linecap':'round'},art);
  S('polyline',{...tube,stroke:C.fx,'stroke-width':1.35,'stroke-dasharray':'5 5'},art);
  for(const [x,y] of [p,q,z])S('circle',{cx:x,cy:y,r:3.3,fill:'#fff',stroke:C.fx,'stroke-width':1.5},art);
  text(art,q[0]+10,q[1]-12,'攻撃・相殺の目安',C.fx);
  // The hero's registration point is deliberately below the crop in some layouts.
  function ground([x,y],color,title){
   const below=y>r.bottom-6, above=y<r.top+6;
   const Y=cl(y,r.top+11,r.bottom-11), X=cl(x,r.left+12,r.right-12);
   if(below||above){
    const sign=below?1:-1;
    S('path',{d:`M${X-5} ${Y-sign*4}L${X} ${Y}L${X+5} ${Y-sign*4}`,fill:'none',stroke:color,'stroke-width':2},art);
    text(art,X,Y+(below?-9:16),title+'（画面外）',color,'middle');
   }else{
    S('circle',{cx:X,cy:Y,r:5.4,fill:'#fff',stroke:color,'stroke-width':1.8},art);
    S('path',{d:`M${X-9} ${Y}h18M${X} ${Y-9}v18`,stroke:color,'stroke-width':1},art);
    text(art,X+10,Y-8,title,color);
   }
  }
  const hm=$('#hero-size-art').ownerSVGElement.getScreenCTM();
  if(hm)ground(screen(hm,92.8,150),C.hero,'主人公の接地');
  const eb=$('#foe-origin').getBoundingClientRect(), ep=Math.min(eb.width/192,eb.height/150);
  ground([eb.left+eb.width/2,eb.top+(eb.height+150*ep)/2],C.foe,'森の精の接地');
  // UI uses measured client rectangles, not another copy of the layout code.
  for(const [sel,name] of [['#choices','操作コマンド'],['#foeBadge','相手の手'],['#gear','せってい']]){
   const e=$(sel);if(!view(e))continue;
   const b=e.getBoundingClientRect();outline(layer,b,C.ui);
   if(name!=='せってい')text(layer,b.left+4,Math.max(top+14,b.top-7),name,C.ui);
  }
  const result=$('#round-recap'),shown=view(result);
  if(shown&&result.dataset.part==='all')lastResult={w,h,left,top,b:result.getBoundingClientRect()};
  const b=shown?result.getBoundingClientRect():lastResult?.w===w&&lastResult?.h===h&&lastResult.left===left&&lastResult.top===top?lastResult.b:null;
  if(b){outline(layer,b,C.ui,'2 4');text(layer,b.right+5,b.top+12,shown?'結果表示':'直前の結果表示',C.ui)}
  text(art,left+8,top+51,'緑：主人公　茶：森の精　青：攻撃　紫：UI','#304d45').setAttribute('class','guide-legend');
 }
 function loop(ms){
  if(!on)return;
  if(ms-last>=65){last=ms;draw()}
  raf=requestAnimationFrame(loop);
 }
 function set(value){
  if(on===value)return;
  on=value;
  toggle.setAttribute('aria-pressed',String(on));toggle.textContent='ガイド '+(on?'ON':'OFF');
  layer.toggleAttribute('hidden',!on);
  if(on){draw();raf=requestAnimationFrame(loop)}
  else{cancelAnimationFrame(raf);layer.replaceChildren()}
 }
 toggle.addEventListener('click',e=>{e.stopPropagation();set(!on)});
 document.addEventListener('keydown',e=>{
  if(e.key.toLowerCase()==='g'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!game.hidden&&!view($('#tuning-studio-frame'))&&!e.target.closest('input,select,textarea,[contenteditable]')){
   set(!on);e.preventDefault();
  }
 });
 if(new URLSearchParams(location.search).get('guide')==='1')set(true);
})();
