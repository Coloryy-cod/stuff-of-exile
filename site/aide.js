/* bulles d'aide au survol ou au clavier ([data-bulle]) et accès direct au mode d'emploi ([data-aide]) */
{
const b=document.createElement('div');b.id='bulle';b.role='tooltip';b.hidden=true;document.body.append(b);let sur=null;
const ferme=()=>{sur?.removeAttribute('aria-describedby');sur=null;b.hidden=true},
ouvre=e=>{if(e==sur)return;ferme();if(!e)return;sur=e;b.textContent=e.dataset.bulle;b.hidden=false;e.setAttribute('aria-describedby','bulle');const r=e.getBoundingClientRect(),w=b.offsetWidth,h=b.offsetHeight;b.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';b.style.top=(r.top-h-8>4?r.top-h-8:r.bottom+8)+'px'},
cible=e=>e.target.closest?.('[data-bulle]')||null;
document.addEventListener('mouseover',e=>ouvre(cible(e)));document.addEventListener('focusin',e=>ouvre(e.target.matches(':focus-visible')?cible(e):null));
document.addEventListener('focusout',ferme);document.addEventListener('click',ferme,true);addEventListener('scroll',ferme,true);document.addEventListener('keydown',e=>{if(e.key=='Escape')ferme()});
document.addEventListener('click',e=>{const k=e.target.closest?.('[data-aide]')?.dataset.aide;if(!k)return;go('me');const c=document.getElementById(k);if(c.tagName=='DETAILS')c.open=true;c.scrollIntoView();(c.querySelector('summary')||c).focus({preventScroll:true})});
}
