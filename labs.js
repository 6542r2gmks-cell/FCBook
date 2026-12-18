const blue='#1665a1',orange='#b34915',ink='#163650',teal='#08786e',pale='#d8e7ee';
const T=(x,y,t,c=ink,a='middle',s=13)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+a+'" font-size="'+s+'" font-weight="700">'+t+'</text>',
P=(d,c=ink,w=2)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round"/>',
C=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>',
B=(x,y,w,h,c=pale,r=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>',
repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),
pct=x=>(100*x).toFixed(1)+'%',
tank=(x,y,w,h,f,c=blue)=>B(x,y,w,h,pale,10)+B(x+4,y+4+(h-8)*(1-f),w-8,(h-8)*f,c,5),
tri=(x,y,c,dir=1)=>'<path fill="'+c+'" d="M'+x+' '+y+'l'+(-10*dir)+' -6v12Z"/>';
// Invert the equilibrium curve from the top down and close on reboiler liquid.
function tower(r,count=6){
 const L=Number((40*r).toFixed(8)),V=L+40;
 function trial(d){
  const b=(40-40*d)/60,x=[];let y=d;
  for(let i=1;i<=count+1;i++){
   if(y<0||y>1)return {err:y<0?-1:1};
   let z=y/(2.5-1.5*y);x.push(z);
   y=i<=count/2?(L*z+40*d)/V:((L+100)*z-60*b)/V;
  }
  return {err:x[count]-b,x,d,b,L,V}
 }
 let a=.4,h=1;
 for(let i=0;i<55;i++){let m=(a+h)/2;if(trial(m).err>0)h=m;else a=m}
 return trial((a+h)/2)
}
function figure(id,n,count=6){
 let s='',note='',val=n,h=212;
 switch(id){
 case 'barrel-of-oil':{
  val=n+(n===1?' barrel':' barrels');h=248;
  const segments=[['Gasoline',19.57,blue],['Distillate',12.47,teal],['Jet fuel',4.41,orange],['Other products',8.2,ink]];
  s=T(10,20,'Crude oil in',ink,'start')+T(350,20,42*n+' US gal',ink,'end')+B(10,31,42*7.5,24,'#71604d')+
   T(10,87,'Products out',ink,'start')+T(350,87,(44.65*n).toFixed(2)+' US gal',ink,'end')+P('M325 29V133','#916949',1);
  let left=10;
  segments.forEach(([name,q,c],i)=>{s+=B(left,98,7.5*q,25,c,0)+C(18,147+i*28,6,c)+T(33,152+i*28,name,c,'start',15)+T(347,152+i*28,(q*n).toFixed(2)+' gal',c,'end',15);left+=7.5*q});
  note='Volume gain · '+(n*2.65).toFixed(2)+' US gal (6.3%). The mark shows where the original volume ends. The average changes from year to year.';break}
 case 'refinery-towers':{
  let {x,d,b,L,V}=tower(n,count);let dy=(count-6)*22;h=340+dy;val=n.toFixed(1)+' ×';
  s=T(9,17,'Flow in kmol/h',ink,'start')+
   B(79,75,77,187+dy,pale,23)+P('M117 75V42H205',orange,2+V/32)+tri(209,42,orange)+T(161,31,'Vapor '+V,orange)+
   B(210,23,116,37,ink,16)+T(268,46,'Condenser','white')+P('M268 60V83',blue,2+V/32)+
   B(230,80,76,35,pale,15)+B(233,97,70,14,blue,7)+T(268,94,'Drum')+
   P('M268 111V140H348',blue,4)+tri(353,140,blue)+T(294,163,'Distillate 40',blue)+T(294,180,pct(d)+' light',blue)+
   P('M268 140H208V107H158',teal,2+L/28)+tri(155,107,teal,-1)+T(191,91,'Return '+L,teal)+
    '<g transform="translate(0 '+dy/2+')">'+P('M7 174H77',ink,4)+tri(81,174,ink)+T(40,148,'Feed 100')+T(40,165,'40% light')+'</g>'+
   repeat(count,i=>B(87,104+i*22,61,8,'white')+B(87,104+i*22,61*x[i],8,teal)+T(86,101+i*22,(i+1)+'   '+pct(x[i]),ink,'start',11))+
    '<g transform="translate(0 '+dy+')">'+P('M117 262V281H342',orange,5)+tri(350,281,orange)+B(65,268,103,29,ink,14)+T(116,287,'Reboiler','white')+
   P('M65 283H43V247H76',orange,3+V/35)+tri(80,247,orange)+T(43,234,'Vapor',orange)+
   T(263,271,'Bottoms 60',orange)+T(263,303,pct(b)+' light',orange)+'</g>'+
   T(180,329+dy,'Tray bars show mole % light',teal);
  note='Overall · 100 in = 40 + 60 out.\nOverhead · '+V+' condensed = '+L+' returned + 40 withdrawn.\nLight component · 40 in ≈ '+(40*d).toFixed(2)+' overhead + '+(60*b).toFixed(2)+' in bottoms (kmol/h).\nLight mole fraction · '+pct(d)+' distillate, '+pct(b)+' bottoms.';break}
 case 'distillation':{
  val=n+' °C';const a=[0,12,31,46,62,75,85,91,96],b=[0,4,13,23,35,49,63,75,86],i=n/50-1;
  s=T(13,17,'Cumulative recovery · volume %',ink,'start')+repeat(5,j=>T(34,173-34*j,25*j,ink,'end')+P('M40 '+(169-34*j)+'H339',pale,1))+
   repeat(5,j=>T(40+j*74,193,(50+j*100)+'°'))+P('M'+(40+i*37)+' 30V169',ink,1);
  for(let [arr,c] of [[a,blue],[b,orange]])s+=P('M'+arr.map((v,j)=>(40+j*37)+' '+(169-v*1.36)).join('L'),c,3)+C(40+i*37,169-arr[i]*1.36,6,c);
  note='Blue crude A · '+a[i]+'% recovered\nOrange crude B · '+b[i]+'% recovered\nThe same boiling cut gives different yields because the feeds contain different mixtures.';break}
 case 'control-room':{
  val=n+' m³/h';let v=50+5*(n-5);
  s=T(59,25,'In '+n,blue)+P('M59 32V51',blue,n+1)+tank(16,52,86,111,v/100)+T(59,155,v+' m³','white')+P('M59 163V180',orange,5)+T(59,200,'Out 5',orange)+
   T(242,24,'Inventory · m³')+repeat(3,i=>T(146,167-55*i,50*i,ink,'end')+P('M151 '+(163-55*i)+'H339',pale))+
   P('M151 108L339 '+(163-v*1.1),blue,4)+C(339,163-v*1.1,6,blue)+T(151,186,'0 h')+T(339,186,'5 h');
  note='Net rate '+(n-5)+' m³/h. After five hours the tank holds '+v+' m³. '+(n===5?'Liquid still moves through a tank with a flat trend.':'The slope measures the imbalance between the flows.');break}
 case 'process-control':{
  val=n+' m/s';let t=60/n;
  s=T(180,19,'60 m sample line')+B(30,34,300,17,pale)+repeat(6,i=>tri(50+i*49,42,teal))+T(29,76,'Inlet',blue,'start')+T(331,76,'Analyzer',orange,'end')+
  P('M30 162H330M30 106H330',pale)+P('M30 162H60V106H330',blue,4)+P('M30 168H'+(60+t*4)+'V112H330',orange,3)+T(60,191,'0 s')+T(300,191,'60 s')+T(181,143,'Delay '+Number(t.toFixed(1))+' s');
  note='A change in composition enters at time zero. The downstream sample changes '+Number(t.toFixed(1))+' seconds later. The two traces are offset vertically for visibility.';break}
 case 'crude-trade':{
  const trade=n-40;val=n+' bbl/day';h=248;
  s=T(14,18,'Daily production · 100 barrels',ink,'start')+
   B(15,32,330,29,orange)+B(15,32,n*3.3,29,blue)+
   T(15,80,n+' light',blue,'start')+T(345,80,(100-n)+' heavy',orange,'end')+
   B(15,97,157,54,'#dfecfa',10)+B(188,97,157,54,'#fbe8db',10)+
   T(93,118,'Export light ↑',blue)+T(267,118,'Import heavy ↓',orange)+
   T(93,141,trade+' bbl',blue)+T(267,141,trade+' bbl',orange)+
   T(15,178,'Refinery intake · 100 barrels',ink,'start')+
   B(15,191,330,29,orange)+B(15,191,132,29,blue)+T(15,240,'40 light',blue,'start')+T(345,240,'60 heavy',orange,'end');
  note=trade?'The refinery keeps 40 light barrels and uses '+(100-n)+' local heavy barrels plus '+trade+' imported heavy barrels. The region exports '+trade+' light barrels.':'Both grades match the refinery’s target. No trade is needed in this example.';break}
 case 'pipelines':{
  val=n+' h';const x=25+310*n/12,w=18*Math.sqrt(n/12),left=Math.min(335,x-w),right=Math.min(335,x+w);
  const receiving=x+w<335?'Diesel':x-w>335?'Gasoline':'Transmix';
  s=T(24,25,'Refinery',ink,'start')+T(336,25,'Terminal',ink,'end')+B(25,49,310,39,orange)+B(25,49,left-25,39,blue)+B(left,49,right-left,39,teal)+
   P('M335 39V100',ink,2)+T(25,115,'Gasoline',blue,'start')+T(180,115,'Mixed band',teal)+T(335,115,'Diesel',orange,'end')+
   T(180,148,'Receiving now')+B(92,159,176,42,receiving==='Diesel'?orange:receiving==='Gasoline'?blue:teal,11)+T(180,186,receiving,'white','middle',17);
  note=(2000*n).toLocaleString('en-US')+' barrels pumped. '+(receiving==='Transmix'?'The mixed band is passing the outlet. Divert it into separate storage.':receiving==='Diesel'?'The earlier diesel batch is still leaving the line.':'The mixed band has passed. The new gasoline batch is arriving.');break}
 case 'water-treatment':{
  val=n+' μm';let v=150*9.81*(n*1e-6)**2/.018;
  s=B(18,37,324,137,pale)+B(18,26,324,12,orange)+T(180,17,'Floating oil',orange)+repeat(2,i=>{
   let x=93+i*174,d=i?n:40,y=174-136*(d/100)**2;
   return P('M'+x+' 174V'+y,teal,3)+C(x,y,d*.105,orange)+T(x,203,d+' μm')})+T(180,65,'After',ink)+T(180,82,'20 min');
  note='Rise speed '+(1000*v).toFixed(3)+' mm/s. A 1 m rise takes '+(1/v/60).toFixed(1)+' minutes. Doubling diameter quadruples the ideal speed.';break}
 case 'cracking':{
  val=n+' carbons';let m=12-n;
  const chain=(k,x,y,c,alkene)=>P('M'+x+' '+y+'h'+(k-1)*25,c,3)+(alkene?P('M'+x+' '+(y-6)+'h25',c,2):'')+repeat(k,i=>C(x+i*25,y,10,c)+T(x+i*25,y+4,'C','white'));
  s=T(180,20,'C₁₂H₂₆  ·  one possible split')+chain(12,42,49,ink,false)+P('M'+(29.5+25*n)+' 32v35',orange,3)+T(180,91,'↓')+
   chain(n,26,120,blue,false)+T(342,125,'Alkane',blue,'end')+chain(m,26,171,teal,true)+T(342,176,'Alkene',teal,'end');
  note='C12H26 → C'+n+'H'+(2*n+2)+' + C'+m+'H'+2*m+'. Both sides contain 12 carbon atoms and 26 hydrogen atoms. Hydrogen atoms are omitted from the drawing.';break}
 case 'oil-products':{
  val=n+' US gal';s=repeat(2,i=>{let x=91+i*178,f=i?6.2:8.34;return T(x,20,i?'Gasoline':'Water')+tank(x-47,35,94,100,n/20,i?orange:blue)+B(x-63,138,126,44,ink,9)+T(x,166,(f*n).toFixed(2)+' lb','white','middle',17)+T(x,202,f+' lb/gal')});
  note='The water weighs about '+(2.14*n).toFixed(2)+' lb more. Both tanks contain the same volume. The difference comes from density.';break}
 case 'gas-prices':{
  val='$'+n+' / bbl';const g=n/42;
  s=T(14,19,'Crude cost per gallon of input',ink,'start')+repeat(2,i=>{let y=45+i*75,q=i?n:84;return T(14,y+12,'$'+q+' per barrel',ink,'start')+B(14,y+22,q*2,22,i?blue:teal)+T(26+q*2,y+39,'$'+(q/42).toFixed(2),ink,'start')});
  note='Change from $84 per barrel · '+(n>=84?'+':'−')+Math.abs((n-84)/42*100).toFixed(1)+' cents per input gallon. This is only the crude cost.';break}
 case 'how-refineries-work':{
  const routes=['Gasoline','Jet fuel','Diesel','Asphalt'];val=routes[n];h=258;
  s=B(29,20,60,213,pale,24)+repeat(9,i=>B(35,43+i*20,48,4,'white'))+T(59,13,'Tower')+
  repeat(4,i=>{let y=45+53*i,c=i===n?teal:'#577089';return P('M89 '+y+'H346',c,i===n?5:1)+tri(350,y,c)+B(112,y-17,113,34,i===n?ink:pale)+T(169,y+4,['Upgrade','Treat','Treat','Vacuum unit'][i],i===n?'white':ink)+B(244,y-13,85,26,'#f7fbff')+T(286,y+5,routes[i],c)})+T(180,251,'Selected routes · finishing steps omitted');
  note=['Naphtha can be treated and reformed to raise octane. It joins gasoline ingredients from other units before the finished blend is tested.','A kerosene cut can be treated to remove sulfur compounds. The finished jet fuel must pass tests such as freezing point and flash point.','A gas oil cut can go to a hydrotreater. Hydrogen reacts with sulfur compounds, allowing sulfur to leave as hydrogen sulfide for further treatment.','The heaviest liquid can go through vacuum distillation. With suitable crude and processing, the residue can become asphalt binder.'][n];break}
 case 'jet-fuel':{
  const [a,b]=[[-51,42],[-45,43],[-49,36],[-47,38]][n];val='Sample '+'ABCD'[n];
  s=repeat(2,i=>{let y=23+i*103,v=i?b:a,min=i?30:-55,lim=i?38:-47,x=25+310*(v-min)/16;
   return T(25,y,i?'Flash point':'Freezing point',ink,'start')+T(335,y,v+' °C',blue,'end')+B(25,y+23,310,13,pale)+B(i?180:25,y+23,155,13,teal)+P('M180 '+(y+13)+'v33',ink)+C(x,y+29,8,orange)+T(25,y+64,min+'°')+T(180,y+64,lim+'° '+(i?'minimum':'maximum'))+T(335,y+64,(min+16)+'°')});
  note='Jet A-1 · '+(a>-47?'Freezing point exceeds the maximum.':b<38?'Flash point is below the minimum.':'Both values meet the listed limits.')+' Teal marks the permitted side of each limit. These two tests alone cannot qualify a batch.';break}
 case 'octane':{
  val=n+' RON';let m=(n+84)/2;
  s=T(180,22,'Two standardized engine tests')+B(18,43,141,54,blue)+B(201,43,141,54,teal)+T(88,76,'RON  '+n,'white')+T(271,76,'MON  84','white')+P('M88 97V120H271V97M180 120V144')+B(108,144,144,54,ink)+T(180,177,m+' AKI','white','middle',21);
  note='('+n+' + 84) ÷ 2 = '+m+'. The U.S. pump index is the midpoint of two ratings measured under different test conditions.';break}
 case 'how-fuel-travels':{
  val=n+' loads';s=T(180,21,'Terminal inventory · US gal')+repeat(4,i=>T(60,166-i*42,12000*i,ink,'end')+P('M65 '+(162-i*42)+'H335',pale))+
   P('M65 36'+repeat(6,()=> 'h45v21'),pale,4)+(n?P('M65 36'+repeat(n,()=> 'h45v21'),blue,4):'')+C(65+n*45,36+n*21,6,orange)+repeat(7,i=>T(65+45*i,185,i))+T(200,209,'Completed loads');
  note=(36000-6000*n).toLocaleString('en-US')+' usable gallons remain after '+n+' truckloads. '+(6-n)+' full loads are still available.';break}
 case 'refinery-flares':{
  val=n+' kg/h';const a=Math.min(75,n),b=n-a;h=252;
  s=B(13,7,179,35,ink,7)+T(102,29,'Incoming · '+n+' kg/h','white')+
   P('M102 42V75H282V97',pale,5)+P('M102 75V112',pale,5)+
   (a?P('M102 42V112',blue,2+a/8):'')+(b?P('M102 75H282V96',orange,2+b/12):'')+
   B(14,106,176,77,'#dfecfa',10)+T(102,127,'Recovered fuel',blue)+B(28,138,148,10,'white')+B(28,138,148*a/75,10,blue)+T(102,169,a+' of 75 kg/h',blue)+
   B(270,99,24,85,ink)+P('M253 183L270 104M311 183L294 104',ink,3)+
   B(234,91,96,25,'#fff3e2')+T(282,108,'Flare',orange)+
   T(282,203,b+' kg/h',orange)+T(102,203,'To fuel system',blue)+
   T(180,239,'Separate pilot fuel excluded',ink);
  note=n+' in = '+a+' recovered + '+b+' to flare (kg/h). '+(b?'Recovery is at capacity.':'No process gas reaches the flare in this example. A pilot can still be lit.');break}
 case 'fuel-blending':
 case 'how-gasoline-is-made':{
  let sul=id==='fuel-blending',a=n,b=100-n;
  val=n+(sul?' kg':' L');
  const x=sul?'5 mg/kg':'Stream A',y=sul?'25 mg/kg':'Stream B',unit=sul?' kg':' L';
  s=B(88,9,184,42,ink)+T(180,35,'Blend · 100'+unit,'white')+
  P('M180 51V82H86V125',blue,1+a/5)+P('M180 51V82H274V125',orange,1+b/5)+
  repeat(2,i=>{let k=i?274:86,c=i?orange:blue;return '<path fill="'+c+'" d="M'+k+' '+91+'l-12 '+16+'h24Z"/>'+T(k,155,i?y:x,c)+T(k,177,(i?b:a)+unit,c)})+
  B(19,193,322*a/100,13,blue)+B(19+322*a/100,193,322*b/100,13,orange);
  note=sul?(5*a)+' mg + '+(25*b)+' mg of sulfur in 100 kg gives '+((5*a+25*b)/100).toFixed(1)+' mg/kg. Mixing redistributes the sulfur. It remains in the batch.':'At '+a+'% by volume, a 20,000 L batch would use '+(200*a).toLocaleString('en-US')+' L of A and '+(200*b).toLocaleString('en-US')+' L of B.';break}
 }
 return {svg:'<svg aria-hidden="true" viewBox="0 0 360 '+h+'">'+s+'</svg>',note,val};
}
if(typeof document!=='undefined'){
 const el=document.querySelector('#vary');
 const trays=document.querySelector('#trays');
 function draw(){let count=trays?+trays.value:6;
 if(trays)document.querySelector('#trayCount').textContent=count;
 let {svg,note,val}=figure(el.dataset.id,+el.value,count);
 document.getElementById('graphic').innerHTML=svg;
 document.getElementById('reading').textContent=val;
 el.setAttribute('aria-valuetext',val);document.getElementById('finding').textContent=note}
 if(trays)trays.oninput=draw;el.oninput=draw;draw()
}
