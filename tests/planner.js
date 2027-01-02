const {run}=require('./local-browser');
const assert=require('node:assert/strict');
run(async(newPage,origin)=>{
 for(const width of [320,390,844,1280]){
  const page=await newPage({viewport:{width,height:width===844?390:844},reducedMotion:'reduce'});
  await page.goto(origin+'sponsor.html');
  const value=id=>page.locator('#'+id).innerText();
  const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),String(width));
  await fits();assert.equal(await value('total'),'$4,998.44');
  await page.click('#countMode');
  for(const [n,expected] of [[24,'Custom quote'],[25,'$274.75'],[99,'$1,088.01'],[100,'$999.00'],[499,'$4,985.01'],[500,'$4,495.00']]){
   await page.fill('#planCount',String(n));assert.equal(await value('total'),expected);
   if(n===99||n===499){await page.click('#upgrade');assert.equal(await page.inputValue('#qty'),String(n+1))}
  }
  await page.click('#budgetMode');
  for(const [amt,n] of [[274.74,''],[274.75,'25'],[998.99,'90'],[999,'100'],[4495,'500'],[5000,'556']]){
   await page.fill('#budget',String(amt));assert.equal(await page.inputValue('#qty'),n)
  }
  await fits();await page.fill('#org','Example School');await page.fill('#city','Corpus Christi');
  await page.click('#quote button[type=submit]');assert.match(await page.inputValue('#draft'),/556 copies/);
  await page.goto(origin+'schools.html');await fits();assert.equal(await value('total'),'$999.00');
  await page.close()
 }
 const page=await newPage({viewport:{width:390,height:844}});
 const live='https://fuelingcuriosity.com/';let attempts=0;
 await page.route('**/*',async route=>{
  const req=route.request(),url=req.url();
   if(url===live+'api/count')return route.fulfill({status:403});
  if(url===live+'api/quote'){
   if(req.method()==='GET')return route.fulfill({json:{sitekey:'unit'}});
   assert.equal(req.postDataJSON().qty,100);attempts++;
   return route.fulfill(attempts===1?{status:503,json:{}}:{json:{ref:'FC-1234ABCD'}})
  }
  if(url.startsWith('https://challenges.cloudflare.com/'))return route.fulfill({contentType:'application/javascript',body:"window.turnstile={render:(s,o)=>{o.callback('test');window.again=o.callback;return 1},reset:()=>again('test')}"});
  if(url.startsWith(live))return route.fulfill({response:await route.fetch({url:origin+url.slice(live.length)})});
  return route.abort()
 });
 await page.goto(live+'schools.html');
 await page.fill('#org','Example school');await page.fill('#city','Corpus Christi');await page.fill('#reply','test@example.org');
 await page.click('#quote button[type=submit]');await page.waitForFunction(()=>document.querySelector('#quoteStatus').innerText.includes('confirm delivery'));
 assert.equal(await page.inputValue('#org'),'Example school');
 await page.click('#quote button[type=submit]');await page.waitForFunction(()=>document.querySelector('#quoteStatus').innerText.includes('FC-1234ABCD'));
 assert.equal(attempts,2);
});
