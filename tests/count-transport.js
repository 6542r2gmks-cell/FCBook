// Playwright intercepts before Chromium attaches Fetch Metadata and Content-Length.
// Confirm those on a real loopback request, including a preexisting test cookie.
const http=require('node:http');
const assert=require('node:assert/strict');
const {run}=require('./local-browser');
const fs=require('node:fs');
run(async(newPage)=>{
 const rows=[];
 const server=http.createServer((req,res)=>{
   if(req.url==='/api/count'){
     rows.push([req.method,req.headers]);res.writeHead(204);return res.end()
   }
   if(req.url==='/measure.js'){
     res.setHeader('Content-Type','application/javascript');
     return res.end(fs.readFileSync('measure.js','utf8').replaceAll('https://fuelingcuriosity.com',base));
   }
   res.setHeader('Set-Cookie','test=1');
   res.setHeader('Content-Type','text/html');
   res.end('<button class="settings"></button><script src="/measure.js"></script>');
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const base='http://127.0.0.1:'+server.address().port;
 try{
   const p=await newPage();await p.unrouteAll({behavior:'wait'});
   await p.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
   await p.goto(base+'/');await p.waitForTimeout(550);
   assert.deepEqual(rows.map(r=>r[0]),['GET','POST']);
   for(const [method,h] of rows){
     assert.equal(h['sec-fetch-site'],'same-origin');
     assert(!h.cookie&&!h.referer);
     assert.equal(h['x-fc-count'],'1');
     if(method==='POST')assert.equal(h['content-length'],'9');
   }
 }finally{server.closeAllConnections();server.close()}
});
