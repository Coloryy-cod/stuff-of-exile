/* Règles ajoutées au moteur de l'artefact, puis prêtées à la mini-fenêtre (window.SOE).
   construire.py insère ce fichier dans index.html : modifie-le ici, jamais dans index.html. */
/* même objet, même si l'un est en français et l'autre en anglais, ou avec et sans le détail des paliers */
const memeBase=(a,b)=>{const x=baseOf(a),y=baseOf(b);return x&&y?x==y:bkey(a.base)==bkey(b.base)},
pareil=(a,b)=>{if(!a||!b)return false;if(a.raw.trim()==b.raw.trim())return true;if(a.kind!=b.kind||!memeBase(a,b))return false;
 const som=o=>Object.values(o).reduce((x,y)=>x+y,0),pres=(x,y,t)=>Math.abs(x-y)<=t;
 return FIELDS.every(k=>pres(a[k],b[k],1))&&pres(a.phys,b.phys,a.phys*.015)&&pres(a.edmg,b.edmg,1+a.edmg*.015)&&pres(a.aps,b.aps,.02)&&pres(a.def,b.def,1+a.def*.015)&&pres(som(a.sl),som(b.sl),0)&&pres(som(a.sd),som(b.sd),1)},
/* attributs qui manqueraient pour tout porter */
manques=r=>known()?KA.map(k=>{const B={...all(),[r.s]:r.o};return[k,reqA(B,k).q-(P().sheet[k]+r.o[k]-(it(r.s)?.[k]||0))]}).filter(x=>x[1]>flex()):[],
gainVrai=r=>(r.s1-r.s0)*4+r.dps*.5,
/* le verdict de l'artefact, avec deux corrections : une grosse perte de vie n'est pas « équivalente », et un bon objet bloqué par un attribut n'est pas mauvais */
avisDe=(r,cur,same)=>{const a=avis0(r,cur,same);if(same)return a;const p=P(),v=p.sheet.life;
 if(r.no&&r.o.req.lvl<=p.lvl&&gainVrai(r)>=4){const m=manques(r);if(m.length)return[`Mieux, mais il te manque ${m.map(([k,n])=>`${n0(n)} de ${ATT[k]}`).join(' et ')}`,'mid',"À trouver sur une bague, une amulette, une rune ou l'arbre passif."]}
 if(a[1]=='mid'&&v>0&&-r.life/v>=.08&&r.dps<5)return[ref(r.s)?'Garde ta référence':'Garde le tien','bad',`Tu perdrais ${n0(-r.life)} de vie sans rien gagner en dégâts.`];return a};
