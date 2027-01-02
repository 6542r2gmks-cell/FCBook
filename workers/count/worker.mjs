// The route never forwards the request. Store only fixed categories and UTC day totals.
const pages = {
 home:'view game_link book_link preview_open preview_page preview_read amazon_hero amazon_sample amazon_author bn_click retailer pdf_coloring pdf_pack pdf_guide bulk_link class_link',
 game_home:'view game_link book_link preview_open preview_page preview_read amazon_hero amazon_sample amazon_author bn_click retailer pdf_coloring pdf_pack pdf_guide bulk_link class_link',
 schools:'view game_link plan_used plan_print quote_email quote_draft quote_submitted sponsorship_pdf',
 sponsor:'view game_link plan_used plan_print quote_email quote_draft quote_submitted sponsorship_pdf',
 game:'view run_start first_delivery game_complete book_link',
 practice:'view mission_start book_link'
};
for(const page of ['educators','activities','teacher-guide','coloring','activity-pack']){
 pages[page]='view game_link book_link bulk_link pdf_guide';
}
pages.educators+=' pdf_pack pdf_coloring sponsorship_pdf';
pages.coloring+=' pdf_coloring';
pages['activity-pack']+=' pdf_pack';
for(const page of 'barrel-of-oil control-room cooking-oil-jet-fuel cracking crude-trade distillation flight-cost fuel-blending gas-prices gas-pump-shutoff how-fuel-travels how-gasoline-is-made how-refineries-work jet-fuel octane oil-products pipelines process-control refineries-at-night refinery-flares refinery-locations refinery-pipes refinery-power-outage refinery-towers refinery-turnaround summer-winter-gasoline tanker-truck water-treatment wrong-fuel'.split(' '))pages[page]='view book_link game_link pdf_guide';
const valid=new Set(Object.entries(pages).flatMap(([p,actions])=>actions.split(' ').map(a=>p+':'+a)));
const reply=status=>new Response(null,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export default {
 async fetch(request,env){
  const h=request.headers;
  if(request.url!=='https://fuelingcuriosity.com/api/count'||request.cf?.country!=='US'||
    h.get('Sec-Fetch-Site')!=='same-origin'||h.get('X-FC-Count')!=='1'||
    h.get('Sec-GPC')==='1'||h.get('DNT')==='1'||h.has('Cookie')||h.has('Authorization')||h.has('Referer')||
    !env.TOTALS||env.ENABLED!=='yes')return reply(403);
  // Country eligibility only. No page or action is sent in the initial request.
  if(request.method==='GET')return reply(204);
  if(request.method!=='POST'||h.get('Content-Type')!=='text/plain'||
     !/^[1-9][0-9]?$/.test(h.get('Content-Length')||'')||h.has('Content-Encoding'))return reply(400);
  try{
   const code=await request.text();
   if(!valid.has(code))return reply(400);
   const [page,action]=code.split(':');
   await env.TOTALS.prepare('INSERT INTO totals(day,page,action) VALUES(date(?),?,?) ON CONFLICT(day,page,action) DO UPDATE SET n=n+1')
    .bind(new Date().toISOString().slice(0,10),page,action).run();
   return reply(204);
  }catch{return reply(503)}
 },
 async scheduled(event,env){
  await env.TOTALS.prepare("DELETE FROM totals WHERE day < date('now','-365 days')").run();
 }
};
