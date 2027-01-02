const {run}=require('./local-browser');
const assert=require('node:assert/strict');
run(async(newPage,origin)=>{
 const page=await newPage({viewport:{width:390,height:844},hasTouch:true});
 const base='https://fuelingcuriosity.com/';
 let us=true,probes=0;
 const calls=[],outside=[],bad=[];
 await page.context().addCookies([{name:'canary',value:'no',url:base}]);
 await page.route('**/*',async route=>{
   const req=route.request(),url=req.url();
   if(url===base+'api/count'){
    const h=await req.allHeaders();
    if(h.cookie||h.referer||h['x-fc-count']!=='1')bad.push(h);
    if(req.method()==='GET')probes++;else calls.push(req.postData());
    return route.fulfill({status:us?204:403});
   }
   if(url===base+'api/quote')return route.fulfill({status:200,json:{}});
   if(url.startsWith(base))return route.fulfill({response:await route.fetch({url:origin+url.slice(base.length)})});
   outside.push(url);return route.abort();
 });
 const visit=async path=>{probes=0;calls.length=0;await page.goto(base+path);await page.waitForTimeout(200)};
 await visit('index.html?utm_source=private&gclid=hidden');
 assert(calls.includes('home:view'));
 await page.getByRole('button',{name:'Decline',exact:true}).click();
 await page.evaluate(()=>{for(const type of ['amazon_hero','amazon_hero','bn_click','email=private'])window.measure(type)});
 await page.waitForTimeout(200);
 assert.deepEqual(calls.sort(),['home:amazon_hero','home:bn_click','home:retailer','home:view']);
 await visit('schools.html');
 await page.evaluate(()=>{window.measure('plan_used');window.measure('quote_submitted')});
 await page.waitForTimeout(200);
 assert.deepEqual(calls.sort(),['schools:plan_used','schools:quote_submitted','schools:view']);
 await visit('game.html?mission=distillation');
 await page.locator('.btn-splash').tap();await page.waitForTimeout(400);
 assert.deepEqual(calls.sort(),['practice:mission_start','practice:view']);
 await visit('game.html');
 await page.locator('.btn-splash').tap();await page.waitForTimeout(400);
 assert(calls.includes('game:run_start'));
 await page.locator('#siteLinks a[href*="#book"]').tap();
 await page.waitForURL('**/index.html?from=game#book');await page.waitForTimeout(350);
 assert(calls.includes('game:book_link')&&calls.includes('game_home:view'));
 await visit('octane.html?private=none');
 assert.deepEqual(calls,['octane:view']);
 for(const [name,file,action] of [
   ['educators','classroom-sponsorship.pdf','sponsorship_pdf'],['activities','educator-guide.pdf','pdf_guide'],
   ['teacher-guide','educator-guide.pdf','pdf_guide'],['coloring','refinery-coloring-book.pdf','pdf_coloring'],
   ['activity-pack','fueling-curiosity-stem-activity-pack.pdf','pdf_pack']]){
   await visit(name+'.html?educator=1');assert.equal(probes,0);
   await visit(name+'.html');
   await page.locator('a[href="'+file+'"]').first().evaluate(a=>{
     a.addEventListener('click',e=>e.preventDefault());a.click();a.click();
   });
   await page.waitForTimeout(200);
   assert.deepEqual(calls.sort(),[name+':'+action,name+':view'].sort());
 }
 us=false;await visit('educators.html');assert.deepEqual(calls,[]);
 us=false;await visit('index.html');assert.equal(probes,1);assert.deepEqual(calls,[]);
 us=true;await visit('privacy.html#counts');await page.click('#countPreference');
 await visit('index.html');assert.equal(probes,0);
 await visit('privacy.html#counts');await page.click('#countPreference');
 await visit('game.html?educator=1');assert.equal(probes,0);
 await visit('octane.html');assert.equal(probes,0);
 await visit('coloring.html');assert.equal(probes,0);
 await page.evaluate(()=>localStorage.clear());
 await page.addInitScript(()=>{if(location.pathname==='/educators.html')Object.defineProperty(navigator,'doNotTrack',{value:'1'})});
 await visit('educators.html');assert.equal(probes,0);
 await page.addInitScript(()=>Object.defineProperty(navigator,'globalPrivacyControl',{value:true}));
 await visit('index.html');assert.equal(probes,0);
 await visit('teacher-guide.html');assert.equal(probes,0);
 assert.deepEqual(bad,[]);assert.deepEqual(outside,[]);
 await page.unrouteAll({behavior:'wait'});
});
