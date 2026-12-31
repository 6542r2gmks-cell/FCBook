(()=>{
  const byId=id=>document.getElementById(id);
  function options(id,change){
    const buttons=[...byId(id).querySelectorAll('button')];
    buttons.forEach((b,i)=>b.addEventListener('click',()=>{
      buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
      change(i);
    }));
  }
  const truck=byId('truckTrip');
  if(truck){
    let premium=0,busy=0;
    function update(){
      const amount=premium?2000:6000;
      const sales=(premium?500:1500)*(1+busy);
      const hours=amount/sales*24;
      const grade=premium?'premium':'regular';
      byId('regRoute').style.opacity=premium?0.12:1;
      byId('premRoute').style.opacity=premium?1:0.12;
      byId('regLoad').setAttribute('fill',premium?'#d8e4ea':'#88d9cb');
      byId('premLoad').setAttribute('fill',premium?'#ffc76a':'#d8e4ea');
      byId('daysFuel').textContent=(hours/24)+' days of '+grade+' at this pace';
      byId('rateFuel').textContent=amount.toLocaleString('en-US')+' gallons ÷ '+sales.toLocaleString('en-US')+' gallons sold per day. '+(busy?'Twice as many gallons leave the tank each day. The next truck has to come sooner.':'What if a holiday weekend doubles sales?');
    }
    options('truckGrade',i=>{premium=i;update()});
    options('truckSales',i=>{busy=i;update()});
    update();truck.hidden=false;
  }
  const lab=byId('blendLens');
  if(lab){
    // Carbon skeletons. Each branch adds one terminal carbon.
    const models=[
      ['n-Heptane · C₇H₁₆','Count the seven carbons. Follow the zigzag from one end to the other. There’s only one path.',[[34,79],[76,52],[118,79],[160,52],[202,79],[244,52],[286,79]]],
      ['Isooctane · C₈H₁₈','Eight carbons, with three on side branches. Isooctane is one of the reference fuels used to measure how well gasoline resists knocking.',[[50,65],[105,65],[160,65],[215,65],[270,65],[105,21],[105,109],[215,21]]],
      ['Ethanol · C₂H₆O','Look for the orange O. Ethanol contains oxygen as well as carbon and hydrogen. A terminal can add it to the gasoline before the truck leaves.',[[102,78],[160,48],[218,78]]]
    ];
    function draw(index){
      const [label,detail,atoms]=models[index];
      const bonds=index===1?[[0,1],[1,2],[2,3],[3,4],[1,5],[1,6],[3,7]]:atoms.slice(1).map((_,i)=>[i,i+1]);
      byId('atomView').innerHTML=bonds.map(([i,j])=>'<line x1="'+atoms[i][0]+'" y1="'+atoms[i][1]+'" x2="'+atoms[j][0]+'" y2="'+atoms[j][1]+'" stroke="#637e90" stroke-width="6"/>').join('')+atoms.map(([x,y],i)=>{
        const oxygen=index===2&&i===2;
        return '<circle cx="'+x+'" cy="'+y+'" r="18" fill="'+(oxygen?'#bb4b09':'#123853')+'"/><text x="'+x+'" y="'+(y+6)+'" font-size="17" fill="white">'+(oxygen?'O':'C')+'</text>';
      }).join('');
      byId('atomTitle').textContent=label;
      byId('atomDetail').textContent=detail;
    }
    options('fuelSamples',draw);draw(0);lab.hidden=false;
  }
})();
