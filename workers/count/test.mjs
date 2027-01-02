import worker from './worker.mjs';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const env={ENABLED:'yes',TOTALS:{prepare(sql){const s=db.prepare(sql);return {run:()=>s.run(),bind:(...args)=>({run:()=>s.run(...args)})}}}};
const send=async(body,cf={country:'US'},headers={},suffix='')=>{
 const r=new Request('https://fuelingcuriosity.com/api/count'+suffix,{method:body?'POST':'GET',body,
  headers:{'Sec-Fetch-Site':'same-origin','X-FC-Count':'1','Content-Type':'text/plain','Content-Length':String(body?.length||0),...headers}});
 r.cf=cf;
 const res=await worker.fetch(r,env);
 assert.equal(res.headers.get('Cache-Control'),'private, no-store');
 assert(!res.headers.has('Set-Cookie'));
 return res.status;
};
assert.equal(await send(),204);
for(const country of ['FR','CA','GB','XX',null]){
 assert.equal(await send(undefined,{country}),403);
 assert.equal(await send('home:view',{country}),403);
}
for(const headers of [{'Sec-GPC':'1'},{DNT:'1'},{Cookie:'x=1'},{Referer:'https://example.org'},{'Sec-Fetch-Site':'cross-site'}])assert.equal(await send('home:view',undefined,headers),403);
for(const k of ['home:email','home:view?id=123','game:visitor','game:run_start\n','home:amazon_author:123','__proto__:view','practice:game_complete'])assert.equal(await send(k),400);
assert.equal(await send('home:view',undefined,{},'?id=x'),403);
env.ENABLED='no';assert.equal(await send('home:view'),403);env.ENABLED='yes';
for(const k of ['home:view','home:view','home:retailer','game_home:retailer','game:run_start','practice:mission_start','sponsor:quote_submitted'])assert.equal(await send(k),204);
assert.equal(db.prepare("SELECT n FROM totals WHERE page='home' AND action='view'").get().n,2);
assert.equal(db.prepare('SELECT SUM(n) n FROM totals').get().n,7);
const lessons=readdirSync('.').filter(x=>x.endsWith('.html')&&readFileSync(x,'utf8').includes(' data-question></script>'));
assert.equal(lessons.length,29);
for(const f of lessons)assert.equal(await send(f.slice(0,-5)+':view'),204);
db.exec("INSERT INTO totals VALUES('2000-01-01','home','view',99)");
await worker.scheduled({},env);
assert.equal(db.prepare('SELECT SUM(n) n FROM totals').get().n,36);
for(const event of ['educators:pdf_guide','activities:view','teacher-guide:pdf_guide','coloring:pdf_coloring','activity-pack:pdf_pack'])assert.equal(await send(event),204);
for(const event of ['educators:class_link','coloring:pdf_pack','teacher-guide:email'])assert.equal(await send(event),400);
console.log('PASS US gate, request filters, 29 questions, increments and expiry');
