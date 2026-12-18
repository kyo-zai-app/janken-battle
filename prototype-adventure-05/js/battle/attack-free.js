/* G05/P05/C04 have authored material tracks, in milliseconds after hand release.
   They use the existing sprites/rig, but never sample the old normalized stories. */
function freeAttackRig(geo){
 const {S,T,C,sign,scale}=geo, off=geo.launchOffsets??[[0,0],[0,0]];
 const [s,t]=geo.freeLaunch??[S,T];
 const start=[s[0]+off[0][0],s[1]+off[0][1]], rival=[t[0]+off[1][0],t[1]+off[1][1]];
 const dx=T[0]-S[0],dy=T[1]-S[1],len=Math.hypot(dx,dy)||1;
 const ax=dx/len,ay=dy/len, nx=-ay*sign,ny=ax*sign;
 const size0=sign===1?1.03:geo.far,size1=sign===1?geo.far:1.03;
 const angle=Math.atan2(ay*sign,ax*sign)*180/Math.PI;
 return {start,rival,T:geo.landing??T,C,sign,scale,size0,size1,angle,
  point:(x,y)=>[C[0]+scale*(ax*x+nx*y),C[1]+scale*(ay*x+ny*y)],
  retreat:(p,dist,lift)=>[p[0]-scale*(ax*dist+nx*lift),p[1]-scale*(ay*dist+ny*lift)]};
}
const attackLayers=new Map();
function prepareAttacks(){
 const base=el('story-game');
 for(const id of Object.keys(tuning.freeAttacks)){
  if(attackLayers.has(id))continue;
  const root=document.createElementNS(svgNS,'g');
  root.setAttribute('hidden','');root.dataset.motion=id;
  base.before(root);attackLayers.set(id,root);
  actionRig(root);
  const n=root._parts;
  const cut=id==='C04';
  n.a.innerHTML=vectorUse(actionArt(cut?'prop-paper':'prop-rock'));
  n.frag0.innerHTML=cut?vectorUse('lesson-paper-top'):makeUse('forge-tip');
  n.frag1.innerHTML=cut?vectorUse('lesson-paper-bottom'):makeUse('forge-tip');
  for(const name of ['paperBack','paperFront']){
   const paths=n[name].children;
   fastAttr(paths[0],'fill','url(#lesson-paper-tone)');
   fastAttr(paths[0],'stroke','#927c5f');fastAttr(paths[0],'stroke-width','1.55');
   fastAttr(paths[0],'stroke-linejoin','round');
   if(paths[2])fastAttr(paths[2],'d','');
  }
 }
}
function renderAttackFree(root,id,ms,g){
  const n=root._parts;
 const timing=tuning.freeAttacks[id],{start,rival,T,sign,scale,size0,size1,angle,point,retreat}=g;
 const step=(a,b)=>sc(ms,a,b);
 const settle=(a,b)=>smooth(step(a,b));
 const out=u=>1-(1-u)**2;
 const between=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
 let mask=0;
 function put(part,xy,r,s,op=1,mirror=sign,ys=s){
  mask|=partBit[part];
  fastPlace(n[part],xy[0],xy[1],r,scale*s*mirror,scale*ys);
  fastOpacity(n[part],String(op));
 }
 function paper(part,xy,tilt,s,shape,op=1){
  put(part,xy,tilt,s,op);
  fastAttr(n[part].children[0],'d',shape);fastAttr(n[part].children[1],'d',shape);
 }
 function gleam(at,end,xy,path){
  if(ms<at||ms>=end)return;
  put('tick',xy,angle,1,.65*(1-step(at,end)));
  fastAttr(n.tick.firstChild,'d',path);
 }
 function blade(xy,opening,tilt,s,broken,op=1,side=-sign){
  put('scissors',xy,tilt,s,op,side);
  fastAttr(n.arm0,'transform','rotate('+opening+')');
  fastAttr(n.arm1,'transform','rotate('+(-opening)+') scale(1 -1)');
  for(const arm of [n.arm0,n.arm1])fastAttr(arm.firstChild,'href',broken?'#forge-broken':'#forge-half');
 }
 if(id==='C04'){
  const {meet,cue,pass,hit,total}=timing;
  // Start at the hand, rock the open blades away from the sheet, then dive.
  // At meet the tip is at the near edge; the pivot keeps traveling as the
  // blades close across the sheet. The two cut faces start from that same pose.
  const pull=retreat(start,42,-19), check=retreat(start,-6,4);
  const edge=point(-72,0), through=point(-11,0);
  const atRelease=445, entry=step(atRelease,meet), slice=step(meet,cue), rush=step(cue,hit);
  const leave=.62*rush+.38*rush*rush;
  let xy, tilt, jaw;
  if(ms<atRelease){
   xy=ms<100?between(start,check,settle(0,100)):between(check,pull,settle(100,atRelease));
   tilt=mix(4,-32,settle(95,atRelease));
   jaw=mix(13,35,settle(90,atRelease));
  }else if(ms<meet){
   xy=between(pull,edge,entry**2.35);
   tilt=mix(-32,0,entry**1.6);
   jaw=mix(35,17,entry);
  }else if(ms<cue){
   xy=between(edge,through,slice);
   tilt=0;
   jaw=mix(17,1,slice);
  }else{
   xy=between(through,T,leave);
   tilt=mix(0,9,step(cue,pass));
   jaw=mix(1,8,settle(pass,hit));
  }
  const flightDepth=ms<meet?mix(size0,1.02,entry):mix(1.02,size1,rush);
  const tail=step(hit,total);
  blade(xy,jaw,angle+sign*tilt,flightDepth*mix(.66,1,settle(0,130))*(1-.22*tail),false,1-tail,sign);

  const paperSize=mix(size1,.98,settle(100,meet));
  const bend=Math.sin(Math.PI*slice);
  const sheets=ms<meet?between(rival,point(0,0),settle(80,meet)):point(8*slice,0);
  const roll=ms<meet?sign*mix(28,0,settle(110,meet)):0;
  if(ms<cue){
   put('a',sheets,angle+roll,paperSize,1,sign,paperSize*(1-.12*bend));
  }else if(ms<hit+65){
   // The halves peel off in opposite directions with different inertia.
   const q=step(cue,hit+65), flick=out(q), paperAir=1-smooth(step(hit-75,hit+65));
   put('frag0',point(8+40*flick,-43*flick+7*q*q),angle-sign*(50*flick),paperSize,paperAir,sign,paperSize*(1-.32*Math.sin(Math.PI*q)));
   put('frag1',point(8+20*flick,32*flick+18*q*q),angle+sign*(35*flick),paperSize,paperAir,sign,paperSize*(1-.38*Math.sin(Math.PI*q)));
  }
  gleam(cue,cue+96,point(11,0),'M-21 0 Q2 -2 22 0 m-4 -4 10 -6 m-10 14 11 5');
 }else if(id==='G05'){
  const {meet,cue,pass,hit,total}=timing;
  // A solid object: weight comes from a visible roll back, uneven acceleration,
  // and two intact bodies moving as one while the blades refuse to give.
  const wind=retreat(start,30,-10), rise=retreat(start,-3,1);
  const load=ms<110?between(start,rise,settle(0,110)):between(rise,wind,settle(110,410));
  const compression=step(meet,cue), thrust=step(cue,hit);
  const shove=18*out(compression);
  const shake=(ms>=meet&&ms<cue)?Math.sin(compression*Math.PI*5)*Math.sin(compression*Math.PI)*1.4:0;
  const boundRock=point(-26+shove,shake);
  const breaking=point(-8,0);
  const pivot=point(49+shove,shake);
  let xy,roll;
  if(ms<410){xy=load;roll=mix(-15,-66,settle(110,410));}
  else if(ms<meet){const q=step(410,meet);xy=between(wind,boundRock,q*q);roll=mix(-66,-11,q*q);}
  else if(ms<cue){xy=boundRock;roll=mix(-11,5,compression);}
  else{const q=.42*thrust+.58*thrust*thrust;xy=between(breaking,T,q);roll=mix(5,105,thrust);}
  const bloom=mix(.64,1,settle(0,140));
  const stoneDepth=ms<meet?mix(size0,.98,step(410,meet)):mix(.98,size1,thrust);
  put('a',xy,sign*roll,stoneDepth*bloom*(1-.23*step(hit,total)),1-step(hit,total));
  if(ms<cue){
   const chase=settle(120,meet);
   const opening=ms<meet?mix(21,9,chase):mix(9,1,compression);
   blade(ms<meet?between(rival,pivot,chase):pivot,opening,angle+sign*(ms<meet?mix(-14,0,chase):shake*2),mix(size1,.91,chase),false);
  }else if(ms<cue+390){
   const q=step(cue,cue+390), recoil=out(q);
   blade(point(67+23*recoil,33*q*q),mix(1,87,recoil),angle+sign*87*q,.91,true,1-smooth(step(cue+170,cue+390)));
   const fly=out(step(cue,cue+260));
   put('frag0',point(40+25*fly,-4-43*fly+17*q*q),angle+sign*132*recoil,.91,1-smooth(step(cue+200,cue+390)),-sign);
   put('frag1',point(40-10*fly,4+31*fly+28*q*q),angle-sign*165*recoil,.91,1-smooth(step(cue+200,cue+390)),-sign);
  }
  gleam(cue,pass,point(28,-2),'M-4 -11l-11 -9m14 6 4 -12m-3 36 -9 10m20 -37 12 -7');
 }else{
  const {meet,cue,pass,hit,total}=timing;
  // The sheet loads like a sail: curved flight, an open pocket that cushions
  // the incoming stone, then a low swing and overhead snap toward the target.
  const wind=retreat(start,31,22), drift=retreat(start,-7,11);
  const arrival=point(0,-1);
  const fall=step(meet,cue), fold=smooth(fall);
  const swing=step(cue,pass), throwT=step(pass,hit);
  const turnStart=point(-17,25), turnEnd=point(22,-32);
  const throwCurve=.38*throwT+.62*throwT*throwT;
  let xy,sheetTilt;
  if(ms<126){xy=between(start,drift,settle(0,126));sheetTilt=mix(12,23,settle(0,126));}
  else if(ms<430){xy=between(drift,wind,settle(126,430));sheetTilt=mix(23,-40,settle(126,430));}
  else if(ms<meet){
   const q=step(430,meet);xy=between(wind,arrival,q*q);
   xy[1]-=scale*12*Math.sin(Math.PI*q);sheetTilt=mix(-40,7,q);
  }else if(ms<cue){xy=between(arrival,turnStart,fall);sheetTilt=mix(7,-28,fold);}
  else if(ms<pass){
   xy=between(turnStart,turnEnd,smooth(swing));xy[1]+=scale*18*Math.sin(Math.PI*swing);
   sheetTilt=mix(-28,-65,smooth(swing));
  }else{
   xy=between(turnEnd,T,throwCurve);xy[1]-=scale*12*Math.sin(Math.PI*throwT);
   sheetTilt=mix(-65,72,throwT);
  }
  const stretch=ms<430?settle(126,430):1-settle(430,meet);
  const backSize=mix(size0,1.02,step(430,meet))*mix(.66,1,settle(0,135));
  const packedSize=mix(1.02,size1,throwT)*(1-.23*step(hit,total));
  const op=1-step(hit,total);
  const rockIn=between(rival,arrival,settle(85,meet));
  const rockXY=ms<meet?rockIn:between(arrival,xy,smooth(sc(ms,meet,meet+125)));
  // Same control points on both sides of 'meet': the open sheet becomes
  // the back of the pocket continuously, rather than swapping outlines.
  const open=settle(430,meet),x=27+19*open-5*stretch-12*fold,y=26+3*stretch;
  const curve=23*stretch,edge=mix(29,-27,fold);
  const back=`M${-x} ${y} Q${-x+curve+6*fold} 4 ${-x+7*fold} ${-y+8*fold} Q0 ${-y-curve-15*fold} ${x-4*fold} ${-y+8} Q${x-curve} 4 ${x} ${y-13*fold} Q0 ${y+curve*.48+20*fold} ${-x} ${y}Z`;
  paper('paperBack',xy,sheetTilt*sign,ms<meet?backSize:packedSize,back,op);
  if(ms>=meet){
   const front=`M${-x} 26 Q-21 35 1 34 Q22 35 ${x} ${y-13*fold} L${x-4} ${mix(9,-17,fold)} Q12 ${edge+8} -4 ${edge} Q-25 ${edge+9} ${-x} 26Z`;
   paper('paperFront',xy,sheetTilt*sign,packedSize,front,op*settle(meet,meet+84));
   fastAttr(n.paperFront.children[2],'d',`M${-x+4} 25 Q-21 ${edge+7} -4 ${edge+5} T${x-6} ${mix(13,-10,fold)} M-21 30 3 19 24 28`);
  }
  if(ms<cue)put('a',rockXY,sign*mix(-20,21,step(0,cue)),mix(size1,.81,step(110,meet))*(1-.26*fold),1-smooth(step(cue-135,cue)));
 }
 for(const name of drawParts)fastHidden(n[name],!(mask&partBit[name]));
}
