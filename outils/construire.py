#!/usr/bin/env python3
"""Fabrique le site autonome à partir des fichiers de l'artefact Stuff of Exile.
   python construire.py DOSSIER_ARTEFACT DOSSIER_SITE
   Le moteur (lecture d'objet, notes, comparaison) reste celui de l'artefact : seules les
   parties qui dépendent de Claude sont remplacées. Chaque retouche vérifie qu'elle trouve
   son texte exactement une fois : si l'artefact change trop, le script s'arrête et le dit."""
import os, shutil, sys
src, out = sys.argv[1:3]
ICI = os.path.dirname(os.path.abspath(__file__))
for d in ('build', 'cours', 'habit', 'icones', 'ladder', 'passifs', 'vendre'):
    shutil.copytree(f'{src}/{d}', f'{out}/{d}', dirs_exist_ok=True, ignore=shutil.ignore_patterns('*.json') if d == 'ladder' else None)

def retouche(f, regles):
    t = open(f'{src}/{f}', encoding='utf8').read()
    for a, b in regles:
        n = t.count(a)
        if n != 1: sys.exit(f'{f} : trouvé {n} fois au lieu de 1 : {a[:90]!r}')
        t = t.replace(a, b)
    open(f'{out}/{f}', 'w', encoding='utf8', newline='\n').write(t)

AVIS_A = "v=same?[ref(r.s)?'Ta référence, verrouillée':\"C'est ton objet actuel\",'dim']:r.no?"
AVIS_B = "[ref(r.s)?'Garde ta référence':'Garde le tien','bad']"
t = open(f'{src}/index.html', encoding='utf8').read()
i = t.index(AVIS_A); avis = t[i + 2:t.index(AVIS_B, i) + len(AVIS_B)]
JA = "L=split(S.cin).slice(0,12).map(t=>{"
i = t.index(JA) + len(JA) - 1; j = t.index("return Object.assign(c.find(x=>x.s==want[k])||d,{k,sl})}", i)
fin = "return Object.assign(c.find(x=>x.s==want[k])||d,{k,sl})}"
jauge = t[i:j + len(fin)]
# l'objet que tu portes déjà est comparé à lui-même, dans quelque emplacement qu'il soit
jauge2 = jauge.replace('c.find(x=>x.s==want[k])||d', 'c.find(x=>x.s==want[k])||c.find(x=>pareil(o,it(x.s)))||(o.uni?0:c.find(x=>it(x.s)?.name==o.name))||d')
if jauge2 == jauge: sys.exit("jauge : choix de l'emplacement introuvable")
lis = lambda f: open(f'{ICI}/{f}', encoding='utf8').read().rstrip('\n')

# billets de Triman, lot 1 (28 décembre 2026)
BILLETS = [
 # Survie seulement dans Mon perso, date des prix seulement dans Marché
 ("majNote();rVit();R[tab]();", "document.body.classList.toggle('sans-side',famDe(tab)!='perso');$('maj').hidden=famDe(tab)!='marche'||tab=='cours';majNote();rVit();R[tab]();"),
 # Ma fiche accepte l'armure et l'évasion ; Survie montre mana et défenses au-dessus des résistances
 ("['spirit','Esprit']],lien=", "['spirit','Esprit'],['ar','Armure'],['ev','Évasion']],lien="),
 ("spirit:pl.spirit||''}", "spirit:pl.spirit||'',ar:pl.ar||'',ev:pl.ev||''}"),
 ("<small>sur ${n0(g)}</small></b></div><div>`+", "<small>sur ${n0(g)}</small></b></div><div>`+defHtml()+"),
 ("function rVit(){", lis('soe-survie.js') + "\nfunction rVit(){"),
 # case de collage : dire ce qu'elle fait vraiment
 ('Mettre à jour une pièce<textarea id="colle"', 'Mettre à jour une pièce existante (nouveau mod, reforge, nouvelle châsse…)<small class="dim">Une autre pièce remplit un emplacement vide. S\'il est pris, elle part dans Comparer.</small><textarea id="colle"'),
 # bulles d'aide de Comparer
 ('data-eq="${i}">Je l\'équipe', 'data-eq="${i}" data-bulle="Remplace ta pièce actuelle par celle-ci dans ton équipement. Ctrl+Z annule.">Je l\'équipe'),
 ('data-lk="${i}">Verrouiller', 'data-lk="${i}" data-bulle="Prend cet objet comme référence : les suivants se comparent à lui. Ton vrai équipement ne bouge pas.">Verrouiller'),
 # fiche de build : accès direct au mode d'emploi
 ("et tu peux les régler dans le mode d\\'emploi.</p>'", "et tu peux les régler toi-même.</p><div class=\"row\"><button data-aide=\"mode\">Mode d\\'emploi</button><button data-aide=\"buts\">Régler mes objectifs</button></div>'"),
 ("</button>`).join('')}</div></div>\n<p>${st.name}, niveaux", "</button>`).join('')}</div><button data-aide=\"mode\">Mode d'emploi</button></div>\n<p>${st.name}, niveaux"),
 ('<h2 style="margin-top:34px">Mode d\'emploi</h2>', '<h2 id="mode" tabindex="-1" style="margin-top:34px">Mode d\'emploi</h2>'),
 ('<details><summary>Régler les objectifs du build</summary>', '<details id="buts"><summary>Régler les objectifs du build</summary>'),
 # Craft : partir de la bonne base, puis des mods possibles
 ('<h2>Crafter ou acheter ?</h2>', lis('craft-liens.html') + '\n<h2>Crafter ou acheter ?</h2>'),
 # Infos pratiques : l'arbre dans le jeu
 ('<li><button data-arbre="1">Arbre de ton guide</button><span>Importe-le dans le planificateur du jeu : la marche à suivre est dans Build, page Arbre.</span></li>', lis('arbre-jeu.html')),
 # bonus de l'histoire : l'Esprit s'ajoute à la fiche, les pourcentages sont dits, le message reste visible
 ("\"+30 d'Esprit\",{}],['garukhan'", "\"+30 d'Esprit\",{spirit:30}],['garukhan'"),
 ("\"+30 d'Esprit\",{}],['blackjaw'", "\"+30 d'Esprit\",{spirit:30}],['blackjaw'"),
 ("\"+40 d'Esprit\",{}]", "\"+40 d'Esprit\",{spirit:40}]"),
 ("\"+10 d'Esprit\",{}]", "\"+10 d'Esprit\",{spirit:10}]"),
 ("'+5 % de mana maximal',{}]", "'+5 % de mana maximal',{manap:5}]"),
 ("'+5 % de vie maximale',{}]", "'+5 % de vie maximale',{lifep:5}]"),
 ("'+5 % de vie et de mana',{}]", "'+5 % de vie et de mana',{lifep:5,manap:5}]"),
 ("d={};for(const k of KS){const x=", "d={};for(const k of[...KS,'spirit']){const x="),
 ("for(const k in hD.d)p.sheet[k]+=hD.d[k];", "for(const k in hD.d)k=='spirit'?p.plus={...p.plus,spirit:Math.max(0,(p.plus?.spirit||0)+hD.d[k])}:p.sheet[k]+=hD.d[k];"),
 ("int:'Intelligence',chaos:'Chaos'};\nfunction rHist", "int:'Intelligence',chaos:'Chaos',spirit:'Esprit'};\nfunction rHist"),
 ('${dd?`<p class="mid" role="status">', '${hBilan()}${dd?`<p class="mid colle-haut" role="status">'),
 ("let hMsg=null,hBusy=0;", lis('soe-histoire.js') + "\nlet hMsg=null,hBusy=0;"),
]

retouche('index.html', BILLETS + [
 # notes : les uniques portés par les meilleurs gardent leur note à tout palier
 ('(Spire de Ryslatha|Ryslatha\'s Coil)$/i.test(o.name)&&stageIx()>1,x=>Math.max(x,8),"Jamais sous A en fin de jeu : elle', '(Spire de Ryslatha|Ryslatha\'s Coil)$/i.test(o.name),x=>Math.max(x,8),"Jamais sous A, dès que tu peux la porter : elle'),
 ('[o=>BEREK.test(o.name)&&stageIx()>1,x=>Math.max(x,8),"Jamais sous A en fin de jeu : elle', '[o=>BEREK.test(o.name),x=>Math.max(x,8),"Jamais sous A, dès que tu peux la porter : elle'),
 ('(Commandement constrictif|Constricting Command)$/i.test(o.name)&&stageIx()>1,x=>Math.max(x,8),"Jamais sous A en fin de jeu : deux des cinq meilleurs Cyclone le portent."]', '(Commandement constrictif|Constricting Command)$/i.test(o.name),x=>Math.max(x,8),"Jamais sous A, dès que tu peux le porter : deux des cinq meilleurs Cyclone le portent.",1],[o=>/^(Chasseur de têtes|Headhunter)$/i.test(o.name),x=>Math.max(x,8),"Jamais sous A : quatre des quinze meilleurs Duelist relevés la portent, et son effet ne se lit pas dans ses stats.",1],[o=>/^(Insoumission à la Destinée|Defiance of Destiny)$/i.test(o.name),x=>Math.max(x,8),"Jamais sous A : trois des quinze meilleurs Duelist relevés la portent, et son effet ne se lit pas dans ses stats.",1]'),
 ('ses effets sur la Parade servent à Engage et Gladiator\'s Prowess, ses dégâts ne comptent pas."]', 'ses effets sur la Parade servent à Engage et Gladiator\'s Prowess, ses dégâts ne comptent pas.",1]'),
 ('et ses effets ne se lisent pas dans ses stats."],[o=>/^(Commandement', 'et ses effets ne se lisent pas dans ses stats.",1],[o=>/^(Commandement'),
 ('"Même note que ton autre bague : elle la copie."]', '"Même note que ton autre bague : elle la copie.",1]'),
 ('const drain=()=>', "const bonusDe=(o,s)=>isC()||P().cls=='duelist'&&P().build=='attaque'?BONUS.find(b=>(isC()||b[3])&&b[0](o,s)):null,drain=()=>"),
 ('b=isC()?BONUS.find(b=>b[0](o,s)):null;return{rows', 'b=bonusDe(o,s);return{rows'),
 ('!(isC()&&BONUS.some(x=>x[0](o,s)))', '!bonusDe(o,s)'),
 # torse des variantes Speed du guide suivi
 ('[o=>/^(Chasseur de têtes|Headhunter)$/i', '[o=>/^(La Formation déchue|The Fallen Formation)$/i.test(o.name),x=>Math.max(x,8),"Jamais sous A : c\'est le torse des variantes Speed du guide de Ronarray, et ses effets ne se lisent pas dans ses stats."],[o=>/^(Chasseur de têtes|Headhunter)$/i'),
 # Acheter : recherche large par défaut, la stricte reste à côté
 ('function tiers0(s,s0){', lis('recherche-large.js') + '\n' + 'function tiers0(s,s0){'),
 ('<span class="px">${n0(b[i][0])} à ${n0(b[i][1])} Ex</span><a class="btn ${i==1?\'go\':\'\'}" target="_blank" rel="noopener" aria-label="Voir les annonces, ${t[i].n?t[i].n.toLowerCase():\'gamme \'+n.toLowerCase()}" href="${E(link(s,t[i],...b[i],isC()?\'\':wt(it(s0))))}">Voir les annonces</a>', '<span class="px">jusqu\'à ${n0(b[i][1])} Ex</span><span class="gam-l"><a class="btn ${i==1?\'go\':\'\'}" target="_blank" rel="noopener" aria-label="Voir les annonces, ${t[i].n?t[i].n.toLowerCase():\'gamme \'+n.toLowerCase()}" href="${E(elargit(link(s,t[i],...b[i],isC()?\'\':wt(it(s0))),t[i].gain))}">Voir les annonces</a><a class="s" target="_blank" rel="noopener" aria-label="Recherche stricte, ${t[i].n?t[i].n.toLowerCase():\'gamme \'+n.toLowerCase()}" href="${E(link(s,t[i],...b[i],isC()?\'\':wt(it(s0))))}">Recherche stricte</a></span>'),
 ("return link(al(s),t[0],pr[0][0],pr[1][1],'',b[1])}", "return elargit(link(al(s),t[0],pr[0][0],pr[1][1],'',b[1]),t[0].gain)}"),
 ("Exigé pour garder ton stuff, au moins : ${L.join(', ')}.", "Pour garder ton stuff, il te faudrait au moins : ${L.join(', ')}. Seule la recherche stricte l'exige : avant d'acheter, colle l'objet dans Comparer."),
 ('Le prix minimum écarte une partie des fausses annonces. Saute quand même les premières lignes et compare-en une dizaine.', "« Voir les annonces » cherche large : minimums baissés d'un quart, résistances comptées ensemble, aucun prix minimum. « Recherche stricte » exige tout à la fois et peut ne rien trouver. Compare une dizaine d'annonces avant d'acheter."),
 # onglet Cours : les orbes sont relevées chaque jour, à part du marché complet du vendredi
 ("/* noms français et identifiants de stats : gros fichier", lis('orbes.js') + "\n/* noms français et identifiants de stats : gros fichier"),
 ('MK:()=>MK,E', 'MK:oMarche,E'),
 ('charge:vCharge,', 'charge:()=>Promise.all([vCharge(),oCharge()]),'),
 # le pont remplace les fonctions fournies par Claude, avant tout autre script
 ('<title>Stuff of Exile</title>', '<title>Stuff of Exile</title>\n<meta name="robots" content="noindex">\n<link rel="icon" href="habit/logo.webp">\n<script src="site/pont.js"></script><link rel="stylesheet" href="site/site.css">'),
 # une seule façon de juger un objet, partagée par l'onglet Comparer et la mini-fenêtre
 (JA + jauge[1:] + ')', 'L=split(S.cin).slice(0,12).map(jauge)'),
 ('function rCmp0(){const ref=k=>!!vp?.tc?.[k],', 'const ref=k=>!!vp?.tc?.[k],jauge=t=>' + jauge2 + ',\navis0=(r,cur,same)=>' + avis + ';\n' + lis('soe.js') + '\nfunction rCmp0(){const '),
 ('v=' + avis, 'v=avisDe(r,cur,same)'),
 ('const cur=it(r.s),same=cur&&(cur.raw.trim()==r.o.raw.trim()||cur.name==r.o.name&&cur.base==r.o.base),wp=', 'const cur=it(r.s),same=pareil(r.o,cur),wp='),
 ("why=same||!cur||r.no?''", "why=v[2]?v[2]:same||!cur||r.no?''"),
 ('window.claude?.hot?.snapshot(', lis('soe-export.js') + '\nwindow.claude?.hot?.snapshot('),
 ('</script></body></html>', '</script>\n<script src="site/scan.js"></script><script src="site/mini.js"></script><script src="site/aide.js"></script></body></html>'),
 # premier passage : un accueil vide, pas le personnage de l'auteur. Dès qu'un vrai personnage existe, la fiche vide disparaît
 ("const seed=()=>{const p=mk('Duelist Cyclone',{...RAW},{id:'duel',savedAt:0,sheet:{life:1003,fire:72,cold:95,light:67,chaos:0,str:86,dex:74,int:37},orbs:{ex:21,ch:5,div:2}});p.par.dps=5466;p.v3=1;",
  "const neuf=p=>p.id=='vide'&&p.name=='Ton personnage'&&!Object.keys(p.items).length&&!p.sheet.life,seed=()=>{const p=mk('Ton personnage',{},{id:'vide',savedAt:0,lvl:1,build:'attaque',cls:'',skill:'',sheet:{life:0,fire:0,cold:0,light:0,chaos:0,str:0,dex:0,int:0}});p.v3=1;"),
 ('save=()=>{stamp();', "save=()=>{document.body.classList.toggle('neuf',neuf(P()));stamp();"),
 ('upd=()=>{calcule();', 'upd=()=>{if(S.ps.length>1)S.ps=S.ps.filter(p=>p.id==S.cur||!neuf(p));calcule();'),
 ('<section id="t-moi">', """<section id="bienvenue"><h2>Bienvenue</h2><p>Ajoute ton personnage : chaque pièce reçoit une note, et tu sais quoi changer en premier.</p><div class="row"><button data-do="new" class="go">Nouveau personnage</button><button data-do="load">Charger un code</button></div><p class="s dim">Tu l'as déjà sur la version Claude, ou un ami t'a envoyé le sien ? Choisis «&nbsp;Charger un code&nbsp;». Ton personnage reste dans ce navigateur.</p></section>\n<section id="t-moi">"""),
 # Comparer : la mini-fenêtre d'abord, puis le texte collé
 ('<h2>Comparer des objets</h2>', '<h2>Comparer des objets</h2>\n<div class="mini-pub"><div><b>En jeu, sans quitter PoE2</b><p id="mini-info">La mini-fenêtre reste devant le jeu : <kbd>Ctrl</kbd> + <kbd>C</kbd> sur un objet, un clic, et tu sais s\'il faut le garder, le vendre ou le jeter. Elle met aussi à jour tout ton stuff d\'un coup.</p></div><button class="go" data-mini="1">Ouvrir la mini-fenêtre</button></div>'),
 ("C'est exact et ça n'utilise pas Claude. Ce que Claude a lu apparaît aussi ici : corrige une valeur et la comparaison suit.", 'Tu peux corriger une valeur : la comparaison suit.'),
 # Vendre : texte copié en jeu, pas de capture
 ("Capture l'objet à vendre, en jeu ou sur le site de trade, puis colle-le ici. Tu obtiens son prix en Exalted et sa tendance.", "En jeu, fais Ctrl+C sur l'objet à vendre, puis Ctrl+V ici. Tu obtiens son prix en Exalted et sa tendance."),
 ('<label class="shot" id="vshot"><input type="file" id="vimg" accept="image/*"><span><b id="vsl">Colle la capture de ton objet</b>ou clique pour choisir une image. En jeu, Ctrl+C sur l\'objet puis Ctrl+V ici marche aussi.</span></label>', '<div class="shot" id="vshot"><input type="file" id="vimg" hidden><span><b id="vsl">Colle ton objet ici</b>Ctrl+C en jeu, puis Ctrl+V n\'importe où sur cette page.</span></div>'),
 ("'Colle maintenant la capture des annonces':v?'Colle un autre objet':'Colle la capture de ton objet'", "'Colle un autre objet':v?'Colle un autre objet':'Colle ton objet ici'"),
 ("<li>Capture les premières avec leur prix (Win + Maj + S).</li><li>Colle la capture ici : je te donne le prix de vente en Exalted.</li>", "<li>Ignore les deux ou trois premières, souvent fausses, et regarde le prix des suivantes.</li><li>Poste le tien un peu en dessous pour le vendre vite.</li>"),
 ("en capture ou en texte.", "en texte."),
 ("Je n\\'ai reconnu aucune stat : recommence avec une capture plus nette.", "Je n\\'ai reconnu aucune stat : recopie l\\'objet en jeu avec Ctrl+C."),
 ("Ouvre les annonces, capture-les et colle-les ici.", "Ouvre les annonces pour voir à combien il se vend."),
 # mode d'emploi et création de personnage
 ('et colle deux captures : ta fiche et ta compétence principale. Claude en déduit le build.', 'et remplis ta fiche. Tu as déjà ton personnage sur la version Claude ? Copie son code là-bas, puis choisis «&nbsp;Charger le code d\'un ami&nbsp;» ici.'),
 ("Sur le site de trade, capture l'annonce et colle-la dans Comparer : Claude lit les stats et le prix. En jeu, copie l'objet", "En jeu, copie l'objet"),
 ('puis envoie ton code à celui qui t\'a partagé la page. Il le transmet à Claude, qui ajoute ton build avec ses vraies priorités.', 'puis envoie ton code à celui qui t\'a partagé la page : il ajoutera ton build avec ses vraies priorités.'),
 ("puis envoie le code de ton personnage à celui qui t'a partagé cette page : il le transmettra à Claude, qui ajoutera ton build.", "puis envoie le code de ton personnage à celui qui t'a partagé cette page : il ajoutera ton build."),
])
retouche('cours/cours.js', [
 (""" Une lecture en direct passe par ton compte Firecrawl et utilise 1 à 3 pages ; l'automatique ne tourne que si cette page est ouverte.""", ''),
 ("""<button class="go" data-now="1" ${busy?'disabled':''}>${busy?'Lecture du prix…':'Actualiser maintenant'}</button><label class="row s">Actualisation <select data-c="i">${EVERY.map(([v,t])=>`<option value="${v}" ${v==r.i?'selected':''}>${t}</option>`).join('')}</select></label>""", ''),
 # les orbes sont relevées chaque jour : le dire, et donner toutes les orbes en Exalted
 ("${live?'Prix lus en direct':'Relevé du jour'} le ${A.jour(at)} à ${A.heure(at)}</span>", "${live?'Prix lus en direct':M.quo?'Prix actualisés chaque jour. Dernier relevé':'Dernier relevé'} le ${A.jour(at)} à ${A.heure(at)}.${live||!M.quo?'':` Prochaine actualisation : ${prochain()}.`}</span>"),
 ("Aucun prix d\\'orbe dans le relevé du jour.", "Aucun prix d\\'orbe dans le dernier relevé."),
 ("tu gardes le relevé du jour.", "tu gardes le dernier relevé."),
 ("function rend(){", lis('cours-tableau.js') + "\nfunction rend(){"),
 ("\n el.innerHTML=h}", "\n el.innerHTML=h+tableau()}"),
])
retouche('cours/cours.css', [
 ("@media(max-width:560px){.c-f{", ".c-h{margin:30px 0 8px}.c-t{max-width:860px;font-variant-numeric:lining-nums tabular-nums}.c-t th:not(:first-child),.c-t td:not(:first-child){text-align:right}.c-t td:not(:first-child){white-space:nowrap}.c-t b{color:var(--gold)}\n@media(max-width:560px){.c-t{font-size:14.5px}.c-t th{font-size:13px}.c-f{"),
])
if os.path.abspath(f'{ICI}/../site') != os.path.abspath(f'{out}/site'): shutil.copytree(f'{ICI}/../site', f'{out}/site', dirs_exist_ok=True)
print('site prêt dans', out)
