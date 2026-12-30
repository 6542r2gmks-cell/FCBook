(()=>{
'use strict';
const $=id=>document.getElementById(id),form=$('quote'),button=form.querySelector('button[type=submit]'),msg=$('quoteStatus');
const draft=form.onsubmit;
const fallback=()=>{button.textContent='Prepare email request';$('reply').required=false;$('replyLabel').hidden=true;form.onsubmit=draft};
fallback();
if(location.origin!=='https://fuelingcuriosity.com')return;
async function enable(){
 try{
  const cfg=await fetch('/api/quote',{cache:'no-store'});
  if(!cfg.ok)return;
  const {sitekey}=await cfg.json();if(!sitekey)return;
  $('spamNote').hidden=false;
  const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.onload=()=>{
   if(!window.turnstile||!$('request').hidden)return;
   let token='';
   const id=turnstile.render('#spam',{sitekey,action:'quote',size:'compact',callback:value=>{token=value},'expired-callback':()=>{token=''},'error-callback':()=>{fallback();return true}});
   $('replyLabel').hidden=false;$('reply').required=true;button.textContent='Send quote request';
   const email=document.createElement('button');email.type='button';email.className='choice wide';email.textContent='Use my email app instead';button.after(email);
   email.onclick=()=>{fallback();email.remove();turnstile.remove(id);form.requestSubmit()};
   form.onsubmit=async e=>{
    e.preventDefault();if(button.disabled)return;
    if(!token){msg.textContent='Complete the spam check or use the email option.';return}
    const details=Object.fromEntries(['org','reply','city','due','use'].map(key=>[key,$(key).value.trim()]));
    details.qty=Number($('qty').value);details.token=token;
    button.disabled=email.disabled=true;msg.textContent='Sending…';
    try{
     const res=await fetch('/api/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(details),signal:AbortSignal.timeout(18000)});
     const data=await res.json();if(!res.ok||!/^FC-[A-F0-9]{8}$/.test(data.ref))throw Error();
     form.hidden=true;form.style.display='none';msg.textContent='Request sent for '+details.qty+' books. Your reference is '+data.ref+'. Taylor will reply by email with pricing and shipping.';
     window.measure?.('quote_submitted');
    }catch{
     msg.textContent='We couldn’t confirm delivery. Your entries are still here. Use the email option to follow up.';
     button.disabled=email.disabled=false;token='';turnstile.reset(id);
    }
   };
  };
  document.head.append(script);
 }catch{fallback()}
}
form.addEventListener('focusin',enable,{once:true});
})();
