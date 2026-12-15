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
    [222,0,294,187,260,4,2.3,.5,'M294 19L427 30 462 74 483 143 458 165 376 144 339 99Z'],
    [451,0,286,160,465,1,1.98,.8,'M484 6L646 0 718 56 686 121 559 85 496 54Z'],
    [34,334,164,220,110,519,3.3,1,'M99 512L59 431 112 371 158 394 173 459 120 502Z'],
    [1152,725,251,292,1273,1006,2.67,1.7,'M1279 986L1239 918 1174 909 1182 851 1237 826 1273 773 1316 801 1364 902 1309 942Z'],
    [1291,662,157,271,1404,916,3,1.35,'M1396 908L1377 879 1319 872 1322 817 1380 740 1411 739 1448 783 1448 859 1421 865Z'],
    [991,828,172,208,1086,1024,3.55,2.2,'M1076 1001L1064 961 998 939 1021 893 1046 888 1075 855 1106 872 1140 946 1098 973Z'],
    [755,839,162,173,874,987,3,3.1,'M881 987L823 951 787 910 837 880 883 862 906 932Z']
  ];
  const cascades=[
    [429,259,69,27],[232,318,40,17],[41,528,39,22],[173,919,73,46],[208,987,43,36],[343,992,120,65],[470,1002,34,48]
  ];
  const eddies=[[499,250,38],[322,303,40],[6,572,60],[234,970,126],[386,1069,300],[64,1023,146]];
  function paint(t,q,wind){
    for(const [x,y,w,h] of cascades){
      for(let i=1;i<21;i++){
        const p=(.618*i+t*(.93+i%3*.25))%1;
        const u=x+i/22*w+sin(i*7+p)*4+(x<100||x===429?-1:1)*w*p*.16;
        const v=y+pow(p,1.8)*h+2*sin(i*9);
        const a=pulse(p)*.78*q;
        pen('M'+u+' '+v+'q2 -3 0 '+(-.22*h),'#f5fffe',2.7,a);
        oval(u+6*sin(i),y+h-7*sin(p*pi),2.2,2.3,'#fffffe',a*.9);
      }
    }
    for(const [x,y,w] of eddies){
      for(let i=0;i<11;i++){
        const p=(t*.62+i*.34)%1;
        const u=x+(i*.47%1)*w+24*p, v=y+sin(i*3+.32*t)*8+7*p;
        oval(u,v,2+8*p,1.3,'#ffffff',pulse(p)*q*.89,.05);
      }
    }
    for(let i=0;i<6;i++){
      glow(422+i*174+12*wind,419+i%3*148,145,56,'#fffab0',q*pulse(t/5+i*.33)*.25,-.52);
    }
    // A diminutive pair of blue wings takes two lazy loops over the bank.
    const a=(t/13+.22)%1;
    const x=242+244*sin(pi*a)+70*sin(5*pi*a), y=341-176*sin(pi*a)+42*sin(a*6*pi+.7);
    const spread=.13+.87*abs(sin(t*8.2)),op=q*clamp(min(a,1-a)*10);
    g.save();g.translate(x,y);g.scale(1.32,1.32);g.rotate(.41*sin(a*18)-.26);
    for(const side of [-1,1]){
      g.save();g.scale(side*spread,1);
      wash('M0 2C-24 -27 -25 0 -13 1C-18 9 -7 15 0 2','#34436c',op);
      wash('M-2 0Q-20 -18 -19 -5Q-18 1 -2 0','#82c8ea',op);
      wash('M-2 1Q-18 0 -11 7Q-7 10 -2 1','#4998cb',op);
      oval(-15,-5,1.6,1.2,'#fffde1',op);
      g.restore();
    }
    oval(0,0,1.6,7,'#4c3b2d',op);
    g.restore();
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
