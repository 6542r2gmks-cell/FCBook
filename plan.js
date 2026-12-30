(()=>{
'use strict';
const el=id=>document.getElementById(id);
const money=cents=>(cents/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
const tiers=[[500,899],[100,999],[25,1099]];
const rate=n=>tiers.find(([min])=>n>=min)?.[1];
const qty=el('qty'),count=el('planCount'),budget=el('budget'),slider=el('bookRange'),form=el('quote');
let mode='count',engaged=false,order=0,price=0,extra=0;
function track(){if(!engaged){engaged=true;window.measure?.('plan_used')}}
function update(){
 const cents=Math.round(budget.valueAsNumber*100);
 const tier=tiers.find(([min,cost])=>min*cost<=cents);
 order=mode==='budget'?(budget.validity.valid&&tier?Math.min(999999,Math.floor(cents/tier[1])):0):(count.validity.valid?count.valueAsNumber:0);
 price=rate(order)||0;
 const total=price*order,rooms=Math.floor(order/25),left=order%25;
 el('total').textContent=price?money(total):order?'Custom quote':'Choose a plan';
 el('equation').textContent=price?order.toLocaleString('en-US')+' books × '+money(price)+' each':order?'Request pricing for fewer than 25 books.':mode==='budget'?'Enter at least $274.75 for a 25-book set.':'Enter 1 to 999,999 whole books.';
 el('reach').textContent=price?rooms+' full '+(rooms===1?'class':'classes')+' of 25'+(left?' + '+left+' extra books':'')+(mode==='budget'?' · '+money(cents-total)+' left before shipping':''):'';
 const better=tiers.filter(([n,c])=>n>order&&n*c<total).at(-1);
 extra=better?.[0]||0;el('upgrade').hidden=!extra;
 if(extra)el('upgrade').textContent='Get '+(extra-order)+' more for less. Choose '+extra+' books and save '+money(total-extra*rate(extra))+'.';
 qty.value=order||'';slider.value=Math.min(order,5000);slider.setAttribute('aria-valuetext',slider.value+' books');
 el('printPlan').disabled=!price;el('request').hidden=true;
}
function select(next){
 mode=next;
 for(const key of ['budget','count']){el(key+'Panel').hidden=key!==mode;el(key+'Mode').setAttribute('aria-pressed',String(key===mode))}
 update();
}
for(const key of ['budget','count'])el(key+'Mode').onclick=()=>{track();select(key)};
for(const input of [budget,count,slider,qty])input.addEventListener('input',()=>{
 track();if(input===slider||input===qty){count.value=input.value;select('count')}else update()
});
document.querySelectorAll('[data-plan]').forEach(btn=>btn.onclick=()=>{track();(btn.dataset.kind==='budget'?budget:count).value=btn.dataset.plan;select(btn.dataset.kind)});
el('upgrade').onclick=()=>{count.value=extra;select('count');track()};
function proposal(){
 const box=el('proposal');box.replaceChildren();
 const line=(tag,value)=>{let a=document.createElement(tag);a.textContent=value;box.append(a)};
 line('p','FUELING CURIOSITY PRESS     /     '+new Date().toLocaleDateString('en-US'));
 line('h1','Fueling Curiosity: The ABCs of Refining');
 line('p',[el('org').value.trim(),el('use').value,el('city').value.trim(),el('due').value?'Requested by '+el('due').value:''].filter(Boolean).join(' · '));
 line('strong',price?el('equation').textContent+' = '+money(price*order):'Custom pricing requested');
 line('p',el('reach').textContent);
 line('h2','How the books can be used');
 if(el('use').value==='Community donation')line('p','Partner with a local school to distribute one book per student. Coordinate with teachers to choose the grade levels and a delivery date. A volunteer can lead the activity at a family STEM night.');
 line('p','Give each student a copy to take home. Ask why refineries have tall towers, then try the free distillation activity together. The educator guide includes printable activities and a classroom game.');
 line('p','Educator resources — fuelingcuriosity.com/educators.html');
 line('h2','Ordering');
 line('p','Planning estimate only. Shipping and any applicable taxes are additional. Confirm the final price, availability and delivery date with Taylor Bloomquist before ordering.');
 line('p','hello@fuelingcuriosity.com  •  fuelingcuriosity.com/schools.html');
}
window.addEventListener('beforeprint',proposal);
el('printPlan').onclick=()=>{window.measure?.('plan_print');proposal();window.print()};
if(el('planner').dataset.start==='budget')el('use').value='Community donation';
select(el('planner').dataset.start);
})();
