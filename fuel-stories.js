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
    let premium=0;
    function update(){
      byId('regRoute').style.opacity=premium?0.12:1;
      byId('premRoute').style.opacity=premium?1:0.12;
      byId('regLoad').setAttribute('fill',premium?'#d8e4ea':'#88d9cb');
      byId('premLoad').setAttribute('fill',premium?'#ffc76a':'#d8e4ea');
    }
    options('truckGrade',i=>{premium=i;update()});
    update();truck.hidden=false;
  }
})();
