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

// Keep the shared Learn menu in sync with the full lesson directory.
const readPage=file=>fs.readFileSync(file,'utf8');
const rootURL='https://fuelingcuriosity.com/';
const directory=readPage('learn.html');
const structured=JSON.parse(directory.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]).mainEntity;
function destinations(html){
 return new Set([...html.matchAll(/<a\s[^>]*?href="([^"]+)"/gi)].map(m=>new URL(m[1],rootURL)).filter(u=>u.origin===rootURL.slice(0,-1)).map(u=>u.pathname));
}
const questions=new Set(structured.itemListElement.map(i=>new URL(i.url).pathname));
assert.equal(questions.size,structured.numberOfItems);
const home=destinations(readPage('index.html'));
for(const url of urls){
 const path=new URL(url).pathname;
 if(!path.endsWith('.html')||path==='/report-bug.html')continue;
 assert(home.has(path),'Missing homepage link to '+path);
}
for(const file of fs.readdirSync('.').filter(f=>f.endsWith('.html')&&f!=='game.html')){
 const html=readPage(file);
 const menu=destinations(html.split('<details class="topics">')[1].split('</details>')[0]);
 for(const path of questions)assert(menu.has(path),file+' Learn menu missing '+path);
}
console.log('PASS homepage coverage and shared navigation for',questions.size,'questions');
