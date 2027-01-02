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
 await open('glossary');await p.fill('#find6 input','tanker truck');await fit();
 assert(await p.locator('#find6 li a[href="tanker-truck.html"]').count());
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
  await open('how-fuel-travels');await p.tap('#truckGrade button:last-child');assert.equal(await p.locator('#premRoute').evaluate(n=>n.style.opacity),'1');
  await p.tap('#truckSales button:last-child');await p.tap('#arrival button:last-child');assert.equal(await p.textContent('#regSign'),'OUT');assert.equal(await p.textContent('#premiumGal'),'875 gal');await p.tap('#truckSales button:first-child');assert.equal(await p.textContent('#regSign'),'87');await fit();
  await open('tanker-truck');await p.tap('.ha-buttons button:nth-child(2)');assert.match(await p.innerText('.ha-result'),/58,900/);await fit();
  await open('gas-pump-shutoff');await p.press('#nz-slider','End');assert(await p.locator('#nozzleLab[data-stop]').count());await p.tap('#nz-reset');await p.tap('#nz-splash');assert(await p.locator('#nozzleLab[data-splash]').count());await fit();
  await open('refinery-power-outage');await p.tap('#powerStory button:nth-child(2)');assert.equal(await p.innerText('#press'),'Rising');await p.tap('#powerStory button:nth-child(3)');assert.equal(await p.textContent('#reliefState'),'Open');await p.tap('#signal');assert.equal(await p.textContent('#quality'),'Signal lost');await fit();
  await open('refinery-pipes');
  for(const n of [1,2,3,6,10]){
   if(n>1)await p.tap('#next');
   assert.equal(await p.locator('#routes g:visible').count(),n);
   assert(await p.locator('#routes g:visible path:first-child').evaluateAll(lines=>lines.every(l=>l.getBBox().x<120&&l.getBBox().x+l.getBBox().width>240)));
  }
  await p.tap('#join');assert(await p.isVisible('#downstream'));await p.press('#warm','End');assert.match(await p.innerText('#growth'),/3.6 inches/);await fit();
  await open('refinery-team-game');await fit();
  for(let i of [0,5,7])await p.locator('#gates button').nth(i).tap();
  await p.tap('#check');assert.match(await p.innerText('#status'),/41 truck minutes/);
  for(let i of [1,3,8])await p.locator('#gates button').nth(i).tap();
  await p.tap('#check');assert.match(await p.innerText('#status'),/47 truck minutes/);
  await p.tap('#change');assert(await p.locator('#gates button').nth(7).isDisabled());
 }
});
