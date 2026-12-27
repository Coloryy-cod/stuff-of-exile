/* onglet Ladder. Relevé : document ladder/current de la base s'il est plus récent, sinon ladder/releve.json.
   Équipements : ladder/stuff.json. A : fonctions prêtées par l'app (it, P, parse, E, n0). */
{
const NOTE=x=>x>=90?'S':x>=75?'A':x>=55?'B':x>=35?'C':'D',col=l=>`var(--${/^[SABCD]$/.test(l)?l:'dim'})`;
/* les poids et la lecture des stats viennent de l'app (POIDS, stat, ST) : une pièce a la même note ici et dans Équipement */
const TY={Arme:'w1',Torse:'body',Casque:'helm',Gants:'glo',Bottes:'boo',Bague:'ring',Amulette:'amu'},W=Object.fromEntries(Object.keys(TY).map(t=>[t,1])),pw=t=>A.POIDS[TY[t]],
val=(o,t)=>Object.fromEntries(Object.keys(pw(t)).map(k=>[k,A.stat(o,k)])),
MIEN={Casque:['helm'],Torse:['body'],Gants:['glo'],Bottes:['boo'],Amulette:['amu'],Ceinture:['belt'],'Bague 1':['r1'],'Bague 2':['r2'],Arme:['w1']},
VUES={classes:'Tier list',builds:'Builds par classe',stuff:'Stuff à viser'},
REGLE={S:'Domine : au moins 20 % des joueurs de dégâts du top 1000',A:'',B:'',C:'',D:''};
let A,box,D=null,G=null,vue='classes',bld='',who='',last='',M0=[],lance=0,rate=0;
try{const v=localStorage.getItem('poe2-ladder-vue');if(VUES[v])vue=v}catch(e){}
const ok=d=>d&&typeof d=='object'&&Array.isArray(d.asc)&&d.asc.length&&d.classes&&typeof d.classes=='object'&&!isNaN(Date.parse(d.updatedAt)),
recoit=d=>{if(!ok(d)||D&&Date.parse(d.updatedAt)<=Date.parse(D.updatedAt))return;D=d;rend()},
lire=async f=>{const r=await fetch(f);if(!r.ok)throw 0;return r.json()};
function charge(){if(lance)return;lance=1;
 lire('ladder/releve.json').then(recoit).catch(()=>{rate=1;rend()});lire('ladder/stuff.json').then(d=>{G=d;rend()}).catch(()=>{G={joueurs:[]};rend()});
 A.DB.then(db=>db?.doc('ladder/current').onSnapshot(s=>{if(s.exists)recoit(JSON.parse(JSON.stringify(s.data())))},()=>{}))}
const lien=(u,t)=>/^https:\/\/poe\.ninja\//.test(u||'')?`<a href="${A.E(u)}" target="_blank" rel="noopener">${A.E(t)}</a>`:A.E(t),
ma=()=>String(A.P().cls||'duelist').toLowerCase();
/* ---------- tier list ---------- */
function vTiers(){const L={S:[],A:[],B:[],C:[],D:[],'?':[]};for(const x of D.asc)(L[x.note]||L['?']).push(x);
 return`<h2>Les ascendances qui tiennent le ladder</h2><div class="l-tiers">${Object.keys(L).map(k=>`<div style="--c:${col(k)}"><b>${k}</b><ul>${L[k].map(x=>`<li class="${String(x.c).toLowerCase()==ma()?'me':''}">${A.E(x.n)}<small>${A.E(x.c)}, ${A.n0(x.top)} joueur${x.top>1?'s':''}</small></li>`).join('')||`<li class="dim">${k=='S'?'Personne ne domine : il faudrait 20 % des joueurs de dégâts du top 1000.':'Aucune'}</li>`}</ul></div>`).join('')}</div>
 <p class="dim s">S domine le ladder, A très solide, B bon en fin de jeu, C niche, D difficile. « ? » : moins de trois profils de dégâts visibles.</p>
 <details><summary>Comment c'est noté</summary><p>60 % de la note vient de la présence dans le top 1000, supports de groupe retirés, et 40 % de la puissance (survie et DPS) de 50 profils au plus. Le ladder classe à l'expérience : il montre qui farme beaucoup et meurt peu, pas qui finit les maps le plus vite.</p><p>Les compagnons et les créatures sont sous-notés, car poe.ninja calcule mal leurs dégâts. C'est le cas d'une partie des Knight.</p></details>`}
/* ---------- builds par classe ---------- */
function vBuilds(){const C=D.classes,K=Object.keys(C).sort((a,b)=>(b.toLowerCase()==ma())-(a.toLowerCase()==ma()));
 return`<h2>Un build speed et un build push par classe</h2><p>Speed : il nettoie vite. Push : il encaisse les maps difficiles. Ce choix est un avis, tiré des 50 premiers joueurs visibles de chaque classe. EHP et DPS sont les médianes de ceux qui jouent le build.</p><div class="l-cls">${K.map(c=>{const x=C[c],T=x.top||[],li=(n,L)=>`<div class="l-p"><span>${n}</span><div>${L?.length?L.map(b=>`<b>${A.E(b.b)}</b><small>${A.n0(b.nb)} joueurs, EHP ${A.E(b.e)}, DPS ${A.E(b.d)}. ${lien(b.u,'Voir '+b.j)}</small>`).join(''):'<span class="dim">Rien de solide cette semaine</span>'}</div></div>`;
 return`<article><h3>${A.E(c)}${x.maigre?'<small class="mid">Rare au top 1000</small>':''}</h3>${li('Speed',x.speed)}${li('Push',x.push)}<details data-k="b-${A.E(c)}"><summary>Builds du top ${A.n0(x.pro||0)}</summary><table class="l-t"><thead><tr><th>Joueurs</th><th>Build</th><th>EHP</th><th>DPS</th></tr></thead><tbody>${(x.builds||[]).map(b=>`<tr><td>${A.n0(b.nb)}</td><td>${lien(b.u,b.s||'Compétence non lue')}<small>${A.E(b.a)}</small></td><td>${A.E(b.e)}</td><td>${A.E(b.d)}</td></tr>`).join('')}</tbody></table></details><details data-k="${A.E(c)}"><summary>Top ${T.length}</summary><table class="l-t"><thead><tr><th>Rang</th><th>Joueur</th><th>EHP</th><th>DPS</th></tr></thead><tbody>${T.map(t=>`<tr><td>${t.r?A.n0(t.r):'&gt;1000'}</td><td>${lien(t.u,t.n)}<small>${A.E(t.s?t.s+', ':'')}${A.E(t.a)}</small></td><td>${A.E(t.e)}</td><td>${A.E(t.d)}</td></tr>`).join('')}</tbody></table></details></article>`}).join('')}</div>`}
/* ---------- stuff à viser ---------- */
const lu=x=>x.o??=A.parse(x.raw),armes=j=>j.items.filter(x=>!x.u&&lu(x).pdps>=500),moy=(L,t)=>{const r={};for(const o of L){const v=val(o,t);for(const k in v)r[k]=(r[k]||0)+v[k]/L.length}return r},
type=s=>/^Bague/.test(s)?'Bague':s,
rares=(j,t)=>t=='Arme'?armes(j):j.items.filter(x=>type(x.s)==t&&!x.u),
/* cinq joueurs ou plus : médiane de leurs pièces rares, s'ils sont au moins trois à en porter une ; sinon, la pièce du meilleur */
grand=()=>M0.length>=5,
refDe=(R,t)=>{if(!grand()){const L=rares(R,t);return L.length?moy(L.map(lu),t):null}const V=M0.map(j=>rares(j,t)).filter(L=>L.length).map(L=>moy(L.map(lu),t));if(V.length<3)return null;const r={};for(const k in V[0]){const a=V.map(v=>v[k]).sort((x,y)=>x-y),m=a.length>>1;r[k]=a.length%2?a[m]:(a[m-1]+a[m])/2}return r},
proche=(o,r,t)=>{const v=val(o,t),w=pw(t),k=Object.keys(w).filter(k=>r[k]>0),s=k.reduce((a,k)=>a+w[k],0);return s?{x:Math.round(k.reduce((a,q)=>a+w[q]*Math.min(1,v[q]/r[q]),0)/s*100),l:k.map(q=>[A.ST[q],v[q],Math.round(r[q])])}:null};
/* une pièce face à la référence : note, ou explication quand une note n'aurait pas de sens */
function juge(o,x,R,t){if(!W[t])return o?{t:o.name}:null;if(!o)return{t:'Emplacement vide'};const r=refDe(R,t);if(o.uni)return{t:'À toi : '+o.name,u:1};if(!r)return{t:'Unique visé, pas de note'};const p=proche(o,r,t);return p&&{t:o.name,n:NOTE(p.x),x:p.x,l:p.l}}
function vStuff(){const J=G?.joueurs||[];if(!J.length)return`<p>${G?'Les équipements n\'ont pas pu se charger : recharge la page.':'Chargement des équipements…'}</p>`;
 const BL=[...new Set(J.map(j=>j.b))];if(!BL.includes(bld))bld=(A.isC()&&BL.find(b=>/^Cyclone Master/.test(b)))||BL[0];const M=M0=J.filter(j=>j.b==bld),R=M.find(j=>j.ref)||M[0],j=M.find(y=>y.n==who)||R,moi=j==R,noter=!/^Compagnon/.test(bld),duel=ma()=='duelist',vus=new Set();
 const ligne=x=>{const arme=armes(j).includes(x),t=arme?'Arme':type(x.s);let q=null;
  if(noter&&moi&&duel){if(!vus.has(arme?'Arme':x.s)&&(arme||!/arme|main/i.test(x.s))){vus.add(arme?'Arme':x.s);const S=(MIEN[arme?'Arme':x.s]||[]).map(A.it).filter(Boolean),o=arme?S.sort((a,b)=>b.pdps-a.pdps)[0]:S[0];
    q=x.u&&!(grand()&&(arme||W[t])&&refDe(R,t))?(o&&o.uni&&bas(o.name)==bas(x.n)?{t:'Tu l\'as déjà'}:o?{t:'À toi : '+o.name}:null):juge(o,x,R,t);if(q&&arme&&o?.uni){const p=proche(o,refDe(R,'Arme'),'Arme');q={t:o.name,n:NOTE(p.x),x:p.x,l:p.l}}}}
  else if(noter&&!moi&&!x.u&&(arme||W[t]&&!/arme|main/i.test(x.s)))q=juge(lu(x),x,R,t);
  return`<details class="l-it" data-k="${A.E(x.s)}"><summary><span><small>${A.E(x.s)}</small><span class="${x.u?'uni':''}">${A.E(x.n)}</span><small>${A.E(x.b)}</small></span><span class="l-n" style="--c:${col(q?.n)}">${q?`<small>${A.E(moi&&q.n?'À toi : '+q.t:moi?q.t:'')}${q.x!=null?`<br>${q.x} %`:''}</small>${q.n?`<b>${q.n}</b>`:''}`:''}</span></summary>${q?.l?`<table class="l-cmp"><thead><tr><th></th><th>${moi?'Toi':'Lui'}</th><th>${grand()?'Médiane':'Référence'}</th></tr></thead><tbody>${q.l.map(r=>`<tr><td>${r[0]}</td><td>${A.n0(r[1])}</td><td>${A.n0(r[2])}</td></tr>`).join('')}</tbody></table>`:''}<ul>${x.m.map(m=>`<li class="${m[1]}">${A.E(m[0])}</li>`).join('')}</ul></details>`};
 const notes=moi&&duel&&noter;
 return`<h2>Le stuff des meilleurs Duelist</h2><p>${grand()?'Ta note se lit face à la médiane des cinq meilleurs joueurs du build, au compromis entre survie et DPS. Le premier est affiché : c\'est le cap.':'La référence est le joueur du top 10 au meilleur compromis entre survie et DPS.'} C'est du stuff de fin de ligue, donc un cap, pas un premier achat.</p>
 <div class="l-pick"><label>Build<select id="l-b">${BL.map(b=>`<option ${b==bld?'selected':''}>${A.E(b)}</option>`).join('')}</select></label><label>Joueur<select id="l-w">${M.map(y=>`<option value="${A.E(y.n)}" ${y==j?'selected':''}>${A.E(y.n)}${y==R?grand()?' (le cap)':' (référence)':''}</option>`).join('')}</select></label></div>
 <div class="l-who"><b>${A.E(j.n)}</b><span>${j.r?A.n0(j.r)+'<sup>e</sup> du ladder':'Hors top 1000'}, niveau ${A.n0(j.l)}</span><span>EHP ${A.E(j.e)}, DPS ${A.E(j.d)}</span>${lien(j.u,'Profil poe.ninja')}</div>
 ${M.length<2?'<p class="s mid">Un seul joueur du top 10 joue ce build : référence fragile.</p>':''}${G.infos?.[bld]?`<p class="s">${A.E(G.infos[bld])}</p>`:''}${noter?'':'<p class="s mid">Pas de note ici : ce build tape avec ses compagnons, et les poids sont faits pour les attaques.</p>'}${noter&&moi&&!duel?'<p class="s dim">Choisis un personnage Duelist pour comparer ton stuff à cette référence.</p>':''}
 <div class="l-g"><div><h3>${notes?(grand()?'Le stuff du premier, et ta note face à la médiane':'La référence, et ta note en face'):moi?'La référence':grand()?'Son stuff, noté face à la médiane':'Son stuff, noté face à la référence'}</h3>${j.items.map(ligne).join('')}</div><div class="l-side"><h3>Passifs clés</h3><ul>${[...j.cles,...j.noeuds].map(x=>`<li>${A.E(x)}</li>`).join('')}</ul><h3>${A.E(j.gemme[0]||'Gemmes')}</h3><ul>${j.gemme.slice(1).map(x=>`<li>${A.E(x)}</li>`).join('')}</ul><h3>Joyaux</h3><ul>${j.joyaux.map(x=>`<li>${A.E(x)}</li>`).join('')}</ul>
 <h3>Lire les notes</h3><p>S : 90 % de la référence ou plus. A : 75. B : 55. C : 35. D : en dessous.</p><p class="s dim">C'est la même échelle et les mêmes poids que dans Équipement. Les poids sont un choix maison : une arme, c'est 70 % de DPS physique et 30 % de niveaux de compétence. Un D peut rester utile, par exemple une bague qui complète tes résistances. Les uniques ne sont pas notés.</p></div></div>`}
const bas=s=>String(s).replace(/’/g,"'").trim().toLowerCase();
/* ---------- affichage ---------- */
function rend(){if(!box||!A||box.closest('section').hidden)return;if(document.activeElement?.matches?.('#ladder select')&&last)document.activeElement.blur();
 let h;if(!D)h=`<h2>Ladder</h2><p>${rate?'Le relevé n\'a pas pu se charger : recharge la page.':'Chargement du ladder…'}</p>`;
 else{const d=new Date(D.updatedAt),vieux=Date.now()-d>9*864e5;h=`<div class="l-top"><div class="l-views" role="group" aria-label="Vues du ladder">${Object.keys(VUES).map(k=>`<button data-v="${k}" class="${k==vue?'go':''}" aria-pressed="${k==vue}">${VUES[k]}</button>`).join('')}</div><p class="s ${vieux?'mid':'dim'}" style="margin:0">Relevé du ${d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',timeZone:'Europe/Paris'})}, ${A.n0(D.vus)} profils visibles sur ${A.n0(D.total)}${vieux?'. Il a plus de 9 jours':''}</p></div>${{classes:vTiers,builds:vBuilds,stuff:vStuff}[vue]()}
 <p class="s dim" style="margin-top:24px">Sources : <a href="https://pathofexile2.com/en/ladder/Conquerors%20of%20Wraeclast" target="_blank" rel="noopener">ladder officiel</a> pour les rangs, <a href="https://poe.ninja/poe2/builds/conquerorsofwraeclast" target="_blank" rel="noopener">poe.ninja</a> pour les builds. Le DPS est une estimation.${vue=='stuff'&&G?.at?` Équipements relevés le ${new Date(G.at).toLocaleDateString('fr-FR',{day:'numeric',month:'long',timeZone:'Europe/Paris'})}.`:''}</p>`}
 if(h==last)return;const o=new Set([...box.querySelectorAll('details[open][data-k]')].map(x=>x.dataset.k));last=h;box.innerHTML=h;for(const x of box.querySelectorAll('details[data-k]'))if(o.has(x.dataset.k))x.open=true}
window.LADDER={show(e,a){A=a;if(box!=e){box=e;last='';
  e.addEventListener('click',q=>{const v=q.target.closest('[data-v]')?.dataset.v;if(!v)return;vue=v;try{localStorage.setItem('poe2-ladder-vue',v)}catch(x){}rend();box.querySelector(`[data-v="${v}"]`)?.focus({preventScroll:true})});
  e.addEventListener('change',q=>{const id=q.target.id;if(id=='l-b'){bld=q.target.value;who=''}else if(id=='l-w')who=q.target.value;else return;last='';rend();document.getElementById(id)?.focus({preventScroll:true})})}
 charge();rend()}};
}
