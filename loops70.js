/* Illustrative deviation model. One simulated minute per step. */
function refineryTrace(mode){
 const trace=[];
 let level=50, demand=100, command=50, valve=50, temp=600, fuel=100, pressure=60, supply=200, other=600;
 for(let t=0;t<=120;t++){
  const prev=(lag,key)=>trace[Math.max(0,t-lag)]?.[key]??({level:50,flow:100,temp:600}[key]);
  const inlet=t>=10&&t<25?112:100;
  demand=100+(mode==='fast'?2.72:0.42)*(prev(4,'level')-50);
  command+=(demand-(valve*2))*.32;
  if(mode!=='stick'||Math.abs(command-valve)>=5)valve+=.85*(command-valve);
  const flow=2*valve;
  level+=(inlet-flow)/8;
  // Mixed thermal inventory, 400 F inlet. Fuel flow varies with header pressure.
  const factor=Math.sqrt(pressure/60),burn=fuel*factor;
  temp+=(2*burn-prev(4,'flow')*(temp-400)/100)/8;
  other+=(200*factor-(other-400))/8;
  fuel+=.05*(600-prev(2,'temp'));
  pressure+=(supply-burn-100*factor)*.16;
  supply+=(200+4*(60-pressure)-supply)*.2;
  trace.push({t,inlet,level,demand,command,valve,flow,temp,burn,pressure,other});
 }
 return trace
}
if(typeof document!=='undefined')(()=>{
 const q=id=>document.getElementById(id),clock=q('clock70'),play=q('play70');
 const rows=[['inlet','Oil in',98,115],['level','Tank level',44,72],['valve','Valve',42,65],['flow','Oil to A',88,126],['temp','Outlet A',572,620],['burn','Burner A',96,112],['pressure','Fuel psi',56,62],['other','Outlet B',596,601]];
 let a,timer,mode='fast',f=true;
 function deg(v){return (f?v:(v-32)/1.8).toFixed(1)+'°'+(f?'F':'C')}
 function draw(){
  const t=+clock.value,r=a[t],txt=(id,v)=>q(id+'70').textContent=v;
  txt('in',r.inlet+' bbl/min');txt('level',Math.round(r.level)+'%');txt('valve',Math.round(r.valve)+'%');
  txt('a',deg(r.temp));txt('b',deg(r.other));txt('gas',r.pressure.toFixed(1)+' psi');txt('min',t);
  q('water70').setAttribute('height',r.level*.61);q('water70').setAttribute('y',130-r.level*.61);
  q('burn70').setAttribute('transform','translate(201 120) scale(1 '+r.burn/100+')');
  q('other70').setAttribute('transform','translate(298 120) scale(1 '+Math.sqrt(r.pressure/60)+')');
  rows.forEach(([k])=>{
   q('v70'+k).textContent=['temp','other'].includes(k)?deg(r[k]):r[k].toFixed(1)+(['level','valve','burn'].includes(k)?'%':'');
   q('c70'+k).setAttribute('x1',t*2);q('c70'+k).setAttribute('x2',t*2);
  });
  txt('step',t<10?'Both heaters are steady. Only A gets oil from the tank.':t<14?'Extra oil is arriving. The tank level moves before its outlet valve responds.':t<25?'Watch the valve and oil flow. The new flow takes four minutes to reach A.':t<33?'The extra oil has stopped arriving. A is still feeling the earlier change in flow.':t<48?'Look across the shared fuel line. The pressure dip reaches B before its outlet temperature bottoms out.':mode==='stick'?'The incoming flow is steady. The valve still jumps as the gap between request and position grows.':'The inlet is steady again. Trace the smaller swings as the controllers settle.');
 }
 function stop(){clearInterval(timer);timer=null;play.textContent=+clock.value===120?'Replay':'Play'}
 function setup(m){
  stop();mode=m;a=refineryTrace(m);
  document.querySelectorAll('[data-case]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.case===mode)));
  q('rows70').innerHTML=rows.map(([k,name,lo,hi],i)=>{
   const path=key=>a.map((r,j)=>(j?'L':'M')+2*j+' '+(36-32*(r[key]-lo)/(hi-lo)).toFixed(2)).join(' ');
   const color=i<5?'#68e3d8':'#ffbf71';
   return '<div><span>'+name+'<b id="v70'+k+'"></b></span><svg viewBox="0 0 240 40" preserveAspectRatio="none" aria-hidden="true"><rect x="20" width="30" height="40" fill="#ffffff13"/><path d="M120 0V40" stroke="#466172"/><path d="'+path(k)+'" fill="none" stroke="'+color+'" stroke-width="2"/>'+(k==='valve'?'<path d="'+path('command')+'" stroke="white" stroke-dasharray="3 3" fill="none"/>':'')+'<line id="c70'+k+'" y1="0" y2="40" stroke="white"/></svg></div>'
  }).join('');
  const max=k=>Math.max(...a.map(r=>r[k]));
  q('case70').textContent=({fast:'Holding level tight sends the surge downstream.',buffer:'The tank takes a bigger swing so A sees less change.',stick:'The dashed request moves before the valve breaks free.'})[mode]+' Peak level '+Math.round(max('level'))+'% · Peak flow '+max('flow').toFixed(1)+' bbl/min.';
  draw()
 }
 clock.oninput=()=>{stop();draw()};
 play.onclick=()=>{if(timer)return stop();if(+clock.value===120)clock.value=0;play.textContent='Pause';draw();timer=setInterval(()=>{clock.value=+clock.value+1;draw();if(+clock.value>=120)stop()},160)};
 document.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>setup(b.dataset.case));
 function units(useF){f=useF;q('unit70').textContent=f?'°F':'°C';draw()}
 q('unit70').onclick=()=>{changeUnits592(!f);units(!f)};
 document.querySelectorAll('[data-shower-unit]').forEach(b=>b.addEventListener('click',()=>units(b.dataset.showerUnit==='F')));
 setup(mode);q('panel70').hidden=false;
})();
