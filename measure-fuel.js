// Keep the original lesson slider useful at small volumes and accept typed loads.
(()=>{
 const id=x=>document.getElementById(x), slider=id('vary'), amount=id('fuelVolume');
 const crude=slider.dataset.id==='barrel-of-oil', base=crude?10:20;
 const unit=crude?'barrels':'US gallons', fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:2});
 const limit=1000000;
 function paint(typed){
  const n=typed?amount.valueAsNumber:+slider.value;
  const valid=Number.isFinite(n)&&n>=0.01&&n<=limit&&! (typed&&amount.validity.stepMismatch);
  amount.setAttribute('aria-invalid',String(!valid));
  id('graphic').hidden=!valid;
  if(!valid){
   id('reading').textContent='';
   id('finding').textContent='Enter 0.01 to 1,000,000 '+unit+' with up to two decimal places.';
   return;
  }
  if(typed){
   slider.max=String(n<=base?base:Math.min(limit,10**Math.ceil(Math.log10(n))));
   slider.value=n;
  }else amount.value=n;
  const label=fmt(n)+' '+(crude&&n===1?'barrel':unit);
  id('reading').textContent=label;
  slider.setAttribute('aria-valuetext',label);
  const gallons=n*(crude?42:1);
  const liters=fmt(gallons*3.785411784);
  const kg=p=>fmt(p*0.45359237);
  function row(name,value,color){
   return '<div class="fuelRow" style="--stripe:'+color+'"><span>'+name+'</span><strong>'+value+'</strong></div>';
  }
  let html='',note='';
  if(crude){
   html=row('Crude in',fmt(gallons)+' US gal · '+liters+' L','#755b41')+
    '<div class="fuelBar" aria-hidden="true"><i style="width:94.06%;background:#755b41"></i></div><div class="fuelCap">Estimated products out</div>';
   const products=[['Gasoline',19.57,'#146499'],['Distillate',12.47,'#06776a'],['Jet fuel',4.41,'#cb581e'],['Other products',8.2,'#253857']];
   html+='<div class="fuelBar" aria-hidden="true">'+products.map(([,v,c])=>'<i style="width:'+v/44.65*100+'%;background:'+c+'"></i>').join('')+'</div>';
   for(const [name,v,c] of products)html+=row(name,fmt(v*n)+' US gal',c);
   note=fmt(44.65*n)+' US gallons of products in all, about '+fmt(n*2.65)+' more than the crude volume. The blue part is gasoline.';
  }else{
   const cap=+slider.max;
   html='<div class="fuelTanks">'+[['Gasoline',6.2,'#c05216'],['Water',8.34,'#15639a']].map(([name,d,c])=>
    '<div><b>'+name+'</b><div class="fuelGlass" aria-hidden="true"><i style="height:'+100*n/cap+'%;background:'+c+'"></i></div><strong>'+fmt(n*d)+' lb</strong><span>'+kg(n*d)+' kg</span></div>').join('')+'</div>';
   note=liters+' liters in each tank. The water weighs about '+fmt(n*2.14)+' lb more. Each tank holds '+fmt(cap)+' US gallons when full.';
  }
  id('graphic').innerHTML=html;
  id('finding').textContent=note;
 }
 slider.step='0.01';slider.min='0.01';
 slider.oninput=()=>paint(false);
 amount.oninput=()=>paint(true);
 document.querySelectorAll('[data-volume]').forEach(b=>b.onclick=()=>{amount.value=b.dataset.volume;paint(true)});
 id('fuelTools').hidden=false;
 paint(false);
})();
