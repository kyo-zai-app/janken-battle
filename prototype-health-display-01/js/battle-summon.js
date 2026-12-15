/* Only the arena's hand entrance. These short palettes are intentionally
   distinct from the recap and add no sound, timers, or attack-frame work. */
const battleSummon=(()=>{
 const svg='http://www.w3.org/2000/svg';
 const paths={
  mist:{
   back:`<path d="M-50 19Q-62 9-49-2Q-57-20-39-27Q-32-40-13-33Q-4-48 13-37Q32-46 37-29Q54-28 53-11Q62-2 54 14Q46 27 29 27Q13 38-5 32Q-25 39-34 27Q-43 30-50 19Z" fill="#e6d1a4" stroke="#947f5c" stroke-width="2.4"/><path d="M-41 8Q-37-8-20-2Q-25-23-3-22Q17-24 23-12Q42-19 44-1Q35 18 18 14Q3 32-10 17Q-31 28-41 8Z" fill="#f8e9c9"/>`,
   front:`<path d="M-54 5Q-57-11-43-16Q-33-28-18-20Q-9-36 8-27Q25-33 36-21Q53-19 52-3Q63 8 51 20Q42 32 28 26Q16 39 4 28Q-13 37-26 26Q-41 31-46 19Q-57 17-54 5Z" fill="#fff1d3" stroke="#ad936a" stroke-width="1.9"/><path d="M-46 7Q-31-9-16 7Q-20-10-5-14Q13-18 20-3Q34-11 44 1Q47 13 32 19Q20 12 8 22Q2 15-12 23Q-26 13-36 19Z" fill="#e2caa1"/><path d="M-33 4Q-25-4-15 2m26-19q10-3 15 4m-3 25q11-6 17-3" fill="none" stroke="#fff8e7" stroke-width="2.8" stroke-linecap="round"/><path d="M-55-7q-11-2-11-10m117-9q8-4 16 2m-7 53q7 4 10-1m-125 0q-7 7-14 3" fill="none" stroke="#fff6dd" stroke-width="4" stroke-linecap="round"/>`
  },
  gust:{
   back:`<path d="M-75 30C-56 31-53-49 19-47Q54-47 60-28Q75-2 60 19M-61 2Q-26-42 27-25Q55-14 49 4Q43 25 15 20Q-7 17 0 5" fill="none" stroke="#365f52" stroke-opacity=".64" stroke-width="11" stroke-linecap="round"/><path d="M-75 30C-56 31-53-49 19-47Q54-47 60-28Q75-2 60 19M-61 2Q-26-42 27-25Q55-14 49 4Q43 25 15 20Q-7 17 0 5" fill="none" stroke="#e1f4d0" stroke-width="4.1" stroke-linecap="round"/>`,
   front:`<path d="M-70 10Q-55 41-1 42Q51 42 69 11Q77-5 64-17M-53 36Q-4 61 50 35M-36-17Q-19-31 12-26" fill="none" stroke="#edf8d6" stroke-width="5" stroke-linecap="round"/><path d="M-40 25Q-64 8-71 27Q-55 40-40 25ZM48 23Q54 4 68 10Q68 27 48 23ZM14-35Q8-52 28-52Q31-39 14-35Z" fill="#91aa4d" stroke="#486841" stroke-width="1.7"/><path d="m-68 27 23-1m96-5 12-8m-45-52 8-9" stroke="#e6efaf" stroke-width="1.7"/>`
  },
  seal:{
   back:`<ellipse cy="20" rx="55" ry="22" fill="#efbd62" fill-opacity=".7" stroke="#fff0ad" stroke-width="3"/><ellipse cy="20" rx="47" ry="17" fill="none" stroke="#fffdf0" stroke-width="2.5"/><path d="M-43 18Q-39-17-25-39Q-21 1-5 16Q12 12 22-43Q36-17 44 21" fill="#ffe597" opacity=".64"/><path d="M-39 16-35-32m16 33 9-52m28 65 10-52m13 47 16-33" stroke="#fff5ba" stroke-width="2.8" stroke-linecap="round"/>`,
   front:`<path d="M-57 26Q-35 47 0 45Q36 44 57 26M-43 32Q-14 45 13 40Q34 37 45 30" fill="none" stroke="#fff3b5" stroke-width="3.8" stroke-linecap="round"/><path d="M0-61Q3-49 15-46Q2-44 0-31Q-3-44-15-46Q-3-49 0-61Zm-47 23q2 9 9 11-7 2-9 10-2-9-9-10 7-2 9-11zm90-1q2 8 10 11-8 2-10 11-2-9-10-11 8-3 10-11z" fill="#fff9d8" stroke="#bf8548" stroke-width="1.65"/><path d="m-58-5-9-8m127 7 10-9m-87-27-4-8m50 5 6-9" stroke="#fff7ba" stroke-width="2.5" stroke-linecap="round"/>`
  }
 };
 const slots=new WeakMap();
 const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 function install(slot,mode){
  const r=slot.root;
  let parts=slots.get(r);
  if(!parts){
   const back=document.createElementNS(svg,'g'),front=document.createElementNS(svg,'g');
   back.classList.add('arena-summon','arena-summon-back');front.classList.add('arena-summon','arena-summon-front');
   // Independent SVG roots: an effect keeps following its authored
   // placement, not the separately retimed live hand.
   r.before(back);r.after(front);parts={back,front,mode:null};slots.set(r,parts);
  }
  if(parts.mode!==mode){
   for(const k of ['back','front']){
    parts[k].innerHTML=paths[mode]?.[k]??'';
    parts[k].toggleAttribute('hidden',!paths[mode]);parts[k].style.opacity='0';
   }
   parts.mode=mode;
  }
  clear(parts);
  return parts;
 }
 function clear(parts){parts.back.style.opacity=parts.front.style.opacity='0'}
 function authoredEnd(extra,heroDelay){return 1.03*(extra+heroDelay+220)}
 function draw(parts,mode,time,lead,extra,dir,heroDelay,place){
  // The energy comes before the hand, then sheds in the attack direction.
  const endLead=extra, life=endLead+heroDelay+220;
  const rise=ease(time/102), q=ease(time/life);
  const rest=1-ease((time-lead+65)/148);
  const peel=ease((time-endLead-heroDelay*.67)/190);
  const frontOpacity=(mode==='mist'?1:.91)*rise*(1-peel)*rest;
  const load=.42+.71*ease(time/155);
  const turn=mode==='gust'?-105+165*q:mode==='mist'?-9+24*q:0;
  const stretch=mode==='seal'?.29+.87*ease(time/135):1;
  parts.back.setAttribute('transform',`${place} translate(${dir*(-15+24*q)} ${mode==='seal'?6-11*q:6-12*q}) rotate(${dir*turn}) scale(${dir*load} ${load*stretch})`);
  parts.front.setAttribute('transform',`${place} translate(${dir* (3+25*peel)} ${mode==='mist'?5-25*peel:-3-8*peel}) rotate(${dir*turn*.62}) scale(${dir*(load+.31*peel)} ${(load+.29*peel)*stretch})`);
  parts.back.style.opacity=String(rise*(1-ease((time-life*.63)/(life*.40)))*rest*.88);
  parts.front.style.opacity=String(frontOpacity);
 }
 return {install,draw,clear,authoredEnd};
})();
