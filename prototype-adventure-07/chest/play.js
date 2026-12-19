const box=document.querySelector('#box'),scene=document.querySelector('#scene');
box.onclick=()=>{
 if(box.disabled)return;
 box.disabled=true;window.chestTap?.();
 box.animate([{filter:'brightness(1)'},{filter:'brightness(1.65)'},{filter:'brightness(1)'}],360);
 setTimeout(()=>scene.classList.add('open'),150);
 setTimeout(()=>window.chestDone?.(),3510);
};
