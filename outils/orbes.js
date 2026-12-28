/* MO : cours de toutes les orbes, relevé chaque jour (document prices/orbes). Le relevé du vendredi (MK) prend le relais si MO manque ou a plus d'un jour de retard sur lui */
let MO=null,oPret;
function recoitOrbes(d){if(!d||!okPrice(d.divine)||isNaN(Date.parse(d.updatedAt))||!Array.isArray(d.items))return;const x=d.items.map(l=>{const[n,b,p,t,q,f,slug]=String(l).split('|');return{n,b,p:+p,t:t?t.split(';').map(y=>y===''?null:+y):[],q:+q||0,f,slug}}).filter(l=>l.n&&okPrice(l.p)&&l.f=='Currency'&&/^[a-z0-9-]+$/.test(l.slug));if(x.length)MO={at:d.updatedAt,divine:d.divine,x,quo:1}}
const oCharge=()=>oPret??=DB.then(db=>new Promise(k=>{if(!db)return k();setTimeout(k,8000);db.doc('prices/orbes').onSnapshot(s=>{if(s.exists)recoitOrbes(s.data());k()},k)})),
oMarche=()=>MO&&(!MK||Date.parse(MO.at)+864e5>=Date.parse(MK.at))?MO:MK;
