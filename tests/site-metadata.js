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
const lessons=[...questions].map(path=>[path,readPage(path.slice(1)).split('<main')[1].split('</main>')[0]]);
for(const [path,body] of lessons){
 assert(body.includes('href="learn.html#tour">Explore all '+questions.size+' questions'),path+' directory link');
 assert(body.includes('href="educator-guide.pdf"'),path+' educator guide');
 assert(body.includes('href="game.html?mission='),path+' practice link');
 assert(lessons.some(([other,content])=>other!==path&&destinations(content).has(path)),path+' missing related lesson link');
}
const home=destinations(readPage('index.html'));
for(const url of urls){
 const path=new URL(url).pathname;
 if(!path.endsWith('.html')||path==='/report-bug.html')continue;
 assert(home.has(path),'Missing homepage link to '+path);
}
for(const file of fs.readdirSync('.').filter(f=>f.endsWith('.html')&&f!=='game.html')){
 const html=readPage(file);
 const navBlock=page=>page.match(/<nav id="nav">[\s\S]*?<\/nav>/)?.[0];
 assert.equal(navBlock(html),navBlock(readPage('index.html')),file+' navigation differs from home');
 for(const asset of ['site.css','site.js','category.js']){
  const version=readPage('index.html').split(asset+'?v=')[1].split('"')[0];
  assert(html.includes(asset+'?v='+version+'"'),file+' outdated '+asset);
 }
 assert(html.includes('href="author.html">About Taylor</a>'),file+' author destination');
 const groups=[...navBlock(html).matchAll(/<details class="category" name="learn-category">([\s\S]*?)<\/details>/g)];
 assert.equal(groups.length,6,file+' category count');
 for(const [,body] of groups)assert.equal(Number(body.match(/<b aria-hidden="true">(\d+)/)[1]),destinations(body).size,file+' category badge');
 assert.equal(groups.slice(0,-1).reduce((n,g)=>n+destinations(g[1]).size,0),questions.size,file+' question count');
 const start=html.indexOf('<details class="topics">');
 assert(start>=0,file+' missing Learn');
 let depth=0,end=0;
 for(const tag of html.slice(start).matchAll(/<\/?details\b[^>]*>/gi)){
  depth+=tag[0][1]==='/'?-1:1;
  if(depth===0){end=start+tag.index;break}
 }
 assert(end>start,file+' unclosed Learn');
 const menu=destinations(html.slice(start,end));
 for(const path of questions)assert(menu.has(path),file+' Learn menu missing '+path);
}
console.log('PASS homepage coverage and shared navigation for',questions.size,'questions');

const search=JSON.parse(readPage('search-index.json'));
for(const file of ['learn.html','glossary.html']){
 const embedded=readPage(file).match(/id="index6">([\s\S]*?)<\/script>/)[1];
 assert.deepEqual(JSON.parse(embedded),search,file+' has stale search data');
}
const found=new Set();
for(const row of search){
 assert(!found.has(row.url),row.url);found.add(row.url);
 const target=new URL(row.url,rootURL);
 assert.equal(target.origin,new URL(rootURL).origin);
 const path=target.pathname.slice(1);
 assert(fs.existsSync(path),path);
 if(target.hash)assert(readPage(path).includes('id="'+target.hash.slice(1)+'"'),row.url);
}
for(const path of questions)assert(found.has(path.slice(1)),path);
assert(readPage('glossary.html').includes('href="distillation.html">Distillation</a>'));
for(const file of fs.readdirSync('.').filter(f=>f.endsWith('.html'))){
 for(const [img] of readPage(file).matchAll(/<img\b[^>]*>/gi)){
   assert(/\salt=/.test(img),file+' missing alt '+img);
   if(file==='index.html')assert(/ width="\d+"/.test(img)&&/ height="\d+"/.test(img),img);
 }
}
for(const path of ['workers','docs','AGENTS.md','tests'])assert(readPage('_config.yml').split('exclude:')[1].split('\n').includes('  - '+path),path);
console.log('PASS search parity and destinations for',found.size,'entries, image attributes and Pages exclusions');
