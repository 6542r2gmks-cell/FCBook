const {run}=require('./local-browser');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
run(async(newPage,origin)=>{
 const page=await newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const open=async name=>{await page.goto(origin+'/'+name);await page.evaluate(()=>document.fonts.ready)};
 const saved=()=>page.evaluate(()=>['refineryRunProgress','run3','rr50.2.refineryRunProgress','rr50.2.run3'].map(k=>localStorage.getItem(k)));
 const play=page.locator('.btn-splash');
 await open('game.html');
 await play.tap();
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('refineryRunProgress'))?.phase);
 const before=await saved();
 const samples=new Set(),missions=new Map();
 let total=0,books=0;
 for(const file of fs.readdirSync(path.join(__dirname,'../media/lessons')).filter(f=>f.endsWith('.png'))){
   const name=file.replace('.png','.html');
   await open(name);
   const links=page.locator('main a[href*="game.html?mission="]');
   for(const link of await links.all()){
     const href=await link.getAttribute('href');
     missions.set(href,name);total++;
   }
   const sample=page.locator('.letter-preview');
   if(await sample.count()){samples.add(await sample.getAttribute('href'));books++}
   assert.equal(await page.locator('main a[href*="#book"]').count(),1,name);
   for(const width of [320,390,844,1366]){
     await page.setViewportSize({width,height:width===844?390:844});
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' '+width);
   }
 }
 assert.equal(samples.size,4);assert(total>=20);
 console.log(total,'links',books,'book samples');
 await page.setViewportSize({width:390,height:844});
 for(const href of samples){
   await open(href);
   const key=new URL(href,origin).searchParams.get('sample');
   assert.equal(await page.locator('.sample:visible img').first().getAttribute('src'),'media/page'+({d:6,b:4,o:17,f:8})[key]+'.webp');
 }
 for(const [href,name] of missions){
   await open(name);
   await page.locator('main a[href="'+href+'"]').tap();
   await page.waitForURL('**/'+href);
   await page.waitForFunction(()=>document.querySelector('.btn-splash').textContent.includes('Practice'));
   await play.tap();
   const key=href.split('=')[1],bonus={water:'Wastewater',control:'Control room',dock:'Dock scheduling'}[key];
   if(bonus)await page.locator('#b45').getByText(bonus,{exact:true}).first().waitFor();
   else{
     const phase=await page.locator('.map-grid [data-unit="'+key+'"]').getAttribute('data-phase');
     await page.waitForFunction(id=>Game.__debug.getSmokeSnapshot().phase===id,phase);
   }
   assert.deepEqual(await saved(),before,href);
   console.log(href,'ok');
 }
 await open('game.html');
 assert.match(await play.innerText(),/Continue/);
 assert.deepEqual(await saved(),before);
});
