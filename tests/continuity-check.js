// Run against a local checkout. No analytics, outbound requests or persistent browser state.
const {run} = require('./local-browser');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
async function check(newPage,origin,width,height) {
  const page=await newPage({viewport:{width,height}, reducedMotion:width<600?'reduce':'no-preference'});
  const find=s=>page.locator(s);
  const click=s=>find(s).click();
  const load=async name=>{
    await page.goto(origin+name);
    await page.evaluate(()=>document.fonts.ready);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflows at '+width);
  };
  if(width===390){
    const urls=[...fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map(m=>new URL(m[1]).pathname.slice(1)||'index.html').filter(name=>name.endsWith('.html'));
    assert.ok(urls.includes('index.html')&&urls.includes('game.html')&&urls.includes('learn.html'));
    for(const name of urls){
      await load(name);
      assert.equal(await find('h1').count(),1,name);
      assert.ok(await page.title(),name);
      assert.ok(await find('link[rel=canonical]').count(),name);
      if(name!=='game.html')assert.ok(await find('img[src*="brand-small"]').count(),name);
      await page.evaluate(()=>document.querySelectorAll('script[type="application/ld+json"]').forEach(s=>JSON.parse(s.textContent)));
      assert.equal(await find('.saved57, .keep57').count(),0,name+' duplicate reading controls');
      if(name!=='index.html' && name!=='game.html'){
        const audit=await page.evaluate(()=>{
          const body=document.querySelector('main').cloneNode(true);
          const links=body.querySelectorAll('a[href*="#book"],a[href*="sample="],a[href*="amazon."],a[href*="barnesandnoble."]');
          const pictures='img[src*="page4.webp"],img[src*="page6.webp"],img[src*="page8.webp"],img[src*="page17.webp"],img[src*="FuelingCover"]';
          const art=body.querySelectorAll(pictures).length;
          const lesson=!!body.querySelector('.bridge6,.letter-preview,img[src*="media/lessons/"]');
          links.forEach(link=>link.remove());
          const extras=body.querySelectorAll(pictures+', [aria-label="Book companion"],a[href*="schools.html#quote"]').length;
          const prompts=body.textContent.match(/continue with the book|explore all 26 letters|read (?:the book|fueling curiosity)|a page from fueling curiosity|look inside the book|request a classroom set|buy the book/gi)||[];
          return {links:links.length,art,lesson,extras,prompts};
        });
        assert.ok(audit.links<=1,name+' repeats book links');
        if(name==='distillation.html')assert.equal(audit.art,1,'Keep the single illustrated D sample');
        if(audit.lesson){
          assert.ok(audit.art<=1,name+' repeats book artwork');
          assert.ok(audit.links+audit.extras+audit.prompts.length<=1,name+' repeats book promotion '+JSON.stringify(audit));
        }
      }
      if(await find('#vary').count()){
        const result=find('#finding');
        await result.waitFor();
        const initial=await find('#graphic').innerHTML();
        const slider=find('#vary');
        await slider.press((await slider.inputValue())===await slider.getAttribute('max')?'Home':'End');
        assert.notEqual(await find('#graphic').innerHTML(),initial,name+' slider did not redraw');
        assert.ok((await result.innerText()).trim(),name+' missing live result');
        if(name==='gas-prices.html'){
          for(const [price,phrase] of [[46,'90.5¢ less'],[84,'costs $2'],[94,'23.8¢ more']]){
            await slider.fill(String(price));
            assert.ok((await result.innerText()).includes(phrase),'crude price '+price);
          }
        }
      }
      const local=await page.evaluate(()=>Array.from(document.links,a=>new URL(a.href)).filter(u=>u.origin===location.origin&&u.pathname.endsWith('.html')).map(u=>u.pathname.slice(1)));
      for(const dest of local)assert.ok(fs.existsSync(path.join(root,dest)),name+' -> '+dest);
      for(const w of [320,1366,390]){
        await page.setViewportSize({width:w,height:w===1366?768:844});
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow at '+w);
      }
    }
    console.log('Checked sitemap pages',urls.length);

  }
  await load('index.html');
  for(const href of ['game.html','fueling-curiosity-stem-activity-pack.pdf','amazon.com/dp/B0GP1XS7KW','barnesandnoble.com/']) {
    assert.ok(await find('a[href*="'+href+'"]').count(),href);
  }
  await load('refinery-turnaround.html');
  for(const view of ['online','outage']){
    await click('label[for='+view+']');
    assert.equal(await find('#yard svg .work').last().isVisible(),view==='outage');
    assert.equal(await find('#yard svg .normal').last().isVisible(),view==='online');
  }
  for(const id of ['base','late','fix']){
    await click('label[for=ta-'+id+']');
    assert.ok(await find('#ta-'+id).isChecked());
    assert.equal(await find('#ta-plan .ta-case:visible').count(),1);
  }
  await load('game.html');
  assert.match(await find('#splash-title').evaluate(e=>getComputedStyle(e).fontFamily),/Fraunces/);
  assert.equal(await find('#v804-progress-bar').getAttribute('max'),'16');
  for(const mode of [1,0]){
    const button=find('#modes button').nth(mode);
    await button.click();
    assert.equal(await button.getAttribute('aria-pressed'),'true');
  }
  const progress=()=>page.evaluate(()=>[document.querySelector('#v804-count').textContent,localStorage.getItem('refineryRunProgress')]);
  const before=await progress();
  await page.getByText('Just the Facts',{exact:false}).first().click();
  await find('#fun-fact-overlay.active').waitFor();
  const entries=await page.evaluate(()=>Game.__debug.getFactBrowserEntries());
  assert.ok(entries.length>=47);
  const summaries=new Set(),details=new Set();
  for(const [i,entry] of entries.entries()){
    assert.equal(await find('#fun-fact-counter').textContent(),(i+1)+' / '+entries.length);
    const brief=await find('#fun-fact-text').innerText();
    assert.ok(brief.trim()&&!summaries.has(brief),entry.key+' summary '+brief);
    summaries.add(brief);
    await click('#expand');
    const detail=await find('#fun-fact-text .more42').innerText();
    assert.ok(detail.length>20&&!details.has(detail),entry.key+' detail '+detail);
    details.add(detail);
    if(entry.key==='ulsd_lub')assert.match(detail,/wear scar/i);
    if(entry.key==='finale_supply_chain')assert.ok(/pipeline/i.test(detail)&&/truck/i.test(detail));
    if(i<entries.length-1)await click('#fun-fact-next-btn');
  }
  assert.ok(await find('#fun-fact-next-btn').isDisabled());
  await click('#fun-fact-prev-btn');
  assert.match(await find('#fun-fact-counter').innerText(),new RegExp('^'+(entries.length-1)+' /'));
  await click('#fun-fact-close-btn');
  assert.deepEqual(await progress(),before);
  console.log(width,'home, turnaround, game opening and facts',summaries.size,details.size);
  await click('#phase-0 .btn-splash');
  await find('#phase-1.active').waitFor();
  // The in-game clock stops during each mission briefing. Press Ready just as a player would.
  await page.evaluate(()=>{window.smokeResult=null;Game.__debug.runSmokeSuite().then(rows=>window.smokeResult=rows.map(r=>[r.name,r.pass]));});
  for(let i=0;i<120;i++){
    if(await page.evaluate(()=>window.smokeResult!==null))break;
    if(await find('#panel[open] #ready:enabled').isVisible())await click('#ready');
    await page.waitForTimeout(100);
  }
  const results=await page.evaluate(()=>window.smokeResult);
  console.log(width,results);
  assert.ok(results&&results.length>=4&&results.every(r=>r[1]),'smoke checks');
  for(const product of ['gasoline','jetfuel','diesel','sru']){
    // Use the same stage entry point as full-flow-check. The map is locked before the first delivery.
    await page.evaluate(key=>key==="sru"?Game.showPhase("sru",{skipSave:true}):Game.mapJump("4",key),product);
    await find('#ready').waitFor();
    if(product==='jetfuel')await click('#tryReject');
    if(product==='sru'){
      await click('#trialLow');
      for(let i=0;i<4;i++)await click('#trialPlus');
      await click('#moreDrain');
    }
    await click('#ready');
    if(product==='gasoline'){
      const tanks=find('#hg button[aria-label*="cost"]');
      assert.ok(await tanks.count()>=5);
      await tanks.first().click();
      assert.match(await find('.hg-message').innerText(),/1\/10.*cost/i);
      await click('#hgUndo');
      assert.match(await find('.hg-message').innerText(),/0\/10/);
    }
    if(product==='jetfuel')await find('#jet63').waitFor();
    if(product==='diesel')await find('.icon66').first().waitFor();
    if(product==='sru')await find('#sru-stage').waitFor();
    console.log(width,product,'entered');
    await page.waitForTimeout(900);
  }

  await page.close();
}
run(async(newPage,origin)=>{
  for(const [w,h] of [[390,844],[1366,768]])await check(newPage,origin,w,h);
}).catch(e=>{console.error(e);process.exitCode=1;});
