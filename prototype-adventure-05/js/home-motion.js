const source=new Image(),layers=[],pi=Math.PI,S=Math.sin;
function surface(x,y,w,h,attach=true){
 const e=document.createElement('canvas');e.width=w;e.height=h;
 if(attach){e.style.cssText='transform:translateZ(0);position:absolute;pointer-events:none;left:'+x/14.48+'%;top:'+y/10.86+'%;width:'+w/14.48+'%;height:'+h/10.86+'%';main.insertBefore(e,main.firstChild)}
 return e.getContext('2d')
}
function pulse(t){return t>0&&t<4.9?S(pi*t/4.9)**2:0}
function part(x,y,w,h,path,delay,move){
 const dst=surface(x,y,w,h),src=surface(0,0,w,h,false),m=surface(0,0,w,h,false);
 src.drawImage(source,-x,-y);m.fill(new Path2D(path));
 const mask=m.getImageData(0,0,w,h).data,pix=src.getImageData(0,0,w,h),p=pix.data;
 // Extend the surrounding paint inward only beneath the moving silhouette.
 let edge=[],next=[],used=new Uint8Array(w*h);
 for(let i=0;i<used.length;i++)if(!mask[i*4+3]){used[i]=1;edge.push(i)}
 while(edge.length){
 for(let i of edge)for(let k of [i-1,i+1,i-w,i+w])if(k>=0&&k<used.length&&!used[k]&&Math.abs(k%w-i%w)<=1){
 used[k]=1;next.push(k);for(let c=0;c<3;c++){
 let sum=0,n=0;for(let z of [k-1,k+1,k-w,k+w,k-w-1,k-w+1,k+w-1,k+w+1])if(used[z]){sum+=p[z*4+c];n++}p[k*4+c]=sum/n}}
 edge=next;next=[]
 }
 for(let i=0;i<used.length;i++)p[i*4+3]=mask[i*4+3]?255:0;
 const under=surface(0,0,w,h,false);under.putImageData(pix,0,0);
 src.globalCompositeOperation='destination-in';src.drawImage(m.canvas,0,0);
 let visible=false;
 layers.push(t=>{let u=t-delay;
 if(u<=0||u>=5.8){if(visible)dst.clearRect(0,0,w,h);visible=false;return}
 visible=true;dst.clearRect(0,0,w,h);
 dst.drawImage(under.canvas,0,0);move(dst,src.canvas,u,w,h)})
}
function bend(d,img,u,w,h){
 if(!d.patch){d.patch=img.getContext('2d').getImageData(0,0,w,h).data;d.out=d.getImageData(0,0,w,h);d.base=d.out.data.slice()}
 const P=d.patch,Q=d.out.data;Q.set(d.base)
 for(let x=0;x<w;x++){
 const f=Math.max(0,(x-74)/135),v=u-f*.76;
 const dy=f**1.35*pulse(v)*(-6+5*S(v*4.1)+2*S(v*6.4));
 for(let y=10;y<h-14;y++){
 let k=(y*w+x)*4,z=y-dy,l=Math.floor(z),a=z-l,m=(l*w+x)*4,n=m+w*4;
 let A=(1-a)*P[m+3]/255,B=a*P[n+3]/255,C=1-A-B;
 if(A+B===0)continue;
 let alpha=A+B+C*Q[k+3]/255;
 for(let j=0;j<3;j++)Q[k+j]=(A*P[m+j]+B*P[n+j]+C*Q[k+j]*Q[k+3]/255)/alpha;
 Q[k+3]=alpha*255
 }
 }d.putImageData(d.out,0,0)}
function swing(x,y,a){return (d,img,u)=>{d.save();d.translate(x,y);d.rotate(a*pulse(u)*(.55+.45*S(4*u)));d.drawImage(img,-x,-y);d.restore()}}
function build(){
 part(1150,430,240,150,'M61 76 Q79 70 108 48 Q156 11 207 39 L184 46 L181 50 L173 51 L176 55 L169 68 Q193 73 210 95 L194 94 L189 101 L185 100 Q191 115 187 128 Q140 100 119 102 Q93 112 73 110 L61 107Z',1.3,bend);
 part(0,0,460,240,'M305 126 L337 123 Q341 97 362 97 L373 103 Q386 91 397 108 Q416 101 419 117 Q430 115 433 129 L410 126 L412 144 L400 146 L389 139 Q378 169 367 134 L357 131 Q345 145 328 131 L313 137Z',0,swing(307,127,.043));
 part(0,0,299,240,'M167 202 L193 201 Q205 185 213 200 L210 210 Q230 201 231 215 L240 223 L233 224 L238 234 L215 229 Q215 253 198 227 L191 221 Q183 254 174 224 L171 232 L154 225 L153 212 L161 205Z',.26,swing(167,202,.048));
 part(0,765,120,215,'M62 191 L85 111 Q59 111 80 94 Q58 75 89 86 Q101 73 103 91 Q128 88 112 103 Q125 125 99 111 L88 114 L65 191Z',.52,swing(63,191,.042));
 part(110,850,65,108,'M19 85 L32 39 Q8 44 24 30 Q9 16 29 21 Q40 10 42 23 Q60 25 45 32 Q58 45 36 40 L22 85Z',.84,swing(20,85,.066));
 const river=surface(310,535,410,290);
 const spots=[[221,36],[161,49],[91,68],[86,78],[130,96],[202,110],[222,126],[261,132],[209,146],[183,158],[122,175],[88,188],[125,210],[163,236],[205,242],[287,263],[338,269]];
 layers.push(t=>{river.clearRect(0,0,410,290);spots.forEach(([x,y],i)=>{
 let a=Math.max(0,S(t*pi*2*(4+i%4)/12+2.39*i))**9;
 river.fillStyle='rgba(255,255,232,'+(.9*a)+')';river.beginPath();river.ellipse(x,y,a*(5+i%6),1.35,0,0,pi*2);river.fill()
 })});
 const air=surface(0,0,1020,800);
 layers.push(t=>{air.clearRect(0,0,1020,800);for(let i=0;i<3;i++){
 let v=(t-.85-i*.54)/5.5;if(v<0||v>1)continue;
 air.save();air.globalAlpha=Math.min(1,v*9,(1-v)*5)*.91;air.translate(165+i*48+v*(685-i*85)+23*S(13*v),193+i*8+v*(447+i*54)+25*S(v*19+i));
 air.rotate(.4+1.25*S(16*v+i));air.scale(1-i*.12,.65+.34*S(23*v+i));air.fillStyle=['#d59c2b','#abb335','#deb13f'][i];air.beginPath();air.moveTo(-12,0);air.bezierCurveTo(-4,-9,5,-5,12,0);air.quadraticCurveTo(0,10,-12,0);air.fill();air.strokeStyle='#89601f';air.lineWidth=.9;air.beginPath();air.moveTo(-14,1);air.quadraticCurveTo(-8,-1,6,0);air.stroke();air.restore()
 }});
}
let start=0,last=-100,running=false,frame;
function paint(t){layers.forEach(fn=>fn(t))}
function loop(now){if(!running)return;if(now-last>=32){paint(((now-start)/1000+12)%12);last=now}frame=requestAnimationFrame(loop)}
function play(on){cancelAnimationFrame(frame);running=on;start=performance.now();last=-100;main.querySelectorAll('canvas').forEach(e=>e.getContext("2d").clearRect(0,0,e.width,e.height));still.setAttribute('aria-pressed',!on);wind.setAttribute('aria-pressed',on);if(on)loop(start)}
source.onload=()=>{build();wind.onclick=()=>play(true);still.onclick=()=>play(false);if(typeof state==="undefined"||state==="home")play(true);main.dataset.ready='1'};
source.src=getComputedStyle(main).backgroundImage.slice(5,-2)
