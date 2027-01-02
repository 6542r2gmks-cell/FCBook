// Only bind this Worker to fuelingcuriosity.com/api/quote.
const host='fuelingcuriosity.com',origin='https://'+host;
const purposes=['Classroom set','Community donation','Employee family day','Museum or retail order','Other'];
const answer=(status,data={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const clean=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max&&!/[\u0000-\u001f\u007f]/.test(s);
export default {
 async fetch(req,env){
  if(req.url!==origin+'/api/quote')return answer(404);
  if(!env.SITE_KEY||!env.TURNSTILE_SECRET||!env.EMAIL||!env.DB||!env.FROM)return answer(503);
  if(req.method==='GET')return answer(200,{sitekey:env.SITE_KEY});
  if(req.method!=='POST')return answer(405);
  if(req.headers.get('origin')!==origin||!req.headers.get('content-type')?.startsWith('application/json'))return answer(403);
  if(Number(req.headers.get('content-length'))>8192)return answer(413);
  let d;
  try{const body=await req.text();if(body.length>8192)return answer(413);d=JSON.parse(body)}catch{return answer(400)}
  if(!d||!clean(d.org,90)||!clean(d.city,80)||!clean(d.reply,160)||!/^\S+@[^@\s]+\.[^@\s]+$/.test(d.reply)||
    !Number.isInteger(d.qty)||d.qty<1||d.qty>999999||!purposes.includes(d.use)||typeof d.due!=='string'||
    (d.due&&!/^\d{4}-\d{2}-\d{2}$/.test(d.due))||!clean(d.token,2048))return answer(400);
  try{
   const verification=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:d.token})});
   const check=await verification.json();
   if(!check.success||check.hostname!==host||check.action!=='quote')return answer(403);
   const fields=[d.org,d.qty,d.use,d.city,d.due,d.reply.toLowerCase()];
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(fields))))).map(v=>v.toString(16).padStart(2,'0')).join('');
   const ref='FC-'+crypto.randomUUID().slice(0,8).toUpperCase();
   const db=env.DB;
   await db.prepare("DELETE FROM receipts WHERE created < unixepoch()-86400").run();
   const ins=await db.prepare('INSERT OR IGNORE INTO receipts(digest,ref) VALUES(?,?)').bind(hash,ref).run();
   if(!ins.meta.changes){
    const row=await db.prepare('SELECT ref,sent FROM receipts WHERE digest=?').bind(hash).first();
    return row?.sent?answer(200,{ref:row.ref}):answer(409);
   }
   const text=['Reply to '+d.reply,d.org,d.qty+' copies of Fueling Curiosity',d.use,'Destination: '+d.city,'Requested by: '+(d.due||'Flexible')].join('\n');
   let sent;
   try{sent=await env.EMAIL.send({from:env.FROM,to:'hello@fuelingcuriosity.com',subject:'Bulk book inquiry '+ref,text})}
   catch{return answer(503,{ref})}
   if(!sent?.messageId)return answer(503,{ref});
   await db.prepare('UPDATE receipts SET sent=1 WHERE digest=?').bind(hash).run();
   return answer(200,{ref});
  }catch{return answer(503)}
 },
 async scheduled(event,env){
  // Check only counts. Never re-send an uncertain submission or log any request fields.
  const row=await env.DB.prepare('SELECT count(*) AS pending FROM receipts WHERE sent=0 AND created < unixepoch()-900').first();
  await env.DB.prepare("DELETE FROM receipts WHERE created < unixepoch()-86400").run();
  if(!Number.isSafeInteger(row?.pending)||row.pending<0)throw Error('Quote health check unavailable');
  if(row.pending)throw Error('Quote receipts pending over 15 minutes: '+row.pending);
 }
};
