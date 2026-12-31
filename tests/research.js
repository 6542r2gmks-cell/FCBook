const {run}=require('./local-browser'),assert=require('node:assert/strict'),fs=require('node:fs');
const menu=['process-control','how-fuel-travels','refinery-flares','octane'];
const header=f=>fs.readFileSync(f,'utf8').split('</header>')[0];
for(const file of fs.readdirSync('.').filter(f=>f.endsWith('.html')&&f!=='game.html')){
 for(const name of menu){
  const label=html=>html.split('href="'+name+'.html">')[1]?.split('</a>')[0];
  assert(label(header('learn.html'))&&label(header('learn.html'))===label(header(file)),file+' '+name);
 }
}
run(async(newPage,origin)=>{
 const p=await newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
 const open=f=>p.goto(origin+f+'.html');
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url());
 await open('learn');
 for(const [word,file] of Object.entries({'refinery game':'game','printable refinery game':'refinery-team-game','chemical formula':'how-gasoline-is-made','tanker truck':'how-fuel-travels','feedback loop':'process-control','balloon':'refinery-flares','bulk orders':'schools','teachers':'educators','weight calculator':'oil-products','barrels calculator':'barrel-of-oil'})){
  await p.fill('#q6',word);assert(await p.locator('#find6 li a[href^="'+file+'.html"]').count(),word);
 }
 for(const width of [320,390,844,1366]){
  await p.setViewportSize({width,height:width===844?390:844});
  for(const [name,n,out] of [['barrel-of-oil','2.5','105 US gal'],['oil-products','15','93 lb']]){
   await open(name);await p.fill('#fuelVolume',n);assert((await p.innerText('#graphic')).includes(out));
   await p.fill('#fuelVolume','1000000');await fit();
   await p.fill('#fuelVolume','-1');assert(await p.isHidden('#graphic'));
   await p.tap('[data-volume="1"]');assert(await p.isVisible('#graphic'));
   await p.locator('#vary').press('End');assert(+await p.inputValue('#fuelVolume')>1);
  }
  await open('oil-products');await p.tap('#packMode button:last-child');assert.match(await p.innerText('#packResult'),/12 gallons/);await fit();
  await open('barrel-of-oil');await p.tap('#addH');assert.equal(await p.textContent('#ringName'),'Cyclohexane');
  await p.tap('#addH');assert.equal(await p.innerText('#levelH'),'122 mL');
  assert.equal(await p.locator('#rings > g[data-phase="1.00"]').count(),12);
  await p.tap('#emptyH');assert.equal(await p.innerText('#levelH'),'100 mL');
  await p.locator('#scrubH').press('End');assert.equal(await p.innerText('#levelH'),'122 mL');assert.equal(await p.innerText('#equation'),'C₆H₆ + 3 H₂ → C₆H₁₂');await fit();
  await open('how-gasoline-is-made');assert.equal(await p.locator('#fuelSamples button').count(),15);
  await p.locator('#fuelSamples button').nth(1).tap();assert.match(await p.innerText('#atomTitle'),/Isooctane · C₈H₁₈/);await p.tap('#fuelSamples button:last-child');assert.match(await p.innerText('#atomTitle'),/Ethanol/);await fit();
  await open('how-fuel-travels');await p.tap('#truckGrade button:last-child');await p.tap('#truckSales button:last-child');assert.match(await p.innerText('#daysFuel'),/2 days of premium/);await fit();
  await open('refinery-team-game');await fit();
  for(let i of [0,5,7])await p.locator('#gates button').nth(i).tap();
  await p.tap('#check');assert.match(await p.innerText('#status'),/41 truck minutes/);
  for(let i of [1,3,8])await p.locator('#gates button').nth(i).tap();
  await p.tap('#check');assert.match(await p.innerText('#status'),/47 truck minutes/);
  await p.tap('#change');assert(await p.locator('#gates button').nth(7).isDisabled());
 }
});
