// Paths are relative to index.html, including under a GitHub Pages subdirectory.
const soundSources = {
  "files": {
    ...Object.fromEntries(Object.values(tuning.soundChoices).flatMap(choices=>
      Object.keys(choices).slice(1).map(id=>[id,'assets/audio/extra/'+id+'.mp3']))),
    "music": "assets/audio/music.mp3",
    "break": "assets/audio/break.wav",
    "cut": "assets/audio/cut.wav",
    "wrap": "assets/audio/wrap.wav",
    "hitEnemy": "assets/audio/hitenemy.wav",
    "victory": "assets/audio/victory-sparkle.mp3",
    "hitHero": "assets/audio/hithero.wav",
    "shield": "assets/audio/shield.wav"
  },
  "loop": {
    "sample_rate": 32000,
    "priming_samples": 1105,
    "samples": 2717538,
    "duration_s": 84.9230625,
    "first15ms": {
      "rms_dBFS": -21.72,
      "peak_dBFS": -11.16
    },
    "last15ms": {
      "rms_dBFS": -22.49,
      "peak_dBFS": -15.79
    },
    "seamStep": 0.04325,
    "typicalP95SampleStep": 0.11526
  }
};

/* The game supplies semantic events; no audio clock controls play. */
const stageSound=(()=>{
 const channels=Object.freeze({music:0,se:1,impact:1});
 const keys=Object.keys(channels);
 const preset=Object.freeze({musicOn:true,seOn:true,impactOn:true,music:100,se:100,impact:100});
 const storage='janken.sound.teacher-finish.v1',previousStorage='janken.sound.integrated.v1',maxVolume=150;
 const readPrefs=()=>{
   let saved={};try{saved=JSON.parse(localStorage.getItem(storage)??localStorage.getItem(previousStorage))||{}}catch{}
   const result={...preset};
   for(const k of keys){
    if(typeof saved[k+'On']==='boolean')result[k+'On']=saved[k+'On'];
    if(Number.isFinite(saved[k]))result[k]=Math.min(maxVolume,Math.max(0,Math.round(saved[k])));
   }
   return result;
 };
 let prefs=readPrefs(),ctx,tracks={},musicBus,seBus,impactBus,track=null,offset=0,delay=0;
 let inMode=false,visible=!document.hidden,allowed=false,roundAudible=true;
 let fading=false,gen=0,loopStart=0,loopEnd=0,flag='waiting',persist=true;
 // A WebKit context can report "running" while its render clock is stopped.
 // Check the clock only at activation/recovery, never on the render loop.
 let verified=false,checking=false,needsTap=false,checkId=0,checkTimer=0,lastGesture=-Infinity;
 let loadStarted=false,unlockNode=null;
 const probeEvery=90, resumeLimit=450;
 const canRecover=()=>inMode&&visible&&allowed&&keys.some(k=>level(k)>0);
 const oneShots=new Map();
 const q=id=>document.getElementById(id);
 const want=()=>inMode&&visible&&prefs.musicOn&&prefs.music>0;
 const running=()=>ctx?.state==='running';
 const level=k=>window.fxSilent?0:prefs[k+'On']?channels[k]*prefs[k]/100:0;
 const rate=()=>ctx?.currentTime||0;
 const duration=()=>loopEnd-loopStart;
 function alignLoop(b,spec){
  // Some WebKit/MP3 decoders do not honor Xing/LAME gapless metadata.
  // Detect that decoder using its returned length and quiet encoder priming.
  const exact=spec.samples/spec.sample_rate, priming=spec.priming_samples/spec.sample_rate;
  const lead=b.getChannelData(0).subarray(0,Math.round(b.sampleRate*.01));
  const power=Math.sqrt(lead.reduce((sum,n)=>sum+n*n,0)/lead.length);
  const padded=b.duration-exact>priming-.004&&power<.015;
  loopStart=padded?Math.round(priming*b.sampleRate)/b.sampleRate:0;
  loopEnd=Math.min(b.duration,loopStart+Math.round(exact*b.sampleRate)/b.sampleRate);
 }
 function gain(bus,to,ramp=.045){
  if(!bus)return;
  const at=rate(),p=bus.gain;
  if(!running()){p.cancelScheduledValues(at);p.setValueAtTime(to,at);return;}
  if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(at);
  else{const now=p.value;p.cancelScheduledValues(at);p.setValueAtTime(now,at);}
  p.linearRampToValueAtTime(to,at+ramp);
 }
 function removeEffect(source){
  const item=oneShots.get(source);
  if(!item)return;
  oneShots.delete(source);
  try{source.stop()}catch{}
  source.disconnect();item.envelope.disconnect();
 }
 function stopEffects(channel,keepExtra=false){
  for(const [source,item] of oneShots)if((!channel||item.channel===channel)&&!(keepExtra&&item.extra))removeEffect(source);
 }
 function stopExtra(){
  for(const [source,item] of oneShots)if(item.extra)removeEffect(source);
 }
 function shut(reset){
  clearTimeout(delay);delay=0;fading=false;
  if(track){
   offset=reset?0:(track.offset+Math.max(0,rate()-track.started))%duration();
   try{track.node.stop()}catch{}try{track.node.disconnect()}catch{}
   track=null;
  }else if(reset)offset=0;
  if(musicBus){
   const at=rate();musicBus.gain.cancelScheduledValues(at);musicBus.gain.setValueAtTime(0,at);
  }
 }
 function sync(){
  if(!want()||!running()||!verified||!tracks.music||!allowed)return;
  if(delay){clearTimeout(delay);delay=0;fading=false;}
  if(track){gain(musicBus,level('music'));return;}
  try{
   const node=ctx.createBufferSource();node.buffer=tracks.music;node.loop=true;
   node.loopStart=loopStart;node.loopEnd=loopEnd;node.connect(musicBus);
   const started=rate();
   node.start(started,loopStart+offset%duration());
   track={node,started,offset,serial:++gen};gain(musicBus,level('music'),.075);
  }catch{flag='failed';shut(false);draw();}
 }
 function legacy(context,name,data){
  const raw=new DataView(data), b=context.createBuffer(1,raw.byteLength/2,24000), samples=b.getChannelData(0);
  for(let i=0;i<samples.length;i++){
   samples[i]=raw.getInt16(i*2,true)/32768;
  }
  tracks[name]=b;
 }
 function openContext(){
  const C=window.AudioContext||window.webkitAudioContext;
  if(!C)throw new Error('Web Audio unavailable');
  const fresh=new C({latencyHint:'interactive'});
  try{
   const buses=keys.map(k=>{
    const node=fresh.createGain();
    node.gain.value=k==='music'?0:level(k);
    node.connect(fresh.destination);
    return node;
   });
   fresh.onstatechange=()=>{
    if(fresh!==ctx)return;
    if(!running()&&verified){
     roundAudible=false;stopEffects();shut(fading||!inMode);verified=false;
    }
    if(canRecover()&&!verified&&!checking&&!needsTap)recover();
   };
   return {fresh,buses};
  }catch(e){try{Promise.resolve(fresh.close()).catch(()=>{})}catch{}throw e;}
 }
 function clearUnlock(){
  const node=unlockNode;
  unlockNode=null;
  if(node){try{node.stop()}catch{}try{node.disconnect()}catch{}}
 }
 function unlockForTap(){
  // Starting a zero-valued buffer inside the trusted tap also unlocks WebKit
  // versions that leave resume pending until an actual source is started.
  clearUnlock();
  try{
   const node=ctx.createBufferSource();
   node.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
   node.connect(ctx.destination);
   unlockNode=node;
   node.onended=()=>{
    if(unlockNode===node){unlockNode=null;node.disconnect();}
   };
   node.start();
  }catch{clearUnlock();}
 }
 function retireContext(){
  const old=ctx;
  if(!old)return null;
  clearUnlock();stopEffects();shut(fading||!inMode);
  old.onstatechange=null;
  // A retired output must never start later, even if close() stalls.
  for(const bus of [musicBus,seBus,impactBus])try{bus?.disconnect()}catch{}
  ctx=musicBus=seBus=impactBus=null;
  if(old.state!=='closed')try{return Promise.resolve(old.close()).catch(()=>{})}catch{}
  return null;
 }
 function useNewContext(){
  const next=openContext();
  ctx=next.fresh;
  [musicBus,seBus,impactBus]=next.buses;
 }
 async function decode(decoder,key,data){
  // Decode independently of the output graph, so rebuilding it cannot
  // invalidate in-flight decoding. AudioBuffers can be reused by the new graph.
  if(key==='select'){legacy(decoder,key,data);return;}
  tracks[key]=await new Promise((ok,no)=>decoder.decodeAudioData(data,ok,no));
 }
 function prime(){
  try{if(!ctx)useNewContext();}catch{flag='failed';draw();return;}
  if(loadStarted)return;
  loadStarted=true;
  const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  let decoder=ctx;
  if(Offline)try{decoder=new Offline(1,1,ctx.sampleRate)}catch{}
  const {files:pack,loop}=soundSources;
  flag='loading';
  const files=Object.entries(pack).map(async ([key,path])=>{
   try{
    // The parent plays the only audible music track.
    if(key==='music' && window.frameElement?.id==='battle')return true;
    const response=await fetch(path);
    if(!response.ok)throw new Error(`Audio ${key}: ${response.status}`);
    await decode(decoder,key,await response.arrayBuffer());
    if(key==='music'){alignLoop(tracks.music,loop);sync();}
    return true;
   }catch{return false;}
  });
  Promise.all(files).then(ok=>{flag=ok.every(Boolean)?'ready':'failed';draw()});
 }
 function cancelCheck(){
  ++checkId;clearTimeout(checkTimer);checkTimer=0;checking=false;
 }
 // First resume in place; on failure, give a fresh graph one bounded attempt.
 // A browser gesture can unlock the replacement if autoplay denied it.
 function recover({rebuild=false,reset=false,allowReplacement=true,viaTap=false}={}){
  if(!canRecover())return;
  cancelCheck();verified=false;checking=true;needsTap=false;
  const ticket=checkId;
  const startedRunning=running();
  function failed(){
   if(ticket!==checkId||!checking)return;
   cancelCheck();
   if(!canRecover())return;
   if(allowReplacement&&!rebuild){
    if(!reset&&startedRunning&&ctx&&typeof ctx.suspend==='function')recover({reset:true});
    else recover({rebuild:true,allowReplacement:false});
    return;
   }
   needsTap=true;draw();
  }
  function attempt(){
   if(ticket!==checkId||!checking||!canRecover())return;
   clearTimeout(checkTimer);
   try{
    prime();if(!ctx){failed();return;}
    const current=ctx, first=current.currentTime;
    const deadline=performance.now()+(!rebuild&&(reset||startedRunning)?270:resumeLimit);
    const resume=()=>{
     if(ticket===checkId&&canRecover())try{Promise.resolve(current.resume()).catch(()=>{})}catch{}
    };
    // A running-but-stalled WebKit graph may respond to a soft reset. Only do
    // this after a failed clock check, and try the fresh graph if it stays stuck.
    if(reset)try{Promise.resolve(current.suspend()).then(resume,()=>{});}catch{}
    else if(current.state!=='running'){
     resume();if(viaTap)unlockForTap();
    }
    const probe=()=>{
     if(ticket!==checkId||current!==ctx||!canRecover())return;
     if(current.state==='running'&&current.currentTime-first>=.015){
      cancelCheck();verified=true;needsTap=false;sync();draw();return;
     }
     if(performance.now()>=deadline||current.state==='closed'){failed();return;}
     checkTimer=setTimeout(probe,probeEvery);
    };
    checkTimer=setTimeout(probe,probeEvery);
   }catch{failed();}
  }
  if((rebuild&&ctx)||ctx?.state==='closed'){
   const closing=retireContext();
   // Automatic replacement can let the previous device release its output.
   // Never await disposal inside a trusted tap: preserve activation.
   if(closing&&!viaTap){
    let used=false;
    const start=()=>{if(!used){used=true;attempt();}};
    checkTimer=setTimeout(start,120);
    closing.then(start,start);
    return;
   }
  }
  attempt();
 }
 function gesture(){
  if(!canRecover()||verified)return;
  const now=performance.now();
  if(now-lastGesture<160)return;
  if(needsTap||!checking){
   lastGesture=now;
   // After a failed automatic attempt, create AND resume in the trusted
   // handler. Retrying resume on a context created without activation can
   // leave it stuck in WebKit even though the user has now tapped.
   recover({rebuild:needsTap,allowReplacement:!needsTap,viaTap:true});
  }else if(ctx&&!running()){
   lastGesture=now;
   try{Promise.resolve(ctx.resume()).catch(()=>{})}catch{}
   unlockForTap();
  }
 }
 function enter(){
  inMode=true;visible=!document.hidden;roundAudible=true;allowed=true;
  if(verified&&running())sync();else gesture();
 }
 function exit(){
  inMode=false;roundAudible=false;cancelCheck();needsTap=false;clearUnlock();stopEffects();offset=0;
  if(track&&running()&&visible){
   gain(musicBus,0,.18);clearTimeout(delay);fading=true;
   delay=setTimeout(()=>shut(true),190);
  }else shut(true);
 }
 function visibility(now){
  if(now===visible)return;
  visible=now;
  if(!now){
   cancelCheck();verified=false;needsTap=false;
   roundAudible=false;clearUnlock();stopEffects();shut(fading||!inMode);
  }else if(canRecover())recover();
 }
 function beginRound(){
  stopEffects();roundAudible=true;
  gesture();
 }
 function cue(k,extraVolume=null){
  const impact=k==='hitEnemy'||k==='hitHero'||k==='victory', channel=impact?'impact':'se';
  if(!roundAudible||!inMode||!visible||!running()||!verified||!level(channel)||!tracks[k])return false;
  try{
   // A delayed render frame must not stack two cues of the same exchange.
   // The new cue owns the attack moment; approval of a bus is independent of the other.
   const extra=extraVolume!==null;
   if(extra&&extraVolume<=0)return false;
   if(!extra)stopEffects('se',true);
   const node=ctx.createBufferSource(), envelope=ctx.createGain(), now=rate();
   node.buffer=tracks[k];node.connect(envelope);envelope.connect(impact?impactBus:seBus);
   const softTail=(k==='break'||k==='cut'||k==='wrap');
   if(softTail){
    const end=Math.min(node.buffer.duration,k==='wrap'?.245:.233);
    envelope.gain.setValueAtTime(1,now);
    envelope.gain.setValueAtTime(.93,now+Math.min(end,.112));
    envelope.gain.linearRampToValueAtTime(.20,now+end*.84);
    envelope.gain.linearRampToValueAtTime(0,now+end);
    oneShots.set(node,{channel,envelope});
    node.start(now,0,end);
   }else if(k==='victory'){
    const end=Math.min(node.buffer.duration,.84);
    envelope.gain.setValueAtTime(.85,now);
    envelope.gain.setValueAtTime(.85,now+end*.74);
    envelope.gain.linearRampToValueAtTime(0,now+end);
    oneShots.set(node,{channel,envelope});
    node.start(now,0,end);
   }else{
    envelope.gain.value=extra?extraVolume/100:1;
    oneShots.set(node,{channel,envelope,extra});
    node.start(now);
   }
   node.onended=()=>removeEffect(node);
   return true;
  }catch{return false;}
 }
 function save(){
  try{localStorage.setItem(storage,JSON.stringify(prefs));persist=true}catch{persist=false;}
 }
 function update(next,gestureEvent){
  prefs={...prefs,...next};
  for(const [channel,bus] of [['se',seBus],['impact',impactBus]]){
   if(!level(channel))stopEffects(channel);
   // WebKit can leave scheduled gain readings stale on an idle input.
   // With no audible source on this bus there is nothing to ramp or click.
   if(bus&&![...oneShots.values()].some(v=>v.channel===channel)){
    bus.gain.cancelScheduledValues(0);
    bus.gain.value=level(channel);
   }else gain(bus,level(channel));
  }
  if(!want()&&inMode)shut(false);
  if(!canRecover()&&checking){cancelCheck();needsTap=false;}
  if(gestureEvent&&inMode)gesture();
  sync();draw();
 }
 function draw(){
  if(!q('audio-music'))return;
  for(const k of keys){
   q('audio-'+k+'-on').checked=prefs[k+'On'];
   const slider=q('audio-'+k);slider.value=prefs[k];slider.disabled=!prefs[k+'On'];
   q('audio-'+k+'-value').textContent=prefs[k]+'%';
   slider.setAttribute('aria-valuetext',prefs[k]+'パーセント');
  }
  const note=q('audio-status');
  note.textContent=!persist?'ブラウザが端末への保存を許可していません。':
   flag==='failed'?'読み込めない音があります。対戦はそのまま遊べます。':
   inMode&&needsTap&&keys.some(k=>level(k)>0)?'音が出ない場合は画面をタップしてください。':'';
 }
 function install(){
  for(const k of keys){
   q('audio-'+k+'-on').addEventListener('change',e=>update({[k+'On']:e.target.checked},true));
   q('audio-'+k).addEventListener('input',e=>update({[k]:Number(e.target.value)},true));
  }
  document.addEventListener('visibilitychange',()=>visibility(!document.hidden));
  window.addEventListener('pagehide',()=>visibility(false));
  window.addEventListener('pageshow',()=>visibility(!document.hidden));
  document.addEventListener('click',event=>{if(event.isTrusted)gesture();},true);
  draw();prime(); // decode early, never start a source until mode selection
 }
 function inspect(){
  return {prefs:{...prefs},inMode,visible,flag,state:ctx?.state,pending:checking,verified,needsTap,playing:!!track,serial:track?.serial||0,
   fading,offset:track?(track.offset+Math.max(0,rate()-track.started))%duration():offset,
   buffers:Object.fromEntries(Object.entries(tracks).map(([key,b])=>[key,b.duration])),
   frames:tracks.music?.length,loopStart,loopEnd,loopDuration:duration(),musicGain:musicBus?.gain.value,seGain:seBus?.gain.value,impactGain:impactBus?.gain.value,effects:oneShots.size};
 }
 return {update,install,enter,exit,beginRound,cue,stopExtra,reset:()=>{update(preset,true);return persist;},inspect};
})();

const battleSound=(()=>{
 const started=new Set();
 function begin(){started.clear();stageSound.beginRound();}
 function emit(name){if(started.has(name))return;started.add(name);stageSound.cue(name);}
 function decisive(key){emit(key==='crush'?'break':key);}
 function arrived(outcome){if(outcome!=='tie')emit(outcome==='win'?'hitEnemy':'hitHero');}
 return {begin,decisive,arrived,celebrated:()=>emit('victory'),tie:()=>emit('shield')};
})();
