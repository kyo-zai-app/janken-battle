// Grass, foliage, and transient light live above an untransformed background.
window.mountForest = ({still,motion,base}) => {
  const W=1448,H=1086, pi=Math.PI, {sin,cos,pow,min,max,abs}=Math;
  const TAU=2*pi, clamp=x=>max(0,min(1,x)), pulse=x=>.5-.5*cos(TAU*x);
  const pane=(node,x=0,y=0,w=W,h=H)=>{
    Object.assign(node.style,{position:'absolute',pointerEvents:'none',display:'block',left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'});
    return node;
  };
  const bg=pane(new Image());
  bg.alt=''; bg.draggable=false;
  still.appendChild(bg);
  const marks=pane(document.createElement('canvas'));
  marks.width=1088; marks.height=816;
  const g=marks.getContext('2d');
  g.scale(marks.width/W,marks.height/H);
  const parts=[];
  // A feathered cutout rotates only around its real branch attachment.
  function sprig([x,y,w,h,ax,ay,amount,phase,outline,feather=10]) {
    const piece=pane(document.createElement('canvas'),x,y,w,h);
    piece.width=w;piece.height=h;
    piece.style.transformOrigin=(ax-x)/w*100+'% '+(ay-y)/h*100+'%';
    const p=piece.getContext('2d');
    p.translate(-x,-y);
    p.fillStyle=p.shadowColor='#293512';p.shadowBlur=feather;
    const mask=new Path2D(outline);
    p.fill(mask);p.shadowBlur=0;
    p.globalCompositeOperation='source-in';p.drawImage(bg,0,0,W,H);
    motion.insertBefore(piece,marks);
    parts.push({piece,amount,phase});
  }
  function glow(x,y,rx,ry,c,a,angle=0){
    if(a<.002)return;
    g.save();g.translate(x,y);g.rotate(angle);g.scale(rx,ry);
    g.globalAlpha=a;
    const sun=g.createRadialGradient(0,0,0,0,0,1);
    sun.addColorStop(0,c);sun.addColorStop(1,c+'00');
    g.fillStyle=sun;g.fillRect(-1,-1,2,2);g.restore();
  }
  function oval(x,y,rx,ry,c,a=1,r=0){
    if(a<=0)return;
    g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,r,0,TAU);g.fill();
  }
  function pen(d,col,w,a=1){
    g.globalAlpha=a;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.stroke(new Path2D(d));
  }
  function wash(d,col,a=1){
    g.fillStyle=col;g.globalAlpha=a;g.fill(new Path2D(d));
  }
  let veil=null;
    // A cool patch of air separates red costumes from the warm tree line.
  veil=pane(document.createElement('div'));
  veil.style.background='radial-gradient(ellipse 21% 22% at 74% 18%,rgba(216,239,215,.43),rgba(203,233,225,.23) 49%,rgba(203,233,225,0) 100%)';
  still.appendChild(veil);
  const boughs=[
   [5,0,222,198,171,6,2.9,.4,'M50 18L141 0 213 19 193 87 161 116 143 167 81 141 59 106Z'],
   [311,30,262,208,455,55,2.34,1.35,'M398 91L456 72 512 102 539 154 499 206 422 189 385 195 331 142Z'],
   [500,78,160,149,547,103,3.3,1.95,'M537 118L598 108 636 167 586 204 534 186Z'],
   [1175,211,273,175,1442,371,2.75,.55,'M1438 353L1346 280 1194 311Q1230 221 1327 243L1448 325Z',14],
   [1209,123,239,194,1445,305,3.1,.9,'M1445 278Q1343 188 1239 250Q1296 139 1382 164L1448 242Z',13],
   [1150,541,298,243,1441,758,3.22,1.52,'M1436 725L1333 635 1167 686Q1224 562 1330 593L1448 671Z',12],
   [1211,644,237,210,1423,842,3.2,1.8,'M1418 819L1356 723 1229 762Q1265 654 1375 683L1447 767Z'],
   [1297,388,151,144,1440,504,3.1,1.6,'M1448 488L1321 469Q1368 363 1448 447Z']
  ];
  const maple='M0 3 L-14 11 -10 5 -25 0 -18 -2 -20 -5 -9 -4 -17 -18 -11 -15 -10 -18 -3 -8 -4 -17 -1 -16 1 -27 5 -14 7 -16 5 -6 15 -16 15 -11 20 -13 11 -2 21 -4 18 0 26 2 10 5 14 11Z';
  function paint(t,q,wind){
    glow(238,178,99,127,'#ffd854',q*(.15+.27*pulse(t/6)));
    for(let i=0;i<7;i++){
      const x=197+i*158+19*wind, y=495+(i*259)%334;
      glow(x,y,140,40,'#fff09b',q*pulse(t/6+i*.23)*.29,-.46);
    }
    for(let i=0;i<4;i++){
      const speed=[10,13,8,11][i];
      const p=(t/speed+[.12,.54,.43,.73][i])%1;
      const fall=min(1,p*1.39);
      const x=[340,550,87,1291][i]+[451,-89,213,-201][i]*fall+76*sin(13*fall+i);
      const y=[718,456,497,669][i]*fall-10+20*sin(24*fall);
      const a=q*clamp(min(p*10,(1-p)*6));
      const size=[.94,.56,.48,.72][i];
      if(fall>.65){
        const ground=[718,456,497,669][i]-10+20*sin(24);
        oval(x,ground+4,(23+16*(1-fall))*size,6*size,'#815023',a*(fall-.65)*1.13);
      }
      g.save();g.translate(x,y);g.scale(size,size*(.15+.85*abs(sin(18*fall+i)))*(1-.54*pow(fall,6)));
      g.rotate(.25+i+sin(13*fall)*1.05);
      wash(maple,['#c75524','#d88719','#e9ac34','#b94428'][i],a);
      pen(maple,'#7e4125',1.45,a*.86);
      wash('M0 3L-14 11 -10 5 -25 0 -18 -2 -20 -5 -9 -4 -17 -18 -11 -15 -10 -18 -3 -8 -4 -17 -1 -16 1 -27Z','#ffba42',.44*a);
      pen('M-3 15L0 3 1 -19 M-11 -12L0 3 14 -10 M-16 -1L0 3 15 1','#743c25',1.2,a*.73);
      g.restore();
    }
  }

  motion.appendChild(marks);
  let enabled=true,t=.1,prev=0,raf=0,killed=false,quiet=1,loaded=false;
  const arena=still.closest('#arena');
  function draw(now){
    if(!enabled||killed||!loaded)return;
    raf=requestAnimationFrame(draw);
    if(now-prev<31)return;
    const step=prev?min(.075,(now-prev)*.001):0;
    prev=now;
    quiet+=((arena?.dataset.busy==='true' ? .36 : 1)-quiet)*min(1,step*4.2);
    t+=step*(.77+.23*quiet);
    const wind=.57*sin(1.69*t)+.23*sin(2.98*t-.6)+.16*sin(.75*t+3)+.04*sin(5.1*t);
    for(const {piece,amount,phase} of parts){
      const bend=amount*(wind*.58+.42*sin(1.79*t+phase))*(.74+.26*quiet);
      piece.style.transform='rotate('+bend+'deg)';
    }
    g.clearRect(0,0,W,H);
    paint(t,quiet,wind);
  }
  const clear=()=>{
    cancelAnimationFrame(raf);
    raf=prev=0;g.clearRect(0,0,W,H);
    for(const {piece} of parts)piece.style.display='none';
    marks.style.display='none';
  }
  function sync(){
    if(killed||!loaded)return;
    if(!enabled){clear();return}
    for(const {piece} of parts)piece.style.display='block';
    marks.style.display='block';
    if(!raf)raf=requestAnimationFrame(draw);
  }
  bg.onload=()=>{
    if(killed)return;
    boughs.forEach(sprig);
    loaded=true;
    sync();
  };
  bg.src=new URL('clearing.webp',base);
  return {
    setMotion(on){enabled=!!on;sync()},
    destroy(){
      killed=true;clear();bg.onload=null;bg.remove();marks.remove();veil?.remove();
      for(const {piece} of parts)piece.remove();
      parts.length=0;
    }
  }
};
