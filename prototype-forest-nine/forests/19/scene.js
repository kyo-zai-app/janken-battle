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
    const boughs=[
    [461,0,269,163,482,4,2.05,.3,'M530 29Q590 7 643 44L678 69 693 107 674 129 592 137 539 84Z',9],
    [645,0,193,126,640,39,2.1,.1,'M683 52L722 37 802 59 813 81 792 105 729 102Z'],
    [77,60,136,300,143,78,1.55,1.6,'M127 82L142 116 183 143 196 207 157 222 122 339 92 331 98 286 112 220 99 158Z'],
    [1260,734,169,202,1323,922,3.5,2.8,'M1328 912L1334 874 1342 832Q1290 830 1317 781L1352 768 1381 788 1372 837Z',13],
    [1183,825,166,154,1311,966,3.6,3.1,'M1307 963L1277 926Q1222 929 1227 884Q1237 844 1272 852Q1317 862 1315 921Z',11],
    [0,287,117,240,21,494,3.8,.4,'M9 488Q14 436 0 428L0 308Q95 316 105 367L55 386 24 474Z'],
    [0,812,127,252,32,1041,3,1,'M26 1030L0 968 0 827 61 853 90 924 96 1011Z']
  ];
  function paint(t,q,wind){
    // Sunlight crossing the crown, with a slow answer from the low ferns.
    glow(365,255,135,120,'#fffb9b',(.12+.30*pulse(t/6.3))*q);
    for(let i=0;i<4;i++){
      const u=pulse(t/6.1+i*.18);
      glow(864+i*96+wind*9,143+i*24,356,19+i*12,'#fff8bc',(.09+.16*u)*q,-1);
      glow(778+i*128+wind*5,388+i*68,130,38,'#fff6b2',(.06+.21*u)*q,-.42);
    }
    for(let i=0;i<42;i++){
      const p=(i*.618+t/(5+i%7))%1;
      const tunnel=i<17;
      const x=tunnel?291+i*8+sin(3*p+i)*18+p*36:572+(i*157)%701+p*127+25*sin(t*.93+i);
      const y=tunnel?331-p*(98+i*3):458+i%4*129-272*p+sin(t+i)*13;
      const a=pulse(p)*(.63+.24*sin(2*t+i*13))*q;
      const radius=(tunnel?1.5:2)+1.4*pulse(i*.38+t/2.9);
      glow(x,y,9,9,'#ffe86a',a*.92);
      oval(x,y,radius,radius*.96,'#ffffdb',a);
    }
    for(let i=0;i<2;i++){
      const p=(t/(10+i*2)+.64*i+.07)%1, x=426+861*i+(i?-173:65)*p+69*sin(10*p+i),y=-26+(480+i*254)*p-19*sin(14*p);
      const a=q*clamp(min(p,1-p)*8);
      g.save();g.translate(x,y);g.rotate(.68*sin(13*p)-.9+i*.86);g.scale(1.1,.34+.72*abs(sin(t*1.67+i)));
      wash('M-16 -3Q5 -13 19 1Q5 12 -16 -3',i?'#ab8d31':'#a9a036',a*.94);
      wash('M-16 -3Q4 -13 19 1Q5 -3 -16 -3','#f4d967',a*.94);
      pen('M-21 -3Q4 -3 17 1','#806337',1.2,a);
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
