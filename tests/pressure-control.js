const {run}=require('./local-browser'),assert=require('node:assert/strict');
run(async(newPage,origin)=>{
 for(const width of [320,390,1280]){
  const p=await newPage({viewport:{width,height:850},hasTouch:true,reducedMotion:width===320?'reduce':'no-preference'});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await p.goto(origin+'refinery-flares.html');await fit();
  for(let i=0;i<=6;i++){
   if(i)await p.tap('#stepGas');
   assert.equal(await p.isVisible('#pop'),i>=4);
   assert.equal(await p.textContent('#valveState'),i>=5?'Valve open':'Valve shut');
   assert.equal(await p.inputValue('#flare570'),i>=5?'2':i?'1':'0');
  }
  await p.tap('#resetGas');assert.equal(await p.inputValue('#flare570'),'0');
  await p.tap('#relief [data-settings="3"]');assert.match(await p.innerText('#relief .note57'),/30 flared/);
  await p.goto(origin+'process-control.html');await fit();
  for(let i=0;i<4;i++)await p.tap('#loop .next60');
  assert.match(await p.innerText('#loop .note57'),/12 s/);
  await p.tap('#loop [data-shower-unit="C"]');assert.match(await p.innerText('#loop .note57'),/°C/);
  await p.tap('.deep60 summary');await fit();
  await p.tap('#towerNext');assert.notEqual(await p.inputValue('#towerTime'),'0');
  await p.tap('#experiment [data-axis="0"]');await fit();
  await p.close();
 }
});
