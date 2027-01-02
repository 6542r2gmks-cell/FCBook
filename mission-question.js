(()=>{
  // A modal makes everything outside it inert, including the website navigation.
  const ribbon=document.getElementById('siteLinks');
  const panel=document.getElementById('panel');
  const footer=document.querySelector('.footer');
  if(ribbon&&panel&&footer){
    const placeRibbon=()=>{
      if(panel.open)panel.append(ribbon);
      else footer.before(ribbon);
    };
    new MutationObserver(placeRibbon).observe(panel,{attributes:true,attributeFilter:['open']});
    placeRibbon();
  }
  const link=document.getElementById('missionQuestion');
  const mission=new URLSearchParams(location.search).get('mission');
  const lessons=new Map([
    ['distillation',['distillation.html','How does a tower separate oil?']],
    ['control',['process-control.html#plant60','Watch three control loops interact']],
    ['gasoline',['octane.html#blend','Mix regular and premium gas']],
    ['jetfuel',['jet-fuel.html','Can jet fuel freeze in flight?']],
    ['logistics',['how-fuel-travels.html','Where do gas stations get their gas?']],
    ['ulsd',['fuel-blending.html','Why take sulfur out of diesel?']],
    ['pump-swap',['refinery-turnaround.html','What happens during a turnaround?']],
    ['pipe-xray',['pipelines.html','How do fuels share a pipeline?']],
    ['dock',['refinery-locations.html','Why build a refinery near water?']],
    ['water',['water-treatment.html','Why does oil float on water?']],
    ['fcc',['cracking.html','How does a cracker make more gasoline?']],
    ['coker',['crude-trade.html','Why import heavy crude?']]
  ]);
  if(link&&lessons.has(mission)){
    const [url,title]=lessons.get(mission);
    link.href=url;link.textContent=title;
  }
  // The map stays locked until delivery. Keep the lesson reachable from Help too.
  document.addEventListener('click',event=>{
    if(!event.target.closest('#introHelp'))return;
    const panel=document.getElementById('panelBody');
    if(!panel.querySelector('#readStart')||panel.querySelector('#helpQuestion'))return;
    const question=link.cloneNode(true);
    question.id='helpQuestion';
    const row=document.createElement('p');
    row.append(question);panel.append(row);
  });
})();
