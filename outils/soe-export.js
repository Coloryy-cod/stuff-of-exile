window.SOE={/* prêté à la mini-fenêtre */E,n1,n0,sg,col,nt,EL,SL,ORD,ATT,nom:()=>P().name,perso:()=>P().id,niveau:()=>P().lvl,classe:()=>P().cls,vide:()=>neuf(P()),resist:()=>P().sheet,porte:s=>it(s),lis:t=>parse(t),pareil,
base:n=>{let b=baseOf({base:n});if(!b){const k=' '+bkey(n)+' ';for(const x of BAS.b)if(k.includes(' '+bkey(x[1])+' ')&&(!b||x[1].length>b[1].length))b=x}return b?{nom:b[1],cls:BAS.k[b[0]],lvl:b[3],req:b[4],v:b[5]}:null},
juge:(t,s)=>{const L=split(t);if(!L.length)return null;const k=L[0].slice(0,300);if(s)want[k]=s;return avec(()=>{const r=jauge(L[0]);if(r.bad)return{bad:1,o:r.o,nom:r.o.name,cls:r.o.cls};const cur=it(r.s),same=pareil(r.o,cur),q=quality(r.o);return{...r,raw:L[0],cur,same,avis:avisDe(r,cur,same),gain:gainVrai(r),tot:r.o.req.lvl>P().lvl,q:q?.note??null,forts:q?.strong??0,lignes:rows(r.o,cur,r.s)[0],coul:rcol(r.o),dpsOK:gk(r.s)!='w3'&&(r.s=='w1'||Math.abs(r.dps)>.05),dpsNom:isA()?'DPS':'Puissance'}})},
/* prix public d'un unique, d'un orbe, d'une rune… ; pour un rare, seulement un lien vers les annonces comparables */
prix:async t=>{const L=split(t);if(!L.length)return null;await vCharge();const v=vTexte(L[0]);v.id=vIdent(v);const d=v.id;if(d.t=='u'&&!d.l&&!/rune?forg|runem|runoma/i.test(v.base)){const b=baseOf(v.o);d.l=b&&d.L.find(l=>vk(l.b)==vk(b[1]))||null}const x=d.t=='x'?d.l:null,R=d.t=='u'?(d.l?[d.l]:d.L):x?[x]:[],P1=R.map(l=>l.p*(v.pile>1?v.pile:1));
 return{type:d.t,bas:P1.length?Math.min(...P1):null,haut:P1.length?Math.max(...P1):null,pile:v.pile,annonces:R.length==1?R[0].q:null,date:MK?jour(MK.at):'',divine:MK?.divine||0,ligue:!MK||MK.league==P().league,
 lien:x?exu(x.b):d.t=='u'?url({query:{status:{option:'securable'},name:d.en,...(d.l?.b?{type:d.l.b}:{}),stats:[{type:'and',filters:[]}]},sort:{price:'asc'}}):vLien(v)}},
fEx:x=>fEx(x),chargePrix:()=>vCharge(),
equipe:(t,s)=>{const o=parse(t);push();const p=P();if(p.tc)delete p.tc[s];setItem(s,t,1,p);upd();return o.name},
annule:()=>undo(),
/* remplace tout l'équipement d'un coup ; annulable en une fois */
importe:({lvl,pieces,fiche})=>{push();const p=P();for(const[s,t]of pieces){const a=it(s),b=t?parse(t):null;if(b&&a&&IM[a.name]&&!IM[b.name]&&memeBase(a,b))IM[b.name]=IM[a.name];setItem(s,t||'',1,p);if(!t)delete p.items[s]}if(lvl)p.lvl=lvl;if(fiche)Object.assign(p.sheet,fiche);try{localStorage.setItem(IK,JSON.stringify(IM))}catch(e){}upd()},
compare:t=>{const L=split(t);if(!L.length)return;S.cin=$('cin').value=[L[0],...split(S.cin).filter(x=>x!=L[0])].slice(0,12).join('\n\n');tab='cmp';upd();scrollTo(0,0)}};
