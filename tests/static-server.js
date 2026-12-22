const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const types = {
  html:'text/html; charset=utf-8', css:'text/css', js:'text/javascript',
  json:'application/json', webp:'image/webp', jpg:'image/jpeg', jpeg:'image/jpeg',
  png:'image/png', svg:'image/svg+xml', pdf:'application/pdf', woff2:'font/woff2',
  mp3:'audio/mpeg', mp4:'video/mp4', wav:'audio/wav', xml:'application/xml',
  txt:'text/plain', ico:'image/x-icon', m4a:'audio/mp4', webmanifest:'application/manifest+json'
};

async function serve(port=0,host='127.0.0.1'){
  const base=await fs.realpath(root);
  const server=http.createServer(async(req,res)=>{
    const fail=code=>{res.writeHead(code);res.end(http.STATUS_CODES[code]);};
    if(!['GET','HEAD'].includes(req.method))return fail(405);
    try{
      const name=decodeURIComponent(req.url.split('?')[0]).replaceAll('\\','/');
      if(name.includes('\0')||name.split('/').some(x=>x.startsWith('.')||x==='node_modules'))return fail(403);
      const file=await fs.realpath(path.join(base,name==='/'?'game.html':name));
      if(!file.startsWith(base+path.sep))return fail(403);
      const mime=types[path.extname(file).slice(1).toLowerCase()];
      if(!mime||!(await fs.stat(file)).isFile())return fail(404);
      const data=await fs.readFile(file);
      res.writeHead(200,{'Content-Type':mime,'Content-Length':data.length,'Cache-Control':'no-store'});
      res.end(req.method==='HEAD'?undefined:data);
    }catch(e){fail(e instanceof URIError?400:['ENOENT','ENOTDIR'].includes(e.code)?404:500);}
  });
  await new Promise((ok,fail)=>{server.once('error',fail);server.listen(port,host,ok);});
  return {origin:'http://'+host+':'+server.address().port+'/',close:()=>new Promise(done=>{
    server.close(done);server.closeAllConnections();
  })};
}
module.exports={serve};
if(require.main===module)serve(Number(process.env.PORT||4173),process.env.HOST||'127.0.0.1')
  .then(({origin})=>console.log('Preview:',origin+'game.html',origin+'index.html'))
  .catch(e=>{console.error(e);process.exitCode=1;});
