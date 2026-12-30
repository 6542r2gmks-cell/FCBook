(()=>{
  'use strict';
  const root=document.getElementById('blend');
  const get=id=>root.querySelector('#'+id);
  const currency=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
  const dollars=n=>currency.format(n/100);
  const gallons=n=>Number(n.toFixed(2)).toString();
  const inputs=['fillGal','regularPrice','premiumPrice'].map(get);
  const share=get('premiumShare');
  function display(){
    const invalid=inputs.find(x=>!x.validity.valid);
    get('mixNumbers').hidden=!!invalid;
    get('mixError').hidden=!invalid;
    if(invalid){
      get('mixError').textContent=invalid===inputs[0]?'Enter 1 to 100 whole gallons.':'Enter each price from $0.01 to $20.00 per gallon, to the nearest cent.';
      return;
    }
    const [vol,low,high]=inputs.map(x=>x.valueAsNumber);
    const reg=Math.round(low*100),prem=Math.round(high*100);
    const grade=Number(get('premiumGrade').value);
    const part=share.valueAsNumber/100;
    root.querySelectorAll('[data-percent]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.percent===share.value)));
    const regular=vol*(1-part),premium=vol*part;
    const estimate=87+(grade-87)*part;
    const total=Math.round((regular*reg+premium*prem)+1e-7);
    const diff=total-reg*vol;
    get('mixBand').style.setProperty('--regular',100-share.valueAsNumber+'%');
    get('gradeLabel').textContent=grade+' premium';
    get('regularGal').textContent=gallons(regular)+' gal';
    get('premiumGal').textContent=gallons(premium)+' gal';
    get('mixRating').textContent=estimate.toFixed(2).replace(/0$/,'');
    get('mixCost').textContent=dollars(total);
    get('mixDelta').textContent=diff===0?'Same cost as a fill of regular.':dollars(Math.abs(diff))+(diff>0?' more':' less')+' than all regular ('+dollars(vol*reg)+').';
    get('mixPercent').textContent=share.value+'% premium';
    share.setAttribute('aria-valuetext',share.value+' percent premium');
    const need=get('manualGrade').value;
    get('mixAdvice').textContent=need==='regular'?'If your manual calls for 87, regular usually gives you all the knock resistance you need.':
      need==='recommended'?'Check the minimum rating too. Premium may help under heavy load, like pulling a trailer uphill.':
      'If premium is required, buy a grade labeled at or above the minimum in your manual. A calculated average cannot guarantee that rating.';
  }
  root.querySelectorAll('input,select').forEach(x=>x.addEventListener('input',display));
  root.querySelectorAll('[data-percent]').forEach(b=>b.onclick=()=>{share.value=b.dataset.percent;display()});
  get('mixReset').onclick=()=>{root.querySelectorAll('input').forEach(x=>x.value=x.defaultValue);root.querySelectorAll('select').forEach(x=>x.selectedIndex=0);display()};
  get('mixControls').hidden=false;
  display();
})();
