/* mana et défenses : le total noté dans Ma fiche, sinon ce que donnent les pièces (l'arbre n'y est pas) */
function defHtml(){const pl=P().plus||{},som=k=>ACT().reduce((n,s)=>n+(it(s)?.[k]||0),0),L=[['Mana',pl.mana,0],['Bouclier',pl.es,som('es')],['Armure',pl.ar,som('ar')],['Évasion',pl.ev,som('ev')]].filter(([n,a,b])=>n=='Mana'||a||b);
 if(L.length<2)L.push(['Défenses',0,0]);
 return`<dl class="def">${L.map(([n,a,b])=>`<div><dt>${n}</dt><dd>${a?n0(a):b?`${n0(b)} <small>pièces seules</small>`:'<small>à noter dans Ma fiche</small>'}</dd></div>`).join('')}</dl>`}
