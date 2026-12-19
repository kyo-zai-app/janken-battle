const music=["assets/audio/harvest6.mp3", "assets/audio/music.mp3", "assets/audio/extra/A01.mp3", "assets/audio/harvest6-box.mp3", "assets/audio/stream.mp3"];
const frameB=battle,ctx2=fx2.getContext('2d'),ac=new (window.AudioContext||window.webkitAudioContext)(),vol=[...settings.querySelectorAll('input[type=range]')],buttons=[...document.querySelectorAll('[data-type]')];
let mode='C',state='home',muted=true,track=null,lastMode=false,buf;
const clips=new Map(),buffers=[];
function loadClip(i){
 if(!clips.has(i)){
  const task=fetch(music[i],{priority:'low'}).then(r=>{
   if(!r.ok)throw Error(music[i]);return r.arrayBuffer()
  }).then(data=>ac.decodeAudioData(data)).then(audio=>{
   if(clips.get(i)===task)buffers[i]=audio;
   return audio
  }).catch(()=>{if(clips.get(i)===task)clips.delete(i);return null});
  clips.set(i,task)
 }
 return clips.get(i)
}
function releaseClip(i){clips.delete(i);buffers[i]=null}
const audioReady=Promise.all([0,1,2].map(loadClip)).then(()=>buf=buffers);
const bf=frameB.contentWindow;
function stop(sec=.35){if(!track)return;let {a,g}=track,t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+sec);a.stop(t+sec+.01);track=null}
function playClip(i){if(muted||!buf?.[i])return;let a=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime;a.buffer=buf[i];a.connect(g).connect(ac.destination);if(i!==2){stop();track={a,g};a.loop=true;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(+vol[0].value/100*(i===4?2.13:1),t+(i===4?.85:.42))}else g.gain.value=vol[1].value/100;a.start()}
vol[0].addEventListener('input',()=>{if(track)track.g.gain.setTargetAtTime(vol[0].value/100,ac.currentTime,.03)})
function breeze(){if(muted)return;let a=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+.09;
a.buffer=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);let arr=a.buffer.getChannelData(0);for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1;
f.type='bandpass';f.Q.value=.72;f.frequency.setValueAtTime(320,t);f.frequency.linearRampToValueAtTime(1250,t+.36);f.frequency.exponentialRampToValueAtTime(270,t+.92);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.105*vol[1].value/100,t+.35);g.gain.linearRampToValueAtTime(0,t+.95);a.connect(f).connect(g).connect(ac.destination);a.start(t)}
function toggle(on){muted=!on;bf.fxSilent=muted;sound.textContent=on?'♪ 音を消す':'♪ 音を出す';if(on){ac.resume();audioReady.then(()=>{if(state!=='busy')playClip(state==='home'?0:1)})}else stop(.08)}
sound.onclick=()=>toggle(muted);
document.addEventListener('visibilitychange',()=>{if(document.hidden)ac.suspend();else if(!muted)ac.resume()})
