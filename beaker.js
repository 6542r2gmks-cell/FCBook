(()=>{
 const get=id=>document.getElementById(id);
 const slider=get('scrubH'),button=get('addH'),result=get('hResult');
 const teal='#006b64',ink='#153b58',orange='#ba4209';
 const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>clamp(t)**2*(3-2*clamp(t));
 const polar=(i,r)=>[Math.cos(i*Math.PI/3)*r,Math.sin(i*Math.PI/3)*r];
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const line=(a,b,c,w)=>`<path d="M${a} L${b}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
 const dot=(p,r,c)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${c}"/>`;
 const label=([x,y],text,size)=>`<text x="${x}" y="${y+size*.35}" text-anchor="middle" fill="white" font-size="${size}">${text}</text>`;
 const six=[0,1,2,3,4,5];
 const chair=[[1.24,.50],[.4,.32],[-.4,.69],[-1.24,-.50],[-.4,-.32],[.4,-.69]];
 function ring(t,zoom){
  const r=zoom?31:13, bend=ease((t-.55)/.45);
  const atoms=six.map(i=>mix(polar(i,r),chair[i].map(n=>n*r),bend));
  let bonds='',nodes='';
  for(const i of six){
   const p=atoms[i],j=(i+1)%6,k=Math.floor(i/2),pair=k*2+.5;
   const split=ease((t-.12*k)/.42);
   const start=polar(pair,62),side=polar(pair+1.5,i%2?11:-11);
   const target=mix(polar(i,zoom?55:23),[p[0]+polar(i,zoom?23:10)[0],p[1]+polar(i,zoom?23:10)[1]],bend);
   const h=zoom?mix(start.map((n,a)=>n+side[a]),target,split):target;
   bonds+=line(p,atoms[j],ink,zoom?4:2.3);
   if(zoom&&i%2===0&&split<.38)bonds+=line(h,mix(start.map((n,a)=>n-side[a]),polar(i+1,55),split),orange,3);
   if(zoom||split>.01){
    const attach=zoom?ease((split-.68)/.32):split;
    bonds+=line(p,mix(p,h,attach),orange,zoom?3:1.8);
    nodes+=dot(h,zoom?9:3.4*split,orange)+(zoom?label(h,'H',12):'');
   }
   nodes+=dot(p,zoom?10:3.6,bend>.5?teal:ink)+(zoom?label(p,'CH',10.5):'');
  }
  return bonds+`<circle r="${(zoom?15:6.4)*(1-ease(t/.62))}" fill="none" stroke="${ink}" stroke-width="${zoom?2.7:1.6}"/>`+nodes;
 }
 const field=get('rings');
 const rings=Array.from({length:12},()=>{
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');field.append(g);return g;
 });
 get('scale').innerHTML=Array.from({length:12},(_,i)=>{
  const v=(i+1)*10,y=387-v*1.7;
  return line([v%20?267:258,y],[276,y],ink,1.8)+(v%20?'':`<text x="285" y="${y+4}">${v}</text>`);
 }).join('')+'<text x="285" y="160">mL</text>';
 const states=[result.textContent,'The H₂ pairs split. Watch each orange H find a carbon on the ring.','One ring has become cyclohexane. Watch the other rings pick up hydrogen and spread out.','Count the rings. Still twelve! They each picked up six H atoms, and the liquid rose about 22 mL.'];
 let frame=0,progress=0;
 // Endpoints at 20 °C. Intermediate levels follow the illustrated conversion.
 const gain=100*(.879*84.16/(78.11*.779)-1);
 const order=[8,1,6,10,4,3,11,5,0,9,2,7];
 function draw(t){
  progress=clamp(t);slider.value=Math.round(progress*1000);
  const close=ease(progress/.4);
  get('closeRing').innerHTML=ring(close,true);
  get('ringName').textContent=close===1?'Cyclohexane':close?'Adding H₂':'Benzene';
  get('ringCount').textContent=close===1?'C₆H₁₂':close?'C₆H₆ + 3 H₂':'C₆H₆';
  const stages=order.map(n=>n===0?close:ease((progress-.39-(n-1)*.048)/.13));
  const fraction=stages.reduce((a,b)=>a+b)/12;
  const volume=100+gain*fraction,top=387-1.7*volume;
  get('fluid').setAttribute('y',top);
  get('surface').setAttribute('d',`M19 ${top-3} Q24 ${top} 32 ${top}H262 Q271 ${top} 275 ${top-3}`);
  rings.forEach((g,i)=>{
   const row=Math.floor(i/4),col=i%4;
   const x=147+(col-1.5)*(57+4*fraction)+(row%2?2:-2)+Math.sin(i*13+fraction*3)*2;
   const y=387-(row+.5)*(387-top)/3+Math.cos(i*9+fraction*4)*4;
   g.setAttribute('transform',`translate(${x} ${y}) rotate(${(i*43)%90-45+stages[i]*22})`);
   const key=stages[i].toFixed(2);
   if(g.dataset.phase!==key){g.innerHTML=ring(stages[i],false);g.dataset.phase=key}
  });
  get('levelH').value=Math.round(volume)+' mL';
  slider.setAttribute('aria-valuetext',Math.round(volume)+' milliliters, '+stages.filter(x=>x===1).length+' of 12 rings saturated');
  const msg=states[progress===0?0:progress===1?3:close===1?2:1];
  if(result.textContent!==msg)result.textContent=msg;
  button.textContent=frame?'Pause':progress===1?'Replay':progress?'Continue':'Add hydrogen';
 }
 function stop(){cancelAnimationFrame(frame);frame=0}
 slider.oninput=()=>{stop();draw(+slider.value/1000)};
 get('emptyH').onclick=()=>{stop();draw(0)};
 button.onclick=()=>{
  if(frame){stop();draw(progress);return}
  if(progress===1)progress=0;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){draw(progress < .4 ? .4 : 1);return}
  const start=performance.now()-progress*7200;
  function step(now){
   const t=(now-start)/7200;
   frame=t>=1?0:requestAnimationFrame(step);
   draw(t);
  }
  step(performance.now());
 };
 draw(0);get('saturate').hidden=false;
})();
