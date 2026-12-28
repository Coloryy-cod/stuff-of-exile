/* Pont : le site joue ici le rôle que Claude tient dans l'artefact.
   Les prix et le ladder viennent des fichiers data/*.js, que Claude met à jour. Les personnages restent dans le navigateur.
   Lecture d'image, compte et connecteurs n'existent pas ici : use() répond null et la page s'adapte. */
{
const F={'prices/current':'prix','prices/market':'marche','prices/orbes':'orbes','ladder/current':'ladder','ladder/stuff':'stuff'},recu={},att={};
window.SOE_DATA=(k,v)=>{recu[k]=v};
/* le jour et l'heure dans l'adresse : une donnée fraîche n'attend pas l'expiration du cache */
const charge=k=>att[k]??=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='data/'+F[k]+'.js?'+Math.floor(Date.now()/36e5);s.onload=()=>recu[k]?ok(recu[k]):ko(new Error(k));s.onerror=()=>ko(new Error(k));document.head.append(s)});
const db={doc:k=>({onSnapshot(oui,non){if(!F[k])return non?.(new Error(k));charge(k).then(v=>oui({exists:true,data:()=>v}),e=>non?.(e))}})};
window.claude={use:async n=>n=='db'?db:null};
/* l'onglet Ladder lit deux fichiers avec fetch : même source */
const f0=window.fetch.bind(window),J={'ladder/releve.json':'ladder/current','ladder/stuff.json':'ladder/stuff'};
window.fetch=(u,...r)=>J[u]?charge(J[u]).then(v=>({ok:true,json:async()=>JSON.parse(JSON.stringify(v))})):f0(u,...r);
}
