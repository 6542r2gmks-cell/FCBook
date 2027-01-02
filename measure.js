// Optional tags require adult permission. US daily totals have no cross-page identity.
(()=>{
'use strict';
const id='G-9HQSSELPK5', key='fcstats';
const live=location.protocol==='https:'&&['www.fuelingcuriosity.com','fuelingcuriosity.com'].includes(location.hostname);
const question=document.currentScript?.hasAttribute('data-question')===true;
const resourcePage=document.currentScript?.hasAttribute('data-resource');
const resource=resourcePage&&
 /^\/(educators|activities|teacher-guide|coloring|activity-pack)\.html$/.test(location.pathname);
const game=document.body.classList.contains('run');
let classroom=new URLSearchParams(location.search).get('educator')==='1';
function isSchool(){
 try{return classroom||document.body.classList.contains('school50')||localStorage.getItem('rr50.class')==='1'}catch{return true}
}
const blocked=()=>isSchool()||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1';
const events=new Set(['amazon_hero','amazon_sample','amazon_author','game_link','preview_open','preview_page','pdf_coloring','pdf_pack','pdf_guide','class_link','bulk_link','quote_email','quote_draft','plan_used','plan_print','quote_submitted','sponsorship_pdf','bn_click']);
const settings=document.querySelector('.settings'),panel=document.createElement('dialog');
panel.id='choiceDialog';panel.setAttribute('aria-label','Visitor choices');document.body.append(panel);
let frame=null,adult=false,limited=false,expiryTimer;
const adsId='AW-18046036427', destination=adsId+'/WzU9CJiQ7JEcEMvTgp1D';
const bookOrigin=['delivery','distillation','game'].includes(new URLSearchParams(location.search).get('from'))?'game':'site';
const homepage=!game&&['/','/index.html'].includes(location.pathname);
const amazon=new Set(['amazon_hero','amazon_sample','amazon_author']);
let ads=false,sent=false;
const marketing=homepage||(!game&&/\/(schools|sponsor)\.html$/.test(location.pathname));
const sessionKey='fc.measure.525';
const questionKey='fc.questions.701';
function questionChoice(value){
 try{
  if(value)sessionStorage.setItem(questionKey,JSON.stringify({value,until:Date.now()+1800000}));
  else sessionStorage.removeItem(questionKey);
 }catch{}
}
function beacon(){
 if(document.querySelector('script[data-cf-beacon],script[src*="static.cloudflareinsights.com/beacon"]'))return;
 const tag=document.createElement('script');
 tag.src='https://static.cloudflareinsights.com/beacon.min.js';
 tag.referrerPolicy='no-referrer';
 tag.dataset.cfBeacon=JSON.stringify({token:'2d3b93d2de72410d838d7f106685c4e6',spa:false});
 document.head.append(tag);
}
let measuringQuestion=false;
function remember(value){
 try{
  if(!value||value==='limited'||value==='off')questionChoice(null);
  if(!value)sessionStorage.removeItem(sessionKey);
  else sessionStorage.setItem(sessionKey,JSON.stringify({value,until:Date.now()+1800000}));
 }catch{}
}
function previous(){
 try{
  const p=JSON.parse(sessionStorage.getItem(sessionKey));
  if(p?.until>Date.now()&&['off','stats','both','limited'].includes(p.value))return p.value;
 }catch{}
 return '';
}

// Separate from the optional analytics session. No identifier or journey history.
const practicePage=game&&new URLSearchParams(location.search).has('mission');
const tally=(()=>{
 const path=location.pathname;
 const page=homepage?(bookOrigin==='game'?'game_home':'home'):
   game?(practicePage?'practice':'game'):
   resource||question||marketing?path.slice(1).replace(/\.html$/,''):'';
 const optOut=()=>{try{return localStorage.getItem('fc.noCounts')==='1'}catch{return true}};
 let halted=false;
 const denied=()=>halted||blocked()||optOut()||previous()==='limited';
 const noop=()=>{};
 if(!page||location.origin!=='https://fuelingcuriosity.com'||denied())return noop;
 // A fixed first-party request checks US eligibility before any events leave the browser.
 const options={mode:'same-origin',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store'};
 const eligibility=fetch('/api/count',{...options,headers:{'X-FC-Count':'1'}})
   .then(r=>r.status===204,()=>false);
 const sent=new Set();
 function count(action){
   if(denied()||sent.has(action))return;
   sent.add(action);
   eligibility.then(ok=>{
    if(!ok||denied())return;
    fetch('/api/count',{...options,method:'POST',keepalive:true,headers:{'X-FC-Count':'1','Content-Type':'text/plain'},body:page+':'+action}).catch(noop);
   });
 }
 function view(){if(document.visibilityState==='visible'){count('view');document.removeEventListener('visibilitychange',view)}}
 document.addEventListener('visibilitychange',view);view();
 window.addEventListener('fc-stop-counts',()=>{halted=true});
 document.addEventListener('click',event=>{
   const link=event.target.closest('a[href]');
   if(!link||link.origin!==location.origin)return;
   if(resource){
     const pdf={'/educator-guide.pdf':'pdf_guide','/refinery-coloring-book.pdf':'pdf_coloring',
       '/fueling-curiosity-stem-activity-pack.pdf':'pdf_pack','/classroom-sponsorship.pdf':'sponsorship_pdf'}[link.pathname];
     if(pdf)count(pdf);
     if(link.pathname==='/schools.html')count('bulk_link');
   }
   if(link.hash==='#book'&&['/','/index.html'].includes(link.pathname))count('book_link');
   if(!game&&link.pathname==='/game.html'&&!link.search.includes('educator=1'))count('game_link');
   if(question&&link.pathname==='/educator-guide.pdf')count('pdf_guide');
   if(homepage&&link.pathname==='/schools.html')count('bulk_link');
 },true);
 if(homepage&&'IntersectionObserver' in window){
   const reader=document.querySelector('.reader');
   if(reader){
    const watch=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting&&e.intersectionRatio>=0.25)){count('preview_read');watch.disconnect()}
    },{threshold:0.25});
    watch.observe(reader);
   }
 }
 return count;
})();
// Resource pages never initialize third-party tags or cookie controls.
if(resourcePage){panel.remove();return}

function landing(path,allowAds){
 const u=new URL(location.origin+path),incoming=new URLSearchParams(location.search);
 const source=incoming.get('utm_source')?.toLowerCase();
 if(source==='citgo'){
   u.searchParams.set('utm_source','citgo');u.searchParams.set('utm_medium','email');u.searchParams.set('utm_campaign','employee_newsletter');
 }else if(source==='google'&&incoming.get('utm_medium')==='cpc'){
   u.searchParams.set('utm_source','google');u.searchParams.set('utm_medium','cpc');
   for(const name of ['utm_campaign','utm_content','adgroupid']){
    const v=incoming.get(name);if(v&&/^\d{1,24}$/.test(v))u.searchParams.set(name,v);
   }
 }
 if(allowAds)for(const name of ['gclid','wbraid','gbraid','gad_campaignid','gad_source']){
    const v=incoming.get(name);if(v&&/^[A-Za-z0-9_.~-]{1,512}$/.test(v))u.searchParams.set(name,v);
 }
 return u;
}
function purge(){
 try{for(const item of document.cookie.split(';')){
 const name=item.trim().split('=')[0];
 if(name.startsWith(key+'_')||name.startsWith('_gcl_'))
 for(const scope of ['', '; Domain=fuelingcuriosity.com','; Domain='+location.hostname])
 document.cookie=name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax'+scope;
 }}catch{}
}

function stop(leaving=false){
 clearTimeout(expiryTimer);
 if(question&&measuringQuestion&&!leaving){questionChoice(null);location.reload();return}
 const wasAds=ads;
 if(frame){
  frame.contentWindow['ga-disable-'+id]=true;
  if(wasAds)window['ga-disable-'+adsId]=true;
  if(!homepage)frame.remove();
  frame=null;
  if(!leaving||game)purge();
 }
 ads=false;
 settings.textContent=game?'Adult play statistics':'Analytics choices';
 if(homepage&&!leaving&&window.gtag)location.replace(location.pathname+location.hash);
}
function enable(withAds=false){
 if(!adult||!live||blocked()||frame)return;
 if(marketing){
   let remaining=1800000;
   try{const pref=JSON.parse(sessionStorage.getItem(sessionKey));if(pref)remaining=Math.max(0,pref.until-Date.now())}catch{}
   expiryTimer=setTimeout(()=>{adult=false;stop()},remaining);
 }
 if(question){
   measuringQuestion=true;
   settings.textContent='Analytics on · Turn off';
   beacon();
   return;
 }
 ads=withAds&&homepage;
 const path=game?'/game.html':marketing&&!homepage?location.pathname:'/';
 const url=landing(path,ads);
 if(!url.searchParams.has('utm_source')&&homepage&&new URLSearchParams(location.search).has('gclid')){
   url.searchParams.set('utm_source','google');url.searchParams.set('utm_medium','cpc');
 }
 if(homepage){
  // A normal top-level Google tag can read the click ID from the landing URL.
  const hash=['#book','#resources','#author','#game','#bulk-orders','#reviews-title','#main'].includes(location.hash)?location.hash:'';
  try{history.replaceState(history.state,'',url.href+hash)}catch{ads=false;return}
  frame={contentWindow:window};
 }else{
  frame=document.createElement('iframe');frame.hidden=true;frame.title='Optional statistics';frame.referrerPolicy='no-referrer';
  document.body.append(frame);
 }
 const win=frame.contentWindow,doc=win.document;
 win.dataLayer=[];win.gtag=function(){win.dataLayer.push(arguments)};
 const g=win.gtag;
 win['ga-disable-'+id]=false;
 if(ads)win['ga-disable-'+adsId]=false;
 g('consent','default',{ad_storage:ads?'granted':'denied',ad_user_data:ads?'granted':'denied',ad_personalization:'denied',analytics_storage:'granted'});
 g('js',new Date());
 const params={page_location:url.href,page_referrer:'',page_title:game?'The Great Refinery Run':path==='/'?'Fueling Curiosity':'Bulk orders'};
 for(const [field,k] of [['campaign_source','utm_source'],['campaign_medium','utm_medium'],['campaign_name','utm_campaign'],['campaign_content','utm_content']]){
   if(url.searchParams.has(k))params[field]=url.searchParams.get(k);
 }
 const common={...params,send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:'none',cookie_expires:0,cookie_flags:'SameSite=Lax;Secure'};
 g('config',id,{...common,cookie_prefix:key});
 if(ads)g('config',adsId,common);
 g('event','page_view',{...params,send_to:id});
 if(homepage)beacon();
 if(game)g('event','adult_playtest_start',{send_to:id});
 const tag=doc.createElement('script');tag.async=true;tag.onerror=()=>{if(frame?.contentWindow===win)settings.textContent='Analytics unavailable · Turn off'};tag.referrerPolicy='no-referrer';tag.src='https://www.googletagmanager.com/gtag/js?id='+(ads?adsId:id);doc.head.append(tag);
 settings.textContent=ads?'Analytics and Ads on · Turn off':'Analytics on · Turn off';
}
window.measure=k=>{
 if(marketing&&events.has(k)){
   tally(k);
   if(homepage&&(amazon.has(k)||k==='bn_click'))tally('retailer');
 }
 if(blocked()){if(frame)stop();return}if(!frame||!events.has(k))return;
 const g=frame.contentWindow.gtag;
 if(homepage&&amazon.has(k)){
   g('event','amazon_click',{placement:k.slice(7),book_origin:bookOrigin,send_to:id});
   if(ads&&!sent){
     sent=true;
     g('event','conversion',{send_to:destination});
   }
 }else {
   g('event',k,{send_to:id,...(homepage?{book_origin:bookOrigin}:{})});
   if(['pdf_coloring','pdf_pack','pdf_guide'].includes(k))g('event','educator_resource_click',{resource:k,send_to:id});
 }};
document.addEventListener('click',e=>{const el=e.target.closest('[data-event]');if(el)window.measure(el.dataset.event)},true);
const close=()=>{if(panel.open)panel.close();panel.replaceChildren()};
const banner=document.createElement('aside');
banner.id='fcCookies';banner.setAttribute('aria-label','Cookie choices');
const detail='<a href="privacy.html#counts" target="_blank" rel="noopener">Privacy &amp; count opt-out</a>';
const signup=()=>{panel.innerHTML='<h3>Email updates</h3><p>Subscribe on Mailchimp for occasional book and classroom updates. Unsubscribe anytime.</p><p><a href="https://fuelingcuriosity.us2.list-manage.com/subscribe?u=02e6b77d4f08f66dcd6e46354&amp;id=a5e67c4b9a" target="_blank" rel="noreferrer noopener">Continue to Mailchimp ↗</a></p><button>Close</button>';panel.querySelector('button').onclick=close};
function message(msg){
 panel.innerHTML='<p></p><button>Close</button>';panel.querySelector('p').textContent=msg;
 panel.querySelector('button').onclick=close;
}
function disable(){
 banner.remove();adult=false;remember('off');purge();stop();
}
function choices(root,news=false){
 const inline=root===banner;
 const title=question?'Question page statistics':news?'Email updates':game?'Share adult play statistics?':'Cookie choices';
 const copy=question?'Allow Cloudflare to count question page visits and measure load times in this tab for 30 minutes?':news?'Choose your age group to continue.':game?'Playing yourself? Allow Google Analytics session cookies for this game, including units, routes and retries. Turn off in Pause before sharing.':'US visitors contribute to daily totals without analytics cookies. Allow optional Google Analytics cookies and Cloudflare performance measurement too?';
 root.innerHTML='<h3>'+title+'</h3><p>'+copy+' '+detail+'</p>'+
 (homepage&&!news?'<label class="adOpt"><input type="checkbox"> Also allow Google Ads cookies for Amazon clicks. No personalized ads.</label>':'')+
 '<div class="fcActions"><button type="button" class="fcNo">'+(news?'Cancel':'Decline')+'</button><button type="button" class="fcYes">'+(news?'Continue':'Accept')+'</button></div>';
 root.querySelector('.fcNo').onclick=()=>{if(!news){if(question)questionChoice(null);else disable()}if(!inline)close()};
 const yes=root.querySelector('.fcYes');
 yes.onclick=()=>{
   const paid=!!root.querySelector('.adOpt input:checked');
   const finish=()=>{
     if(news)return signup();
     if(blocked()||!live)return;
     if(question||marketing)questionChoice('yes');
     if(question)expiryTimer=setTimeout(()=>stop(),1800000);
     if(marketing)remember(paid?'both':previous()==='both'&&!homepage?'both':'stats');
     if(inline)banner.remove();else close();
     enable(paid);
   };
   if(adult)return finish();
   root.innerHTML='<h3>Choose your age group</h3><p>Your choice stays on this device. You can use the site without answering.</p><div class="fcActions"><button>Under 13</button><button>13–17</button><button>18+</button></div><button class="fcSkip">Skip</button>';
   root.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
     if(i===2){adult=true;finish();return}
     if(i!==3){limited=true;remember('limited');purge();banner.remove()}
     else if(!news)remember('off');
     if(inline)banner.remove();else close();
   });
   const h=root.querySelector('h3');h.tabIndex=-1;h.focus({preventScroll:true});
 };
}
function show(kind){
 banner.remove();
 if(!panel.open)panel.showModal();
 if(kind==='news'&&ads)return message('Turn off measurement before opening email signup.');
 if(limited||previous()==='limited')return message('Optional features are off. You can still play, read and print.');
 if(isSchool())return message('Educator mode keeps analytics off.');
 if(kind==='news')return adult?signup():choices(panel,true);
 if(blocked()||!live)return message('Analytics is off in this browser or preview.');
 if(measuringQuestion){stop();return}
 if(frame){disable();return message('Optional measurement is off.')}
 choices(panel);
}
settings.hidden=false;settings.onclick=()=>show('stats');
function init(){
 if(!live||blocked()){if(measuringQuestion)stop();if(isSchool()){remember(null);purge()}return}
 const pref=previous();
 if(pref==='limited'){limited=true;if(measuringQuestion)stop();return}
 if(question){
   let pref;
   try{pref=JSON.parse(sessionStorage.getItem(questionKey))}catch{}
   if(pref?.value==='yes'&&pref.until>Date.now()){
     adult=true;enable();
     expiryTimer=setTimeout(()=>stop(),pref.until-Date.now());
   }else if(measuringQuestion)stop();
   return;
 }
 if(game){
   if(new URLSearchParams(location.search).get('playtest')==='1'&&pref!=='off')show('stats');
   return;
 }
 if(!marketing||pref==='off')return;
 if(pref==='stats'||pref==='both'){adult=true;enable(pref==='both');return}
 choices(banner);
 const header=document.querySelector('header');
 if(header)header.after(banner);else document.body.append(banner);
}
window.addEventListener('pagehide',()=>{banner.remove();if(frame)stop(true);adult=false;close()});
window.addEventListener('pageshow',e=>{if(e.persisted){if(homepage&&window.gtag)location.reload();else init()}});
if(game){
 const allowed=new Set('mission_start first_delivery card_saved book_interest run_start level_start map_jump unit_complete unit_certified unit_retry help_open bonus_start bonus_complete select_content level_end game_complete certificate_print_requested'.split(' '));
 const units=new Set('home extraction desalter distillation hydrotreating gasoline jetfuel ulsd logistics pump-swap pipe-xray vac alky reformer fcc coker coker-frac sru heat water control dock transport finale'.split(' '));
 const products=new Set('lpg naphtha jetfuel diesel gasoline resid vtb vgo gasoil truck railcar ship barge pipeline'.split(' '));
 window.fcEvent=(event,unit,item,mode)=>{
  if(['run_start','mission_start','first_delivery','game_complete'].includes(event)){
   if((event==='mission_start')===practicePage)tally(event);
  }
  if(!frame)return;
  if(blocked()){stop();return}
  if(!allowed.has(event)||!units.has(unit))return;
  frame.contentWindow.gtag('event',event,{send_to:id,unit_name:unit,difficulty:mode==='engineer'?'engineer':'explorer',...(products.has(item)?{route_choice:item}:{})});
 };
 window.fcActive=()=>!!frame;
 window.fcStop=disable;
}
window.fcClassChange=on=>{
 classroom=on;
 if(on){window.dispatchEvent(new Event('fc-stop-counts'));adult=false;remember(null);banner.remove();purge();close();stop()}
 settings.hidden=game&&on;
};
window.addEventListener('storage',e=>{if(e.key==='rr50.class'&&e.newValue==='1')window.fcClassChange(true)});
if(game||question)settings.hidden=isSchool();
else if(marketing){
 const news=document.createElement('button');news.textContent='Email updates';news.className='settings';news.onclick=()=>show('news');settings.after(news);
}
init();
})();
