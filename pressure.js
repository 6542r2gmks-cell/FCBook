(()=>{
 const el=id=>document.getElementById(id);
 const messages=[
  'Tap Add gas. Watch the size of the balloon and the needle on the vessel.',
  'The balloon stretches. The steel vessel stays the same size, but its pressure starts to climb.',
  'The balloon makes room by growing. In the vessel, more gas has to fit in the same space.',
  'The rubber is stretched thin. The vessel still looks the same from the outside. Check the gauge.',
  'Pop! The rubber tears. The vessel is still holding pressure. What will happen when the needle reaches the mark?',
  'The valve opens. Gas flows toward the flare. The little pilot flame ignites the incoming gas.',
  'Vapor is still forming. Just as much is leaving as is being made, so the pressure holds steady.'
 ];
 let step=0;
 function show(){
  const burst=step>=4,open=step>=5;
  el('rubber').style.display=burst?'none':'';
  el('rubber').style.transform='scale('+([.32,.55,.78,1][step]||1)+')';
  el('pop').style.display=burst?'':'none';
  el('needle').style.transform='rotate('+[-65,-43,-18,5,27,45,45][step]+'deg)';
  el('gasDots').innerHTML=Array.from({length:5+Math.min(step,5)*4},(_,i)=>'<circle r="2.6" cx="'+(202+(i*4%7)*10)+'" cy="'+(152+Math.floor(i/7)*10)+'"/>').join('');
  el('pValve').setAttribute('fill',open?'#faab42':'#fff');
  el('lift').setAttribute('transform',open?'translate(0 -7)':'translate(0 0)');
  el('ventLine').setAttribute('stroke',open?'#cc521d':'#8299a8');
  el('burn').setAttribute('transform','translate(325 93) scale('+(open?1:.22)+')');
  el('balloonState').textContent=burst?'Burst':step?'Stretching':'Air inside';
  el('valveState').textContent=open?'Valve open':'Valve shut';
  el('flameState').textContent=open?'Flaring':'Pilot';
  el('pressureNote').textContent=el('pDesc').textContent=messages[step];
  el('stepGas').textContent=step===6?'Try again':step===5?'Keep adding gas':'Add gas';
  el('resetGas').disabled=step===0;
  const detail=el('flare570');
  detail.value=open?2:step?1:0;
  detail.dispatchEvent(new Event('input',{bubbles:true}));
 }
 el('pressureLab').hidden=false;
 el('stepGas').onclick=()=>{step=(step+1)%messages.length;show()};
 el('resetGas').onclick=()=>{step=0;show()};
 show();
})();
