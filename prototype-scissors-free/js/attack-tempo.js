/* Existing choreography stays in story time. These monotone clocks assign
   a different real duration to each beat, without moving its contact point.
   Each knot is [elapsed fraction, original storyboard fraction]. */
const attackTempo=(()=>{
 const spans={
  // Stone brakes just after the fracture, then pushes through.
  G02:[[0,0],[.16,.11],[.39,.41],[.52,.51],[.69,.67],[.79,.82],[.832,.88],[.879,.94],[1,1]],
  G03:[[0,0],[.15,.07],[.36,.41],[.48,.485],[.61,.58],[.75,.76],[.815,.88],[.849,.944],[1,1]],
  // Take up the blade's resistance just before the original break frame
  // rather than adding a pause afterward. Then carry speed into impact.
  G04:[[0,0],[.08,.026],[.166,.072],[.274,.195],[.39,.367],[.466,.41],[.53,.46],[.635,.57],[.75,.735],[.827,.88],[.868,.945],[1,1]],
  // Scissors retain their speed and direction through the split and arrival.
  C02:[[0,0],[.19,.12],[.38,.32],[.52,.51],[.72,.76],[.804,.88],[.846,.94],[1,1]],
  C03:[[0,0],[.23,.12],[.40,.32],[.51,.52],[.64,.74],[.713,.88],[.746,.94],[1,1]],
  // Paper opens gently. The measured hold falls inside the existing fold.
  P02:[[0,0],[.17,.12],[.445,.405],[.60,.535],[.69,.605],[.78,.727],[.873,.90],[.906,.953],[1,1]],
  P03:[[0,0],[.21,.12],[.46,.405],[.67,.545],[.746,.60],[.815,.73],[.89,.90],[.916,.96],[1,1]],
  // Leave time to read the retreat; keep the catch, fold and rebound beats.
  P04:[[0,0],[.076,.026],[.16,.062],[.254,.146],[.345,.255],[.458,.405],[.628,.527],[.72,.598],[.813,.736],[.892,.90],[.923,.96],[1,1]]
 };
 // Shape-preserving cubic Hermite interpolation, with harmonic interior
 // tangents. Precompute once; no per-frame allocation or layout read.
 function curve(points){
  const width=points.slice(1).map(([x],i)=>x-points[i][0]);
  const rate=width.map((dx,i)=>(points[i+1][1]-points[i][1])/dx);
  const tangent=points.map((_,i)=>{
   if(i===0)return rate[0]*.6;
   if(i===points.length-1)return rate.at(-1);
   const a=width[i-1],b=width[i],w1=2*b+a,w2=b+2*a;
   return (w1+w2)/(w1/rate[i-1]+w2/rate[i]);
  });
  const segments=width.map((dx,i)=>{
   const [x,y]=points[i], stop=points[i+1][0],delta=points[i+1][1]-y;
   const m=tangent[i]*dx,n=tangent[i+1]*dx;
   return {x,stop,dx,y,m,b:3*delta-2*m-n,a:m+n-2*delta};
  });
  return x=>{
   if(x<=0)return 0;
   if(x>=1)return 1;
   for(let i=0;i<segments.length;i++){
    const s=segments[i];
    if(x<=s.stop){const u=(x-s.x)/s.dx;return s.y+u*(s.m+u*(s.b+u*s.a));}
   }
   return 1;
  };
 }
 const curves=Object.fromEntries(Object.entries(spans).map(([id,points])=>[id,curve(points)]));
 const linear=p=>p;
 function swell(p,start,peak,end){
  if(p<=start||p>=end)return 0;
  const u=p<peak?(p-start)/(peak-start):(end-p)/(end-peak);
  return u*u*(3-2*u);
 }
 const stone=p=>swell(p,.014,.072,.229);
 const paper=p=>swell(p,.010,.062,.226);
 // Offsets go toward the actual launcher (hero or enemy), not a fixed
 // screen side. The extent is capped at small arena sizes.
 function retreat(id,dx,dy){
  const isPaper=id==='P04', isStone=id==='G04';
  if(!isPaper&&!isStone)return null;
  const length=Math.hypot(dx,dy)||1;
  const distance=Math.min(isPaper?42:26,length*(isPaper?.38:.205));
  return {x:-dx/length*distance,y:-dy/length*distance,amount:isPaper?paper:stone};
 }
 const resistance=p=>swell(p,.334,.379,.41);
 return Object.freeze({clock:id=>curves[id]??linear,retreat,resistance});
})();
