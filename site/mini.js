/* Mini-fenêtre : elle reste devant le jeu et juge l'objet copié avec le moteur de la page (window.SOE).
   Règle GGG respectée : le presse-papiers n'est lu qu'une fois, à chaque clic ou appui du joueur. Rien n'est envoyé au jeu. */
{
const PIP='documentPictureInPicture'in window,B=[...document.querySelectorAll('[data-mini]')],info=document.getElementById('mini-info'),HK='soe-mini-hist',LK='soe-mini-ninja',DK='soe-mini-detail',SEUIL=5;
let w=null,dernier='',tour=0,occupe=false;
if(!PIP){for(const b of B)b.hidden=true;if(info)info.textContent='La mini-fenêtre demande Chrome ou Edge sur un ordinateur. Ici, colle le texte de ton objet plus bas.'}
const A=()=>window.SOE,abs=u=>new URL(u,document.baseURI).href,$=i=>w.document.getElementById(i),
lire=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
montre=h=>{$('v').innerHTML=h;$('v').scrollTop=0;w.scrollTo(0,0)},
titre=()=>{$('p').textContent=A().vide()?'Aucun personnage':A().nom()+', niveau '+A().niveau()};

/* garder, vendre ou jeter : le build d'abord, le prix ensuite, les jets en dernier */
function destin(r,px){
  const ok=r.avis[1]=='ok',tard=(r.no||r.tot)&&r.gain>=4,ex=px?.haut;
  if(r.same)return['Tu le portes','dim',''];
  if(ok)return['Garder','ok',r.avis[0]+(r.cur?` que ${r.cur.name}`:'')];
  if(tard)return['Garder de côté','mid',r.tot?`Il sera mieux que le tien au niveau ${r.o.req.lvl}.`:r.avis[0]+'.'];
  const pas=r.avis[2]||(r.avis[1]=='mid'?'Pas mieux que le tien.':r.no?r.avis[0]+'.':r.cur?`${r.o.uni?'D\'après ses seules stats, ':''}${r.cur.name} reste meilleur pour ton build.`:'Il ne sert pas ton build.');
  if(ex>=SEUIL)return['Vendre','vente',pas];
  if(r.o.uni)return ex!=null?['Jeter','bad',pas+' Il ne vaut presque rien.']:['Vérifier','mid',pas+(px?' Pas de prix public : regarde les annonces.':' Prix introuvable pour le moment.')];
  if(r.q==null)return['Vérifier','mid',pas+' Je n\'ai pas pu noter ses jets.'];
  if(r.q>=5.5||r.forts>=3)return['Vendre','vente',pas+' Ses jets sont bons : il mérite une recherche de prix.'];
  return['Jeter','bad',pas+' Ses jets sont trop faibles pour bien se vendre.'];
}
function prixHtml(px,rare){
  const S=A(),E=S.E;if(!px)return'<p class="prix dim">Prix indisponible pour le moment.</p>';
  const lien=(t)=>px.lien?`<a href="${E(px.lien)}" target="_blank" rel="noopener">${t}</a>`:'',div=x=>px.divine&&x>=px.divine?` <span class="dim">(${S.n1(x/px.divine)} Div)</span>`:'';
  if(px.bas==null)return`<p class="prix"><span class="dim">Pas de prix public${rare?' pour un rare':''}.</span> ${lien('Voir les annonces comparables')}</p>`;
  return`<p class="prix"><b>${px.bas==px.haut?S.fEx(px.haut):`${S.fEx(px.bas)} à ${S.fEx(px.haut)}`}</b>${div(px.haut)}${px.pile>1?` <span class="dim">les ${px.pile}</span>`:''} ${lien('Annonces')}<br><span class="dim">${px.bas!=px.haut?'Selon la version. ':''}Relevé du ${E(px.date)}, poe.ninja.${px.annonces!=null&&px.annonces<20?' Peu d\'annonces : prix fragile.':''}${px.ligue?'':' Autre ligue que la tienne.'}</span></p>`;
}
function retiens(t,nom,coul,d){const H=lire(HK,[]).filter(x=>x.t!=t);H.unshift({t,nom,coul,d:d[0],c:d[1],h:Date.now()});ecrire(HK,H.slice(0,10))}

async function rend(txt,place,o={}){
  const S=A(),E=S.E,n=++tour,double=!o.relu&&txt==dernier&&txt!='';let r=null;titre();
  try{r=S.juge(txt,place)}catch(e){console.error(e);montre('<p class="mid">Je n\'ai pas réussi à lire cet objet. Colle-le dans l\'onglet Comparer du site.</p>');return}
  if(!r){montre('<p class="mid">Je ne vois pas d\'objet PoE2.</p><p>Survole l\'objet en jeu, fais <kbd>Ctrl</kbd> + <kbd>C</kbd>, puis clique ici.</p>');return}
  dernier=txt;
  /* le prix arrive juste après le verdict : au premier objet, le fichier des prix se charge */
  let px=null,pret=false;const fini=S.prix(txt).then(x=>{px=x},e=>console.error(e)).then(()=>{pret=true});await Promise.race([fini,new Promise(k=>setTimeout(k,150))]);
  if(n!=tour||!w)return;
  const dessine=()=>{
    const alerte=double?'<p class="alerte">Même objet que juste avant. Si tu en as copié un autre, refais Ctrl+C.</p>':'';
    if(r.bad){const rare=/rare/i.test(r.o.rar),d=px?.haut==null?['Pas noté','dim','']:px.haut>=SEUIL?['A de la valeur','vente','']:['Peu de valeur','dim',''];
      montre(`${alerte}<h1>${E(r.nom||r.cls)}</h1>${pret?`<p class="verdict ${d[1]}">${d[0]}</p><p class="contre">Ce type d'objet n'est pas noté pour ton build.</p>${prixHtml(px,rare)}`:'<p class="dim">Je cherche son prix…</p>'}`);
      if(pret&&!o.relu)retiens(txt,r.nom||r.cls,'',d);return}
    const h=S.resist(),R=Object.keys(S.EL).filter(k=>r.res[k]!=h[k]),d=!pret&&r.avis[1]!='ok'&&!r.same&&r.o.uni?['…','dim','Je cherche son prix…']:destin(r,px),ouvert=lire(DK,0);
    montre(`${alerte}<h1 style="color:${r.coul}">${E(r.o.name)}</h1><p class="verdict ${d[1]}">${d[0]}</p>${d[2]?`<p class="contre">${E(d[2])}</p>`:''}
<div class="notes"><div><span>Note</span><b>${r.same||!r.cur?'':`<i style="color:${S.col(r.s0)}">${S.nt(r.s0)}</i> → `}<i style="color:${S.col(r.s1)}">${S.nt(r.s1)}</i></b></div>${r.dpsOK&&!r.same?`<div><span>${r.dpsNom}</span><b class="${r.dps>.5?'ok':r.dps<-.5?'bad':'dim'}">${S.sg(r.dps)} %</b></div>`:''}${r.life?`<div><span>Vie</span><b class="${r.life>0?'ok':'bad'}">${S.sg(r.life)}</b></div>`:''}</div>
${pret?prixHtml(px,!r.o.uni):''}${r.o.uni&&!r.same?'<p class="mid">Unique : ses effets spéciaux ne sont pas chiffrés, lis-les avant.</p>':''}${r.same?'':r.warn.map(x=>`<p class="mid">${x}</p>`).join('')}
${r.sl.length>1&&!r.same?`<label>À la place de <select id="pl">${r.sl.map(s=>`<option value="${s}" ${s==r.s?'selected':''}>${S.SL[s]}${S.porte(s)?' : '+E(S.porte(s).name):' (vide)'}</option>`).join('')}</select></label>`:''}
${r.same?'':`<button id="eq" class="${d[1]=='ok'?'go':''}">Je l'équipe</button>`}
${r.same?'':`<details id="det" ${ouvert?'open':''}><summary>Détail des écarts</summary><table><thead><tr><th></th><th>Le tien</th><th>Celui-ci</th><th>Écart</th></tr></thead><tbody>${r.lignes}</tbody></table>
${R.length?`<p class="res">Après : ${R.map(k=>`<span>${S.EL[k]} <b class="${r.res[k]>=75?'ok':'bad'}">${r.res[k]} %</b></span>`).join(' ')}</p>`:''}<button id="site">Ouvrir dans Comparer</button></details>`}`);
    if(pret&&!r.same)retiens(txt,r.o.name,r.coul,d);
    const pl=$('pl');if(pl)pl.onchange=()=>rend(dernier,pl.value,{relu:1});
    const det=$('det');if(det)det.ontoggle=()=>ecrire(DK,det.open?1:0);
    const site=$('site');if(site)site.onclick=()=>{A().compare(txt);window.focus()};
    const eq=$('eq');if(eq)eq.onclick=()=>{const nom=A().equipe(r.raw,r.s);titre();fait(`${E(nom)} est équipé.`,'Ta fiche est ajustée : notes et résistances suivent.')};
  };
  dessine();if(!pret){await fini;if(n==tour&&w)dessine()}
}
/* une action qui change le personnage se défait en un clic */
function fait(t,s){tour++;dernier='';montre(`<p class="verdict ok">C'est fait</p><p>${t}</p><p class="dim">${s}</p><button id="undo">Annuler</button>`);$('undo').onclick=()=>{A().annule();titre();montre('<p class="verdict dim">Annulé</p><p>Ton équipement est revenu comme avant.</p>')}}

function histo(){tour++;const E=A().E,H=lire(HK,[]);
  if(!H.length){montre('<p class="verdict dim">Historique vide</p><p>Les dix derniers objets jugés apparaîtront ici.</p>');return}
  montre(`<h1>Derniers objets</h1><ul>${H.map((x,i)=>`<li><button class="lig" data-i="${i}"><span style="color:${/^#\w+$/.test(x.coul)?x.coul:'inherit'}">${E(x.nom)}</span><b class="${/^\w+$/.test(x.c)?x.c:''}">${E(x.d)}</b></button></li>`).join('')}</ul><button id="vide">Vider l'historique</button>`);
  for(const b of w.document.querySelectorAll('.lig'))b.onclick=()=>rend(H[+b.dataset.i].t,undefined,{relu:1});
  $('vide').onclick=()=>{ecrire(HK,[]);histo()}}

/* ---------- Scanner mon build : le code copié sur poe.ninja, tout l'équipement en une fois ---------- */
const NINJA=/^https:\/\/poe\.ninja\/(?:[a-z-]+\/)?poe2\/profile\/[^\s"'<>]+$/i;
function aide(pb){tour++;const E=A().E,id=A().perso(),L=lire(LK,{}),u=NINJA.test(L[id])?L[id]:'';
  montre(`<h1>Scanner mon build</h1>${pb?`<p class="alerte">${pb}</p>`:''}<ol><li>${u?`<a href="${E(u)}" target="_blank" rel="noopener">Ouvre ta page poe.ninja</a>`:'Ouvre ton personnage sur <a href="https://poe.ninja/account" target="_blank" rel="noopener">poe.ninja</a>'}.</li><li>Clique sur « Copy PoB code ».</li><li>Reviens cliquer sur « Scanner mon build ».</li></ol>
<label>Adresse de ta page poe.ninja, pour y aller en un clic<input id="nin" type="url" value="${E(u)}" placeholder="https://poe.ninja/poe2/profile/…"></label><p id="nm" class="dim">poe.ninja montre une copie de ton personnage. Vérifie sa date « Last fetched ».</p>`);
  $('nin').onchange=e=>{const v=e.target.value.trim(),M=lire(LK,{});if(v&&!NINJA.test(v)){$('nm').className='mid';$('nm').textContent='Cette adresse n\'est pas une page de personnage poe.ninja.';return}if(v)M[id]=v;else delete M[id];ecrire(LK,M);aide()}}
async function scanne(t){
  const S=A(),E=S.E,n=++tour;
  if(S.vide()){montre('<p class="mid">Crée d\'abord ton personnage sur le site, puis reviens scanner ton build.</p>');return}
  montre('<p class="dim">Je lis ton build…</p>');let b;
  try{b=await SOE_SCAN.lit(t)}catch(e){console.error(e);if(n==tour)aide('Ce code est illisible ou incomplet. Copie-le de nouveau.');return}
  if(n!=tour||!w)return;titre();
  const D=SOE_SCAN.ecarts(b),C=D.filter(x=>x.etat!='meme'),h=S.resist(),K=['life','fire','cold','light','chaos','str','dex','int'],NK={life:'Vie',fire:'Feu',cold:'Froid',light:'Foudre',chaos:'Chaos',str:'Force',dex:'Dex',int:'Int'},vide=!h.life,autre=b.cls&&S.classe()&&b.cls.toLowerCase()!=S.classe().toLowerCase(),
  lvl=b.lvl!=S.niveau(),mot={vide:'retiré',deplace:'déplacé',nouveau:'nouveau',change:'changé'},
  quoi=x=>{if(x.etat=='vide')return'Vide dans ton build.';if(x.etat=='deplace')return'Porté à une autre place en jeu.';if(x.etat!='change')return'';const M=[],sd=o=>({t:Object.values(o.sd).reduce((a,b)=>a+b,0)}),d=(k,t,u='')=>{const v=Math.round((x.o[k]-x.a[k])*10)/10;if(Math.abs(v)>=1)M.push(`${v>0?'+':'−'}${S.n1(Math.abs(v))}${u} ${t}`)};
    const p=Math.round(x.o.pdps-x.a.pdps);if(Math.abs(p)>=1)M.push(`${p>0?'+':'−'}${Math.abs(p)} DPS physique`);d('life','vie');d('fire','feu',' %');d('cold','froid',' %');d('light','foudre',' %');d('chaos','chaos',' %');d('es','bouclier');d('as','vit. d\'attaque',' %');d('pa','dég. physiques');d('ea','dég. élém.');d('lvl','niveau de mêlée');{const v=sd(x.o).t-sd(x.a).t;if(v)M.push(`${v>0?'+':'−'}${Math.abs(v)} % dég. élém. ou de sorts`)}d('str','force');d('dex','dextérité');d('int','intelligence');
    return(x.a.name!=x.o.name&&SOE.base(x.a.base)?.nom!=SOE.base(x.o.base)?.nom?`Remplace ${E(x.a.name)}. `:'')+(M.slice(0,4).join(', ')||'Petites stats différentes')+'.'};
  if(!C.length&&!lvl){montre('<p class="verdict ok">Déjà à jour</p><p>Ton stuff sur le site est le même que sur poe.ninja.</p>');return}
  montre(`<h1>Ton build</h1><p class="contre">${E(b.asc||b.cls)}, niveau ${b.lvl}. ${C.length?`${C.length} pièce${C.length>1?'s':''} à mettre à jour, ${D.length-C.length} identique${D.length-C.length>1?'s':''}.`:'Seul le niveau change.'}</p>${autre?`<p class="alerte">Ce code est celui d'un ${E(b.cls)}. Vérifie que « ${E(S.nom())} » est le bon personnage.</p>`:''}
<button id="ok" class="go">Mettre à jour mon stuff</button>
<ul class="scan">${C.map(x=>`<li><span><small>${S.SL[x.s]}</small>${E((x.o||x.a).name)}</span><b class="${x.etat=='vide'?'bad':'mid'}">${mot[x.etat]}</b><em>${quoi(x)}</em></li>`).join('')}</ul>
${b.rates.length?`<p class="mid">Non reconnu : ${b.rates.map(E).join(', ')}. Copie-le en jeu avec Ctrl+C.</p>`:''}
<details><summary>Vie et résistances</summary><table><thead><tr><th></th><th>Ma fiche</th><th>Mon build</th></tr></thead><tbody>${K.map(k=>`<tr><td>${NK[k]}</td><td>${S.n0(h[k])}</td><td><b>${S.n0(b.fiche[k])}</b></td></tr>`).join('')}</tbody></table><p class="dim">Ces valeurs sont calculées par Path of Building. Il peut oublier un bonus de campagne : compare avec ta fiche en jeu.</p>${vide?'':'<button id="okc">Mettre à jour les pièces sans toucher à ma fiche</button>'}</details>`);
  const go=f=>{const N=C.length;S.importe({lvl:b.lvl,pieces:C.map(x=>[x.s,x.t]),fiche:f});titre();fait(N?`${N} pièce${N>1?'s':''} mise${N>1?'s':''} à jour, niveau ${b.lvl}.`:`Niveau ${b.lvl} enregistré.`,'Compare ta vie et tes résistances avec ta fiche en jeu.')};
  $('ok').onclick=()=>go(b.fiche);if($('okc'))$('okc').onclick=()=>go({...h});
}

/* Chrome refuse la lecture tant que la mini-fenêtre n'a pas pris la main sur le jeu : on attend qu'elle l'ait, une seconde au plus */
const active=()=>new Promise(k=>{if(!w||w.document.hasFocus())return k();const f=()=>{clearTimeout(z);w?.removeEventListener('focus',f);k()},z=setTimeout(f,1000);w.addEventListener('focus',f);w.focus()});
/* une seule lecture du presse-papiers par geste du joueur ; un refus n'a rien lu, il est retenté une fois */
async function lis(scan){
  if(occupe||!w)return;occupe=true;let t=null,err;
  try{for(let i=0;i<2&&t==null&&w;i++){await active();try{t=await w.navigator.clipboard.readText()}catch(e){err=e;await new Promise(k=>setTimeout(k,150))}}}finally{occupe=false}
  if(!w)return;if(t!=null)return recoit(t,scan);
  console.error(err);tour++;let etat='';try{etat=(await w.navigator.permissions.query({name:'clipboard-read'})).state}catch(e){}
  montre(etat=='denied'?'<p class="mid">Le presse-papiers est bloqué pour ce site.</p><p>Sur la page du site, clique sur l\'icône à gauche de l\'adresse et autorise « Presse-papiers ». En attendant, <kbd>Ctrl</kbd> + <kbd>V</kbd> ici marche aussi.</p>':`<p class="mid">La lecture n'a pas marché.</p><p>Reclique ici, ou fais <kbd>Ctrl</kbd> + <kbd>V</kbd> dans cette fenêtre.</p><p class="dim">Détail : ${A().E(err?.name)}, ${w.document.hasFocus()?'fenêtre active':'fenêtre inactive'}.</p>`)}
function recoit(t,scan){if(SOE_SCAN.ressemble(t))return scanne(t);return scan?aide():rend(t)}
async function ouvre(){
  if(w){w.focus();return}
  try{w=await documentPictureInPicture.requestWindow({width:360,height:440})}catch(e){if(info)info.textContent="La mini-fenêtre n'a pas pu s'ouvrir. Réessaie, ou colle ton objet plus bas.";return}
  const d=w.document;dernier='';d.documentElement.lang='fr';d.title='Stuff of Exile';
  {const l=d.createElement('link');l.rel='stylesheet';l.href=abs('site/mini.css');d.head.append(l)}
  d.body.innerHTML=`<header><button id="lire" class="go">Juger l'objet copié</button><nav><button id="scan">Scanner mon build</button><button id="hist">Historique</button></nav><p id="p"></p></header><main id="v" aria-live="polite"><p>En jeu : <kbd>Ctrl</kbd> + <kbd>C</kbd> sur un objet, puis clique <b>n'importe où</b> dans cette fenêtre.</p><p class="dim">La première fois, le navigateur te demande l'accès au presse-papiers : accepte.</p></main>`;
  titre();$('lire').onclick=()=>lis();$('scan').onclick=()=>lis(1);$('hist').onclick=histo;
  d.addEventListener('click',e=>{if(e.button==0&&!e.target.closest('button,a,select,option,label,input,summary,details')&&!String(w.getSelection()))lis()});
  d.addEventListener('paste',e=>{if(e.target.closest?.('input'))return;e.preventDefault();recoit(e.clipboardData.getData('text'))});
  w.addEventListener('pagehide',()=>{w=null;tour++});
  A().chargePrix();
}
for(const b of B)b.onclick=ouvre;
window.SOE_MINI={rend,ouvre,scanne,fen:()=>w};
}
