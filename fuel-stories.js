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
})();
