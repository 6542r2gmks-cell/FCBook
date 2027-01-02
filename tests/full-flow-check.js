// Stage jumps isolate scenarios. All actions within a scenario use the player's controls.
const {expect}=require('@playwright/test');
const {run}=require('./local-browser');
const assert=require('node:assert/strict');

async function check(newPage,origin){
  const page=await newPage({viewport:{width:1365,height:900}});
  const el=s=>page.locator(s);
  const click=s=>el(s).click();
  const ready=async()=>{
    await click('#panel[open] #ready');
    await expect(el('#panel')).toBeHidden();
  };
  const jump=async(phase,product)=>{
    // The map temporarily locks after a jump. Wait for its actual state.
    await page.waitForFunction(()=>!Game.__debug.getSmokeSnapshot().mapLocked);
    await page.evaluate(([p,k])=>Game.mapJump(p,k),[phase,product]);
    await expect(el('#phase-'+phase+'.active')).toBeVisible();
    if(phase!=='5')await expect(el('#panel[open] #ready')).toBeVisible();
  };
  await page.goto(origin+'index.html');
  for(const link of ['.hero a[href="game.html"]','.hero a[href*="amazon.com/dp/"]']){
    await expect(el(link)).toBeVisible();
    await expect(el(link)).toBeInViewport();
  }
  // The current site serves the activity pack directly with no contact form.
  const pack=el('a[download][href="fueling-curiosity-stem-activity-pack.pdf"]');
  await expect(pack).toBeVisible();
  const download=page.waitForEvent('download');
  await pack.click();
  const pdf=await download;
  assert.equal(pdf.suggestedFilename(),'fueling-curiosity-stem-activity-pack.pdf');
  assert.equal(await pdf.failure(),null);
  const bytes=await require('node:fs/promises').readFile(await pdf.path());
  assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
  await click('.hero a[href="game.html"]');
  await expect(el('#phase-0.active')).toBeVisible();
  await expect(el('.screen.active')).toHaveCount(1);

  // Check underlying fact data here. continuity-check exercises every rendered pair.
  const facts=await page.evaluate(()=>Game.__debug.getFactBrowserEntries());
  const fact=key=>facts.find(x=>x.key===key).text;
  assert.ok(facts.length>=47);
  assert.doesNotMatch(fact('logistics_truck'),/^(Great choice|Awesome|Smart pick|Great thinking|Excellent)!/i);
  assert.match(fact('ulsd_lub'),/pump wear/i);
  assert.doesNotMatch(fact('ulsd_lub'),/slip and slide/i);
  assert.match(fact('jet_certification'),/sulfur content/i);
  assert.match(fact('jet_certification'),/smoke point/i);
  assert.doesNotMatch(fact('jet_certification'),/thermal stability/i);
  assert.ok(fact('gas_grade_87summer')&&fact('jet_flash'));
  assert.match(fact('finale_supply_chain'),/No single transport mode does it all/);
  const tuning=await page.evaluate(()=>Game.__debug.getTuningSnapshot());
  assert.equal(tuning.desalter.allowUltraFast,false);
  assert.ok(tuning.hydrotreating.maxSpeedMax<7);
  await click('#phase-0 .btn-splash');
  await expect(el('#phase-1.active')).toBeVisible();
  console.log('Homepage, PDF, game boot, facts and tuning passed');

  await jump('4','gasoline');
  await expect(el('#panelBody')).toContainText(/octane.*vapor pressure/i);
  await ready();
  await click('#recipe-help-btn');
  await expect(el('.recipe-result')).toContainText(/OCT\b.*RVP/i);
  await expect(el('.recipe-result')).not.toContainText('RON');
  await click('#recipe-close-btn');
  await expect(el('#hg .hg-source[aria-label*="cost"]')).toHaveCount(5);
  await el('#hg .hg-source').first().click();
  await expect(el('.hg-message')).toContainText(/1\/10.*cost/i);
  await jump('4','jetfuel');
  await expect(el('#panelBody')).toContainText(/five readings/i);
  await click('#tryApprove');
  await expect(el('#ready')).toBeDisabled();
  await click('#tryReject');
  await ready();
  await expect(el('#jet63')).toContainText(/sulfur/i);
  await expect(el('#jet63')).toContainText(/smoke/i);
  await expect(el('#jet63')).not.toContainText(/thermal stability/i);
  await jump('4','diesel');
  await expect(el('#panelBody')).toContainText(/parts per million/i);
  await ready();
  await expect(el('#phase-4')).toContainText(/ppm/i);
  await expect(el("#tote-lub")).toContainText(/pump wear/i);
  await click("#tote-lub");
  await expect(el("#live63")).toContainText(/Lubricity.*[1-9][0-9]* ppm/i);
  console.log('Gasoline, jet and diesel passed');

  await jump('sru');
  await expect(el('button[data-unit="sru"]')).toContainText('Sulfur Recovery');
  await click('#trialLow');
  for(let n=0;n<4;n++)await click('#trialPlus');
  await click('#moreDrain');
  await ready();
  await expect(el('#sru-stage')).toBeVisible();
  await expect(el('#sru-feed-high')).toBeEnabled({timeout:10000});
  for(const id of ['#sru-air-match-readout','#sru-level-readout'])await expect(el(id)).toContainText('%');
  async function drag(id,fraction){
    const slider=el(id);
    await slider.scrollIntoViewIfNeeded();
    const box=await slider.boundingBox();
    assert.ok(box&&box.width>box.height,id);
    const old=await slider.inputValue();
    const y=box.y+box.height/2;
    await page.mouse.move(box.x+box.width*Number(old)/100,y);
    await page.mouse.down();
    await page.mouse.move(box.x+box.width*fraction,y,{steps:8});
    await page.mouse.up();
    await expect(slider).not.toHaveValue(old);
  }
  await require('./sru.spec.js')(page,drag);
  await drag('#sru-drain-input',0.65);
  await click('#sru-feed-high');
  await expect(el('#sru-feed-value')).toContainText(/High.*x/);
  await drag('#sru-air-input',0.02);
  const result=el('.sru-overlay-card--result');
  await expect(result.locator('h3')).toHaveText('Heater Trip',{timeout:10000});
  assert.ok(await result.evaluate(c=>c.clientHeight>0&&
    (c.scrollHeight<=c.clientHeight||['auto','scroll'].includes(getComputedStyle(c).overflowY))));
  console.log('SRU tutorial, live controls, trip and result passed');

  await jump('pipe-xray','diesel');
  await ready();
  await jump('pump-swap','jetfuel');
  await expect(el('#panelBody')).toContainText(/Procedure.*step numbers/i);
  await ready();
  await click('#btn-b-motor');
  await expect(el('#pump-feedback-title')).toContainText(/seal failure/i);
  await expect(el('#pump-retry-btn')).toBeVisible();
  await click('#pump-procedure-btn');
  await expect(el('#pump-procedure-overlay.is-open')).toBeVisible();
  await click('.pump-procedure-close');
  const steps=['b-suction','b-motor','b-discharge','a-discharge','a-motor','a-suction'];
  for(const [i,key] of steps.entries())await expect(el('#btn-'+key)).toHaveAttribute('aria-description',new RegExp('^Step '+(i+1)));
  await click('#pump-retry-btn');
  await ready();
  await expect(el('#pump-retry-btn')).toBeHidden();
  assert.ok(await page.evaluate(()=>Game.__debug.getSmokeSnapshot().pumpLoopActive));
  for(const key of steps)await click('#btn-'+key);
  await expect(el('#fun-fact-overlay.active')).toBeVisible({timeout:9000});
  console.log('Pipe inspection entry, pump failure, guide, retry and successful swap passed');

  await jump('3','diesel');
  await ready();
  await expect(el('#sulfur-container .physics-body')).toHaveCount(7);
  await jump('5','gasoline');
  const options=el('#phase-5 .transport-btn');
  await expect(options).toHaveCount(5);
  for(const choice of await options.all()){
    await choice.click();
    const match=(await el('#shipNow').innerText()).includes('Send delivery');
    await click('#shipNow');
    if(match)break;
  }
  await expect(el('#finale.active')).toBeVisible({timeout:10000});
  await expect(el("#finale-title")).toHaveText("Congratulations!");
  await expect(el("#summary img")).toHaveAttribute("alt",/Delivery complete!.*QR code/i);
  assert.ok(await el("#summary img").evaluate(async img=>{await img.decode();return img.naturalWidth>0}));
  await expect(el("#summary a[download]")).toHaveAttribute("href",/^data:image\/png/);
  await click('#trace48');
  await expect(el('#receipt48')).toContainText(/delivery/i);
  await click('#resume');
  await click('#finale .finale-actions button:first-child');
  await expect(el('#game-map')).toBeVisible();
  await expect(el('#game-map [data-unit]')).toHaveCount(16);
  await expect(el('#map-gasoline')).toBeEnabled();
  await page.reload();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('refineryRunProgress'))?.completedUnits?.includes('logistics'));
  console.log('Hydrotreating, delivery, receipt, map unlock and persisted credit passed');
}
run(check).catch(error=>{console.error(error);process.exitCode=1;});
