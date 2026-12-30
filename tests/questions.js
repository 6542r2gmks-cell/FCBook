const {run}=require('./local-browser');
const assert=require('node:assert/strict');
const fs=require('node:fs');
run(async(newPage,origin)=>{
 const p=await newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const open=async f=>{await p.goto(origin+f);await p.evaluate(()=>document.fonts.ready)};
 const val=id=>p.locator('#'+id).innerText();
 const expect=async(a,b)=>{assert.equal(await val('mixRating'),a);assert.equal(await val('mixCost'),b)};
 const fit=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
 await open('learn.html');
 await p.fill('#q6','octane calculator');
 await p.locator('#find6 li a[href="octane.html#blend"]').tap();
 await p.waitForURL('**/octane.html#blend');
 await expect('90.0','$47.85');
 await p.selectOption('#premiumGrade','91');await expect('89.0','$47.85');
 await p.tap('[data-percent="100"]');await expect('91.0','$52.35');assert.match(await val('mixDelta'),/9.00 more/);
 await p.tap('[data-percent="0"]');await expect('87.0','$43.35');
 await p.selectOption('#manualGrade','required');assert.match(await val('mixAdvice'),/cannot guarantee/);
 await p.fill('#fillGal','0');assert(await p.isVisible('#mixError'));assert(!await p.isVisible('#mixNumbers'));
 await p.fill('#fillGal','10');await p.fill('#regularPrice','3.00');await p.fill('#premiumPrice','3.60');
 await p.tap('[data-percent="50"]');await expect('89.0','$33.00');
 await p.locator('#premiumShare').press('ArrowRight');await expect('89.04','$33.06');
 await p.fill('#premiumPrice','');assert(await p.isVisible('#mixError'));
 await p.tap('#mixReset');await expect('90.0','$47.85');
 for(const w of [320,390,844,1366]){
   await p.setViewportSize({width:w,height:844});assert(await fit());
   for(const f of ['how-fuel-travels','refinery-flares','process-control','octane']){
    await open(f+'.html');assert(await fit(),f);
    const checked=await p.evaluate(()=>{
      const a=Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(x=>JSON.parse(x.textContent)).find(x=>x['@type']==='Article');
      return a.headline===document.querySelector('h1').textContent&&a.description===document.querySelector('meta[name="description"]').content&&document.title===document.querySelector('meta[property="og:title"]').content
    });assert(checked,f);
   }
 }
 for(const mission of ['control','gasoline','logistics','distillation']){
  await open('game.html?mission='+mission);
  await p.click('#introHelp');
  const link=p.locator('#helpQuestion');await link.waitFor({state:'visible'});
  const href=await link.getAttribute('href'),[name,anchor]=href.split('#');
  assert.equal(href,await p.locator('#missionQuestion').getAttribute('href'));assert(fs.existsSync(name));if(anchor)assert(fs.readFileSync(name,'utf8').includes('id="'+anchor+'"'));
  await link.click();await p.waitForURL('**/'+href);
 }
});
