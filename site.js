// Keep old campaign and newsletter fragments working, including tagged URLs.
(()=>{
 const old={'#sneak-peek':'book','#activity-pack':'resources','#about-author':'author'};
 function move(){
  const target=document.getElementById(old[location.hash]);
  if(target){history.replaceState(null,'',location.pathname+location.search+'#'+target.id);target.scrollIntoView()}
 }
 window.addEventListener('hashchange',move);window.addEventListener('load',move);
})();
(()=>{
const $=s=>document.querySelector(s), menu=$('.toggle');
function show(on){menu.setAttribute('aria-expanded',on);$('#nav').classList.toggle('open',on)}
menu.onclick=()=>show(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.toggle,.topics')||e.target.closest('a'))show(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){show(false);menu.focus()}});
const emit=k=>window.measure?.(k);
const reader=$('.reader');
if(reader){
 let i=0,x,y;
 const list=[...reader.querySelectorAll('.sample')],dialog=$('#zoom');
 function flip(d){
 const was=reader.getBoundingClientRect().top;
 i=(i+d+list.length)%list.length;
 list.forEach((el,n)=>{el.hidden=n!==i;el.querySelector('details').open=false});
 $('.pager output').textContent=(i+1)+' of '+list.length;
 if(was<0)reader.scrollIntoView({block:'start'});
 emit('preview_page');
 }
 const sample=new URLSearchParams(location.search).get('sample');
 const requested=['d','b','o','f'].indexOf(sample);
 if(requested>0&&location.hash==='#book')flip(requested);
 $('.pager button').onclick=()=>flip(-1);$('.pager button:last-child').onclick=()=>flip(1);
 reader.addEventListener('keydown',e=>{if(e.key==='ArrowRight')flip(1);if(e.key==='ArrowLeft')flip(-1)});
 reader.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY};
 reader.ontouchend=e=>{const dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>55&&Math.abs(e.changedTouches[0].clientY-y)<40)flip(dx>0?-1:1)};
 for(const item of list)item.querySelector('button').onclick=()=>{
 let img=item.querySelector('img'),big=$('#zoom img');big.src=img.src;big.alt=img.alt;dialog.showModal();dialog.scrollTop=0};
 $('#zoom button').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
}
if($('#quote')){
 const v=id=>$('#'+id).value.trim();
 $('#quote').onsubmit=e=>{
 e.preventDefault();
 const msg=['Hello Taylor,','', 'Please send pricing and shipping information for the following order.','',v('org'),v('use'),v('qty')+' copies of Fueling Curiosity','Ship to '+v('city'),'Needed by '+(v('due')||'a flexible date'),'','Thank you!'].join('\n');
 $('#draft').value=msg;
 $('#mail').href='mailto:hello@fuelingcuriosity.com?subject=Fueling%20Curiosity%20bulk%20quote&body='+encodeURIComponent(msg);
 $('#request').hidden=false;$('#status').textContent='You still need to send your email.';$('#mail').focus();emit('quote_draft');
 };
 $('#quote').oninput=()=>$('#request').hidden=true;
 $('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#draft').value);$('#status').textContent='Copied. Paste into your email to hello@fuelingcuriosity.com.'}catch{$('#draft').select();$('#status').textContent='Copy the selected text to your email.'}};
}
})();

;(()=>{
 const m=document.querySelector('.topics');
 if(!m)return;
 document.addEventListener('click',e=>{if(!m.contains(e.target)||e.target.closest('a'))m.open=false});
 document.addEventListener('focusin',e=>{if(!m.contains(e.target))m.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.open){e.stopImmediatePropagation();m.open=false;m.querySelector('summary').focus()}},true)
})();
