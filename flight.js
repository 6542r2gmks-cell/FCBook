(()=>{
const q=id=>document.getElementById(id),money=(n,d=2)=>n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:d,maximumFractionDigits:d}),num=n=>n.toLocaleString('en-US');
const nm=[125,250,500,750,1000,1500,2000,2500];
const fleet={319:[132,1596,3259,4323,5830,7271,10026,12668,15233],320:[180,1672,3430,4585,6212,7772,10766,13648,16452],321:[216,1909,3925,5270,7157,8970,12456,15818,19094]};
const rad=Math.PI/180,ports={dfw:[32.897,-97.038],den:[39.856,-104.674],lax:[33.943,-118.408],jfk:[40.641,-73.778]};
const pax=q('occupancy'),price=q('price');
let quote={date:'2026-12-29',price:2.596},custom=false;
let stop=false;
const stops={lax:['Phoenix','PHX',33.434,-112.012],jfk:['Atlanta','ATL',33.64,-84.428],den:['Dallas','DFW',32.897,-97.038],dfw:['San Antonio','SAT',29.534,-98.47]};
function gap([a,b],[c,d]){
 return Math.round(3958.76*Math.acos(Math.sin(a*rad)*Math.sin(c*rad)+Math.cos(a*rad)*Math.cos(c*rad)*Math.cos((d-b)*rad)));
}
function update(){
 const [cap,...kg]=fleet[q('plane').value],key=q('route').value,via=stops[key],hub=[29.984,-95.342];
 const burn=m=>{const d=m/1.15077945,j=nm.findIndex(n=>n>=d);return kg[j-1]+(kg[j]-kg[j-1])*(d-nm[j-1])/(nm[j]-nm[j-1])};
 const gal=mass=>Math.round(mass/0.8/3.785411784);
 const nonstop=via?gap(hub,ports[key]):+q('miles').value;
 const legs=via?[gap(hub,via.slice(2)),gap(via.slice(2),ports[key])]:[nonstop];
 const connecting=!!via&&stop;
 const mi=connecting?legs[0]+legs[1]:nonstop;
 const directMass=burn(nonstop),through=legs.reduce((sum,x)=>sum+burn(x),0);
 const mass=connecting?through:directMass,gallons=gal(mass);
 q('paths').hidden=!via;
 q('itineraryCost').hidden=!via;
 if(+pax.max!==cap){const factor=pax.value/pax.max;pax.max=cap;pax.value=Math.max(1,Math.round(factor*cap))}
 const people=+pax.value,rate=price.valueAsNumber,ok=Number.isFinite(rate)&&rate>=.001&&rate<=25,cents=Math.round(gallons*rate*100),cost=cents/100;
 q('manual').hidden=q('route').value!=='user';
 q('trip').textContent=num(mi)+' miles  ·  '+num(gallons)+' US gallons burned';
 q('pax').textContent=people+' of '+cap+' seats';
 pax.setAttribute('aria-valuetext',q('pax').textContent);
 q('fuel').textContent=ok?num(gallons)+' gal × '+money(rate,3):num(gallons)+' gallons';
 q('each').textContent=(gallons/people).toFixed(1)+' gal per person';
 q('err').hidden=ok;price.setAttribute('aria-invalid',!ok);
 q('total').textContent=ok?money(cost):'—';q('share').textContent=ok?money(cost/people):'—';
 for(const id of ['share','total'])q(id).classList.toggle('long',q(id).textContent.length>9);
 const date=new Date(quote.date+'T12:00:00Z');
 q('benchmark').textContent=(custom?'Custom price · ':'')+(Date.now()-date>14*86400000?'Saved ':'')+'Gulf Coast spot · '+money(quote.price,3)+' on '+date.toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
 q('restore').hidden=!custom;
 q('formula').textContent=ok?num(gallons)+' gallons × '+money(rate,3)+' per gallon = '+money(cost)+' for the flight.':'Enter a price to calculate the bill.';
 q('divide').textContent=ok?money(cost)+' ÷ '+people+(people===1?' passenger':' passengers')+' ≈ '+money(cost/people)+' each.':'';
 q('volume').textContent=num(Math.round(mass))+' kg ÷ 0.8 kg/L ÷ 3.7854 L/gal ≈ '+num(gallons)+' gallons.';
 q('bump').textContent='+'+money(gallons*.10);
 q('impact').textContent='An extra 10¢ per gallon adds '+money(gallons*.10/people)+' per passenger on this flight.';
 q('compare').textContent=ok?(people===cap?'Every seat is taken. At half capacity each person would owe '+money(cost/(cap/2))+', twice as much.':(cap-people)+' empty '+(cap-people===1?'seat':'seats')+'. Fill the plane and each person’s share drops to '+money(cost/cap)+'.'):'';
 document.querySelectorAll('[data-load]').forEach(b=>b.setAttribute('aria-pressed',Math.round(cap*b.dataset.load)===people));
 if(via){
  q('direct').setAttribute('aria-pressed',!stop);q('change').setAttribute('aria-pressed',stop);
  q('change').textContent='Via '+via[0];
  const split=25+310*legs[0]/(legs[0]+legs[1]);
  const port=(x,name)=>'<circle cx="'+x+'" cy="84" r="5" fill="#e7782d" stroke="#143955" stroke-width="1.6"/><text x="'+x+'" y="106" fill="#123653" text-anchor="middle" font-weight="bold" font-size="14">'+name+'</text>';
  const arc=(x,y)=>{const r=(y-x)*.34;return '<path d="M'+x+' 84 Q'+(x+r*.55)+' 35 '+(x+r)+' 35H'+(y-r)+' Q'+(y-r*.55)+' 35 '+y+' 84" stroke="#04796b" stroke-width="3.5" fill="none"/><use href="#craft3" transform="translate('+((x+y)/2)+' 35) scale(.83)"/>'};
  q('trace3').innerHTML=(stop?arc(25,split)+arc(split,335)+port(split,via[1]):arc(25,335))+port(25,'IAH')+port(335,key.toUpperCase());
  q('profile').setAttribute('aria-label','Houston '+(stop?'via '+via[0]:'nonstop')+' to '+key.toUpperCase());
  q('stopNote').textContent=stop?num(legs[0])+' miles to '+via[0]+' + '+num(legs[1])+' miles to '+key.toUpperCase():'Houston to '+key.toUpperCase()+' · One takeoff and landing';
  const extra=gal(through)-gal(directMass),detour=legs[0]+legs[1]-nonstop;
  q('difference').textContent=(ok?money(extra*rate/people)+' more per person':num(extra)+' more gallons')+' via '+via[0];
  q('whyStop').textContent=(detour<2?via[0]+' is almost directly on the route. The miles barely change, but the plane has to take off and climb twice. ':'The stop adds '+num(detour)+' miles and another takeoff and climb. ')+'For the same airplane with '+num(people)+(people===1?' passenger':' passengers')+' on both legs, that adds about '+num(extra)+' gallons'+(ok?' to the trip, or '+money(extra*rate)+' in fuel.':'.');
  q('legs').textContent='Nonstop · '+num(gal(directMass))+' gal. Via '+via[0]+' · '+num(gal(through))+' gal across both legs.';
 }
 q('crudeNote').textContent='At 4.41 gallons of jet fuel per barrel of crude, it takes about '+num(Math.ceil(gallons/4.41))+' barrels to make the '+num(gallons)+' gallons for this trip. The refinery also makes gasoline, diesel and other products from those same barrels.';
 let svg='';const rows=cap/6,step=458/rows;
 for(let i=0;i<cap;i++){
 const col=i%6,x=88+Math.floor(i/6)*step,y=87+col*10.5+(col>=3?8:0);
 const occupied=(i*73)%cap<people;
 svg+='<rect x="'+x+'" y="'+y+'" width="'+Math.min(15,step-2)+'" height="8.7" rx="2.4" fill="'+(occupied?'#027969':'#f5f8fa')+'" stroke="'+(occupied?'#075d56':'#91aabb')+'"/>';
 }
 q('seats').innerHTML=svg;q('manifest').textContent=people+' filled seats in teal and '+(cap-people)+' empty seats.';
}
document.querySelectorAll('[data-load]').forEach(b=>b.onclick=()=>{pax.value=Math.round(pax.max*b.dataset.load);update()});
for(const id of ['route','plane','occupancy','miles'])q(id).oninput=update;
q('direct').onclick=()=>{stop=false;update()};q('change').onclick=()=>{stop=true;update()};
price.oninput=()=>{custom=true;update()};
q('restore').onclick=()=>{custom=false;price.value=quote.price.toFixed(3);update()};
update();
function refresh(url){return fetch(url,{cache:'no-cache',referrerPolicy:'no-referrer',credentials:'omit'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(v=>{
 if(!/^\d{4}-\d\d-\d\d$/.test(v.date)||!Number.isFinite(Date.parse(v.date))||v.date<quote.date||Date.parse(v.date)>Date.now()||!Number.isFinite(v.price)||v.price<.001||v.price>25)return;
 if(url==='jet-price.json'&&v.date===quote.date)return;quote=v;if(!custom)price.value=v.price.toFixed(3);update();
}).catch(()=>{});}
refresh('jet-price.json');
})();
