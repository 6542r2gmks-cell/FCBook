(()=>{
const ink='#163952',green='#047769',amber='#cc531c',sky='#cee8f2',gold='#ffb857';
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const rect=(x,y,w,h,c,r=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'"/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const path=(d,c=ink,w=3)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
const txt=(x,y,t,c=ink,size=14)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'" font-weight="700" text-anchor="middle">'+t+'</text>';
function tower(x,y,c=ink){return rect(x-15,y,30,112,c,14)+rect(x-9,y+9,5,93,'#ffffff46')+rep(4,i=>rect(x-22,y+22+i*21,44,4,c))+path('M'+(x+20)+' '+(y+20)+'v90',c,2)}
function illustration(k,i){
let s='';
if(k==='refineries-at-night'){
 s=rect(0,0,340,216,'#0a2441',13)+dot(35,35,14,'#fff1cf')+dot(41,31,13,'#0a2441')+tower(88,59,'#538497')+tower(149,93,'#538497')+rect(14,174,311,12,'#37566f')+
 path('M29 170V109H70M112 138H149V66H179V177M280 175V57','#709db0',7)+path('M197 174Q212 142 202 109H242Q232 142 249 174','#6293a6',6)+
 rep(7,j=>dot(221+Math.sin(j)*10+j*4,100-j*10,10+j,i===1?'#e3f5ffb8':'#7898a559'))+
 rep(4,j=>dot(69,80+j*21,i?2:5,gold)+dot(129,114+j*20,i?2:4,gold))+path('M280 55Q260 40 285 14Q282 30 293 39L280 55',i===2?'#ff893b':'#9a5d39',6)+dot(281,45,5,gold)+
 txt(170,206,['Platforms and stairways','Condensed water droplets','Flame at the flare tip'][i],'white');
}else if(k==='wrong-fuel'){
 s=rect(97,29,146,147,sky,8)+path('M96 174V29H244V174',ink,7)+rect(101,i?91:129,138,30,ink)+rect(155,i?118:158,30,i?58:18,ink)+
 rect(162,9,16,42,amber)+rep(12,j=>dot(110+(j*31)%119,56+j*13%(i?29:64),3,i?amber:green))+
 (i?rep(5,j=>path('M170 50l'+(j*17-34)+' 25',amber,2))+txt(170,202,'Fuel sprays into hot compressed air',ink,13):path('M170 49l-8 15h15l-9 20',amber,5)+txt(170,202,'A spark ignites the air and fuel'))+
 txt(48,49,i?'Injector':'Plug')+path('M78 45H92')+txt(291,111,'Piston')+path('M251 111H259')+txt(170,16,i?'':'');
}else if(k==='refinery-locations'){
 s=rect(0,0,340,216,'#e6f1e8',15)+rect(113,42,112,128,'#fff8e9',14)+tower(162,51)+rect(188,102,23,60,green)+
 path('M24 135H140',amber,6)+path('M208 135H293V95',green,6)+rect(269,58,49,47,ink,8)+rect(273,72,41,22,sky)+
 txt(167,28,'Refinery')+txt(292,39,'Terminal')+txt(271,157,'Fuel →',green)+
 (i?path('M23 135V70H65',amber,6)+rect(55,50,29,39,ink)+txt(56,33,'Oil tanks'):rect(0,45,83,138,'#90d2eb',8)+path('M10 94H75L62 112H24Z',ink,6)+rect(19,70,18,24,ink)+rect(41,83,26,10,amber)+txt(43,30,'Tanker'))+
 txt(166,201,i?'Crude pipeline → refinery → fuel line':'Dock → refinery → fuel line');
}else if(k==='cooking-oil-jet-fuel'){
 s=txt(170,22,['Fat molecule','Oxygen removed','Branched and shorter chains'][i])+rep(3,j=>{
 const y=54+j*44,n=i===2?[7,9,6][j]:10;
 return path('M74 '+y+'h'+((n-1)*21),green,5)+rep(n,a=>dot(74+a*21,y,8,ink))+
 (i===0?path('M42 '+y+'H74',amber,4)+dot(57,y,7,amber):i===2&&j!==1?path('M137 '+y+'v-17',green,4)+dot(137,y-17,7,ink):'')
 })+(i===0?path('M42 54V142',amber,6):i===1?txt(309,97,'H₂O',amber):'')+txt(170,183,['Oxygen-containing links','Hydrogen helps remove oxygen','Branching changes cold behavior'][i],green,13)+txt(170,205,'Molecular sketch • atoms omitted',ink,12);
}else if(k==='refinery-turnaround'){
 s=rect(8,44,156,136,'#e0ebf0')+rect(176,44,156,136,'#e1f1e8')+tower(78,56,i===1?'#8398a3':ink)+tower(252,56)+txt(85,28,'Unit A')+txt(255,28,'Unit B')+
 (i===1?path('M143 167V13H60M64 13V36l4 6 6-5',amber,5)+path('M99 13L143 44',amber)+rect(54,114,49,15,gold):path('M23 159H55M96 159H137',green,6))+
 path('M194 159H232M270 159H318',green,6)+txt(85,202,['Running','Under repair','Starting up'][i],i===1?amber:green)+txt(255,202,'Running',green);
}else{
 s=rep(2,j=>{const x=19+j*158,n=[[4,10],[12,23]][i][j];return txt(x+70,25,j?'Winter blend':'Summer blend')+rect(x,37,141,140,ink,10)+rect(x+4,41,133,132,'#fdfaf2',7)+rect(x+4,121,133,51,'#eeb560')+rep(n,t=>dot(x+14+(t*53)%112,52+(t*19)%61,3.8,green))+txt(x+70,151,'Liquid')})+txt(170,204,'Dots represent vapor • qualitative',ink,13)
}
return '<svg viewBox="0 0 340 218" aria-hidden="true">'+s+'</svg>'
}
document.querySelectorAll('[data-lesson6]').forEach(b=>{
 const buttons=[...b.querySelectorAll('button')],notes=b.querySelectorAll('[data-step6]');
 function pick(i){
 b.querySelector('.scene6').innerHTML=illustration(b.dataset.lesson6,i);
 buttons.forEach((btn,j)=>{btn.setAttribute('aria-pressed',String(i===j));notes[j].hidden=i!==j})
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>pick(i));pick(0);b.querySelector('.switch57').hidden=false
});
const box=document.querySelector('#find6');
if(!box)return;
const rows=JSON.parse(document.querySelector('#index6').textContent);
const field=box.querySelector('input'),status=box.querySelector('output'),list=box.querySelector('ul');
const words=q=>q.toLowerCase().replace(/sulph/g,'sulf').replace(/[^a-z0-9]+/g,' ').trim().split(/ +/).filter(Boolean);
function filter(){
 const keys=words(field.value);list.replaceChildren();const results=[];
 if(keys.length)for(const r of rows){
 const title=words(r.title).join(' '),s=words(r.title+' '+r.keywords+' '+r.summary).join(' ');
 if(keys.every(x=>s.includes(x)))results.push([keys.filter(x=>title.includes(x)).length,r])
 }
 results.sort((a,b)=>b[0]-a[0]);
 for(const [,r] of results){
 const li=document.createElement('li'),a=document.createElement('a'),em=document.createElement('small');
 a.href=r.url;a.textContent=r.title;em.textContent=r.summary;a.append(em);li.append(a);list.append(li)
 }
 status.textContent=!keys.length?'':results.length?results.length+(results.length===1?' result':' results'):'No results. Try “octane”, “sulfur” or “vacuum”.';
 box.querySelector('button').hidden=!field.value;
}
field.oninput=filter;box.querySelector('button').onclick=()=>{field.value='';filter();field.focus()};box.hidden=false;filter()
})();
