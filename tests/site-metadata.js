const fs=require('node:fs'),assert=require('node:assert/strict');
const urls=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]);
assert.equal(new Set(urls).size,urls.length);
const titles=new Set();
for(const url of urls){
 const path=new URL(url).pathname.slice(1)||'index.html';
 if(!path.endsWith('.html'))continue;
 const html=fs.readFileSync(path,'utf8');
 const title=html.match(/<title>(.*?)<\/title>/i)?.[1];
 assert(title&&!titles.has(title),path+' title');titles.add(title);
 assert(html.includes('rel="canonical" href="'+url+'"'),path+' canonical');
 assert(html.includes('twitter:card')&&html.includes('og:image'),path+' social preview');
 for(const [,data] of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g))JSON.parse(data);
}
console.log('PASS metadata for',titles.size,'pages');
