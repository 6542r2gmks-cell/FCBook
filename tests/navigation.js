const {run}=require('./local-browser');
const assert=require('node:assert/strict');
const pages=require('node:fs').readdirSync('.').filter(f=>f.endsWith('.html')&&f!=='game.html');
run(async(newPage,origin)=>{
 for(const width of [390,1280]){
  const mobile=width<1001;
  const p=await newPage({viewport:{width,height:844},hasTouch:mobile,isMobile:mobile});
  await p.route(/\.(png|jpg|webp|mp3|pdf)(\?|$)/i,r=>r.abort());
  for(const file of pages){
   await p.goto(origin+'/'+file,{waitUntil:'domcontentloaded'});
   if(mobile)await p.locator('.toggle').tap();
   const learn=p.locator('#nav .topics > summary');
   await learn.click();
   const groups=p.locator('#nav .category');
   assert.equal(await groups.count(),6,file);
   assert.equal(await p.locator('#nav .category[open]').count(),0,file);
   assert(await groups.last().locator('summary').isVisible(),file);
   for(const i of [0,5]){
    await groups.nth(i).locator('summary').click();
    assert(await groups.nth(i).locator('a').last().isVisible(),file);
    assert.equal(await p.locator('#nav .category[open]').count(),1,file);
   }
   await p.keyboard.press('Escape');
   await p.waitForSelector('#nav .category[open]',{state:'detached'});
   assert.equal(await p.locator('.topics[open]').count(),0,file);
   if(mobile){
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('.toggle').getAttribute('aria-expanded'),'false',file);
   }
  }
  console.log(width,pages.length,'headers checked');
  await p.goto(origin+'/learn.html');
  const guides=await p.locator('.feature57').boundingBox();
  const directory=await p.locator('#tour').boundingBox();
  assert(guides.y+guides.height<=directory.y,'Illustrated guides cover the directory');
  const pump=p.locator('#topic2 a[href="gas-pump-shutoff.html"]');
  if(mobile)await pump.tap();
  else await pump.click();
  await p.waitForURL(origin+'/gas-pump-shutoff.html');
  await p.close();
 }
}).catch(e=>{console.error(e);process.exitCode=1});
