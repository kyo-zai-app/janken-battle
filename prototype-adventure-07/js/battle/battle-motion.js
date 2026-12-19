// All contact poses share one renderer between the game and comparison bench.
// The open/close angles are applied about the shared pin, not the center of each blade.
const pivot=(id)=>`<use href="#${id}" x="-50" y="-18" width="100" height="36"/>`;
const vectorUse=(id,size=100)=>`<use href="#${id}" x="${-size/2}" y="${-size/2}" width="${size}" height="${size}"/>`;
function rigMarkup(effect,v) {
  const rock=vectorUse(v+'-prop-rock');
  const scissors=`<g data-arm="back">${pivot(v+'-arm-back')}</g><g data-arm="front">${pivot(v+'-arm-front')}</g>${vectorUse(v+'-pin',12)}`;
  if(effect==='crush')return `<g data-part="scissors">${scissors}</g><g data-part="rock">${rock}</g>`;
  if(effect==='cut')return `<g data-part="paper">${vectorUse('lesson-prop-paper')}</g><path data-part="slit" fill="#594b38" opacity=".86"/><g data-part="a">${vectorUse(v+'-cut-a')}</g><g data-part="b">${vectorUse(v+'-cut-b')}</g><g data-part="scissors">${scissors}</g>`;
  return `<path data-part="back" stroke="#876e50" stroke-width="1.9" fill="url(#lesson-paper-tone)"/><g data-part="rock">${rock}</g><path data-part="fold" stroke="#876e50" stroke-width="1.8" stroke-linejoin="round" fill="url(#lesson-paper-tone)"/><path data-part="flank" fill="#d4bc91"/><path data-part="light" fill="#f9eac9"/><path data-part="texture" fill="url(#${v}-grain)"/><path data-part="fiber" fill="none" stroke="#a48a66" stroke-width="1.3"/>`;
}
function firstContact(root,effect,v,p,side=1){
  if(root.dataset.rig!==effect+v){root.innerHTML=rigMarkup(effect,v);root.dataset.rig=effect+v;}
  const q=n=>root.querySelector('[data-part="'+n+'"]');
  function scissors(x,y,rot,size,angle,flat=1){
    transform(q('scissors'),x,y,rot,size,size*flat);
    root.querySelector('[data-arm=back]').setAttribute('transform','rotate('+angle+')');
    root.querySelector('[data-arm=front]').setAttribute('transform','rotate('+(-angle)+')');
  }
  if(effect==='crush'){
    const press=ease(clamp((p-.23)/.35)), fall=clamp(p/.37)**2;
    scissors(1*side,20+10*press,-8*side,.90,mix(22,5,press),1-.37*press);
    transform(q('rock'),-4*side,mix(-42,0,fall)+5*press,-24*(1-fall)*side,1.03);
  } else if(effect==='cut'){
    const snip=clamp((p-.29)/.30),split=ease(clamp((p-.53)/.40)), cut=p>=.53;
    q('paper').toggleAttribute('hidden',cut);q('a').toggleAttribute('hidden',!cut);q('b').toggleAttribute('hidden',!cut);
    transform(q('paper'),0,-8,-7);
    transform(q('a'),-23*split,-8-7*split,-7-17*split);
    transform(q('b'),25*split,-8+10*split,-7+15*split);
    scissors(-2,36-37*ease(snip),-97+13*snip,.86,22-21*snip+9*split);
  } else {
    const fold=ease(clamp((p-.18)/.55)), wave=Math.sin(p*11)*(1-fold);
    const top=mix(26,-24,fold), lip=mix(26,-24,fold), reach=mix(6,-44,fold);
    const d=`M-43 31 Q-46 ${top+8} -29 ${top} Q-2 ${top-6+wave*9} 43 ${top+2} L41 34 Q-3 49 -43 31Z`;
    q('back').setAttribute('d',d);
    transform(q('rock'),0,-3,-10*(1-fold),.95);
    q('fold').setAttribute('d',`M-43 31 Q-20 ${32+wave*7} 1 35 Q31 35 41 34 Q54 ${lip+22} 37 ${lip} Q19 ${lip-5} ${reach} ${lip+5} Q-4 ${lip+13} -43 31Z`);
    if(p<.12)q('fiber').setAttribute('d','');
    else q('fiber').setAttribute('d',`M35 ${lip+2} Q25 ${lip+6} ${Math.max(reach+6,3)} ${lip+7}`);
  }
}


function contactRig(root,effect,v,p,side=1){
  if(v==='pass1'){firstContact(root,effect,v,p,side);return}
  if(root.dataset.rig!==effect+v){root.innerHTML=rigMarkup(effect,v);root.dataset.rig=effect+v;}
  const q=n=>root.querySelector('[data-part="'+n+'"]');
  function scissors(x,y,rot,s,angle,flat=1){
    transform(q('scissors'),x,y,rot,s,s*flat);
    root.querySelector('[data-arm=back]').setAttribute('transform','rotate('+angle+')');
    root.querySelector('[data-arm=front]').setAttribute('transform','rotate('+(-angle)+')');
  }
  if(effect==='crush'){
    const fall=clamp(p/.43)**2;
    const impact=clamp((p-.40)/.38),press=ease(impact);
    scissors(v==='pass3'?mix(-6,-10,press):15+6*press,v==='pass3'?23+13*press:23+6*press,-8+4*press,v==='pass3'?1.03:.95,mix(24,4,press),1-.43*press);
    // The rock covers the junction; the wooden loop and blade protrude to show what was crushed.
    transform(q('rock'),v==='pass3'?3:-14,mix(-49,-1,fall)+8*press,-23*(1-fall)+4*Math.sin(impact*Math.PI),1.02);
  }else if(effect==='cut'){
    const advance=clamp((p-.14)/.58), split=ease(clamp((p-.70)/.30));
    const apart=advance>.965;
    const y=mix(68,-14,advance);
    const cutTip=Math.min(28,y-39);
    q('paper').toggleAttribute('hidden',apart);
    q('slit').setAttribute('d',apart||cutTip>=27?'':`M0 ${cutTip} Q1 ${(cutTip+27)/2} 3 27L-3 27Z`);
    q('a').toggleAttribute('hidden',!apart);q('b').toggleAttribute('hidden',!apart);
    transform(q('paper'),0,-8,0);
    transform(q('a'),-34*split,-8+3*split,-17*split);
    transform(q('b'),34*split,-8+12*split,13*split);
    const angle=advance===0?21:mix(3,19,Math.sin(advance*2*Math.PI)**2);
    scissors(0,y,-90+11*split,.90,angle);
  }else if(v==='pass3'){
    // One sheet behind the stone and one continuous sweeping front edge.
    // The crease begins in the corner that first contacts the rock and follows its planes.
    const bent=ease(clamp((p-.02)/.72)), seal=ease(clamp((p-.50)/.43));
    const k=Math.sin(bent*Math.PI), start=mix(34,-40,bent), edge=mix(31,-21,bent);
    const back=`M-46 16 -40 ${mix(20,-16,bent)} -25 ${mix(19,-31,bent)} -4 ${mix(13,-36,bent)} 21 ${mix(16,-32,bent)} 43 ${mix(20,-20,bent)} 47 ${mix(27,5,bent)} 39 28 20 37 -19 37 -42 27Z`;
    const front=`M-46 16 Q-34 ${mix(27,-3,bent)+5*k} -40 ${mix(27,-16,bent)} L${start} ${edge} ${mix(36,-25,seal)} ${mix(31,-31,seal)} ${mix(39,-4,seal)} ${mix(33,-36,seal)} 21 ${mix(35,-32,seal)} 43 ${mix(34,-20,bent)} 47 ${mix(30,5,bent)} 39 28 20 37 -19 37 -42 27Z`;
    const final='M-46 16 -40 -16 -25 -31 -4 -36 21 -32 43 -20 47 5 39 28 20 37 -19 37 -42 27Z';
    q('back').setAttribute('d',back);
    transform(q('rock'),0,-2,-11*(1-bent),.95-.12*bent);
    q('fold').setAttribute('d',seal>.997?final:front);
    q('flank').setAttribute('d',bent>.42?`M-39 ${mix(17,-15,bent)} -13 ${mix(26,-5,seal)} -20 ${mix(31,17,seal)} -42 27Z`:'');
    q('light').setAttribute('d',seal>.65?`M-13 ${mix(3,-5,seal)} 8 ${mix(8,-15,seal)} 41 ${mix(8,-20,seal)} 43 -4 19 7Z`:'');
    q('texture').setAttribute('d',seal>.997?final:front);
    q('fiber').setAttribute('d',bent>.42?`M-39 ${mix(17,-15,bent)} -13 ${mix(26,-5,seal)} 8 ${mix(31,-15,seal)} 41 ${mix(32,-20,bent)} M-13 ${mix(26,-5,seal)} -20 ${mix(31,17,seal)} 20 ${mix(35,33,seal)} 37 25`:'');
  }else{
    const bent=ease(clamp((p-.02)/.70)), seal=ease(clamp((p-.65)/.27));
    const swell=Math.sin(Math.PI*bent);
    const edge=mix(32,-34,bent), startX=mix(38,-43,bent);
    const upper=mix(14,-35,bent);
    const d=`M-43 31 Q-53 ${16-20*bent} -39 ${upper+5} Q-7 ${upper-1-6*swell} 28 ${upper} Q47 ${upper+5} 45 ${upper+17} L41 33 Q-5 47 -43 31Z`;
    q('back').setAttribute('d',d);
    transform(q('rock'),0,-1,-11*(1-bent),.95-.08*bent);
    q('fold').setAttribute('d',`M-43 31 Q-25 ${41+5*swell} 0 41 Q32 41 41 33 Q50 ${20-9*bent} 45 ${edge+9} Q42 ${edge+1} 31 ${edge} Q5 ${edge+7+4*swell} ${startX} ${edge+7-5*seal} Q${-37-9*bent} ${edge+16} -43 31Z`);
    q('fiber').setAttribute('d',`M37 ${edge+4} Q20 ${edge+13} ${startX+11} ${edge+11} M-38 28 Q-2 37 36 29`);
  }
}

/* Normalized story time. X crosses the actual pair of actors, Y follows their perspective.
   Negative directions mirror local material geometry; rise, depth and scale stay world-space. */
const actionArt=id=>/^prop-(paper|bundle)$/.test(id)?'lesson-'+id:/^(hand-(rock|scissors|paper)|prop-scissors)$/.test(id)?'action-'+id:'pass3-'+id;
const actionBattle=(v=visual)=>v!=='pass3';
const storyDuration=tuning.authored;
// Shared with both story renderers: event times in normalized progress, not ms.
const storyMoments={breakAt:.41,sliceAt:early=>early?.44:.47,
 sliceSpan:early=>early?.095:.069,parted:.52,sealAt:.598,earlySealAt:.67};
const decisionAt=(key,early)=>key==='crush'?storyMoments.breakAt:key==='cut'?
 storyMoments.sliceAt(early)+storyMoments.sliceSpan(early)*storyMoments.parted:
 early?.628:.556;
const sc=(p,a,b)=>clamp((p-a)/(b-a));
const smooth=x=>x*x*(3-2*x);
const ks=(p,...points)=>{
  for(let i=1;i<points.length;i++)if(p<=points[i][0])return mix(points[i-1][1],points[i][1],sc(p,points[i-1][0],points[i][0]));
  return points.at(-1)[1];
};
const place=(node,x,y,angle,sx,sy)=>transform(node,x,y,angle,sx,sy);
const makeUse=(id)=>`<use href="#${id}"/>`;
function actionRig(root){
  if(root.dataset.actionRig)return;
  root.dataset.actionRig='yes';
  root.innerHTML=`
    <g data-bit="b"></g>
    <g data-bit="paperBack"><path/><path fill="url(#lesson-fiber)"/></g>
    <g data-bit="a"></g>
    <g data-bit="scissors">
      <g data-bit="arm1">${makeUse('forge-half')}</g><g data-bit="arm0">${makeUse('forge-half')}</g>${makeUse('forge-pin')}
    </g>
    <g data-bit="paperFront"><path/><path fill="url(#lesson-fiber)"/><path fill="none" stroke="#a88b63" stroke-width="1.3"/></g>
    <g data-bit="frag0"></g><g data-bit="frag1"></g>
    <g data-bit="tick"><path fill="none" stroke="#fbf0cd" stroke-width="2.8" stroke-linecap="round"/></g>`;
  root._parts=Object.fromEntries([...root.querySelectorAll('[data-bit]')].map(e=>[e.dataset.bit,e]));
}
function storyGeometry(left,right,mid,scale,far,sign){
  return {S:sign===1?left:right,T:sign===1?right:left,C:mid,scale,far,sign};
}
function renderStory(root,effect,p,geo,version){
  actionRig(root);
  const {S,T,C,scale,far,sign}=geo, n=root._parts;
  const early=version==='turn1';
  const near0=sign===1?1.03:far, near1=sign===1?far:1.03;
  const key=effect+':'+version;
  if(root.dataset.actionKey!==key){
    root.dataset.actionKey=key;
    n.a.innerHTML=vectorUse(actionArt('prop-'+(effect==='cut'?'paper':'rock')));
    n.b.innerHTML=effect==='wrap'?vectorUse(actionArt('prop-paper')):'';
    n.frag0.innerHTML=effect==='cut'?vectorUse('lesson-paper-top'):makeUse('forge-tip');
    n.frag1.innerHTML=effect==='cut'?vectorUse('lesson-paper-bottom'):makeUse('forge-tip');
  }
  // For both actors use actual X/Y launch and receiving points, not symmetric 2D offsets.
  const coord=(t,lift=0,offset=0)=>{
    const a=t<=0;
    const delta=launchCorrection(geo,p,t);
    return [mix(C[0],(a?S:T)[0],Math.abs(t))+offset*sign*scale+(delta?.[0]??0),
      mix(C[1],(a?S:T)[1],Math.abs(t))+lift*scale+(delta?.[1]??0)];
  };
  const depth=t=>t<=0?mix(.96,near0,-t):mix(.96,near1,t);
  const los=(a,b)=>Math.atan2(b[1]-a[1],Math.abs(b[0]-a[0]))*180/Math.PI;
  const incoming=los(S,C), exitAngle=los(C,T);
  const enabled=new Set();
  const retreat=geo.retreat;
  const pull=retreat?retreat.amount(p):0;
  function obj(id,t,lift=0,rot=0,shape=1,ys=shape,offset=0,d=sign){
    const point=coord(t,lift,offset), s=depth(t)*scale*launchBloom(geo.launchGrow,p);
    const arriving=effect==='crush'?id==='a':effect==='cut'?id==='scissors':id==='b'||id==='paperBack'||id==='paperFront';
    if(geo.landing&&arriving&&t>0){
      const align=smooth(sc(t,.32,1));
      point[0]+=(geo.landing[0]-T[0])*align;point[1]+=(geo.landing[1]-T[1])*align;
    }

    if(pull&&id===geo.drawbackPart){
      point[0]+=retreat.x*pull;
      point[1]+=retreat.y*pull;
      if(effect==='wrap'){point[1]-=5*scale*pull;rot+=sign*15*pull;}
      else{rot-=sign*11*pull;}
    }
    enabled.add(id);place(n[id],...point,rot,s*shape*d,s*ys);
  }
  function blade(t,y,angle,opening,side=sign,scaleUp=1,offset=0,broken=false){
    obj('scissors',t,y,angle,scaleUp,scaleUp,offset,side);
    for(const [id,a,s] of [['arm0',opening,1],['arm1',-opening,-1]]){
      n[id].setAttribute('transform',`rotate(${a}) scale(1 ${s})`);
      n[id].firstChild.setAttribute('href','#'+(broken?'forge-broken':'forge-half'));
    }
  }
  function paper(id,t,lift,angle,baseShape,crease=''){
    obj(id,t,lift,angle);
    const paths=n[id].querySelectorAll('path');
    paths[0].setAttribute('fill','url(#lesson-paper-tone)');paths[0].setAttribute('stroke','#927c5f');paths[0].setAttribute('stroke-width','1.55');paths[0].setAttribute('stroke-linejoin','round');
    paths[0].setAttribute('d',baseShape);paths[1].setAttribute('d',baseShape);
    if(paths[2])paths[2].setAttribute('d',crease);
  }
  function touch(p0,offset=0){
    const a=sc(p,p0,p0+.095);
    if(p>=p0&&a<1){
      obj('tick',0,0,0,1,1,offset);
      n.tick.style.opacity=String(.55*(1-a));
      n.tick.firstChild.setAttribute('d',`M9 -12l${5+15*a} -8m-14 30 10 6`);
    }
  }
  if(effect==='crush'){
    const hit=storyMoments.breakAt, crack=sc(p,hit,.82);
    const rock=ks(p,[0,-1],[.08,-.97],[.24,-.63],[hit,-.17],[.54,.18],[.71,.63],[.88,1],[1,1]);
    const enemy=ks(p,[0,1],[.09,.97],[.26,.64],[hit,.10],[.54,.20],[.78,.36],[1,.42]);
    const rsize=p<.88?1:mix(1,.58,sc(p,.88,.99));
    if(p<.99)obj('a',rock,ks(p,[0,0],[.2,-6],[hit,-4],[.8,0],[1,0]),sign*ks(p,[0,-24],[hit,6],[.88,47],[1,50]),rsize);
    if(p<.91){
      const broken=p>=hit;
      const recoil=smooth(sc(p,hit,hit+.16));
      const bladeAng=p<hit?sign*(early?mix(-exitAngle,-incoming,sc(p,.02,hit)):mix(exitAngle,exitAngle*.22,sc(p,.02,hit))):sign*((early?-incoming:exitAngle*.22)+109*recoil);
      // Pivot trails the blade tips. Their gaps come from the impact, not a detached cut.
      blade(enemy,ks(p,[0,0],[.23,7],[hit,0],[.88,early?31:38]),bladeAng,broken?mix(5,31,crack):mix(16,4,sc(p,.2,hit))-(geo.grind?2.3*attackTempo.resistance(p):0),-sign,.83,12+(early?0:14*recoil),broken);
      if(broken){
        const sweep=early?24:43;
        const deflect=early?crack:ease(sc(p,hit,.70));
        obj('frag0',enemy,(-sweep*deflect)-2,-sign*(8+128*deflect),.83,.83,12-38*crack,-sign);
        obj('frag1',enemy,(early?26:31)*deflect+2,sign*(8+152*deflect),.83,.83,12-52*crack,-sign);
      }
    }
    n.scissors.style.opacity=String(1-sc(p,.77,.91));
    n.frag0.style.opacity=n.frag1.style.opacity=String(1-sc(p,.75,.91));
    touch(hit);
  }else if(effect==='cut'){
    const slice=storyMoments.sliceAt(early), cut=sc(p,slice,slice+storyMoments.sliceSpan(early)), sk=sc(p,slice+(early?.05:.036),.87);
    const t=ks(p,[0,-1],[.13,-.94],[.25,-.77],[slice,-.20],[slice+.085,.14],[.72,.60],[.88,1]);
    const r=ks(p,[0,1],[.12,.95],[.26,.64],[slice,.04],[1,.03]);
    if(cut<storyMoments.parted){
      const stretch=.72+.27*smooth(sc(p,.06,.39));
      obj('a',r,ks(p,[0,0],[.2,-13],[slice,-1]),sign*ks(p,[0,22],[.2,-23],[slice,3]),stretch,1,0,-sign);
    }else if(p<.89){
      // Split faces share the original outline. Bend and kick along the cut, then separate.
      const bend=early?smooth(sk):ease(sk), fly=early?1:1.18;
      obj('frag0',r+.22*sk,-2-29*fly*bend,-sign*(4+36*bend),1-.06*sk,1,18*sk);
      obj('frag1',r+.32*sk,2+27*fly*bend,sign*(1+32*bend),1-.11*sk,1,-13*sk);
    }
    n.frag0.style.opacity=n.frag1.style.opacity=String(1-sc(p,.77,.89));
    if(p<.985)blade(t,ks(p,[0,0],[.22,4],[slice,-3],[.80,-2],[1,0]),sign*ks(p,[0,incoming+10],[slice,3],[.72,exitAngle]),mix(26,1,smooth(cut)),sign,p<.88?1:mix(1,.62,sc(p,.88,.984)),-3);
    n.scissors.style.opacity='1';touch(slice+.045,11);
  }else{
    if(!early){renderWrap2();return}
    const meet=.405, foldEnd=storyMoments.earlySealAt;
    const fold=smooth(sc(p,meet,foldEnd));
    const spin=sign*ks(p,[0,0],[meet,0],[foldEnd,-14],[.89,50],[1,56]);
    const rock=ks(p,[0,1],[.12,.93],[.29,.51],[meet,.015],[foldEnd,.095],[.79,.68],[.90,1],[1,1]);
    const sheet=ks(p,[0,-1],[.10,-.86],[.27,-.47],[meet,.015]);
    const spread=smooth(sc(p,.04,.34));
    if(p<.966){
      const down=p>meet&&p<foldEnd?Math.sin(sc(p,meet,foldEnd)*Math.PI)*8:0;
      const tuck=mix(-1,-34,fold);
      const y=p>foldEnd?ks(p,[foldEnd,0],[.72,-9],[.90,0]):down;
      const tail=1-.32*sc(p,.9,.966);
      if(p<meet){
        const wave=Math.sin(p*17)*5*(1-spread*.6), wx=16+29*spread, wy=21+10*spread;
        paper('paperBack',sheet,-8*spread,sign*ks(p,[0,21],[.27,-12],[meet,0]),
          `M${-wx} ${wy} Q${-wx-1} ${wave} ${-wx+1} ${-wy} Q0 ${-wy+wave*2} ${wx} ${-wy+5} L${wx-3} ${wy-3} Q0 ${wy+wave} ${-wx} ${wy}Z`);
        obj('a',rock,-4,sign*ks(p,[0,35],[meet,0]),.93);
      }else if(p<foldEnd){
        paper('paperBack',rock,y,spin,`M-46 26 -42 ${mix(-26,-16,fold)} -25 ${mix(-32,-31,fold)} -4 -36 21 -32 43 -20 47 5 39 28 20 37 -19 37 -42 27Z`);
        obj('a',rock,y,spin,.91-.16*fold);
        paper('paperFront',rock,y,spin,`M-46 26 Q-22 34 -19 37H20L39 28 47 5 43 ${mix(12,-20,fold)} Q25 ${tuck+9} ${mix(14,-4,fold)} ${tuck} L${mix(-4,-25,fold)} ${tuck+4} -40 ${mix(26,-16,fold)}Z`,`M-40 ${mix(26,-16,fold)} -13 ${mix(26,-5,fold)} 8 ${mix(22,-15,fold)} 41 ${mix(16,-20,fold)} M-13 ${mix(26,-5,fold)} -20 17 39 28`);
      }else{
        n.b.innerHTML=vectorUse('lesson-prop-bundle',109);
        obj('b',rock,y,spin,tail);
      }
    }
    touch(meet+.025);
  }
  finishVisibility();
  function finishVisibility(){
    for(const [id,o] of Object.entries(n))if(!id.startsWith('arm'))o.toggleAttribute('hidden',!enabled.has(id));
  }
  function renderWrap2(){
    const catchAt=.405,sealAt=storyMoments.sealAt,collect=smooth(sc(p,catchAt,sealAt)),tail=1-.28*sc(p,.90,.984);
    const flare=smooth(sc(p,.025,.325)), curl=Math.sin(p*16)*(1-collect)+(effect==='wrap'?2.6*pull:0), dip=Math.sin(collect*Math.PI)*8;
    const paperPath=ks(p,[0,-1],[.11,-.87],[.28,-.43],[catchAt,.015],[.51,-.018],[sealAt,.07],[.72,.38],[.90,1],[1,1]);
    const rockPath=ks(p,[0,1],[.12,.94],[.28,.53],[catchAt,.015],[.51,-.018],[sealAt,.07],[.72,.38],[.90,1],[1,1]);
    const tilt=sign*ks(p,[0,19],[.27,-9],[catchAt,0],[.52,-13],[sealAt,-15],[.73,6],[.90,36],[1,39]);
    const lift=ks(p,[0,0],[.28,-8],[catchAt,0],[sealAt,-2],[.72,-11],[.9,0])+dip;
    const X=18+27*flare, Y=20+12*flare, bend=collect;
    const canopy=`M${mix(-X,-46,bend)} ${mix(Y,16,bend)} L${mix(-X,-40,bend)} ${mix(-Y+curl*2,-16,bend)} ${mix(-X*.50,-25,bend)} ${mix(-Y+curl*4,-31,bend)} ${mix(0,-4,bend)} ${mix(-Y+curl*5,-36,bend)} ${mix(X*.53,21,bend)} ${mix(-Y+curl*2,-32,bend)} ${mix(X,43,bend)} ${mix(-Y+7,-20,bend)} ${mix(X-2,47,bend)} ${mix(0,5,bend)} ${mix(X-4,39,bend)} ${mix(Y-3,28,bend)} ${mix(X*.4,20,bend)} ${mix(Y-4,37,bend)} ${mix(-X*.4,-19,bend)} ${mix(Y+3,37,bend)} ${mix(-X*.8,-42,bend)} ${mix(Y+2,27,bend)}Z`;
    if(p<.984){
      paper('paperBack',paperPath,lift,tilt,canopy);
      obj('a',rockPath,p<catchAt?-3:lift, p<catchAt?sign*ks(p,[0,31],[catchAt,0]):tilt,.93-.18*bend);
      if(p>=catchAt){
        const edge=mix(33,-36,bend);
        const front=`M-46 ${mix(Y,16,bend)} -40 ${mix(Y,-16,bend)} ${mix(-25,-25,bend)} ${edge+5} -4 ${edge} 21 ${edge+4} 43 ${mix(Y-2,-20,bend)} 47 ${mix(Y-1,5,bend)} 39 28 20 37 -19 37 -42 27Z`;
        paper('paperFront',paperPath,lift,tilt,front,`M-40 ${mix(Y,-16,bend)} -13 ${mix(Y,-5,bend)} 8 ${edge+20} 43 ${mix(Y-2,-20,bend)} M-13 ${mix(Y,-5,bend)} -20 ${mix(Y,17,bend)} 20 ${mix(Y+4,33,bend)} 39 28`);
      }
      // Once closed, keep drawing the same sheet and rotate and throw the bundle as a unit.
      if(p>=sealAt){
        enabled.delete('a');
        for(const id of ['paperBack','paperFront'])obj(id,paperPath,lift,tilt,tail);
      }
    }
    touch(catchAt+.025,4);
    finishVisibility();
  }
}
/* Render study. A/B/C share the identical production motion code. No data leaves this page. */
const modesPerf=['A','B','C','D'];
let renderMode='A', batchTask=null, compareMeter=false;
const svgNS='http://www.w3.org/2000/svg';
const pixels=["pass3-grain", "pass3-prop-rock", "pass3-prop-paper", "pass3-prop-bundle", "action-prop-scissors", "action-paper-top", "action-paper-bottom", "action-hand-rock", "action-hand-scissors", "action-hand-paper", "forge-half", "forge-broken", "forge-tip", "forge-pin"];
const registry=new Map(), decoded=new Map(), cold=new Map();
let lastGame=null,lastBench=null;
const rowsPerf=[];
const clockNow=()=>performance.now();
function prepareRegistry(){
  for(const id of pixels){
    const original=el(id), img=el('bitmap-'+id), alt=document.createElementNS(svgNS,'use');
    if(!original||!img)throw Error('Missing asset '+id);
    alt.setAttribute('href','#'+img.id);
    registry.set(id,{original,img,alt,nodes:[...original.childNodes]});
  }
}
function modeHasAsset(mode,id){return id==='pass3-grain'?mode!=='A':mode==='C'||mode==='D'}
function setRenderMode(next){
  if(!modesPerf.includes(next)||model.busy)return false;
  for(const [id,x] of registry){
    if(modeHasAsset(renderMode,id)!==modeHasAsset(next,id))x.original.replaceChildren(...(modeHasAsset(next,id)?[x.alt]:x.nodes));
  }
  if(renderMode!==next)seenAttrs=new WeakMap();
  renderMode=next;document.body.dataset.renderMode=next;
  if(el('perf-choices'))for(const b of el('perf-choices').children)b.setAttribute('aria-pressed',String(b.dataset.mode===next));
  return true;
}
async function predecode(mode){
  const at=clockNow();
  let coldCount=0;const waits=[];
  for(const [id,x] of registry)if(modeHasAsset(mode,id)){
    if(!decoded.has(id)){
      coldCount++;
      const img=new Image();img.src=x.img.getAttribute('href');
      const wait=typeof img.decode==='function'?img.decode().then(()=>true,()=>false):new Promise(resolve=>{
        if(img.complete)resolve(img.naturalWidth>0);else{img.onload=()=>resolve(true);img.onerror=()=>resolve(false);}
      });
      decoded.set(id,{img,wait});
    }
    waits.push(decoded.get(id).wait);
  }
  const result=await Promise.all(waits);
  const ms=clockNow()-at;
  if(coldCount||!cold.has(mode))cold.set(mode,{fresh:coldCount,ms,ok:result.every(Boolean)});
  return {ms,fresh:coldCount,ok:result.every(Boolean)};
}
// Fixed-size buffers; no paint/layout reads and no visible updates inside the measured function.
function newMeter(label,route){
  if(document.visibilityState!=='visible')return null;
  return {at:clockNow(),label,route,mode:renderMode,speed:compareState.speed,reaction:label==='game'?heroReaction.config.mode:'-',poseMs:label==='game'?heroReaction.config.duration:0,diag:label==='game'&&document.body.dataset.diagIdle==='true',hidden:false,n:0,ts:new Float64Array(400),cpu:new Float64Array(400)};
}
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible'){if(gameMeasure)gameMeasure.hidden=true;if(previewMeasure)previewMeasure.hidden=true;}
});
let gameMeasure=null,previewMeasure=null;
function addFrame(m,raf,start){
  if(!m||m.n>=m.ts.length)return;
  m.ts[m.n]=raf;m.cpu[m.n]=clockNow()-start;m.n++;
}
function percentile(values,q){
  if(!values.length)return 0;
  const sorted=values.slice().sort((a,b)=>a-b);
  return sorted[Math.max(0,Math.ceil(q*sorted.length)-1)];
}
function finishMeter(m){
  if(!m||m.hidden||m.n<3)return null;
  const times=Array.from(m.ts.subarray(0,m.n)), draw=Array.from(m.cpu.subarray(0,m.n));
  const dt=times.slice(1).map((t,i)=>t-times[i]).filter(v=>v>0);
  if(!dt.length)return null;
  const sum=dt.reduce((s,n)=>s+n,0);
  return {mode:m.mode,label:m.label,route:m.route,speed:m.speed,reaction:m.reaction,poseMs:m.poseMs,diag:m.diag,dt,draw,frames:dt.length,
    fps:1000*dt.length/sum,avg:sum/dt.length,p95:percentile(dt,.95),long:100*dt.filter(x=>x>33.4).length/dt.length,
    max:Math.max(...dt),ms:clockNow()-m.at,first:Math.max(0,times[0]-m.at),cpu95:percentile(draw,.95)};
}
function meterFrame(m,raf,draw){
  if(!m){draw();return;}
  const t=clockNow();draw();addFrame(m,raf,t);
}
let seenAttrs=new WeakMap();
function fastAttr(node,key,val){
  const value=String(val);
  let state=seenAttrs.get(node);
  if(!state){state=Object.create(null);seenAttrs.set(node,state);}
  // A/C may have updated the same node before a mode switch. The WeakMap is reset on each run.
  if(state[key]!==value){state[key]=value;node.setAttribute(key,value);}
}
function fastHidden(node,hidden){
  if(node.hasAttribute('hidden')!==hidden)node.toggleAttribute('hidden',hidden);
}
function fastOpacity(node,value){
  if(node.style.opacity!==value)node.style.opacity=value;
}
function fastPlace(node,x,y,angle,sx,sy){
  fastAttr(node,'transform',`translate(${x} ${y}) rotate(${angle}) scale(${sx} ${sy})`);
}

const drawParts=['b','paperBack','a','scissors','paperFront','frag0','frag1','tick'];
const partBit=Object.fromEntries(drawParts.map((n,i)=>[n,1<<i]));
function renderStoryFast(root,effect,p,geo,version){
  actionRig(root);
  const {S,T,C,scale,far,sign}=geo, n=root._parts;
  const early=version==='turn1';
  const near0=sign===1?1.03:far, near1=sign===1?far:1.03;
  const key=effect+':'+version;
  if(root.dataset.actionKey!==key){
    root.dataset.actionKey=key;
    n.a.innerHTML=vectorUse(actionArt('prop-'+(effect==='cut'?'paper':'rock')));
    n.b.innerHTML=effect==='wrap'?vectorUse(actionArt('prop-paper')):'';
    n.frag0.innerHTML=effect==='cut'?vectorUse('lesson-paper-top'):makeUse('forge-tip');
    n.frag1.innerHTML=effect==='cut'?vectorUse('lesson-paper-bottom'):makeUse('forge-tip');
  }
  // For both actors use actual X/Y launch and receiving points, not symmetric 2D offsets.
  const coord=(t,lift=0,offset=0)=>{
    const a=t<=0;
    const delta=launchCorrection(geo,p,t);
    return [mix(C[0],(a?S:T)[0],Math.abs(t))+offset*sign*scale+(delta?.[0]??0),
      mix(C[1],(a?S:T)[1],Math.abs(t))+lift*scale+(delta?.[1]??0)];
  };
  const depth=t=>t<=0?mix(.96,near0,-t):mix(.96,near1,t);
  const los=(a,b)=>Math.atan2(b[1]-a[1],Math.abs(b[0]-a[0]))*180/Math.PI;
  const incoming=los(S,C), exitAngle=los(C,T);
  let mask=0;
  const retreat=geo.retreat;
  const pull=retreat?retreat.amount(p):0;
  function obj(id,t,lift=0,rot=0,shape=1,ys=shape,offset=0,d=sign){
    const point=coord(t,lift,offset), s=depth(t)*scale*launchBloom(geo.launchGrow,p);
    const arriving=effect==='crush'?id==='a':effect==='cut'?id==='scissors':id==='b'||id==='paperBack'||id==='paperFront';
    if(geo.landing&&arriving&&t>0){
      const align=smooth(sc(t,.32,1));
      point[0]+=(geo.landing[0]-T[0])*align;point[1]+=(geo.landing[1]-T[1])*align;
    }

    if(pull&&id===geo.drawbackPart){
      point[0]+=retreat.x*pull;
      point[1]+=retreat.y*pull;
      if(effect==='wrap'){point[1]-=5*scale*pull;rot+=sign*15*pull;}
      else{rot-=sign*11*pull;}
    }
    mask|=partBit[id];fastPlace(n[id],...point,rot,s*shape*d,s*ys);
  }
  function blade(t,y,angle,opening,side=sign,scaleUp=1,offset=0,broken=false){
    obj('scissors',t,y,angle,scaleUp,scaleUp,offset,side);
    for(const [id,a,s] of [['arm0',opening,1],['arm1',-opening,-1]]){
      fastAttr(n[id],'transform',`rotate(${a}) scale(1 ${s})`);
      fastAttr(n[id].firstChild,'href','#'+(broken?'forge-broken':'forge-half'));
    }
  }
  function paper(id,t,lift,angle,baseShape,crease=''){
    obj(id,t,lift,angle);
    const paths=n[id].children;
    fastAttr(paths[0],'fill','url(#lesson-paper-tone)');fastAttr(paths[0],'stroke','#927c5f');fastAttr(paths[0],'stroke-width','1.55');fastAttr(paths[0],'stroke-linejoin','round');
    fastAttr(paths[0],'d',baseShape);fastAttr(paths[1],'d',baseShape);
    if(paths[2])fastAttr(paths[2],'d',crease);
  }
  function touch(p0,offset=0){
    const a=sc(p,p0,p0+.095);
    if(p>=p0&&a<1){
      obj('tick',0,0,0,1,1,offset);
      fastOpacity(n.tick,String(.55*(1-a)));
      fastAttr(n.tick.firstChild,'d',`M9 -12l${5+15*a} -8m-14 30 10 6`);
    }
  }
  if(effect==='crush'){
    const hit=storyMoments.breakAt, crack=sc(p,hit,.82);
    const rock=ks(p,[0,-1],[.08,-.97],[.24,-.63],[hit,-.17],[.54,.18],[.71,.63],[.88,1],[1,1]);
    const enemy=ks(p,[0,1],[.09,.97],[.26,.64],[hit,.10],[.54,.20],[.78,.36],[1,.42]);
    const rsize=p<.88?1:mix(1,.58,sc(p,.88,.99));
    if(p<.99)obj('a',rock,ks(p,[0,0],[.2,-6],[hit,-4],[.8,0],[1,0]),sign*ks(p,[0,-24],[hit,6],[.88,47],[1,50]),rsize);
    if(p<.91){
      const broken=p>=hit;
      const recoil=smooth(sc(p,hit,hit+.16));
      const bladeAng=p<hit?sign*(early?mix(-exitAngle,-incoming,sc(p,.02,hit)):mix(exitAngle,exitAngle*.22,sc(p,.02,hit))):sign*((early?-incoming:exitAngle*.22)+109*recoil);
      // Pivot trails the blade tips. Their gaps come from the impact, not a detached cut.
      blade(enemy,ks(p,[0,0],[.23,7],[hit,0],[.88,early?31:38]),bladeAng,broken?mix(5,31,crack):mix(16,4,sc(p,.2,hit))-(geo.grind?2.3*attackTempo.resistance(p):0),-sign,.83,12+(early?0:14*recoil),broken);
      if(broken){
        const sweep=early?24:43;
        const deflect=early?crack:ease(sc(p,hit,.70));
        obj('frag0',enemy,(-sweep*deflect)-2,-sign*(8+128*deflect),.83,.83,12-38*crack,-sign);
        obj('frag1',enemy,(early?26:31)*deflect+2,sign*(8+152*deflect),.83,.83,12-52*crack,-sign);
      }
    }
    fastOpacity(n.scissors,String(1-sc(p,.77,.91)));
    fastOpacity(n.frag0,String(1-sc(p,.75,.91)));fastOpacity(n.frag1,String(1-sc(p,.75,.91)));
    touch(hit);
  }else if(effect==='cut'){
    const slice=storyMoments.sliceAt(early), cut=sc(p,slice,slice+storyMoments.sliceSpan(early)), sk=sc(p,slice+(early?.05:.036),.87);
    const t=ks(p,[0,-1],[.13,-.94],[.25,-.77],[slice,-.20],[slice+.085,.14],[.72,.60],[.88,1]);
    const r=ks(p,[0,1],[.12,.95],[.26,.64],[slice,.04],[1,.03]);
    if(cut<storyMoments.parted){
      const stretch=.72+.27*smooth(sc(p,.06,.39));
      obj('a',r,ks(p,[0,0],[.2,-13],[slice,-1]),sign*ks(p,[0,22],[.2,-23],[slice,3]),stretch,1,0,-sign);
    }else if(p<.89){
      // Split faces share the original outline. Bend and kick along the cut, then separate.
      const bend=early?smooth(sk):ease(sk), fly=early?1:1.18;
      obj('frag0',r+.22*sk,-2-29*fly*bend,-sign*(4+36*bend),1-.06*sk,1,18*sk);
      obj('frag1',r+.32*sk,2+27*fly*bend,sign*(1+32*bend),1-.11*sk,1,-13*sk);
    }
    fastOpacity(n.frag0,String(1-sc(p,.77,.89)));fastOpacity(n.frag1,String(1-sc(p,.77,.89)));
    if(p<.985)blade(t,ks(p,[0,0],[.22,4],[slice,-3],[.80,-2],[1,0]),sign*ks(p,[0,incoming+10],[slice,3],[.72,exitAngle]),mix(26,1,smooth(cut)),sign,p<.88?1:mix(1,.62,sc(p,.88,.984)),-3);
    fastOpacity(n.scissors,'1');touch(slice+.045,11);
  }else{
    if(!early){renderWrap2();return}
    const meet=.405, foldEnd=storyMoments.earlySealAt;
    const fold=smooth(sc(p,meet,foldEnd));
    const spin=sign*ks(p,[0,0],[meet,0],[foldEnd,-14],[.89,50],[1,56]);
    const rock=ks(p,[0,1],[.12,.93],[.29,.51],[meet,.015],[foldEnd,.095],[.79,.68],[.90,1],[1,1]);
    const sheet=ks(p,[0,-1],[.10,-.86],[.27,-.47],[meet,.015]);
    const spread=smooth(sc(p,.04,.34));
    if(p<.966){
      const down=p>meet&&p<foldEnd?Math.sin(sc(p,meet,foldEnd)*Math.PI)*8:0;
      const tuck=mix(-1,-34,fold);
      const y=p>foldEnd?ks(p,[foldEnd,0],[.72,-9],[.90,0]):down;
      const tail=1-.32*sc(p,.9,.966);
      if(p<meet){
        const wave=Math.sin(p*17)*5*(1-spread*.6), wx=16+29*spread, wy=21+10*spread;
        paper('paperBack',sheet,-8*spread,sign*ks(p,[0,21],[.27,-12],[meet,0]),
          `M${-wx} ${wy} Q${-wx-1} ${wave} ${-wx+1} ${-wy} Q0 ${-wy+wave*2} ${wx} ${-wy+5} L${wx-3} ${wy-3} Q0 ${wy+wave} ${-wx} ${wy}Z`);
        obj('a',rock,-4,sign*ks(p,[0,35],[meet,0]),.93);
      }else if(p<foldEnd){
        paper('paperBack',rock,y,spin,`M-46 26 -42 ${mix(-26,-16,fold)} -25 ${mix(-32,-31,fold)} -4 -36 21 -32 43 -20 47 5 39 28 20 37 -19 37 -42 27Z`);
        obj('a',rock,y,spin,.91-.16*fold);
        paper('paperFront',rock,y,spin,`M-46 26 Q-22 34 -19 37H20L39 28 47 5 43 ${mix(12,-20,fold)} Q25 ${tuck+9} ${mix(14,-4,fold)} ${tuck} L${mix(-4,-25,fold)} ${tuck+4} -40 ${mix(26,-16,fold)}Z`,`M-40 ${mix(26,-16,fold)} -13 ${mix(26,-5,fold)} 8 ${mix(22,-15,fold)} 41 ${mix(16,-20,fold)} M-13 ${mix(26,-5,fold)} -20 17 39 28`);
      }else{
        n.b.innerHTML=vectorUse('lesson-prop-bundle',109);
        obj('b',rock,y,spin,tail);
      }
    }
    touch(meet+.025);
  }
  finishVisibility();
  function finishVisibility(){
    for(const id of drawParts)fastHidden(n[id],!(mask&partBit[id]));
  }
  function renderWrap2(){
    const catchAt=.405,sealAt=storyMoments.sealAt,collect=smooth(sc(p,catchAt,sealAt)),tail=1-.28*sc(p,.90,.984);
    const flare=smooth(sc(p,.025,.325)), curl=Math.sin(p*16)*(1-collect)+(effect==='wrap'?2.6*pull:0), dip=Math.sin(collect*Math.PI)*8;
    const paperPath=ks(p,[0,-1],[.11,-.87],[.28,-.43],[catchAt,.015],[.51,-.018],[sealAt,.07],[.72,.38],[.90,1],[1,1]);
    const rockPath=ks(p,[0,1],[.12,.94],[.28,.53],[catchAt,.015],[.51,-.018],[sealAt,.07],[.72,.38],[.90,1],[1,1]);
    const tilt=sign*ks(p,[0,19],[.27,-9],[catchAt,0],[.52,-13],[sealAt,-15],[.73,6],[.90,36],[1,39]);
    const lift=ks(p,[0,0],[.28,-8],[catchAt,0],[sealAt,-2],[.72,-11],[.9,0])+dip;
    const X=18+27*flare, Y=20+12*flare, bend=collect;
    const canopy=`M${mix(-X,-46,bend)} ${mix(Y,16,bend)} L${mix(-X,-40,bend)} ${mix(-Y+curl*2,-16,bend)} ${mix(-X*.50,-25,bend)} ${mix(-Y+curl*4,-31,bend)} ${mix(0,-4,bend)} ${mix(-Y+curl*5,-36,bend)} ${mix(X*.53,21,bend)} ${mix(-Y+curl*2,-32,bend)} ${mix(X,43,bend)} ${mix(-Y+7,-20,bend)} ${mix(X-2,47,bend)} ${mix(0,5,bend)} ${mix(X-4,39,bend)} ${mix(Y-3,28,bend)} ${mix(X*.4,20,bend)} ${mix(Y-4,37,bend)} ${mix(-X*.4,-19,bend)} ${mix(Y+3,37,bend)} ${mix(-X*.8,-42,bend)} ${mix(Y+2,27,bend)}Z`;
    if(p<.984){
      paper('paperBack',paperPath,lift,tilt,canopy);
      obj('a',rockPath,p<catchAt?-3:lift, p<catchAt?sign*ks(p,[0,31],[catchAt,0]):tilt,.93-.18*bend);
      if(p>=catchAt){
        const edge=mix(33,-36,bend);
        const front=`M-46 ${mix(Y,16,bend)} -40 ${mix(Y,-16,bend)} ${mix(-25,-25,bend)} ${edge+5} -4 ${edge} 21 ${edge+4} 43 ${mix(Y-2,-20,bend)} 47 ${mix(Y-1,5,bend)} 39 28 20 37 -19 37 -42 27Z`;
        paper('paperFront',paperPath,lift,tilt,front,`M-40 ${mix(Y,-16,bend)} -13 ${mix(Y,-5,bend)} 8 ${edge+20} 43 ${mix(Y-2,-20,bend)} M-13 ${mix(Y,-5,bend)} -20 ${mix(Y,17,bend)} 20 ${mix(Y+4,33,bend)} 39 28`);
      }
      // Once closed, keep drawing the same sheet and rotate and throw the bundle as a unit.
      if(p>=sealAt){
        mask&=~partBit.a;
        for(const id of ['paperBack','paperFront'])obj(id,paperPath,lift,tilt,tail);
      }
    }
    touch(catchAt+.025,4);
    finishVisibility();
  }
}

function animate(left,right,round,done,preview){
  if(!actionBattle()||round.outcome==='tie')return animateLegacy(left,right,round,done,preview);
  const meter=compareMeter?newMeter('game',round.effect+' / '+round.outcome):null;
  gameMeasure=meter;
  const renderStep=renderMode==='D'?renderStoryFast:renderStory;
  const width=arena.clientWidth,height=arena.clientHeight;
  const unit=Math.min(width/640,height/220)||1;
  const w=width/unit,h=height/unit;
  const at=(x,y)=>[320+(x-.5)*w,110+(y-.5)*h];
  const short=matchMedia('(max-height:330px) and (orientation:landscape)').matches;
  const foreY=(short?.72:.71)-.19*.12;
  const stage=stageLayout();
  const leftAnchor=at(...heroStagePoint(...(stage.heroImpact||[.245+compareState.heroPosition/100,foreY]))),rightAnchor=at(...forestActors.impactAnchor(stage));
  const mid=at(...stage.contact);
  const scale=Math.min(compareState.attack/100,w/258,h/158);
  const sign=round.outcome==='win'?1:-1, key=round.effect;
  const timing=tuningGame.attack(key), speed=compareState.speed/100;
  const clock=attackTempo.clock(timing.motion),duration=timing.duration/speed;
  const geo=storyGeometry(leftAnchor,rightAnchor,mid,scale,mix(.86,.56,(compareState.depth-70)/90),sign);
  if(sign<0)geo.landing=heroArrival(at,mid,scale,key);
  const free=timing.free;
  const contact={crush:.41,cut:visual==='turn1'?.44:.47,wrap:.405}[key];
  const impact={crush:.88,cut:.88,wrap:.90}[key];
  // Predict arrival from the exact existing material clock for signed audio
  // offsets. This never drives hit/reaction or changes the attack clock.
  let low=0,high=1;
  if(!free)for(let i=0;i<24;i++){
    const mid=(low+high)/2;
    if(clock(mid)<impact)low=mid;else high=mid;
  }
  const impactMs=duration*(free?free.hit/free.total:(low+high)/2);
  const layer=free?attackLayers.get(timing.motion):el('story-game');
  const prior=Object.fromEntries(['p1','p2','clash','shot'].map(id=>[id,el(id).hasAttribute('hidden')]));
  for(const id of Object.keys(prior))el(id).setAttribute('hidden','');
  fx.removeAttribute('hidden');arena.dataset.effect=key;
  let leadIn={lead:0,offsets:null};
  if(compareState.launchVersion!=='base'){
    // Prepare the real props' p=0 transforms outside the painted frame.
    // Free attacks start at the hand ports. Their offset cancels the
    // provisional anchor, so no hidden legacy render or SVG matrix read is needed.
    if(!free)renderStep(layer,key,0,geo,visual);
    const ids=key==='crush'?['a','scissors']:key==='cut'?['scissors','a']:['paperBack','a'];
    const starts=free?[[0,0],[0,0]]:ids.map(id=>{
      const m=layer._parts[id].transform.baseVal.getItem(0).matrix;
      return [m.e,m.f];
    });
    if(free)geo.freeLaunch=starts.slice();
    if(sign<0)starts.reverse();
    leadIn=handScene.begin(left,right,width,height,unit,[leftAnchor,rightAnchor],starts,mid,preview);
    geo.launchGrow=leadIn.bloom;
    geo.launchOffsets=sign===1?leadIn.offsets:[...leadIn.offsets].reverse();
  }else layer.removeAttribute('hidden');
  if(timing.motion==='G04'||timing.motion==='P04'){
    const origin=geo.launchOffsets?.[0];
    geo.retreat=attackTempo.retreat(timing.motion,geo.C[0]-geo.S[0]-(origin?.[0]??0),geo.C[1]-geo.S[1]-(origin?.[1]??0));
    geo.drawbackPart=key==='wrap'?'paperBack':'a';
    geo.grind=key==='crush';
  }
  const freeRig=free?freeAttackRig(geo):null;
  if(free)seenAttrs=new WeakMap();
  let launched=false,began=false,hit=false,finished=false,started=performance.now(),phase='';
  function finish(){
    if(finished)return;
    finished=true;clearTimeout(watchdog);
    fx.setAttribute('hidden','');layer.setAttribute('hidden','');
    if(free){
      for(const id of drawParts)fastOpacity(layer._parts[id],'');
      seenAttrs=new WeakMap();
    }
    for(const [id,was] of Object.entries(prior))el(id).toggleAttribute('hidden',was);
    el('heroF').classList.remove('hero-hit');el('foeF').classList.remove('foe-hit','foe-leave');
    arena.dataset.phase='ready';handScene.reset();forestActors.clearCast();
    const measured=finishMeter(meter);gameMeasure=null;
    done();if(measured)rememberMeasure(measured,false);
  }
  const prep=leadIn.lead/speed;
  const watchdog=setTimeout(finish,duration+prep+310);
  function draw(now,isRAF=false){
    if(finished)return;
    const tick=meter&&isRAF?clockNow():0;
    const ms=now-started-prep;
    if(leadIn.lead)handScene.draw((now-started)*speed);
    if(ms<0){if(meter&&isRAF)addFrame(meter,now,tick);requestAnimationFrame(frame);return;}
    if(!launched){launched=true;roundRecap.launched();}
    const elapsed=clamp(ms/duration), p=clock(elapsed);
    if(layer.hasAttribute('hidden'))layer.removeAttribute('hidden');
    const time=free?elapsed*free.total:p;
    if(!hit)roundRecap.beforeImpact(impactMs-ms);
    if(free)renderAttackFree(layer,timing.motion,time,freeRig);
    else renderStep(layer,key,p,geo,visual);
    const next=free?(time<free.meet?'approach':time<free.pass?'contact':'pass'):p<contact?'approach':p<(key==='wrap'?.63:.54)?'contact':'pass';
    const hitAt=free?.hit??impact, cueAt=free?.cue??decisionAt(key,visual==='turn1');
    if(next!==phase){phase=next;arena.dataset.phase=phase}
    if(layer.dataset.direction!==String(sign))layer.dataset.direction=String(sign);
    if(time>=cueAt&&!began){
      began=true;if(time<hitAt)battleSound.decisive(key);
    }
    if(time>=hitAt&&!hit){
      hit=true;forestActors.clearCast();
      const shown=roundRecap.impact(round.outcome);
      if(sign<0&&!shown)el('heroF').classList.add('hero-hit');
    }
    if(meter&&isRAF)addFrame(meter,now,tick);
    if(elapsed<1)requestAnimationFrame(frame);else finish();
  }
  const frame=now=>draw(now,true);
  draw(started);
}
