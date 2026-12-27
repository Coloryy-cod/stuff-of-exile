/* Lit un code Path of Building 2, celui du bouton « Copy PoB code » de poe.ninja : tout l'équipement d'un personnage en une fois.
   Le joueur copie le code lui-même. Le site n'interroge jamais poe.ninja, qui le réserve à ses propres pages. */
{
const PLACE={'Weapon 1':'w1','Weapon 2':'off','Weapon 1 Swap':'w3a','Weapon 2 Swap':'w3b','Weapon 1 Set 3':'w5a','Weapon 2 Set 3':'w5b',Helmet:'helm','Body Armour':'body',Gloves:'glo',Boots:'boo',Belt:'belt',Amulet:'amu','Ring 1':'r1','Ring 2':'r2'},
RAR={RARE:'Rare',UNIQUE:'Unique',MAGIC:'Magic',NORMAL:'Normal',RELIC:'Unique'},MAX=4e6;
const ressemble=t=>{const x=String(t||'').replace(/\s+/g,'');return x.length>500&&/^eN[\w+/=-]+$/.test(x)};
async function ouvre(t){
  const x=t.replace(/\s+/g,'').replace(/-/g,'+').replace(/_/g,'/'),b=Uint8Array.from(atob(x),c=>c.charCodeAt(0));
  const r=new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate')).getReader(),d=new TextDecoder();let s='';
  for(;;){const{done,value}=await r.read();if(done)break;s+=d.decode(value,{stream:true});if(s.length>MAX)throw new Error('trop gros')}
  const doc=new DOMParser().parseFromString(s,'text/xml');
  if(doc.querySelector('parsererror')||!doc.querySelector('Build'))throw new Error('pas un build');
  return doc;
}
/* {range:0.5}+(10-20) devient +15 ; Path of Building arrondit au plus proche */
const valeur=l=>{const k=l.match(/\{range:([\d.]+)\}/),f=k?+k[1]:.5;return l.replace(/\{[^}]*\}/g,'').replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g,(_,a,b)=>{const v=+a+f*(b-a),dec=/\./.test(a+b)||/per second/i.test(l);return dec?String(Math.round(v*10)/10):String(Math.round(v))}).trim()};
function objet(brut,actuel){
  const L=brut.split('\n').map(x=>x.trim()).filter(Boolean),i=L.findIndex(x=>/^Rarity:/.test(x));if(i<0)return null;
  const rar=RAR[L[i].slice(7).trim()]||'Rare',deux=/Rare|Unique/.test(rar),nom=L[i+1]||'',base0=deux?L[i+2]||'':nom,B=SOE.base(base0);if(!B)return{nom,inconnu:1};
  const base=deux?base0:B.nom,h={},mods=[];let imp=0,n=0;const choisi=L.map(x=>x.match(/^Selected Variant: (\d+)/)).find(Boolean)?.[1];
  for(const l of L.slice(i+(deux?3:2))){
    let m;
    if(m=l.match(/^Implicits: (\d+)/)){imp=+m[1];n=1;continue}
    if(!n){if(m=l.match(/^([A-Z][\w ]+): ?(.*)$/))h[m[1]]=m[2];continue}
    const rune=/\{rune\}/.test(l),est=n<=imp;n++;
    if((m=l.match(/\{variant:([\d,]+)\}/))&&choisi&&!m[1].split(',').includes(choisi))continue;
    const t=valeur(l);if(!t||/^Bonded:/.test(t))continue; /* bonus de lien : actifs seulement pour certains personnages */
    mods.push({t,s:rune?' (rune)':est?' (implicit)':''});
  }
  const q=+h.Quality||0,T=[],R=[`Item Class: ${B.cls}`,`Rarity: ${rar}`,nom,...(deux||nom!=base?[base]:[]),'--------'],som=re=>mods.reduce((a,m)=>{const x=m.t.match(re);return x?a+ +x[1]:a},0);
  if(q)R.push(`Quality: +${q}%`);
  if(h.Armour)R.push('Armour: '+h.Armour);if(h.Evasion)R.push('Evasion Rating: '+h.Evasion);if(h['Energy Shield'])R.push('Energy Shield: '+h['Energy Shield']);
  if(/Sword|Mace|Axe|Quarterst|Spear|Flail|Dagger|Claw|Bow|Talisman/.test(B.cls)&&B.v?.[2]){
    /* Path of Building ne donne pas les dégâts affichés : on les refait depuis la base, comme le jeu */
    const aj=e=>mods.reduce((a,m)=>{const x=m.t.match(new RegExp(`^Adds ([\\d.]+) to ([\\d.]+) ${e} Damage$`,'i'));return x?[a[0]+ +x[1],a[1]+ +x[2]]:a},[0,0]),
    ph=aj('Physical'),k=(1+som(/^([\d.]+)% increased Physical Damage$/)/100)*(1+q/100),lo=Math.round((B.v[0]+ph[0])*k),hi=Math.round((B.v[1]+ph[1])*k),el=['Fire','Cold','Lightning'].map(aj).filter(x=>x[1]);
    if(B.v[5])el.push([Math.round(B.v[4]),Math.round(B.v[5])]);
    if(hi)R.push(`Physical Damage: ${lo}-${hi}`);if(el.length)R.push('Elemental Damage: '+el.map(x=>x.join('-')).join(', '));
    R.push(`Critical Hit Chance: ${((B.v[3]+som(/^\+([\d.]+)% to Critical Hit Chance$/))*(1+som(/^([\d.]+)% increased Critical Hit Chance$/)/100)).toFixed(2)}%`,`Attacks per Second: ${(B.v[2]*(1+som(/^([\d.]+)% increased Attack Speed$/)/100)).toFixed(2)}`);
  }
  /* même base que la pièce portée : ses prérequis lus en jeu sont plus justes que ceux de la base */
  const lvl=Math.max(+h.LevelReq||0,0),c=actuel&&SOE.base(actuel.base)?.nom==B.nom?actuel.req:null,rd=1-som(/^([\d.]+)% reduced Attribute Requirements$/)/100,at=c?[c.str,c.dex,c.int]:(B.req||[0,0,0]).map(x=>Math.floor(x*rd));
  R.push('--------','Requires: '+[`Level ${lvl}`,...['Str','Dex','Int'].map((k,j)=>at[j]?`${at[j]} ${k}`:'').filter(Boolean)].join(', '),'--------');
  if(h.Sockets)R.push('Sockets: '+h.Sockets,'--------');if(h['Item Level'])R.push('Item Level: '+h['Item Level'],'--------');
  const I=mods.filter(m=>m.s),X=mods.filter(m=>!m.s);if(I.length)R.push(...I.map(m=>m.t+m.s),'--------');R.push(...X.map(m=>m.t));
  return{nom,t:R.join('\n')};
}
async function lit(txt){
  const doc=await ouvre(txt),b=doc.querySelector('Build'),I=new Map([...doc.querySelectorAll('Items > Item')].map(x=>[x.getAttribute('id'),[...x.childNodes].filter(n=>n.nodeType==3).map(n=>n.data).join('\n')])),
  set=doc.querySelector('Items')?.getAttribute('activeItemSet'),racine=[...doc.querySelectorAll('ItemSet')].find(x=>x.getAttribute('id')==set)||doc.querySelector('ItemSet')||doc,
  st=k=>+(doc.querySelector(`PlayerStat[stat="${k}"]`)?.getAttribute('value')||0),res=k=>Math.round(st(k+'Resist')+st(k+'ResistOverCap')),pieces={},rates=[];let autres=0;
  for(const s of racine.querySelectorAll('Slot')){const k=PLACE[s.getAttribute('name')],id=s.getAttribute('itemId');if(!id||id=='0'||!I.has(id))continue;if(!k){autres++;continue}
    const o=objet(I.get(id),SOE.porte(k)||SOE.ORD.map(x=>SOE.porte(x)).find(x=>x&&SOE.base(x.base)?.nom==SOE.base(I.get(id).split('\n').map(y=>y.trim()).filter(Boolean)[2])?.nom));if(o?.t)pieces[k]=o.t;else rates.push(o?.nom||s.getAttribute('name'))}
  if(!Object.keys(pieces).length)throw new Error('aucun objet');
  return{lvl:Math.min(100,Math.max(1,+b.getAttribute('level')||1)),cls:b.getAttribute('className')||'',asc:b.getAttribute('ascendClassName')||'',pieces,autres,rates,fiche:{life:Math.round(st('Life')),fire:res('Fire'),cold:res('Cold'),light:res('Lightning'),chaos:res('Chaos'),str:Math.round(st('Str')),dex:Math.round(st('Dex')),int:Math.round(st('Int'))}};
}
/* ce qui change par rapport au personnage ouvert ; une pièce identique garde son texte d'origine, plus détaillé */
function ecarts(b){
  const D=[],N=Object.fromEntries(SOE.ORD.map(s=>[s,b.pieces[s]||'']));
  for(const s of SOE.ORD){const a=SOE.porte(s),t=N[s],o=t?SOE.lis(t):null;if(!a&&!o)continue;
    if(a&&o&&SOE.pareil(a,o)){D.push({s,etat:'meme',a,o});continue}
    const ail=o&&SOE.ORD.find(x=>x!=s&&SOE.pareil(SOE.porte(x),o));D.push({s,etat:!o?'vide':ail?'deplace':!a?'nouveau':'change',a,o,t:ail?SOE.porte(ail).raw:t})}
  return D;
}
window.SOE_SCAN={ressemble,lit,ecarts};
}
