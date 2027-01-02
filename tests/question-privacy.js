// Serve local files under the production hostname. Never send a request outside localhost.
const {run}=require('./local-browser');
const assert=require('node:assert/strict');
run(async(newPage,origin)=>{
 const page=await newPage({viewport:{width:390,height:844}});
 const live='https://fuelingcuriosity.com/';
 const calls=[];
 await page.route('**/*',async route=>{
   const url=route.request().url();
   if(url===live+'api/count')return route.fulfill({status:403});
   if(url.startsWith(live))return route.fulfill({response:await route.fetch({url:origin+'/'+url.slice(live.length),maxRedirects:0})});
   calls.push(url);
   return route.fulfill({status:200,contentType:'application/javascript',body:''});
 });
 const load=async path=>{calls.length=0;await page.goto(live+path)};
 const click=name=>page.getByRole('button',{name,exact:true}).click();
 const allow=async age=>{await click('Analytics choices');await click('Accept');await click(age)};
 const beacon='https://static.cloudflareinsights.com/beacon.min.js';
 await load('octane.html');assert.deepEqual(calls,[]);
 await allow('Under 13');assert.deepEqual(calls,[]);
 await page.evaluate(()=>sessionStorage.clear());
 await load('octane.html');await allow('18+');
 await page.waitForFunction(()=>document.querySelector('script[data-cf-beacon]'));
 assert.deepEqual(calls,[beacon]);
 await load('distillation.html');assert.deepEqual(calls,[beacon]);
 await load('game.html');assert.deepEqual(calls,[]);
 await load('octane.html');await Promise.all([page.waitForEvent('load'),click('Analytics on · Turn off')]);
 await load('octane.html');assert.deepEqual(calls,[]);
 await load('index.html');await click('Accept');await click('18+');
 await load('jet-fuel.html');assert.deepEqual(calls,[beacon]);
 await load('game.html?educator=1');assert.deepEqual(calls,[]);
 await load('jet-fuel.html');assert.deepEqual(calls,[]);
 await page.evaluate(()=>{localStorage.clear();sessionStorage.clear()});
 await page.addInitScript(()=>Object.defineProperty(navigator,'globalPrivacyControl',{value:true}));
 await load('octane.html');await click('Analytics choices');assert.deepEqual(calls,[]);
 await page.unrouteAll({behavior:"wait"});
});
