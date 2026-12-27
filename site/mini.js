/* Mini-fenêtre : elle reste devant le jeu et juge l'objet copié avec le moteur de la page (window.SOE).
   Règle GGG respectée : le presse-papiers n'est lu qu'une fois, à chaque clic du joueur. Rien n'est envoyé au jeu. */
{
const PIP='documentPictureInPicture'in window,B=[...document.querySelectorAll('[data-mini]')],info=document.getElementById('mini-info');
let w=null,dernier='';
if(!PIP){for(const b of B)b.hidden=true;if(info)info.textContent='La mini-fenêtre demande Chrome ou Edge sur un ordinateur. Ici, colle le texte de ton objet plus bas.'}
const abs=u=>new URL(u,document.baseURI).href;
function rend(txt,place){
  const d=w.document,v=d.getElementById('v'),A=window.SOE,E=A.E;dernier=txt;
  let r=null;try{r=A.juge(txt,place)}catch(e){console.error(e);v.innerHTML='<p class="mid">Je n\'ai pas réussi à lire cet objet. Colle-le dans l\'onglet Comparer du site.</p>';return}
  d.getElementById('p').textContent=A.nom()+', niveau '+A.niveau();
  if(!r){v.innerHTML='<p class="mid">Ce n\'est pas un objet PoE2. Survole l\'objet en jeu, fais Ctrl+C, puis reclique.</p>';return}
  if(r.bad){v.innerHTML=`<p class="mid">« ${E(r.cls||r.nom)} » : ce type d'objet n'est pas noté.</p>`;return}
  const h=A.resist(),R=Object.keys(A.EL).filter(k=>r.res[k]!=h[k]);
  v.innerHTML=`<h1 style="color:${r.coul}">${E(r.o.name)}</h1><p class="verdict ${r.avis[1]}">${r.avis[0]}</p>
<p class="contre">${r.cur?`Face à ${E(r.cur.name)}`:'Emplacement vide'}</p>
<div class="notes"><div><span>Le tien</span><b style="color:${A.col(r.s0)}">${r.cur?A.nt(r.s0):'–'}</b></div><div><span>Celui-ci</span><b style="color:${A.col(r.s1)}">${A.nt(r.s1)}</b></div>${r.dpsOK?`<div><span>${r.dpsNom}</span><b class="${r.dps>.5?'ok':r.dps<-.5?'bad':'dim'}">${A.sg(r.dps)} %</b></div>`:''}${r.life?`<div><span>Vie</span><b class="${r.life>0?'ok':'bad'}">${A.sg(r.life)}</b></div>`:''}</div>
${r.o.uni?'<p class="mid">Unique : ses effets spéciaux ne sont pas chiffrés.</p>':''}${r.warn.map(x=>`<p class="mid">${x}</p>`).join('')}
${r.same?'':`<table><thead><tr><th></th><th>Le tien</th><th>Celui-ci</th><th>Écart</th></tr></thead><tbody>${r.lignes}</tbody></table>`}
${R.length&&!r.same?`<p class="res">Après : ${R.map(k=>`<span>${A.EL[k]} <b class="${r.res[k]>=75?'ok':'bad'}">${r.res[k]} %</b></span>`).join(' ')}</p>`:''}
${r.sl.length>1?`<label>À la place de <select id="pl">${r.sl.map(s=>`<option value="${s}" ${s==r.s?'selected':''}>${A.SL[s]}${A.porte(s)?' : '+E(A.porte(s).name):' (vide)'}</option>`).join('')}</select></label>`:''}
<button id="site">Voir le détail sur le site</button>`;
  const pl=d.getElementById('pl');if(pl)pl.onchange=()=>rend(dernier,pl.value);
  d.getElementById('site').onclick=()=>{A.compare(dernier);window.focus()};
}
async function ouvre(){
  if(w){w.focus();return}
  try{w=await documentPictureInPicture.requestWindow({width:380,height:560})}catch(e){if(info)info.textContent="La mini-fenêtre n'a pas pu s'ouvrir. Réessaie, ou colle ton objet plus bas.";return}
  const d=w.document;d.documentElement.lang='fr';d.title='Stuff of Exile';
  {const l=d.createElement('link');l.rel='stylesheet';l.href=abs('site/mini.css');d.head.append(l)}
  d.body.innerHTML=`<header><button id="lire">Juger l'objet copié</button><p id="p"></p></header><main id="v" aria-live="polite"><p>En jeu : <kbd>Ctrl</kbd> + <kbd>C</kbd> sur un objet, puis clique sur le bouton.</p><p class="dim">La première fois, le navigateur te demande l'accès au presse-papiers : accepte.</p></main>`;
  d.getElementById('p').textContent=window.SOE.nom()+', niveau '+window.SOE.niveau();
  d.getElementById('lire').onclick=async()=>{let t;try{t=await w.navigator.clipboard.readText()}catch(e){d.getElementById('v').innerHTML='<p class="mid">Le navigateur a refusé la lecture. Fais Ctrl+V ici à la place.</p>';return}rend(t)};
  d.addEventListener('paste',e=>{e.preventDefault();rend(e.clipboardData.getData('text'))});
  w.addEventListener('pagehide',()=>{w=null});
}
for(const b of B)b.onclick=ouvre;
window.SOE_MINI={rend,ouvre,fen:()=>w};
}
