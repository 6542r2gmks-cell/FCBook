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
   P('M268 140H208V107H158',teal,2+L/28)+tri(155,107,teal,-1)+T(191,95,'Return '+L,teal,'middle',11)+
    '<g transform="translate(0 '+dy/2+')">'+P('M7 174H77',ink,4)+tri(81,174,ink)+T(39,148,'Feed 100')+T(40,165,'40% light')+'</g>'+
   repeat(count,i=>B(87,104+i*22,61,8,'white')+B(87,104+i*22,61*x[i],8,teal)+T(93,101+i*22,pct(x[i]),ink,'start',11))+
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
   let x=93+i*174,d=i?n:40,y=174-136*.981*(d/100)**2;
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

 }
 return {svg:'<svg aria-hidden="true" viewBox="0 0 360 '+h+'">'+s+'</svg>',note,val};
}

// Each drawing is a pure function of the selected controls. Rates are per day.
const navy='#112f49',gold='#f9b44b',ice='#e2f5fc',sea='#0b776e',rust='#ad4419',sky='#a3ddef';
const path57=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>',group=(x,y,inside)=>'<g transform="translate('+x+' '+y+')">'+inside+'</g>';
const pipe=(d,c=sea,w=5)=>P(d,'#d0dee6',w+4)+P(d,c,w)+(c===pale?'':'<path class="trace" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 11" d="'+d+'"/>');
const plant=(x,y)=>group(x,y,B(4,34,66,17,navy)+B(10,11,12,36,'url(#metal)',5)+B(34,1,16,46,'url(#metal)',7)+B(55,20,10,28,'url(#metal)',4)+P('M16 9V4H3V37M42 2V-4H61V20',rust,3)+repeat(4,i=>B(30,10+i*8,24,3,navy))+B(0,49,75,4,teal));
const well=(x,y)=>group(x,y,P('M8 50H75M23 49L37 14L50 49M30 34H45M8 16V50',ink,4)+P('M5 13L68 22',ink,7)+path57('M0 7Q9 2 16 12L8 31H2Z',rust)+P('M64 22V42',rust,4)+C(63,42,10,ink)+C(63,42,4,gold)+C(37,17,4,gold));
const pump=(x,y)=>group(x,y,B(14,1,36,50,teal,5)+B(19,7,26,16,ice)+B(9,46,46,7,ink)+P('M49 27Q56 24 56 36C56 49 70 48 67 34V16L59 8',ink,4)+B(62,15,8,12,rust)+P('M23 32H40',gold,4));
const signed=n=>n>0?'+'+n:String(n),fmt=n=>Number(n.toFixed(2));
function balances(w,r,d){
 const gas=r*.45,diesel=r*.30,other=r*.25;
 return {gas,diesel,other,delta:[w-r,gas-d*.60,diesel-d*.40].map(fmt)};
}
function market(w,r,d){
 const {gas,diesel,other,delta}=balances(w,r,d);
 let s=T(180,16,'One day  /  metric tons',ink)+well(22,28)+plant(142,28)+pump(267,28)+
 pipe('M100 62H130',w?blue:pale)+tri(136,62,blue)+pipe('M222 62H255',r?teal:pale)+tri(261,62,teal)+
 repeat(3,i=>T(60+120*i,100,['Wells','Refinery','Fuel buyers'][i])+T(60+i*120,120,[w+' in',r+' run',d+' taken'][i],teal))+
 B(6,133,348,214,navy,14)+T(180,155,'STORAGE  /  START  →  END','#b5dfeb','middle',12);
 delta.forEach((v,i)=>{
  const x=60+i*120,base=[150,80,60][i],end=fmt(base+v),k=66/[300,145,105][i],y=253-end*k,cut=253-base*k;
  s+=T(x,177,['Crude','Gasoline','Diesel'][i],'white')+B(x-38,184,76,72,'#456982',8)+B(x-34,y,68,end*k,[gold,'#4bd0c0',sky][i],2)+
  '<path d="M'+(x-41)+' '+cut+'h82" stroke="#fff" stroke-dasharray="4 3" stroke-width="2"/>'+
  T(x,274,base+' → '+end,'white')+T(x,295,signed(v)+' t',v>0?gold:v<0?sky:'white','middle',15)+T(x,313,v>0?'Stock rises':v<0?'Stock falls':'Steady','#fff','middle',12)+T(x,335,v>0?'Price ↓':v<0?'Price ↑':'Price —',v>0?gold:v<0?sky:'white','middle',15)
 });
 const trend=v=>v>0?'building stocks can push local prices down':v<0?'shrinking stocks can push local prices up':'no imbalance here';
 return [s,354,'Refinery output · '+fmt(gas)+' t gasoline + '+fmt(diesel)+' t diesel + '+fmt(other)+' t other streams.\nCrude · '+trend(delta[0])+'.\nGasoline and diesel · '+trend(delta[1])+'.'];
}
function yields57(light,trade){
 const swap=trade?light-40:0,used=light-swap;
 const mix=l=>[15+.25*l,30+.05*l,55-.30*l].map(fmt);
 let s=well(13,10)+plant(270,10)+T(51,80,'Local wells')+T(306,80,'Refinery')+
 pipe('M94 36H255',blue)+tri(262,36,blue)+T(175,22,(100-swap)+' t local')+T(175,60,swap?'Trade enabled':'Local feed only',sea)+
 B(7,95,167,45,'#dceefb',7)+B(186,95,167,45,'#f9e5d1',7)+T(91,113,'Export light',blue)+T(269,113,'Import heavy',rust)+T(91,132,swap+' t',blue)+T(269,132,swap+' t',rust);
 const bar=(y,title,l)=>{
  let x=12;return T(12,y,title,ink,'start',12)+T(348,y,l+' light / '+(100-l)+' heavy',ink,'end',12)+mix(l).map((v,i)=>{
   let a=B(x,y+9,3.36*v,32,[blue,teal,navy][i],0)+T(x+1.68*v,y+30,v+'','white');x+=3.36*v;return a}).join('')
 };
 s+=bar(167,'Local crude alone',light)+bar(230,'Selected refinery feed',used)+repeat(3,i=>B([12,119,253][i],288,11,11,[blue,teal,navy][i])+T([29,136,270][i],298,['Light cuts','Middle cuts','Residue'][i],ink,'start',12));
 const [a,b,c]=mix(used),plus=fmt(c-mix(light)[2]);
 return [s,311,'From 100 t of crude · '+a+' t light cuts + '+b+' t middle cuts + '+c+' t residue. '+(plus?'Trading sends '+plus+' more tons of residue toward heavy-oil processing.':'The two feed slates match. Increase light production and enable trade to compare.')];
}
function flare57(step){
 const relief=step>=2,flow=step===0?80:30,stored=step===1?50:0,recovered=step===3?20:0,burn=relief?50-recovered:0;
 let s=B(4,4,352,255,'#e7f3f7',14)+T(86,24,'Normal outlet')+T(86,42,flow+' kg/h',blue)+
 pipe('M85 112V58H10',blue,flow===80?7:3)+tri(7,58,blue,-1)+
 B(64,50,10,16,step?'#c55b21':teal)+B(68,step?56:53,3,step?4:10,'white')+
 pipe('M112 112V80H198V144',relief?rust:pale)+P('M127 68V92L150 80ZM173 68V92L150 80Z',navy,2)+P('M150 80V57',navy)+C(150,56,5,relief?rust:navy)+T(189,41,relief?'Relief open':'Relief shut')+
 B(27,97,113,114,'url(#metal)',20)+B(34,106,99,95,navy,15)+B(36,162,95,36,'#ca651e',11)+T(84,185,'Hot oil','white')+
 repeat(step===1?22:12,i=>C(44+i*19%81,116+(i*23)%40,3,gold))+
 P('M35 225Q46 208 57 225T79 225T101 225T123 225',rust,5)+T(82,249,'Heat → vapor',rust)+
 B(175,128,46,66,'url(#metal)',18)+B(182,169,32,15,blue,5)+T(198,213,'Liquid')+T(198,228,'separator')+
 pipe('M215 138V107H319V81',burn?rust:pale)+pipe('M256 107V245H286',recovered?sea:pale)+
 B(286,232,62,25,sea,6)+T(317,249,'Reuse','white')+T(291,224,recovered+' kg/h',sea)+
 P('M297 185L316 90L337 185M301 160H333L308 132H328L314 114',ink,3)+B(313,76,12,109,navy)+
 group(319,77,'<g transform="scale('+(burn?burn/50:0.19)+')">'+path57('M0 0Q-25 -6 -15 -31L-9 -23Q3 -37 -2 -62Q31 -17 11 -4Z','#ec6027')+path57('M0 0Q-10 -9 1 -28Q14 -5 0 0',gold)+'</g>')+
 T(311,201,burn?burn+' kg/h':'Pilot only',rust)+
 T(180,280,step===1?'Pressure rising':relief?'Relief carries 50 kg/h':'Normal flow',rust,'middle',16);
 return [s,294,'Vapor balance · 80 kg/h formed = '+flow+' normal + '+stored+' accumulating + '+recovered+' recovered + '+burn+' flared.\n'+['Vapor leaves as quickly as it forms. A small pilot stays lit.','The outlet narrows. More vapor stays in the same space. This is a brief snapshot.','At the relief setting, a separate path opens. The flare burns gas arriving from the collection system.','With recovery available, the same relief flow splits. The flare still handles the excess.'][step]];
}
function gasoline57(route){
 const labels=['Reformer','Cracker','Alky unit'],feeds=['Naphtha','Gas oil','Light gases'],out=['Reformate','FCC gasoline','Alkylate'];
 let s=T(180,17,'Three paths into the same tank')+B(12,38,63,178,'url(#metal)',24)+B(20,56,47,144,navy,15)+repeat(8,i=>B(24,70+i*16,39,4,sky))+T(44,236,'Tower')+pipe('M1 181H21',rust)+
 B(275,72,80,118,'url(#metal)',24)+B(283,91,64,85,navy,13)+B(285,120,60,54,gold,10)+T(315,147,'Blend')+T(315,163,'tank')+
 repeat(3,i=>{
  const y=66+i*64,sel=route===i,c=sel?sea:'#b2cbd5';
  return pipe(i===2?'M146 142H102V194H147':'M69 '+y+'H145',c,sel?6:3)+pipe('M245 '+y+'H263V'+(109+i*21)+'H281',c,sel?5:2)+tri(285,109+i*21,c)+
   B(143,y-17,103,34,sel?navy:'#dde9f0',8)+T(194,y+5,labels[i],sel?'white':ink)+T(i===2?107:106,i===2?213:y-10,feeds[i],sel?sea:ink,'middle',11)+T(195,y+32,out[i],sel?sea:ink,'middle',12)
 })+pipe('M315 192V258H234',teal)+tri(230,258,sea,-1)+B(122,242,107,32,navy,7)+T(175,263,'Lab checks','white')+pipe('M122 258H75',teal)+tri(70,258,sea,-1)+pump(4,246)+T(209,299,'Approved blend → terminal → pump',sea);
 return [s,311,[
 'Naphtha → reformer → reformate. After sulfur removal, the reformer rearranges molecules and forms rings. That raises knock resistance and produces useful hydrogen.',
 'Gas oil → catalytic cracker → gasoline-range liquid. Heat and a catalyst split large molecules. Some fragments are small enough to leave as gas. The liquid is treated as needed.',
 'Cracker gases → alkylation → alkylate. Small olefins join isobutane. The resulting branched molecules help the blend resist knock without adding much vapor pressure.'
 ][route]];
}
function seasons57(temp){
 // Qualitative dots, deliberately not a vapor pressure correlation.
 const warmth=(temp+10)/50;
 let s=T(180,17,'Same temperature  /  different blends')+
 repeat(2,i=>{
 const n=Math.round((i?5:9)*(1+2*warmth)),x=i*178+9;
 return group(x,30,B(0,0,164,207,i?'#ffebc6':'#ddeff9',15)+T(82,22,i?'Summer blend':'Winter blend')+
 B(19,41,126,129,'url(#metal)',19)+B(25,48,114,115,navy,14)+
 repeat(n,j=>C(36+(j%7)*15+Math.floor(j/7)%2*4,58+Math.floor(j/7)*16+(j*7%5),3.3,gold))+B(28,123,108,37,'#de9030',10)+T(82,146,'Liquid',navy)+T(82,193,i?'Less vapor':'More vapor',ink)+
 repeat(4,j=>P('M'+(40+j*28)+' 125v-8','#fff1c8',2)))});
 s+=T(180,257,'Gold dots represent fuel vapor',ink);
 return [s,269,(temp<=5?'Cold start · A winter blend puts more fuel into the air above the liquid, helping the engine start.':temp>=25?'Hot day · Both mixtures evaporate more readily. The summer recipe limits the vapor the fuel system must contain.':'Mild day · At the same temperature the more volatile blend still puts more molecules into the vapor space.')+' The dots show a trend, not a measured concentration.'];
}
function octane57(frame){
 const titles=['Spark','Flame travels','End gas compressed','Second ignition','Pressure waves'];
 let s=T(180,16,titles[frame],navy,'middle',16)+repeat(2,i=>{
 const knock=i&&frame>=3,front=[8,35,69,92,120][frame],y=[150,141,136,142,157][frame];
 return group(6+i*177,27,B(0,0,170,218,'#e2edf2',14)+T(85,22,i?'Knock':'Normal burn',i?rust:sea)+
 B(13,52,144,144,'url(#metal)',8)+B(22,61,126,134,navy,4)+B(22,61,front,y-61,'#faad3d',1)+
 repeat(18,j=>{let x=29+(j*43)%112;return C(x,70+(j*17)%(y-77),2.2,x<=22+front||knock?'#fff3ac':sky)})+
 P('M34 35V58H40V38',ink,4)+P('M32 62L39 67L32 72',frame===0?gold:'white',3)+
 (knock?C(127,87,17,'#dd4b25')+C(127,87,9,'#fff1ac')+repeat(frame===4?3:1,j=>P('M'+(112-j*9)+' 64q-37 26 0 58','#fff',2)):'')+
 B(22,y,126,23,'url(#metal)',3)+P('M22 '+(y+6)+'h126M22 '+(y+12)+'h126',ink,2)+B(75,y+23,18,196-y-23,ink)+
 T(85,211,knock?(frame===4?'Chamber rings':'Hot spot ignites'):frame===4?'One flame front':'Spark-led flame',ink,'middle',12))});
 s+=C(27,266,5,sky)+T(38,270,'Unburned',ink,'start')+C(145,266,5,gold)+T(155,270,'Burned',ink,'start')+C(249,266,5,'#dd4b25')+T(259,270,'Hot spot',ink,'start');
 return [s,282,[
 'Both spark plugs fire. Knock can occur even when the spark comes at the intended time.',
 'A flame moves through the mixture. The blue dots ahead of it represent unburned fuel and air.',
 'The burning gases expand and squeeze the last unburned pocket. Its temperature rises.',
 'On the right, that pocket ignites on its own before the flame reaches it. Higher octane makes this less likely under the same conditions.',
 'The sudden pressure rise sends waves across the chamber. That ringing is the ping called knock. The left chamber burns smoothly.'
 ][frame]];
}
function jet57(stage){
 const n=[0,7,23,51][stage],open=[7,7,4,1][stage];
 const star=(x,y,r)=>group(x,y,P('M-'+r+' 0H'+r+'M0 -'+r+'V'+r+'M-'+r+' -'+r+'L'+r+' '+r+'M-'+r+' '+r+'L'+r+' -'+r,'#f4fbff',1.7));
 let s=T(180,18,'Fuel moving toward the engine')+B(4,49,352,152,'url(#metal)',16)+B(8,61,344,128,'#174c69',9)+
 repeat(7,j=>{let y=72+j*17;return P('M19 '+y+'H85',sky,2)+tri(91,y,sky)+(j<open?pipe('M254 '+y+'H328',sea,3)+tri(335,y,sky):'')})+
 B(225,40,21,168,ink,3)+repeat(open,j=>B(225,67+17*j,21,10,'#174c69',0))+repeat(8,i=>B(226,61+17*i,19,5,'#cad9e4',1))+
 repeat(n,j=>star(109+j*29%100,69+j*43%109,3+j%3))+
 repeat(7-open,j=>repeat(5,k=>star(221-k*6,173-j*17+(k*7)%11-5,5)))+
 T(235,33,'Filter',ink)+T(85,222,'Fuel in',blue)+T(283,222,stage<2?'Clear path':'Restricted path',stage<2?sea:rust)+
 B(15,236,330,36,navy,9)+T(180,259,['Clear liquid','First wax crystals','Wax collects on the screen','Few paths remain open'][stage],'white', 'middle',14);
 return [s,281,[
 'The fuel is liquid and flows through the openings. Real aircraft systems are designed to avoid wax reaching the filter.',
 'As the fuel gets cold enough, some hydrocarbons form solid wax crystals. Most of the fuel can still be liquid.',
 'As cold fuel keeps arriving, a screen can catch crystals. There is less room to pass through, so resistance rises.',
 'A deposit can restrict delivery even with plenty of liquid in the tank. The remaining arrows show open paths, not a percentage of engine flow.'
 ][stage]];
}
const art57='<defs><linearGradient id="metal"><stop stop-color="#547687"/><stop offset=".3" stop-color="#edf6f7"/><stop offset=".63" stop-color="#a7bfcb"/><stop offset="1" stop-color="#547687"/></linearGradient></defs>';
const wrap57=(s,h,key)=>'<svg viewBox="0 0 360 '+h+'" aria-hidden="true">'+art57.replace('id="metal"','id="metal'+key+'"')+s.replaceAll('url(#metal)','url(#metal'+key+')')+'</svg>';
// Field guide cutaways. Each scene returns the drawing, height and equivalent text.
const steel58='url(#metal)',coal58='#29495c',quiet58='#d1e0e6';
const dot58=(x,y,c)=>C(x,y,4,c)+C(x-1,y-1,1.5,'white');
function roofs58(mode,level){
 const floating=mode!==0,external=mode===1;
 const h=level*1.8,y=247-h;
 const ladder=(x1,y1,x2,y2)=>'<g transform="translate('+x1+' '+y1+') rotate('+Math.atan2(y2-y1,x2-x1)*180/Math.PI+')">'+
  P('M0 -5H'+Math.hypot(x2-x1,y2-y1)+'M0 5H'+Math.hypot(x2-x1,y2-y1),coal58,2)+
  repeat(15,i=>P('M'+((i+.5)*Math.hypot(x2-x1,y2-y1)/15)+' -5v10',coal58,1.6))+'</g>';
 let s=B(3,4,354,268,'#dff2f9',14)+C(307,36,20,'#ffe6a7')+
  path57('M8 48q10-15 20-8q16-27 35-8q12-2 22 16Z','white')+
  B(3,242,354,30,'#b2c8c2',4)+B(22,249,316,12,navy,3)+
  B(50,67,255,183,external?'#effaff':'#f7ebd5',1)+
  B(53,y,250,h,'#80462c',0)+B(53,y,250,Math.min(h,7),'#cc7c36',0)+
  B(42,62,14,189,steel58,1)+B(299,62,14,189,steel58,1)+
  repeat(6,i=>P('M42 '+(79+i*31)+'h14M299 '+(79+i*31)+'h14',ink,1.3))+
  P('M15 234V58H44M26 234V67H44',coal58,3)+repeat(16,i=>P('M15 '+(75+10*i)+'h11',ink,1.7))+
  repeat(5,i=>P('M313 '+(247-45*i)+'h8',ink)+T(326,251-45*i,i*25,ink,'start',11))+
  P('M300 '+y+'h22',rust,3)+tri(315,y,rust,-1);
 if(!external){
  s+=path57('M34 66L177 31L320 66Z',steel58)+P('M34 66L177 31L320 66M34 66H320',coal58,3)+
  B(168,19,18,16,navy)+B(162,14,30,6,coal58)+T(108,24,'Fixed roof')+P('M110 30v15',navy);
 }
 if(floating){
  s+=B(57,y-13,241,14,navy,2)+B(68,y-10,218,7,steel58,0)+
    B(55,y-17,11,19,'#ec852b',2)+B(289,y-17,11,19,'#ec852b',2)+
    P('M265 '+(y-33)+'H294V'+(y-16),ink,1.6)+T(261,y-29,'Seal',ink,'end')+
    T(178,y+21,'Floating roof','white')+P('M120 '+(y+12)+'h-16v-16','white',1.5);
  if(external){
   const foot=51+Math.sqrt(171**2-(y-80)**2);
   s+=ladder(51,62,foot,y-18)+C(foot,y-18,5,navy)+C(51,62,5,navy)+
    T(177,24,'Open to the sky')+P('M42 61v-12h24v12M300 61v-12h14v12',rust,2);
  }
  else s+=T(138,89,'Air above deck',coal58);
 }else{
  s+=repeat(32,i=>C(68+(i*43)%219,73+((i*31)%100)/100*(y-79),2.6,'#ce853a'))+
   B(111,(66+y)/2-12,133,25,'#fff8eb',6)+T(177,(66+y)/2+5,'Air + oil vapor',rust);
 }
 s+=T(177,248-h*.22,'Oil   '+level+'%','white','middle',15)+
 B(3,281,354,36,navy,9)+T(180,304,['Fixed roof only','External floating roof','Internal floating roof'][mode],'white','middle',15);
 return [s,322,'At '+level+'% liquid height, '+[
  'the roof stays put. Oil can evaporate into the space above the liquid. Filling pushes some of that vapor toward a vent or recovery system.',
  'the deck floats on the oil. The rolling ladder changes angle and the rim seal slides along the wall. Open air sits above the deck.',
  'the inner deck follows the oil. The outer roof stays put and shields the moving deck from rain.'
 ][mode]];
}
function network58(source,station){
 const xs=[57,180,303],brands=['Harbor','Valley','Sunrise'],brandColors=[blue,teal,rust],any=station===0;
 const route=i=>any||station===i+1;
 let s=B(2,3,356,118,'#e3f2f8',14)+repeat(3,i=>{
  const x=xs[i];
  return B(x-51,8,102,83,i===source?'#fff1c7':'#f5fbfe',12)+
   T(x,25,'Refinery '+'ABC'[i],source===i?rust:ink)+plant(x-37,33)+
   pipe('M'+x+' 86V113',source===i?rust:quiet58,5)
 })+pipe('M30 113H330',quiet58,8)+pipe('M'+xs[source]+' 113H180',sea,8)+pipe('M180 113V152',sea,6)+
 T(11,138,'Shared pipeline',sea,'start')+T(349,138,'Same grade',ink,'end')+
 B(2,146,356,78,'#e0ede9',13)+B(140,150,79,63,steel58,10)+B(147,160,65,47,navy,6)+
 B(150,177,59,27,gold,4)+T(180,196,'Base')+T(12,169,'Terminal',ink,'start',15)+T(12,188,'Storage tank',ink,'start',12)+
 pipe('M178 214V249',sea,6)+P('M264 194V231H181',rust,3)+C(180,231,5,rust)+
 B(235,160,102,37,'white',7)+T(286,176,'Additives',rust)+T(286,190,'at loading',ink,'middle',11)+
 repeat(3,i=>{
  let x=xs[i],c=route(i)?brandColors[i]:'#788997';
  return pipe('M180 249H'+x+'V301',route(i)?sea:quiet58,4)+
   group(x-30,262,B(2,1,40,18,steel58,8)+B(42,5,15,14,c)+B(46,7,9,5,ice)+P('M1 19H60',navy,3)+C(12,21,5,navy)+C(47,21,5,navy))+
   group(x-43,305,B(0,0,86,22,c,5)+T(43,15,brands[i],'white')+B(5,22,4,27,ink)+B(77,22,4,27,ink)+
    B(27,27,27,23,c,3)+B(31,30,19,8,ice)+P('M54 32q8 0 8 11t6 -7',ink,2)+P('M0 50H86',navy,2));
 });
 return [s,365,'Refinery '+'ABC'[source]+' can contribute to '+(any?'all three brands':'the '+brands[station-1]+' station')+' through the same terminal. '+(any?'Choose one station, then switch refineries.':'Another refinery can supply this same grade on the next shipment.')];
}
function delay58(which,t){
 const length=[10,40,60][which];
 const transit=length/2,done=transit+10,progress=Math.min(1,t/transit),reported=t>=done;
 const old='#356889',fresh='#d25d20',now=t<transit?'In transit':reported?'Updated':'Testing';
 const distance=298*progress,px=69+Math.min(221,Math.max(0,distance-51)),py=distance<51?149+distance:200-Math.max(0,distance-272);
 const front=distance<=51?'M69 149V'+py:'M69 149V200H'+px+(distance>272?'V'+py:'');
 const meter=(x,y,title,c,v)=>group(x,y,B(0,0,149,60,navy,10)+T(74,20,title,'white')+B(12,29,125,23,c,5)+T(74,45,v,'white'));
 let s=T(180,17,'Seconds since the blend changed')+
 meter(6,30,'In-line sensor','#ac4216','New blend')+meter(205,30,'Analyzer display',reported?'#ac4216':old,reported?'New blend':'Old blend')+
 P('M69 90V119M290 90V119',navy,4)+
 B(7,115,133,34,steel58,4)+B(8,121,131,22,fresh,1)+tri(131,132,'white')+T(62,137,'Main line','white')+
 B(248,115,95,59,steel58,6)+B(254,121,83,47,navy,4)+T(295,141,'Test cell','white')+T(295,158,now,sky,'middle',12)+
 P('M69 149V200H290V174',quiet58,16)+P('M69 149V200H290V174',old,10)+
 P(front,fresh,10)+C(px,py,6,gold)+
 T(156,182,length+' m tube')+
 T(180,228,'Sample speed  ·  2 m/s',ink)+
 B(6,242,348,86,'#e4eff5',10)+T(18,261,'Transport '+transit+' s',blue,'start')+T(342,261,'Test 10 s',teal,'end')+
 B(20,274,320,13,quiet58)+B(20,274,transit*6.4,13,blue,1)+B(20+transit*6.4,274,64,13,teal,1)+
 P('M'+(20+6.4*t)+' 269v24',navy,3)+C(20+6.4*t,280,5,gold)+
 T(20,310,'0 s',ink,'start')+T(180,310,'Result at '+done+' s')+T(340,310,'50 s',ink,'end');
 return [s,336,'At '+t+(t===1?' second, ':' seconds, ')+(t<transit?'the new sample has traveled '+2*t+' of '+length+' meters. The analyzer still receives the old blend.':!reported?'the new sample has arrived. The analyzer needs another '+(done-t)+(done-t===1?' second':' seconds')+' to finish its test.':'both displays show the new blend. Transport took '+transit+' seconds and the test took another 10.')];
}
function sulfur58(n){
 const atom=(x,y,k)=>C(x,y,k==='H'?11:15,k==='S'?gold:k==='H'?ice:coal58)+T(x,y+5,k,k==='C'?'white':ink,'middle',15);
 let s=B(5,4,350,157,'#e7f1f5',14)+T(180,27,['Sulfur bound in oil','Hydrogen changes the molecule','Two streams separate'][n],ink,'middle',15);
 if(n===0){
  s+=P('M54 85H306',navy,5)+repeat(7,i=>atom(54+42*i,85,i===3?'S':'C'))+P('M180 101v15',ink)+T(180,138,'Sulfur is part of the molecule',rust);
 }else if(n===1){
  s+=P('M24 75H144M216 75H336',navy,4)+repeat(6,i=>atom(24+i*39+(i>2?117:0),75,'C'))+
  atom(141,75,'H')+atom(219,75,'H')+P('M161 98L180 76L199 98',ink,3)+atom(180,76,'S')+atom(161,98,'H')+atom(199,98,'H')+
  T(180,138,'Heat + catalyst + hydrogen',rust);
 }else{
  s+=B(19,56,95,85,steel58,13)+B(26,65,81,66,navy,7)+B(29,100,75,28,gold,3)+T(66,88,'Gas','white')+T(66,119,'Liquid')+
  pipe('M114 78H195',rust)+tri(201,78,rust)+T(266,73,'H₂S gas',rust)+T(266,90,'to recovery',ink)+
  pipe('M114 120H195',teal)+tri(201,120,teal)+T(270,125,'Treated diesel',teal);
 }
 s+=B(5,173,350,96,navy,13)+T(180,196,'US road diesel  /  sulfur limit',ice)+T(180,228,'15 parts per million','white','middle',21)+T(180,253,'15 milligrams per kilogram',gold);
 return [s,276,[
 'A filter can catch grit. It cannot pull out a sulfur atom that is chemically bonded to carbon.',
 'In a hydrotreater, hydrogen replaces sulfur at the broken bonds. The freed sulfur combines with hydrogen to form hydrogen sulfide (H₂S).',
 'The refinery separates hydrogen sulfide from the diesel. A recovery unit can turn it into elemental sulfur. The finished diesel still has to pass a sulfur test.'
 ][n]];
}
function controls58(box,draw){
 const fields=[...box.querySelectorAll('input[type=range]')],run=box.querySelector('.run58');
 let timer,paused=false;
 function stop(){
  clearInterval(timer);timer=null;
  if(run)box.querySelector('.note57').setAttribute('aria-live','polite');
  if(run)run.textContent=+fields[1].value===50?'Replay sample journey':'Watch the sample travel';
 }
 box.addEventListener('input',()=>{paused=false;stop()});
 box.querySelectorAll('[data-axis]').forEach(btn=>btn.onclick=()=>{
  fields[+btn.dataset.axis].value=btn.dataset.choice;
  draw();
 });
 if(!run)return;
 run.onclick=()=>{
  if(timer){stop();paused=true;run.textContent='Resume sample journey';return}
  if(!paused)fields[1].value=0;paused=false;draw();run.textContent='Pause sample journey';
  box.querySelector('.note57').setAttribute('aria-live','off');
  timer=setInterval(()=>{
   fields[1].value=+fields[1].value+1;draw();
   if(+fields[1].value>=50)stop();
  },190);
 };
 window.addEventListener('pagehide',stop);
}

function read57(box){
 const ranges=[...box.querySelectorAll('input[type=range]')],values=ranges.map(e=>+e.value);
 const kind=box.dataset.scene;
 const [s,h,note]=({market,yields57,flare57,gasoline57,seasons57,octane57,jet57,roofs58,network58,delay58,sulfur58})[kind](...values);
 box.querySelector('.draw57').innerHTML=wrap57(s,h,kind);
 box.querySelector('.note57').textContent=note;
 ranges.forEach((e,i)=>{
  const label=kind==='seasons57'?values[i]+' °C / '+Math.round(32+1.8*values[i])+' °F':e.dataset.words?e.dataset.words.split('|')[values[i]]:values[i]+e.dataset.unit;
  e.setAttribute('aria-valuetext',label);
  if(!e.hidden)box.querySelector('label[for="'+e.id+'"] output').textContent=label;
  box.querySelectorAll('[data-axis="'+i+'"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===e.value)));
 });
 box.querySelectorAll('[data-settings]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.settings===values.join(','))));
}
if(typeof document!=='undefined'){
 for(const box of document.querySelectorAll('[data-scene]')){
  const draw=()=>read57(box);
  box.addEventListener('input',draw);controls58(box,draw);
  box.querySelectorAll('[data-settings]').forEach(btn=>btn.onclick=()=>{
   const values=btn.dataset.settings.split(',');
   box.querySelectorAll('input[type=range]').forEach((e,i)=>e.value=values[i]);
   draw();
  });draw();
 }
}

if(typeof document!=='undefined'&&document.querySelector('#vary')){
 const el=document.querySelector('#vary'),trays=document.querySelector('#trays');
 const graphic=document.querySelector('#graphic'),finding=document.querySelector('#finding'),save=document.querySelector('.keep57'),saved=document.querySelector('.saved57');
 function draw(){
  let count=trays?+trays.value:6;
  if(trays)document.querySelector('#trayCount').textContent=count;
  let {svg,note,val}=figure(el.dataset.id,+el.value,count);
  graphic.innerHTML=svg;
  document.getElementById('reading').textContent=val;
  el.setAttribute('aria-valuetext',val);finding.textContent=note;
 }
 if(trays)trays.oninput=draw;el.oninput=draw;draw();
 if(save)save.onclick=()=>{
  if(!saved.hidden){saved.hidden=true;saved.replaceChildren();save.textContent='Keep this reading for comparison';return}
  const title=document.createElement('b');
  title.textContent='Saved · '+(trays?trays.value+' trays · ':'')+el.getAttribute('aria-valuetext');
  const text=document.createElement('div');text.textContent=finding.textContent;
  saved.replaceChildren(title,text);saved.hidden=false;save.textContent='Clear saved reading';
 };
}

// The mixer state is sampled before each integral correction. The pipe delays
// the mixer outlet by d seconds. Controller output is hot-water fraction in %.
// Unit selection affects presentation only. Absolute readings and differences
// use distinct conversions. Keep full precision until the last display step.
let fahrenheit592=true;
const unitRenders592=[];
const num592=v=>Number((fahrenheit592?v*1.8+32:v).toFixed(1));
const reading592=v=>num592(v)+(fahrenheit592?'°F':'°C');
const delta592=(v,n=1)=>Number((v*(fahrenheit592?1.8:1)).toFixed(n))+(fahrenheit592?'°F':'°C');
function loop59(d,k,upset=false){
 const points=[];
 let y=upset?38:34,u=upset?45:35;
 for(let i=0;i<=90;i++){
  const reading=d?points[i-d]?.mix??(upset?38:34):y;
  const prev=u;
  u=Math.max(0,Math.min(100,u+k*(38-reading)));
  points.push({mix:y,reading,u,move:u-prev});
  const hot=upset&&i>=10?52:60;
  y+=(20+(hot-20)*u/100-y)*(1-Math.exp(-.25));
 }
 return points;
}
function shower59(d,k,t,upset){
 const a=loop59(d,k,upset),{mix,reading,u,move}=a[t],temp=v=>reading592(v),color=v=>v<37.98?blue:v>38.02?rust:sea;
 const xx=i=>45+i*3.35,yy=v=>256-10*(v-38);
 const chart=(name,c,style)=>'<polyline points="'+a.map((p,i)=>xx(i).toFixed(1)+','+yy(p[name]).toFixed(2)).join(' ')+'" stroke="'+c+'" stroke-width="2.6" '+style+' fill="none" stroke-linejoin="round"/>';
 const action=Math.abs(move)<.025?'Small or no move':move>0?'More hot water':'Less hot water';
 const outOfStep=move>.025&&mix>38.05||move<-.025&&mix<37.95;
 const pipeT=j=>a[Math.max(0,t-Math.round(d*j/18))].mix;
 let s=B(0,0,360,157,'#e7f3f7',14)+
 T(58,21,'Mixer outlet',ink)+T(58,45,temp(mix),color(mix),'middle',19)+
 T(297,21,'Showerhead',ink)+T(297,45,temp(reading),color(reading),'middle',19)+
 T(177,21,'Pipe delay',ink)+T(177,44,d+' s',ink,'middle',17)+
 P('M8 63H60M8 88H60',navy,10)+P('M8 63H60',rust,6)+P('M8 88H60',blue,6)+
 B(48,55,28,41,navy,7)+C(62,75,10,'white')+P('M62 75l'+(8*Math.sin((u-50)*.04))+' '+(-8*Math.cos((u-50)*.04)),navy,3)+
 P('M76 75H298V85','#95b0be',15)+repeat(19,j=>B(76+j*11.7,70,12,10,color(pipeT(j)),0))+
 path57('M275 98L290 84H306L321 98Z',navy)+repeat(5,j=>P('M'+(280+j*9)+' 102l'+(j-2)*3+' 12',color(reading),2.5))+
 T(177,99,'Water travels →',ink,'middle',12)+
 P('M298 120V134H62V96',sea,2)+path57('M56 104L62 94L68 104Z',sea)+
 B(90,110,176,43,navy,9)+T(178,127,'Controller  /  target '+reading592(38)+'',ice,'middle',12)+T(178,145,action,'white')+
 P('M17 176h25',rust,3)+T(47,180,'Mixer',ink,'start')+'<path d="M112 176h26" stroke="'+blue+'" stroke-width="3" stroke-dasharray="5 3"/>'+T(145,180,'Shower',ink,'start')+
 P('M236 176h25',sea,2)+T(267,180,'Target',ink,'start')+
 B(45,196,301.5,120,'#fff',3)+repeat(3,i=>T(39,210+i*50,num592(43-5*i)+'°',ink,'end',11)+P('M45 '+(206+i*50)+'h302',i===1?sea:'#dce6ed',i===1?1.7:1))+
 (upset?P('M'+xx(10)+' 196v120','#8d8191',2):'')+
 chart('mix',rust,'')+chart('reading',blue,'stroke-dasharray="5 3"')+
 B(xx(t),196,Math.max(0,xx(90)-xx(t)),120,'#ffffff73',0)+P('M'+xx(t)+' 194v123',navy,1.3)+
 C(xx(t),yy(mix),5,rust)+C(xx(t),yy(reading),4,blue)+
 repeat(4,j=>T(xx(j*30),332,j*30+' s',ink,'middle',12))+
 T(180,357,'Hot water  '+u.toFixed(1)+'%   /   Cold water  '+(100-u).toFixed(1)+'%',navy);
 let text=outOfStep?'The mixer is already '+(move>0?'above':'below')+' target. The shower still feels too '+(move>0?'cold':'hot')+', so the controller keeps turning the heat '+(move>0?'up':'down')+'.':
 Math.abs(move)<.025?'The shower is close to target. The controller is barely moving the valve.':
 'The shower is '+delta592(Math.abs(38-reading),2)+' '+(move>0?'below':'above')+' target. The controller '+(move>0?'raises':'lowers')+' the hot share by '+Math.abs(move).toFixed(2)+' percentage points this second.';
 if(upset&&t<=10)text=t===10?'The hot supply just cooled from '+reading592(60)+' to '+reading592(52)+'. The valve has not moved yet.':'The shower starts on target. At 10 seconds the hot supply will cool by '+delta592(8)+'.';
 return [s,366,text];
}
function fleet59(n){
 const fuel=n*20*180,old=fuel*7*.0005,now=fuel*7*.000015,lb=v=>Number(v.toFixed(2)).toLocaleString('en-US')+' lb';
 const bus=(x,y)=>group(x,y,B(0,3,94,40,'#f7b941',7)+B(86,20,21,23,'#ef9b2b',4)+B(4,9,85,15,navy,2)+repeat(5,i=>B(8+i*14,11,11,10,ice,1))+B(78,11,9,26,ice,2)+P('M2 29H73M2 36H73',navy,2)+B(99,28,8,6,'white')+C(20,43,10,navy)+C(20,43,4,ice)+C(87,43,10,navy)+C(87,43,4,ice));
 let s=B(3,4,354,81,'#dfedf2',12)+bus(14,16)+T(240,28,n+(n===1?' bus':' buses')+' × 180 days')+
 T(240,51,fuel.toLocaleString('en-US')+' gal',ink,'middle',19)+T(240,71,'Same diesel consumption',ink,'middle',12)+
 T(12,111,'Sulfur entering the engines',ink,'start',16)+
 T(12,139,'Former limit · 500 ppm',ink,'start')+T(346,139,lb(old),rust,'end',16)+B(12,149,334,18,rust,4)+
 T(12,196,'Current limit · 15 ppm',ink,'start')+T(346,196,lb(now),sea,'end',16)+B(12,205,334,18,pale,4)+B(12,205,10.02,18,teal,2)+
 B(10,241,338,43,navy,10)+T(179,268,'97% less sulfur for the same trips','white','middle',16);
 return [s,290,'Over a school year, '+(n===1?'one bus would':'these buses would')+' take in '+lb(old-now)+' less sulfur at the lower limit. The bars compare sulfur in the fuel. Tailpipe emissions also depend on the engine and exhaust treatment.'];
}
function init59(box){
 const q=s=>box.querySelector(s),loop=!!box.querySelector('#clock59'),clock=q('#clock59'),play=q('.play59');
 let timer=null,upset=false;
 function halt(){
  if(!loop)return;
  clearInterval(timer);timer=null;
  q('.note57').setAttribute('aria-live','polite');
  play.textContent=+clock.value===90?'Replay':+clock.value===0?'Play':'Play from here';
 }
 function draw(){
  const d=loop?+q('#delay59').value:0, k=loop?+q('#gain59').value:0;
  const [s,h,note]=loop?shower59(d,k,+clock.value,upset):fleet59(+q('input').value);
  q('.draw57').innerHTML=wrap57(s,h,loop?'loop':'fleet');
  q('.note57').textContent=note;
  box.querySelectorAll('input').forEach(e=>{
   const label=e.id==='gain59'?Number(e.value).toFixed(2)+' ×':e.value+e.dataset.unit;
   q('output[for="'+e.id+'"]').textContent=label;
   e.setAttribute('aria-valuetext',label);
  });
  box.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.preset===[d,k,+upset].join(','))));
  if(loop)q('.condition59').textContent=upset?'Hot supply drops at 10 s · Target stays at '+reading592(38)+'':'Target changes from '+reading592(34)+' to '+reading592(38)+' at 0 s';
 }
 box.addEventListener('input',()=>{halt();draw()});
 if(loop){
  unitRenders592.push(draw);
  box.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{
   const [d,k,f]=b.dataset.preset.split(',');
   q('#delay59').value=d;q('#gain59').value=k;upset=+f===1;
   clock.value=upset?18:12;halt();draw();
  });
  q('.reset59').onclick=()=>{clock.value=0;halt();draw()};
  play.onclick=()=>{
   if(timer){halt();return}
   if(+clock.value===90)clock.value=0;
   q('.note57').setAttribute('aria-live','off');
   play.textContent='Pause';draw();
   timer=setInterval(()=>{clock.value=+clock.value+1;if(+clock.value===90)halt();draw()},180)
  };
  window.addEventListener('pagehide',halt);
 }
 draw();
}
if(typeof document!=='undefined')document.querySelectorAll('.lab59').forEach(init59);

// Each row is a decision, not a controller output. Two checks of transport delay.
function checks60(wait){
 const decisions=wait?[3,0,1,0,0,0,0,0,0]:[3,3,1,-2,-3,0,2,0,0];
 const moves=[];
 decisions.forEach((turn,i)=>{
  const before=moves[i-1]?.set??34,feel=moves[i-2]?.set??34;
  moves.push({feel,before,set:before+turn,turn});
 });
 return moves;
}
function scene60(i,wait){
 const a=checks60(wait),{feel,before,set,turn}=a[i],col=v=>v<38?blue:v>38?rust:sea;
 const why=(wait?[
 'Too cool. You turn it up once. The warmer water has six seconds to travel.',
 'Still cool. You leave the handle alone. The first change is halfway here.',
 'Almost there. You feel the first change and turn up by '+delta592(1)+'.',
 'Still a little cool. You know the last change is on its way.',
 'Just right. That small second turn has reached you.'
 ]:[
 'Too cool. You turn it up. The water touching your hand was already in the pipe.',
 'Still cold! You turn it up again. Your first change is only halfway to you.',
 'A little better. You add a little more heat. You’ve only felt the first turn.',
 'Too hot! You turn it down. The second warm surge has arrived and a hotter one is still coming.',
 'Even hotter, though you turned it down! You turn it down again. You’re feeling the turn you made at 6 seconds.',
 'It’s cooling. This time you wait. The second correction is still on its way.',
 'Now it’s too cold. You’ve crossed the target again. You make one smaller warm adjustment.',
 'Still cool. You resist another turn and let the warmer water reach you.',
 'Just right. You’ve felt the last adjustment and the water behind it is the same temperature.'
 ])[i]||'The water stays at '+reading592(38)+'. You can keep checking without turning the handle.';
 const x=j=>45+j*36.5,y=v=>218-(v-38)*10;
 const line=(key,c,dash)=>'<path d="M32 '+y(a[0][key])+a.slice(1,i+1).map((v,j)=>'H'+x(j+1)+'V'+y(v[key])).join('')+'" fill="none" stroke="'+c+'" stroke-width="2.5" '+dash+'/>';
 let s=B(0,0,360,134,'#edf5f8',14)+T(52,21,'You set')+T(52,46,reading592(set),col(set),'middle',19)+T(303,21,'You feel')+T(303,46,reading592(feel),col(feel),'middle',19)+T(175,23,'6 s in the pipe',ink)+T(175,45,'Goal '+reading592(38)+'',sea)+
 P('M52 78H304V91',navy,16)+P('M52 78H178',col(before),10)+P('M178 78H304V91',col(feel),10)+
 C(52,78,22,navy)+C(52,78,17,'white')+P('M52 78l'+(14*Math.sin((set-38)*.32))+' '+(-14*Math.cos((set-38)*.32)),col(set),4)+
 T(126,69,reading592(before)+' →',col(before))+T(232,69,reading592(feel)+' →',col(feel))+
 path57('M278 102L296 89H312L330 102Z',navy)+repeat(5,j=>P('M'+(284+j*10)+' 107l'+(j-2)*3+' 14',col(feel),3))+
 T(111,120,turn>0?'Turn warmer ↑':turn<0?'Turn cooler ↓':'Hold the handle still',navy,'middle',15)+
 P('M12 151h21',rust,3)+T(39,155,'Setting',ink,'start')+'<path d="M112 151h20" stroke="'+blue+'" stroke-width="3" stroke-dasharray="5 3"/>'+T(138,155,'You feel',ink,'start')+P('M235 151h20',sea,2)+T(262,155,'Goal',ink,'start')+
 repeat(3,j=>T(39,182+40*j,num592(42-j*4)+'°',ink,'end',11)+P('M45 '+(178+j*40)+'h292',j===1?sea:pale,1.5))+
 line('set',rust,'')+line('feel',blue,'stroke-dasharray="5 3"')+
 repeat(i+1,j=>C(x(j),y(a[j].set),4,rust)+C(x(j),y(a[j].feel),3,blue))+
 repeat(5,j=>T(x(2*j),278,j*6+' s',ink,'middle',12));
 return [s,why];
}
if(typeof document!=='undefined'&&document.querySelector('#checks60')){
 const q=s=>document.querySelector('#checks60 '+s);
 let i=0,wait=false;
 function paint(){
  const [s,why]=scene60(i,wait),p=checks60(wait)[i];
  q('.draw57').innerHTML=wrap57(s,289,'human');
  q('.note57').textContent=i*3+' s · You feel '+reading592(p.feel)+' and set '+reading592(p.set)+'. '+why;
  q('.next60').textContent=i===8?'Replay':'Check again · +3 s';
  q('.back60').disabled=i===0;
  q('.fast60').setAttribute('aria-pressed',String(!wait));
  q('.slow60').setAttribute('aria-pressed',String(wait));
 }
 q('.fast60').onclick=()=>{wait=false;paint()};
 q('.slow60').onclick=()=>{wait=true;paint()};
 q('.next60').onclick=()=>{i=(i+1)%9;paint()};
 q('.back60').onclick=()=>{i=Math.max(0,i-1);paint()};
 q('.first60').onclick=()=>{i=0;paint()};
 unitRenders592.push(paint);
 paint();
 const plant=document.querySelector('#plant60');
 if(plant && plant.querySelector('#towerTime')){
  function towerResponse(fast=false){
 const rows=[];
 let temp=400,level=50,pressure=100,heat=100,gas=40,liquid=60,H=100,G=40,L=60;
 for(let t=0;t<=240;t++){
  const feed=t<10?100:120;
  const vapor=feed*(0.4+0.003*(temp-400)-0.004*(pressure-100));
  rows.push({t,temp,level,pressure,heat,gas,liquid,feed,vapor});
  const e=400-rows[Math.max(0,t-6)].temp;
  H+=e*(fast ? .055 : .023);
  G+=.075*(pressure-100);
  L+=.045*(level-50);
  temp+=(200+200*heat/feed-temp)/10;
  // One second at 42 t/h adds one point of level. Vapor storage uses 12 t/h per psi.
  level+=(feed-vapor-liquid)/42;
  pressure+=(vapor-gas)/12;
  heat+=(H+.22*e-heat)/7;
  gas+=(G+1.8*(pressure-100)-gas)/5;
  liquid+=(L+1.9*(level-50)-liquid)/5;
 }
 return rows;
}
  const find=s=>plant.querySelector(s), traces=[towerResponse(),towerResponse(true)];
  const steps=[0,15,30,40,60,90,125,180,240];
  let time=0,tune=0,timer=null;
  const fmt=f=>reading592((f-32)/1.8);
  function caption(){
   if(time<10)return 'Start with 100 tons per hour. 40 leave as vapor and 60 as liquid. All three readings are steady.';
   if(time<17)return 'More feed arrives. Both outlets need time to catch up. The heater still sees the old temperature.';
   if(time<31)return 'The cooler feed makes less vapor per ton. Watch the top valve start to ease back. Liquid collects below, so the bottom valve opens wider.';
   if(time<46)return 'The rising level opens the bottom valve. The heater is catching up too. Watch the level turn before the outlet flow does.';
   if(time<76)return tune?'Heat overshoots. Extra vapor pushes pressure up. The top valve opens wider while the bottom valve starts backing off.':'More heat makes more vapor. The top valve opens farther. Less oil stays liquid, but the bottom outlet is still draining fast.';
   if(time<107)return tune?'The heater has backed off. Pressure falls and the top valve cuts back again. The feed is still steady.':'The temperature is close to target. The liquid level is still falling, so the bottom valve keeps easing back.';
   if(time<160)return tune?'The latest heat correction reaches the tower. Pressure swings again even though the feed hasn’t changed.':'The level dipped below target. The bottom valve let a little less liquid out so the tower could refill.';
   return tune?'The swings shrink, but the valves are still chasing the heater. Switch to gentler changes at this same second.':'The tower is settling near 48 tons per hour of vapor and 72 of liquid. Together they balance the new 120 coming in.';
  }
  function drawFeed(){
   const series=traces[tune],v=series[time],hot='#a44414',sky='#16649b',sea='#006c5c';
   const white='#fff',x=i=>112+i*236/240;
   const valve=(cx,cy,flow,base,c)=>'<g transform="translate('+cx+' '+cy+')">'+
    '<path d="M-9 -7L9 7V-7L-9 7Z" fill="'+white+'" stroke="'+c+'" stroke-width="2"/>'+
    P('M0 0V-'+(15+Math.round((flow-base)*.35)),c,2)+B(-7,-18-Math.round((flow-base)*.35),14,5,c,2)+'</g>';
   const net=v.feed-v.gas-v.liquid;
   const balance=Math.abs(net)<.05?'Balanced':net>0?'Building up':'Draining';
   let levelHeight=60*v.level/100;
   let svg=B(0,0,360,194,'#eaf3f6',12)
    +P('M178 30V11H212V49H343',sky,v.gas/9)+P('M334 42L343 49L334 56',sky,3)
    +P('M178 167V178H343',sea,v.liquid/14)+P('M334 171L343 178L334 185',sea,3)
    +valve(239,49,v.gas,40,sky)+valve(239,178,v.liquid,60,sea)
    +B(144,20,68,151,ink,25)+B(149,25,58,141,white,20)
    +B(151,28,54,58,'#cde8f5',17)+B(150,142-levelHeight,56,levelHeight+8,'#68cfbb',6)
    +B(156,140,44,23,'#68cfbb',10)+P('M150 112H206',sea,1)
    +T(178,51,'Vapor',sky)+T(178,143,'Liquid',sea)
    +T(299,21,'Vapor out',sky)+T(298,39,v.gas.toFixed(1)+' t/h',sky,'middle',15)
    +T(299,148,'Liquid out',sea)+T(298,167,v.liquid.toFixed(1)+' t/h',sea,'middle',15)
    +T(65,21,'Oil in')+T(65,42,v.feed+' t/h',ink,'middle',17)
    +B(17,57,91,62,ink,10)+B(22,62,81,52,'#fff0da',7)
    +P('M4 74H89V88H37V102H145',hot,v.feed/20)+P('M132 95L141 102L132 109',hot,3)
    +T(67,141,'Heater power',hot)+T(67,163,Math.round(v.heat)+'%',hot,'middle',18)
    +B(19,172,96,6,'#d2dfe4')+B(19,172,96*v.heat/140,6,'#e88336')
    +T(283,83,'Whole tower',ink)+T(283,102,balance,ink)+T(283,121,Math.abs(net).toFixed(1)+' t/h',ink,'middle',15);
   const rows=[['temp','Feed temp',400,.68,hot,fmt(v.temp)],['pressure','Pressure',100,3.8,sky,v.pressure.toFixed(1)+' psi'],['level','Level',50,2.5,sea,v.level.toFixed(1)+'%']];
   rows.forEach(([key,label,goal,scale,col,value],j)=>{
    const y=225+j*51,Y=i=>y-(series[i][key]-goal)*scale;
    svg+=T(6,y-3,label,ink,'start',13)+T(6,y+15,value,col,'start',15)
     +B(108,y-23,246,46,'#eff4f7',5)+'<path d="M112 '+y+'h236" stroke="#7b919e" stroke-dasharray="4 3"/>'
     +P(series.map((_,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+Y(i).toFixed(1)).join(''),col,2.4)
     +P('M'+x(time)+' '+(y-22)+'v44',ink,1.4)+C(x(time),Y(time),4,col);
   });
   svg+=T(112,366,'0 s')+T(230,366,'120 s')+T(348,366,'240 s',ink,'end');
   find('#towerFeed').innerHTML=wrap57(svg,371,'feed');
   find('#towerTime').value=time;
   find('#towerClock').textContent=time+' s';
   find('#towerResult').textContent=caption();
   find('#towerPlay').textContent=timer!==null?'Pause':time===240?'Replay':'Play';
   find('#towerNext').textContent=time===240?'Start over':'Next change';
   find('#towerTime').setAttribute('aria-valuetext',time+' seconds, '+v.feed+' tons per hour in, heater '+Math.round(v.heat)+' percent, '+rows.map(row=>row[1]+' '+row[5]).join(', ')+', vapor '+v.gas.toFixed(1)+' and liquid '+v.liquid.toFixed(1)+' tons per hour out, '+balance+' '+Math.abs(net).toFixed(1)+' tons per hour');
   plant.querySelectorAll('[data-tune]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.tune===tune)));
  }
  function stopFeed(){clearInterval(timer);timer=null}
  function seekFeed(t){stopFeed();time=t;drawFeed()}
  plant.querySelectorAll('[data-tune]').forEach(b=>b.onclick=()=>{tune=+b.dataset.tune;seekFeed(time)});
  find('#towerStart').onclick=()=>seekFeed(0);
  find('#towerNext').onclick=()=>seekFeed(steps.find(t=>t>time)??0);
  find('#towerTime').oninput=e=>seekFeed(+e.target.value);
  find('#towerPlay').onclick=()=>{
   if(timer!==null)return seekFeed(time);
   if(time===240)time=0;
   timer=setInterval(()=>{time++;if(time===240)stopFeed();drawFeed()},100);
   drawFeed();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)seekFeed(time)});
  unitRenders592.push(drawFeed);
  drawFeed();
 }
}

function changeUnits592(f){
 fahrenheit592=f;
 document.querySelectorAll('[data-shower-unit]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.showerUnit==='F')===f)));
 document.querySelectorAll('[data-reading592]').forEach(e=>e.textContent=reading592(+e.dataset.reading592));
 document.querySelectorAll('[data-delta592]').forEach(e=>e.textContent=delta592(+e.dataset.delta592));
 unitRenders592.forEach(render=>render());
}
if(typeof document!=='undefined'&&document.querySelector('#checks60')){
 document.querySelectorAll('[data-shower-unit]').forEach(b=>b.onclick=()=>changeUnits592(b.dataset.showerUnit==='F'));
 changeUnits592(true);
}
