import assert from 'node:assert/strict';
import worker from './worker.mjs';
const origin='https://fuelingcuriosity.com';
const form={org:'Example',qty:99,city:'Corpus Christi',use:'Classroom set',due:'',reply:'example@example.org',token:'test'};
const req=(d=form,o=origin)=>new Request(origin+'/api/quote',{method:'POST',headers:{origin:o,'content-type':'application/json'},body:JSON.stringify(d)});
let sent=0,verified=true,fail=false;
const rows=new Map();
const env={FROM:'test@example.org',SITE_KEY:'test',TURNSTILE_SECRET:'test',EMAIL:{async send(m){assert.equal(m.to,'hello@fuelingcuriosity.com');if(fail)throw Error();sent++;return {messageId:'test'}}},
 DB:{prepare(sql){let args;return {bind(...vals){args=vals;return this},first(){return rows.get(args[0])},run(){
 if(sql.startsWith('INSERT')){if(rows.has(args[0]))return {meta:{changes:0}};rows.set(args[0],{sent:0,ref:args[1]});return {meta:{changes:1}}}
 if(sql.startsWith('UPDATE'))rows.get(args[0]).sent=1;
 }}}}};
global.fetch=async()=>Response.json({success:verified,hostname:'fuelingcuriosity.com',action:'quote'});
assert.equal((await worker.fetch(req(),{})).status,503);
assert.equal((await worker.fetch(req(form,'https://example.org'),env)).status,403);
assert.equal((await worker.fetch(req({...form,qty:0}),env)).status,400);
verified=false;assert.equal((await worker.fetch(req(),env)).status,403);verified=true;
const a=await worker.fetch(req(),env),b=await worker.fetch(req(),env);
assert.equal(a.status,200);assert.deepEqual(await a.json(),await b.json());assert.equal(sent,1);
fail=true;assert.equal((await worker.fetch(req({...form,qty:100}),env)).status,503);
assert.equal((await worker.fetch(req({...form,qty:100}),env)).status,409);
console.log('PASS quote Worker with simulated spam, database and email bindings');

for(const pending of [0,2,null]){
 let cleaned=false;
 const db={prepare(sql){
  if(sql.startsWith('SELECT')){
   assert.match(sql,/count\(\*\) AS pending FROM receipts WHERE sent=0 AND created < unixepoch\(\)-900$/);
   return {async first(){return {pending}}};
  }
  assert.equal(sql,'DELETE FROM receipts WHERE created < unixepoch()-86400');
  return {async run(){cleaned=true}};
 }};
 const result=worker.scheduled({},{DB:db});
 if(pending===0)await result;
 else await assert.rejects(result,pending===2?/pending over 15 minutes: 2$/:/unavailable/);
 assert(cleaned);
}
console.log('PASS scheduled count, failure signal and cleanup without email');
