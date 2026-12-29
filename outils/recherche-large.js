/* recherche large : part de la recherche stricte et la desserre pour qu'elle donne des annonces.
   Minimums baissés d'un quart, résistances regroupées en un seul total, pas de prix minimum, une condition peut manquer quand il y en a beaucoup */
function elargit(u,gain){const U=new URL(u),j=JSON.parse(U.searchParams.get('q')),q=j.query,f=q.filters,rq=f.req_filters?.filters||{},pr=f.trade_filters?.filters.price,eq=f.equipment_filters?.filters||{},ELT=/^pseudo\.pseudo_total_(fire|cold|lightning|elemental)_resistance$/,
 bas=x=>({...x,value:{...x.value,min:/2250533757/.test(x.id)?Math.max(10,x.value.min-5):x.value.min<=5?Math.max(1,x.value.min-1):Math.floor(x.value.min*.75)}});
 if(pr)delete pr.min;if(rq.lvl?.max<=1)delete rq.lvl;for(const k of['str','dex','int'])if(rq[k]&&!rq[k].max)delete rq[k];for(const k in eq)eq[k].min=Math.round(eq[k].min*.9);
 const poids=q.stats.some(g=>g.type=='weight');
 q.stats=q.stats.flatMap(g=>{if(g.type=='weight')return[{...g,value:{min:Math.round((g.value.min-(gain||0)/2)*100)/100}}];if(g.type!='and')return[{...g,filters:g.filters.map(bas)}];
  const R=g.filters.filter(x=>ELT.test(x.id)),but=R.find(x=>/elemental/.test(x.id))?.value.min||0,somme=R.filter(x=>!/elemental/.test(x.id)).reduce((a,x)=>a+x.value.min,0),r=Math.floor(Math.max(but*.75,somme*.6)),F=g.filters.filter(x=>!ELT.test(x.id)).map(bas);
  if(r>=10)F.push({id:ID.res,value:{min:r}});const n=F.length;return[n>(poids?1:3)?{type:'count',value:{min:n-1},filters:F}:{type:'and',filters:F}]});
 return url(j)}
