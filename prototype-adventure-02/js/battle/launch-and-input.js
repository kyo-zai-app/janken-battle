// Trial 02: a single shared launch instant, followed by the unshortened battle.
// Step 3 folds the actual command buttons. No clones, no hit boxes during motion.
// A round's opening releases the busy state through its completion callback.
const foldTiming={close:326,open:235,short:85};
const arenaFold=(()=>{
 let state=null,pending=0,serial=0;
 const parent=el('choices');
 function measure(s){
   const railX=parent.offsetLeft,railY=parent.offsetTop;
   const w=arena.clientWidth,h=arena.clientHeight;
   const [x,y]=stageLayout().pile;
   const slot=[w*x,h*y],tw=clamp(w*.067,43,66),th=clamp(h*.055,22,37);
   s.items.forEach((v,i)=>{
     const b=v.b, bw=b.offsetWidth||1,bh=b.offsetHeight||1;
     v.dx=slot[0]-(railX+b.offsetLeft+bw/2)+(i-2)*8;
     v.dy=slot[1]-(railY+b.offsetTop+bh/2)+(i-2)*5;
     v.sx=tw/bw;v.sy=th/bh;
   });
 }
 function clearCard(b){
   for(const k of ['transform','z-index','--back','border-color','outline','box-shadow'])b.style.removeProperty(k);
 }
 function paint(s,u){
   s.amount=u;
   for(const [i,v] of s.items.entries()){
     const b=v.b;
     const lag=i===2?.07:i*.038;
     const q=smooth(clamp((u-lag)/(1-lag))),arc=Math.sin(Math.PI*q);
     const chosen=i===2;
     const press=chosen&&s.phase==='closing'?.035*Math.sin(Math.PI*sc(u,0,.19))*(u<.19?1:0):0;
     const x=v.dx*q,y=v.dy*q+(11+5*i)*arc;
     const a=[-17,-5,8][i]*Math.min(1,q/.7)+arc*(i-1)*8;
     b.style.transform=`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${a.toFixed(2)}deg) scale(${(mix(1,v.sx,q)+press).toFixed(4)},${(mix(1,v.sy,q)*(1-.19*arc)-press).toFixed(4)})`;
     b.style.setProperty('--back',String(smooth(sc(q,.46,.86))));
     if(q>.77&&!v.wood){
       v.wood=true;b.style.borderColor='#6f4e33';b.style.boxShadow='0 8px 0 #715536,0 13px 18px #3f311a65';
     }else if(q<=.77&&v.wood){
       v.wood=false;b.style.removeProperty('border-color');b.style.removeProperty('box-shadow');
     }
   }
 }
 function animate(s,phase,total,then){
   const token=++serial;cancelAnimationFrame(pending);
   s.phase=parent.dataset.fold=phase;
   const began=performance.now();
   function frame(now){
     if(state!==s||serial!==token)return;
     const t=clamp((now-began)/total);
     paint(s,phase==='closing'?t:1-t);
     if(t<1){pending=requestAnimationFrame(frame);return}
     pending=0;then();
   }
   frame(began);
 }
 function start(hand,speed){
   reset();
   const ordered=[...pickButtons].sort((a,b)=>(a.dataset.hand===hand)-(b.dataset.hand===hand));
   const s=state={items:ordered.map(b=>({b,wood:false})),amount:0,speed,phase:'closing'};
   measure(s);
   for(const [i,{b}] of s.items.entries()){b.style.zIndex=String(i+1);b.style.outline='none'}
   animate(s,'closing',foldTiming.close/speed,()=>{
     s.phase=parent.dataset.fold='stored';
   });
 }
 function open(done){
   if(!state){done();return}
   const s=state;
   animate(s,'opening',foldTiming.open,()=>{
     reset();done();
   });
 }
 function reset(){
   ++serial;cancelAnimationFrame(pending);pending=0;state=null;delete parent.dataset.fold;
   for(const b of pickButtons)clearCard(b);
 }
 if(typeof ResizeObserver==='function')new ResizeObserver(()=>{
   if(state){measure(state);paint(state,state.amount)}
 }).observe(arena);
 // Do not synthesize or queue clicks that began while the board was locked.
 // Existing busy guard and native disabled buttons cover keyboard too.
 return {reset,start,open,inspect:()=>state?{phase:state.phase,amount:state.amount}:null};
})();

const launchStyle={
 draft:{lead:520,hold:155,constraint:1,clearFaces:false},
 ribbon:{lead:460,hold:136,constraint:.84,clearFaces:true},
 sprout:{lead:tuning.summonLead,hold:136,constraint:.84,clearFaces:true,bloom:true}
};
const launchProfiles={
 rock:{pull:19,thrust:9,arc:2,lean:55,recoil:11,prep:.27,hit:.87},
 scissors:{pull:11,thrust:8,arc:3,lean:90,recoil:5,prep:.47,hit:.92},
 paper:{pull:13,thrust:10,arc:19,lean:43,recoil:4,prep:.31,hit:.82}
};
const aimPositions=[-.09,.07,.23];
const handScene=(()=>{
 const node=el('launch-hands');
 const sides=['left','right'].map(k=>{
   const root=el('launch-'+k);return {root,art:root.querySelector('.launch-art'),use:root.querySelector('use'),
     tag:root.querySelector('.launch-label'),mark:root.querySelector('.launch-mark')};
 });
 const smoothStep=(t)=>{const v=clamp(t);return v*v*(3-2*v)};
 const two=(x,y,a)=>[mix(x[0],y[0],a),mix(x[1],y[1],a)];
 const fmt=n=>Math.round(n*100)/100;
 const point=(a,b)=>({x:b[0]-a[0],y:b[1]-a[1]});
 const entryDelay=(hand,i)=>i?0:hand==='paper'?146:103;
 let active=null;
 function getPreview(unit){
   if(compareState.launchVersion==='base'||model.mode!=='see')return null;
   const rect=el('foeBadge').querySelector('svg').getBoundingClientRect();
   const stage=arena.getBoundingClientRect();
   return {point:[320+(rect.left+rect.width/2-(stage.left+stage.width/2))/unit,
       110+(rect.top+rect.height/2-(stage.top+stage.height/2))/unit],size:Math.min(rect.width/100,rect.height/84)/unit};
 }
 function begin(left,right,width,height,unit,anchors,starts,mid,preview){
   if(compareState.launchVersion==='base')return {lead:0,offsets:null};
   const variant=launchStyle[compareState.launchVersion], ratio=Math.min(1,height/405);
   const position=aimPositions[compareState.launchPosition];
   const origin=sides.map((slot,i)=>{
     const material=starts[i],hand=i?right:left,style=launchProfiles[hand];
     const stage=stageLayout();
     const [baseX,baseY,k]=i?stage.rival:stage.own;
     const [x,y]=i?[baseX,baseY]:heroStagePoint(baseX,baseY);
     const center=[320+(x-.5)*width/unit,110+(y-.5)*height/unit];
     const d=point(center,mid),dist=Math.hypot(d.x,d.y)||1,axis=[d.x/dist,d.y/dist];
     const scale=Math.min(i?.93:1.24,(i?.205:.24)*height/unit/84,(i?.147:.17)*width/unit/100)*k;
     const front=scale*(hand==='scissors'?36:hand==='paper'?30:27)+7;
     const port=[center[0]+axis[0]*front,center[1]+axis[1]*front];
     const dir=i?-1:1;
     const entry=i&&preview?preview.point:[center[0]-axis[0]*11*ratio,center[1]+6*ratio];
     const initialScale=i&&preview?clamp(preview.size,.32,scale):scale*.68;
     use(slot.use,icon(hand,i?'palm':'back'));
     slot.root.style.opacity='1';slot.mark.style.opacity='0';
     return {slot,hand,style,axis,port,center,dir,entry,initialScale,scale,ratio,i,delay:entryDelay(hand,i)};
   });
   const clock=tuningGame.summon();
   for(const o of origin)o.summon=battleSummon.install(o.slot,clock.mode);
   active={origin,variant,first:preview!==null,clock,fxDone:!clock.extra,fxEnd:battleSummon.authoredEnd(clock.extra,origin[0].delay)};
   node.dataset.summon=clock.mode;
   node.removeAttribute('hidden');
   arena.dataset.phase='hands';draw(0);
   return {lead:clock.duration,bloom:variant.bloom===true,offsets:origin.map((o,i)=>[o.port[0]-starts[i][0],o.port[1]-starts[i][1]])};
 }
 // Preserve the original path, easing, poses and recoil; change only which
 // independent clock samples them. The two lanes keep their authored offsets.
 function pose(o,variant,mode,extra,t,delay){
   const {style,axis,center,dir,ratio:r,i}=o, q=t/variant.lead;
   const entryEase=smoothStep((t-delay)/(i?166:174));
   const power=r*variant.constraint;
   const prep=smoothStep((q-style.prep)/(style.hit-style.prep));
   const push=smoothStep((q-style.hit)/(1-style.hit));
   const after=smoothStep((t-variant.lead)/154);
   const along=power*(-style.pull*prep*(1-push)-style.recoil*after);
   const arch=power*(o.hand==='paper'?style.arc*Math.sin(Math.PI*clamp((q-.34)/.66)):style.arc*prep*(1-push));
   const c=two(o.entry,center,entryEase);
   const aim=Math.atan2(axis[1],axis[0])*180/Math.PI+(dir===1?0:-180);
   const rotate=dir*(style.lean*push-style.pull*.57*prep*(1-push)-7*after)+aim*push;
   const swell=extra?Math.sin(Math.PI*clamp((t-delay)/157))*(mode==='seal'?.28:mode==='gust'?.13:.16):0;
   const s=mix(o.initialScale,o.scale,entryEase)*(1+.047*push*(1-after)+swell);
   const x=c[0]+axis[0]*along-axis[1]*arch,y=c[1]+axis[1]*along+axis[0]*arch;
   return {place:`translate(${fmt(x)} ${fmt(y)}) scale(${fmt(s)})`,rotate};
 }
 function draw(ms){
   if(!active)return;
   const {origin,variant,first,clock}=active;
   const {mode,extra,fx,handStart,handTime,duration}=clock;
   const sinceRelease=ms-duration;
   if(sinceRelease>246){clear();return;}
   const t=variant.lead*clamp((ms-handStart)/handTime)+Math.max(0,sinceRelease);
   // If the spell outlasts preparation, hold the completed pose, with
   // neither the release flash nor recoil firing before the actual shot.
   const fxTime=!active.fxDone&&ms<fx?active.fxEnd*ms/fx:null;
   for(const o of origin){
     const {slot,dir,i,delay}=o;
     const hand=pose(o,variant,mode,extra,t,delay);
     slot.root.setAttribute('transform',hand.place);
     const twist=extra?dir*(mode==='gust'?-26:mode==='mist'?-12:8)*(1-smoothStep((t-delay)/184)):0;
     slot.art.setAttribute('transform',`rotate(${fmt(hand.rotate+twist)})`);
     const intro=i?(first&&mode==='plain'&&handStart===0?1:smoothStep(t/(first?75:95))):smoothStep((t-delay)/104);
     const revealed=ms<handStart?0:intro;
     slot.root.style.opacity=String(revealed*(1-smoothStep((sinceRelease-60)/186)));
     slot.tag.style.opacity=String(smoothStep((t-32)/105));
     const flash=clamp(sinceRelease/105);
     slot.mark.style.opacity=sinceRelease>=0?String((1-flash)*.92):'0';
     slot.mark.setAttribute('transform',`translate(${dir*(26+flash*14)} -12)`);
     if(fxTime!==null){
       const p=pose(o,variant,mode,extra,Math.max(0,fxTime-extra),delay);
       battleSummon.draw(o.summon,mode,fxTime,variant.lead+extra,extra,dir,delay,p.place);
     }else if(!active.fxDone)battleSummon.clear(o.summon);
   }
   if(fxTime===null)active.fxDone=true;
 }
 function clear(){
   node.setAttribute('hidden','');active=null;
 }
 function reset(){clear()}
 return {begin,draw,clear,reset,getPreview};
})();
function launchCorrection(geo,p,t){
 const delta=geo.launchOffsets?.[t<=0?0:1];if(!delta||p>=.40)return null;
 const k=1-smooth(sc(p,0,.40));
 return [delta[0]*k,delta[1]*k];
}

// Start small at the fingertip and gain full size well before collision.
function launchBloom(enabled,p){return enabled?.60+.40*smooth(sc(p,0,.11)):1;}

const poses=['crush','cut','wrap','tie'];
const fxNodes=Object.fromEntries(['p1','p2','a1','a2','clash','shot','shotProp','burst','heavy','crushed','paperA','paperB','snip','wrapLeft','wrapRight','wraprock','tieA','tieB','puff',...poses].map(x=>[x,el(x)]));
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const mix=(a,b,q)=>a+(b-a)*q;
const ease=q=>1-(1-q)*(1-q);
function transform(node,x=0,y=0,r=0,sx=1,sy=sx){
  node.setAttribute('transform',`translate(${x} ${y}) rotate(${r}) scale(${sx} ${sy})`);
}
function renderContact(effect,p,from){
  const n=fxNodes, wave=Math.sin(p*Math.PI);
  n.burst.setAttribute('r',String(36+65*ease(p)));n.burst.style.opacity=String(Math.max(.0,.72-p*1.2));
  if(effect!=='tie'){
    contactRig(el('material-contact'),effect,visual,p,from);
  }else{
    const k=ease(clamp(p*1.55)), fade=Math.max(0,1-p*1.75);
    transform(n.tieA,-33*(1-k),-9*(1-k),-24*p,1-.39*k);
    const tieSize=1-.39*k; transform(n.tieB,33*(1-k),9*(1-k),24*p,actionBattle()&&model.opponent==='scissors'?-tieSize:tieSize,tieSize);
    n.tieA.style.opacity=n.tieB.style.opacity=String(fade);
    transform(n.puff,0,1,0,.42+1.15*k);n.puff.style.opacity=String(Math.sin(Math.PI*clamp(p+.05)));
  }
}
function animateLegacy(left,right,round,done,preview){
  const meter=compareMeter?newMeter('game',round.effect+' / '+round.outcome):null;
  gameMeasure=meter;

  const n=fxNodes,from=round.outcome==='win'?1:-1;
  const width=arena.clientWidth,height=arena.clientHeight;
  // The SVG uses xMidYMid meet. Convert actual stage anchors into that coordinate system.
  const unit=Math.min(width/640,height/220)||1;
  const w=width/unit,h=height/unit;
  const at=(x,y)=>[320+(x-.5)*w,110+(y-.5)*h];
  // Anchors follow the actors rather than the viewport or the button rail.
  const short=matchMedia('(max-height:330px) and (orientation:landscape)').matches;
  const foreY=(short?.72:.71)-.19*.12;
  const stage=stageLayout();
  const leftAnchor=at(...heroStagePoint(...(stage.heroImpact||[.245+compareState.heroPosition/100,foreY]))),rightAnchor=at(...forestActors.impactAnchor(stage));
  const mid=at(...stage.contact);
  const scale=Math.min(compareState.attack/100,w/258,h/158);
  const farScale=mix(.86,.56,(compareState.depth-70)/90);
  const lossTarget=round.outcome==='loss'?heroArrival(at,mid,scale,round.effect):null;
  const reach=Math.min(35,18*scale);
  transform(n.clash,mid[0],mid[1],0,scale);
  const leadIn=handScene.begin(left,right,width,height,unit,[leftAnchor,rightAnchor],[leftAnchor,rightAnchor],mid,preview);
  const contact=330,pass=735,hit=910, speed=compareState.speed/100;
  // Keep the complete 405ms contact animation and shield cue. Cut only the
  // 400ms legacy pass (no projectile, impact, or other visual event in ties).
  const legacyDuration=1135;
  const duration=round.outcome==='tie'&&compareState.tieTail==='short'?pass:legacyDuration;
  const bridge=(point,i,a)=>leadIn.offsets?point.map((v,j)=>v+leadIn.offsets[i][j]*(1-smooth(sc(a,0,.94)))):point;
  let started=performance.now(),phase='',launched=false,didHit=false,finished=false,lastClash=false;
  fx.removeAttribute("hidden");
  use(n.a1,'prop-'+left);use(n.a2,'prop-'+right);
  use(n.tieA,'prop-'+left);use(n.tieB,'prop-'+right);
  if(round.winner)use(n.shotProp,'prop-'+(round.effect==='wrap'?'bundle':round.winner));
  for(const key of poses)n[key].toggleAttribute('hidden',key!==round.effect);
  function mode(next){
    if(next===phase)return;
    phase=next;arena.dataset.phase=phase;arena.dataset.effect=round.effect;
    n.p1.toggleAttribute('hidden',phase!=='approach');n.p2.toggleAttribute('hidden',phase!=='approach');
    el('material-contact').toggleAttribute('hidden',round.effect==='tie');
    n.clash.toggleAttribute('hidden',phase!=='contact');
    n.shot.toggleAttribute('hidden',phase!=='pass'||round.outcome==='tie');
  }
  function finish(){
    if(finished)return;
    finished=true;clearTimeout(watchdog);fx.setAttribute("hidden","");
    el('heroF').classList.remove('hero-hit');el('foeF').classList.remove('foe-hit','foe-leave');
    arena.dataset.phase='ready';handScene.reset();forestActors.clearCast();
    const measured=finishMeter(meter);gameMeasure=null;
    done();if(measured)rememberMeasure(measured,false);
  }
  const watchdog=setTimeout(finish,(duration+leadIn.lead)/speed+280);
  function render(now,isRAF=false){
    if(finished)return;
    const tick=meter&&isRAF?clockNow():0;
    const clock=(now-started)*speed;
    if(leadIn.lead)handScene.draw(clock);
    if(clock<leadIn.lead){
      n.p1.setAttribute('hidden','');n.p2.setAttribute('hidden','');
      n.clash.setAttribute('hidden','');n.shot.setAttribute('hidden','');
      if(meter&&isRAF)addFrame(meter,now,tick);requestAnimationFrame(frame);return;
    }
    if(!launched){launched=true;roundRecap.launched();}
    const t=clamp(clock-leadIn.lead,0,duration);
    roundRecap.beforeImpact(((round.outcome==='tie'?contact:hit)-t)/speed);
    if(t<contact){
      mode('approach');
      const bloom=launchBloom(leadIn.bloom,t/legacyDuration);
      const a=ease(t/contact), lift=11*Math.sin(Math.PI*a);
      transform(n.p1,...bridge([mix(leftAnchor[0],mid[0]-reach,a),mix(leftAnchor[1],mid[1],a)-lift],0,a),-17*(1-a),mix(1.04,.88,a)*scale*bloom);
      const foeSize=mix(farScale,.88,a)*scale*bloom;
      transform(n.p2,...bridge([mix(rightAnchor[0],mid[0]+reach,a),mix(rightAnchor[1],mid[1],a)+lift],1,a),17*(1-a),actionBattle()&&right==='scissors'?-foeSize:foeSize,foeSize);
    }else if(t<pass){
      mode('contact');
      if(!lastClash){lastClash=true;if(round.outcome==='tie')roundRecap.tie();else if(t<hit)battleSound.decisive(round.effect)}
      renderContact(round.effect,(t-contact)/(pass-contact),from);
    }else if(duration!==pass){
      mode('pass');
      if(!lastClash){lastClash=true;if(round.outcome==='tie')roundRecap.tie();else if(t<hit)battleSound.decisive(round.effect)}
      const q=clamp((t-pass)/(hit-pass)),travel=ease(q);
      const target=from===1?rightAnchor:lossTarget??leftAnchor;
      transform(n.shot,mix(mid[0],target[0],travel),mix(mid[1],target[1],travel)+(-Math.min(10,Math.abs(target[1]-mid[1])*.18)*Math.sin(q*Math.PI)*(1-q)),from*24*travel,mix(.90,from===1?farScale:1.02,q)*scale);
      n.shot.style.opacity=String(q<1?1:Math.max(0,1-(t-hit)/90));
      if(t>=hit&&!didHit){
        didHit=true;
        forestActors.clearCast();
        const shown=roundRecap.impact(round.outcome);
        if(round.outcome==='loss'&&!shown)el('heroF').classList.add('hero-hit');
      }
    }
    if(meter&&isRAF)addFrame(meter,now,tick);
    if(t>=duration)finish();else requestAnimationFrame(frame);
  }
  const frame=now=>render(now,true);
  render(started);
}
function pick(hand){
  if(game.hidden||!el('bench').hidden||!el('comparison').hidden||!el('return-confirm').hidden||model.busy||!model.mode||!HANDS.includes(hand))return;
  heroReaction.clear();
  const preview=handScene.getPreview(Math.min(arena.clientWidth/640,arena.clientHeight/220)||1);
  setBusy(true);
  const opponent=model.opponent, round=resolveRound(hand,opponent);
  // A hand is counted once, when the round really starts. Reopening settings
  // leaves the selected opponent intact; scripted previews do not draw or count.
  if(!tuning.embedded){
    const history=model.opponentHistory;
    history.push(opponent);
    if(history.length>9)history.shift();
  }
  roundRecap.start(hand,opponent,round);
  model.result=null;model.played++;
  el('foeF').classList.remove('foe-appear');arena.dataset.effect=round.effect;
  for(const b of pickButtons)b.setAttribute('aria-pressed',String(b.dataset.hand===hand));
  forestActors.cast();arenaFold.start(hand,compareState.speed/100);
  battleSound.begin();roundRecap.selected();
  animate(hand,opponent,round,()=>roundRecap.afterBattle(async()=>{
    model.result={left:hand,right:opponent,...round};
    if(await window.advance(round.outcome))return;model.foe=nextFoe(model.foe,round.outcome);
    function openAfterImpact(){arenaFold.open(()=>forestActors.whenSettled(()=>{ready();if(!tuning.embedded)arena.dispatchEvent(new CustomEvent('adventure:round-finished',{detail:round.outcome}));}));}
    if(round.outcome==='win'){
      forestActors.queueNext(model.foe);
      const delay=forestActors.openingDelay();
      if(delay>0){setTimeout(openAfterImpact,delay);return;}
    }
    openAfterImpact();
  }),preview);
}
for(const b of pickButtons)b.addEventListener('click',()=>pick(b.dataset.hand));
// Prevent page panning/pinch without cancelling a button's native click.
document.addEventListener('touchmove',e=>{if(e.cancelable&&(!(e.target instanceof Element)||!e.target.closest('button,input,.compare-panel,.bench,#forest-tools')))e.preventDefault()},{passive:false});
