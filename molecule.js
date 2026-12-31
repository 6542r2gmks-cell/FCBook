(()=>{
 const el=id=>document.getElementById(id);
 const ink='#143b56',teal='#007467',orange='#b7460b';
 const line=([x,y],[a,b],color=ink,w=3)=>`<path d="M${x} ${y}L${a} ${b}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
 const dot=([x,y],r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const txt=(x,y,s,size=14,c=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}">${s}</text>`;
 const sub=n=>n<2?'':String(n).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
 // Derive both the grouped structure and formula from the same bonds.
 function model(n,branches=[],ring=false,doubles=[],oxygen=false,chair=false){
  let points=Array.from({length:n},(_,i)=>ring?[150+56*Math.cos(i*2*Math.PI/n),80+56*Math.sin(i*2*Math.PI/n)]:[150+(i-(n-1)/2)*Math.min(52,254/(n-1)),80+(i%2?14:-14)]);
  if(chair)points=[[39,37],[111,65],[191,47],[260,119],[188,91],[108,109]];
  let edges=points.slice(1).map((_,i)=>[i,i+1]);
  if(ring)edges.push([n-1,0]);
  for(let i of branches){
   let [x,y]=points[i];edges.push([i,points.length]);
   points.push(ring?[x+(x-150)*.93,y+(y-80)*.93]:[x,y+(branches.filter(v=>v===i).length>1&&points.length===n?-47:i%2?46:-46)]);
  }
  let h=points.map((_,i)=>oxygen&&i===n-1?2:4),sticks='';
  edges.forEach(([i,j],k)=>{
   const pair=doubles.includes(k),a=points[i],b=points[j];
   h[i]-=pair?2:1;h[j]-=pair?2:1;
   sticks+=line(a,b,pair?orange:ink,pair?3:5);
   if(pair){
    const shift=([x,y])=>ring?[150+(x-150)*.87,80+(y-80)*.87]:[x,y+7];
    sticks+=line(shift(a),shift(b),orange);
   }
  });
  let color=oxygen?orange:ring?(doubles.length?'#7554a4':teal):branches.length?'#156ba1':doubles.length?orange:ink;
  const groups=points.map(([x,y],i)=>{
   let o=oxygen&&i===n-1;
   return dot([x,y],17,o?orange:color)+txt(x,y+4,(o?'O':'C')+(h[i]?'H'+sub(h[i]):''),13,'white')
  }).join('');
  return {small:sticks+points.map(p=>dot(p,12,color)).join(''),large:sticks+groups,formula:'C'+sub(points.length-Number(oxygen))+'H'+sub(h.reduce((a,b)=>a+b))+(oxygen?'O':'')};
 }
 function choose(id,run){
  const buttons=[...el(id).querySelectorAll('button')];
  buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(t=>t.setAttribute('aria-pressed',t===b));run(i)});
  buttons[0].click();
 }
 if(el('blendLens')){
  const samples=[
   ['n-Octane','Eight carbons in a row. Now tap the forked blue molecule beside it. Watch the formula.',8],
   ['Isooctane','Same eight carbons and eighteen hydrogens as n-octane. Moving three carbons onto branches makes this molecule much better at resisting knock.',5,[1,1,3]],
   ['Cyclohexane','Follow the six CH₂ groups around the ring. Where did the ends of the chain go?',6,[],true],
   ['1-Hexene','Find the two orange lines. That double bond can take on two more hydrogen atoms.',6,[],false,[0]],
   ['Toluene','One CH₃ group sticks out from an aromatic ring. Look for a ring with two of them.',6,[0],true,[0,2,4]],
   ['2-Methylpentane','Five carbons along the main chain and one on a branch. Can you find a straight chain with the same formula?',5,[1]],
   ['n-Heptane','Seven carbons in one chain. This is the zero point on the octane scale. Isooctane is the 100 point.',7],
   ['p-Xylene','Two CH₃ groups sit across the ring from one another. That’s what the p in p-xylene tells us.',6,[0,3],true,[0,2,4]],
   ['Cyclopentane','Count the corners. This ring is one carbon smaller than cyclohexane.',5,[],true],
   ['2-Pentene','The double bond is between the second and third carbons. Compare its formula with cyclopentane.',5,[],false,[1]],
   ['n-Pentane','Five carbons in a row. Pentane evaporates easily, which matters when the weather warms up.',5],
   ['Methylcyclohexane','Six carbons in the ring, one on the side. Compare its hydrogen count with toluene.',6,[0],true],
   ['n-Hexane','Six carbons in a row. Add up the H’s and compare with 1-hexene.',6],
   ['2,3-Dimethylbutane','Two neighboring carbons each carry a branch. Can you find two more molecules with this formula?',4,[1,2]],
   ['Ethanol','The OH on the end contains oxygen. Ethanol is often blended into gasoline at the terminal.',3,[],false,[],true]
  ].map(([name,detail,...args])=>({name,detail,...model(...args)}));
  el('fuelSamples').innerHTML=samples.map(m=>`<button type="button" aria-label="${m.name}"><svg viewBox="0 0 300 160" aria-hidden="true">${m.small}</svg></button>`).join('');
  choose('fuelSamples',i=>{
   const m=samples[i];el('atomView').innerHTML=m.large;
   el('atomTitle').textContent=m.name+' · '+m.formula;el('atomDetail').textContent=m.detail;
  });
  el('blendLens').hidden=false;
 }
 if(el('packing')){
  function tank(x,light,equal){
   const rows=light&&equal?6:5,ht=rows*24,base=190;
   let html=txt(x,18,light?'Gasoline':'Heavy oil',15)+txt(x,36,light?'6.2 lb/gal':'7.44 lb/gal',13,teal);
   html+=`<rect x="${x-64}" y="${base-ht}" width="128" height="${ht}" fill="${light?'#ffe5b3':'#cde1ea'}"/><path d="M${x-65} 42V190H${x+65}V42" fill="none" stroke="${ink}" stroke-width="3"/>`;
   for(let i=0;i<rows;i++){
    const y=base-12-i*24;
    for(let j=0;j<(light?2:1);j++){
     let last;
     for(let k=0;k<(light?5:12);k++){
      const p=[x+(light?(j?32:-32)+(k-2)*11:(k-5.5)*10),y+((k+i*(light?1:0)+j)%2?4:-4)];
      if(last)html+=line(last,p,light?orange:ink,4);
      html+=dot(p,5.1,light?orange:ink);last=p;
     }
    }
   }
   return html+txt(x,211,rows*2+' gal',17)+txt(x,231,!light||equal?'74.4 lb':'62 lb',15,teal);
  }
  choose('packMode',i=>{
   el('packView').innerHTML=tank(78,false,i)+tank(222,true,i)+'<path d="M10 70H290" stroke="#345b6e" stroke-dasharray="4 4" stroke-width="1.5"/>';
   el('packResult').textContent=i?'Now both loads weigh 74.4 pounds. The gasoline reaches 12 gallons. That’s two gallons above the dashed line.':'Both tanks hold 10 gallons. The heavy oil weighs 12.4 pounds more. Now make the weights match.';
  });el('packing').hidden=false;
 }
 if(el('saturate')){
  choose('pairMode',i=>{
   let a=i?model(6,[],true,[0,2,4]):model(6,[],false,[0]);
   let b=i?model(6,[],true,[],false,true):model(6);
   el('beforeH').innerHTML=a.large;el('afterH').innerHTML=b.large;
   el('equation').textContent=a.formula+(i?' + 3 H₂ → ':' + H₂ → ')+b.formula;
   el('hResult').textContent=i?'Benzene takes on six hydrogen atoms and becomes cyclohexane. The flat ring bends into a chair shape. The liquid weighs more and takes up more room.':'Look at the first two carbons. Each picks up one H as the double bond becomes a single bond. That turns 1-hexene into hexane.';
  });el('saturate').hidden=false;
 }
})();
