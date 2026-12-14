// Optional, per-page audience measurement. No external requests before an affirmative choice.
(()=>{
'use strict';
const id='G-9HQSSELPK5', key='fcstats';
const live=location.protocol==='https:'&&['www.fuelingcuriosity.com','fuelingcuriosity.com'].includes(location.hostname);
const game=document.body.classList.contains('run');
let classroom=new URLSearchParams(location.search).get('educator')==='1';
function isSchool(){
 try{return classroom||document.body.classList.contains('school50')||localStorage.getItem('rr50.class')==='1'}catch{return true}
}
const blocked=()=>isSchool()||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1';
const events=new Set(['amazon_hero','amazon_sample','amazon_author','game_link','preview_open','preview_page','pdf_coloring','pdf_pack','pdf_guide','class_link','bulk_link','quote_email','quote_draft']);
const settings=document.querySelector('.settings'),panel=document.createElement('dialog');
panel.id='choiceDialog';panel.setAttribute('aria-label','Visitor choices');document.body.append(panel);
let frame=null,adult=false,limited=false;
const adsId='AW-18046036427', destination=adsId+'/WzU9CJiQ7JEcEMvTgp1D';
const homepage=!game&&['/','/index.html'].includes(location.pathname);
const amazon=new Set(['amazon_hero','amazon_sample','amazon_author']);
let ads=false,sent=false;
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
 const wasAds=ads;
 if(frame){
  frame.contentWindow['ga-disable-'+id]=true;
  if(wasAds)window['ga-disable-'+adsId]=true;
  if(!wasAds)frame.remove();
  frame=null;
  purge();
 }
 ads=false;
 settings.textContent=game?'Adult play statistics':'Analytics choices';
 if(wasAds&&!leaving)location.replace(location.pathname+location.hash);
}
function enable(withAds=false){
 if(!adult||!live||blocked()||frame)return;
 ads=withAds&&homepage;
 const path=game?'/game.html':location.pathname.endsWith('schools.html')?'/schools.html':'/';
 const url=landing(path,ads);
 if(ads){
  // A normal top-level Google tag can read the click ID from the landing URL.
  const hash=['#book','#resources','#author','#game'].includes(location.hash)?location.hash:'';
  try{history.replaceState(null,'',url.href+hash)}catch{ads=false;return}
  frame={contentWindow:window};
 }else{
  frame=document.createElement('iframe');frame.hidden=true;frame.title='Optional statistics';frame.referrerPolicy='no-referrer';
  document.body.append(frame);
 }
 const win=frame.contentWindow,doc=win.document;
 win.dataLayer=[];win.gtag=function(){win.dataLayer.push(arguments)};
 const g=win.gtag;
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
 const tag=doc.createElement('script');tag.async=true;tag.referrerPolicy='no-referrer';tag.src='https://www.googletagmanager.com/gtag/js?id='+(ads?adsId:id);doc.head.append(tag);
 settings.textContent=ads?'Analytics and Ads on · Turn off':'Analytics on · Turn off';
}
window.measure=k=>{if(blocked()){if(frame)stop();return}if(!frame||!events.has(k))return;
 const g=frame.contentWindow.gtag;
 if(homepage&&amazon.has(k)){
   g('event','amazon_click',{placement:k.slice(7),send_to:id});
   if(ads&&!sent){
     sent=true;
     g('event','conversion',{send_to:destination,value:1.0,currency:'USD'});
   }
 }else g('event',k,{send_to:id})};
document.addEventListener('click',e=>{const el=e.target.closest('[data-event]');if(el)window.measure(el.dataset.event)},true);
window.addEventListener('pagehide',()=>{if(frame)stop(true);adult=false;panel.close()});
window.addEventListener('pageshow',e=>{if(e.persisted&&window['ga-disable-'+adsId])location.replace(location.pathname+location.hash)});
const close=()=>panel.close();
const choose=()=>{
 panel.innerHTML='<h3>Optional analytics</h3>'+(game?'<p>Only allow if you are playing yourself. Turn off before handing the device to a child. Game statistics include difficulty, units, help, routes and completions. No recordings or player names.</p>':'')+'<p>Google Analytics uses session cookies and browser information to count page views, book clicks and resource use on this page. No ad personalization. Turn off in the footer anytime.</p><p><a href="privacy.html">Privacy details</a></p><div class="buttons"><button class="btn blue" id="no">Keep off</button><button class="btn blue" id="yes">Allow</button></div>';
 if(homepage){
   panel.querySelector('.buttons').insertAdjacentHTML('beforebegin','<label style="font-size:15px;font-weight:400"><input type="checkbox" id="adOK" style="width:auto"> Also allow Google Ads conversion measurement using click IDs and cookies when I click through to Amazon. Optional. No personalized ads.</label>');
   panel.querySelector('#yes').textContent='Allow selected';
   panel.querySelector('#no').textContent='Decline all';
 }
 panel.querySelector('#no').onclick=close;panel.querySelector('#yes').onclick=()=>{const selected=panel.querySelector('#adOK')?.checked===true;close();panel.replaceChildren();enable(selected)};
 panel.querySelector('#no').focus();
};
function check(kind){
 panel.innerHTML='<h3>Visitor choices</h3><p>Enter your birth month and year to check which options apply. These answers stay on this device and are discarded immediately. You can skip this and use all books, activities and games.</p><form autocomplete="off"><label>Birth month<select id="month" required><option value="">Choose month</option>'+Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'">'+new Date(2000,i,1).toLocaleString('en-US',{month:'long'})+'</option>').join('')+'</select></label><label>Birth year<input type="number" inputmode="numeric" min="1900" max="'+new Date().getFullYear()+'" required></label><button class="btn blue">Continue</button> <button class="choice" type="button">Skip</button></form>';
 panel.querySelector('.choice').onclick=close;
 panel.querySelector('form').onsubmit=e=>{
 e.preventDefault();const d=new Date(),y=Number(panel.querySelector('input').value),m=Number(panel.querySelector('select').value);
 adult=(d.getFullYear()-y)*12+d.getMonth()+1-m>216;
 limited=!adult;e.target.reset();show(kind);
 };
}
function show(kind){
 if(!panel.open)panel.showModal();
 let msg='';
 if(kind==='news'&&ads)msg='Turn off measurement before opening the email signup options.';
 else if(kind==='stats'&&frame){stop();msg='Optional analytics is now off.'}
 else if(limited)msg='Analytics is off. You can still read the book preview, play and print every activity.';
 else if(kind==='stats'&&isSchool())msg='Educator mode keeps analytics off.';
 else if(kind==='stats'&&(!live||blocked()))msg=blocked()?'Analytics is off because of your browser privacy settings.':'Analytics is off in this preview. The live site requires permission before loading Google Analytics.';
 else if(!adult)return check(kind);
 else if(kind==='stats')return choose();
 else msg='Subscribe on Mailchimp for occasional book and classroom updates. You can unsubscribe at any time. <p><a href="https://fuelingcuriosity.us2.list-manage.com/subscribe?u=02e6b77d4f08f66dcd6e46354&amp;id=a5e67c4b9a" target="_blank" rel="noreferrer noopener">Continue to Mailchimp ↗</a></p>';
 panel.innerHTML='<h3>Visitor choices</h3><p>'+msg+'</p><button class="btn blue">Close</button>';panel.querySelector('button').onclick=close;panel.querySelector('button').focus();
}
panel.onclose=()=>panel.replaceChildren();
settings.hidden=false;settings.onclick=()=>show('stats');
if(game){
 const allowed=new Set('run_start level_start map_jump unit_complete unit_retry help_open bonus_start bonus_complete select_content level_end'.split(' '));
 const units=new Set('home extraction desalter distillation hydrotreating gasoline jetfuel ulsd logistics pump-swap pipe-xray vac alky reformer fcc coker coker-frac sru heat water control dock transport finale'.split(' '));
 const products=new Set('lpg naphtha jetfuel diesel gasoline resid vtb vgo gasoil truck railcar ship barge pipeline'.split(' '));
 window.fcEvent=(event,unit,item,mode)=>{
  if(!frame)return;
  if(blocked()){stop();return}
  if(!allowed.has(event)||!units.has(unit))return;
  frame.contentWindow.gtag('event',event,{send_to:id,unit_name:unit,difficulty:mode==='engineer'?'engineer':'explorer',...(products.has(item)?{route_choice:item}:{})});
 };
 window.fcActive=()=>!!frame;
 window.fcStop=stop;
}
window.fcClassChange=on=>{
 classroom=on;
 if(on){adult=false;stop();panel.close()}
 settings.hidden=game&&on;
};
window.addEventListener('storage',e=>{if(e.key==='rr50.class'&&e.newValue==='1')window.fcClassChange(true)});
if(game){
 settings.hidden=isSchool();
 if(new URLSearchParams(location.search).get('playtest')==='1'&&!isSchool())window.addEventListener('load',()=>show('stats'),{once:true});
}else{
 const news=document.createElement('button');news.textContent='Email updates';news.className='settings';news.onclick=()=>show('news');settings.before(news);
 if(live&&!blocked()){
  const prompt=document.createElement('div');prompt.className='meter';
  prompt.innerHTML='Optional measurement is off. <button>Review choices</button> · <button>Dismiss</button>';
  prompt.firstElementChild.onclick=()=>{prompt.remove();show('stats')};
  prompt.lastElementChild.onclick=()=>prompt.remove();
  if(homepage)document.querySelector('header').after(prompt);else document.querySelector('#quote')?.before(prompt);
  window.addEventListener('storage',()=>{if(isSchool())prompt.remove()});
  settings.addEventListener('click',()=>prompt.remove());
 }
}
})();
