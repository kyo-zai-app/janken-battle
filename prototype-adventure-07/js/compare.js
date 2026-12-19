const board=document.querySelector('article'),nav=document.querySelector('nav'),game=document.querySelector('iframe');
let before=false;
function fit(){
 board.style.setProperty('--bar',nav.offsetHeight+'px');
 board.style.setProperty('--r',ratio.value);
}
function paint(){
 const d=game.contentDocument, i=scene.selectedIndex-1;
 if(!d.querySelector('#cover'))return;
 const showUI=ui.checked&&!document.body.classList.contains('full');
 const end=d.querySelector('#ending');
 end.dataset.scene=i;
 end.hidden=i<0;
 d.querySelector('#cover').hidden=i>=0;
 end.querySelectorAll('img').forEach((img,j)=>{if(i===j&&!img.hasAttribute('src'))img.src=img.dataset.src;img.hidden=j!==i});
 d.querySelectorAll('header,#gear,section').forEach(e=>e.hidden=!showUI);
 d.querySelector('link[href="css/wide.css"]').disabled=before;
 old.setAttribute('aria-pressed',before);wide.setAttribute('aria-pressed',!before);
 fit()
}
game.onload=paint;nav.onchange=paint;
old.onclick=()=>{before=true;paint()};wide.onclick=()=>{before=false;paint()};
full.onclick=()=>{document.body.classList.add('full');paint()};
board.onclick=()=>{document.body.classList.remove('full');paint()};
window.onkeydown=e=>{if(e.key==='Escape')board.click()};
new ResizeObserver(fit).observe(nav);fit();paint();
