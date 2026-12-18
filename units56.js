// Instrument art uses local coordinates. All moving targets still belong to the game.
const UnitArt = (() => {
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
 function scene(id){
  const steel='url(#steel'+id+')', tubing='url(#tube'+id+')';
  const pipe=(d,cls='')=>`<path d="${d}" stroke="#173955" stroke-width="11"/><path d="${d}" stroke="#f68b35" stroke-width="7"/><path d="${d}" stroke="#fff4ab" stroke-width="2.5" class="${cls}"/>`;
  const rail=(x,y,w)=>`<g transform="translate(${x} ${y})"><path stroke="#25475a" stroke-width="5" d="M-2 0h${w+4}"/><path stroke="#ffac32" stroke-width="2" d="M0 -2v-12h${w}v12M0 -8h${w}${repeat(Math.floor(w/14),i=>'M'+(14*i)+' -14v12')}"/></g>`;
  const vessel=(x,y,w,h)=>`<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="${w*.42}" fill="${steel}" stroke="#203f57" stroke-width="2"/>${[.18,.7,.83].map(k=>'<rect x="-3" y="'+h*k+'" width="'+(w+6)+'" height="5" fill="'+steel+'" stroke="#324d64"/>').join('')}${rail(-5,h*.7,w+10)}</g>`;
  return `<svg aria-hidden="true" class="plant56" viewBox="0 0 360 300" fill="none" stroke-linejoin="round">
  <defs><linearGradient id="steel${id}"><stop stop-color="#53728a"/><stop offset=".18" stop-color="#bad3df"/><stop offset=".38" stop-color="#fff"/><stop offset=".75" stop-color="#96b0c0"/><stop offset="1" stop-color="#365369"/></linearGradient>
  <linearGradient id="tube${id}" x2="0" y2="1"><stop stop-color="#eaffff"/><stop offset=".45" stop-color="#91aaba"/><stop offset="1" stop-color="#29415a"/></linearGradient></defs>
  <circle cx="273" cy="55" r="36" fill="#ffefb8"/>
  <path fill="#fff" opacity=".7" d="M-20 52q8-18 27-15q24-41 60-7q20-5 37 22ZM232 94q7-19 30-12q31-39 57-6q31-5 48 18Z"/>
  <g opacity=".3" fill="#34658a">${repeat(16,i=>`<path transform="translate(${i*24} ${145+i*43%95})" d="M0 154V0h3v-25h5V0h3v55h12v99ZM-3 12h17v4H-3Z"/>`)}</g>
  <path fill="#608195" d="M0 266h360v40H0z"/><path stroke="#cadfe8" stroke-width="3" d="M0 274h360M0 285h360"/>
  ${id==='coke'?`
  <path d="M12 269V144H48V269M278 58h57v212M281 117h58M285 186h61" stroke="#415973" stroke-width="5"/>
  ${vessel(12,81,46,159)}${vessel(296,50,39,200)}
  ${pipe('M180 53V18H315V50','vapor56')}
  ${pipe('M0 255H74V227H119','feed56')}
  ${pipe('M74 255V212H57','swap56')}
  <rect x="101" y="32" width="158" height="222" rx="42" fill="${steel}" stroke="#213f58" stroke-width="3"/>
  ${rail(90,58,180)}${rail(90,240,180)}
  <path stroke="#294760" stroke-width="5" d="M99 64v205M261 64v205M270 60v208M285 60v208"/>
  <path stroke="#e88b25" stroke-width="3" d="${repeat(20,i=>'M268 '+(65+10*i)+'h19')}"/>
  <path d="M124 242l30 26h52l30-26Z" fill="${steel}" stroke="#224057" stroke-width="3"/>
  <path d="M107 272h146l-11 23H118Z" fill="#162c40" stroke="#718da2" stroke-width="4"/>
  <g fill="#17364e"><rect x="4" y="128" width="62" height="21" rx="5"/><rect x="284" y="85" width="71" height="21" rx="5"/></g>
  <g font-size="11" font-weight="bold" text-anchor="middle" fill="white"><text x="35" y="142">Drum B</text><text x="319" y="99">Vapors</text></g>`:
  id==='vac'?`
  ${pipe('M180 55V17H310V96','extract56')}
  <rect x="211" y="6" width="66" height="23" rx="9" fill="${tubing}" stroke="#134363" stroke-width="2"/>
  <path stroke="#147f9c" stroke-width="3" d="M221 7v21m9-21v21m9-21v21m9-21v21m9-21v21m9-21v21"/>
  <circle cx="310" cy="89" r="20" fill="${steel}" stroke="#284661" stroke-width="4"/><path fill="#176983" d="M299 75l24 14-24 14Z"/>
  ${pipe('M0 240H90','resid56')}${pipe('M202 271V292H360')}
  <rect x="61" y="32" width="238" height="247" rx="44" fill="${steel}" stroke="#20384a" stroke-width="3"/>
  ${rail(48,64,264)}${rail(48,264,264)}
  <path stroke="#405975" stroke-width="4" d="M38 65v201M50 65v201${repeat(19,i=>'M37 '+(71+10*i)+'h15')}"/>
  ${vessel(314,161,29,105)}`:
  `${vessel(11,52,44,210)}${pipe('M7 231H110V167')}${pipe('M304 246H349V80H281')}`}</svg>`;
 }
 function flight(parent,x,y,dx,dy,kind,duration){
  const el=document.createElement('i');
  el.className='fx56 '+kind;
  el.style.left=x+'px';el.style.top=y+'px';parent.append(el);
  el.animate([{opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale(.26) rotate(145deg)',opacity:.3}],{duration,easing:'ease-in'}).onfinish=()=>el.remove();
 }
 function chip(body,drum){
  const box=drum.parentElement;
  for(let i=0;i<4;i++)flight(box,drum.offsetLeft+body.position.x,drum.offsetTop+body.position.y, (70-body.position.x)*.64+i*7-10,226-body.position.y,'chip56',360+i*60);
 }
 function meter(p,n){
  const panel=document.querySelector('#alky-system');
  panel.style.setProperty('--quality',Math.max(0,(p-80)*5)+'%');
  panel.style.setProperty('--shade',p<85?'#ff624a':p<90?'#ffb42f':'#5df0bf');
  panel.querySelectorAll('.slot56').forEach((e,i)=>e.classList.toggle('made56',i<n));
 }
 return {scene,flight,chip,meter};
})();
