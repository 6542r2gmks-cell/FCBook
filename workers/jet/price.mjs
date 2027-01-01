// Serve only fuelingcuriosity.com/jet-price.json. The matching static file is the fallback.
const feed='https://fred.stlouisfed.org/graph/fredgraph.csv?id=DJFUELUSGULF';
export function parse(csv,now=Date.now()){
 const lines=csv.trim().split(/\r?\n/);
 if(!lines.shift()?.endsWith(',DJFUELUSGULF'))return null;
 for(const row of lines.slice(-24).reverse()){
  const [date,value]=row.split(','),price=Number(value),age=now-Date.parse(date);
  if(/^\d{4}-\d\d-\d\d$/.test(date)&&age>=0&&age<=21*86400000&&price>0&&price<=25)return {date,price,source:'EIA via FRED'};
 }
 return null;
}
export default {async fetch(request,env,ctx){
 if(request.method!=='GET')return fetch(request);
 const cache=caches.default,key=new Request('https://fuelingcuriosity.com/jet-price.json');
 try{
  const hit=await cache.match(key);
  if(hit)return hit;
  const r=await fetch(feed,{signal:AbortSignal.timeout(4500)});
  if(r.ok){
   const observation=parse(await r.text());
   if(observation){
    const response=Response.json(observation,{headers:{'Cache-Control':'public, max-age=3600','X-Content-Type-Options':'nosniff'}});
    ctx.waitUntil(cache.put(key,response.clone()));
    return response;
   }
  }
 }catch{}
 return fetch(request);
}};
