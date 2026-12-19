(()=>{
const $=id=>document.getElementById(id),repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const tanks=(n,x,y,w,h)=>repeat(n,i=>`<g transform="translate(${x+i*w} ${y})"><rect width="${w-4}" height="${h}" rx="4" fill="#0c2334" stroke="#658397" stroke-width="2"/><rect class="cargo68" x="3" width="${w-10}" rx="2" fill="url(#oil68)" data-h="${h-6}"/></g>`);
const windows=(n,x,y)=>repeat(n,i=>`<rect x="${x+12*i}" y="${y}" width="8" height="6" rx="1" fill="#16334a"/>`);
const rail=(x,y,w)=>`<path d="M${x} ${y}h${w}" stroke="#24475d" stroke-width="2"/>`+repeat(Math.floor(w/14)+1,i=>`<path d="M${x+14*i} ${y}v10" stroke="#24475d" stroke-width="2"/>`);
$('sky68').innerHTML=`<circle cx="515" cy="56" r="30" fill="#fff4c3"/><path fill="white" opacity=".7" d="M15 53q7-16 20-10q18-29 42-5q20-4 28 15Z"/>
<g fill="#538098" opacity=".67">${repeat(20,i=>`<rect x="${i*34}" y="${145-i*17%38}" width="19" height="81"/>`)}
${[219,260,305,425,567].map((x,i)=>`<g transform="translate(${x} ${[104,49,81,106,90][i]})"><rect width="19" height="140" rx="9"/><path d="M-12 128V14H6" fill="none" stroke="#538098" stroke-width="4"/>${repeat(5,j=>`<rect x="-5" y="${10+j*21}" width="30" height="4"/>`)}</g>`).join('')}
${repeat(4,i=>`<path d="M${i*105+12} 183v-38l41-10 41 10v38Z" fill="#d5e6e9" stroke="#7495a2" stroke-width="2"/>`)}
<path d="M0 160H640M0 177H640" stroke="#43697d" stroke-width="7"/></g>
<path fill="#31576a" d="M0 184H640V202H0Z"/>`;
$('water68').innerHTML=repeat(52,i=>`<path d="M${i*109%640} ${208+i*37%137}h${i*7%33+5}" stroke="#b1e6ed" stroke-width="2" opacity=".25"/>`);
$('ship68').innerHTML=`
<path d="M22 -156H463L488 -174H557L531 -103L525 -22Q524 0 493 0H98Q69 0 61 -33L52 -85L22 -104Z" fill="#b84d39" stroke="#112c42" stroke-width="4"/>
<path d="M23 -155H464L489 -173H556L536 -123H28Z" fill="#17374f"/>
<path d="M50 -35H67M50 -50V-19M41 -46L58 -23M41 -23L58 -46" stroke="#f7bb58" stroke-width="5" stroke-linecap="round"/>
<path d="M43 -157V-189H60V-227H122V-157Z" fill="#fff8df" stroke="#16364a" stroke-width="3"/>
<path d="M48 -231H133L127 -212H54Z" fill="#faf4dd" stroke="#143045" stroke-width="3"/>
${windows(6,55,-226)}${windows(4,67,-201)}${windows(4,67,-182)}
<path d="M84 -231V-255M72 -245H96M506 -174V-216M496 -207H516" stroke="#213f50" stroke-width="3"/>
<path d="M33 -188V-211H48V-188Z" fill="#d76640" stroke="#142e41" stroke-width="3"/>
<path d="M131 -156V-169H453V-156M152 -157V-177H410V-157" fill="none" stroke="#b55b26" stroke-width="4"/>
${rail(125,-166,336)}
${repeat(6,i=>`<rect x="${158+i*49}" y="-161" width="21" height="5" fill="#172f43"/>`)}
${tanks(6,103,-143,66,121)}
<rect x="103" y="-17" width="392" height="10" rx="4" fill="#132c42"/><rect id="ballast68" x="103" y="-17" width="392" height="10" rx="4" fill="#70e5ef"/>
<path d="M514 -149V-24" stroke="#fff5db" stroke-width="2"/>${repeat(13,i=>`<path d="M514 ${-30-i*9}h${i%3?5:9}" stroke="#fff" stroke-width="2"/>`)}`;
$('barge68').innerHTML=`<path d="M168 -46H530L554 -40L535 -14Q529 0 508 0H178Z" fill="#af4f36" stroke="#16344a" stroke-width="4"/>
<path d="M168 -46H530L554 -40L544 -27H171Z" fill="#16344a"/>${tanks(5,188,-40,65,34)}
<path d="M189 -46V-57H494V-46M300 -56V-69H317V-56" fill="none" stroke="#9b4620" stroke-width="5"/>
${rail(176,-56,350)}`;
$('tow68').innerHTML=`<path d="M26 185H164V222H64Q36 217 26 185Z" fill="#b54d38" stroke="#122e41" stroke-width="3"/><path d="M26 184H164V205H34Z" fill="#18384d"/>
<path d="M46 182V151H80V115H126V182Z" fill="#fff5dc" stroke="#17364a" stroke-width="3"/>
<rect x="68" y="105" width="70" height="22" fill="#fff5dc" stroke="#17364a" stroke-width="3"/>${windows(5,75,112)}${windows(5,55,160)}
<path d="M103 104V85M94 92H112M152 183V157" stroke="#193b52" stroke-width="4"/><path d="M54 151V131" stroke="#bd572b" stroke-width="12"/>
<path id="push68" stroke="#182e3c" stroke-width="7"/><text x="94" y="256" fill="white" text-anchor="middle" font-size="22" font-weight="700">Towboat</text>`;
let barge=false;
function update(){
 const load=+$('load68').value/100,draft=barge?2+8*load:20+22*load,keel=202+3*draft;
 const fmt=n=>Number(n.toFixed(1)).toString();
 const group=$(barge?'barge68':'ship68');
 for(const k of ['tow68','barge68','ship68'])$(k).style.display=(k==='ship68')!==barge?'':'none';
 group.setAttribute('transform','translate(0 '+keel+')');
 $('push68').setAttribute('d','M162 204V'+(keel-50)+'L173 '+(keel-39));
 group.querySelectorAll('.cargo68').forEach(el=>{const h=+el.dataset.h;el.setAttribute('height',load*h);el.setAttribute('y',3+(1-load)*h)});
 $('ballast68').setAttribute('width',392*(1-load));
 $('depth68').setAttribute('d','M547 202H608M578 202V'+keel+'M533 '+keel+'H608');
 $('gap68').setAttribute('d','M578 '+keel+'V352M546 352H608');
 const tide=$('high69').checked?4:0,airDraft=barge?39:85-draft,air=72-tide-airDraft,below=50+tide-draft;
 $('tide69').setAttribute('transform','translate(0 '+(-3*tide)+')');
 $('waterline68').setAttribute('d','M0 202H640');
 $('gap68').setAttribute('d','M578 '+keel+'V'+(352+tide*3)+'M546 '+(352+tide*3)+'H608');
 const mastX=barge?103:84,top=202-3*(airDraft+tide);
 $('head69').setAttribute('d','M'+mastX+' -14H'+(mastX+49)+'M'+(mastX+39)+' -14V'+top+'M'+mastX+' '+top+'H'+(mastX+49));
 $('air69').textContent=fmt(air)+' ft';
 $('draft68').textContent=fmt(draft)+' ft';
 $('clear68').textContent=fmt(below)+' ft';
 $('arrive69').setAttribute('aria-pressed',load===(bringing?1:0));
 $('sail69').setAttribute('aria-pressed',load===(bringing?0:1));
 $('vol68').textContent=((barge?30000:600000)*load).toLocaleString('en-US')+' barrels';
 $('load68').setAttribute('aria-valuetext',Math.round(100*load)+' percent loaded, '+$('vol68').textContent);
 $('type68').innerHTML=barge?'<b>Two vessels, two jobs.</b> The towboat pushes. The barge carries the cargo. Its load changes the barge’s draft, while the towboat’s mast stays at the same height above water.':'<b>One self-powered ship.</b> Its own engines turn the propeller. The blue strip represents water carried in separate ballast tanks as the cargo comes off.';
 const leg=load===0||load===1?(load===(bringing?1:0)?'Arriving':'Leaving')+(load?' loaded. ':' in ballast. '):'';
 $('explain68').textContent=(barge?(load?'The barge rides lower as you add cargo. ':'An unloaded barge rides high. '):leg+(air<below?'The mast is closer to the bridge than the keel is to the bottom. ':'The bottom is closer to the keel than the bridge is to the mast. '))+(tide?'Higher water adds 4 ft below and takes 4 ft from above.':'');
}
let bringing=true;
function trip(inbound){
 bringing=inbound;
 $('import69').setAttribute('aria-pressed',inbound);
 $('export69').setAttribute('aria-pressed',!inbound);
 $('arrive69').textContent=inbound?'Arrive full':'Arrive empty';
 $('sail69').textContent=inbound?'Leave empty':'Leave full';
 $('arrive69').click();
}
$('import69').onclick=()=>trip(true);$('export69').onclick=()=>trip(false);
$('arrive69').onclick=()=>{$('load68').value=bringing?100:0;update()};
$('sail69').onclick=()=>{$('load68').value=bringing?0:100;update()};
$('high69').onchange=update;
const boats=document.querySelectorAll('[data-boat]');
boats.forEach(b=>b.onclick=()=>{barge=b.dataset.boat==='barge';boats.forEach(x=>x.setAttribute('aria-pressed',x===b));update()});
$('load68').oninput=update;
function bill(){
 const wait=+$('wait68').value,hours=18+wait,extra=Math.max(0,hours-24);
 const time=h=>['Mon','Tue','Wed'][Math.floor((h+6)/24)]+' '+(((h+6)%12)||12)+((h+6)%24<12?' am':' pm');
 $('start69').textContent=time(wait);$('end69').textContent=time(hours);
 $('elapsed69').textContent=wait+' h waiting + 18 h unloading = '+hours+' h at port.';
 $('waitout68').textContent=wait+' h';
 document.querySelectorAll('.wait69').forEach(x=>x.style.width=wait/60*100+'%');
 document.querySelectorAll('.mark69').forEach((x,i)=>x.style.left=((i?wait:0)+24)/60*100+'%');
 $('late69').style.width=extra/60*100+'%';
 $('count69').textContent=hours+' h counted';
 $('cash69').textContent='$'+(extra*1500).toLocaleString('en-US');
 $('detail69').textContent=extra?'From Tue 6 am to '+time(hours)+', '+extra+' h × $1,500 per hour.':hours===24?'Exactly 24 hours. No extra charge.':(24-hours)+' hours of the allowance remain.';
}
$('wait68').oninput=bill;update();bill();
})();
(()=>{
 const draw=document.getElementById('draw68');
 function update(){
  const t=Number(draw.value),free=400000+t*20000;
  document.getElementById('elapsed68').textContent=t+' h';
  document.getElementById('vacant68').style.height=(free/600000*100)+'%';
  document.getElementById('vacant68').textContent=free.toLocaleString('en-US');
  document.getElementById('room68').textContent=t===10?'The entire cargo now fits. The dock can take this shipment if the berth and channel are ready.':(600000-free).toLocaleString('en-US')+' barrels short. Move the slider to see the refinery make room.';
 }
 draw.oninput=update;update();
})();
