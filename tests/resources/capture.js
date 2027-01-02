// Capture the real game on loopback. No player data or remote requests.
const {run}=require('../local-browser');
const fs=require('node:fs'),assert=require('node:assert/strict');
const dir='test-results/guide/';
fs.mkdirSync(dir,{recursive:true});
run(async(newPage,origin)=>{
 const p=await newPage({viewport:{width:390,height:844},hasTouch:true});
 const go=async url=>{await p.goto(origin+url);await p.evaluate(()=>document.fonts.ready)};
 const shot=async name=>{await p.screenshot({path:dir+name+'.png'});console.log(name)};
 await go('game.html?educator=1');
 await p.click('#school50');
 assert.equal(await p.getAttribute('#enable50','aria-checked'),'true');
 await shot('mode');await p.click('#resume');
 await p.getByText('Just the Facts',{exact:false}).first().click();
 const facts=[],entries=await p.evaluate(()=>Game.__debug.getFactBrowserEntries());
 assert.equal(entries.length,47);
 for(let i=0;i<entries.length;i++){
  const brief=await p.innerText('#fun-fact-text');await p.click('#expand');
  const detail=(await p.innerText('#fun-fact-text .more42')).replace(/^A closer look\s*/,'');
  facts.push({brief,detail});
  if(i+1<entries.length)await p.click('#fun-fact-next-btn');
 }
 fs.writeFileSync(dir+'facts.json',JSON.stringify(facts));
 await p.click('#fun-fact-close-btn');await p.click('.btn-splash');
 await p.waitForFunction(()=>!Game.__debug.getSmokeSnapshot().mapLocked);
 await p.evaluate(()=>Game.mapJump('5','gasoline'));
 for(const choice of await p.locator('#phase-5 .transport-btn').all()){
  await choice.click();const match=(await p.innerText('#shipNow')).includes('Send delivery');
  await p.click('#shipNow');if(match)break;
 }
 await p.waitForSelector('#trace48',{timeout:12000});await p.waitForTimeout(600);await shot('delivery');
 for(const unit of ['gasoline','jetfuel','ulsd','control','heat','water','dock','reformer','distillation','sru','logistics','pump-swap','pipe-xray','alky','vac','coker','fcc','hydrotreating','desalter','extraction']){
  await go('game.html?educator=1&mission='+unit);await p.click('.btn-splash');await p.waitForTimeout(400);
  if(unit==='jetfuel')await p.click('#tryReject');
  if(unit==='sru'){await p.click('#trialLow');for(let n=0;n<4;n++)await p.click('#trialPlus');await p.click('#moreDrain')}
  if(await p.isVisible('#panel[open] #ready'))await p.click('#ready');
  await p.waitForTimeout(['desalter','jetfuel','sru'].includes(unit)?4600:700);
  assert(!await p.isVisible('#panel[open] #ready'),unit);
  if(unit==='gasoline'){
   await shot('header');
   for(const [i,n] of [1,1,3,0,5].entries())for(let j=0;j<n;j++)await p.locator('#hg .hg-source').nth(i).click();
   await p.waitForSelector('#hgSubmit:enabled');
  }
  if(unit==='control')await shot('diagram');
  if(unit==='control'){await p.locator('.tag61').filter({hasText:'P1'}).click();await p.getByText('Acknowledge',{exact:true}).click()}
  if(unit==='ulsd')await p.click('#tote-lub');
  if(unit==='jetfuel')await p.waitForFunction(()=>document.querySelector('#jet63')?.innerText.includes('JA-001'));
  await shot(unit);
 }
 fs.writeFileSync(dir+'version',fs.readFileSync('game.html','utf8').match(/Version ([0-9.]+)/)[1]);
});
