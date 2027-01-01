
/**
 * The Great Refinery Run — Interactive STEM Game
 * FuelingCuriosity.com
 * * All game functions are namespaced under window.Game
 * to prevent global collisions with analytics or extensions.
 */
window.Game = window.Game || {};
document.addEventListener('DOMContentLoaded', () => {

    /* =========================================
       CONSTANTS
    ========================================= */
    const COLOR_NAVY = '#1a365d';
    /* =========================================
       FRANTIC TAP & ZOOM PREVENTER (Mobile Fix)
    ========================================= */

    // Run-specific clock. Browser timers outside this closure remain untouched.
    const jobs=new Map(), frames=new Map();
    let frozen=false, serial=0, epoch=0, scale=1;
    function schedule(fn, delay=0, repeat=false){
        const id=++serial, job={fn,delay,repeat,left:delay,epoch};
        jobs.set(id,job);
        if(!frozen) arm(id,job);
        return id;
    }
    function arm(id,job){
        job.start=performance.now();
        job.native=window.setTimeout(()=>{
            if(!jobs.has(id)||frozen)return;
            if(!job.repeat)jobs.delete(id);
            else {job.left=job.delay;arm(id,job)}
            job.fn();
        },job.left);
    }
    const setTimeout=(f,d)=>schedule(f,d),setInterval=(f,d)=>schedule(f,d,true);
    function clearTimeout(id){window.clearTimeout(jobs.get(id)?.native);jobs.delete(id)}
    const clearInterval=clearTimeout;
    function requestAnimationFrame(fn){
        const id=++serial;
        const run=t=>{if(frozen){frames.set(id,0);pending.set(id,run);return}
            if(frames.delete(id))fn(t)};
        frames.set(id,window.requestAnimationFrame(run));return id;
    }
    const pending=new Map();
    function cancelAnimationFrame(id){pending.delete(id);window.cancelAnimationFrame(frames.get(id));frames.delete(id)}
    function freeze(on){
        if(frozen===on)return;
        if(on)window.stopPour43?.();
        frozen=on;
        document.body.classList.toggle('frozen',on);
        physicsRunner.enabled=!on;
        for(const [id,j] of jobs){
            if(on){window.clearTimeout(j.native);j.left=Math.max(0,j.left-(performance.now()-j.start))}
            else arm(id,j);
        }
        if(!on){for(const [id,run] of pending)frames.set(id,window.requestAnimationFrame(run));pending.clear()}
        else if(window.ulsdToteIntervals)window.ulsdToteIntervals.forEach(clearInterval);
    }
const options50=new URLSearchParams(location.search);
// Standalone missions are practice. Keep scores and the active route in this document only.
const bonusKeys=['heat','water',null,'control','dock'];
const entryMission=options50.get('mission');
const standaloneMission=!!entryMission&&(bonusKeys.includes(entryMission)||
 [...document.querySelectorAll('.map-grid [data-unit]')].some(b=>b.dataset.unit===entryMission));
let persistent50=true;
try{localStorage.setItem('run.check','ok');localStorage.removeItem('run.check')}catch{persistent50=false;document.body.classList.add('session-only')}
function pref50(key,defaultValue=''){try{return localStorage.getItem('rr50.'+key)??defaultValue}catch{return defaultValue}}
function set50(k,v){try{localStorage.setItem('rr50.'+k,String(v));return true}catch{document.body.classList.add('session-only');return false}}
const slot50=Math.max(1,Math.min(36,parseInt(pref50('player'),10)||1)),prefix50=(location.pathname.includes('/staging/')&&options50.get('educator')==='1'?'classroom54.':'')+(slot50===1?'':'rr50.'+slot50+'.');
// The private test menu launches a separate classroom session.
const privateTest54=location.pathname.includes('/staging/');
let class50=options50.get('educator')==='1'||(!privateTest54&&pref50('class')==='1');
if(class50&&!privateTest54)set50('class',1);
document.body.classList.toggle('school50',class50);

    const ram=new Map();
    const vault={
        getItem(k){k=prefix50+k;let v=ram.get(k);try{if(!standaloneMission)v=v??window.localStorage.getItem(k)}catch{}
            try{const x=JSON.parse(v);return x&&typeof x==='object'&&!Array.isArray(x)?v:null}catch{return null}},
        setItem(k,v){k=prefix50+k;ram.set(k,v);if(standaloneMission)return;try{window.localStorage.setItem(k,v)}catch{document.body.classList.add('session-only')}},
        removeItem(k){k=prefix50+k;ram.delete(k);if(standaloneMission)return;try{window.localStorage.removeItem(k)}catch{}}
    };
    const IS_STAGING_PATH = /(?:\/staging\/|game-next\.html$)/i.test(window.location.pathname);
    const ENABLE_RUNTIME_ASSERTS = IS_STAGING_PATH || /[?&](?:gameDebug|smokeTest)=1(?:&|$)/i.test(window.location.search);

    function debugAssert(condition, message, details = {}) {
        if (!ENABLE_RUNTIME_ASSERTS || condition) return;
        console.error(`[Game Assert] ${message}`, details);
    }

    /* =========================================
       GAME STATE
    ========================================= */
    const state = {
        phase: 0,
        product: null,
        clicks: 0,
        itemsLeft: 5,
        itemsAdded: 0,
        gasProduct: '87summer',
        gasVolumes: { naphtha: 0, butane: 0, reformate: 0, alkylate: 0, fccgasoline: 0 },
        gasGradesCompleted: [],
        gasolineIntroShown: false,
        jetIntroShown: false,
        completedUnits: [],
        jetBatches: [],
        jetBatchIndex: 0,
        jetTankLevel: 0,
        jetTimeLeft: 90,
        jetTimerInterval: null,
        jetScore: 0,
        ulsdTreatments: [],
        ulsdDoses: {},
        ulsdTimerInterval: null,
        uldsdTimeLeft: 60,
        pipeGameState: { timer: null, timeLeft: 45, spotsClamped: 0, activeTool: 'scanner' },
        sruBestScore: 0,
        sruBestTime: 0,
        sruBestRecovered: 0
    };
    let desalterTimeouts = [];
    let sulfurSetupTimeout = null;
    let sulfurSetupToken = 0;
    let vacSetupTimeout = null;
    let vacSetupToken = 0;
    let vacTimeouts = [];
    let vacIntervals = [];
    const DESALTER_TUNING = Object.freeze({
        minSpawnMs: 300,
        maxSpawnMs: 900,
        fastChance: 0.25,
        allowUltraFast: false
    });
    const HYDROTREATING_TUNING = Object.freeze({
        initialSpeedScale: 3.2,
        initialSpeedMin: 2.8,
        initialSpeedMax: 5.6,
        speedUpMultiplier: 1.08,
        maxSpeedScale: 5.4,
        maxSpeedMin: 4.6,
        maxSpeedMax: 6.2,
        antiStuckForce: 0.004
    });

    /* =========================================
       PHYSICS ENGINE (Hybrid DOM-Sync)
    ========================================= */
    // Refinery Run 4 • journey, accessibility and presentation
const $=id=>document.getElementById(id), all=(q,root=document)=>[...root.querySelectorAll(q)];
const book=JSON.parse(vault.getItem('run3')||'{}');
for(const key of ['cuts','trips','grades','route'])if(!Array.isArray(book[key]))book[key]=[];
for(const field of ['engineer50','grades50'])if(!Array.isArray(book[field]))book[field]=[];
if(class50){book.sound=false;book.vibrate=false}
const saveBook=()=>vault.setItem('run3',JSON.stringify(book));
const easy=()=>book.mode!=='engineer'||practice;
let practice=false, tries=0, toastTimer, layoutFrame, audio, mission, fitWatch, stageKey='',guide=false;
const steps=['Extract','Clean','Separate','Process','Test','Deliver'];
const products={lpg:'LPG',naphtha:'Naphtha',resid:'Residue',diesel:'Diesel',jetfuel:'Jet fuel',gasoline:'Gasoline',gasoil:'Gas oil'};
const units={
 '1':[0,'Extraction','Tap the pump to lift crude from the reservoir. Each tap adds a fifth of the tank.'],
 desalter:[1,'Desalter','Water carries dissolved salt. An electric field helps tiny drops join together and settle. Catch salt and water. Tapping oil sends it to wastewater.'],
 '2':[2,'Distillation','Light fractions condense higher up the cooler tower. Heavier fractions collect lower down. Each tray collects a range of boiling points.'],
 '3':[3,'Hydrotreating','Tap the yellow dots. Hydrogen reacts with sulfur compounds to make hydrogen sulfide, which can go to sulfur recovery.'],
 alky:[3,'Alkylation','Small molecules combine into high-octane alkylate. Tap bubbles to combine them. Tap dark drops or drag them to regeneration.'],
 reformer:[3,'Reformer','Rearranging carbon chains can improve octane and release hydrogen. Fire in short bursts to stay in the green.'],
 vac:[3,'Vacuum tower','Lower pressure lets heavy oil boil at a lower temperature. Tap each air bubble to lower the pressure.'],
 coker:[3,'Coker','Heat breaks heavy oil into lighter vapors and solid coke. Once the drum fills, tap or drag along its height to wash the coke away.'],
 'coker-frac':[3,'Coker products','The coker makes vapors and solid coke. Choose a portion of the condensed vapors to follow.'],
 fcc:[3,'Catalytic cracking','The catalyst helps split large molecules into smaller ones. Tap orange feed repeatedly. Tap or drag spent catalyst to remove coke.'],
 'pump-swap':[3,'Pump swap','Watch the flow meter during the handoff. Tap Procedure to see the step numbers.'],
 'pipe-xray':[3,'Pipe inspection','Scan each row, tap the weak spots, then tap the marked spots with the clamp tool. The scanner shows where the pipe wall has thinned.'],
 '4':[4,'Fuel lab','Check each property before shipping. Octane measures resistance to knocking. RVP measures vapor pressure. COA means certificate of analysis.'],
 '5':[5,'Dispatch','Read the clue. Match the road, tracks, water or pipe to the right way to carry fuel.'],
 transport:[5,'On the way','Follow your batch to its destination.'],finale:[5,'Delivered','Explore another route or visit the map to find missing badges.'],
 sru:[3,'Sulfur recovery','Start at low feed. Match the air marker, then adjust the drain to keep the seal near the middle. Sulfur recovery converts hydrogen sulfide into useful sulfur.']
};
const orders=[
 ['truck','A gas station needs fuel. Which one can drive there on a road?','A tanker truck drives on roads and can pull right up to the station.','Look for wheels that drive on roads.','Tanker truck','Drives on roads','9,000 gallons'],
 ['railcar','The fuel depot is beside train tracks. What can roll along those tracks?','A rail car rolls on train tracks. One can carry about three truckloads.','Which one is part of a train?','Rail car','Rolls on train tracks','30,000 gallons'],
 ['barge','A town needs fuel up a shallow river. What can float there?','A flat barge floats in shallow river water and carries many truckloads.','Look for the flat boat that travels on rivers.','River barge','Floats on rivers','1 million gallons'],
 ['ship','The customer is across the ocean. What can sail all the way there?','An ocean tanker sails across deep water with a large cargo of fuel.','Which big ship crosses the ocean?','Ocean tanker','Sails across oceans','10 million gallons'],
 ['pipeline','A terminal needs fuel flowing day and night. What can carry it without stopping for trips?','A pipeline keeps fuel moving through a pipe day and night.','Look for the pipe that can carry fuel nonstop.','Pipeline','Flows day and night','Continuous flow']
];
function scene51(kind,place){
 const id='art51'+place+kind,sea=kind==='ship',river=kind==='barge',rail=kind==='railcar',pipe=kind==='pipeline',wet=river||sea;
 const ref=k=>'url(#'+id+k+')';
 const grad=(k,a,b,c)=>'<linearGradient id="'+id+k+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset=".54" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>';
 const defs=grad('sky',sea?'#79b6d9':'#78c7ec',sea?'#ffdbad':'#cbf0fa','#fff7d1')+grad('tank','#f9ffff','#b8d7e7','#6d9fbb')+grad('green','#6cf0da','#14afa6','#076c76')+grad('water','#52d7d0','#298abd','#13628b');
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const hill='<path fill="#6babb0" d="M-100 80Q-20 20 37 52T152 55T260 48T420 47V100H-100Z"/><path fill="#328477" d="M-100 72Q-20 60 47 70T186 61T430 73V110H-100Z"/>';
 const tankfarm='<g stroke="#27536b" stroke-width="2" fill="'+ref('tank')+'">'+repeat(3,i=>'<path transform="translate('+(i*28)+' '+(i%2*6)+')" d="M0 0v-28l13 -4 13 4V0ZM0 -26h26M0 -19h26"/>')+'</g>';
 const trees=repeat(12,i=>'<g transform="translate('+(i*37-82)+' '+(75+(i%3)*4)+') scale('+(0.58+(i%4)*0.12)+')"><path d="M0 0v-13" stroke="#1e5155" stroke-width="4"/><path d="M-11 -5L0 -36 11 -5Z" fill="#156953"/><path d="M0 -33L10 -6H0" fill="#419c69"/></g>');
 const sky='<rect width="300" height="130" fill="'+ref('sky')+'"/><circle cx="236" cy="31" r="20" fill="#fff3b0"/><g fill="#fff" opacity=".84"><path d="M8 28Q9 20 21 21Q33 1 49 19Q63 15 68 28Z"/><path d="M153 19Q158 11 166 14Q176 1 186 15Q195 12 201 19Z"/></g>';
 const land=sea?'<path d="M0 76H300V95H0Z" fill="#619ab3"/><path d="M33 34q7 -6 14 2q5 -10 14 -6m10 8q5 -4 10 2q3 -7 10 -6" fill="none" stroke="#24465f" stroke-width="2.6"/>':hill+trees;
 const wheels=(xs,y,r)=>xs.map(x=>'<g transform="translate('+x+' '+y+')"><circle r="'+r+'" fill="#132d45"/><circle r="'+r*.57+'" stroke="#48627b" stroke-width="2" fill="#dfe8ea"/><path class="hub51" d="M-4 0H4M0 -4V4" stroke="#425877" stroke-width="2.6"/></g>').join('');
 const line=(d,c,w,extra='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" '+extra+'/>';
 const dark='#102f49',white='#f7ffff',yellow='#ffb42c';
 const truck='<rect x="45" y="77" width="207" height="14" rx="4" fill="#22425c"/><rect x="42" y="37" width="140" height="45" rx="21" fill="'+ref('tank')+'"/><path d="M44 62H180V70H46Z" fill="#038e89" stroke="none"/>'+line('M60 45H163',white,4)+line('M68 38V80M153 38V80','#44637b',3)+'<path d="M89 37V31H111V37M128 37V31H146V37" fill="#618798"/><path d="M190 88V35Q191 27 198 27H216Q222 27 226 37L236 59L254 66V88Z" fill="#ff852f"/><path d="M201 38H220L229 58H201Z" fill="#1b5773"/>'+line('M205 42H217L222 54','#8adbff',3)+line('M185 38V76',dark,4)+'<path d="M235 72h20v8h-20Z" fill="#fff6a4"/><path d="M242 86h17v7h-17Z" fill="#afc8d3"/>'+line('M203 67h9',dark,3)+wheels([71,98,173,222],91,12);
 const train='<rect x="22" y="78" width="254" height="10" rx="2" fill="#35516c"/><rect x="29" y="37" width="144" height="45" rx="21" fill="'+ref('green')+'"/>'+line('M49 44h101','#b7ffe5',4)+line('M58 38v42m86 -42v42M87 37V26H115V37M94 39V82M109 39V82M94 49H109M94 59H109M94 69H109',dark,3)+'<path d="M183 81V48H215V30H253L262 54L275 61V81Z" fill="#ffb42c"/><path d="M209 30h49V24h-49Z" fill="#283a54"/><path d="M225 37H249L254 52H225Z" fill="#16577c"/>'+line('M185 68H274','#d64a31',8)+line('M190 56h19m26 -18v14',dark,3)+'<path d="M252 88L268 80L282 97H254Z" fill="#6a849e"/>'+wheels([47,68,137,158,200,222,248],93,9);
 const tug='<path fill="#f8f6e8" d="M27 80V49H64V80M33 48V34H62V48"/><path d="M31 34H66M43 33V23M33 57H56M38 41H57" stroke-width="5"/><path d="M17 75H85L78 96H30Z" fill="#f05832"/><path d="M86 80H281L263 99H91Z" fill="#194761"/><path d="M95 80V66H261V80Z" fill="#ffbc39"/>'+line('M103 74H252','#fff49d',4)+line('M112 65V58H245V66M139 58V66M210 58V66',dark,3)+repeat(4,i=>'<circle cx="'+(105+i*47)+'" cy="88" r="6" fill="#102e42" stroke="#7aa9b3"/>');
 const vessel='<path d="M39 70V36H84V70M33 36V23H90V36ZM63 23V12M48 17h29" fill="#fffcec"/>'+line('M39 29h45M45 44h31M45 54h31','#1e5071',5,'stroke-dasharray="7 4"')+'<path d="M96 68V49H239V68H96Z" fill="#dbebec"/>'+line('M104 58H233','#eeb34c',6)+line('M114 50V42H223V50M140 43V66M199 43V66M253 63V32M244 36H263',dark,3)+'<path d="M16 65H228L244 54H287L262 102H48Z" fill="#163e5c"/><path d="M36 87H271L262 102H48Z" fill="#f25b3f" stroke="none"/>'+line('M52 74H205','#ffdd86',4,'stroke-dasharray="6 8"')+'<circle cx="259" cy="68" r="5" fill="#d3eff6"/>';
 let ground='',front='',cargo='';
 if(pipe){
  ground='<path d="M0 64H300V130H0Z" fill="#b26d42"/><path d="M0 64H300V76H0Z" fill="#f0bf7e"/>'+line('M0 64H300','#6da949',8)+'<g transform="translate(204 61)">'+tankfarm+'</g><g transform="translate(12 61)">'+tankfarm+'</g>';
  const d='M44 56V84Q44 99 59 99H241Q256 99 256 84V56';
  front=line(d,dark,26)+line(d,'#89b8ca',20)+line(d,'#0f5b6b',13)+line(d,'#ffb632',8,'stroke-dasharray="23 13" class="oil51"')+line('M82 85V113M90 85V113M206 85V113M214 85V113M150 88V46',dark,5)+'<circle cx="150" cy="44" r="17" fill="#ec613c" stroke="'+dark+'" stroke-width="4"/>'+line('M150 30V58M136 44H164','#fff5c1',4);
 }else if(wet){
  ground='<rect y="76" width="300" height="56" fill="'+ref('water')+'"/>';
  cargo=sea?vessel:tug;
  front=line('M-60 102q10 -6 20 0'+('t20 0'.repeat(22)), '#ddffff',4,'class="waves51"')+line('M-60 116H390','#78deda',4,'stroke-dasharray="22 10 7 8" class="waves51"');
 }else{
  cargo=rail?train:truck;
  ground='<path fill="#88b354" d="M0 77H300V130H0Z"/><path d="M0 94H300V130H0Z" fill="'+(rail?'#a78b77':'#456179')+'"/>';
  ground+=rail?line('M-80 113H390','#5e4237',16,'stroke-dasharray="10 14" class="ties51"')+line('M0 104H300M0 120H300',dark,5):line('M-80 116H380','#fff2ac',5,'stroke-dasharray="29 19" class="ties51"');
 }
 return '<svg class="freight51 '+kind+'51" viewBox="0 0 300 130" aria-hidden="true" preserveAspectRatio="xMidYMid meet"><defs>'+defs+'</defs>'+sky+'<g class="hills51">'+land+'</g>'+ground+'<g class="ride51"><g stroke="'+dark+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="'+(wet?'float51':'')+'">'+cargo+'</g></g>'+front+'</svg>';
}

function orderCard(el){
 const clue=el.querySelector('p');
 clue.textContent=mission[1];
 $('phase5-title').textContent='Deliver the fuel';
 all('.transport-btn',el).forEach((button,i)=>{
   const o=orders[i];
   button.querySelector('.transport-emoji').innerHTML=scene51(o[0],'card');
   button.querySelector('.transport-label').textContent=o[4];
   const detail=button.querySelector('.transport-detail');detail.textContent=o[5];if(!easy()){const capacity=document.createElement('strong');capacity.textContent=o[6];detail.append(' ',capacity)}
   button.classList.remove('hint42');
 });
 $('readOrder42').onclick=()=>say(mission[1]+' Tap one choice. '+orders.map(x=>x[4]+'. '+x[5]).join('. '));
}
// Use one set of instructions for mission cards, the help menu and narration.
const learned = new Set(Array.isArray(book.lessons) ? book.lessons : []);
let requiredLesson = false;
const missionKey=()=>state.phase==='4'?state.product:state.phase;
function howTo(){
 const slow=easy();
 if(state.phase==='fcc'&&!$('fcc-frac').classList.contains('hidden'))return ['FCC fractionator','Tap a tray with an arrow to continue.','Slurry oil is the heavy oil drawn from the bottom. It can carry tiny bits of catalyst. Follow LPG, gasoline or diesel to continue.','Product','Next unit'];
 if(state.phase==='vac'&&!$('vac-choices').classList.contains('hidden'))return ['Choose a product','Tap a tray to follow its path.','Lighter products leave higher in the tower. Follow the arrows to choose your next unit.','Tray','Next unit'];
 const pages={
  '1':['Extraction','Fill the crude tank.','Tap the pump, tank or orange button five times.','Pump','Full tank'],
  desalter:['Desalter','Keep the oil clean for 8 seconds.','Tap salt and water. Let black oil pass.','Tap oil and it goes to wastewater. Two oil taps or three missed salt or water drops end your round.','Salt + water','Tap'],
  '2':slow?["Distillation", "Compare three feeds in the tower.", "Tap light crude, heavy crude or a half-and-half blend. Watch how many barrels reach each tray.", "Light crude gives more naphtha. Heavy crude leaves more residue. Tap any tray to follow its product.", "Choose crude", "Tap a tray"]:["Distillation", "Fill all five draws with one thousand barrels.", "Drag the slider or tap plus or minus to change the share of light crude. Heavy crude fills the rest.", "Match the target on each tray. If a draw is short, another has too much. When all five match, tap a tray to continue.", "Blend crude", "Match all five"],
  '3':['Hydrotreating','Remove all 7 sulfur particles.','Tap each yellow S to send in two hydrogen atoms. Watch H₂S gas rise, then send the fuel to processing.','Yellow sulfur','Tap'],
  'pump-swap':['Pump swap','Keep the flow green as you switch from A to B.',slow?'Follow each gold outline. Tap Procedure to add step numbers.':'Tap Procedure to put step numbers on the controls. Watch the flow and vibration indicators.','The motor tells you the pump is spinning. The flow meter tells you how much liquid is moving.','Pump A','Pump B'],
  'pipe-xray':['Pipe X-ray','Find and repair 3 weak spots in 45 seconds.','Drag or tap the scanner along each pipe. Tap a weak spot to mark it.','Choose Pipe Clamp. Tap each mark again to repair it.','Scan & mark','Clamp'],
  alky:['Alkylation','Make 5 alkylate molecules.','Tap bubbles to combine them. Tap dark drops or drag them to Acid Regen.','Keep purity above 80%. Clear dark drops before they build up.','Dark drop','Acid Regen'],
  reformer:['Catalytic reformer','Complete 3 reactions.','Tap Fire Furnace to heat the molecules. The temperature falls between taps.','Reach the green band to start each 7-second reaction. Finish inside it for the best result.','Tap for heat','Green band'],
  vac:['Vacuum tower','Lower the pressure.','Tap the air bubbles until the tower is clear.','Air bubbles','Lower pressure'],
  coker:['Coker','Clear all the solid coke.','Watch the drum fill first. Cleaning unlocks at 100%.','Tap at different heights for bursts of water or drag up and down to sweep the drum.','Fill drum','Wash coke'],
  'coker-frac':['Coker fractionator','Follow a product from the coker.','Tap LPG, naphtha or diesel to clean it. Send heavy gas oil to the FCC, or explore solid coke and return to the tower.','Product','Next unit'],
  fcc:['Catalytic cracking','Split 5 large orange molecules.', 'Tap each orange molecule '+(slow?'twice':'three times')+'. Tap black catalyst or drag it to the regenerator.','Air burns coke off the catalyst. The hot catalyst flows back to the reactor. Keep activity above zero.','Orange feed','Smaller fuels'],
  gasoline:['Gasoline blending','Pass two different grades to unlock shipping.','Pick a grade. Tap ingredient tanks to add 10 parts. Keep octane at or above the minimum and vapor pressure (RVP) at or below the limit.',slow?'Follow the gold outline for a recipe. Send the mix to the lab, then switch grades.':'Build your own mix or tap Recipe for help. Send it to the lab, then change grades.','10 parts','Test blend'],
  jetfuel:['Jet fuel inspection','Clear four batches for the airport in '+(slow?120:90)+' seconds.','You sign the fuel release. Compare all five readings with the limits. Divert a batch to slop if even one fails.','A bad approval restarts the tank. A correct rejection costs 2 seconds of handling time. Rejecting good fuel costs 5 seconds.','5 checks','Approve or reject'],
  diesel:['Diesel treatment','Treat 1,000 L of ultra-low sulfur diesel in '+(slow?90:60)+' seconds.','Each additive has a job. One 5 mL measuring spoon in this whole batch is just 5 parts per million by volume. Hold to pump, then tap to finish.','Over by more than 20% costs extra. Above twice the target fails. Release and tap Lab Check.','Tap or hold','Lab Check'],
  '5':['Fuel delivery','Which ride fits the customer’s clue?',mission?.[1]||'Read the order.','Tap one choice. If it fits, tap Send delivery. If it does not, use the hint and try again.','Read the clue','Pick a ride'],
  sru:['Sulfur recovery','Recover yellow sulfur for 30 seconds.','Begin with Low feed. Slide Air to the red mark. Use the plus and minus buttons for small changes.','Keep the yellow level near 50%. High? Tap Drain +. Low? Tap Drain −.','Match air','Balance drain'],
  transport:['In transit','Watch your shipment arrive.','Your delivery summary opens automatically.','Fuel','Customer'],
  finale:['Run complete','Choose another unit or open the map.','Complete all 16 units to print your V-804 Explorer certificate.','Map','Certificate']
 };
 return pages[missionKey()]||pages['1'];
}
function directions(live=true){
 const key=missionKey(), text=howTo().slice(0,-2).join(' ');
 if(!live)return text;
 const status={
  '1':'pump-btn',desalter:'desalter-status','3':'cleaning-text','pump-swap':'pump-feedback-body',
  'pipe-xray':'pxray-score',alky:'alky-progress',reformer:'rfm-status',vac:'vac-status',coker:'coker-status',
  gasoline:'vol-total-display',diesel:'ulsd-timer',jetfuel:'jet-timer',sru:'sru-strip-status'
 }[key];
 const extra=key==='gasoline'?'Current grade '+GAS_PRODUCTS[state.gasProduct]?.label+'. Octane at least '+$('spec-octane')?.innerText+'. R V P at most '+$('spec-rvp')?.innerText+'. ':key==='diesel'?state.ulsdTreatments.map(t=>t.name+' target '+t.target+' '+t.unit).join('. '):'';
 return text+' '+extra+' '+($(status)?.innerText||'');
}
function badgeMode(){
 $('levelMode').textContent=practice?'Practice':easy()?'Explorer':'Engineer';
}
function lesson(review=false){if(review)track('help_open');
 const key=missionKey(),copy=howTo(),tag=key+'-'+book.mode;
 const first=!learned.has(tag), timed=['desalter','pump-swap','pipe-xray','alky','reformer','vac','coker','fcc','jetfuel','diesel','sru'].includes(key);
 if(!review&&['1','5'].includes(key))return;
 if(!review&&(!first&&!timed||['0','transport','finale'].includes(key)))return;
 requiredLesson=!review;
 const jet=key==='jetfuel'&&!review&&first;
 const sulfur=key==='sru'&&easy()&&!book.sruWalkthrough&&!review;
 const check=key==='2'&&easy()&&!book.quiz&&!review;
 const demo=copy.slice(-2);
 const block='<div class="demo" aria-hidden="true"><b>'+demo[0]+'</b><span>➜</span><b>'+demo[1]+'</b></div>';
 openPanel('lesson',copy[0],'<div class="lesson"><div class="eyebrow">'+(review?'How to play':timed?'Timer paused':'Your mission')+' · '+$('levelMode').textContent+'</div><h3>'+copy[1]+'</h3>'+block+'<ol>'+copy.slice(2,-2).map(t=>'<li>'+t+'</li>').join('')+'</ol><div id="sample"></div><div class="lessonActions"><button id="narrate"><span aria-hidden="true">🔊</span> Read to me</button><button id="ready">'+(review?'Back to game':first?'I’m ready':'Play now')+'</button></div></div>');
 $('resume').hidden=true;
 const ready=$('ready'),sample=$('sample');

 ready.disabled=jet||sulfur;
 let extra='';
 $('narrate').onclick=()=>say(copy.slice(0,-2).join('. ')+' '+extra);
 function respond(msg,ok){$('response').textContent=msg;extra=msg;ready.disabled=!ok;if(ok)tone(740)}
 if(jet){
  extra='Practice. The flash point must be at least 100 degrees Fahrenheit. The batch reads 95. Approve or reject?';
  sample.innerHTML='<strong>Shift handover · sample 01</strong><p>Four checks passed. Flash point must be ≥ 100°F. This batch reads <b>95°F</b>.</p><button id="tryApprove">Approve</button> <button id="tryReject">Reject</button><p id="response" role="status"></p>';
  $('tryApprove').onclick=()=>respond('95 is below 100. Reject this batch.',false);
  $('tryReject').onclick=()=>respond('Diverted. Its vapors can ignite at a lower temperature than allowed.',true);
 }
 if(check){
  extra='Where do light gases leave the tower? The cool top or the hot bottom?';
  sample.innerHTML='<strong>Where do light gases leave the tower?</strong><p><button id="topAnswer">Cool top</button> <button id="baseAnswer">Hot bottom</button></p><p id="response" role="status"></p>';
  $('topAnswer').onclick=()=>{book.quiz=true;respond('Yes! Lighter gases rise to the cooler top.',true)};
  $('baseAnswer').onclick=()=>respond('Heavy residue collects at the bottom. Try the cooler end.',true);
 }
 if(sulfur){
  extra='Practice step one. Select Low feed.';
  sample.innerHTML='<strong>1 · Select Low feed</strong><p><button id="trialLow">Low</button> <button id="trialHigh">High</button></p><p id="response" role="status"></p>';
  $('trialHigh').onclick=()=>respond('Try Low first for a steadier start.',false);
  $('trialLow').onclick=()=>{
   extra='Step two. Adjust air from 40 to 60 percent.';
   sample.innerHTML='<strong>2 · Match air to 60%</strong><div><button id="trialMinus">− 5</button> <output id="airVal">40%</output> <button id="trialPlus">+ 5</button></div><input aria-label="Practice air" type="range" step="5" value="40" id="practiceAir"><p id="response" role="status"></p>';
   const a=$('practiceAir');
   a.oninput=()=>{$('airVal').textContent=a.value+'%';
    if(+a.value!==60){respond(+a.value<60?'Add air.':'Reduce air.',false);return}
    extra='Step three. The seal is at 65 percent and rising. Increase or decrease the drain to bring it back to 50?';
    sample.innerHTML='<strong>3 · The seal is at 65% and rising. Bring it toward 50%.</strong><p><button id="lessDrain">Decrease drain</button> <button id="moreDrain">Increase drain</button></p><p id="response" role="status"></p>';
    $('lessDrain').onclick=()=>respond('A smaller drain lets the level rise. Try increasing it.',false);
    $('moreDrain').onclick=()=>{respond('Balanced! Increase drain when high. Decrease it when low.',true);book.sruWalkthrough=true};
   };
   $('trialMinus').onclick=()=>{a.stepDown();a.oninput()};$('trialPlus').onclick=()=>{a.stepUp();a.oninput()};
  };
 }
 ready.onclick=()=>{
  if(!review){learned.add(tag);book.lessons=[...learned];saveBook()}
  closePanel();
  if(key==='coker-frac')settle47($('coker-frac-container'),document.querySelector('#phase-coker-frac p'));if(!review&&key==='sru')startSruQualification();
 };
 $('panel').scrollTop=0;
 $('narrate').focus({preventScroll:true});
}
function overview(){
 const intro='Choose Explorer for more time and hints, or Engineer for a faster challenge. Both earn the same certificate. Tap five times to pump oil, then follow a product through the refinery. Drag or tap to move materials. Tap the question mark for instructions or use Pause to change difficulty. Deliver fuel to unlock the map. Complete all 16 units across different runs to earn your V-804 certificate.';
 openPanel('overview','How to play','<p>'+intro+'</p><button id="readStart"><span aria-hidden="true">🔊</span> Read to me</button>');
 $('readStart').onclick=()=>say(intro);$('resume').textContent='Back';
}
function showBlendReading(reason){
 const spec=GAS_PRODUCTS[state.gasProduct],blend=calculateBlend(state.gasVolumes);
 if(!spec||blend.total!==10)return;
 const oct=blend.octane<spec.minOctane,limit=oct?spec.minOctane:spec.maxRVP;
 const reading=oct?blend.octane:blend.rvp;
 const angle=x=>180*((x-(oct?60:0))/(oct?45:18)-.5);
 const threshold=angle(limit),needle=angle(reading);
 const tick=(a,length,width,color)=>'<path d="M70 14v'+length+'" transform="rotate('+a+' 70 72)" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
 const dial='<svg viewBox="0 0 140 90" aria-hidden="true"><path d="M10 72a60 60 0 0 1 120 0" fill="none" stroke="#0b233d" stroke-width="16"/>'+
  Array.from({length:61},(_,i)=>{const a=i*3-90;return tick(a,i%5===0?11:7,2,(oct?a>=threshold:a<=threshold)?'#5de0c3':'#ff9856')}).join('')+
  tick(threshold,18,3,'white')+
  '<g class="assayNeedle" style="--start:'+threshold+'deg;--end:'+needle+'deg"><path d="M65 73L70 16L75 73Z" fill="#fff9e6" stroke="#0a2d4b"/><circle cx="70" cy="72" r="7" fill="#ffb258" stroke="#0a2d4b" stroke-width="2"/></g></svg>';
 const [title,body]=reason.split(' — ');
 const split=body?.indexOf('. ');
 if(!body||split<0)return;
 const report=$('panelBody').querySelector('p');
 report.outerHTML='<div class="blendReport"><div class="blendDial" aria-hidden="true">'+dial+'<div><small>'+spec.label+'</small><strong>'+title+'</strong><b>'+reading+(oct?' OCT':' psi')+'</b><span>'+limit+(oct?' minimum':' psi maximum')+'</span></div></div><p><span class="readOnlyBlend">'+reason.slice(0,reason.length-body.length+split+2)+'</span>'+body.slice(split+2)+'</p></div>';
}

let lastMiss='',misses=0;
function retryLab(reason){
 coach();openPanel('retry','Try the lab again','<p>'+reason+'</p><button id="retryLab">Review and retry</button>');
 requiredLesson=true;$('resume').hidden=true;
 if(tries>=3&&!easy()){
  $('retryLab').textContent='Retry in Engineer';
  $('retryLab').insertAdjacentHTML('afterend',' <button id="tryPractice">Retry with Explorer help</button>');
  $('tryPractice').onclick=()=>{practice=true;closePanel();showPhase('4')};
 }
 $('retryLab').onclick=()=>{closePanel();showPhase('4')};
 if(state.product==='gasoline'){
  showBlendReading(reason);
  misses=lastMiss===state.gasProduct?misses+1:1;lastMiss=state.gasProduct;
  $('retryLab').textContent='Try again';
  $('retryLab').onclick=()=>{closePanel();setupMinigame()};
  if(misses>=2){
   $('retryLab').insertAdjacentHTML('afterend',' <button id="hintRetry" class="lit">See a recipe</button>');
   $('hintRetry').onclick=()=>{closePanel();setupMinigame();showGasRecipePopup()};
  }
 }
}

const mode=val=>{
 book.mode=val==='engineer'?'engineer':'explorer';saveBook();
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===book.mode));
 updateHome50();
 badgeMode();
};

// Allow a near miss on empty space inside a moving target's own playfield.
// Direct hits, touch, modal controls and ambiguous gaps keep their native behavior.
const movingTargets='.desalter-drop,.alky-mol,.alky-tar,.air-molecule,.vac-hole,#sulfur-container .physics-body[data-tap],.fcc-feed-mol,.fcc-cat--spent';
document.addEventListener('pointerdown',e=>{
 if(!e.isTrusted||e.pointerType!=='mouse'||e.button!==0||frozen||document.querySelector('dialog[open],#fun-fact-overlay.active'))return;
 const screen=e.target.closest('.screen.active');
 if(!screen||e.target.closest(movingTargets+',button,a,input,select,[data-tap],[role=button]'))return;
 const hits=[];
 for(const el of screen.querySelectorAll(movingTargets)){
  const r=el.getBoundingClientRect(),style=getComputedStyle(el);
  if(!r.width||!r.height||style.pointerEvents==='none'||style.visibility!=='visible'||+style.opacity<.08||el.classList.contains('drag-mirror'))continue;
  const x=e.clientX,y=e.clientY;
  const d=Math.hypot(Math.max(r.left-x,x-r.right,0),Math.max(r.top-y,y-r.bottom,0));
  if(d>Math.min(18,Math.max(13,(64-Math.min(r.width,r.height))/2)))continue;
  if(!el.parentElement.contains(e.target)||!el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))continue;
  hits.push({el,d});
 }
 hits.sort((a,b)=>a.d-b.d);
 if(!hits.length||hits[1]?.d-hits[0].d<3)return;
 const el=hits[0].el;
 e.preventDefault();e.stopImmediatePropagation();
 if(el.matches('.alky-tar,.fcc-cat--spent'))el.setPointerCapture(e.pointerId);
 el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY,button:0,buttons:1,pointerType:'mouse'}));
},true);

function requestedUnit(){
 const key=options50.get('mission');
 const bonus=bonusKeys.indexOf(key);
 if(key&&bonus>=0)return {textContent:labs45[bonus][0],dataset:{unit:key,bonus}};
 return [...document.querySelectorAll('.map-grid [data-unit]')].find(b=>b.dataset.unit===key);
}
function savePostcard(cargo,method,preview=false){
 const c=document.createElement('canvas');c.width=1200;c.height=680;
 const ctx=c.getContext('2d');
 ctx.fillStyle='#092943';ctx.fillRect(0,0,1200,680);
 ctx.fillStyle='#f7bd57';ctx.fillRect(0,0,1200,14);
 function line(t,x,y,size,color='#f9f6eb'){ctx.fillStyle=color;ctx.font='bold '+size+'px system-ui';ctx.fillText(t,x,y,1080)}
 line('FUELING CURIOSITY     /     THE GREAT REFINERY RUN',60,89,26,'#80e3d9');
 line(preview?'Sample delivery':'Delivery complete!',56,210,87);
 line(cargo+'  •  '+method,62,290,39,'#f7bd57');
 line((preview?6:state.completedUnits.length)+' of 16 units mastered',62,371,42);
 for(let i=0;i<16;i++){
  const h=48+((i*31)%80),x=64+i*44;
  ctx.fillStyle=(preview?i<6:state.completedUnits.includes(V804_UNITS[i].id))?'#60d2bf':'#42617b';
  ctx.fillRect(x,552-h,32,h);ctx.fillRect(x+10,536-h,12,16);ctx.fillRect(x-3,566-h,38,5)
 }
 line('Play your own shift at fuelingcuriosity.com',62,620,27);
 ctx.fillStyle='white';ctx.fillRect(844,310,296,296);ctx.fillStyle='black';
 ["11111110000110100100001111111", "10000010110100100000101000001", "10111010111010111010001011101", "10111010110111000101101011101", "10111010001101001101101011101", "10000010001110100010101000001", "11111110101010101010101111111", "00000000101010000001000000000", "10000010110100000110111001110", "11001100110111110111000110110", "00110111000111110100111010000", "10001100110101011011110101000", "11000011001101001000101100001", "11101001111100010011101110011", "10000010101000011110101111100", "10001001000010000000100110101", "11001010000100010101000001100", "10111100111001111111101110111", "11010111111000010001101011001", "10011000001111001001011110000", "10001011100010100100111110111", "00000000101100110111100011000", "11111110001000011001101011100", "10000010010000100001100010001", "10111010001011111011111111001", "10111010010011111111010101101", "10111010010000111101011111110", "10000010011010010001001001101", "11111110111101110101001110100"].forEach((row,y)=>[...row].forEach((bit,x)=>{if(bit==='1')ctx.fillRect(876+8*x,342+8*y,8,8)}));

 return c.toDataURL('image/png');
}
function card54(cargo,method,demo=false){
 const box=document.createElement('div');box.className='card54';
 const url=savePostcard(cargo,method,demo);
 box.innerHTML='<img alt="Refinery Run achievement card with QR code" /><div><a download="Refinery-Run.png">Save card</a><button type="button">Share</button></div><small>Scan to open the public game</small>';
 box.querySelector('img').src=url;
 const a=box.querySelector('a'),share=box.querySelector('button');a.href=url;
 a.onclick=()=>{if(!demo)track('card_saved',{unit_id:'logistics'})};
 const raw=atob(url.split(',')[1]);
 if(!window.File||!navigator.canShare){share.remove();return box}
 const file=new File([Uint8Array.from(raw,c=>c.charCodeAt(0))],'Refinery-Run.png',{type:'image/png'});
 if(!navigator.canShare?.({files:[file]}))share.remove();
 else share.onclick=async()=>{try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')box.querySelector('small').textContent='Use Save card to keep the image.'}};
 return box;
}
function samples54(){
 openPanel('samples','QR card preview','<p>Example only · No progress earned</p>');
 const out=$('panelBody');if(!class50)out.append(card54('Jet fuel','Tanker truck',true));

 $('resume').textContent='Close';
}
function updateHome50(){
 document.body.classList.toggle('school50',class50);
 $('school50').innerHTML='Educator<span class="long512"> mode</span><span class="short512">s</span>'+(class50?' ✓':'');
 $('school50').setAttribute('aria-pressed',String(class50));
 $('player50').textContent=standaloneMission?'Full game':'Player '+slot50+' ▾';
 $('mode-note').textContent=(class50?'Classroom · ':'')+(book.mode==='engineer'?'Detailed facts':'Short facts')+' · Change in Pause';
}
function schoolPanel50(){
 openPanel('school','Educator mode','<div class="edu50 school51"><button role="switch" id="enable50" aria-checked="'+class50+'">Classroom settings <b>'+(class50?'On':'Off')+'</b></button><p>Turn off analytics, hide outside links and mute sound effects. Listen still works.</p><button id="lesson50">Open 30-minute lesson</button></div>');
 $('resume').textContent='Done';
 $('enable50').onclick=()=>{
  class50=!class50;if(!privateTest54)set50('class',+class50);window.fcClassChange?.(class50);
  for(const field of ['engineer50','grades50'])if(!Array.isArray(book[field]))book[field]=[];
if(class50){book.sound=false;book.vibrate=false;saveBook();stop520()}
  try{const u=new URL(location.href);u.searchParams.delete('educator');history.replaceState(null,'',u.href)}catch{}
  updateHome50();schoolPanel50();$('enable50').focus();
 };
 if(location.protocol==='https:'||location.protocol==='http:'){
   const get=document.createElement('a');get.href='educator-guide.pdf?v=522';get.textContent='Teacher guide & worksheet · PDF';get.className='guide50';get.download='RefineryRun-v522-Educator-Guide.pdf';
   $('lesson50').after(get);
 }

 $('lesson50').onclick=lesson50;
}
function lesson50(){
 openPanel('school','One barrel, many journeys','<div class="edu50"><article id="sheet50"><h2>Where does a barrel go?</h2><b>30 minutes · pairs · one device and paper</b><p>Goal — explain how boiling ranges separate crude oil, then connect a fuel to its customer.</p><h3>1. Predict · 5 min</h3><p>Draw a tower. Mark the hot bottom and cooler top. Where will the most volatile products leave?</p><h3>2. Explore · 15 min</h3><p>Choose Explorer. One partner operates and the other sketches the route. Start at the well, choose a tray and follow the fuel. Switch roles at the lab. Use View route after delivery.</p><h3>3. Compare · 5 min</h3><p>Compare two routes. Which unit separates molecules? Which changes them? Why does the lab test the fuel?</p><h3>4. Exit ticket · 5 min</h3><p>Draw three stops along your route. Name a customer and justify one delivery method. If time runs out, use Just the Facts to finish your drawing.</p><p><b>Extension</b> — Open Map, then Heat recovery. Can two hoses trade places and save heat?</p></article><details><summary>Teacher answer key</summary><p>Lighter fractions tend to leave higher in the tower. Distillation separates by boiling range. Cracking breaks molecules apart. The lab checks the fuel against its intended use. A road tanker can reach a station without a rail connection.</p></details><button id="paper50">Print activity</button><button id="back50">Educator settings</button></div>');
 $('resume').textContent='Done';$('back50').onclick=schoolPanel50;
 $('paper50').onclick=()=>printHere50($('sheet50').outerHTML);
}
function players50(){
 const choices=Array.from({length:36},(_,i)=>{
 const n=i+1;
 let done=0;
 try{done=JSON.parse(localStorage.getItem((i?'rr50.'+n+'.':'')+'refineryRunProgress'))?.completedUnits?.length||0}catch{}
 return '<option value="'+n+'" '+(n===slot50?'selected':'')+'>Player '+n+' · '+Number(done)+'/16 units</option>'
 }).join('');
 openPanel('players','Choose a player','<div class="edu50"><label for="choose50">Current player · '+slot50+'</label><select id="choose50">'+choices+'</select><button id="switch50">Use selected player</button><p>'+ (persistent50?'Each number keeps separate badges and progress in this browser. Switching reloads the game. Numbers are shared, so use a class roster on paper.':'Storage is blocked. Play is available for this session only. Switching players requires browser storage.')+'</p><button id="clear50">Reset Player '+slot50+'</button><div id="confirm50" role="status"></div></div>');
 $('resume').textContent='Close';
 $('switch50').disabled=!persistent50;
 $('switch50').onclick=()=>{
  const id=Number($('choose50').value);
  if(id===slot50)return closePanel();
  if(id>=1&&id<=36&&set50('player',id)){stop520();location.reload()}
  else $('confirm50').textContent='Cannot switch players in this browser.'
 };
 $('choose50').onchange=()=>{$('confirm50').innerHTML='';$('clear50').disabled=+$('choose50').value!==slot50};
 $('clear50').onclick=()=>{
  $('confirm50').innerHTML='<p>Erase only Player '+slot50+'’s badges, progress and bonus stars? This cannot be undone.</p><div class="pair50"><button id="keep50">Keep progress</button><button id="erase50">Erase Player '+slot50+'</button></div>';
  $('keep50').onclick=players50;
  $('erase50').onclick=()=>{vault.removeItem('run3');vault.removeItem('refineryRunProgress');location.reload()};
  $('keep50').focus()
 };
}
function stats50(){
 const any=i=>!!(book.bonus45?.engineer?.[i]||book.bonus45?.explorer?.[i]);
 const ids=[0,1,3,4],stars=ids.filter(any).length,hard=ids.filter(i=>book.bonus45?.engineer?.[i]).length;
 const count=state.completedUnits.length,engineer=V804_UNITS.filter(x=>book.engineer50?.includes(x.id)).length;
 const awards=[['Refinery Explorer',count===16],['Refinery Engineer',engineer===16],['Energy Champion',any(0)],['Environmental Champion',any(1)&&state.completedUnits.includes('sru')],['Logistics Master',any(4)&&book.trips.length===5],['Refinery Expert',engineer===16&&hard===4]];
 return {stars,hard,count,engineer,awards};
}
function record50(id){
 if(!easy()){
  if(id==='gasoline'&&(book.grades50||[]).length<2)return;
  book.engineer50??=[];
  if(!book.engineer50.includes(id)){book.engineer50.push(id);saveBook()}
 }
}
function celebrate50(){
 const {count,stars,engineer,hard}=stats50();
 const tier=engineer===16&&hard===4?'Refinery Expert':count===16&&stars===4?'All 20 challenges complete':'';
 if(!tier||book.fete50===tier)return;
 book.fete50=tier;saveBook();
 const banner=document.createElement('div');banner.className='fete50';banner.setAttribute('role','status');
 banner.innerHTML='<b>★ '+tier+' ★</b><span>16 units · 4 bonus stars</span>';
 (bay.open?bay:$('panel').open?$('panel'):document.body).append(banner);
 window.setTimeout(()=>banner.remove(),3300);
 if(book.sound)[523,659,784,1047].forEach((n,i)=>window.setTimeout(()=>tone(n),160*i));
}
function level50(){
 const s=stats50();
 return '<details class="medals50"><summary>Achievements · '+s.awards.filter(x=>x[1]).length+' / 6</summary>'+s.awards.map(([title,ok],i)=>'<p><b>'+(ok?'★ ':'☆ ')+title+'</b><br>'+[s.count+'/16 main units',s.engineer+'/16 Engineer units','Complete Heat recovery','Complete Wastewater and Sulfur recovery','Deliver all five ways and finish Dock scheduling','Complete 16 units and all four bonus games in Engineer'][i]+'</p>').join('')+'<small>Engineer credit starts in v5.0. Complete two gasoline grades in Engineer. Earlier badges still count for the base certificate.</small></details>';
}

function printHere50(html){
 const sheet=document.createElement('div');sheet.id='print50';sheet.innerHTML=html;
 document.body.append(sheet);
 const dialog=$('panel'),wasOpen=dialog.open;
 if(wasOpen)dialog.close();
 const done=()=>{sheet.remove();if(wasOpen&&!dialog.open)dialog.showModal()};
 window.addEventListener('afterprint',done,{once:true});
 try{window.print()}finally{if(!window.matchMedia('print').matches)done()}
}
function certificate50(){
 if(state.completedUnits.length!==16)return;
 track('certificate_print_requested',{unit_id:'finale'});
 const name=$('v804-name').value.trim()||'Player '+slot50;
 const esc=v=>{const el=document.createElement('span');el.textContent=v;return el.innerHTML};
 const {engineer,stars,hard,awards}=stats50();
 const title=engineer===16?(hard===4?'Refinery Expert':'Refinery Engineer'):$('v804-title').value;
 const day=new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
 const html='<article id="diploma50"><div class="seal50">★ &nbsp; V-804 &nbsp; ★</div><h1>Refinery Explorer Certificate</h1><h2>The Great Refinery Run</h2><p>Presented to</p><div class="name50">'+esc(name)+'</div><h3>'+esc(title)+'</h3><p>Completed all 16 learning units, from crude oil extraction to fuel delivery.</p><div class="numbers50">'+(engineer===16?'Engineer':engineer?'Explorer and Engineer':'Explorer')+' &nbsp; · &nbsp; '+engineer+'/16 Engineer units &nbsp; · &nbsp; '+stars+'/4 bonus units</div><ol>'+V804_UNITS.map(u=>'<li>'+esc(u.label)+'</li>').join('')+'</ol><div class="ribbons50">'+awards.filter(a=>a[1]).map(a=>'★ '+a[0]).join(' &nbsp; ')+'</div><p>'+day+'</p><small>Educational game achievement only. This certificate does not qualify anyone to operate equipment.</small></article>';
 let win;
 try{win=window.open('','_blank')}catch{}
 if(!win){printHere50(html);return}
 try{
 win.document.open();
 win.document.write('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>V-804 Certificate</title><style>'+document.getElementById('paperStyle50').textContent+'</style></head><body><main id="print50" style="display:block">'+html+'</main></body></html>');
 win.document.close();win.focus();
 window.setTimeout(()=>{if(!win.closed)win.print()},280)
 }catch{win.close();printHere50(html)}
}

function collect(k,v){if(!book[k].includes(v))book[k].push(v);saveBook()}
function tone(freq=520){
 if(!book.sound)return;
 try{audio??=new AudioContext();audio.resume();const o=audio.createOscillator(),g=audio.createGain();
 const fx={'1':[125,80],desalter:[720,460],'2':[355,555],fcc:[155,380],coker:[192,91],vac:[420,270],'5':[285,385]}[String(state.phase)];
 if(fx&&freq===400){o.type='triangle';o.frequency.setValueAtTime(fx[0],audio.currentTime);o.frequency.exponentialRampToValueAtTime(fx[1],audio.currentTime+.12)}else o.frequency.value=freq;g.gain.setValueAtTime(.045,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.15);
 o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.16)}catch{}
}
// Prefer higher quality installed English voices. Query on each tap so late-loaded voices work.
function narrationVoice519(synth){
 try{
  const voices=(synth.getVoices?.()||[]).filter(v=>v.localService===true&&/^en([-_]|$)/i.test(v.lang));
  const score=v=>(/premium|enhanced|natural|neural/i.test(v.name)?12:0)+(/^en[-_]US$/i.test(v.lang)?5:0)+(v.default?2:0);
  return voices.sort((a,b)=>score(b)-score(a))[0];
 }catch{return null}
}
function narration519(text){
 return String(text).replace(/🔊/gu,'')
 .replace(/MMBtu\/h/gi,' million B T U per hour').replace(/\bBtu\b/gi,'B T U')
 .replace(/°F/g,' degrees Fahrenheit').replace(/°C/g,' degrees Celsius')
 .replace(/\bgpm\b/gi,'gallons per minute').replace(/\bg\/L\b/g,'grams per liter')
 .replace(/\bppm\b/gi,'parts per million').replace(/\bH[₂2]S\b/g,'hydrogen sulfide')
 .replace(/\bH[₂2]O\b/g,'water').replace(/\bH[₂2]/g,'hydrogen').replace(/\bO[₂2]/g,'oxygen')
 .replace(/\b(FCC|LPG|VGO|SRU|ULSD|API|BTU)\b/g,x=>x.split('').join(' '))
 .replace(/(\d)–(?=\d)/g,'$1 to ').replace(/→/g,', then ').replace(/−\s*(?=\d)/g,' minus ')
 .replace(/\+\s*(?=\d)/g,' plus ').replace(/[ \t]+/g,' ').trim();
}
// Match whole words, ignoring punctuation inserted by the visual layout.
const clips520={"welcome": "Choose Explorer for more time and hints, or Engineer for a faster challenge. Both earn the same certificate. Tap five times to pump oil, then follow a product through the refinery. Drag or tap to move materials. Tap the question mark for instructions or use Pause to change difficulty. Deliver fuel to unlock the map. Complete all 16 units across different runs to earn your V-804 certificate.", "fact-01-basic": "Oil collects in tiny spaces in rock. A pumpjack helps lift it up the well.", "fact-01-more": "Crude can look almost clear, greenish or black. A pumpjack rocks a long rod connected to a downhole pump. Once the oil reaches the surface, buyers care about two different traits. Light or heavy describes density. Sweet or sour describes sulfur. A heavy crude can be sweet!", "fact-02-basic": "Salt leaves with the wash water. Oil that goes with it needs to be separated again.", "fact-02-more": "Salt dissolves in wash water. An electric field helps the droplets merge. In still oil, a drop twice as wide can settle about four times as fast. Refineries can skim free oil from wastewater, but tiny suspended droplets need more treatment.", "fact-03-basic": "Light gases leave near the top of the tower.", "fact-03-more": "Propane and butane can leave as gases, yet a grill cylinder holds mostly liquid propane when filled. Pressure packs the fuel into much less space. As you use vapor, more liquid boils and absorbs heat. That is why a busy grill can leave a cold patch on the cylinder.", "fact-04-basic": "Naphtha can become gasoline or part of a plastic toy.", "fact-04-more": "Two identical barrels of naphtha can end up in completely different places. A reformer can turn one into high-octane gasoline blendstock. A steam cracker can split the other into building blocks such as ethylene, which can become plastic packaging.", "fact-05-basic": "Jet fuel must stay liquid high above the clouds.", "fact-05-more": "Jet A has a freezing point limit of −40 °F, the one temperature where Fahrenheit and Celsius agree. Jet A-1 has a colder limit of −47 °C. The fuel in a wing cools gradually, so the outside air temperature alone cannot tell you how close the fuel is to freezing.", "fact-06-basic": "A gallon of diesel holds more energy than a gallon of gasoline.", "fact-06-more": "A gallon of diesel carries roughly 10% more energy than a gallon of gasoline. Much of the difference comes from density. A gallon of diesel weighs more. Engine efficiency also matters, so the difference in miles per gallon can be larger than the energy difference alone.", "fact-07-basic": "The heaviest oil stays near the bottom of the tower.", "fact-07-more": "Some residue is so thick at room temperature that it barely flows. A vacuum tower can recover more gas oil without breaking molecules apart. A coker goes a step further and deliberately breaks molecules, making smaller products and solid petroleum coke.", "fact-08-basic": "Hydrogen carries sulfur away as a gas called H₂S.", "fact-08-more": "A hydrotreater turns sulfur compounds into hydrogen sulfide. A sulfur recovery unit then converts much of that gas into elemental sulfur. The sulfur can become sulfuric acid used to make phosphate fertilizer. Some of the sulfur removed from a truck’s fuel may help grow its next load of food.", "fact-09-basic": "A pipe can look fine outside and be thinner inside.", "fact-09-more": "Industrial radiography can reveal hidden damage through steel. Ultrasound uses a different trick. It times an echo from the far wall. If the echo returns sooner at the same sound speed, the wall is thinner. Comparing measurements over years helps inspectors estimate how fast metal is being lost.", "fact-10-basic": "A spare pump can keep fuel moving.", "fact-10-more": "A refinery may install two pumps that can each carry the full flow. The spare buys time for repairs. A spinning motor alone does not prove that liquid is moving. Operators also watch flow, pressure and vibration. A rising vibration trend can flag trouble before a pump stops.", "fact-11-basic": "Small molecules can join to make a gasoline ingredient.", "fact-11-more": "An FCC makes small olefins that an alkylation unit can join with isobutane. The resulting branched molecules resist engine knock. Alkylate adds octane with very little sulfur and almost no aromatics or olefins, leaving room for other blend components.", "fact-12-basic": "Changing a molecule’s shape can raise its octane.", "fact-12-more": "A reformer can close a chain of six carbon atoms into a ring and release hydrogen. That gives the refinery two valuable products at once. The liquid raises gasoline octane, and the hydrogen can go to a hydrotreater to help remove sulfur from diesel.", "fact-13-basic": "Heavy oil boils at a lower temperature under less pressure.", "fact-13-more": "Water boils at a lower temperature on a mountain. The same pressure effect lets heavy oil boil in a vacuum tower before extreme heat cracks it. At low pressure, vapor takes up more space. That helps explain why a vacuum tower can look surprisingly wide.", "fact-14-basic": "A coker makes lighter oils and a solid called coke.", "fact-14-more": "A delayed coker heats heavy feed to around 900 °F or more. The furnace supplies heat, but much of the cracking happens later in the drum. Paired drums let one collect coke while the other is cleared. The vapors flow to a fractionator.", "fact-15-basic": "Solid petroleum coke stays in the drum while vapors travel to the tower.", "fact-15-more": "Some petroleum coke is burned as fuel. Selected low-impurity grades can be heated again to make calcined coke for carbon anodes in aluminum smelters. Those anodes are consumed as aluminum is made. A soda can has a surprising connection to the refinery.", "fact-16-basic": "Gasoline from the FCC is one part of a finished blend.", "fact-16-more": "FCC gasoline can be a major share of the gasoline pool. Its olefins contribute octane, but hydrogen used to remove sulfur can also saturate those olefins and lower octane. Selective treatment helps refiners meet a sulfur limit while keeping more octane.", "fact-17-basic": "A catalyst helps split big oil molecules into smaller ones.", "fact-17-more": "The FCC circulates hot, powdery catalyst between two vessels. Coke left on the particles blocks active sites. Burning it off in the regenerator heats the catalyst above 1,000 °F. Those hot particles carry energy back to the riser for the next round of cracking.", "fact-18-basic": "Extra octane in regular gasoline can cost a refinery money.", "fact-18-more": "Extra octane sold at the regular price is called giveaway. Saving just one cent per gallon on a million gallons a day is worth $3.65 million a year. Ethanol adds octane and can also raise vapor pressure at low blends, so refiners plan for it before the terminal adds it.", "fact-19-basic": "A single failed check can stop a jet fuel shipment.", "fact-19-more": "A passing sample only represents the batch it came from. Mixing certified jet fuel with another product in a shared line can change its properties. Terminals separate the mixed portion and check fuel quality again as custody changes hands.", "fact-20-basic": "Some diesel additives work at just a few parts per million.", "fact-20-more": "Ten parts per million by mass means 10 grams of additive in a metric ton of treated fuel. Scale that up to 1,000 metric tons and those tiny doses add up to 10 kilograms. That is why refineries measure even a small stream so carefully.", "fact-21-basic": "Cold flow improver helps chilly diesel pass through a filter.", "fact-21-more": "Cold flow improvers change how wax crystals grow so they can pass through a filter more readily. The fuel can still look cloudy. A filter test and a cloud point test answer different questions.", "fact-22-basic": "Corrosion inhibitor helps protect metal tanks from rust.", "fact-22-more": "Water can settle beneath diesel and touch the bottom of a steel tank. Some corrosion inhibitors form a thin protective film on the metal. The most vulnerable spot may be below thousands of gallons of clean-looking fuel.", "fact-23-basic": "Lubricity additive helps moving parts slide past each other.", "fact-23-more": "Deep hydrotreating removes some naturally lubricating compounds along with sulfur. A lubricity test rubs a small steel ball against a plate in the fuel. The smaller the wear scar, the better the fuel protected those surfaces.", "fact-24-basic": "Static dissipator helps electric charge drain away.", "fact-24-more": "Fuel can pick up electric charge as it passes through a filter. A static dissipator raises conductivity so charge can relax faster. Its effect is measured electrically, even though the treated fuel can look identical.", "fact-25-basic": "Fuel stabilizer helps stored diesel last longer.", "fact-25-more": "Oxygen can slowly turn some fuel molecules into gums and deposits during storage. Stabilizers slow those reactions. A backup generator may sit idle for months, so storage life can matter as much as day-one fuel quality.", "fact-26-basic": "Jet fuel helps cool aircraft parts before it burns.", "fact-26-more": "On its way to the engine, jet fuel can pick up heat from hot engine oil through a metal wall. Heat can also leave deposits inside fuel lines. To check thermal stability, a lab passes fuel over a heated tube and looks for deposits.", "fact-27-basic": "Flash point tells us when fuel vapor can briefly ignite.", "fact-27-more": "The lab looks for a momentary flash in the vapor above a sample when an ignition source is introduced. A small amount of lighter fuel can lower the result even if the batch looks unchanged.", "fact-28-basic": "Cold fuel can grow wax crystals.", "fact-28-more": "In the lab, the sample is cooled until crystals form. The reported freezing point is measured as the last crystals disappear during warming. A more negative result gives more margin on a cold flight.", "fact-29-basic": "Jet fuel can carry sulfur in many different molecules.", "fact-29-more": "A total sulfur result counts sulfur across many different molecules. A separate test can check a particular family called mercaptans. Two samples with the same total sulfur can have very different odors.", "fact-30-basic": "Equal volumes of fuel can weigh different amounts.", "fact-30-more": "Aircraft fuel planning uses mass, while a meter may measure volume. At 0.800 kg per liter, 10,000 liters weigh 8,000 kg. Warmer fuel expands, so the same mass can take up more tank space.", "fact-31-basic": "A smoke point test checks how easily a flame makes soot.", "fact-31-more": "A technician burns a sample in a standard wick lamp and measures the tallest flame that burns without smoking. A higher number means less tendency to form soot. This is why a longer flame can earn a better result.", "fact-32-basic": "87 Summer gasoline gives off less vapor to help keep the air clean.", "fact-32-more": "Sunlight can turn a mix of gasoline vapors and nitrogen oxides into ground-level ozone, a part of smog. Limiting how easily summer gasoline evaporates helps cut the amount of vapor that escapes into the air.", "fact-33-basic": "The 93 in summer premium tells you how well the fuel resists engine knock.", "fact-33-more": "As an engine compresses the fuel and air, part of the fuel mixture can ignite ahead of the advancing flame. The pressure waves that follow cause knock. Higher octane gives engines designed for high compression more resistance to knock.", "fact-34-basic": "87 Winter gasoline helps a cold engine start by making vapor more easily.", "fact-34-more": "On a cold morning, less gasoline turns to vapor. A winter blend helps the engine start by evaporating more easily. When spring arrives, terminals have to plan for the winter fuel still in their tanks as summer shipments arrive.", "fact-35-basic": "The 93 on a U.S. pump is the average of two test scores, even in winter.", "fact-35-more": "Look for (R+M)/2 on a U.S. gasoline pump. R and M stand for two octane tests run under different engine conditions. A research octane of 98 and a motor octane of 88 average to 93. That arithmetic stays the same in every season.", "fact-36-basic": "A refinery can split naphtha into two streams and send them to different machines.", "fact-36-more": "A splitter sorts naphtha by boiling range. Light naphtha can go to an isomerization unit that turns straight chains into branches. Heavier naphtha can go to a reformer that builds rings. Both routes can raise octane.", "fact-37-basic": "Four carbon atoms can form two different kinds of butane.", "fact-37-more": "Normal butane has four carbon atoms in a row. Isobutane has the same atoms arranged like a Y. Refineries can rearrange normal butane into isobutane, then use it to build a high-octane gasoline ingredient called alkylate.", "fact-38-basic": "Reformate can supply an ingredient for a fleece jacket.", "fact-38-more": "Refineries can separate a ring-shaped molecule called paraxylene from reformate. Chemical plants turn it into one of the building blocks of polyester. Manufacturers can spin that polyester into thread or mold it into drink bottles.", "fact-39-basic": "Alkylate raises octane while keeping gasoline from evaporating too easily.", "fact-39-more": "A blender has two jobs on a hot day. Raise octane enough to resist knock and keep vapor pressure low enough to limit evaporation. Alkylate helps with both, leaving room for more volatile ingredients in the same tank.", "fact-40-basic": "Gasoline and a heavier oil can come from the same cracker at the same time.", "fact-40-more": "A catalytic cracker makes a mixture of products in one pass. A tower sorts them as they cool. Gasoline leaves above a heavier fraction called light cycle oil. Even the small gases at the top can become ingredients for another batch of gasoline.", "fact-41-basic": "Trucks bring fuel right to the station.", "fact-41-more": "A 9,000-gallon load represents 600 fill-ups of 15 gallons each. A tanker can carry several grades in separate compartments, so one stop can refill more than one underground tank.", "fact-42-basic": "A pipeline can move fuel day and night.", "fact-42-more": "At 4 miles per hour a batch takes about five days to travel 480 miles. Yet a full pipeline can deliver fuel continuously at the far end. Different products can share the line in sequence, with a small mixed portion between them.", "fact-43-basic": "A river can be a highway for fuel.", "fact-43-more": "A million-gallon barge load would take more than 110 truckloads at 9,000 gallons each. A towboat can push several barges together, but low river levels can limit how much each one carries.", "fact-44-basic": "A train can deliver fuel far inland.", "fact-44-more": "A 30,000-gallon tank car carries more than three 9,000-gallon truckloads. A string of 100 such cars would hold three million gallons. Rail can connect inland terminals that have no direct pipeline between them.", "fact-45-basic": "Tankers can take fuel across oceans.", "fact-45-more": "A cargo of 10 million gallons could supply a million 10-gallon fill-ups. Ships trade in barrels too. At 42 U.S. gallons per barrel that shipment is about 238,000 barrels.", "fact-46-basic": "Fuel travels through a network of storage tanks and routes.", "fact-46-more": "A refinery making 100,000 barrels of product a day has 4.2 million gallons to move. That works out to roughly one 9,000-gallon truck every three minutes, day and night. Large pipelines and ships take much of that load.", "fact-47-basic": "One gallon can travel by several kinds of transport.", "fact-47-more": "Gasoline may travel by pipeline to a terminal, meet ethanol and a brand-specific additive there, then ride a truck to a station. Two trucks loading at the same terminal can leave with different finished recipes.", "unit-extraction": "Extraction. Fill the crude tank. Tap the pump, tank or orange button five times.", "unit-hydrotreating": "Hydrotreating. Remove all 7 sulfur particles. Tap each yellow S to send in two hydrogen atoms. Watch H₂S gas rise, then send the fuel to processing.", "unit-desalter": "Desalter. Keep the oil clean for 8 seconds. Tap salt and water. Let black oil pass. Tap oil and it goes to wastewater. Two oil taps or three missed salt or water drops end your round.", "unit-pump-swap-explorer": "Pump swap. Keep the flow green as you switch from A to B. Follow each gold outline. Tap Procedure to add step numbers. The motor tells you the pump is spinning. The flow meter tells you how much liquid is moving.", "unit-pump-swap-engineer": "Pump swap. Keep the flow green as you switch from A to B. Tap Procedure to put step numbers on the controls. Watch the flow and vibration indicators. The motor tells you the pump is spinning. The flow meter tells you how much liquid is moving.", "unit-pipe-xray": "Pipe X-ray. Find and repair 3 weak spots in 45 seconds. Drag or tap the scanner along each pipe. Tap a weak spot to mark it. Choose Pipe Clamp. Tap each mark again to repair it.", "unit-alky": "Alkylation. Make 5 alkylate molecules. Tap bubbles to combine them. Tap dark drops or drag them to Acid Regen. Keep purity above 80%. Clear dark drops before they build up.", "unit-reformer": "Catalytic reformer. Complete 3 reactions. Tap Fire Furnace to heat the molecules. The temperature falls between taps. Reach the green band to start each 7-second reaction. Finish inside it for the best result.", "unit-vac": "Vacuum tower. Lower the pressure. Tap the air bubbles until the tower is clear.", "unit-coker": "Coker. Clear all the solid coke. Watch the drum fill first. Cleaning unlocks at 100%. Tap at different heights for bursts of water or drag up and down to sweep the drum.", "unit-coker-frac": "Coker fractionator. Follow a product from the coker. Tap LPG, naphtha or diesel to clean it. Send heavy gas oil to the FCC, or explore solid coke and return to the tower.", "unit-fcc-explorer": "Catalytic cracking. Split 5 large orange molecules. Tap each orange molecule twice. Tap black catalyst or drag it to the regenerator. Air burns coke off the catalyst. The hot catalyst flows back to the reactor. Keep activity above zero.", "unit-fcc-engineer": "Catalytic cracking. Split 5 large orange molecules. Tap each orange molecule three times. Tap black catalyst or drag it to the regenerator. Air burns coke off the catalyst. The hot catalyst flows back to the reactor. Keep activity above zero.", "unit-gasoline-explorer": "Gasoline blending. Pass two different grades to unlock shipping. Pick a grade. Tap ingredient tanks to add 10 parts. Keep octane at or above the minimum and vapor pressure (RVP) at or below the limit. Follow the gold outline for a recipe. Send the mix to the lab, then switch grades.", "unit-gasoline-engineer": "Gasoline blending. Pass two different grades to unlock shipping. Pick a grade. Tap ingredient tanks to add 10 parts. Keep octane at or above the minimum and vapor pressure (RVP) at or below the limit. Build your own mix or tap Recipe for help. Send it to the lab, then change grades.", "unit-jetfuel-explorer": "Jet fuel inspection. Clear four batches for the airport in 120 seconds. You sign the fuel release. Compare all five readings with the limits. Divert a batch to slop if even one fails. A bad approval restarts the tank. A correct rejection costs 2 seconds of handling time. Rejecting good fuel costs 5 seconds.", "unit-jetfuel-engineer": "Jet fuel inspection. Clear four batches for the airport in 90 seconds. You sign the fuel release. Compare all five readings with the limits. Divert a batch to slop if even one fails. A bad approval restarts the tank. A correct rejection costs 2 seconds of handling time. Rejecting good fuel costs 5 seconds.", "unit-diesel-explorer": "Diesel treatment. Treat 1,000 L of ultra-low sulfur diesel in 90 seconds. Each additive has a job. One 5 mL measuring spoon in this whole batch is just 5 parts per million by volume. Hold to pump, then tap to finish. Over by more than 20% costs extra. Above twice the target fails. Release and tap Lab Check.", "unit-diesel-engineer": "Diesel treatment. Treat 1,000 L of ultra-low sulfur diesel in 60 seconds. Each additive has a job. One 5 mL measuring spoon in this whole batch is just 5 parts per million by volume. Hold to pump, then tap to finish. Over by more than 20% costs extra. Above twice the target fails. Release and tap Lab Check.", "unit-sru": "Sulfur recovery. Recover yellow sulfur for 30 seconds. Begin with Low feed. Slide Air to the red mark. Use the plus and minus buttons for small changes. Keep the yellow level near 50%. High? Tap Drain +. Low? Tap Drain −.", "unit-transport": "In transit. Watch your shipment arrive. Your delivery summary opens automatically.", "unit-finale": "Run complete. Choose another unit or open the map. Complete all 16 units to print your V-804 Explorer certificate.", "delivery-choices": "Tap one choice. Tanker truck. Drives on roads. Rail car. Rolls on train tracks. River barge. Floats on rivers. Ocean tanker. Sails across oceans. Pipeline. Flows day and night.", "order-truck": "A gas station needs fuel. Which one can drive there on a road?", "answer-truck": "A tanker truck drives on roads and can pull right up to the station.", "hint-truck": "Look for wheels that drive on roads.", "order-railcar": "The fuel depot is beside train tracks. What can roll along those tracks?", "answer-railcar": "A rail car rolls on train tracks. One can carry about three truckloads.", "hint-railcar": "Which one is part of a train?", "order-barge": "A town needs fuel up a shallow river. What can float there?", "answer-barge": "A flat barge floats in shallow river water and carries many truckloads.", "hint-barge": "Look for the flat boat that travels on rivers.", "order-ship": "The customer is across the ocean. What can sail all the way there?", "answer-ship": "An ocean tanker sails across deep water with a large cargo of fuel.", "hint-ship": "Which big ship crosses the ocean?", "order-pipeline": "A terminal needs fuel flowing day and night. What can carry it without stopping for trips?", "answer-pipeline": "A pipeline keeps fuel moving through a pipe day and night.", "hint-pipeline": "Look for the pipe that can carry fuel nonstop.", "order-airport": "A small airport needs jet fuel. Which vehicle can bring it by road?", "answer-airport": "A tanker truck can drive to the airport and unload fuel into a storage tank.", "delivery-intro": "Fuel delivery. Which ride fits the customer’s clue?", "delivery-next": "Tap one choice. If it fits, tap Send delivery. If it does not, use the hint and try again.", "delivery-correct": "Tap Send delivery.", "bonus-heat-recovery": "Heat recovery. Tap a hot stream, then a blue one. A connected pair can swap partners. Try Hint for one move.", "bonus-heat-recovery-fact": "Heat can cross a metal wall while hot oil and cold oil stay apart.", "bonus-heat-recovery-more": "In a counterflow exchanger, the streams travel in opposite directions. The coldest feed meets the coolest part of the hot stream. That keeps heat moving along the exchanger. Recovering 5 MMBtu/h for 8 hours saves 40 million Btu of heating duty.", "bonus-wastewater": "Wastewater. Move one square at a time. Eat every drop without crossing your trail. Reach O₂ to refill. Undo backs up.", "bonus-wastewater-fact": "Bacteria break down some oil left in the water. Filters catch tiny particles.", "bonus-wastewater-more": "Bacteria that use oxygen gather into tiny clumps called flocs. The clumps settle in a quiet tank. Some go back to the aeration tank, carrying a ready supply of microbes to the next batch of wastewater.", "bonus-control-room": "Control room. Tap P1 first. Acknowledge it and move the gold setpoint into the green band. Wait for the blue reading to settle, then tap Check.", "bonus-control-room-fact": "Acknowledging an alarm tells your team you saw it. The reading still needs attention.", "bonus-control-room-more": "One sensor can trigger dozens of alarms if its reading keeps crossing the same limit. Operators call that chatter. A trend graph can reveal that all those messages came from one reading moving back and forth.", "bonus-dock-scheduling": "Dock scheduling. Tap a ship and its first half day, or drag it there. Each box is a morning or afternoon. Fit the entire stay inside the ship’s window. Tap a booked ship to move it.", "bonus-dock-scheduling-fact": "The first ship to arrive can be the second one to load.", "bonus-dock-scheduling-more": "A loaded ship sits deeper in the water. At a shallow port it may need high tide to leave. Giving that ship the berth first can save hours of waiting. The fee for exceeding the time allowed under a charter is called demurrage.", "practice-151": "Practice. The flash point must be at least 100 degrees Fahrenheit. The batch reads 95. Approve or reject?", "practice-152": "95 is below 100. Reject this batch.", "practice-153": "Diverted. Its vapors can ignite at a lower temperature than allowed.", "practice-154": "Where do light gases leave the tower? The cool top or the hot bottom?", "practice-155": "Yes! Lighter gases rise to the cooler top.", "practice-156": "Heavy residue collects at the bottom. Try the cooler end.", "practice-157": "Practice step one. Select Low feed.", "practice-158": "Try Low first for a steadier start.", "practice-159": "Step two. Adjust air from 40 to 60 percent.", "practice-160": "Add air.", "practice-161": "Step three. The seal is at 65 percent and rising. Increase or decrease the drain to bring it back to 50?", "practice-162": "A smaller drain lets the level rise. Try increasing it.", "practice-163": "Balanced! Increase drain when high. Decrease it when low.", "unit-distillation-explorer": "Distillation. Compare three feeds in the tower. Tap light crude, heavy crude or a half-and-half blend. Watch how many barrels reach each tray. Light crude gives more naphtha. Heavy crude leaves more residue. Tap any tray to follow its product.", "unit-distillation-engineer": "Distillation. Fill all five draws with one thousand barrels. Drag the slider or tap plus or minus to change the share of light crude. Heavy crude fills the rest. Match the target on each tray. If a draw is short, another has too much. When all five match, tap a tray to continue.", "closer-look": "A closer look", "practice-reduce": "Reduce air.", "filters": "Turn each pipe until the blue water reaches the next tile. Follow the zigzag to OUT.", "fcc-tower": "FCC fractionator. Tap a tray with an arrow to continue. Slurry oil is the heavy oil drawn from the bottom. It can carry tiny bits of catalyst. Follow LPG, gasoline or diesel to continue.", "vac-tower": "Choose a product. Tap a tray to follow its path. Lighter products leave higher in the tower. Follow the arrows to choose your next unit."},embedded520=/*DATA520*/null;
const words520=t=>String(t).toLowerCase().replace(/[^a-z0-9₂]+/g,' ').trim();
const keys520=Object.entries(clips520).map(([id,t])=>[words520(t),id]).sort((a,b)=>b[0].length-a[0].length);
let speaker520=null;
function stop520(){
 const p=speaker520;speaker520=null;
 if(p){p.onended=p.onerror=null;p.pause();p.removeAttribute('src');p.load()}
 window.speechSynthesis?.cancel();
}
function say(text){
 stop520();
 const src=String(text).trim(),queue=[];
 let rest=words520(src);
 while(rest){
  const match=keys520.find(([w])=>w&&(rest===w||rest.startsWith(w+' ')));
  if(!match)break;
  queue.push(match[1]);rest=rest.slice(match[0].length).trim();
 }
 if(!queue.length||typeof Audio==='undefined')return speakLive520(src);
 // Keep units, signs, and punctuation on the part that must be read live.
 if(rest){
  const tokens=[...src.matchAll(/[a-z0-9₂]+/gi)],used=tokens.length-rest.split(' ').length;
  const end=tokens[used-1];
  if(end)rest=src.slice(end.index+end[0].length).replace(/^[.,!?\s]+/,'');
 }
 const p=speaker520=new Audio();
 const fallback=()=>{if(p===speaker520){stop520();speakLive520(src)}};
 function next(){
  if(p!==speaker520)return;
  if(!queue.length){
   speaker520=null;p.onended=p.onerror=null;
   if(rest)speakLive520(rest);return
  }
  const id=queue.shift();
  p.src=embedded520?'data:audio/mpeg;base64,'+embedded520[id]:'audio/'+id+'.mp3';
  p.play()?.catch(fallback);
 }
 p.onended=next;p.onerror=fallback;next();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop520()});

function speakLive520(text){
 const synth=window.speechSynthesis;
 if(!synth||!window.SpeechSynthesisUtterance)return notify('Read aloud is unavailable in this browser.');
 const script=narration519(text);
 if(!script)return;
 synth.cancel();
 const u=new SpeechSynthesisUtterance(script),voice=narrationVoice519(synth);
 u.rate=.94;u.lang=voice?.lang||'en-US';if(voice)u.voice=voice;
 synth.speak(u);
}
function notify(text){$('notice').textContent=text;$('notice').classList.add('visible');window.clearTimeout(toastTimer);toastTimer=window.setTimeout(()=>$('notice').classList.remove('visible'),1800)}
function pulse(el){if(!el)return;
 el.animate([{filter:'brightness(1.45)'},{filter:'none'}],280)}
function earned(id){
 const u=V804_UNITS.find(x=>x.id===id);if(!u)return;
 $('count').textContent=state.completedUnits.length+'/16';notify('★ '+u.label+' • earned');tone(880);if(book.vibrate)navigator.vibrate?.(25);
}
function cleanupLabTimers(){
 for(const key of ['jetTimerInterval','ulsdTimerInterval']){clearInterval(state[key]);state[key]=null}
 clearTimerCollection(window.ulsdToteIntervals);
}
function leaveStage(next){
 if($('panel').open)closePanel();if(frozen)freeze(false);
 stop520();
 if(stageKey!==next){misses=0;tries=0;practice=false;guide=false;document.body.classList.remove('assisted')}
 stageKey=next;epoch++;
 for(const [id,j] of jobs)if(j.epoch<epoch)clearTimeout(id);
 
 fitWatch?.disconnect();
 document.body.classList.add('changing');
 document.querySelector('.recipe-popup-overlay')?.remove();all('.drag-mirror').forEach(n=>n.remove());
}
// Teaching yields in barrels per 1,000 barrels of feed, top to bottom.
const crude520={light:[50,300,150,250,250],heavy:[10,100,50,150,690]};
function yields520(light){
 return crude520.light.map((n,i)=>(light*n+(100-light)*crude520.heavy[i])/100);
}
function feed520(el){
 const kit=$('kit520'),trays=all('.tower-btn',el),basic=easy(),goal=yields520([75,25,60,40][book.cuts.length%4]);
 let pct=50;
 el.classList.toggle('eng520',!basic);
 const label=['LPG','Naphtha','Jet fuel','Diesel','Residue'];
 const flags=['🇺🇸','🇻🇪'];
 kit.innerHTML='<div class="batch520"><b>'+(basic?'Choose a feed':'Tower capacity')+'</b>1,000 barrels</div>'+
 (basic?'<div class="opts520">'+['Light crude','Heavy crude','50/50 blend'].map((t,i)=>'<button type="button" aria-label="'+['U.S. light crude','Venezuelan heavy crude','50/50 blend'][i]+'" data-feed="'+[100,0,50][i]+'"><span aria-hidden="true">'+(flags[i]||'🇺🇸 + 🇻🇪')+'</span>'+t+'</button>').join('')+'</div>':
 '<div class="ratio520"><b>🇻🇪 Heavy <span id="heavy520"></span></b><b><span id="light520"></span> Light 🇺🇸</b></div><div class="slide520"><button aria-label="Decrease light crude by five percentage points">−</button><input id="oil520" aria-label="Light crude percentage" type="range" min="0" max="100" step="5" value="50"><button aria-label="Increase light crude by five percentage points">+</button></div>')+
 '<div id="cue520" role="status"></div>';
 trays.forEach(t=>{
  if(!t.querySelector('.gauge520'))t.querySelector('.cut44').insertAdjacentHTML('beforeend','<span class="gauge520"><span></span></span><span class="amount520"></span>');
 });
 function set(n){
  pct=Math.max(0,Math.min(100,n));
  const amounts=yields520(pct),matched=amounts.every((x,i)=>x===goal[i]),ready=basic||matched;
  if(basic)all('button',kit).forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.feed)===pct));
  else{
   $('heavy520').textContent=100-pct+'%';$('light520').textContent=pct+'%';
   const slider=$('oil520');slider.value=pct;slider.style.setProperty('--share',(100-pct)+'%');
   slider.setAttribute('aria-valuetext',pct+' percent light, '+(100-pct)+' percent heavy');
   slider.previousElementSibling.disabled=pct===0;slider.nextElementSibling.disabled=pct===100;
  }
  trays.forEach((t,i)=>{
   const n=amounts[i],target=goal[i],g=t.querySelector('.gauge520'),a=t.querySelector('.amount520');
   t.disabled=!ready;
   t.classList.toggle('excess520',!basic&&n>target);
   t.classList.toggle('short520',!basic&&n<target);
   g.firstChild.style.width=(100*n/(basic?690:Math.max(crude520.light[i],crude520.heavy[i])))+'%';
   g.style.setProperty('--mark',100*target/Math.max(crude520.light[i],crude520.heavy[i])+'%');
   a.textContent=basic?n+' bbl':n+' / '+target;
   t.querySelector('.arrow44').textContent=ready?'›':n>target?'↑':'↓';
   t.setAttribute('aria-label',label[i]+', '+n+' barrels'+(basic?'':' of '+target+' requested')+(ready?', '+t.querySelector('small').textContent:''));
  });
  $('cue520').textContent=basic?(pct===100?'More naphtha.':pct===0?'More residue.':'Equal parts.')+' Compare or tap a tray.':matched?'✓ All five draws full! Tap a tray.':(amounts[1]<goal[1]?'Naphtha is short. Add light crude.':'Residue is short. Add heavy crude.');
  scheduleFit();
 }
 if(basic)all('button',kit).forEach(btn=>btn.onclick=()=>set(+btn.dataset.feed));
 else{
  const slider=$('oil520');slider.oninput=()=>set(+slider.value);
  slider.previousElementSibling.onclick=()=>set(pct-5);
  slider.nextElementSibling.onclick=()=>set(pct+5);
 }
 set(50);
}

function prepareStage(id,el){
 if(id==='2')feed520(el);
 document.body.dataset.level=id;document.body.classList.remove('changing');
 $('deck').hidden=id==='0';
 badgeMode();const st=units[id];$('fieldGuide').hidden=!st||['finale','transport','sru'].includes(id);
 if(st){
   const label=id==='sru'?'Sulfur':id==='vac'||id==='coker'?'Residue':id==='fcc'?'Gas oil':id==='alky'?'LPG':id==='reformer'?'Naphtha':products[state.product]||'Crude';
   $('cargo').textContent=st[0]+1+'/6 · '+steps[st[0]]+' · '+label;
   $('count').textContent=state.completedUnits.length+'/16';
   if(id==='1'||(id!=='finale'&&book.route.includes('finale'))||!book.route.length)book.route=[];
   if(book.route.at(-1)!==id)book.route.push(id);
   book.route=book.route.slice(-18);saveBook();oilJourney(id);
 }else{
   const resume=pendingResume?.phase;
   const text=resume&&units[resume]&&!['finale','transport'].includes(resume)?'Continue · '+units[resume][1]:'Start the Run!';
   $('splashMap').hidden=$('game-map').classList.contains('hidden'); const btn=el.querySelector('.btn-splash');const name=el.querySelector('.btn-splash').dataset.missionName;
   btn.textContent=name?'Practice · '+name:text;btn.setAttribute('aria-label',btn.textContent);
 }
 scale=1;el.style.zoom='1';
 // Keep physics in a stable local coordinate system even when the viewport rotates.
 if(['3','vac','coker','pipe-xray','alky'].includes(id)){
   const field=el.querySelector('#sulfur-container,#vac-container,#coker-container,#pipe-xray-wrapper,#alky-system');
   if(field){field.style.removeProperty('--field');field.style.setProperty('--field',Math.min(innerWidth-24,innerHeight<500?340:410)+'px')}
 }
 if(id==='5'){
   mission=orders.find(x=>!book.trips.includes(x[0]))||orders[Math.floor(Math.random()*5)];
   if(mission[0]==='truck'&&state.product==='jetfuel'){
    mission=mission.slice();
    mission[1]='A small airport needs jet fuel. Which vehicle can bring it by road?';
    mission[2]='A tanker truck can drive to the airport and unload fuel into a storage tank.';
   }
   orderCard(el);
 }
 if(id==='finale'){
   const shipment=mission||orders[0],mode=shipment[0];
   const cargo=products[state.product]||'Fuel';
   const facts={
    truck:'A tanker truck can deliver fuel to places that have no rail tracks or pipeline connection.',
    railcar:'A single rail tank car can carry about as much fuel as three tanker trucks.',
    ship:'An ocean tanker can carry different fuels on the same trip by keeping them in separate tanks.',
    barge:'A flat bottom helps a barge carry heavy cargo through shallow rivers.',
    pipeline:'Gasoline and diesel can travel through the same pipeline, one batch after another.'
   };
   $('finale-title').textContent='Congratulations!';
   const summary=$('summary');
   summary.replaceChildren();
   if(!class50){
     const card=card54(cargo,shipment[4]);
     card.querySelector('img').alt='Delivery complete! '+cargo+' by '+shipment[4]+'. '+state.completedUnits.length+' of 16 units complete. QR code opens the public game.';
     card.querySelector('small').remove();
     summary.append(card);
   }else{
     summary.innerHTML='<div class="ticket48"><span>'+scene51(mode,'badge')+'</span><strong>'+cargo+' delivered by '+shipment[4]+'!</strong></div><div class="stamps48">'+state.completedUnits.length+' of 16 units complete</div>';
   }
   const trace=document.createElement('button');trace.id='trace48';trace.textContent='My route';
   (summary.querySelector('.card54>div')||summary).append(trace);
   trace.onclick=()=>{
     const route=book.route.filter(k=>Object.hasOwn(units,k)&&!['transport','finale','5'].includes(k)).map(k=>units[k][1]);
     route.push(shipment[4]+' delivery');
     openPanel('receipt','Your route','<div class="ticket48"><span>'+scene51(mode,'badge')+'</span><strong>'+cargo+' · '+shipment[4]+'</strong></div><p>'+facts[mode]+'</p><ol id="receipt48">'+route.map(x=>'<li>'+x+'</li>').join('')+'</ol><p>'+book.trips.length+' of 5 delivery methods used</p>');
     $('resume').textContent='Close';
   };
   const mapButton=$('finale').querySelector('.finale-actions button');
   mapButton.removeAttribute('onclick');mapButton.textContent='Refinery map';mapButton.onclick=()=>openPanel('map');
   const next=missed62(),name=next&&name62(next);
   $('finale-message').innerHTML=next?'<strong>Next unfinished stop · '+name+'</strong>You keep your progress. We’ll reroute you to a unit you missed, or you can pick another on the map.':'<strong>All 16 units complete!</strong> Claim your certificate or use the map to replay a unit.';
   $('nextRoute').textContent=next?'Take me to '+name:'View certificate';
   $('nextRoute').onclick=()=>{
    if(next){const btn=document.querySelector('[data-unit="'+next.id+'"]');if(btn&&!btn.disabled&&!mapJumpLocked)return btn.click();return openPanel('map')}
    openPanel('map');$('v804-form').scrollIntoView({block:'center'});
   };

 }
 window.scrollTo(0,0);
}
function enhanceStage(id,el){
 if(id==='finale'){
   fit();scheduleFit();
   return;
 }
 if(id==='sru'){$('sru-stage').append($('sru-overlay'));addTrim();fit();lesson();return}
 if(id==='4'&&state.product==='gasoline')hintMix();
 if(id==='pump-swap'&&(easy()||showSteps44))guidePump();
 if(id!=='0')lesson();

 fitWatch=new MutationObserver(()=>{scheduleFit();wireKeys(el);if(id==='4'&&state.product==='gasoline')hintMix()});
 fitWatch.observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
 wireKeys(el);fit();setTimeout(scheduleFit,420);
}
function scheduleFit(){if(!layoutFrame)layoutFrame=window.requestAnimationFrame(()=>{layoutFrame=0;fit()})}
function fit(){
 const el=document.querySelector('.screen.active');if(!el||el.id==='phase-0')return;
 const card=$('game-container'),a=card.clientWidth-12-($('fieldGuide').offsetWidth?300:0),b=card.clientHeight-14;
 const desktop=innerWidth>=1024&&innerHeight>=600;
 const cap=desktop?Math.min(1.7,Math.max(1.12,innerHeight/780)):1;
 const stage=desktop?Math.min(820,Math.max(660,Math.floor(a/cap))):820;
 el.style.setProperty("--stage",Math.min(stage,innerHeight<511&&innerWidth>innerHeight?Math.max(740,a):Math.max(320,a))+"px");
 if(!a||!b)return;
 const w=el.offsetWidth,h=el.offsetHeight;
 let bottom=h,right=w,left=0;
 const r=el.getBoundingClientRect();
 for(const child of all('button,.fuel-box,.pump-skid,.cleaning-vat,.tower-body,.rfm-wrapper,.sru-stage,.comp-tanks-row,.ulsd-totes-row,#alky-system,#pipe-xray-wrapper,.extraction-scene,#coker-container,.transport-options,#minigame-container',el)){
    if(!child.offsetWidth||child.closest('.pump-procedure-overlay'))continue;
    const c=child.getBoundingClientRect();
    bottom=Math.max(bottom,(c.bottom-r.top)/scale);right=Math.max(right,(c.right-r.left)/scale);left=Math.min(left,(c.left-r.left)/scale);
 }
 const k=Math.max(.1,Math.min(a/(w+2*Math.max(-left,right-w)),b/Math.max(1,bottom),desktop?cap:(a>=900?1.11:1)));
 if(Math.abs(k-scale)>.002){scale=k;el.style.zoom=k}
 el.style.setProperty('--lift',Math.min(0,h-bottom)+'px');
}
function factCopy(fact,kind){
 const t=$('fun-fact-text'),btn=$('expand');
 const key=fact.key||Object.keys(funFacts).find(k=>k!=='blending'&&funFacts[k]===fact)||'blending_'+state.product;
 const pairs={
 extraction:['Oil collects in tiny spaces in rock. A pumpjack helps lift it up the well.','The rocking beam moves a rod that reaches a pump deep in the well. Valves let liquid move upward one stroke at a time, like the pump on a soap bottle. A counterweight helps lift the rod on the way back up.'],
 desalter:['Salt leaves with the wash water. Oil that goes with it needs to be separated again.','Salt dissolves in water. An electric field helps tiny water drops join into bigger drops. The heavier drops settle beneath the oil and carry the salt away. That helps protect equipment farther along the route.'],
 distillation_lpg:['Light gases leave near the top of the tower.','One of those gases is propane. Pressure can squeeze propane into a liquid that takes up much less room. That is how a small grill tank can hold enough fuel for many cookouts.'],
 distillation_naphtha:['Naphtha can become gasoline or part of a plastic toy.','A refinery can send naphtha to a reformer to raise its octane. A chemical plant can split suitable naphtha into smaller molecules such as ethylene. Linking many of those molecules makes plastic.'],
 distillation_jetfuel:['Jet fuel must stay liquid high above the clouds.','At very low temperatures, wax crystals can form and block filters. A lab chills a fuel sample and watches for crystals as it warms back up. The temperature where the last crystal disappears is its freeze point.'],
 distillation_diesel:['A gallon of diesel holds more energy than a gallon of gasoline.','Diesel molecules tend to pack more mass into the same volume. A truck can carry a lot of energy in one tank. The distance it actually travels also depends on the engine, the load and the road.'],
 distillation_resid:['The heaviest oil stays near the bottom of the tower.','The lighter parts boil away first. Heating what remains too much can break the molecules apart. Lowering pressure in a second tower lets more oil boil before that happens.'],
 sulfur:['Hydrogen carries sulfur away as a gas called H₂S.','Each hydrogen sulfide molecule contains two hydrogen atoms and one sulfur atom. A hydrotreater uses hydrogen and a catalyst to remove sulfur from fuel molecules. The gas is separated and sent for treatment. A sulfur recovery unit can turn it into yellow solid sulfur.'],
 pipe_xray:['A pipe can look fine outside and be thinner inside.','Inspectors can use sound waves to measure how thick the metal is. An echo returns sooner where the wall is thin. Comparing readings from different dates shows how quickly the metal is changing.'],
 pump_swap:['A spare pump can keep fuel moving.','Imagine a relay race. The next runner starts moving before taking the baton. A refinery can also transfer work between pumps while keeping liquid flowing. Two pumps can share the same outlet pipe.'],
 alky:['Small molecules can join to make a gasoline ingredient.','Alkylation joins small hydrocarbons to make larger, branched molecules. Their shape helps gasoline resist engine knock. Cracking takes the opposite approach and splits large molecules into smaller ones.'],
 reformer:['Changing a molecule’s shape can raise its octane.','In a reformer, a catalyst helps rearrange chains of carbon atoms into new shapes, including rings. Some reactions also release hydrogen. The refinery can use that hydrogen to remove sulfur from another fuel.'],
 vac:['Heavy oil boils at a lower temperature under less pressure.','Water boils at a lower temperature on a mountain because there is less air pushing down. A vacuum tower uses the same idea to separate heavy oil while limiting how much heat breaks the molecules apart.'],
 coker:['A coker makes lighter oils and a solid called coke.','Heat breaks large molecules into smaller ones. Vapors leave the drum for another tower, while carbon-rich coke stays behind. That is why your water jet clears the drum before the next fill.'],
 fcc:['A catalyst helps split big oil molecules into smaller ones.','Hot catalyst particles meet the oil in the riser. Carbon called coke builds up on them and covers their active surfaces. The regenerator burns off that coke and heats the particles for another trip.'],
 fcc_gasoline:['Gasoline from the FCC is one part of a finished blend.','Cracking produces molecules of many sizes. The fractionator separates them by boiling range. The gasoline portion can be treated and blended with other streams to meet octane and vapor pressure targets.'],
 blending_gasoline:['Extra octane in regular gasoline can cost a refinery money.','Octane measures resistance to engine knock. Vapor pressure tells us how easily fuel gives off vapor. Butane can help octane and raise vapor pressure at the same time. Try comparing a summer recipe with a winter one.'],
 blending_jetfuel:['A single failed check can stop a jet fuel shipment.','A batch can stay liquid in the cold and still give off ignitable vapor too easily when warm. That is why the lab checks both freeze point and flash point. Each test answers a different question.'],
 blending_diesel:['Some diesel additives work at just a few parts per million.','Imagine a million beads with just ten blue ones. That is ten parts per million. A small dose of a lubricity additive helps protect moving metal parts in a fuel system. Each additive has its own target.'],
 jet_certification:['Jet fuel helps cool aircraft parts before it burns.'],jet_flash:['Flash point tells us when fuel vapor can briefly ignite.'],jet_freeze:['Cold fuel can grow wax crystals.'],jet_density:['Equal volumes of fuel can weigh different amounts.'],jet_sulfur:['Jet fuel can carry sulfur in many different molecules.'],jet_smoke:['A smoke point test checks how easily a flame makes soot.'],
 logistics_truck:['Trucks bring fuel right to the station.'], logistics_pipeline:['A pipeline can move fuel day and night.'], logistics_ship:['Tankers can take fuel across oceans.'], logistics_barge:['A river can be a highway for fuel.'],logistics_railcar:['A train can deliver fuel far inland.'],
 logistics_summary:['Fuel travels through a network of storage tanks and routes.','A refinery can keep making fuel while a station needs deliveries only occasionally. Storage tanks help match those different schedules. A terminal can receive a large shipment and split it into many smaller truckloads.'],
 finale_supply_chain:['One gallon can travel by several kinds of transport.','Follow a gallon from a refinery through a pipeline to a terminal. A truck takes it the last few miles to a station. Each trip uses a route suited to the amount of fuel and the destination.']
 };
 let [brief,detail]=pairs[key]||[];
 const field={
 extraction:"Crude can look almost clear, greenish or black. A pumpjack rocks a long rod connected to a downhole pump. Once the oil reaches the surface, buyers care about two different traits. Light or heavy describes density. Sweet or sour describes sulfur. A heavy crude can be sweet!",
 desalter:"Salt dissolves in wash water. An electric field helps the droplets merge. In still oil, a drop twice as wide can settle about four times as fast. Refineries can skim free oil from wastewater, but tiny suspended droplets need more treatment.",
 distillation_lpg:"Propane and butane can leave as gases, yet a grill cylinder holds mostly liquid propane when filled. Pressure packs the fuel into much less space. As you use vapor, more liquid boils and absorbs heat. That is why a busy grill can leave a cold patch on the cylinder.",
 distillation_naphtha:"Two identical barrels of naphtha can end up in completely different places. A reformer can turn one into high-octane gasoline blendstock. A steam cracker can split the other into building blocks such as ethylene, which can become plastic packaging.",
 distillation_jetfuel:"Jet A has a freezing point limit of −40 °F, the one temperature where Fahrenheit and Celsius agree. Jet A-1 has a colder limit of −47 °C. The fuel in a wing cools gradually, so the outside air temperature alone cannot tell you how close the fuel is to freezing.",
 distillation_diesel:"A gallon of diesel carries roughly 10% more energy than a gallon of gasoline. Much of the difference comes from density. A gallon of diesel weighs more. Engine efficiency also matters, so the difference in miles per gallon can be larger than the energy difference alone.",
 distillation_resid:"Some residue is so thick at room temperature that it barely flows. A vacuum tower can recover more gas oil without breaking molecules apart. A coker goes a step further and deliberately breaks molecules, making smaller products and solid petroleum coke.",
 sulfur:"A hydrotreater turns sulfur compounds into hydrogen sulfide. A sulfur recovery unit then converts much of that gas into elemental sulfur. The sulfur can become sulfuric acid used to make phosphate fertilizer. Some of the sulfur removed from a truck’s fuel may help grow its next load of food.",
 pipe_xray:"Industrial radiography can reveal hidden damage through steel. Ultrasound uses a different trick. It times an echo from the far wall. If the echo returns sooner at the same sound speed, the wall is thinner. Comparing measurements over years helps inspectors estimate how fast metal is being lost.",
 pump_swap:"A refinery may install two pumps that can each carry the full flow. The spare buys time for repairs. A spinning motor alone does not prove that liquid is moving. Operators also watch flow, pressure and vibration. A rising vibration trend can flag trouble before a pump stops.",
 alky:"An FCC makes small olefins that an alkylation unit can join with isobutane. The resulting branched molecules resist engine knock. Alkylate adds octane with very little sulfur and almost no aromatics or olefins, leaving room for other blend components.",
 reformer:"A reformer can close a chain of six carbon atoms into a ring and release hydrogen. That gives the refinery two valuable products at once. The liquid raises gasoline octane, and the hydrogen can go to a hydrotreater to help remove sulfur from diesel.",
 vac:"Water boils at a lower temperature on a mountain. The same pressure effect lets heavy oil boil in a vacuum tower before extreme heat cracks it. At low pressure, vapor takes up more space. That helps explain why a vacuum tower can look surprisingly wide.",
 coker:"A delayed coker heats heavy feed to around 900 °F or more. The furnace supplies heat, but much of the cracking happens later in the drum. Paired drums let one collect coke while the other is cleared. The vapors flow to a fractionator.",
 coke:"Some petroleum coke is burned as fuel. Selected low-impurity grades can be heated again to make calcined coke for carbon anodes in aluminum smelters. Those anodes are consumed as aluminum is made. A soda can has a surprising connection to the refinery.",
 fcc:"The FCC circulates hot, powdery catalyst between two vessels. Coke left on the particles blocks active sites. Burning it off in the regenerator heats the catalyst above 1,000 °F. Those hot particles carry energy back to the riser for the next round of cracking.",
 fcc_gasoline:"FCC gasoline can be a major share of the gasoline pool. Its olefins contribute octane, but hydrogen used to remove sulfur can also saturate those olefins and lower octane. Selective treatment helps refiners meet a sulfur limit while keeping more octane.",
 blending_gasoline:"Extra octane sold at the regular price is called giveaway. Saving just one cent per gallon on a million gallons a day is worth $3.65 million a year. Ethanol adds octane and can also raise vapor pressure at low blends, so refiners plan for it before the terminal adds it.",
 blending_jetfuel:"A passing sample only represents the batch it came from. Mixing certified jet fuel with another product in a shared line can change its properties. Terminals separate the mixed portion and check fuel quality again as custody changes hands.",
 blending_diesel:"Ten parts per million by mass means 10 grams of additive in a metric ton of treated fuel. Scale that up to 1,000 metric tons and those tiny doses add up to 10 kilograms. That is why refineries measure even a small stream so carefully.",
 ulsd_cfpp:"Cold flow improvers change how wax crystals grow so they can pass through a filter more readily. The fuel can still look cloudy. A filter test and a cloud point test answer different questions.",
 ulsd_corr:"Water can settle beneath diesel and touch the bottom of a steel tank. Some corrosion inhibitors form a thin protective film on the metal. The most vulnerable spot may be below thousands of gallons of clean-looking fuel.",
 ulsd_lub:"Deep hydrotreating removes some naturally lubricating compounds along with sulfur. A lubricity test rubs a small steel ball against a plate in the fuel. The smaller the wear scar, the better the fuel protected those surfaces.",
 ulsd_stat:"Fuel can pick up electric charge as it passes through a filter. A static dissipator raises conductivity so charge can relax faster. Its effect is measured electrically, even though the treated fuel can look identical.",
 ulsd_stab:"Oxygen can slowly turn some fuel molecules into gums and deposits during storage. Stabilizers slow those reactions. A backup generator may sit idle for months, so storage life can matter as much as day-one fuel quality.",
 jet_certification:"On its way to the engine, jet fuel can pick up heat from hot engine oil through a metal wall. Heat can also leave deposits inside fuel lines. To check thermal stability, a lab passes fuel over a heated tube and looks for deposits.",
 jet_flash:"The lab looks for a momentary flash in the vapor above a sample when an ignition source is introduced. A small amount of lighter fuel can lower the result even if the batch looks unchanged.",
 jet_freeze:"In the lab, the sample is cooled until crystals form. The reported freezing point is measured as the last crystals disappear during warming. A more negative result gives more margin on a cold flight.",
 jet_sulfur:"A total sulfur result counts sulfur across many different molecules. A separate test can check a particular family called mercaptans. Two samples with the same total sulfur can have very different odors.",
 jet_density:"Aircraft fuel planning uses mass, while a meter may measure volume. At 0.800 kg per liter, 10,000 liters weigh 8,000 kg. Warmer fuel expands, so the same mass can take up more tank space.",
 jet_smoke:"A technician burns a sample in a standard wick lamp and measures the tallest flame that burns without smoking. A higher number means less tendency to form soot. This is why a longer flame can earn a better result.",
 gas_grade_87summer:"Sunlight can turn a mix of gasoline vapors and nitrogen oxides into ground-level ozone, a part of smog. Limiting how easily summer gasoline evaporates helps cut the amount of vapor that escapes into the air.",
 gas_grade_93summer:"As an engine compresses the fuel and air, part of the fuel mixture can ignite ahead of the advancing flame. The pressure waves that follow cause knock. Higher octane gives engines designed for high compression more resistance to knock.",
 gas_grade_87winter:"On a cold morning, less gasoline turns to vapor. A winter blend helps the engine start by evaporating more easily. When spring arrives, terminals have to plan for the winter fuel still in their tanks as summer shipments arrive.",
 gas_grade_93winter:"Look for (R+M)/2 on a U.S. gasoline pump. R and M stand for two octane tests run under different engine conditions. A research octane of 98 and a motor octane of 88 average to 93. That arithmetic stays the same in every season.",
 gas_component_butane:"Normal butane has four carbon atoms in a row. Isobutane has the same atoms arranged like a Y. Refineries can rearrange normal butane into isobutane, then use it to build a high-octane gasoline ingredient called alkylate.",
 gas_component_naphtha:"A splitter sorts naphtha by boiling range. Light naphtha can go to an isomerization unit that turns straight chains into branches. Heavier naphtha can go to a reformer that builds rings. Both routes can raise octane.",
 gas_component_alkylate:"A blender has two jobs on a hot day. Raise octane enough to resist knock and keep vapor pressure low enough to limit evaporation. Alkylate helps with both, leaving room for more volatile ingredients in the same tank.",
 gas_component_reformate:"Refineries can separate a ring-shaped molecule called paraxylene from reformate. Chemical plants turn it into one of the building blocks of polyester. Manufacturers can spin that polyester into thread or mold it into drink bottles.",
 gas_component_fccgasoline:"A catalytic cracker makes a mixture of products in one pass. A tower sorts them as they cool. Gasoline leaves above a heavier fraction called light cycle oil. Even the small gases at the top can become ingredients for another batch of gasoline.",
 logistics_truck:"A 9,000-gallon load represents 600 fill-ups of 15 gallons each. A tanker can carry several grades in separate compartments, so one stop can refill more than one underground tank.",
 logistics_pipeline:"At 4 miles per hour a batch takes about five days to travel 480 miles. Yet a full pipeline can deliver fuel continuously at the far end. Different products can share the line in sequence, with a small mixed portion between them.",
 logistics_barge:"A million-gallon barge load would take more than 110 truckloads at 9,000 gallons each. A towboat can push several barges together, but low river levels can limit how much each one carries.",
 logistics_railcar:"A 30,000-gallon tank car carries more than three 9,000-gallon truckloads. A string of 100 such cars would hold three million gallons. Rail can connect inland terminals that have no direct pipeline between them.",
 logistics_ship:"A cargo of 10 million gallons could supply a million 10-gallon fill-ups. Ships trade in barrels too. At 42 U.S. gallons per barrel that shipment is about 238,000 barrels.",
 logistics_summary:"A refinery making 100,000 barrels of product a day has 4.2 million gallons to move. That works out to roughly one 9,000-gallon truck every three minutes, day and night. Large pipelines and ships take much of that load.",
 finale_supply_chain:"Gasoline may travel by pipeline to a terminal, meet ethanol and a brand-specific additive there, then ride a truck to a station. Two trucks loading at the same terminal can leave with different finished recipes."
 };
 if(key==='coke')brief='Solid petroleum coke stays in the drum while vapors travel to the tower.';
 if(key.startsWith('ulsd_')){
  const a=ULSD_TREATMENT_POOL.find(x=>'ulsd_'+x.id===key);
  brief=({cfpp:'Cold flow improver helps chilly diesel pass through a filter.',corr:'Corrosion inhibitor helps protect metal tanks from rust.',lub:'Lubricity additive helps moving parts slide past each other.',stat:'Static dissipator helps electric charge drain away.',stab:'Fuel stabilizer helps stored diesel last longer.'})[a.id];
 }else if(key.startsWith('gas_grade_')){
  brief=({
   '87summer':'87 Summer gasoline gives off less vapor to help keep the air clean.',
   '93summer':'The 93 in summer premium tells you how well the fuel resists engine knock.',
   '87winter':'87 Winter gasoline helps a cold engine start by making vapor more easily.',
   '93winter':'The 93 on a U.S. pump is the average of two test scores, even in winter.'
  })[key.slice(10)];
 }else if(key.startsWith('gas_component_')){
  brief=({
   naphtha:'A refinery can split naphtha into two streams and send them to different machines.',
   alkylate:'Alkylate raises octane while keeping gasoline from evaporating too easily.',
   reformate:'Reformate can supply an ingredient for a fleece jacket.',
   butane:'Four carbon atoms can form two different kinds of butane.',
   fccgasoline:'Gasoline and a heavier oil can come from the same cracker at the same time.'
  })[key.slice(14)];
 }
 detail=field[key]||detail||fact.text;
 let open=book.mode==='engineer';
 function paint(){
   t.textContent=brief;
   if(open){
     const note=document.createElement('span'),title=document.createElement('b');
     note.className='more42';title.textContent='A closer look';
     note.append(title,detail);
     t.append(note);
   }
   btn.hidden=false;btn.textContent=open?'Show less':'Read more';
   btn.setAttribute('aria-expanded',String(open));
 }
 btn.onclick=()=>{open=!open;stop520();paint();t.scrollTop=0};paint();
}
function openPanel(type,title,content){
 const dialog=$('panel'),body=$('panelBody');
 $('resume').hidden=false;freeze(true);if(!dialog.open)dialog.showModal();
 $('panelTitle').textContent=title|| (type==='map'?'Refinery map':'Run paused');
 $('resume').textContent=type==='map'?'Close':'Resume';
 if(type!=='map')$('game-map').classList.remove('preview');$('game-map').style.display=type==='map'?'block':'none';
 body.innerHTML=content||'';dialog.scrollTop=0;
 if(type==='map'){drawMap();dialog.scrollTop=0;$('resume').focus({preventScroll:true});return}
 if(type!=='pause')return;
 const tip=directions();
 body.innerHTML='<h3>'+ (units[state.phase]?.[1]||'Guide')+'</h3><p>'+tip+'</p><div class="tools"><button id="again"><span aria-hidden="true">🔊</span> Read aloud</button><button id="showMap">Map & badges</button><button id="tone"></button><button id="buzz"></button><button id="slower">'+(book.mode==='engineer'?'Use Explorer':'Use Engineer')+'</button><button id="restartUnit">Restart unit</button></div><p class="fine">Changing difficulty restarts this unit. '+(standaloneMission?'Practice doesn’t change your saved run.':'Your badges stay saved.')+'</p><div class="tools"><button id="switchHome50">Game home · Player '+slot50+'</button></div>';
 if(window.fcActive?.()){
  const end=document.createElement('button');end.textContent='Turn off analytics';end.onclick=()=>{window.fcStop?.();end.remove()};body.querySelector('.tools').append(end)
 }
 if(tip.trim()!==directions(false).trim()){
   const statusBtn=document.createElement('button');
   statusBtn.textContent='🔊 Live status';
   statusBtn.onclick=()=>say(directions().slice(directions(false).length).trim());
   $('again').after(statusBtn);
 }
 $('switchHome50').onclick=()=>location.reload();$('again').onclick=()=>say(directions(false));$('showMap').onclick=()=>openPanel('map');
 for(const [id,key,name] of [['tone','sound','Sound'],['buzz','vibrate','Vibration']]){
   const b=$(id),draw=()=>b.textContent=name+(book[key]?' on':' off');draw();
   if(key==='vibrate'&&!navigator.vibrate)b.hidden=true;
   b.onclick=()=>{book[key]=!book[key];saveBook();draw();tone()};
 }
 $('slower').onclick=()=>{mode(book.mode==='engineer'?'explorer':'engineer');practice=false;closePanel();showPhase(state.phase)};
 $('restartUnit').onclick=()=>{closePanel();if(['finale','transport'].includes(state.phase))resetGame();else showPhase(state.phase)};
}
function closePanel(){
 requiredLesson=false;stop520();$('resume').hidden=false;
 $('panel').close();if(!$('pump-procedure-overlay').classList.contains('is-open'))freeze(false);scheduleFit();
}
function missed62(){return V804_UNITS.find(u=>!state.completedUnits.includes(u.id))}
function name62(u){return document.querySelector('.map-grid [data-unit="'+u.id+'"]')?.textContent.trim().replace(/^[^a-zA-Z]+/,'')||u.label}
function drawMap(){
 const suggested=missed62();
 const locked=$('game-map').classList.contains('hidden');
 paintAtlas(); const modes=['All','Gasoline','Jet fuel','Diesel','Heavy oil'];
 const awards=[['Oil Explorer','extraction'],['Clean Crude','desalter'],['Tower Expert',book.cuts.length>=5],['Molecule Master',['alky','reformer','fcc','coker'].every(k=>state.completedUnits.includes(k))],['Lab Technician',['gasoline','jetfuel','ulsd'].some(k=>state.completedUnits.includes(k))],['Blend Master',book.grades.length>=4],['Logistics Leader',book.trips.length>=5],['Reliability Hero',['pipe-xray','pump-swap'].every(k=>state.completedUnits.includes(k))],['Sulfur Specialist','sru'],['Refinery Explorer',state.completedUnits.length===16]];
 $('panelBody').innerHTML='<p>'+state.completedUnits.length+' / 16 units • '+book.cuts.length+' / 5 tower paths • '+book.trips.length+' / 5 deliveries</p><div class="awards">'+awards.map(([name,k])=>'<span class="'+((typeof k==='string'?state.completedUnits.includes(k):k)?'won':'')+'">'+name+'</span>').join('')+'</div><p>'+(locked?'Map preview · Finish one delivery to unlock all 16 units.':'<strong>'+(suggested?'Next unfinished stop · '+name62(suggested):'All 16 units complete!')+'</strong><br>Green checks mark finished units. '+(suggested?'Tap the gold tile to continue or choose any unit. ':'Tap any unit to replay. ')+'Choose a fuel to highlight its route.')+'</p><div class="routes">'+modes.map(x=>'<button>'+x+'</button>').join('')+'</div>';
 drawExtras46();
 const awardsEl=$('panelBody').querySelector('.awards');
 $('game-map').querySelector('.badges61')?.remove();const group=document.createElement('details');group.className='badges61';group.innerHTML='<summary>Unit badges · '+awardsEl.querySelectorAll('.won').length+' / '+awards.length+'</summary>';group.append(awardsEl);$('extras46').after(group);
 $('game-map').querySelector('.medals50')?.remove();group.insertAdjacentHTML('beforebegin',level50());
 const paths=['','alky reformer hydrotreating gasoline logistics','pump-swap hydrotreating jetfuel logistics','pipe-xray hydrotreating ulsd logistics','vac fcc coker hydrotreating gasoline logistics'];
 all('.routes button').forEach((b,i)=>{b.classList.toggle('lit',i===0);b.setAttribute('aria-pressed',String(i===0))});
 all('.routes button').forEach((b,i)=>b.onclick=()=>{
    all('.routes button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    all('.routes button').forEach(x=>x.classList.toggle('lit',x===b));
    all('[data-unit]').forEach(x=>x.classList.toggle('dim',!!i&&!('extraction desalter distillation '+paths[i]).split(' ').includes(x.dataset.unit)));
 });
 $('game-map').classList.toggle('preview',locked);
 all('[data-unit]').forEach((b,i)=>{
   b.classList.toggle('suggest62',!locked&&suggested?.id===b.dataset.unit);
   b.classList.toggle('unit-completed',state.completedUnits.includes(b.dataset.unit));
   b.disabled=locked||mapJumpLocked;b.classList.remove('dim');b.classList.toggle('earned',state.completedUnits.includes(b.dataset.unit));
   if(!locked)b.setAttribute('aria-label',b.textContent.trim()+(b.classList.contains('suggest62')?', next unfinished stop':b.classList.contains('earned')?', complete':', unfinished'));
   else b.removeAttribute('aria-label');
   b.dataset.icon=['🛢️','💧','🏭','⚙️','⚗️','🫧','🔥','🌡️','♨️','⚛️','🔍','⛽','✈️','🚚','🚢','🟡'][i];
 });
 updateV804Tracker();
}
function dispatchChoice(k){
 const choice=k===mission?.[0]?mission:orders.find(x=>x[0]===k);if(!choice)return;
 const match=k===mission[0];if(!match)tries++;
 openPanel('choice',match?'You found a match!':'Try a different route','<h3>'+mission[1]+'</h3><p>'+choice[2]+'</p>'+(match?'':'<p class="hintText42">'+mission[3]+'</p>')+'<div class="tools"><button id="hear42"><span aria-hidden="true">🔊</span> Listen</button><button id="shipNow">'+(match?'Send delivery':'Try again')+'</button></div>');
 $('panelBody').insertAdjacentHTML('afterbegin','<div class="preview51">'+scene51(k,'preview')+'</div>');
 $('hear42').onclick=()=>say(mission[1]+' '+choice[2]+' '+(match?'Tap Send delivery.':mission[3]));
 $('resume').textContent='Choose again';
 if(!match&&easy())all('.transport-btn')[orders.findIndex(x=>x[0]===mission[0])].classList.add('hint42');
 $('shipNow').onclick=()=>{closePanel();if(match)chooseLogistics(k,true)};
}
function addTrim(){
 for(const i of all('.sru-range-input')){
  const row=i.parentElement;row.classList.add('withTrim');
  for(const d of [-1,1]){
   const b=document.createElement('button');b.textContent=d<0?'−':'+';b.className='trim';b.setAttribute('aria-label',(d<0?'Decrease ':'Increase ')+i.getAttribute('aria-label'));
   b.onclick=()=>{if(!i.disabled){i.value=Number(i.value)+2*d;i.dispatchEvent(new Event('input'))}};
   row.append(b);
  }
 }
}
let showSteps44=false;
function guidePump(){
 const goal=['b-suction','b-motor','b-discharge','a-discharge','a-motor','a-suction'];
 all('.pump-toggle').forEach(b=>b.classList.remove('guide'));
 const next=goal.find(x=>$( 'btn-'+x).getAttribute('aria-pressed')!==(x.startsWith('b')?'true':'false'));
 goal.forEach((k,i)=>{
    const button=$('btn-'+k), badge=button.querySelector('.step44');
    if(!showSteps44){badge?.remove();button.removeAttribute('aria-description');return}
    const done=button.getAttribute('aria-pressed')===(k.startsWith('b')?'true':'false');
    const tag=badge||document.createElement('span');
    tag.className='step44'+(done?' tick44':'');
    tag.textContent=done?'✓':i+1;
    tag.setAttribute('aria-hidden','true');
    button.setAttribute('aria-description','Step '+(i+1)+(done?', complete':k===next?', next':''));
    if(!badge)button.append(tag);
 });
 if(next&&pumpGameLoop&&pumpState&&!pumpState.failureType){
    $('btn-'+next).classList.add('guide');
    const [unit,part]=next.split('-');
    $('pump-feedback-title').textContent='Step '+(goal.indexOf(next)+1)+' of 6';
    $('pump-feedback-body').textContent= (unit==='b'?(part==='motor'?'Start':'Open'):(part==='motor'?'Stop':'Close'))+' Pump '+unit.toUpperCase()+' '+part+(part==='motor'?'.':' valve.');
 }
}
function hintMix(){
 const recipe=GAS_RECIPES[state.gasProduct]?.mix;if(!recipe)return;
 const next=Object.keys(recipe).find(k=>state.gasVolumes[k]<recipe[k]);
 all('.comp-tank-body,.hg-source').forEach(el=>el.classList.toggle('guide',easy()&&el.dataset.comp===next));
}
function wireKeys(el){
 for(const x of all('.comp-tank-body,.physics-body.interactive-element,.alky-mol,.alky-tar,.fcc-feed-mol,.fcc-cat--spent,.ulsd-tote-unit,.desalter-drop,.air-molecule,.vac-hole,#coker-drum',el)){
   if(x.tabIndex!==0){x.tabIndex=0;x.setAttribute('role','button');x.setAttribute('aria-label',x.dataset.comp||x.dataset.action56||x.innerText.trim()||x.classList[0].replaceAll('-',' '))}
 }
}
function addTowerArt515(body){
 const wrap=body.parentElement;
 const phase=body.closest('.screen').id;
 const cracked=phase==='phase-fcc'||phase==='phase-coker-frac';
 const source=cracked?(phase==='phase-fcc'?'FCC reactor':'Coke drum'):'Fired heater';
 const pipe=(d,color)=>`<g stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${d}" stroke="#153551" stroke-width="8"/><path d="${d}" stroke="${color}" stroke-width="4"/><path d="${d}" class="flow515" stroke="white" stroke-width="2"/></g>`;
 const fan=x=>`<g transform="translate(${x} 22)"><circle r="17" fill="#123754" stroke="#d9fbff" stroke-width="1.5"/><g class="spin515">${[0,72,144,216,288].map(a=>`<path transform="rotate(${a})" fill="#8eeadd" d="M-2 -2 Q-9 -13 0 -14 Q8 -12 3 -8 L2 -1Z"/>`).join('')}</g><circle r="3.6" fill="#ffce6d" stroke="#123754" stroke-width="1.5"/></g>`;
 const svg=(h,label,content)=>`<svg class="gear515" viewBox="0 0 300 ${h}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
 wrap.querySelector('.tower-cap').innerHTML=svg(64,'Cooler top. Vapor goes to the fin-fan condenser. Some liquid returns to the tower as reflux.',`
 ${pipe('M90 35 V18 Q90 11 98 11 H188','#ffb644')}
 <path d="M132 4l11 7-11 7Z" fill="#173955"/>
 ${pipe('M267 22 H284 Q291 22 291 29 V52 Q291 57 285 57 H148','#17c8e8')}
 <path d="M209 50l-11 7 11 7Z" fill="#164765"/>
 <rect x="181" y="1.5" width="90" height="41" rx="8" stroke="#123754" stroke-width="3" fill="#50819e"/>
 ${fan(205)}${fan(247)}
 <text x="176" y="30" text-anchor="end" fill="#154967">Fin-fan</text>
 <path d="M20 64V58Q20 33 46 33H130Q156 33 156 58V64" fill="#214460"/>
 <path d="M31 46 Q37 37 48 37 H128" fill="none" stroke="#669bb6" stroke-width="2"/>
 <text x="88" y="55" fill="white">Cooler top</text>`);
 const equipment=cracked?`
 <path d="M26 57V10M59 57V10" stroke="#173854" stroke-width="5"/>
 <rect x="20" y="4" width="45" height="52" rx="15" fill="#78a3b8" stroke="#173854" stroke-width="3"/>
 <rect x="26" y="9" width="32" height="42" rx="11" fill="#173854"/>
 ${[0,1,2].map(i=>`<path d="M${33+i*9} 44 q-5 -6 0 -13 t0 -14" stroke="#ffba52" stroke-width="4" fill="none" class="steam515"/>`).join('')}
 <path d="M15 58H70" stroke="#173854" stroke-width="4"/>`:`
 <path d="M32 23V4H47V23" stroke="#173854" stroke-width="3" fill="#759aae"/>
 <path d="M29 4H50M17 58H68" stroke="#173854" stroke-width="4"/>
 <path d="M15 56V27L30 17H50L65 27V56Z" fill="#ffc377" stroke="#173854" stroke-linejoin="round" stroke-width="3"/>
 <rect x="21" y="28" width="38" height="26" rx="4" fill="#562c30"/>
 <path d="M23 33H58" stroke="#ff9454" stroke-width="3"/>
 <g class="fire515"><path d="M30 53Q23 49 30 39L35 45Q42 40 40 32Q50 37 49 46L54 41Q58 50 50 53Z" fill="#ff723a"/><path d="M36 53 Q31 50 39 43L41 47L45 41Q50 50 45 53Z" fill="#ffdd59"/></g>
 <path d="M1 42H16" stroke="#153551" stroke-width="7"/><path d="M1 42H16" stroke="#fea545" stroke-width="3"/>`;
 wrap.querySelector('.tower-base').innerHTML=svg(62,'Hotter bottom. '+source+(cracked?' sends hot vapors to the tower.':' heats the incoming oil.'),`
 ${pipe('M61 33 H73 Q81 33 81 41 V46 Q81 53 88 53 H220 Q226 53 226 46 V23','#ff8430')}
 <path d="M142 46l11 7-11 7Z" fill="#173854"/>
 ${equipment}
 <text x="125" y="30" fill="#884017">${source}</text>
 <path fill="#214460" d="M166 0H284V18Q284 31 271 31H193Q183 31 180 23Z"/>
 <text x="230" y="20" fill="#fff">Hotter bottom</text>`);
}

function vapor42(tower){addTowerArt515(tower);for(let i=0;i<7;i++){const dot=document.createElement('i');dot.style.setProperty('--n',i);tower.append(dot)}}
function boot(){
 const panel=$('panel'),map=$('game-map');document.body.append($('pump-procedure-overlay'));
 panel.append(map);
 const guideEl=document.createElement('aside');guideEl.id='fieldGuide';guideEl.hidden=true;$('game-container').append(guideEl);
 const m=document.createElement('button');m.id='splashMap';m.textContent='Map & awards';m.className='btn btn-game';m.onclick=()=>openPanel('map');document.querySelector('.splash-actions').append(m);
 map.append(map.querySelector('.game-map-cta'));
 $('school50').onclick=schoolPanel50;$('player50').onclick=standaloneMission?()=>location.replace('game.html'+(class50?'?educator=1':'')):players50;
 if(standaloneMission){
   document.querySelector('.tag50').textContent='Practice mission · Your saved run stays where you left it.';
   document.querySelector('.credit50').textContent='Return to your run from Game home.';
 }
 $('startOver50').onclick=()=>location.reload();
 $('lessonLink50').onclick=lesson50;
 panel.oncancel=e=>{e.preventDefault();if($('b45')?.open)return hub45();if(!requiredLesson)closePanel()};
 $('resume').onclick=closePanel;$('atlas').onclick=()=>openPanel('map');$('pause').onclick=()=>openPanel('pause');
 $('speak').onclick=()=>say(directions(false));$('help').onclick=()=>lesson(true);$('introHelp').onclick=overview;
 $('fact-tools').onpointerdown=e=>e.stopPropagation();
 $('sayFact').onclick=()=>say($('fun-fact-text').innerText);
 $('fun-fact-tap').onclick=()=>currentFunFactDismiss?.();
 all('[data-mode]').forEach(b=>b.onclick=()=>mode(b.dataset.mode));mode(book.mode);
 all('.tower-body').forEach(vapor42);
 document.addEventListener('visibilitychange',()=>{if(!$('b45')?.open&&document.hidden&&state.phase!=='0'&&!panel.open)openPanel('pause')});
 window.addEventListener('blur',()=>{if(!$('b45')?.open&&!panel.open&&document.querySelector('.screen.active')&&!['0','finale'].includes(state.phase))openPanel('pause')});
 document.fonts?.ready.then(scheduleFit);window.addEventListener('resize',scheduleFit);window.visualViewport?.addEventListener('resize',scheduleFit);
 document.addEventListener('pointerdown',e=>{if(e.target.closest('button,.interactive-element,.comp-tank-body,.ulsd-tote-unit'))tone(400)},true);
 map.querySelector('.map-grid').addEventListener('click',e=>{
   const btn=e.target.closest('button[data-unit]');
   if(!btn||btn.disabled||mapJumpLocked||map.classList.contains('hidden'))return;
   book.route=[];
   if(panel.open)closePanel();
   track('map_jump',{unit_id:btn.dataset.unit});
   mapJump(btn.dataset.phase,btn.dataset.product||undefined);
 });
 document.addEventListener('keydown',e=>{
   if(panel.open||$('b45')?.open)return;
   if($('pump-procedure-overlay').classList.contains('is-open')){if(e.key==='Escape')closePumpProcedurePopup();return}
   const el=e.target;
   if(e.key==='Escape'&&state.phase!=='0'){openPanel('pause');return}
   if(!['Enter',' '].includes(e.key)||!el.matches('#pump-btn,#pumpjack,.tank-container,#rfm-tap-btn,#jet-accept,#jet-reject,[data-tap],[role=button]'))return;
   e.preventDefault();if(e.repeat)return;
   if(el===$('fun-fact-tap')){el.click();return}
   const r=el.getBoundingClientRect(),opts={bubbles:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:0,pointerType:'mouse'};
   el.dispatchEvent(new PointerEvent('pointerdown',opts));el.dispatchEvent(new PointerEvent('pointerup',opts));
 });
}
function coach(){track('unit_retry');
 tries++;
 if(tries===2)notify('Tap ? to review this mission.');
 if(tries>=3&&!easy()){
  const token=epoch;
  window.setTimeout(()=>{
   if(token!==epoch||$('panel').open||easy())return;
   openPanel('support','Want more help?','<p>Try Explorer hints for this unit only. Your Engineer setting will return at the next unit.</p><button id="tryPractice">Restart with help</button>');
   $('resume').textContent='Keep Engineer';
   $('tryPractice').onclick=()=>{practice=true;closePanel();showPhase(state.phase)};
  },400);
 }
}
// Small vector symbols retain the same shapes at every map scale.
function symbol(key){
 const tank='<path fill="#a6e2ea" d="M9 17Q30 4 51 17V36H9Z"/><path d="M9 19H51M13 23V35M17 23V35"/>';
 const tower='<rect x="21" y="3" width="19" height="34" rx="7" fill="#8fd9da"/><path d="M21 13H40M21 21H40M21 29H40M40 10H50V17H56M21 25H12V32H4M30 37V40"/>';
 const flame='<path fill="#ffbb59" d="M30 31C16 28 26 19 28 13C34 17 39 25 30 31Z"/>';
 const molecule='<path d="M15 13L32 25L47 11M32 25L48 32"/><g fill="#6ed8bf"><circle cx="15" cy="13" r="7"/><circle cx="32" cy="25" r="8"/><circle cx="47" cy="11" r="6"/><circle cx="48" cy="32" r="5"/></g>';
 const icons={
 extraction:'<path d="M17 36L28 11L40 36M20 30H37M8 10V37"/><path fill="#ffb455" d="M6 5L52 17L50 22L6 10Z"/><circle cx="47" cy="30" r="7" fill="#71cfc6"/>',
 desalter:tank+'<path stroke="#19729d" d="M10 29H50"/><path fill="#ffbf59" d="M31 5L23 17H29L27 24L37 12H31Z"/>',
 distillation:tower,'pump-swap':'<path d="M3 21H57M8 36H50"/><g fill="#79d7c0"><circle cx="17" cy="21" r="11"/><circle cx="43" cy="21" r="11"/></g><path d="M14 16L21 21L14 26ZM40 16L47 21L40 26Z"/>',
 hydrotreating:molecule,alky:molecule+'<circle cx="8" cy="31" r="5" fill="#ffba56"/>',
 reformer:'<rect x="13" y="11" width="34" height="25" rx="3" fill="#ffeed2"/><path d="M18 10V4H25V10M37 10V4H44V10"/>'+flame,
 vac:tower+'<circle cx="44" cy="23" r="10" fill="white"/><path d="M44 23L39 18"/>',
 coker:'<g fill="#a3d3df"><rect x="8" y="6" width="17" height="30" rx="8"/><rect x="35" y="6" width="17" height="30" rx="8"/></g><path d="M17 6V3H43V6M17 36V40M43 36V40"/>',
 fcc:'<path fill="#9cded7" d="M9 36V12L16 5L24 12V36ZM35 36V8H51V36Z"/><path d="M24 15L35 25M24 26L35 16"/>',
 'pipe-xray':'<path fill="#b5d9ea" d="M3 17H55V29H3Z"/><path d="M8 13V33M50 13V33M34 26L45 37"/><circle cx="27" cy="18" r="11" fill="#e8f9ff"/><path d="M22 18H32M27 13V23"/>',
 gasoline:tank+'<path stroke="#008258" stroke-width="7" d="M14 29H46"/>',
 jetfuel:'<path fill="#8acdec" d="M2 21L23 15L28 3H33L32 15L54 20V24L32 23L35 35L29 37L23 23L2 25Z"/>',
 ulsd:tank+'<path stroke="#df8d18" stroke-width="7" d="M14 29H46"/>',
 logistics:'<path fill="#88dcd6" d="M3 11H35V31H3Z"/><path fill="#ffbd66" d="M35 17H47L56 25V31H35Z"/><circle cx="14" cy="33" r="5"/><circle cx="45" cy="33" r="5"/>',
 sru:tower+'<path fill="#ffcf44" d="M26 37L42 20L55 37Z"/>'
 };
 return '<svg viewBox="0 0 60 42" fill="white" stroke="#183e60" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[key]||tank)+'</svg>';
}
function paintAtlas(){
 const order=['extraction','desalter','distillation','pump-swap','hydrotreating','pipe-xray','alky','reformer','vac','coker','fcc','sru','gasoline','jetfuel','ulsd','logistics'];
 const grid=document.querySelector('.map-grid');
 for(const k of order){
  const b=grid.querySelector('[data-unit="'+k+'"]');grid.append(b);
  if(!b.querySelector('svg')){const name=b.textContent.replace(/^[^a-zA-Z]+/,'');b.textContent=name;b.insertAdjacentHTML('afterbegin',symbol(k))}
  b.dataset.stars='★'.repeat(Math.min(3,Math.max(0,Number(book.stars?.[k])||0)));
 }
}
function oilJourney(id){
 const fuel=products[state.product]||'Fuel';
 const lab=state.product==='jetfuel'?'Jet fuel lab':state.product==='diesel'?'Diesel lab':'Gasoline blending';
 const lines={
  '1':'The pump lifts crude from underground. Salty water comes up with it.',
  desalter:'Wash water picks up the salt. The drops settle out before the oil goes to the heater.',
  '2':'Hot crude enters the tower. Different liquids collect on different trays, each with its own way out.',
  '3':'Hydrogen helps pull sulfur out of the oil. Where does that sulfur go? It leaves as hydrogen sulfide gas.',
  alky:'Small molecules from refinery gases join up to make alkylate. Look for that tank at the gasoline blender.',
  reformer:'The reformer rearranges molecules in naphtha. The blender gets high-octane reformate and the refinery gets hydrogen.',
  vac:'There’s still useful oil in the bottom of the first tower. Lower pressure helps boil more of it off.',
  coker:'Heat cracks heavy residue. Vapors leave the drum and solid coke stays behind.',
  'coker-frac':'The coker vapors enter another tower. Its trays split them into lighter streams.',
  fcc:'A catalyst cracks large gas oil molecules into smaller ones. Some end up in the FCC Gas tank at the blender.',
  'pipe-xray':'The oil needs a sound pipe to reach the next unit. A scan shows where the wall has worn thin.',
  'pump-swap':'A second pump takes over so the oil can keep moving while the first pump gets repaired.',
  sru:'The sulfur that left the oil as a gas can now be recovered as elemental sulfur.',
  '4':state.product==='jetfuel'?'A kerosene cut can become jet fuel. The lab checks that each batch is fit to fly.':state.product==='diesel'?'Tiny doses of additives help protect the fuel pump. The lab checks the treated diesel.':'Several pipes meet here. Alkylate and reformate bring up octane. A little butane can send vapor pressure way up.',
  '5':fuel+' has cleared the lab. Which way can it reach the customer?',
  transport:fuel+' is on the way. The destination determines how the batch travels.',
  finale:'The customer has the shipment. Another cut from the same barrel can take a different trip.'
 };
 const route=book.route.filter(k=>Object.hasOwn(units,k));
 const now=units[id][0];
 const next=['Next · Clean the crude.','Next · Heat the oil and follow a tray.','Next · Choose a stream to follow.',({'vac':'Next · Follow the heavy oil.','coker':'Next · Separate the vapors.','alky':'Next · Find alkylate at the blender.','reformer':'Next · Find reformate at the blender.'})[id]||'Follow the stream to its next stop.',lab==='Gasoline blending'?'Two different grades unlock shipping.':'A passing batch can ship.','Follow the shipment.'];
 const items=route.map((k,i)=>({step:units[k][0],name:k==='4'?lab:units[k][1],line:lines[k]||units[k][2],current:i===route.length-1}));
 function timeline(selected){
  return '<ol class="oilPath">'+items.map(x=>'<li class="'+(x.current?'here ':'')+(selected===x.step?'picked':'')+'"><b>'+(x.current?'Now · ':'')+x.name+'</b>'+x.line+'</li>').join('')+'</ol>';
 }
 function recap(step){
  if($('panel').open||frozen)return;
  const hit=items.filter(x=>x.step===step);
  const lead=['The pump brings oil and water up together.','Removing salt helps protect the equipment downstream.','One pipe brings crude in. Separate pipes take each cut away.','The path depends on which part of the barrel you follow.',lab==='Gasoline blending'&&hit.length?'Your blend has to meet both the octane and vapor pressure limits.':'The lab checks a batch before anyone ships it.','The customer’s location helps decide how the fuel travels.'][step];
  openPanel('journey','Story of the oil','<div class="oilFocus"><b>'+steps[step]+'</b><p>'+lead+'</p><button id="listenOil">Listen</button></div><h3>Your route</h3>'+timeline(step));
  $('listenOil').onclick=()=>say(lead);
 }
 const rail=$('rail');
 rail.innerHTML=steps.map((name,i)=>'<button class="'+(i===now?'now':items.some(x=>x.step===i)?'done':'')+'" aria-label="'+name+' · Story of the oil" '+(i===now?'aria-current="step"':'')+'>'+name+'</button>').join('');
 Array.from(rail.children).forEach((b,i)=>b.onclick=()=>recap(i));
 $('cargo').onclick=()=>recap(now);
 const card=$('fieldGuide');
 if(card.hidden)return;
 card.innerHTML='<small>STORY OF THE OIL</small><div class="oilLog" tabindex="0" aria-label="Your route">'+timeline()+'</div><div class="oilNext">'+next[now]+'</div><div class="oilActions"><button id="readGuide">Listen</button><button id="pauseOil">Pause &amp; read</button></div>';
 $('readGuide').onclick=()=>say(items.at(-1).line+' '+directions(false));
 $('pauseOil').onclick=()=>recap(now);
 const log=card.querySelector('.oilLog');
 requestAnimationFrame(()=>log.scrollTop=log.scrollHeight);
}
function scoreUnit(id){
 book.stars??={};if(typeof book.stars!=='object')book.stars={};
 const rank=tries===0?3:tries===1?2:1;
 book.stars[id]=Math.max(Number(book.stars[id])||0,rank);
 saveBook();
}

    const { Engine, Runner, World, Bodies, Composite, Events, Body } = Matter;
    const physicsEngine = Engine.create();
    const physicsRunner = Runner.create();
    const PHYSICS_IDLE_PHASES = new Set(['0', '1', '2', '5', 'transport', 'finale', 'pump-swap', 'pipe-xray', 'sru']);
    let physicsDomSyncEnabled = true;
    function syncPhysicsForPhase(phaseId) {
        physicsDomSyncEnabled = !PHYSICS_IDLE_PHASES.has(String(phaseId));
    }
    Runner.run(physicsRunner, physicsEngine);

    // This loop forces HTML elements to perfectly follow the invisible physics bodies
    Events.on(physicsEngine, 'afterUpdate', function () {
        if (!physicsDomSyncEnabled) return;
        Composite.allBodies(physicsEngine.world).forEach(body => {
            if (body.domElement && body.domElement.parentElement) {
                const parent = body.domElement.parentElement;
                const pWidth = parent.offsetWidth;
                const pHeight = parent.offsetHeight;
                if (!pWidth || !pHeight) return;

                // translate3d forces the phone's GPU to render smoothly
                const x = body.position.x - (body.domElement.offsetWidth / 2);
                const y = body.position.y - (body.domElement.offsetHeight / 2);
                body.domElement.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${body.angle}rad)`;
            }
        });
    });


    // Utility to clear specific containers when restarting a minigame
    function clearPhysics(containerId) {
        const bodiesToRemove = Composite.allBodies(physicsEngine.world).filter(b => {
            if (b.isStatic && b.containerId === 'crude-tank') return false;
            if (b.isStatic && b.containerId === 'gasoline-vat') return false;
            return b.containerId === containerId;
        });

        bodiesToRemove.forEach(b => {
            Composite.remove(physicsEngine.world, b);
        });

    }

    // ============================================================
    // RESPONSIVE PHYSICS HELPERS (container-sized walls + scaling)
    // ============================================================

    function removeStaticBodies(containerId) {
        const statics = Composite.allBodies(physicsEngine.world).filter(b =>
            b.isStatic && b.containerId === containerId
        );
        Composite.remove(physicsEngine.world, statics);
    }

    // Wait until element has real dimensions (important because screens start hidden)
    function waitForSize(el, minPx = 120, cb, tries = 30) {
        const w = el?.clientWidth || 0;
        const h = el?.clientHeight || 0;

        if (w >= minPx && h >= minPx) {
            cb(w, h);
            return;
        }

        if (tries <= 0) {
            cb(Math.max(w, minPx), Math.max(h, minPx)); // fallback
            return;
        }

        setTimeout(() => waitForSize(el, minPx, cb, tries - 1), 50);
    }

    function addContainerBounds(containerEl, containerId, thickness = 200) {
        const w = containerEl.clientWidth;
        const h = containerEl.clientHeight;

        const t = thickness;
        const half = t / 2;
        const wallOptions = { isStatic: true, containerId };

        World.add(physicsEngine.world, [
            Bodies.rectangle(w / 2, -half, w + t * 2, t, wallOptions),      // top
            Bodies.rectangle(w / 2, h + half, w + t * 2, t, wallOptions),   // bottom
            Bodies.rectangle(-half, h / 2, t, h + t * 2, wallOptions),      // left
            Bodies.rectangle(w + half, h / 2, t, h + t * 2, wallOptions)    // right
        ]);
    }

    /* =========================================
       UTILITIES
    ========================================= */
    /** Save Progress to LocalBrowser Memory */
    function saveProgress() {
        const gameMap = getEl('game-map');
        const progress = {
            phase: state.phase,
            product: state.product,
            mapUnlocked: gameMap && !gameMap.classList.contains('hidden'),
            completedUnits: state.completedUnits,
            gasGradesCompleted: state.gasGradesCompleted,
            sruBestScore: state.sruBestScore,
            sruBestTime: state.sruBestTime,
            sruBestRecovered: state.sruBestRecovered
        };
        vault.setItem('refineryRunProgress', JSON.stringify(progress));
    }

    /** Safe getElementById with warning on missing elements */
    function getEl(id) {
        const el = document.getElementById(id);
        if (!el) console.warn(`[Game] Missing element: #${id}`);
        return el;
    }
    const gameContainerEl = document.getElementById('game-container');
    const MAP_JUMP_LOCK_MS = 700;
    let mapJumpLocked = false;

    function scrollGameIntoView(behavior = 'smooth') {
        if (!gameContainerEl) return;
        gameContainerEl.scrollIntoView({ behavior, block: 'start' });
    }

    function setMapButtonsDisabled(isDisabled) {
        document.querySelectorAll('#game-map .map-grid button').forEach(btn => {
            btn.disabled = isDisabled || $('game-map').classList.contains('hidden');
        });
    }

    function onTap(el, handler) {
        if (!el) return;
        el.dataset.tap='yes';

        el.addEventListener('pointerdown', function (e) {
            // Only block default behavior for touch/pen.
            // Allow mouse wheel + normal mouse interactions.
            if(e.button>0||frozen||el.disabled)return;if (e.pointerType !== 'mouse') e.preventDefault();
            handler.call(this, e);
        });
    }

    /** Track GA4 event safely */
    function track(eventName, params={}) {
        if(class50||IS_STAGING_PATH||!window.fcEvent)return;
        const unit=({'0':'home','1':'extraction','2':'distillation','3':'hydrotreating','4':state.product==='diesel'?'ulsd':state.product,'5':'logistics'})[state.phase]||state.phase;
        const choice=params.item_id||'';
        window.fcEvent(eventName,params.unit_id||unit,choice,book.mode);
    }

    /* =========================================
       V-804 CERTIFICATION SYSTEM
    ========================================= */
    // ✅ Authoritative V-804 unit list (order matters for certificate display)
    const V804_UNITS = [
        { id: 'extraction', label: 'Crude Oil Extraction' },
        { id: 'desalter', label: 'Crude Desalting' },
        { id: 'distillation', label: 'Atmospheric Distillation' },
        { id: 'pump-swap', label: 'Primary Pump Swap (Hot Standby)' },
        { id: 'hydrotreating', label: 'Hydrotreating (Sulfur Removal)' },
        { id: 'alky', label: 'HF Alkylation' },
        { id: 'reformer', label: 'Catalytic Reforming' },
        { id: 'vac', label: 'Vacuum Distillation' },
        { id: 'coker', label: 'Delayed Coking' },
        { id: 'fcc', label: 'Fluid Catalytic Cracking (FCC)' },
        { id: 'pipe-xray', label: 'Pipe X-Ray Maintenance' },
        { id: 'gasoline', label: 'Gasoline Blending & Certification' },
        { id: 'jetfuel', label: 'Jet Fuel Inspection & Certification' },
        { id: 'ulsd', label: 'ULSD Treatment & Additives' },
        { id: 'logistics', label: 'Product Logistics & Delivery' },
        { id: 'sru', label: 'Sulfur Recovery Unit (SRU)' }
    ];
    const V804_TOTAL_UNITS = V804_UNITS.length;
    function markUnitComplete(unitId) {
        if(!V804_UNITS.some(u=>u.id===unitId))return;record50(unitId);scoreUnit(unitId);window.setTimeout(celebrate50,450);
        track('unit_complete',{unit_id:unitId});
        if (!state.completedUnits.includes(unitId)) {
            state.completedUnits.push(unitId);
            earned(unitId);
            saveProgress();
            updateV804Tracker();
            updateMapUI();
            track('unit_certified', { unit_id: unitId, total: state.completedUnits.length });
            if(state.completedUnits.length===V804_TOTAL_UNITS)track('game_complete',{unit_id:'finale'});
        }
    }

    function updateV804Tracker() {
        const count = state.completedUnits.length;
        const bar = getEl('v804-progress-bar');
        const countEl = getEl('v804-count');
        const form = getEl('v804-form');
        if (bar) bar.max = V804_TOTAL_UNITS;
        if (bar) bar.value = count;
        if (countEl) countEl.textContent = `${count} / ${V804_TOTAL_UNITS}`;
        if (count >= V804_TOTAL_UNITS && form) {
            form.classList.remove('hidden');
            track('unlock_achievement', { achievement_id: 'V804_Eligible' });
        }
    }

    function updateMapUI() {
        const mapGrid = document.querySelector('.map-grid');
        if (!mapGrid) return;
        state.completedUnits.forEach(unitId => {
            const buttons = mapGrid.querySelectorAll(`button[data-unit="${unitId}"]`);
            buttons.forEach(btn => {
                if (!btn.classList.contains('unit-completed')) {
                    btn.classList.add('unit-completed');
                }
            });
        });
        updateV804Tracker();
    }

    /* =========================================
       FUN FACTS (shown between phase transitions)
    ========================================= */
    const funFacts = {
        coke:{emoji:'🪨',text:'Petroleum coke forms in the drum.'},
        extraction: {
            emoji: '🛢️🌍',
            text: "Crude oil isn't just black sludge! It can be green, yellow, or clear, and flow like water or be thick like peanut butter. Engineers call it 'light/heavy' and 'sweet/sour' (based on sulfur). Because every refinery is built like a giant, custom kitchen, they buy different 'flavors' of crude from all over the globe to blend the perfect recipe!"
        },
        desalter: {
            emoji: '⚡',
            text: "Desalters use electric fields of up to 35,000 volts to separate salt and water from crude oil. Without this step, salt would corrode the refinery's pipes and equipment!"
        },
        distillation_lpg: {
            emoji: '💨',
            text: "LPG stands for Liquefied Petroleum Gas. It's the lightest product from the tower and is used in BBQ grills, camping stoves, and even as a fuel for some cars!"
        },
        distillation_naphtha: {
            emoji: '🧪',
            text: "Naphtha is a key ingredient in making gasoline, but it's also used to produce plastics, synthetic rubber, and even some medicines!"
        },
        distillation_jetfuel: {
            emoji: '✈️',
            text: "Jet fuel must pass over 20 quality tests before it goes into a plane. It's engineered to stay liquid even at -40°F at cruising altitude!"
        },
        distillation_diesel: {
            emoji: '🚛',
            text: "Diesel fuel contains about 10% more energy per gallon than gasoline. That extra energy is why heavy trucks, trains, and ships prefer diesel!"
        },
        distillation_resid: {
            emoji: '🪨',
            text: "Resid is so thick and heavy it barely flows at room temperature! Refineries use special vacuum and thermal processes to squeeze every last drop of value from it."
        },
        sulfur: {
            emoji: '🔬',
            text: "Sulfur removed from fuel becomes a useful byproduct! Most of the world's sulfur supply actually comes from oil refineries, and it's used to make fertilizer, rubber, and medicine."
        },
        pipe_xray: {
            emoji: '☢️',
            text: "Refineries use industrial radiography (similar to medical X-rays) to literally see through thick steel pipes! Finding thin spots early allows engineers to clamp or replace them during scheduled maintenance instead of experiencing a sudden, dangerous leak."
        },
        pump_swap: {
            emoji: '🔄',
            text: "Refineries often install critical pumps in pairs so one can keep the unit running while the other is swapped out. Operators call this a hot standby or hot swap, and the order matters because pumps must stay full of liquid to avoid seal damage, cavitation, and reverse flow."
        },
        alky: {
            emoji: '⛽',
            text: "Alkylate is a clean, high-octane gasoline blending component. It has very low sulfur, no olefins, and no aromatics. This makes it burn smooth and reliably, making it a premium blendstock!"
        },
        reformer: {
            emoji: '🔬',
            text: "Catalytic Reformers don't just make high-octane gasoline — they also produce hydrogen gas as a byproduct, which the refinery recycles into other units!"
        },
        vac: {
            emoji: '🌡️',
            text: "By lowering the pressure inside the vacuum tower, heavy oil can be separated at much lower temperatures. This saves energy and prevents the oil from thermally cracking!"
        },
        coker: {
            emoji: '🔥🪨',
            text: "The Coker unit acts like the refinery's heavy-duty oven! It uses intense heat (over 900°F) to thermally crack the absolute thickest, heaviest leftover oil into valuable gasoline and diesel. The solid leftover from this extreme baking process is petroleum coke, which is often used to make steel, aluminum, and batteries!"
        },
        
        fcc_gasoline: {
          emoji: '🔥⛽',
          text: "Roughly 40% of global gasoline volume is produced from FCC units, making FCC gasoline the single largest contributor to the worldwide gasoline pool. Because it can contain sulfur and reactive olefins, it typically needs hydrotreating before blending for stability and emissions compliance."
        },

        fcc: {
            emoji: '🔥',
            text: "The FCC is often called the heart of the refinery. Its catalyst circulates at over 1,000°F and can crack millions of pounds of heavy oil into gasoline and diesel every single day!"
        },
        get blending() {
            return getBlendingFunFact();
        }
    };

    let pendingResume = null;
    const DEFAULT_PUMP_SWAP_ROUTE = Object.freeze({ product: 'jetfuel', nextPhase: '3' });
    const DEFAULT_PIPE_XRAY_ROUTE = Object.freeze({ product: 'diesel', nextPhase: '3' });
    let pumpSwapRouteContext = { ...DEFAULT_PUMP_SWAP_ROUTE };
    let pipeXrayRouteContext = { ...DEFAULT_PIPE_XRAY_ROUTE };
        
    function startOrResume() {
        track('run_start',{unit_id:'home'});
        const missionButton=requestedUnit();
        if(missionButton){
          book.route=[];track('mission_start',{unit_id:missionButton.dataset.unit});
          options50.delete('mission');delete document.querySelector('.btn-splash').dataset.missionName;
          try{const url=new URL(location.href);url.searchParams.delete('mission');history.replaceState(null,'',url)}catch{}
          if(missionButton.dataset.bonus!=null){
            openPanel('map');$('extras46').querySelector('[data-do="go'+missionButton.dataset.bonus+'"]').click();return;
          }
          mapJump(missionButton.dataset.phase,missionButton.dataset.product||undefined);return;
        }
        // If no saved game, start fresh
        if (!pendingResume || !pendingResume.phase) {
            showPhase('1');
            return;
        }
        
        const p = pendingResume.phase;
        
        // If they left at the end flow, start a fresh run at Extraction
        if (p === 'finale' || p === 'transport') {
            // Keep mapUnlocked, but reset game run state
            resetGame();        // resetGame already preserves mapUnlocked in storage
            return;
        }
        
        if (p === 'pump-swap') {
            startPumpSwap({
                product: pendingResume.product || DEFAULT_PUMP_SWAP_ROUTE.product,
                nextPhase: DEFAULT_PUMP_SWAP_ROUTE.nextPhase
            });
            return;
        }

        if (p === 'pipe-xray') {
            startPipeXray({
                product: pendingResume.product || DEFAULT_PIPE_XRAY_ROUTE.product,
                nextPhase: DEFAULT_PIPE_XRAY_ROUTE.nextPhase
            });
            return;
        }

        // Otherwise resume from saved phase/product using existing mapJump logic
        mapJump(p, pendingResume.product);
    }

    let funFactTimeout = null;
    let funFactCallbackTimeout = null;
    let currentFunFactDismiss = null;
    let funFactSequence = 0;

    function getBlendingFunFact(product = state.product) {
        const facts = {
            gasoline: { emoji: '⛽', text: "Refineries run lab tests on every gasoline blend before it ships. Octane, Reid Vapor Pressure, and distillation curves are all checked against regulated seasonal specs. A $0.10/gallon optimization decision at the blender can translate to millions annually, so refineries target <0.3 giveaway. Not shown, 10% Ethanol boosts octane by ~3.5 and RVP by 1 PSI significantly changing recipes." },
            jetfuel:  { emoji: '✈️', text: "Jet fuel lab certification is among the most rigorous in the industry. Flash point, freeze point, sulfur content, density, and smoke point are all checked before any batch is cleared for aviation use. One off-spec batch can contaminate an entire airport tank farm." },
            diesel:   { emoji: '🛢️', text: "Ultra-Low Sulfur Diesel is treated with additives at the ppm level — that's parts per million, roughly equivalent to a few drops in a swimming pool. Getting the dosage exactly right is both a quality and a cost issue." }
        };
        return facts[product] || facts.gasoline;
    }

    const FACT_BROWSER_LOGISTICS_ENTRIES = Object.freeze([
        {
            key: 'logistics_truck',
            emoji: '🚛',
            text: 'Tanker trucks deliver fuel directly to local gas stations and businesses. Each truck carries about 9,000 gallons, enough to fuel roughly 600 cars.'
        },
        {
            key: 'logistics_pipeline',
            emoji: '🟤',
            text: 'Pipelines move huge amounts of fuel underground across the country. They can carry millions of gallons per day at about 3–5 mph and operate continuously in almost any weather.'
        },
        {
            key: 'logistics_barge',
            emoji: '🛳️',
            text: 'River barges move fuel efficiently through inland waterways. A single barge can hold about 1 million gallons, which is roughly the same as 100 tanker trucks.'
        },
        {
            key: 'logistics_railcar',
            emoji: '🚂',
            text: 'Rail tank cars move fuel over long distances where pipelines do not reach. A single rail tank car carries about 30,000 gallons, more than three tanker trucks.'
        },
        {
            key: 'logistics_ship',
            emoji: '🚢',
            text: 'Ocean product tankers move massive fuel volumes between ports. A typical product ship can hold more than 10 million gallons, enough to fuel about 1 million cars.'
        }
    ]);

    const FACT_BROWSER_ENTRIES = Object.freeze([
        { key: 'extraction', ...funFacts.extraction },
        { key: 'desalter', ...funFacts.desalter },
        { key: 'distillation_lpg', ...funFacts.distillation_lpg },
        { key: 'distillation_naphtha', ...funFacts.distillation_naphtha },
        { key: 'distillation_jetfuel', ...funFacts.distillation_jetfuel },
        { key: 'distillation_diesel', ...funFacts.distillation_diesel },
        { key: 'distillation_resid', ...funFacts.distillation_resid },
        { key: 'sulfur', ...funFacts.sulfur },
        { key: 'pipe_xray', ...funFacts.pipe_xray },
        { key: 'pump_swap', ...funFacts.pump_swap },
        { key: 'alky', ...funFacts.alky },
        { key: 'reformer', ...funFacts.reformer },
        { key: 'vac', ...funFacts.vac },
        { key: 'coker', ...funFacts.coker },
        { key: 'coke', ...funFacts.coke },
        { key: 'fcc_gasoline', ...funFacts.fcc_gasoline },
        { key: 'fcc', ...funFacts.fcc },
        { key: 'blending_gasoline', ...getBlendingFunFact('gasoline') },
        { key: 'blending_jetfuel', ...getBlendingFunFact('jetfuel') },
        { key: 'blending_diesel', ...getBlendingFunFact('diesel') }
    ]);
    const FINALE_FACT_BROWSER_ENTRIES = Object.freeze([
        {
            key: 'logistics_summary',
            emoji: '🌎',
            text: 'The United States uses about 630 million gallons of fuel every day, so refineries and fuel distribution systems have to work constantly to keep homes, farms, factories, trucks, ships, and planes supplied.'
        },
        {
            key: 'finale_supply_chain',
            emoji: '🔗',
            text: 'No single transport mode does it all. Pipelines, tanker trucks, railcars, barges, and ocean tankers work together so finished fuels can reach consumers safely and reliably.'
        }
    ]);

    function getULSDFactBrowserEntries() {
        if (typeof ULSD_TREATMENT_POOL === 'undefined') return [];
        return ULSD_TREATMENT_POOL.map(treatment => ({
            key: `ulsd_${treatment.id}`,
            emoji: treatment.emoji,
            text: treatment.hint
        }));
    }

    function getJetFactBrowserEntries() {
        if (typeof JET_LIMITS === 'undefined') return [];
        const entries = [{
            key: 'jet_certification',
            emoji: '✈️',
            text: 'Jet A certification requires multiple checks before any cargo tank is approved. Flash point, freeze point, sulfur content, density, and smoke point all help show whether the fuel is safe to handle and clean enough to burn in turbine equipment.'
        }];
        const jetFactText = {
            flash: 'Flash point measures how hot the fuel must get before it gives off enough vapor to ignite. Jet fuel needs a high flash point so it is safer to store, transfer, and handle on the ground.',
            freeze: 'Freeze point tells you how cold the fuel can get before wax crystals start forming. Jet fuel has to stay fluid at high altitude, where outside air can drop well below -40°F.',
            sulfur: 'Sulfur content affects corrosion, emissions, and overall fuel cleanliness. Lower sulfur is generally better for both equipment protection and air quality.',
            density: 'Density affects how much mass and energy fit into a given tank volume. If density drifts out of range, flight planning and fuel system performance can both be affected.',
            smoke: 'Smoke point is a quick measure of how cleanly the fuel burns. A higher smoke point means less soot formation in the flame, which helps protect turbine hot sections from carbon deposits.'
        };
        Object.entries(JET_LIMITS).forEach(([key, limit]) => {
            entries.push({
                key: `jet_${key}`,
                emoji: limit.emoji,
                text: jetFactText[key]
            });
        });
        return entries;
    }

    function getGasolineFactBrowserEntries() {
        if (typeof GAS_PRODUCTS === 'undefined' || typeof GAS_COMPONENTS === 'undefined') return [];
        const gradeEntries = Object.entries(GAS_PRODUCTS).map(([key, product]) => ({
            key: `gas_grade_${key}`,
            emoji: '⛽',
            text: `${product.label} gasoline must reach at least ${product.minOctane} octane while staying at or below ${product.maxRVP} psi RVP. ${product.maxRVP <= 9 ? 'Summer gasoline has a tighter vapor-pressure limit to control evaporative emissions.' : 'Winter gasoline allows a higher vapor-pressure limit to improve cold-start performance.'}`
        }));
        const componentEntries = Object.entries(GAS_COMPONENTS).map(([key, component]) => ({
            key: `gas_component_${key}`,
            emoji: '🧪',
            text: component.desc
        }));
        return [...gradeEntries, ...componentEntries];
    }

    function getFactBrowserEntries() {
        return [
            ...FACT_BROWSER_ENTRIES,
            ...getULSDFactBrowserEntries(),
            ...getJetFactBrowserEntries(),
            ...getGasolineFactBrowserEntries(),
            ...FACT_BROWSER_LOGISTICS_ENTRIES,
            ...FINALE_FACT_BROWSER_ENTRIES
        ];
    }
    let factBrowserState = {
        active: false,
        index: 0
    };

    function setFunFactOverlayMode(mode) {
        const overlay = getEl('fun-fact-overlay');
        const controls = getEl('fun-fact-controls');
        const counter = getEl('fun-fact-counter');
        const tapHint = getEl('fun-fact-tap');
        const isBrowser = mode === 'browser';

        if (overlay) {
            overlay.classList.toggle('is-browser', isBrowser);
            overlay.style.cursor = isBrowser ? 'default' : 'pointer';
        }
        if (controls) controls.classList.toggle('hidden', !isBrowser);
        if (counter) counter.classList.toggle('hidden', !isBrowser);
        if (tapHint) tapHint.classList.toggle('hidden', isBrowser);
    }

    function renderFunFactOverlay(fact, options = {}) {
        const overlay = getEl('fun-fact-overlay');
        const labelEl = getEl('fun-fact-label');
        const emojiEl = getEl('fun-fact-emoji');
        const textEl = getEl('fun-fact-text');
        const counterEl = getEl('fun-fact-counter');
        const tapHint = getEl('fun-fact-tap');
        const prevBtn = getEl('fun-fact-prev-btn');
        const nextBtn = getEl('fun-fact-next-btn');

        if (!overlay || !emojiEl || !textEl) return null;

        setFunFactOverlayMode(options.mode || 'tap');
        if (labelEl) labelEl.textContent = options.label || 'Did You Know?';
        emojiEl.innerText = fact.emoji;
        factCopy(fact, options.mode);overlay.scrollTop=0;textEl.scrollTop=0;
        const sample=$('sample53');
        sample.hidden=true;
        if (counterEl) counterEl.textContent = options.counter || '';
        if (tapHint) tapHint.textContent = fact===funFacts.coke?'Back to Coker products':'Continue';
        if (prevBtn) prevBtn.disabled = Boolean(options.disablePrev);
        if (nextBtn) nextBtn.disabled = Boolean(options.disableNext);
        overlay.classList.add('active');
        window.requestAnimationFrame(()=>{if(overlay.classList.contains('active'))(options.mode==='browser'?nextBtn:tapHint)?.focus({preventScroll:true})});
        return overlay;
    }

    function showFactBrowserEntry(index) {
        const facts = getFactBrowserEntries();
        if (!facts.length) return;
        const safeIndex = Math.max(0, Math.min(index, facts.length - 1));
        factBrowserState.active = true;
        factBrowserState.index = safeIndex;
        const entry = facts[safeIndex];
        renderFunFactOverlay(entry, {
            label: 'Just the Facts',
            mode: 'browser',
            counter: `${safeIndex + 1} / ${facts.length}`,
            disablePrev: safeIndex === 0,
            disableNext: safeIndex === facts.length - 1
        });
    }

    function openFactsBrowser(startIndex = 0) {
        cancelFunFactFlow({ hideOverlay: false });
        showFactBrowserEntry(startIndex);
        scrollGameIntoView();
    }

    function nextFact() {
        if (!factBrowserState.active) return;
        showFactBrowserEntry(factBrowserState.index + 1);
    }

    function previousFact() {
        if (!factBrowserState.active) return;
        showFactBrowserEntry(factBrowserState.index - 1);
    }

    function closeFactsBrowser() {
        const wasActive = factBrowserState.active;
        cancelFunFactFlow();
        if (wasActive && activePhaseId !== '0') {
            showPhase('0', { skipSave: true, skipEnter: true });
            return;
        }
        scrollGameIntoView();
    }

    function cancelFunFactFlow(options = {}) {
        const { hideOverlay = true } = options;
        const overlay = getEl('fun-fact-overlay');

        if (funFactTimeout) {
            clearTimeout(funFactTimeout);
            funFactTimeout = null;
        }
        if (funFactCallbackTimeout) {
            clearTimeout(funFactCallbackTimeout);
            funFactCallbackTimeout = null;
        }
        if (currentFunFactDismiss && overlay) {
            
            currentFunFactDismiss = null;
        }
        factBrowserState.active = false;
        setFunFactOverlayMode('tap');
        if (hideOverlay && overlay) {
            overlay.classList.remove('active');
        }
        funFactSequence += 1;
    }

    function showFunFact(factKey, callback) {
        const fact = funFacts[factKey];
        if (!fact) { if (callback) callback(); return; }

        cancelFunFactFlow();
        const funFactToken = funFactSequence;
        const overlay = renderFunFactOverlay(fact, {
            label: 'Did You Know?',
            mode: 'tap',
            tapText: 'Continue'
        });
        if (!overlay) { if (callback) callback(); return; }

        let dismissed = false;
        function dismiss() {
            if (dismissed) return;stop520();
            dismissed = true;
            if (funFactTimeout) {
                clearTimeout(funFactTimeout);
                funFactTimeout = null;
            }
            overlay.classList.remove('active');
            
            currentFunFactDismiss = null;
            funFactCallbackTimeout = setTimeout(() => {
                if (funFactSequence !== funFactToken) return;
                funFactCallbackTimeout = null;
                if (callback) callback();
            }, 300);
        }

        currentFunFactDismiss = dismiss;
        // Only Continue advances a lesson. Reading and scrolling keep the card open.
        
    }

    /* =========================================
       CONFETTI (with RAF leak prevention)
    ========================================= */
    let confettiRAF = null;

    function triggerConfetti() {
        // Cancel any existing animation loop
        if (confettiRAF) {
            cancelAnimationFrame(confettiRAF);
            confettiRAF = null;
        }

        const canvas = getEl('confetti-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const container = getEl('game-container');
        if (!container) return;

        canvas.width = container.offsetWidth;
        canvas.height = container.offsetHeight;

        const pieces = [];
        for (let i = 0; i < 100; i++) {
            pieces.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height - canvas.height,
                w: Math.random() * 10 + 5,
                h: Math.random() * 10 + 5,
                color: `hsl(${Math.random() * 360}, 100%, 50%)`,
                vy: Math.random() * 3 + 2
            });
        }

        function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = false;
    pieces.forEach(p => {
        p.y += p.vy;
        if (p.y < canvas.height) active = true;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.w, p.h);
    });
    const finale = getEl('finale');
    const confettiAllowed = (finale && finale.classList.contains('active')) || activePhaseId === 'sru';
    if (active && confettiAllowed) {
        confettiRAF = requestAnimationFrame(draw);
    } else {
        confettiRAF = null;
    }
}
confettiRAF = requestAnimationFrame(draw);
    }

/* =========================================
   SCREEN TRANSITIONS
========================================= */
const screens = document.querySelectorAll('.screen');

let suppressAutosave = false;
let phaseTransitionTimeout = null;
let phaseActivationToken = 0;
let stageHeightLockToken = 0;
let activePhaseId = (() => {
    const activeScreen = document.querySelector('.screen.active');
    if (!activeScreen) return '0';
    return activeScreen.id === 'finale'
        ? 'finale'
        : activeScreen.id.replace(/^phase-/, '');
})();

const phaseTaskBuckets = new Map();

function clearTimerCollection(arr) {
    if (!Array.isArray(arr)) return;
    arr.forEach(item => {
        if (typeof item === 'function') item();
        else {
            clearTimeout(item);
            clearInterval(item);
        }
    });
    arr.length = 0;
}

function getPhaseTaskBucket(phaseId) {
    const key = String(phaseId);
    if (!phaseTaskBuckets.has(key)) {
        phaseTaskBuckets.set(key, {
            timeouts: new Set(),
            intervals: new Set(),
            cleanups: new Set()
        });
    }
    return phaseTaskBuckets.get(key);
}

function registerPhaseTimeout(phaseId, callback, delay) {
    const bucket = getPhaseTaskBucket(phaseId);
    const id = setTimeout(() => {
        bucket.timeouts.delete(id);
        callback();
    }, delay);
    bucket.timeouts.add(id);
    return id;
}

function registerPhaseInterval(phaseId, callback, delay) {
    const bucket = getPhaseTaskBucket(phaseId);
    const id = setInterval(callback, delay);
    bucket.intervals.add(id);
    return id;
}

function registerPhaseCleanup(phaseId, cleanup) {
    if (typeof cleanup !== 'function') return cleanup;
    getPhaseTaskBucket(phaseId).cleanups.add(cleanup);
    return cleanup;
}

function clearPhaseTasks(phaseId) {
    const bucket = phaseTaskBuckets.get(String(phaseId));
    if (!bucket) return;

    bucket.timeouts.forEach(clearTimeout);
    bucket.intervals.forEach(clearInterval);
    bucket.cleanups.forEach(cleanup => {
        try {
            cleanup();
        } catch (err) {
            console.error(`[Game] Cleanup failed for phase ${phaseId}`, err);
        }
    });

    bucket.timeouts.clear();
    bucket.intervals.clear();
    bucket.cleanups.clear();
}

function cancelSulfurSetup() {
    sulfurSetupToken += 1;
    if (sulfurSetupTimeout) {
        clearTimeout(sulfurSetupTimeout);
        sulfurSetupTimeout = null;
    }
    if (window.sulfurAntiStuck) {
        Matter.Events.off(physicsEngine, 'beforeUpdate', window.sulfurAntiStuck);
        window.sulfurAntiStuck = null;
    }
}

function cancelVacSetup() {
    vacSetupToken += 1;
    if (vacSetupTimeout) {
        clearTimeout(vacSetupTimeout);
        vacSetupTimeout = null;
    }
}

function cleanupDesalterPhase() {
    clearTimerCollection(desalterTimeouts);
    clearPhysics('desalter-container');
}

function cleanupSulfurPhase() {
    cancelSulfurSetup();
    clearPhysics('sulfur-container');
}

function cleanupVacPhase() {
    cancelVacSetup();
    clearTimerCollection(vacTimeouts);
    clearTimerCollection(vacIntervals);
    clearPhysics('vac-container');
    const oldRestart = document.getElementById('vac-restart-btn');
    if (oldRestart) oldRestart.remove();
}

function cleanupAlkyPhase() {
    clearTimerCollection(typeof alkyIntervals !== 'undefined' ? alkyIntervals : null);
    document.querySelectorAll('.alky-mol, .alky-tar').forEach(e => e.remove());
    if (window.alkyAntiStuck && typeof physicsEngine !== 'undefined') {
        Matter.Events.off(physicsEngine, 'afterUpdate', window.alkyAntiStuck);
        window.alkyAntiStuck = null;
    }
    if (typeof clearPhysics === 'function') clearPhysics('alky-settler');
}

function cleanupLabPhase() {
    if (state.jetTimerInterval) {
        clearInterval(state.jetTimerInterval);
        state.jetTimerInterval = null;
    }
    if (state.ulsdTimerInterval) {
        clearInterval(state.ulsdTimerInterval);
        state.ulsdTimerInterval = null;
    }
    state.gasolineIntroShown = false;
    state.jetIntroShown = false;
    window.controller43?.abort();window.stopPour43=null;
    clearTimerCollection(typeof ulsdToteIntervals !== 'undefined' ? ulsdToteIntervals : null);
}

function cleanupPumpSwapPhase() {

    if(state.phase!=='pump-swap')showSteps44=false;
    all('.step44').forEach(n=>n.remove());
    all('.pump-toggle').forEach(b=>b.removeAttribute('aria-description'));
    if (typeof pumpGameLoop !== 'undefined' && pumpGameLoop !== null) {
        clearInterval(pumpGameLoop);
        pumpGameLoop = null;
    }
    closePumpProcedurePopup();
}

function cleanupCokerPhase() {
    cokerController.abort();
    clearTimerCollection(typeof cokerIntervals !== 'undefined' ? cokerIntervals : null);
    if (typeof isContinuousCoking !== 'undefined') {
        isContinuousCoking = false;
    }
    Matter.Events.off(physicsEngine, 'collisionStart');
    clearPhysics('coker-drum');
}

function cleanupFCCPhase() {
    clearTimerCollection(typeof fccIntervals !== 'undefined' ? fccIntervals : null);
    clearPhysics('fcc-container');
}

function cleanupPipeXrayPhase() {
    cleanupPipeXray();
}

const phaseLifecycle = {
    '1': { enter: setupExtraction },
    'desalter': { enter: setupDesalter, exit: cleanupDesalterPhase },
    '3': { enter: setupSulfurGame, exit: cleanupSulfurPhase },
    'alky': { enter: setupAlky, exit: cleanupAlkyPhase },
    'reformer': { enter: setupReformer },
    'vac': { enter: setupVac, exit: cleanupVacPhase },
    'coker': { enter: setupCoker, exit: cleanupCokerPhase },
    'coker-frac': { enter: setupCokerFrac },
    'fcc': { enter: setupFCC, exit: cleanupFCCPhase },
    '4': { enter: setupMinigame, exit: cleanupLabPhase },
    '5': {
        enter: () => {
            if (!state.product) state.product = 'gasoline';
            updateProductIcon();
        }
    },
    'sru': { enter: setupSRU, exit: cleanupSRUPhase },
    'pipe-xray': { enter: setupPipeXray, exit: cleanupPipeXrayPhase },
    'pump-swap': {
        enter: () => {
            if (!pumpGameLoop) {
                initializePumpSwapSession();
            }
        },
        exit: cleanupPumpSwapPhase
    }
};

function getPhaseScreen(phaseId) {
    return document.getElementById(`phase-${phaseId}`) || (phaseId === 'finale' ? document.getElementById('finale') : null);
}

function assertSingleActiveScreen() {
    debugAssert(document.querySelectorAll('.screen.active').length === 1, 'Exactly one screen should be active.', {
        activeScreens: Array.from(document.querySelectorAll('.screen.active')).map(node => node.id)
    });
}

function measureStageHeight(screenEl) {
    if (!screenEl) return 0;
    return Math.max(screenEl.scrollHeight || 0, screenEl.offsetHeight || 0, screenEl.getBoundingClientRect().height || 0);
}

function lockGameContainerHeight(height) {
    if (!gameContainerEl) return 0;
    const nextHeight = Math.max(
        Math.ceil(height || 0),
        Math.ceil(gameContainerEl.getBoundingClientRect().height || 0),
        Math.ceil(gameContainerEl.scrollHeight || 0)
    );
    if (nextHeight > 0) {
        gameContainerEl.style.minHeight = `${nextHeight}px`;
    }
    stageHeightLockToken += 1;
    return stageHeightLockToken;
}

function releaseGameContainerHeight(lockToken) {
    if (!gameContainerEl || lockToken !== stageHeightLockToken) return;
    const activeScreen = getPhaseScreen(activePhaseId);
    const activeHeight = measureStageHeight(activeScreen);

    if (activeHeight > 0) {
        gameContainerEl.style.minHeight = `${Math.ceil(activeHeight)}px`;
        requestAnimationFrame(() => {
            if (lockToken !== stageHeightLockToken || !gameContainerEl) return;
            gameContainerEl.style.minHeight = '';
        });
        return;
    }

    gameContainerEl.style.minHeight = '';
}

function runPhaseExit(phaseId) {
    if (!phaseId) return;
    clearPhaseTasks(phaseId);
    const definition = phaseLifecycle[phaseId];
    if (definition && typeof definition.exit === 'function') {
        definition.exit();
    }
}

function runPhaseEnter(phaseId, activationToken, options = {}) {
    if (activationToken !== phaseActivationToken || options.skipEnter) return;
    const definition = phaseLifecycle[phaseId];
    if (definition && typeof definition.enter === 'function') {
        definition.enter();
    }
    assertSingleActiveScreen();
}

function showPhase(phaseId, options = {}) {
    phaseId=String(phaseId);
    leaveStage(phaseId==='4'?'lab-'+state.product:phaseId);
    
    const { skipSave = false, skipEnter = false } = options;
    const nextScreen = getPhaseScreen(phaseId);
    if (!nextScreen) {
        debugAssert(false, `Missing target screen for phase ${phaseId}`);
        return;
    }

    const previousPhaseId = activePhaseId;
    const previousScreen = getPhaseScreen(previousPhaseId);
    const heightLockToken = lockGameContainerHeight(measureStageHeight(previousScreen));
    if (phaseTransitionTimeout) {
        clearTimeout(phaseTransitionTimeout);
        phaseTransitionTimeout = null;
    }

    cancelFunFactFlow();
    closeGasolineIntroCard();
    closeJetIntroCard();

    phaseActivationToken += 1;
    const activationToken = phaseActivationToken;

    state.phase = phaseId;
    syncPhysicsForPhase(phaseId);

    if (!suppressAutosave && !skipSave) {
        saveProgress();
    }

    if (previousPhaseId) {
        runPhaseExit(previousPhaseId);
    }



    phaseTransitionTimeout = setTimeout(() => {
        if (activationToken !== phaseActivationToken) return;

        screens.forEach(screen=>screen.classList.toggle('active',screen===nextScreen));
        prepareStage(phaseId,nextScreen);
        activePhaseId = phaseId;
        phaseTransitionTimeout = null;
        if(phaseId!=='0') track('level_start');

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                if (activationToken !== phaseActivationToken) return;
                runPhaseEnter(phaseId, activationToken, { skipEnter });
                enhanceStage(phaseId,nextScreen);
                requestAnimationFrame(() => {
                    releaseGameContainerHeight(heightLockToken);
                });
            });
        });
    }, 0);
}

/* =========================================
   MAP JUMP
========================================= */
function mapJump(phaseId, defaultProduct) {
    if (mapJumpLocked) return;
    mapJumpLocked = true;
    setMapButtonsDisabled(true);
    window.setTimeout(() => {
        mapJumpLocked = false;
        setMapButtonsDisabled(false);
    }, MAP_JUMP_LOCK_MS);

    

    physicsEngine.world.gravity.y = 1;
    cancelFunFactFlow();

    if(!defaultProduct) state.product=({'1':null,'desalter':null,'2':null,alky:'lpg',reformer:'naphtha',vac:'resid',coker:'resid',fcc:'gasoil',sru:null})[phaseId]??(['1','desalter','2','sru'].includes(phaseId)?null:state.product);
    if (phaseId === 'pump-swap') {
        startPumpSwap({
            product: defaultProduct || DEFAULT_PUMP_SWAP_ROUTE.product,
            nextPhase: DEFAULT_PUMP_SWAP_ROUTE.nextPhase
        });
        return;
    }

    if (phaseId === 'pipe-xray') {
        startPipeXray({
            product: defaultProduct || DEFAULT_PIPE_XRAY_ROUTE.product,
            nextPhase: DEFAULT_PIPE_XRAY_ROUTE.nextPhase
        });
        return;
    }

    if (defaultProduct) state.product = defaultProduct;

    scrollGameIntoView();
    showPhase(phaseId);
}

/* =========================================

PHASE 1: EXTRACTION (Continuous Volume)

========================================= */

/* =========================================
   PHASE 1: EXTRACTION (Enhanced Visual)
   ========================================= */

const pumpBtn = getEl('pump-btn');
const pumpjack = getEl('pumpjack');
const tankContainer = document.querySelector('.tank-container');
function setupExtraction(){
 state.clicks=0;
 pumpBtn.disabled=false;
 pumpBtn.textContent='Pump oil · 0/5';
 $('pumpScene').classList.remove('lifting');
 $('fill42').style.transform='scaleY(0)';
 $('tankRead42').textContent='0%';
 all('#stroke42 i').forEach(e=>e.classList.remove('full'));
}
function handlePump(){
 if(state.clicks>=5||state.phase!=='1'||frozen)return;
 const n=++state.clicks,scene=$('pumpScene');
 scene.classList.remove('lifting');void scene.offsetWidth;scene.classList.add('lifting');
 $('fill42').style.transform='scaleY('+(n/5)+')';
 $('tankRead42').textContent=n*20+'%';
 all('#stroke42 i')[n-1].classList.add('full');
 pumpBtn.textContent=n===5?'Tank full!':'Pump oil · '+n+'/5';
 tone(220+55*n);
 if(n===5){
   pumpBtn.disabled=true;markUnitComplete('extraction');
   registerPhaseTimeout('1',()=>showFunFact('extraction',()=>showPhase('desalter')),1200);
 }
}
[pumpBtn,pumpjack,tankContainer].forEach(el=>onTap(el,handlePump));
function sulfurShot(el,body,vat){
 const x=body.position.x,y=body.position.y;
 el.remove();
 const fx=document.createElement('div');fx.className='reaction42';
 fx.style.setProperty('--gasLeft',Math.max(-x+4,Math.min(-34,vat.clientWidth-x-72))+'px');
 fx.style.left=x+'px';fx.style.top=y+'px';
 fx.style.setProperty('--fromL',(10-x)+'px');fx.style.setProperty('--fromR',(vat.clientWidth-x-10)+'px');
 fx.style.setProperty('--rise',(-y-42)+'px');
 fx.innerHTML='<b>S</b><i>H</i><i>H</i><strong>H₂S ↑</strong>';
 vat.appendChild(fx);
 setTimeout(()=>fx.remove(),1250);
}



/* =========================================
PHASE 1b: DESALTER
========================================= */
function setupDesalter() {
    const container = getEl('desalter-container');
    const statusEl = getEl('desalter-status');
    const toTowerBtn = getEl('to-tower-btn');
    const restartBtn = getEl('desalter-restart-btn');

    if (!container || !statusEl) return;

    // Clean up any old game loops (defensive: clear both timeout + interval ids)
    desalterTimeouts.forEach(id => {
        clearTimeout(id);
        clearInterval(id);
    });
    desalterTimeouts = [];

    container.innerHTML = '';
    container.style.borderColor = 'var(--color-gray-400)';
    statusEl.style.color = 'var(--color-navy)';

    if (toTowerBtn) toTowerBtn.classList.add('hidden');
    if (restartBtn) restartBtn.classList.add('hidden');

    let health = 3;
    $('saltClock').value=8;let oilZapped = 0;   // Tracks bad zaps
    let isGameOver = false;

    let caught=0,passed=0;
    container.dataset.oil='0';
    container.classList.remove('spill513');
    const header=$('desalter-title'), tip=header.nextElementSibling;
    header.textContent='Desalter';
    tip.textContent='Tap salt 🧂 and water 💧. Let oil flow past.';
    $('saltClock').hidden=false;
    container.innerHTML='<div aria-hidden="true" class="current513"><span>› › ›</span> Oil to tower ↗</div><div class="drain513" aria-hidden="true">↓ Salty water</div>';
    function updateHealth() {
        statusEl.textContent='♥'.repeat(health)+'♡'.repeat(3-health)+'   ·   '+(oilZapped?'Oil in wastewater 1/2':'Caught '+caught)+'   ·   '+$('saltClock').value+'s';
        statusEl.style.color=oilZapped?'#98420e':'#10375b';
    }
    function sink513(el,oil){
        const r=el.getBoundingClientRect(),v=container.getBoundingClientRect();
        const dot=document.createElement('span');
        dot.className='fall513'+(oil?' black513':'');dot.setAttribute('aria-hidden','true');
        const x=(r.left+r.width/2-v.left)/v.width*container.offsetWidth-17;
        const y=(r.top+r.height/2-v.top)/v.height*container.offsetHeight-17;
        dot.style.left=x+'px';dot.style.top=y+'px';container.append(dot);
        const dx=(oil?72:142)-x,dy=container.clientHeight-45-y;
        dot.animate([{transform:'translate(0,0)'},{transform:'translate('+dx+'px,'+dy+'px)',offset:.72},{transform:'translate('+dx+'px,'+(dy+25)+'px) scale(.5)',opacity:0}],{duration:oil?640:360,fill:'forwards'}).onfinish=()=>dot.remove();
        el.remove();
    }
    function endRound(oily){
        if(isGameOver)return;
        isGameOver=true;clearTimerCollection(desalterTimeouts);
        $('saltClock').hidden=true;
        container.querySelectorAll('.flowing-drop').forEach(el=>el.remove());
        restartBtn.classList.remove('hidden');
        statusEl.style.color='#943b13';
        if(!oily){
            header.textContent='Salt slipped through!';
            tip.textContent='Salty water can carry salt into the tower and cause corrosion.';
            statusEl.textContent='Catch the salt and water before they escape.';
            container.style.borderColor='#cb7026';
            coach();scheduleFit();return;
        }
        header.textContent='Oil in the wastewater!';
        tip.textContent='You knocked two oil drops into the salty water. Now the treatment plant has extra work.';
        statusEl.textContent='Tap both floating slicks to skim off the oil.';
        container.style.borderColor='#245374';container.classList.add('spill513');
        container.innerHTML=`<div class="basin513">
          <b>Oil–water separator</b>
          <svg viewBox="0 0 270 270" width="100%" height="100%" aria-hidden="true">
          <defs><linearGradient id="water513" x2="0" y2="1"><stop stop-color="#55d7d6"/><stop offset="1" stop-color="#0f567e"/></linearGradient></defs>
          <path d="M0 124Q30 114 60 124T120 124T180 124T240 124T300 124V270H0Z" fill="url(#water513)" stroke="#fff" stroke-width="4"/>
          <path d="M0 58H26Q46 58 46 79V102M270 184H222V105" fill="none" stroke="#193e5d" stroke-width="22"/>
          <path d="M0 58H26Q46 58 46 79V102M270 184H222V105" fill="none" stroke="#86aebb" stroke-width="12"/>
          <path d="M46 106V122" stroke="#2485aa" stroke-width="9" stroke-dasharray="4 3"/>
          <g fill="none" stroke="#d9ffff" stroke-width="2" opacity=".65"><circle cx="42" cy="158" r="4"/><circle cx="78" cy="185" r="6"/><circle cx="66" cy="165" r="3"/><circle cx="190" cy="159" r="5"/><circle cx="178" cy="180" r="3"/></g>
          <g class="skim513"><path d="M86 55H182L174 91H94Z" stroke="#123955" stroke-width="3" fill="#fff"/><path id="tray513" d="M92 67H177L172 88H96Z" fill="#202632"/><path d="M82 55H186" stroke="#e89528" stroke-width="7" stroke-linecap="round"/></g>
          </svg>
          <button aria-label="Skim the left oil slick" class="slick513"></button>
          <button aria-label="Skim the right oil slick" class="slick513"></button>
          <strong aria-live="polite">Skimmed 0 / 2</strong>
          <small>Water goes on to treatment</small></div>`;
        let count=0;
        container.querySelectorAll('.slick513').forEach(btn=>btn.onclick=()=>{
            if(btn.disabled||frozen)return;
            btn.disabled=true;count++;tone(550+count*145);
            container.querySelector('strong').textContent='Skimmed '+count+' / 2';
            container.querySelector('#tray513').style.transform='scaleY('+(count/2)+')';
            if(count===2){
                statusEl.textContent='Next round, let black oil flow to the tower.';
                statusEl.style.color='#00695e';
                tip.textContent='Free oil floats, so we can skim it off. The water still needs treatment to remove tiny traces of oil.';
                scheduleFit();
            }
        });
        scheduleFit();
    }
    statusEl.innerText = 'Grid powering up... 3';

    // 1. The 3-Second Orientation Countdown
    let countdown = 3;
    const countInt = setInterval(() => {
        countdown--;
        if (countdown > 0) {
            statusEl.innerText = `Grid powering up... ${countdown}`;
        } else {
            clearInterval(countInt);
            if (isGameOver) return;
            updateHealth();
            startGameplay();
        }
    }, 1000);
    desalterTimeouts.push(countInt);

    // 2. The Gameplay Loop (randomized spawn interval + 6s survive timer)
    function startGameplay() {
        const minMs = DESALTER_TUNING.minSpawnMs;
        const maxMs = DESALTER_TUNING.maxSpawnMs;

        function scheduleNextSpawn() {
            if (isGameOver) return;

            const delay = (Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs)*(easy()?1.45:1);

            const t = setTimeout(() => {
                if (isGameOver) return;
                spawnDrop();
                scheduleNextSpawn();
            }, delay);

            desalterTimeouts.push(t);
        }

        scheduleNextSpawn();
        desalterTimeouts.push(setInterval(()=>{if(!isGameOver){$('saltClock').value=Math.max(0,$('saltClock').value-1);updateHealth()}},1000));
        // Win condition: survive for 8 seconds
        const gameTimer = setTimeout(() => {
            if (isGameOver) return;

            isGameOver = true;
            $('saltClock').value=0;statusEl.textContent='Caught '+caught+'  ·  Oil drops through '+passed;
            header.textContent='Ready for the tower!';
            tip.textContent=oilZapped?'One oil drop went to wastewater. Treatment has to separate it from the salty water.':'Salt leaves with the water. The oil goes on to the tower.';
            scheduleFit();
            statusEl.style.color = '#2e7d32';
            markUnitComplete('desalter');

            // Stop any future spawns and clear remaining drops
            desalterTimeouts.forEach(id => {
                clearTimeout(id);
                clearInterval(id);
            });

            container.querySelectorAll('.flowing-drop').forEach(el => el.remove());
            if (toTowerBtn) toTowerBtn.classList.remove('hidden');
        }, 8000);
        desalterTimeouts.push(gameTimer);
    }

        // 3. Spawning and Movement Logic (normal + fast only)
    function spawnDrop() {
        if (isGameOver) return;

        const drop = document.createElement('div');
        drop.className = 'desalter-drop flowing-drop interactive-element';

        // Randomize Drop Type (roughly 35/35/30)
        const rand = Math.random();
        let type = '';
        if (rand < 0.35) { drop.innerText = '💧'; type = 'water'; }
        else if (rand < 0.70) { drop.innerText = '🧂'; type = 'salt'; }
        else { drop.innerHTML='<span class="black513" aria-hidden="true"></span>'; drop.setAttribute('aria-label','Oil, let it pass');type='oil'; }

        const rSpeed = Math.random();
        let duration;

        drop.classList.toggle('oil',type==='oil');if (rSpeed < DESALTER_TUNING.fastChance) {
            duration = 1.10 + Math.random() * 0.30;
            drop.classList.add('fast');
        } else {
            duration = 1.35 + Math.random() * 0.95;
        }

        drop.style.animationDuration = duration * (easy()?1.65:1) + 's';

        // Start at bottom left
        drop.style.bottom = (5 + Math.random() * 20) + 'px';
        drop.style.left = (5 + Math.random() * 20) + 'px';

        // Inject dynamic end coordinates
        const endX = 160 + Math.random() * 40;
        const endY = -160 - Math.random() * 40;
        drop.style.setProperty('--endX', endX + 'px');
        drop.style.setProperty('--endY', endY + 'px');

        let isZapped = false;

        // Tap Hit Logic
        onTap(drop, function () {
            if (isGameOver || isZapped) return;

            isZapped = true;
            this.style.animationPlayState = 'paused';
            this.style.pointerEvents = 'none';

            if (type === 'oil') {
                oilZapped++;container.dataset.oil=oilZapped;
                sink513(this,true);tone(170);updateHealth();
                if(oilZapped>=2)endRound(true);
            }else{
                caught++;sink513(this,false);tone(580+Math.min(9,caught)*25);updateHealth();
            }
        });

        // Escape Logic
        drop.addEventListener('animationend', () => {
            if (isGameOver || isZapped) return;

            drop.remove();
            if(type==='oil')passed++;else takeDamage(); // damage only if salt or water escapes
        });

        container.appendChild(drop);
    }

    function takeDamage(){
        if(--health<=0)return endRound(false);
        updateHealth();
        container.style.borderColor='#d94a23';
        desalterTimeouts.push(setTimeout(()=>{if(!isGameOver)container.style.borderColor='#537689'},220));
    }
}
function goToDistillation() {
    showFunFact('desalter', () => showPhase('2'));
}

function chooseProduct(product) {if(state.phase==='2'&&document.querySelector('#phase-2 .tower-btn:disabled'))return;if($('fun-fact-overlay').classList.contains('active'))return;
    track('select_content', {
        'content_type': 'distillation_choice',
        'item_id': product
    });

    state.product = product;
    if(state.phase==='2'){collect('cuts',product);markUnitComplete('distillation');}

    // Product-specific fun fact before next phase
    let factKey = 'distillation_' + product;

    // Special case: Gasoline selected from FCC Fractionator
    if (product === 'gasoline' && state.phase === 'fcc') {
        factKey = 'fcc_gasoline';
    }

    if (product === 'resid') {
        showFunFact(factKey, () => {
            showPhase('vac');
        });
    } else if (product === 'jetfuel') {
        showFunFact(factKey, () => {
            startPumpSwap({ product: 'jetfuel', nextPhase: '3' });
        });
    } else if (product === 'diesel') {
        showFunFact(factKey, () => {
            startPipeXray({ product: 'diesel', nextPhase: '3' });
        });
    } else {
        if (product === 'gasoline') state.product = 'gasoline';
        showFunFact(factKey, () => {
            showPhase('3');
        });
    }
}

/* =========================================
  PHASE 3: HYDROTREATING (Sulfur Removal)
========================================= */

function setupSulfurGame() {
    const container = getEl('sulfur-container');
    const cleaningText = getEl('cleaning-text');
    if (!container) return;

    // Clear any stuck inline styles so CSS can handle the sizing naturally
    container.style.width = '';
    container.style.height = '';

    if (cleaningText) {
        const prodName = state.product || 'Fuel';
        cleaningText.innerHTML = `Tap S to add hydrogen. Sulfur removed 0/7.`;
    }

    container.innerHTML = '';
    state.itemsLeft = 7;
    cancelSulfurSetup();
    clearPhysics('sulfur-container');
    const setupToken = ++sulfurSetupToken;

    const toProcessingBtn = getEl('to-processing-btn');
    if (toProcessingBtn) toProcessingBtn.classList.add('hidden');

    // TURN OFF GRAVITY so they bounce instead of waterfalling
    physicsEngine.world.gravity.y = 0;
    removeStaticBodies('sulfur-container');

    if (sulfurSetupTimeout) clearTimeout(sulfurSetupTimeout);
    sulfurSetupTimeout = setTimeout(() => {
        if (setupToken !== sulfurSetupToken || state.phase !== '3') return;
        waitForSize(container, 180, () => {
            if (setupToken !== sulfurSetupToken || state.phase !== '3') return;
            const w = Math.max(container.clientWidth, 220);
            const h = Math.max(container.clientHeight, 220);
            const s = Math.min(w / 220, h / 220);

            const sulfurBodies = [];
            const sulfurMaxSpeed = Math.max(HYDROTREATING_TUNING.maxSpeedMin, Math.min(HYDROTREATING_TUNING.maxSpeedMax, HYDROTREATING_TUNING.maxSpeedScale * s));
            let currentSpeed = Math.max(HYDROTREATING_TUNING.initialSpeedMin, Math.min(HYDROTREATING_TUNING.initialSpeedMax, HYDROTREATING_TUNING.initialSpeedScale * s))*(easy()?.58:1);

            for (let i = 0; i < 7; i++) {
                const blobEl = document.createElement('div');
                blobEl.className = 'physics-body interactive-element';
                blobEl.setAttribute('aria-label','Remove sulfur');
                blobEl.innerText = 'S';
                container.appendChild(blobEl);

                const r = Math.max(16, Math.min(26, 20 * s));
                const margin = r * 2;

                const sx = margin + Math.random() * (w - margin * 2);
                const sy = margin + Math.random() * (h - margin * 2);

                const blobBody = Bodies.circle(sx, sy, r, {
                    restitution: 1.05,
                    friction: 0,
                    frictionAir: 0,
                    frictionStatic: 0,
                    containerId: 'sulfur-container'
                });

                blobBody.domElement = blobEl;
                sulfurBodies.push(blobBody);

                Matter.Body.setVelocity(blobBody, {
                    x: (Math.random() > 0.5 ? 1 : -1) * currentSpeed,
                    y: (Math.random() > 0.5 ? 1 : -1) * currentSpeed
                });

                World.add(physicsEngine.world, blobBody);

                onTap(blobEl, function () {
                    if(this.style.pointerEvents==='none')return;this.style.pointerEvents='none';sulfurShot(this,blobBody,container);
                    World.remove(physicsEngine.world, blobBody);

                    const index = sulfurBodies.indexOf(blobBody);
                    if (index > -1) sulfurBodies.splice(index, 1);

                    // SPEED UP REMAINING MOLECULES
                    currentSpeed = Math.min(currentSpeed * (easy()?1:HYDROTREATING_TUNING.speedUpMultiplier), sulfurMaxSpeed);

                    sulfurBodies.forEach(b => {
                        const speed = Math.sqrt(b.velocity.x ** 2 + b.velocity.y ** 2);
                        if (speed > 0) {
                            const nextSpeed = Math.min(currentSpeed, sulfurMaxSpeed);
                            Matter.Body.setVelocity(b, {
                                x: (b.velocity.x / speed) * nextSpeed,
                                y: (b.velocity.y / speed) * nextSpeed
                            });
                        }
                    });

                    
                    state.itemsLeft--;if(cleaningText)cleaningText.textContent='Sulfur removed '+(7-state.itemsLeft)+'/7';

                    if (state.itemsLeft === 0) {
                        markUnitComplete('hydrotreating');
                        // Restore gravity for the other minigames
                        physicsEngine.world.gravity.y = 1;
                        setTimeout(() => {
                            if (toProcessingBtn) toProcessingBtn.classList.remove('hidden');
                        }, 1150);
                    }
                });
            }

            // THE DYNAMIC ELLIPTICAL BOUNDARY (Anti-Stuck)
            window.sulfurAntiStuck = function () {
                if (setupToken !== sulfurSetupToken || state.phase !== '3') return;
                const cw = container.clientWidth || 220;
                const ch = container.clientHeight || 220;
                const cx = cw / 2;
                const cy = ch / 2;
                const rx = (cw / 2) - 24;
                const ry = (ch / 2) - 24;

                sulfurBodies.forEach(body => {
                    const speed = Math.sqrt(body.velocity.x ** 2 + body.velocity.y ** 2);
                    if (speed > sulfurMaxSpeed) {
                        Matter.Body.setVelocity(body, {
                            x: (body.velocity.x / speed) * sulfurMaxSpeed,
                            y: (body.velocity.y / speed) * sulfurMaxSpeed
                        });
                    } else if (speed < currentSpeed * 0.8) {
                        const f = HYDROTREATING_TUNING.antiStuckForce;
                        Matter.Body.applyForce(body, body.position, {
                            x: (Math.random() - 0.5) * f,
                            y: (Math.random() - 0.5) * f
                        });
                    }

                    const dx = body.position.x - cx;
                    const dy = body.position.y - cy;

                    if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) > 1) {
                        const normalX = dx / (rx * rx);
                        const normalY = dy / (ry * ry);
                        const len = Math.sqrt(normalX * normalX + normalY * normalY);
                        const nx = normalX / len;
                        const ny = normalY / len;

                        const dotProduct = body.velocity.x * nx + body.velocity.y * ny;

                        if (dotProduct > 0) {
                            Matter.Body.setVelocity(body, {
                                x: body.velocity.x - 2 * dotProduct * nx,
                                y: body.velocity.y - 2 * dotProduct * ny
                            });
                        }

                        Matter.Body.setPosition(body, {
                            x: body.position.x - nx * 2,
                            y: body.position.y - ny * 2
                        });
                    }
                });
            };

            Matter.Events.on(physicsEngine, 'beforeUpdate', window.sulfurAntiStuck);

            debugAssert(sulfurBodies.length === 7, 'Sulfur game should spawn exactly 7 sulfur atoms.', {
                phase: state.phase,
                spawned: sulfurBodies.length
            });
            sulfurSetupTimeout = null;
        });
    }, 30);
}


function startProcessing() {
    showFunFact('sulfur', () => {
        if (state.product === 'lpg') {
            showPhase('alky');
        } else if (state.product === 'naphtha') {
            showPhase('reformer');
        } else {
            showPhase('4');
        }
    });
}

/* =========================================
HF ALKYLATION (Enhanced Settler & Regen)
========================================= */
let alkyIntervals = [];

function setupAlky() {
    const settler = getEl('alky-settler');
    const regen = getEl('alky-regen');
    const purityEl = getEl('alky-purity');
    const progressEl = getEl('alky-progress');
    const doneBtn = getEl('alky-done-btn');
    const restartBtn = getEl('alky-restart-btn');

    if (!settler || !regen) return;

    if (typeof alkyIntervals !== 'undefined' && Array.isArray(alkyIntervals)) {
        alkyIntervals.forEach(item => {
            if (typeof item === 'function') item();
            else { clearTimeout(item); clearInterval(item); }
        });
        alkyIntervals.length = 0;
    } else {
        alkyIntervals = []; // fallback init if somehow undefined
    }
    document.querySelectorAll('.alky-mol, .alky-tar').forEach(e => e.remove());

    if (doneBtn) doneBtn.classList.add('hidden');
    if (restartBtn) restartBtn.classList.add('hidden');

    const panel=settler.parentElement;
    if(!panel.querySelector('.plant56'))panel.insertAdjacentHTML('afterbegin',UnitArt.scene('alky'));
    UnitArt.meter(95,0);
    let purity = 95;
    let moleculesCombined = 0;
    const targetMolecules = 5;
    let isGameOver = false;

    purityEl.innerText = `Acid Purity: ${purity}%`;
    purityEl.style.color = '#2e7d32';

    // 1. 3-Second Startup Countdown
    let countdown = 3;
    progressEl.innerText = ` Ready in ${countdown}`;
    progressEl.style.color = '#c53030';

    const countInt = setInterval(() => {
        countdown--;
        if (countdown > 0) {
            progressEl.innerText = `Ready in ${countdown}`;
        } else {
            clearInterval(countInt);
            if (isGameOver) return;

            progressEl.innerText = ` Alkylate: 0/${targetMolecules}`;
            progressEl.style.color = 'var(--color-navy)';
            startGameplay();
        }
    }, 1000);
    alkyIntervals.push(countInt);

    function startGameplay() {

        // Force player to engage ASO mechanic immediately —
        // one tar blob pre-spawned already settled at the bottom
        spawnTar(true);

        // Delay first molecule until player has had a moment to see the tar
        alkyIntervals.push(setTimeout(spawnMolecule, 1800));
        alkyIntervals.push(setTimeout(spawnMolecule, 2400));

        function spawnTar(preSettled = false) {
            if (isGameOver) return;
            const activeTar = settler.querySelectorAll('.alky-tar').length;
            if (activeTar >= 3) return;
            const tar = document.createElement('div');
            tar.className = 'alky-tar interactive-element';
            tar.dataset.action56='Send dark drop to Acid Regen';

            let currentTop = preSettled ? 72 : 0;
            let isDragging = false;

            // Land a little earlier on average (slightly tighter floor band)
            const randomFloor = 70 + Math.random() * 12; // 70% to 82%
            let currentLeft = 10 + Math.random() * 60;

            tar.style.top = currentTop + '%';
            tar.style.left = currentLeft + '%';
            settler.appendChild(tar);

            // Faster fall: was 0.6 per 50ms (~12%/sec). Now ~18%/sec.
            // Converted to RAF for smooth 60fps rendering
            let lastTime = performance.now();
            let rafId = null;

            function fall(time) {
                if (isGameOver || !tar.parentNode) {
                    cancelAnimationFrame(rafId);
                    return;
                }

                const delta = Math.min(60,time - lastTime);
                lastTime = time;

                if (!isDragging) {
                    // Speed: 30% per second
                    currentTop += (30 * delta) / 1000;
                    if (currentTop > randomFloor) currentTop = randomFloor;
                    tar.style.top = currentTop + '%';
                }

                rafId = requestAnimationFrame(fall);
            }

            rafId = requestAnimationFrame(fall);

            // Push a cleanup function instead of an interval ID
            alkyIntervals.push(() => cancelAnimationFrame(rafId));

            tar.addEventListener('pointerdown', function (e) {
                if (isGameOver) return;
                e.preventDefault();
                isDragging = true;
                const origin=[e.clientX,e.clientY];
                if(e.isTrusted)tar.setPointerCapture(e.pointerId);

                function onMove(e) {
                    const rect = settler.getBoundingClientRect();
                    let x = (e.clientX - rect.left)/scale - 20;
                    let y = (e.clientY - rect.top)/scale - 20;
                    tar.style.left = x + 'px';
                    tar.style.top = y + 'px';
                }

                function onUp(e) {
                    isDragging = false;
                    if(tar.hasPointerCapture(e.pointerId)) tar.releasePointerCapture(e.pointerId);
                    tar.removeEventListener('pointermove', onMove);
                    tar.removeEventListener('pointerup', onUp);tar.removeEventListener('pointercancel',onUp);

                    const regenRect = regen.getBoundingClientRect();
                    const tarRect = tar.getBoundingClientRect();

                    if ((e.type==="pointerup" && Math.hypot(e.clientX-origin[0],e.clientY-origin[1])<10) || (tarRect.right > regenRect.left &&
                        tarRect.bottom > regenRect.top &&
                        tarRect.left < regenRect.right &&
                        tarRect.top < regenRect.bottom)) {
                        pulse(regen);
                        panel.querySelector('.alky-pipe').animate([{filter:'brightness(2)'},{filter:'brightness(1)'}],450);
                        const x=tar.offsetLeft+settler.offsetLeft-settler.offsetWidth/2+20,y=tar.offsetTop+settler.offsetTop+20;
                        UnitArt.flight(panel,x,y,regen.offsetLeft+35-x,regen.offsetTop+20-y,'chip56',330);

                        tar.remove();
                        purity = Math.min(100, purity + 2.5);
                        updatePurityUI();
                    } else {
                        const rect = settler.getBoundingClientRect();
                        let dropX = (e.clientX - rect.left)/scale - 20;
                        let dropY = (e.clientY - rect.top)/scale - 20;

                        currentLeft = Math.max(0,Math.min(77,(dropX * scale / rect.width) * 100));
                        currentTop = Math.max(0,Math.min(80,(dropY * scale / rect.height) * 100));

                        tar.style.left = currentLeft + '%';
                        tar.style.top = currentTop + '%';
                    }
                }

                tar.addEventListener('pointermove', onMove);
                tar.addEventListener('pointerup', onUp);tar.addEventListener('pointercancel', onUp,{once:true});
            });

            const decay = setInterval(() => {
                if (isGameOver || !tar.parentNode) {
                    clearInterval(decay);
                    return;
                }
                if (currentTop >= 65) {
                    purity -= 1;
                    updatePurityUI();
                }
            }, 1000);
            alkyIntervals.push(decay);

        }

        const tarInterval = setInterval(() => spawnTar(), 2400);
        alkyIntervals.push(tarInterval);

        // 3. Spawn Reaction Molecules
        function spawnMolecule() {
            if (isGameOver) return;
            const mol = document.createElement('div');
            mol.className = 'alky-mol interactive-element';
            mol.dataset.action56='Combine hydrocarbons';mol.innerHTML='<i></i><i></i>';

            // Keep the paired targets apart and above the settling zone.
            const other = settler.querySelector('.alky-mol:not(.made56)');
            const right = other ? parseFloat(other.style.left) < 40 : Math.random() < .5;
            mol.style.top = (25 + Math.random() * 18) + '%';
            mol.style.left = ((right ? 51 : 8) + Math.random() * 19) + '%';

            settler.appendChild(mol);

            onTap(mol, function () {
                if (isGameOver) return;
                if(this.style.pointerEvents==='none')return;this.classList.add('made56');
                this.innerHTML='<svg viewBox="0 0 52 38" aria-hidden="true"><path d="M7 26L25 18L45 26M25 18V6" stroke="#ffe696" stroke-width="6"/><g fill="#ffbc19" stroke="#fff4ad" stroke-width="2"><circle cx="7" cy="26" r="6"/><circle cx="25" cy="18" r="7"/><circle cx="45" cy="26" r="6"/><circle cx="25" cy="6" r="5"/></g></svg>';
                this.style.pointerEvents = 'none';

                this.style.transition = 'top 1s ease-in-out';
                this.style.top = '5%';

                moleculesCombined++;UnitArt.meter(purity,moleculesCombined);
                progressEl.innerText = `Alkylate: ${moleculesCombined}/${targetMolecules}`;

                setTimeout(() => this.remove(), 1000);

                if (moleculesCombined >= targetMolecules) {
                    triggerWin();
                } else {
                    alkyIntervals.push(setTimeout(spawnMolecule, 2000));
                }
            });
        }

        function updatePurityUI() {
            if (isGameOver) return;
            purityEl.innerText = `Acid Purity: ${purity}%`;

            UnitArt.meter(purity,moleculesCombined);
            if (purity < 85) purityEl.style.color = '#c53030';
            else if (purity < 90) purityEl.style.color = '#dd6b20';
            else purityEl.style.color = '#2e7d32';

            if (purity <= 80) triggerLoss();
        }

        function triggerWin() {
            isGameOver = true;
            markUnitComplete('alky');
            alkyIntervals.forEach(clearInterval);
            progressEl.innerText = " Feed stabilized! ✅";
            progressEl.style.color = '#2e7d32';
            if (doneBtn) doneBtn.classList.remove('hidden');
        }

        function triggerLoss() { coach();
            isGameOver = true;
            alkyIntervals.forEach(clearInterval);
            purityEl.innerText = "Low purity · Unit shut down";
            purityEl.style.color = '#c53030';
            if (restartBtn) restartBtn.classList.remove('hidden');
        }
    }
}


/* =========================================
   CATALYTIC REFORMER
========================================= */
// =============================================================================
function setupReformer() {
    const container = getEl('reformer-container');
    if (!container) return;
    container.innerHTML = '';
    const doneBtn = getEl('reformer-done-btn');
    if (doneBtn) doneBtn.classList.add('hidden');

    // ── MOLECULE SEQUENCE ──────────────────────────────────────────────────
    const MOLECULES = [
        {
            id: 'benzene',
            name: 'Benzene',
            formula: 'C₆H₆',
            feedEmoji: '〰️',
            ringEmoji: '⬡',
            sweetMin: 45,
            sweetMax: 65,
            octane: 99,
            fact: 'The white foam that protects a new TV can start here. Chemical plants use benzene to make styrene, then turn the styrene into polystyrene foam.',
            tempLabel: '~900°F'
        },
        {
            id: 'toluene',
            name: 'Toluene',
            formula: 'C₇H₈',
            feedEmoji: '〰️〰️',
            ringEmoji: '⬡•',
            sweetMin: 52,
            sweetMax: 68,
            octane: 103,
            fact: 'Some of the cushion in a couch starts with toluene. Chemical plants turn it into an ingredient for soft polyurethane foam.',
            tempLabel: '~930°F'
        },
        {
            id: 'xylene',
            name: 'Xylene',
            formula: 'C₈H₁₀',
            feedEmoji: '〰️〰️〰️',
            ringEmoji: '•⬡•',
            sweetMin: 65,
            sweetMax: 80,
            octane: 117,
            fact: 'A water bottle and a soccer jersey can start with the same kind of xylene. Plants use paraxylene to make PET for bottles and polyester fibers for clothing.',
            tempLabel: '~960°F'
        }
    ];

    const CRACK_THRESHOLD = 82;   // above this = cracking
    const DRAIN_RATE = easy()?10:15;       // temp units lost per second during reaction
    const PREHEAT_DRAIN = 10.0;    // temp units lost per second before timer
    const TAP_BOOST = easy()?10:15;         // temp added per tap
    const TIMER_DURATION = 7;    // seconds per conversion
    const DISPLAY_TEMP_MIN = 750; // °F shown at temp=0
    const DISPLAY_TEMP_MAX = 1040; // °F shown at temp=100

    let currentMolIdx = 0;
    let temp = 0;               // 0–100 normalized
    let timerLeft = TIMER_DURATION;
    let timerRunning = false;
    let timerInterval = null;
    let drainInterval = null;
    let isConverting = false;
    let h2Total = 0;            // 0–100 percent
    let resultsLog = [];        // track outcomes

    // ── BUILD UI ───────────────────────────────────────────────────────────
    container.innerHTML = `<div id="plant63" class="lab63">
<div class="bar63"><b>Reformer</b><span>H₂ <strong id="rfm-h2-pct">0 pts</strong></span></div>
<div class="steps63">${MOLECULES.map((m,i)=>`<div id="rfm-step-${i}">${m.name}</div>`).join('')}</div>
<svg viewBox="0 0 340 204" role="img" aria-label="Naphtha passes through a fired heater and a catalyst bed. A successful reaction yields an aromatic ring and hydrogen.">
<defs><linearGradient id="metal63"><stop stop-color="#63839b"/><stop offset=".32" stop-color="#c4e1ee"/><stop offset=".68" stop-color="#f0faf8"/><stop offset="1" stop-color="#7fa4b8"/></linearGradient>
<radialGradient id="heat63"><stop stop-color="#ffcc48"/><stop offset="1" stop-color="#ca4723"/></radialGradient>
<pattern id="pellet63" width="10" height="8" patternUnits="userSpaceOnUse"><circle cx="5" cy="4" r="3.4" fill="#66d5c7" stroke="#baf8f4" stroke-width=".7"/></pattern></defs>
<g fill="none" stroke="#6d98ac" stroke-width="6" stroke-linejoin="round"><path d="M6 90H39V122H127V89H201V76H238V163H320V90H332"/></g>
<path class="hotpipe63" d="M6 90H39V122H127V89H201V76H238V163H320V90H332"/>
<rect x="46" y="65" width="25" height="33" fill="url(#metal63)"/><path d="M26 166V94L47 78H114L135 94V166Z" fill="url(#metal63)"/>
<rect x="33" y="94" width="95" height="66" rx="4" fill="#482e32"/>
<g id="flame63"><rect x="33" y="94" width="95" height="65" fill="url(#heat63)" opacity=".55"/>
${[47,69,91,113].map(x=>`<path transform="translate(${x} 158)" fill="#ff9e34" d="M-8 0Q-13 -9 0 -24Q0 -17 7 -13Q14 -6 7 0Z"/><path transform="translate(${x} 158)" fill="#fff6b6" d="M-5 0Q-3 -11 0 -13Q8 -4 5 0Z"/>`).join('')}</g>
<path d="M32 102H113Q124 102 119 112H44Q36 112 44 124H130" fill="none" stroke="#ffcd81" stroke-width="5"/>
<rect x="198" y="65" width="80" height="108" rx="27" fill="url(#metal63)"/>
<rect x="206" y="87" width="64" height="64" rx="6" fill="#0c3846"/><rect x="206" y="87" width="64" height="64" rx="6" fill="url(#pellet63)"/>
<path d="M238 65V55H311" stroke="#92e4fc" stroke-width="3" fill="none" id="gas63"/>
<g fill="#e2eef7" text-anchor="middle" font-size="13" font-weight="bold"><text x="80" y="193">Fired heater</text><text x="238" y="193">Catalyst bed</text><text x="167" y="31" fill="#ffcf74" font-size="23">→</text></g>
<g id="rfm-mol-feed"></g><g id="rfm-mol-product"></g>
</svg>
<div class="bar63"><b id="rfm-temp-display">750°F</b><strong id="guide63">Tap to heat</strong></div>
<div class="heatbar63"><i id="rfm-sweet-zone"></i><i id="rfm-needle"></i></div>
<div class="bar63"><small>Cold</small><strong id="rfm-zone-sweet-label"></strong><small>Crack risk</small></div>
<div class="time63">Reaction<div><i id="rfm-timer-fill"></i></div><b id="rfm-timer-val"></b></div>
<div id="rfm-status" role="status"></div>
<button id="rfm-tap-btn" class="interactive-element">Fire furnace</button>
<div id="rfm-fact-card" class="hidden"><b id="rfm-fact-emoji"></b><p id="rfm-fact-text"></p><button id="rfm-fact-next">Next →</button></div>
</div>
`;

    // ── ELEMENT REFS ───────────────────────────────────────────────────────
    const molFeed = getEl('rfm-mol-feed');
    const molProduct = getEl('rfm-mol-product');
    const needle = getEl('rfm-needle');
    const sweetZone = getEl('rfm-sweet-zone');
    const tempDisplay = getEl('rfm-temp-display');
    const timerFill = getEl('rfm-timer-fill');
    const timerVal = getEl('rfm-timer-val');
    const statusEl = getEl('rfm-status');
    const tapBtn = getEl('rfm-tap-btn');
    const factCard = getEl('rfm-fact-card');
    const factEmoji = getEl('rfm-fact-emoji');
    const factText = getEl('rfm-fact-text');
    const factNext = getEl('rfm-fact-next');
    const h2Fill = getEl('rfm-h2-fill');
    const h2Pct = getEl('rfm-h2-pct');

    // ── HELPERS ────────────────────────────────────────────────────────────

    function displayTemp(t) {
        return Math.round(DISPLAY_TEMP_MIN + (t / 100) * (DISPLAY_TEMP_MAX - DISPLAY_TEMP_MIN));
    }

    function draw63(idx,out){
 const n=6+idx, won=out==='aromatic',waiting=out==='start',broken=out==='cracked';
 const chain=Array.from({length:n},(_,i)=>[18+91*i/(n-1),17+11*(i%2)]);
 const ring=Array.from({length:6},(_,i)=>[253+20*Math.cos(i*Math.PI/3),25+20*Math.sin(i*Math.PI/3)]);
 if(idx)ring.push([291,25]);
 if(idx===2)ring.push([215,25]);
 function model(pts,color,isRing=false,crack=false){
  let links=Array.from({length:5},(_,i)=>[i,i+1]);
  if(isRing){links.push([5,0]);if(idx)links.push([0,6]);if(idx===2)links.push([3,7])}
  else for(let i=5;i<n-1;i++)links.push([i,i+1]);
  if(crack)links.splice(2,1);
  return '<g stroke="'+color+'" stroke-width="3">'+links.map(([a,b])=>`<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}"/>`).join('')+(isRing?'<circle cx="253" cy="25" r="11" fill="none" stroke-width="1.7"/>':'')+'</g>'+pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.8" fill="${color}" stroke="#123147"/>`).join('');
 }
 molFeed.innerHTML=model(chain,'#7de6ca')+`<text fill="#c5dfed" font-size="12" x="20" y="52">${['Hexane','Heptane','Octane'][idx]} · ${n} C</text>`;
 molProduct.innerHTML=won||waiting?model(ring,won?'#ffcd70':'#87a7bd',true):model(chain.map(([x,y],i)=>[x+180+(broken&&i>2?15:0),y]),broken?'#ff957e':'#89d7ff',false,broken);
 if(won){
  molProduct.innerHTML+='<text x="278" y="72" font-size="14" font-weight="bold" fill="#95f9fa">+ 4 H₂</text>';
  molProduct.querySelectorAll('circle[fill]:not([fill="none"])').forEach((el,i)=>el.animate([{transform:'translate('+(chain[i][0]+185-ring[i][0])+'px,'+(chain[i][1]-ring[i][1])+'px)'},{transform:'translate(0,0)'}],{duration:520}));
  molProduct.querySelector('g').animate([{opacity:0},{opacity:0,offset:.65},{opacity:1}],{duration:600});
 }
 getEl('plant63').dataset.out=out;
}
function updateGauge() {
        const clamped = Math.max(0, Math.min(100, temp));
        const stage=getEl('plant63');
        stage.style.setProperty('--fire',String(.12+.88*clamped/100));
        const m=MOLECULES[currentMolIdx];
        stage.dataset.heat=clamped>CRACK_THRESHOLD?'hot':clamped>m.sweetMax?'high':clamped>=m.sweetMin?'good':'cold';
        getEl('guide63').textContent=({hot:'Cracking risk · wait',high:'Above target · wait',good:'On target',cold:'Tap to heat'})[stage.dataset.heat];
        if (needle) needle.style.left = clamped + '%';
        if (tempDisplay) tempDisplay.textContent = displayTemp(clamped) + '°F';

        // Needle color
        const mol = MOLECULES[currentMolIdx];
        if (clamped > CRACK_THRESHOLD) {
            needle.style.background = '#c53030';
        } else if (clamped >= mol.sweetMin && clamped <= mol.sweetMax) {
            needle.style.background = '#48bb78';
        } else {
            needle.style.background = '#3182ce';
        }
    }

    function updateSweetZone(mol) {
        if (!sweetZone) return;
        sweetZone.style.left = mol.sweetMin + '%';
        sweetZone.style.width = (mol.sweetMax - mol.sweetMin) + '%';
        const sweetLabel = getEl('rfm-zone-sweet-label');
        if (sweetLabel) sweetLabel.textContent = displayTemp(mol.sweetMin)+'–'+displayTemp(mol.sweetMax)+'°F';
    }

    function updateH2(amount) {
        h2Total = Math.min(100, h2Total + amount);
        if (h2Fill) h2Fill.style.width = h2Total + '%';
        if (h2Pct) h2Pct.textContent = Math.round(h2Total)+' pts';
    }

    function updateStepIndicator() {
        MOLECULES.forEach((_, i) => {
            const stepEl = getEl(`rfm-step-${i}`);
            if (!stepEl) return;
            if (i < currentMolIdx) {
                stepEl.className = 'rfm-step rfm-step--done';
            } else if (i === currentMolIdx) {
                stepEl.className = 'rfm-step rfm-step--active';
            } else {
                stepEl.className = 'rfm-step';
            }
        });
    }

    function setStatus(msg, color) {
        if (statusEl) {
            if(!tapBtn.disabled)return;
            statusEl.textContent = msg;
            statusEl.style.color = color || 'var(--color-navy)';
        }
    }

    // ── LOAD MOLECULE ──────────────────────────────────────────────────────

    function loadMolecule(idx) {
        if (idx >= MOLECULES.length) {
            finishGame();
            return;
        }
        currentMolIdx = idx;
        const mol = MOLECULES[idx];

        // Reset state for this molecule
        timerLeft = TIMER_DURATION;
        timerRunning = false;
        isConverting = false;
        if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }

        // Update visuals
        statusEl.textContent=''; draw63(idx,'start'); updateGauge();
        
        if (timerFill) timerFill.style.width = '100%';
        if (timerFill) timerFill.style.background = '#48bb78';
        if (timerVal) timerVal.textContent = '7 s';

        updateSweetZone(mol);
        updateStepIndicator();
        setStatus(`Heat to ${mol.tempLabel} — fire the furnace to start the reaction!`);

        // Start preheat drain (slower leak when not reacting)
        startDrain(PREHEAT_DRAIN);
    }

    // ── TEMPERATURE DRAIN ──────────────────────────────────────────────────

    function startDrain(rate) {
        if (drainInterval) clearInterval(drainInterval);
        drainInterval = setInterval(() => {
            if (isConverting) return; // drain handled by timer loop
            temp = Math.max(0, temp - rate / 10);
            updateGauge();
            const mol=MOLECULES[currentMolIdx];
            if(!timerRunning && temp>=mol.sweetMin && temp<=mol.sweetMax)startConversionTimer();
        }, 100);
    }

    // ── TAP HANDLER ────────────────────────────────────────────────────────

    tapBtn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        if (isConverting && timerLeft <= 0) return;

        getEl('flame63').animate([{opacity:1,transform:'scaleY(1.22)'},{opacity:1,transform:'scaleY(1)'}],{duration:280});
        temp = Math.min(100, temp + TAP_BOOST);
        updateGauge();

        // Flash the tap button
        this.style.transform = 'scale(0.94)';
        setTimeout(() => { this.style.transform = ''; }, 100);

        const mol = MOLECULES[currentMolIdx];

        // Check if we just entered the sweet spot for the first time this molecule
        if (!timerRunning && !isConverting && temp >= mol.sweetMin && temp <= mol.sweetMax) {
            startConversionTimer();
        }

        // Status feedback
        if (temp > CRACK_THRESHOLD) {
            setStatus(`🔥 Too hot! Cracking reaction starting!`, '#c53030');
        } else if (temp >= mol.sweetMin && temp <= mol.sweetMax) {
            setStatus(`⚗️ In the zone! Hold it here — conversion in ${timerLeft}s`, '#2e7d32');
        } else if (temp < mol.sweetMin) {
            setStatus(`Keep heating — need ${displayTemp(mol.sweetMin)}°F to start reaction`, '#3182ce');
        }
    });

    // ── CONVERSION TIMER ───────────────────────────────────────────────────

    function startConversionTimer() {
        timerRunning = true;
        isConverting = true;
        if (drainInterval) { clearInterval(drainInterval); drainInterval = null; }
        if (timerVal) timerVal.textContent = timerLeft + 's';

        timerInterval = setInterval(() => {
            // Apply endothermic drain each tick
            temp = Math.max(0, temp - DRAIN_RATE / 10);
            updateGauge();

            timerLeft -= 0.1;
            const pct = Math.max(0, (timerLeft / TIMER_DURATION) * 100);
            if (timerFill) timerFill.style.width = pct + '%';
            if (timerFill) {
                timerFill.style.background = timerLeft > 3.5 ? '#48bb78' : timerLeft > 1.5 ? '#f59e0b' : '#c53030';
            }
            if (timerVal) timerVal.textContent = Math.ceil(timerLeft) + 's';

            // Update status during conversion
            const mol = MOLECULES[currentMolIdx];
            if (temp > CRACK_THRESHOLD) {
                setStatus(`🔥 Overheating! Back off or it will crack!`, '#c53030');
            } else if (temp >= mol.sweetMin) {
                setStatus(`⚗️ Good — hold the temperature! ${Math.ceil(timerLeft)}s remaining`, '#2e7d32');
            } else {
                setStatus(`❄️ Temperature dropping — tap to maintain heat! ${Math.ceil(timerLeft)}s`, '#e67e22');
            }

            if (timerLeft <= 0) {
                clearInterval(timerInterval);
                timerInterval = null;
                evaluateConversion();
            }
        }, 100);
    }

    // ── EVALUATE CONVERSION ────────────────────────────────────────────────

    function evaluateConversion() {if(temp<MOLECULES[currentMolIdx].sweetMin||temp>MOLECULES[currentMolIdx].sweetMax)tries++;
        const mol = MOLECULES[currentMolIdx];
        isConverting = false;
        if (tapBtn) tapBtn.disabled = true;

        let outcome, outcomeClass, statusMsg, statusColor, h2Award;

        if (temp > CRACK_THRESHOLD) {
            // CRACKED
            outcome = 'cracked';
            outcomeClass = 'rfm-mol-product--cracked';
            statusMsg = `💥 Cracked! Overheating broke ${mol.name} into fragments — hydrocarbon gas lost instead of useful aromatics.`;
            statusColor = '#c53030';
            h2Award = 5;
            if (molProduct) { molProduct.textContent = '💥'; }
        } else if (temp >= mol.sweetMin) {
            // PERFECT AROMATIC
            outcome = 'aromatic';
            outcomeClass = 'rfm-mol-product--aromatic';
            statusMsg = `✅ ${mol.name} formed! ${mol.formula} — ${mol.octane} RON. Hydrogen released to the hydrotreater.`;
            statusColor = '#2e7d32';
            h2Award = 33;
            if (molProduct) { molProduct.textContent = mol.ringEmoji; }
        } else {
            // TOO COLD — no ring closure
            outcome = 'cold';
            outcomeClass = 'rfm-mol-product--cold';
            statusMsg = `❄️ No ring closure — temperature dropped too low before conversion completed. Naphtha passed through unreformed.`;
            statusColor = '#3182ce';
            h2Award = 8;
            if (molProduct) { molProduct.textContent = '〰️'; }
        }

        draw63(currentMolIdx,outcome);
        setStatus(statusMsg, statusColor);
        updateH2(h2Award);
        resultsLog.push(outcome);

        // Show fact card after short delay, then load next molecule
        setTimeout(() => showFactCard(mol, outcome), 1400);
    }

    // ── FACT CARD BETWEEN MOLECULES ────────────────────────────────────────

    function showFactCard(mol, outcome) {
        if (!factCard) return;

        factCard.classList.remove('hidden');
        if (tapBtn) tapBtn.classList.add('hidden');

        if (factEmoji) factEmoji.textContent = outcome==='aromatic'?mol.name+' · '+mol.formula:'Target · '+mol.name;
        if (factText) factText.textContent = mol.fact;

        if (factNext) {
            factNext.onclick = () => {
                factCard.classList.add('hidden');
                if (tapBtn) {
                    tapBtn.classList.remove('hidden');
                    tapBtn.disabled = false;
                }
                loadMolecule(currentMolIdx + 1);
            };
        }
    }

    // ── FINISH GAME ────────────────────────────────────────────────────────

    function finishGame() {
        if (drainInterval) { clearInterval(drainInterval); drainInterval = null; }
        if (tapBtn) tapBtn.classList.add('hidden');

        // Build completion message based on results
        const aromatics = resultsLog.filter(r => r === 'aromatic').length;
        const cracked = resultsLog.filter(r => r === 'cracked').length;

        let finishMsg;
        if (aromatics === 3) {
            finishMsg = `🏆 Perfect run! All three aromatics formed cleanly. Maximum H₂ produced — the hydrotreater thanks you.`;
        } else if (aromatics >= 2) {
            finishMsg = `✅ Good run — ${aromatics}/3 aromatics formed. Reformate quality is solid, H₂ production adequate.`;
        } else if (cracked >= 2) {
            finishMsg = `⚠️ Heavy cracking — most of the feed was destroyed. Try shorter bursts of heat next time.`;
        } else {
            finishMsg = `📉 Low conversion — reformate will be low octane. The blender will have to compensate.`;
        }

        tapBtn.disabled=true; setStatus(finishMsg, aromatics >= 2 ? '#2e7d32' : '#c53030');

        // Update step indicators to show completion
        markUnitComplete('reformer');
        MOLECULES.forEach((_, i) => {
            const stepEl = getEl(`rfm-step-${i}`);
            if (stepEl) stepEl.className = 'rfm-step rfm-step--done';
        });

        // Show done button after a beat
        setTimeout(() => {
            if (doneBtn) doneBtn.classList.remove('hidden');
        }, 1000);
    }

    // ── INITIALIZE FIRST MOLECULE ──────────────────────────────────────────
    loadMolecule(0);

}
function routeToGasoline() {
    // Pick fun fact based on the unit screen we are leaving
    let factKey = null;

    if (state.phase === 'alky') factKey = 'alky';
    else if (state.phase === 'reformer') factKey = 'reformer';
    else if (state.phase === 'fcc') factKey = 'fcc';     // <-- handle FCC explicitly
    // else factKey stays null (no fun fact)

    const goBlend = () => {
        state.product = 'gasoline';
        showPhase('4');
    };

    // If we have a fact, show it; otherwise just proceed.
    if (factKey) showFunFact(factKey, goBlend);
    else goBlend();
}
/* =========================================
   VACUUM TOWER (Zero-Gravity Leak Minigame)
========================================= */
function setupVac() {getEl('vac-container').style.display='';
    const container = getEl('vac-container');
    const choices = getEl('vac-choices');
    let status = document.getElementById('vac-status');

    if (!container) return;

    // DESTROY ANY LEFTOVER RESTART BUTTONS FIRST
    const oldRestart = document.getElementById('vac-restart-btn');
    if (oldRestart) oldRestart.remove();

    // Clean up previous runs
    cancelVacSetup();
    vacTimeouts.forEach(clearTimeout);
    vacIntervals.forEach(clearInterval);
    vacTimeouts = [];
    vacIntervals = [];
    clearPhysics('vac-container');
    const setupToken = ++vacSetupToken;

    // Turn OFF gravity for the gas effect!
    physicsEngine.world.gravity.y = 0;

    // Inject the UI if it isn't there yet
    container.innerHTML = '';
    container.style.borderColor = 'var(--color-gray-500)';

    // Ensure the status text exists above the container
    if (!status) {
        status = document.createElement('p');
        status.id = 'vac-status';
        status.style.fontWeight = 'bold';
        status.style.minHeight = '24px';
        container.parentNode.before(status);
    }

    const frame=container.parentElement;
    frame.classList.remove('flash56');
    if(!frame.querySelector('.plant56'))frame.insertAdjacentHTML('afterbegin',UnitArt.scene('vac'));
    function pressure(n,leak=false){
        frame.style.setProperty('--pressure',n/30*100+'%');
        frame.style.setProperty('--shade',leak?'#ff8144':'#65ebf3');
        frame.querySelector('.press56 span').textContent=n+(n===1?' air pocket':' air pockets');
    }
    pressure(25);
    status.innerText = "Tap bubbles to lower the pressure";
    status.style.color = "var(--color-navy)";
    if (choices) choices.classList.add('hidden');

    // Responsive bounds and initial spawning are deferred until the screen has a real size.
    removeStaticBodies('vac-container');

    let leakTriggered = false;
    let leakSealed = false;
    let isGameOver = false;

    // Function to spawn an air molecule
    function spawnAir(startX, startY, velocityX, velocityY) {
        const airEl = document.createElement('div');
        airEl.className = 'physics-body air-molecule interactive-element';
        airEl.dataset.action56='Remove air';
        container.appendChild(airEl);

        const airBody = Bodies.circle(startX, startY, 15, {
            restitution: 1.05,
            friction: 0,
            frictionAir: 0,
            containerId: 'vac-container'
        });
        airBody.domElement = airEl;

        Matter.Body.setVelocity(airBody, { x: velocityX, y: velocityY });
        World.add(physicsEngine.world, airBody);

        // Tap to remove air
        onTap(airEl, function () {
            if (isGameOver || setupToken !== vacSetupToken || state.phase !== 'vac') return;

            World.remove(physicsEngine.world, airBody);
            const {x,y}=airBody.position;
            UnitArt.flight(container,x-15,y-15,105-x,-y,'air56',260);
            this.remove();

            // Check state immediately based on ACTUAL elements left
            checkGameState();
        });
    }

    // NEW: The Central Draft (Pulls air away from walls every 3 seconds)
    const draftPulse = setInterval(() => {
        if (isGameOver || setupToken !== vacSetupToken || state.phase !== 'vac') return;

        const airBodies = Composite.allBodies(physicsEngine.world).filter(b => b.containerId === 'vac-container' && !b.isStatic);

        airBodies.forEach(body => {

            const cx = (container.clientWidth || 220) / 2;
            const cy = (container.clientHeight || 250) / 2;

            const dx = cx - body.position.x;
            const dy = cy - body.position.y;

            const vScale = Math.min((container.clientWidth || 220) / 220, (container.clientHeight || 250) / 250);

            const length = Math.sqrt(dx * dx + dy * dy);

            if (length > 20) {
                Matter.Body.applyForce(body, body.position, {

                    x: (dx / length) * (0.006 * vScale),
                    y: (dy / length) * (0.006 * vScale)

                });
            }
        });
    }, 3000);
    vacIntervals.push(draftPulse);

    function checkGameState() {
        if (isGameOver || setupToken !== vacSetupToken || state.phase !== 'vac') return;

        // Explicitly count remaining DOM elements
        const remainingAir = container.querySelectorAll('.air-molecule').length;

        // Trigger Phase 2: The Leak
        pressure(remainingAir,leakTriggered&&!leakSealed);
        status.innerText=leakTriggered&&!leakSealed?'Tap the orange leak!':leakSealed?'Sealed · Clear the air':'Tap bubbles to lower the pressure'; if (remainingAir === 0 && !leakTriggered) {
            leakTriggered = true;

            // Visual Flash so the user knows something happened instantly
            container.style.backgroundColor = "var(--color-red)";
            setTimeout(() => {
                container.style.backgroundColor = "";
            }, 150);

            triggerLeak();
        }

        // Win Condition!
        if (remainingAir === 0 && leakTriggered && leakSealed) {
            isGameOver = true;
            markUnitComplete('vac');
            frame.classList.add('flash56');
            for(let i=0;i<14;i++)UnitArt.flight(container,20+Math.random()*160,185,0,-155,'mist56',650+i*24);
            status.innerText = "Vacuum restored! Flashing heavy resid...";
            status.style.color = "var(--color-green)";

            physicsEngine.world.gravity.y = 1;

            setTimeout(() => {
                showFunFact('vac', () => {
                    if (choices) {choices.classList.remove('hidden');container.style.display='none';}
                });
            }, 1000);
        }
    }

    function triggerLeak() {
        if (setupToken !== vacSetupToken || state.phase !== 'vac') return;
        status.innerText = "Air leak · Tap the orange ring!";
        status.style.color = "var(--color-red)";
        container.style.borderColor = "var(--color-red)";

        // Generate random coordinates within the container bounds
        // Container is 220x250. Margins applied to keep the hole fully inside.
        const w = container.clientWidth || 220;
        const h = container.clientHeight || 250;

        const mx = w * 0.14;
        const my = h * 0.14;

        const holeX = mx + Math.random() * (w - mx * 2);
        const holeY = my + Math.random() * (h - my * 2);

        const hole = document.createElement('div');
        hole.className = 'vac-hole interactive-element';hole.dataset.action56='Seal the air leak';

        // Apply absolute positioning based on the randomized coordinates
        hole.style.position = 'absolute';
        hole.style.left = `${holeX}px`;
        hole.style.top = `${holeY}px`;
        // Ensure standard CSS centering (optional, acts as a fallback if not in your stylesheet)
        hole.style.transform = 'translate(-50%, -50%)';

        container.appendChild(hole);

        onTap(hole, function () {
            if (isGameOver || setupToken !== vacSetupToken || state.phase !== 'vac') return;
            leakSealed = true;
            const clamp=document.createElement('i');clamp.className='clamp56';clamp.textContent='✓';
            clamp.style.left=hole.style.left;clamp.style.top=hole.style.top;container.append(clamp);
            this.remove();
            status.innerText = "Hole sealed! Clear the remaining air!";checkGameState();
            status.style.color = "var(--color-orange)";
            container.style.borderColor = "var(--color-gray-500)";
        });

        const leakInt = setInterval(() => {
            if (leakSealed || isGameOver || setupToken !== vacSetupToken || state.phase !== 'vac') {
                clearInterval(leakInt);
                return;
            }

            // Air now shoots out from the randomized hole location in random directions
            const burstVx = (Math.random() - 0.5) * 8;
            const burstVy = (Math.random() - 0.5) * 8;
            spawnAir(holeX, holeY, burstVx, burstVy);

            // Fail Condition using the new DOM count
            const currentAirCount = container.querySelectorAll('.air-molecule').length;
            pressure(currentAirCount,true);
            if (currentAirCount >= 30) { coach();
                isGameOver = true;
                clearInterval(leakInt);
                status.innerText = "Vacuum lost · Try again";

                Composite.allBodies(physicsEngine.world).forEach(b => {
                    if (b.containerId === 'vac-container') {
                        Matter.Body.setVelocity(b, { x: 0, y: 0 });
                    }
                });

                const restartBtn = document.createElement('button');
                restartBtn.id = 'vac-restart-btn'; // <-- THIS IS THE NEW ID
                restartBtn.className = 'btn interactive-element';
                restartBtn.innerText = 'Restart Vacuum';
                restartBtn.style.marginTop = '15px';
                onTap(restartBtn, () => Game.mapJump('vac'));
                frame.after(restartBtn);
            }
        }, 400);
        vacIntervals.push(leakInt);
    }

    if (vacSetupTimeout) {
        clearTimeout(vacSetupTimeout);
    }

    vacSetupTimeout = setTimeout(() => {
        if (setupToken !== vacSetupToken || state.phase !== 'vac') return;

        waitForSize(container, 180, () => {
            if (setupToken !== vacSetupToken || state.phase !== 'vac') return;

            removeStaticBodies('vac-container');
            addContainerBounds(container, 'vac-container', 200);

            const w = container.clientWidth || 220;
            const h = container.clientHeight || 250;

            for (let i = 0; i < 25; i++) {
                const mx = w * 0.14;
                const my = h * 0.14;
                const x = mx + Math.random() * (w - mx * 2);
                const y = my + Math.random() * (h - my * 2);
                const vScale = Math.min(w / 220, h / 250);
                const vx = (Math.random() - 0.5) * (6 * vScale);
                const vy = (Math.random() - 0.5) * (6 * vScale);
                spawnAir(x, y, vx, vy);
            }

            debugAssert(container.querySelectorAll('.air-molecule').length > 0, 'Vacuum tower should spawn initial air molecules after activation.', {
                phase: state.phase,
                spawned: container.querySelectorAll('.air-molecule').length
            });
            vacSetupTimeout = null;
        }, 30);
    }, 30);
}

/* =========================================
   VACUUM TOWER ROUTING (VGO / VTB)
========================================= */
function chooseVacPath(product) {
    // Track the user's choice for analytics
    track('select_content', {
        'content_type': 'vac_tower_choice',
        'item_id': product
    });

    if (product === 'vtb') {
        // Vacuum Tower Bottoms route to the Coker
        state.product = 'resid'; // Keep internal state aligned
        showFunFact('coker', () => {
            mapJump('coker');
        });
    } else if (product === 'vgo') {
        // Vacuum Gas Oil routes to the FCC
        state.product = 'gasoil';
        showFunFact('fcc', () => {
            mapJump('fcc');
        });
    }
}

/* =========================================
   COKER (Hydroblast Minigame)
========================================= */
let cokerController = new AbortController();
let cokerIntervals = [];

function setupCoker() {
    // Abort old listeners cleanly
    cokerController.abort();
    cokerController = new AbortController();
    cokerIntervals.forEach(clearInterval);
    cokerIntervals = [];

    // We assume the parent container is phase-coker or we target the main wrapper
    // To be safe, we will locate the existing coker container or inject it.
    let container = getEl('coker-container');
    if (!container) {
        // Fallback: If your game.html uses #phase-coker directly, we write into it
        container = getEl('phase-coker');
    }
    if (!container) return;

    // Clean up previous physics and events
    clearPhysics('coker-drum');
    Matter.Events.off(physicsEngine, 'collisionStart');

    container.innerHTML = `
        <h2>Delayed coker</h2>
        <p id="coker-status">Filling · 0%</p>
        <div class="coker-system">
            ${UnitArt.scene('coke')}
            <div class="coker-drum-new" id="coker-drum" data-action56="Tap or drag vertically to cut coke">
                <div class="bed56"></div>
                <div class="water-lance hidden" id="water-lance"><div class="lance-nozzle"></div></div>
            </div>
        </div>
        <button id="coker-frac" class="btn hidden" onclick="Game.mapJump('coker-frac')">To Coker Fractionator!</button>
    `;

    const drum = getEl('coker-drum');
    const status = getEl('coker-status');
    const fracBtn = getEl('coker-frac');
    const lance = getEl('water-lance');

    // Responsive bounds (match actual drum size)
    removeStaticBodies('coker-drum');

    waitForSize(drum, 120, () => {
        removeStaticBodies('coker-drum');
        addContainerBounds(drum, 'coker-drum', 80);
    }, 20);

    let totalCoke = 0;
    let isBlasting = false;

    /* =========================================
       COKER MINIGAME: CONTINUOUS FEED & BAKE
    ========================================= */

    /* --- 1. CONFIGURATION (Update these to match your canvas) --- */
    const MAX_OIL_LIMIT = 25;           // Max active balls before spawner pauses
    const COKE_LAYER_HEIGHT = 26;       // Thickness of each solid coke block
    const DRUM_BOTTOM_Y = 180;          // The Y coordinate for the bottom of the drum container
    const DRUM_CENTER_X = 70;           // The X coordinate for the middle of the drum
    const TARGET_FULL_Y = 40;           // The Y coordinate that triggers the "Win" state
    const FEED_RATE_MS = 200;           // How fast new oil balls drop (milliseconds)
    const BAKE_RATE_MS = 2400;          // How often the "Clean Swap" happens (milliseconds)

    /* --- 2. STATE TRACKING --- */
    let currentCokeFloorY = DRUM_BOTTOM_Y;
    let activeOilBalls = [];
    let cokeLayers = [];
    let cokerFeedInterval;
    let cokerBakeInterval;
    let isContinuousCoking = true;

    /* --- 3. THE CONTINUOUS FEED LOOP --- */
    function spawnCokerFeed() {
        if (!isContinuousCoking) return;
        drum.querySelector('.bed56').style.height=(20+totalCoke/5*26+activeOilBalls.length*1.3)+'px';
        status.style.color = "var(--color-navy)";

        // Only drop a new ball if we are under the visual/performance limit
        if (activeOilBalls.length < MAX_OIL_LIMIT) {
            const dropEl = document.createElement('div');
            dropEl.className = 'physics-body oil-particle';
            drum.appendChild(dropEl);

            const newOilBall = Bodies.circle(50 + (Math.random() * 40), -10, 10, {
                restitution: 0.1, friction: 0.1, density: 0.05, containerId: 'coker-drum'
            });
            newOilBall.domElement = dropEl;
            World.add(physicsEngine.world, newOilBall);

            activeOilBalls.push(newOilBall);
        }

        // Add random vapors
        if (Math.random() > 0.6) {
            const vapor = document.createElement('div');
            vapor.className = 'vapor-particle';
            vapor.setAttribute('aria-hidden','true');
            vapor.style.left = (50 + Math.random() * 40) + 'px';
            vapor.style.top = '10px';
            vapor.style.fontSize = '60px';
            drum.appendChild(vapor);
            setTimeout(() => vapor.remove(), 2000);
        }
    }

    /* --- 4. THE BAKE CYCLE (THE CLEAN SWAP) --- */
    function bakeContinuousCokeLayer() {
        if (!isContinuousCoking) return;

        status.innerText = "Filling · Heavy oil becomes solid coke.";
        let newLayerTopY = currentCokeFloorY - COKE_LAYER_HEIGHT;

        // Step A: Despawn oil balls that are inside the new bake zone
        activeOilBalls = activeOilBalls.filter(ball => {
            if (ball.position.y >= newLayerTopY) {
                World.remove(physicsEngine.world, ball);
                if (ball.domElement) ball.domElement.remove();
                return false;
            }
            return true;
        });

        // Step B: Spawn the clean, static Coke layer exactly where the balls just were
        // We'll spawn 5 blocks horizontally to match old logic layout
        for (let c = 0; c < 5; c++) {
            const cokeEl = document.createElement('div');
            cokeEl.className = 'physics-body coke-chunk';
            cokeEl.setAttribute('aria-hidden','true');
            cokeEl.style.setProperty('--angle', (totalCoke*137%360)+'deg');
            drum.appendChild(cokeEl);

            // Adjusting width and positioning to match old drum constraints
            const newCokeBlock = Bodies.rectangle(20 + (c * 25), currentCokeFloorY - (COKE_LAYER_HEIGHT / 2), 22, 22, {
                isStatic: true,
                label: 'coke',
                containerId: 'coker-drum'
            });
            newCokeBlock.health = 12;
            newCokeBlock.domElement = cokeEl;
            World.add(physicsEngine.world, newCokeBlock);
            cokeLayers.push(newCokeBlock);
            totalCoke++;
        }

        // Step C: Update the floor height for the next cycle
        currentCokeFloorY = newLayerTopY;
        status.textContent='Filling '+Math.round((DRUM_BOTTOM_Y-newLayerTopY)/COKE_LAYER_HEIGHT/6*100)+'% · Watch the layers form.';

        // Step D: Check Win Condition
        if (currentCokeFloorY <= TARGET_FULL_Y) {
            endCokerMinigame();
        }
    }

    /* --- 5. INITIALIZATION & CLEANUP --- */
    function startContinuousCoker() {
        currentCokeFloorY = DRUM_BOTTOM_Y;
        activeOilBalls = [];
        cokeLayers = [];
        isContinuousCoking = true;
        totalCoke = 0;

        // Start the continuous loops
        cokerFeedInterval = setInterval(spawnCokerFeed, FEED_RATE_MS);
        cokerBakeInterval = setInterval(bakeContinuousCokeLayer, BAKE_RATE_MS);
        cokerIntervals.push(cokerFeedInterval, cokerBakeInterval);
    }

    function endCokerMinigame() {
        isContinuousCoking = false;
        clearInterval(cokerFeedInterval);
        clearInterval(cokerBakeInterval);

        // Clear residual oil particles
        activeOilBalls.forEach(ball => {
            World.remove(physicsEngine.world, ball);
            if (ball.domElement) ball.domElement.remove();
        });
        activeOilBalls = [];

        drum.parentElement.classList.add('cut56');
        status.textContent='Feed switched · Isolating and cooling';
        cokerIntervals.push(setTimeout(triggerHydroblast, 800));
    }

    startContinuousCoker();

    // Sequence 3: The Hydroblast Minigame (With Throttling and Health)
    function triggerHydroblast() {
        status.innerText = "Tap or drag up and down · 30 blocks";
        status.style.color = "var(--color-red)";
        lance.classList.remove('hidden');
        isBlasting = true;

        

        Matter.Events.on(physicsEngine, 'collisionStart', function (event) {
            event.pairs.forEach((pair) => {
                const { bodyA, bodyB } = pair;
                const cokeBody = bodyA.label === 'coke' ? bodyA : (bodyB.label === 'coke' ? bodyB : null);
                const waterBody = bodyA.label === 'water' ? bodyA : (bodyB.label === 'water' ? bodyB : null);

                if (cokeBody && waterBody && cokeBody.label !== 'destroyed') {
                    // Decrease health on hit
                    cokeBody.health--;

                    // Visual feedback: block fades as it takes damage
                    if (cokeBody.domElement) {
                        cokeBody.domElement.style.setProperty('--split',1-cokeBody.health/12);
                        cokeBody.domElement.style.opacity=.58+.42*cokeBody.health/12;
                    }

                    if (cokeBody.health <= 0) {
                        UnitArt.chip(cokeBody,drum);cokeBody.label = 'destroyed';
                        World.remove(physicsEngine.world, cokeBody);
                        if (cokeBody.domElement) cokeBody.domElement.remove();

                        totalCoke--;status.textContent='Tap or drag · '+totalCoke+' blocks left';
                        if (totalCoke <= 0 && isBlasting) {
                            isBlasting = false;
                            markUnitComplete('coker');
                            status.innerText = "Drum Cleared! Great Job!";
                            status.style.color = "var(--color-green)";
                            lance.classList.add('hidden');
                            setTimeout(() => {
                                if(fracBtn){fracBtn.classList.remove('hidden');settle47(fracBtn,fracBtn)}
                            }, 500);
                        }
                    }
                }
            });
        });

        // Throttle the water firing to max 20 times a second (UNCHANGED)
        let lastFire = 0;
        drum.addEventListener('pointerdown',e=>{
            if(!isBlasting)return;
            if(e.isTrusted)drum.setPointerCapture(e.pointerId);
            const y=Math.max(10,Math.min(drum.clientHeight,(e.clientY-drum.getBoundingClientRect().top)/scale-drum.clientTop));
            lance.style.height=y+'px';
            for(let i=0;i<7;i++) setTimeout(()=>{if(isBlasting)fireWater(drum.clientWidth/2,y+(i-3)*2)},i*45);
        },{signal:cokerController.signal});
        drum.addEventListener('pointermove', function (e) {
            if (!isBlasting) return;
            if (e.pointerType === 'mouse' && e.buttons === 0) return;

            const drumRect = drum.getBoundingClientRect();
            let yPos = (e.clientY - drumRect.top)/scale-drum.clientTop;

            const maxY = (drum.clientHeight || 200) + 15;
            if (yPos < 10) yPos = 10;
            if (yPos > maxY) yPos = maxY;

            // Visual lance extension
            lance.style.height = yPos + 'px';

            const now = Date.now();
            if (now - lastFire > 50) {
                // Spawn water from the actual nozzle position (FIX for "water from middle")
                

                let spawnX = drum.clientWidth/2;
                let spawnY = yPos;

                // Clamp spawn point inside drum to avoid edge-case clipping
                const w = (drum.clientWidth || 140);
                const h = (drum.clientHeight || 200) + 20; // Expanded to allow deep reaching
                if (spawnX < -4) spawnX = -4; // Allowing slightly wider reach on x-axis
                if (spawnX > w + 4) spawnX = w + 4;
                if (spawnY < 6) spawnY = 6;
                if (spawnY > h) spawnY = h;

                fireWater(spawnX, spawnY);
                lastFire = now;
            }
        }, { signal: cokerController.signal });
    }

    let sprayEnd;
    function fireWater(x, y) {
        if(!drum.isConnected || state.phase!=='coker'||!isBlasting)return;
        lance.classList.add('spray56');clearTimeout(sprayEnd);
        sprayEnd=setTimeout(()=>lance.classList.remove('spray56'),105);
        // 3 jets: left, right, down
        // To avoid clearing too fast (since 3 > 2 particles per shot),
        // we slightly reduce radius, speed, and lifetime versus the old values.

        const lifetimeMs = 500;   // was 500, shorter reduces total collisions in the world
        const radius = 3.2;       // was 4, slightly smaller reduces hit frequency
        const sideSpeed = 12.0;   // was ~15 sideways originally, reduced
        const downSpeed = 11.0;   // downward jet, similar magnitude but slightly lower
        const jitter = 0.6;       // small spray feel without becoming a wide cone

        const jets = [
            { vx: -sideSpeed, vy: 0 },   // left
            { vx: sideSpeed, vy: 0 },   // right
            { vx: 0, vy: downSpeed } // down (Matter uses +y = down)
        ];

        jets.forEach((j) => {
            const waterEl = document.createElement('div');
            waterEl.className = 'physics-body lance-water';
            drum.appendChild(waterEl);

            const waterBody = Bodies.circle(x, y, radius, {
                label: 'water',
                restitution: 0.2,
                friction: 0,
                frictionAir: 0.03,     // slows travel a bit to prevent rapid shredding
                density: 0.001,
                containerId: 'coker-drum',
                collisionFilter: { group: -1 } // reduce water-water interference
            });

            waterBody.domElement = waterEl;

            Matter.Body.setVelocity(waterBody, {
                x: j.vx + (Math.random() - 0.5) * jitter,
                y: j.vy + (Math.random() - 0.5) * jitter
            });

            World.add(physicsEngine.world, waterBody);

            setTimeout(() => {
                World.remove(physicsEngine.world, waterBody);
                if (waterEl) waterEl.remove();
            }, lifetimeMs);
        });
    }
}

/* =========================================
   COKER FRACTIONATOR
========================================= */
function settle47(root,label){
 if(!root)return;
 root.unlock47?.();
 const buttons=[...root.querySelectorAll('button')];
 if(root.matches('button'))buttons.push(root);
 const text=label.textContent,started=performance.now(),held=new Set();
 let last=started;
 buttons.forEach(x=>x.disabled=true);
 root.classList.add('settling47');label.textContent='Let the tower settle…';
 function block(e){
  if(!root.contains(e.target)&&!held.has(e.pointerId))return;
  if(e.type==='pointerdown')held.add(e.pointerId);
  else held.delete(e.pointerId);
  last=performance.now();
  if(e.type==='click'){e.preventDefault();e.stopImmediatePropagation()}
 }
 const events=['pointerdown','pointerup','pointercancel','click'];
 events.forEach(evt=>document.addEventListener(evt,block,true));
 root.unlock47=()=>{
  events.forEach(evt=>document.removeEventListener(evt,block,true));
  clearInterval(clock);buttons.forEach(x=>x.disabled=false);
  root.classList.remove('settling47');label.textContent=text;delete root.unlock47;
 };
 const clock=setInterval(()=>{
  if(!root.isConnected||root.closest('.hidden')||(!held.size&&performance.now()-started>=1350&&performance.now()-last>=500))root.unlock47()
 },50);
}

function setupCokerFrac() {
    const container = getEl('coker-frac-container');
    if (!container) return;

    container.innerHTML = `
            <div class="tower-container">
                <div class="tower-cap"></div>
                <div class="tower-body">
                    <button class="btn tower-btn top interactive-element" onclick="Game.chooseCokerProduct('lpg')"><svg class="pic44" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="18" fill="#b4eef6"/><g stroke="#123353" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.8"><path d="M24 16V7H40V16M32 15V9M28 10H36" fill="none"/><rect x="15" y="15" width="34" height="38" rx="11" fill="#ff6553"/><path fill="#bd3640" d="M21 53H43V57H21Z"/><path d="M32 45C14 40 31 29 32 21Q45 34 38 42Z" fill="#ffdb57"/><path d="M20 30V25L23 21" stroke="white"/></g></svg><span class="cut44"><b>LPG</b><small>Alkylation → Gasoline</small></span><span aria-hidden="true" class="arrow44">›</span></button>
                    <button class="btn tower-btn middle interactive-element" onclick="Game.chooseCokerProduct('naphtha')"><svg class="pic44" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="18" fill="#d7effe"/><g stroke="#123353" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.8"><path fill="white" d="M24 9H40V15H38V27L53 49Q56 56 47 56H17Q8 55 12 48L26 27V15H24Z"/><path fill="#9262ef" d="M22 34Q30 30 40 36L49 50Q49 52 46 52H18Q15 52 18 47Z" stroke="none"/><g fill="#fff" stroke="none"><circle cx="25" cy="44" r="3"/><circle cx="35" cy="39" r="2"/></g><g fill="#a677ff" stroke-width="2"><circle cx="48" cy="20" r="4"/><circle cx="54" cy="9" r="3"/></g></g></svg><span class="cut44"><b>Naphtha</b><small>Reformer → Gasoline</small></span><span aria-hidden="true" class="arrow44">›</span></button>
                    <button class="btn tower-btn middle interactive-element" style="background: #3182ce;" onclick="Game.chooseCokerProduct('diesel')"><svg class="pic44" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="18" fill="#ffdf91"/><g stroke="#123353" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.8"><rect x="4" y="17" width="34" height="26" fill="white" rx="6"/><path d="M5 34H37" stroke="#2d9df1" stroke-width="6"/><path fill="#fd5846" d="M38 46V20H51L60 34V46H7V42H38Z"/><path fill="#cdfaff" d="M44 25H50L55 34H44Z"/><g stroke-width="5" fill="#dceeff"><circle cx="16" cy="47" r="6"/><circle cx="48" cy="47" r="6"/></g></g></svg><span class="cut44"><b>Diesel</b><small>Hydrotreating</small></span><span aria-hidden="true" class="arrow44">›</span></button>
                    <button class="btn tower-btn bottom interactive-element" onclick="Game.chooseCokerProduct('gasoil')"><svg class="pic44" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="18" fill="#ffe8a8"/><g stroke="#123353" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.8"><path fill="#f74e3a" d="M26 55Q4 46 15 25L21 31Q36 22 27 6Q43 12 45 29L51 22Q62 59 26 55Z"/><path fill="#ffcf3e" d="M32 55Q15 51 35 28Q54 52 32 55Z"/></g></svg><span class="cut44"><b>Heavy gas oil</b><small>Crack it in the FCC</small></span><span aria-hidden="true" class="arrow44">›</span></button>
                </div>
                <div class="tower-base"></div>
            </div>
            <button class="interactive-element" id="coke43" onclick="Game.chooseCokerProduct('coke')"><svg class="pic44" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="18" fill="#edd9bd"/><g stroke="#123353" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.8"><path fill="#354562" d="M5 49L11 30L24 24L30 14L44 11L53 30L60 41L56 52H14Z"/><path fill="#7586a0" d="M24 24L38 32L53 30L44 11L39 22ZM5 49L11 30L23 35L16 46Z"/><path fill="#1b2d45" d="M24 52L26 39L39 32L49 43L45 52Z"/></g></svg><span>Petroleum coke<small>From the drum · Explore →</small></span></button>`;
    vapor42(container.querySelector('.tower-body'));
    if(container.id==='coker-frac-container')settle47(container,document.querySelector('#phase-coker-frac p'));
}

function chooseCokerProduct(product) {
    if(product==='coke'){showFunFact('coke',()=>getEl('coke43')?.focus({preventScroll:true}));return}
    track('select_content', {
        'content_type': 'coker_frac_choice',
        'item_id': product
    });

    if (product === 'gasoil') {state.product='gasoil';
        // Gas Oil routes straight to the FCC for further cracking
        showFunFact('fcc', () => {
            showPhase('fcc');
        });
    } else {
        // LPG, Naphtha, and Diesel all require hydrotreating to remove sulfur and olefins
        state.product = product;
        showFunFact('distillation_'+product, () => {
            showPhase('3');
        });
    }
}

// =============================================================================
// FCC MINIGAME 
// =============================================================================
function setupFCC() {
    const container = getEl('fcc-container');
    if (!container) return;

    // Ensure FCC game area is visible (in case it was hidden by a prior win)
    container.classList.remove('hidden','fcc-collapse');container.style.maxHeight='';container.style.overflow='';

    // Reset FCC fractionator panel to hidden at the start of each run
    const frac = getEl('fcc-frac');
    if (frac) frac.classList.add('hidden');

    // Clean up prior timers if you track them
    if (window.fccIntervals) window.fccIntervals.forEach(clearInterval);
    window.fccIntervals = [];
    if (window.fccController?.abort) window.fccController.abort();
    window.fccController = new AbortController();

    container.innerHTML = '';

    // ── TUNABLE GAME CONSTANTS ───────────────────────────────────────────────
    const CRACK_TARGET = 5;
    const ACT_START = 100;

    const ACT_DRAIN_PER_SEC = easy()?0.9:1.8;        // activity loss per second
    const ACT_REGEN_GAIN = 22;            // total activity gain per regen event
    const ACT_COKE_PENALTY = 8;           // penalty when too many spent cats exist

    const MOL_SPAWN_MS = 3200;            // feed spawn cadence
    const MOL_MAX = 3;

    const CAT_SPAWN_MS = 4500;            // background spent catalyst cadence
    const CAT_MAX = 4;

    const TAPS_TO_CRACK = easy()?2:3;

    // Regen “process” (keep in sync with CSS timing tokens)
    const REGEN_BURN_MS = 900;
    const REGEN_RAMP_STEPS = 10;
    const REGEN_RAMP_STEP_MS = 80;        // 10 steps x 80ms = 800ms ramp

    // ── STATE ────────────────────────────────────────────────────────────────
    let activity = ACT_START;
    let cracked = 0;
    let isOver = false;

    function channel516(id,d,base,beads){
        return `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="#18344d" stroke-width="16"/><path d="${d}" stroke="${base}" stroke-width="10"/><path d="${d}" stroke="${beads}" class="stream516" stroke-width="6"/><path d="${d}" class="pulse516" id="${id}516" stroke="${beads}" pathLength="100" stroke-width="10"/></g>`;
    }
    function trace516(id){
        const path=container.querySelector('#'+id+'516');
        if(!path||!reactor.isConnected)return;
        path.animate([{strokeDashoffset:12,opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.84},{strokeDashoffset:-104,opacity:0}],{duration:id==='hot'?600:440,easing:'ease-in-out'});
    }
    // ── CLEAN MARKUP (CSS DRIVES ALL VISUALS) ────────────────────────────────
    container.innerHTML = `
    <div class="fcc-wrap">

      <div class="fcc-metrics">
        <div class="fcc-metric">
          <div class="fcc-metric--label">Catalyst activity</div>
          <div class="fcc-metric-bar--track">
            <div class="fcc-metric-bar--fill" id="fcc-act-fill" style="width:100%"></div>
          </div>
          <div class="fcc-metric-value" id="fcc-act-val">100%</div>
        </div>

        <div class="fcc-metric fcc-metric--counter">
          <div class="fcc-metric--label">Cracked</div>
          <div class="fcc-crack-count">
            <span id="fcc-crack-num">0</span><small>/${CRACK_TARGET}</small>
          </div>
        </div>
      </div>

      <div class="fcc-vessel-row plant516">
        <svg class="shore516" aria-hidden="true" viewBox="0 0 360 100" preserveAspectRatio="none">
         <path fill="#a3ccdc" d="M0 62H20V37H25V25H31V59H90V75H142V54H150V68H159V35Q159 25 166 25T173 35V68H181V9H190V55H193V40H206V68H309V51H360V100H0Z"/>
         <path stroke="#eefaff" stroke-width="3" d="M157 38H175M157 50H175M181 16H190M181 23H190"/>
         <path d="M0 84H122V73H179V90H210V66H327V80H360V100H0Z" fill="#81afc4"/>
        </svg>
        <div class="fcc-vessel-col">
          <div class="exit516">Products ↑</div>
          <div class="stack516 oil516" aria-hidden="true"></div>
          <div class="fcc-vessel-reactor" id="fcc-reactor">
            <div class="fcc-col-lbl">Reactor</div>
            <svg aria-hidden="true" class="inside516" viewBox="0 0 120 250" preserveAspectRatio="none">
              <path d="M60 257V207C60 172 15 177 15 114V73Q15 43 60 29V0M60 204Q105 177 105 119V78Q105 45 60 29" stroke="#f6b653" stroke-width="9" fill="none" opacity=".28"/>
              <path class="lift516" d="M60 257V207C60 172 15 177 15 114V73Q15 43 60 29V0M60 204Q105 177 105 119V78Q105 45 60 29" stroke="#ed9131" stroke-width="3" stroke-linecap="round" fill="none"/>
              <path d="M11 96L15 90L19 96M101 120L105 114L109 120M55 231L60 225L65 231" fill="none" stroke="#ce771c" stroke-width="3"/>
            </svg>
          </div>
          <div class="stack516 oil516" aria-hidden="true"></div>
          <div class="input516"><svg viewBox="0 0 18 22" aria-hidden="true"><path fill="#ffb338" d="M9 0Q1 10 1 14a8 8 0 0 0 16 0Q17 10 9 0"/><path stroke="white" stroke-width="2" fill="none" d="M5 12Q3 17 8 18"/></svg>Heavy oil ↑</div>
        </div>
        <div class="fcc-pipe-col circuit516" aria-label="Coke-coated catalyst moves to the regenerator. Hot catalyst returns to the reactor.">
          <svg class="loop516" viewBox="0 0 80 250" preserveAspectRatio="none" aria-hidden="true">
           ${channel516('spent','M-3 160H9C41 160 35 91 69 91H83','#c7d9df','#182337')}
           ${channel516('hot','M83 197H70C43 197 40 226 12 226H-3','#ff833b','#ffed88')}
           <path d="M34 114L49 113L46 128L42 123L34 132L29 127L38 119Z" fill="#142f48" stroke="#fff" stroke-width="1.5"/>
           <path d="M30 219L35 205L39 210L49 202L54 208L43 216L46 221Z" fill="#8c3208" stroke="#ffefad" stroke-width="1.5"/>
          </svg>
          <span class="spent516">Spent<br>catalyst</span>
          <span class="hot516">Hot<br>catalyst</span>
        </div>
        <div class="fcc-vessel-col">
          <div class="exit516">Flue gas ↑</div>
          <div class="stack516 air516" aria-hidden="true"></div>
          <div class="fcc-vessel-regen" id="fcc-regen">
            <div class="fcc-col-lbl">Regenerator</div>
            <div id="fcc-drop-zone" class="fcc-drop-zone"><svg viewBox="0 0 44 26" width="37" height="23" aria-hidden="true"><circle cx="11" cy="13" r="9" fill="#1c283f" stroke="#fff" stroke-width="2"/><circle cx="8" cy="10" r="2.5" fill="#8393a8"/><path d="M24 13H40M33 6L40 13L33 20" fill="none" stroke="#1b6383" stroke-width="4" stroke-linecap="round"/></svg>Drop here</div>
            <div class="fcc-regen-bed" id="fcc-regen-bed" aria-hidden="true">
              <svg class="inside516" viewBox="0 0 120 125" preserveAspectRatio="none">
                <path fill="#ff7c32" d="M0 51Q17 42 31 52T68 48T102 47L120 39V125H0Z"/>
                <path fill="#c34326" d="M0 82Q23 70 41 81T80 74T120 79V125H0Z"/>
                <path d="M60 125V107H16H104" fill="none" stroke="#18334b" stroke-width="13" stroke-linecap="round"/>
                <path d="M60 125V107H16H104" fill="none" stroke="#6fdbf8" stroke-width="6" stroke-linecap="round"/>
                ${[20,40,60,80,100].map((x,i)=>`<path d="M${x} 104V47" stroke="#d9ffff" stroke-width="4" opacity=".85" stroke-linecap="round" class="airJet516" style="animation-delay:-${i*.31}s"/>`).join('')}
              </svg>
            </div>
          </div>
          <div class="stack516 air516" aria-hidden="true"></div>
          <div class="input516"><svg viewBox="0 0 24 22" aria-hidden="true"><path d="M1 6H13Q19 6 16 2M1 11H19Q25 11 22 6M4 16H14Q20 16 16 20" stroke="#7fe7ff" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>Air ↑</div>
        </div>
      </div>
      <div class="fcc-actions">
        <button id="fcc-done-btn" class="btn hidden" onclick="Game.routeToGasoline()">To Gasoline Blending!</button>
        <button id="fcc-restart-btn" class="btn hidden" onclick="Game.mapJump('fcc')">Restart FCC</button>
      </div>

    </div>
  `;

    // ── ELEMENTS ─────────────────────────────────────────────────────────────
    const reactor = getEl('fcc-reactor');
    const bed = getEl('fcc-regen-bed');
    const dropZone = getEl('fcc-drop-zone');

    const actFill = getEl('fcc-act-fill');
    const actVal = getEl('fcc-act-val');
    const crackNum = getEl('fcc-crack-num');

    const doneBtn = getEl('fcc-done-btn');
    const restartBtn = getEl('fcc-restart-btn');

    // Seed bed specks (cheap “fluid solids” cue)
    seedRegenBed();

    function updateMetrics() {
        const pct = Math.max(0, Math.min(100, activity));
        actFill.style.width = pct + '%';
        actVal.textContent = Math.round(pct) + '%';

        actFill.classList.remove('fcc-metric-bar-fill--warn', 'fcc-metric-bar-fill--danger');
        actVal.classList.remove('fcc-metric-value--warn', 'fcc-metric-value--danger');

        if (pct < 20) {
            actFill.classList.add('fcc-metric-bar-fill--danger');
            actVal.classList.add('fcc-metric-value--danger');
            reactor.classList.add('fcc-reactor--danger');
        } else if (pct < 50) {
            actFill.classList.add('fcc-metric-bar-fill--warn');
            actVal.classList.add('fcc-metric-value--warn');
            reactor.classList.remove('fcc-reactor--danger');
        } else {
            reactor.classList.remove('fcc-reactor--danger');
        }


        if (pct <= 0 && !isOver) lose();
    }

    function updateCounts() {
        crackNum.textContent = cracked;
    }

    // Drain activity
    window.fccIntervals.push(setInterval(() => {
        if (isOver) return;
        activity = Math.max(0, activity - (ACT_DRAIN_PER_SEC / 10));
        updateMetrics();
    }, 100));

    // Spawn feed molecules
    window.fccIntervals.push(setInterval(spawnMolecule, MOL_SPAWN_MS));
    setTimeout(spawnMolecule, 400);
    setTimeout(spawnMolecule, 1200);

    // Spawn periodic spent catalyst pressure
    window.fccIntervals.push(setInterval(() => {
        if (isOver) return;
        spawnSpentCat();
    }, CAT_SPAWN_MS));

    updateMetrics();

    // ── FUNCTIONS ────────────────────────────────────────────────────────────
    function spawnMolecule() {
        if (isOver) return;
        if (reactor.querySelectorAll('.fcc-feed-mol').length >= MOL_MAX) return;

        const mol = document.createElement('div');
        mol.className = 'fcc-feed-mol interactive-element';

        const used=new Set(all('.fcc-feed-mol',reactor).map(e=>+e.dataset.slot));
        const slot=[0,1,2].find(i=>!used.has(i));
        mol.dataset.slot=slot;
        mol.style.width=mol.style.height='44px';
        mol.style.left=[13,53,13][slot]+'%';
        mol.style.top=[12,31,45][slot]+'%';
        let tapsLeft = TAPS_TO_CRACK;
        mol.innerHTML = `<span class="fcc-feed-mol-lbl">${tapsLeft}×</span>`;

        mol.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            if (isOver) return;

            tapsLeft--;
            mol.classList.add('fcc-tap-pop');
            setTimeout(() => mol.classList.remove('fcc-tap-pop'), 140);

            if (tapsLeft > 0) {
                mol.querySelector('.fcc-feed-mol-lbl').textContent = tapsLeft + '×';
                return;
            }

            // Crack success
            cracked++;
            updateCounts();

            burstProducts(mol);

            // Spawn spent catalyst at crack site
            setTimeout(() => spawnSpentCat(mol.style.left, mol.style.top), 240);

            mol.remove();

            if (cracked >= CRACK_TARGET) win();
        });

        reactor.appendChild(mol);
    }

    function burstProducts(mol) {
        const startLeft = parseFloat(mol.style.left);
        const startTop = parseFloat(mol.style.top);

        for (let i = 0; i < 3; i++) {
            const dot = document.createElement('div');
            dot.className = 'fcc-product-dot';
            dot.style.left = (startLeft + (Math.random() * 16 - 8)) + '%';
            dot.style.top = startTop + '%';
            dot.style.setProperty('--pdot', i === 0 ? '#fde047' : i === 1 ? '#bae6fd' : '#fca5a5');
            reactor.appendChild(dot);
            setTimeout(() => dot.remove(), 1100);
        }
    }

    function spawnSpentCat(startLeft, startTop) {
        if (isOver) return;

        const existing = reactor.querySelectorAll('.fcc-cat.fcc-cat--spent').length;
        if (existing >= CAT_MAX) {
            activity = Math.max(0, activity - ACT_COKE_PENALTY);
            updateMetrics();
            return;
        }

        const cat = document.createElement('div');
        cat.className = 'fcc-cat fcc-cat--spent interactive-element';
        const used=new Set(all('.fcc-cat--spent',reactor).map(e=>+e.dataset.slot));
        const slot=[0,1,2,3].find(i=>!used.has(i));
        cat.dataset.slot=slot;
        cat.dataset.homeLeft=(slot%2?58:14)+'%';
        cat.dataset.homeTop=(slot<2?65:82)+'%';
        cat.style.left = cat.dataset.homeLeft;
        cat.style.top = cat.dataset.homeTop;

        cat.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            if (isOver||cat.classList.contains('fcc-cat--burning')) return;

            if(e.isTrusted)cat.setPointerCapture(e.pointerId);
            cat.classList.add('fcc-dragging');

            const homeLeft = cat.dataset.homeLeft;
            const homeTop = cat.dataset.homeTop;
            const mirror=cat.cloneNode(false);mirror.className='fcc-cat fcc-cat--spent drag-mirror';mirror.tabIndex=-1;document.body.append(mirror);
            mirror.style.left=e.clientX+'px';mirror.style.top=e.clientY+'px';cat.style.opacity='.12';

            const origin=[e.clientX,e.clientY];

            const onMove = (ev) => {
                mirror.style.left=ev.clientX+'px';mirror.style.top=ev.clientY+'px';const anchor=cat.offsetParent.getBoundingClientRect();cat.style.left = ((ev.clientX-anchor.left)/scale - 10) + 'px';
                cat.style.top = ((ev.clientY-anchor.top)/scale - 10) + 'px';

                const dz = dropZone.getBoundingClientRect();
                const over = ev.clientX > dz.left && ev.clientX < dz.right &&
                    ev.clientY > dz.top && ev.clientY < dz.bottom;
                dropZone.classList.toggle('fcc-drop-zone--hot', over);
            };

            const onUp = (ev) => {
                cat.removeEventListener('pointermove', onMove);
                cat.removeEventListener('pointerup', onUp);cat.removeEventListener('pointercancel',onUp);
                dropZone.classList.remove('fcc-drop-zone--hot');
                cat.classList.remove('fcc-dragging');mirror.remove();cat.style.opacity='';

                const dz = dropZone.getBoundingClientRect();
                const hit = ev.clientX > dz.left && ev.clientX < dz.right &&
                    ev.clientY > dz.top && ev.clientY < dz.bottom;

                if (ev.type==="pointercancel" || (!hit && Math.hypot(ev.clientX-origin[0],ev.clientY-origin[1])>=10)) {
                    cat.style.position = 'absolute';
                    cat.style.left = homeLeft;
                    cat.style.top = homeTop;
                    return;
                }

                runRegen(cat);
            };

            cat.addEventListener('pointermove', onMove);
            cat.addEventListener('pointerup', onUp);cat.addEventListener('pointercancel',onUp,{once:true});
        });

        reactor.appendChild(cat);
    }

    function runRegen(cat) {
        if (isOver) return;

        trace516('spent');
        // Move into dense bed
        cat.style.position = 'absolute';
        cat.style.left = (10 + Math.random() * 54) + '%';
        cat.style.top = (8 + Math.random() * 45) + '%';
        bed.appendChild(cat);

        cat.classList.add('fcc-cat--burning');cat.style.pointerEvents='none';cat.tabIndex=-1;

        // Bubble puffs during burn
        const bubInt = setInterval(() => {
            if (isOver) { clearInterval(bubInt); return; }
            const b = document.createElement('div');
            b.className = 'fcc-air-bub';
            b.style.left = (10 + Math.random() * 80) + '%';
            bed.appendChild(b);
            setTimeout(() => b.remove(), 1700);
        }, 180);
        window.fccIntervals.push(bubInt);


        setTimeout(() => {
            clearInterval(bubInt);
            if (isOver) return;

            cat.classList.add('fcc-fade-out');
            setTimeout(() => cat.remove(), 350);

            trace516('hot');
            // Emit fresh catalyst cue back to riser base
            const fresh = document.createElement('div');
            fresh.className = 'fcc-cat fcc-cat--fresh';
            fresh.style.left = '84%';
            fresh.style.top = '84%';
            reactor.appendChild(fresh);
            setTimeout(() => fresh.remove(), 900);

            // Ramp activity up (process feel)
            const gainPer = ACT_REGEN_GAIN / REGEN_RAMP_STEPS;
            let i = 0;
            const ramp = setInterval(() => {
                if (isOver) { clearInterval(ramp); return; }
                activity = Math.min(ACT_START, activity + gainPer);
                updateMetrics();
                i++;
                if (i >= REGEN_RAMP_STEPS) clearInterval(ramp);
            }, REGEN_RAMP_STEP_MS);
            window.fccIntervals.push(ramp);


        }, REGEN_BURN_MS);
    }

    function seedRegenBed() {
        if (!bed) return;
        for (let i = 0; i < 10; i++) {
            const s = document.createElement('div');
            s.className = 'fcc-rcat';
            s.style.left = (8 + Math.random() * 84) + '%';
            s.style.top = (58 + Math.random() * 34) + '%';
            bed.appendChild(s);
        }
    }

    function win() {
        if (isOver) return;
        isOver = true;

        markUnitComplete('fcc');
        window.fccIntervals.forEach(clearInterval);

        // Prevent mobile browsers from "helpfully" jumping the page when layout changes
        const scrollY = window.scrollY;

        // Smoothly collapse the FCC minigame so the screen doesn't grow
        const h = container.offsetHeight;
        container.style.maxHeight = h + 'px';
        container.style.overflow = 'hidden';

        // Force reflow so maxHeight applies before we collapse
        void container.offsetHeight;

        // Animate collapse (CSS class you’ll add in styles.css)
        container.classList.add('fcc-collapse');

        // After 1s: hide minigame completely, restore scroll, show fractionator
        setTimeout(() => {
            window.scrollTo({ top: scrollY, left: 0, behavior: 'auto' });

            container.classList.add('hidden');
            container.classList.remove('fcc-collapse');
            container.style.maxHeight = '';
            container.style.overflow = '';

            const frac = getEl('fcc-frac');
            if (frac) {
                frac.classList.remove('hidden');
                frac.classList.add('fcc-frac-reveal');settle47(frac,frac.querySelector('p'));scheduleFit();
                setTimeout(() => frac.classList.remove('fcc-frac-reveal'), 600);
            }
        }, 300);
    }

    function lose() { coach();
        if (isOver) return;
        isOver = true;
        window.fccIntervals.forEach(clearInterval);

        // Show lose message in the reactor
        const loseMsg = document.createElement('div');
        loseMsg.className = 'fcc-lose-msg';
        loseMsg.innerHTML = `Activity lost!<small>Coke covered the catalyst. Tap the black dots sooner to send them for cleaning.</small>`;
        reactor.appendChild(loseMsg);

        restartBtn.classList.remove('hidden');
    }

}

/* =========================================
   PHASE 4: BLENDING & PROCESSING
========================================= */
function addLiquid(btnId, color) {
    if (state.product !== 'gasoline') {
        const btn = getEl(btnId);
        if (btn) {
            btn.disabled = true;
            btn.style.opacity = '0.4';
        }
    } else {
        const ingredient = btnId.replace('btn-', '');
        if (state.gasRecipe[ingredient] !== undefined) {
            state.gasRecipe[ingredient]++;
        }
    }

    const vat = getEl('gasoline-vat');
    if (!vat) return;

    // 1. Create and drop the pour stream
    const stream = document.createElement('div');
    stream.className = 'pour-stream';
    stream.style.backgroundColor = color;
    vat.appendChild(stream);

    // Calculate how far the stream needs to drop to hit the current liquid level
    const currentFillPercent = state.itemsAdded * 25;

    setTimeout(() => {
        stream.style.height = `${100 - currentFillPercent}%`;
    }, 10);

    // 2. Raise the volume and transfer the wave
    setTimeout(() => {
        // Remove the wave from all older layers
        const oldLayers = vat.querySelectorAll('.liquid-layer');
        oldLayers.forEach(l => l.classList.remove('wave-active'));

        // Create the new active layer
        const layer = document.createElement('div');
        layer.className = 'liquid-layer wave-active';
        layer.style.backgroundColor = color;
        vat.appendChild(layer);

        // Animate layer rising
        setTimeout(() => { layer.style.height = '25%'; }, 50);

        // Fade out and clean up the pour stream
        setTimeout(() => {
            stream.style.opacity = '0';
            setTimeout(() => stream.remove(), 300);
        }, 500);

    }, 250); // Start the volume rise just as the stream hits the bottom

    state.itemsAdded++;
    if (state.itemsAdded === 4) {
        document.querySelectorAll('.component-btn').forEach(b => {
            b.disabled = true;
            b.style.opacity = '0.4';
        });

        setTimeout(() => {
            // Chemical reaction! All distinct layers blend into the final golden gasoline color
            document.querySelectorAll('.liquid-layer').forEach(l => {
                l.style.backgroundColor = '#eab308';
            });

            setTimeout(() => {
                const labCheck = getEl('lab-check');
                if (labCheck) labCheck.classList.remove('hidden');
            }, 1000);
        }, 1200); // Wait for the final pour animation to completely finish
    }
}



function addDieselDrop() {
    const tank = getEl('mix-tank');
    if (tank) tank.innerText += '💧';
    state.itemsAdded++;
    if (state.itemsAdded >= 3) {
        const dieselBtn = getEl('diesel-btn');
        if (dieselBtn) dieselBtn.classList.add('hidden');
        setTimeout(() => {
            const labCheck = getEl('lab-check');
            if (labCheck) labCheck.classList.remove('hidden');
        }, 300);
    }
}
// =============================================================================
// CHANGE 2: NEW CONSTANTS BLOCK
// Location: Paste this entire block IMMEDIATELY BEFORE the setupMinigame()
//           function definition. Do NOT paste inside it.
// =============================================================================

/* ── Gasoline Blender Constants ── */
const GAS_COMPONENTS = {
    naphtha: { octane: 60, rvp: 4, color: '#d4a017', label: 'Naphtha', desc: 'Base stock, low octane', costIndex: 1, costLabel: '$' },
    butane: { octane: 93, rvp: 50.0, color: '#5bc8f5', label: 'Butane', desc: 'Boosts octane, raises RVP fast', costIndex: 1, costLabel: '$' },
    reformate: { octane: 100, rvp: 0, color: '#f4a261', label: 'Reformate', desc: 'High octane, low RVP', costIndex: 4, costLabel: '$$$$' },
    alkylate: { octane: 93, rvp: 4, color: '#90e0ef', label: 'Alkylate', desc: 'Clean, high octane', costIndex: 3, costLabel: '$$$' },
    fccgasoline: { octane: 84, rvp: 7, color: '#e07b39', label: 'FCC Gas', desc: 'Base blendstock', costIndex: 2, costLabel: '$$' }
};

const GAS_PRODUCTS = {
    '87summer': { label: '87 Summer', minOctane: 87, maxRVP: 9.0, idealOctane: 87.5, idealRVP: 8.6 },
    '93summer': { label: '93 Summer', minOctane: 93, maxRVP: 9.0, idealOctane: 93.5, idealRVP: 8.6 },
    '87winter': { label: '87 Winter', minOctane: 87, maxRVP: 13.5, idealOctane: 87.5, idealRVP: 13.0 },
    '93winter': { label: '93 Winter', minOctane: 93, maxRVP: 13.5, idealOctane: 93.5, idealRVP: 13.0 }
};

const GAS_RECIPES = {
    '87summer': {
        mix: { naphtha: 1, butane: 1, reformate: 3, alkylate: 0, fccgasoline: 5 },
        octane: 87.3, rvp: 8.9,
        tip: 'This is core gasoline using FCC Gasoline which accounts for ~40% of global gasoline. One Butane adds a small RVP bump.'
    },
    '93summer': {
        mix: { naphtha: 0, butane: 1, reformate: 3, alkylate: 4, fccgasoline: 2 },
        octane: 93.3, rvp: 8.0,
        tip: 'Premium demands heavy Alkylate. Skip Naphtha entirely — its 60 octane will pull you under. One Butane is safe; two would blow the 9.0 RVP limit.'
    },
    '87winter': {
        mix: { naphtha: 2, butane: 2, reformate: 3, alkylate: 2, fccgasoline: 1 },
        octane: 87.6, rvp: 12.3,
        tip: 'Winter\'s higher RVP limit (13.5) lets you use both Butane units. Butane is cheap and boosts octane, which let\'s you blend cheap naphtha too!'
    },
    '93winter': {
        mix: { naphtha: 0, butane: 2, reformate: 3, alkylate: 3, fccgasoline: 2 },
        octane: 93.3, rvp: 12.6,
        tip: 'Both Butane units plus heavy Alkylate and Reformate. High octane and high RVP specs let you blend significant butane with filler from FCC gasoline.'
    }
};

function showGasRecipePopup() {
    const existing = document.querySelector('.recipe-popup-overlay');
    if (existing) existing.remove();

    const grade = state.gasProduct;
    const recipe = GAS_RECIPES[grade];
    const spec = GAS_PRODUCTS[grade];
    if (!recipe) return;

    const overlay = document.createElement('div');
    overlay.className = 'recipe-popup-overlay';

    const compRows = Object.entries(recipe.mix).map(([k, qty]) => {
        const c = GAS_COMPONENTS[k];
        const bar = '█'.repeat(qty) + '░'.repeat((k === 'naphtha' || k === 'butane' ? 2 : 5) - qty);
        return `<div class="recipe-row">
            <span class="recipe-comp-name" style="color:${c.color}">${c.label}</span>
            <span class="recipe-bar">${bar}</span>
            <strong>${qty}</strong>
        </div>`;
    }).join('');

    overlay.innerHTML = `
        <div class="recipe-popup">
            <button class="recipe-close" id="recipe-close-btn">&times;</button>
            <h3>📋 Recommended: ${spec.label}</h3>
            <div class="recipe-specs">
                Target: Octane ≥${spec.minOctane} | RVP ≤${spec.maxRVP}
            </div>
            <div class="recipe-grid">
                ${compRows}
            </div>
            <div class="recipe-result">
                Expected → <strong>Octane ${recipe.octane}</strong> OCT, <strong>RVP ${recipe.rvp}</strong> psi
            </div>
            <p class="recipe-tip">💡 ${recipe.tip}</p>
        </div>
    `;

    document.body.appendChild(overlay);
    overlay.addEventListener('click', e => {
        if (e.target === overlay || e.target.id === 'recipe-close-btn') overlay.remove();
    });
}

function showGasolineIntroCard() {
    const existing = document.querySelector('.gasoline-intro-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.className = 'gasoline-intro-overlay';
    overlay.innerHTML = `
        <div class="gasoline-intro-card">
            <div class="gasoline-intro-kicker">Gasoline Blend Basics</div>
            <h3>Octane, RVP, and Cost</h3>
            <p>Blend to spec by keeping <strong>Octane</strong> high enough for knock resistance and <strong>RVP</strong> low enough for the season. Summer gasoline needs tighter vapor-pressure control than winter.</p>
            <div class="gasoline-intro-costs">
                <span><strong>Butane</strong> $</span>
                <span><strong>Naphtha</strong> $</span>
                <span><strong>FCC Gas</strong> $$</span>
                <span><strong>Alkylate</strong> $$$</span>
                <span><strong>Reformate</strong> $$$$</span>
            </div>
            <p class="gasoline-intro-note">Cheaper components help economics, but only if the blend still passes Octane and RVP.</p>
            <button class="btn interactive-element" id="gasoline-intro-start">Start Blending</button>
        </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (event) => {
        if (event.target === overlay || event.target.id === 'gasoline-intro-start') {
            overlay.remove();
        }
    });
}

function closeGasolineIntroCard() {
    const overlay = document.querySelector('.gasoline-intro-overlay');
    if (overlay) overlay.remove();
}

function showJetIntroCard() {
    const existing = document.querySelector('.jet-intro-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.className = 'gasoline-intro-overlay jet-intro-overlay';
    overlay.innerHTML = `
        <div class="gasoline-intro-card jet-intro-card">
            <div class="gasoline-intro-kicker">Jet Release Basics</div>
            <h3>Approve Only On-Spec Fuel</h3>
            <p>Each Jet A certificate checks <strong>flash point</strong>, <strong>freeze point</strong>, <strong>sulfur</strong>, <strong>density</strong>, and <strong>smoke point</strong> before fuel reaches the cargo tank.</p>
            <div class="gasoline-intro-costs">
                <span><strong>Flash Point</strong> safer ground handling</span>
                <span><strong>Freeze Point</strong> stays fluid at altitude</span>
                <span><strong>Sulfur</strong> cleaner, less corrosive fuel</span>
                <span><strong>Density</strong> consistent energy per tank volume</span>
                <span><strong>Smoke Point</strong> cleaner turbine flame</span>
            </div>
            <p class="gasoline-intro-note">Reject any off-spec batch before it enters cargo. One bad approval can contaminate the whole tank.</p>
            <button class="btn interactive-element" id="jet-intro-start">Start Inspecting</button>
        </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (event) => {
        if (event.target === overlay || event.target.id === 'jet-intro-start') {
            overlay.remove();
        }
    });
}

function closeJetIntroCard() {
    const overlay = document.querySelector('.jet-intro-overlay');
    if (overlay) overlay.remove();
}


function calculateBlend(volumes) {
    const keys = Object.keys(volumes);
    const total = keys.reduce((s, k) => s + volumes[k], 0);
    if (total === 0) return { octane: 0, rvp: 0, total: 0 };
    let octane = 0, rvp = 0;
    keys.forEach(k => {
        const frac = volumes[k] / total;
        octane += frac * GAS_COMPONENTS[k].octane;
        rvp += frac * GAS_COMPONENTS[k].rvp;
    });
    return { octane: Math.round(octane * 10) / 10, rvp: Math.round(rvp * 10) / 10, total };
}

function calculateBlendCost(volumes) {
    const keys = Object.keys(volumes);
    const total = keys.reduce((sum, key) => sum + volumes[key], 0);
    if (total === 0) {
        return { total: 0, average: 0, dollars: '--', label: 'No blend', summary: 'No blend yet' };
    }

    let weightedCost = 0;
    keys.forEach(key => {
        const component = GAS_COMPONENTS[key];
        weightedCost += (component.costIndex || 0) * volumes[key];
    });

    const average = weightedCost / total;
    const roundedTier = Math.max(1, Math.min(4, Math.round(average)));
    const dollars = '$'.repeat(roundedTier);
    let label = 'Moderate';
    if (average <= 1.7) label = 'Cheap';
    else if (average >= 2.9) label = 'Expensive';

    return {
        total,
        average: Math.round(average * 100) / 100,
        dollars,
        label,
        summary: `${label} ${dollars}`
    };
}

function evaluateGasBlend(volumes, productKey) {
    const spec = GAS_PRODUCTS[productKey];
    const blend = calculateBlend(volumes);
    const cost = calculateBlendCost(volumes);
    if (blend.total === 0) return { grade: 'fail', msg: 'No components blended!', blend };
    if (blend.octane < spec.minOctane) {
        return {
            grade: 'fail', blend,
            msg: `Under octane spec — ${blend.octane} OCT vs ${spec.minOctane} min. Lower octane can increase engine knock. Try adding more Reformate or less Naphtha!`
        };
    }
    if (blend.rvp > spec.maxRVP) {
        return {
            grade: 'fail', blend,
            msg: `RVP too high — ${blend.rvp} psi vs ${spec.maxRVP} psi max. Butane evaporates easily. Try less butane to lower vapor pressure.`
        };
    }
    const octaneGiveaway = blend.octane - spec.minOctane;
    const rvpHeadroom = spec.maxRVP - blend.rvp;
    if (octaneGiveaway > 1.5 || rvpHeadroom > 1.5) {
        return {
            grade: 'warning', blend, cost,
            msg: `Passes but you left money on the table — ${octaneGiveaway.toFixed(1)} octane points and ${rvpHeadroom.toFixed(1)} psi RVP unused as headroom. Cost profile: ${cost.summary}. Proceed or try for a tighter blend?`
        };
    }
    return {
        grade: 'pass', blend, cost,
        msg: `Perfect ${spec.label} blend! ${blend.octane} OCT, ${blend.rvp} psi RVP — tight on spec with ${cost.label.toLowerCase()} component costs (${cost.dollars}).`
    };
}

function updateBlendDisplay(volumes, productKey) {
    const blend = calculateBlend(volumes);
    const cost = calculateBlendCost(volumes);
    const spec = GAS_PRODUCTS[productKey];
    const readout = getEl('blend-live-readout');
    if (!readout) return;
    const octaneOk = blend.total > 0 && blend.octane >= spec.minOctane;
    const rvpOk = blend.total > 0 && blend.rvp <= spec.maxRVP;
    readout.innerHTML = `
        <span style="color:${blend.total > 0 ? (octaneOk ? '#2e7d32' : '#c53030') : '#666'}">
            Octane: <strong>${blend.total > 0 ? blend.octane + ' OCT' : '--'}</strong>
        </span>
        <span style="color:${blend.total > 0 ? (rvpOk ? '#2e7d32' : '#c53030') : '#666'}">
            RVP: <strong>${blend.total > 0 ? blend.rvp + ' psi' : '--'}</strong>
        </span>
        <span style="color:${blend.total > 0 ? (cost.label === 'Cheap' ? '#2e7d32' : cost.label === 'Expensive' ? '#c53030' : '#b7791f') : '#666'}">
            Cost: <strong>${blend.total > 0 ? `${cost.dollars} ${cost.label}` : '--'}</strong>
        </span>
    `;
    // Fill the blend tank visual
    const totalVol = Object.values(volumes).reduce((s, v) => s + v, 0);
    const fillEl = getEl('blend-tank-fill');
    if (fillEl) {
        fillEl.style.height = Math.min(100, totalVol * 10) + '%';
        fillEl.style.background = blend.total > 0
            ? (octaneOk && rvpOk ? 'linear-gradient(to top, #48bb78, #68d391)' : 'linear-gradient(to top, #f56565, #fc8181)')
            : '#ddd';
    }
}


/* ── ULSD Treatment Constants ── */
const ULSD_TREATMENT_POOL = [
    {
        id: 'cfpp', name: 'Cold Flow Improver', unit: 'ppm', target: 200, step: 20, color: '#60a5fa', emoji: '❄️',
        hint: 'Limits wax buildup on cold filters'
    },
    {
        id: 'corr', name: 'Corrosion Inhibitor', unit: 'ppm', target: 10, step: 1, color: '#f87171', emoji: '🛡️',
        hint: 'Shields steel from rust'
    },
    {
        id: 'lub', name: 'Lubricity Additive', unit: 'ppm', target: 300, step: 25, color: '#34d399', emoji: '⚙️',
        hint: 'Leaves a film to reduce pump wear'
    },
    {
        id: 'stat', name: 'Static Dissipator', unit: 'ppm', target: 2, step: 1, color: '#a78bfa', emoji: '⚡',
        hint: 'Lets static charge drain away faster'
    },
    {
        id: 'stab', name: 'Fuel Stabilizer', unit: 'ppm', target: 50, step: 5, color: '#fbbf24', emoji: '🔋',
        hint: 'Slows gum formation during storage'
    }
];

function pickULSDTreatments() {
    const pool = [...ULSD_TREATMENT_POOL];
    const picked = [];
    // Always include lubricity (educational anchor — ULSD story)
    const lubIdx = pool.findIndex(t => t.id === 'lub');
    picked.push(pool.splice(lubIdx, 1)[0]);
    // Pick 2 more at random to make 3 total
    while (picked.length < 3) {
        const idx = Math.floor(Math.random() * pool.length);
        picked.push(pool.splice(idx, 1)[0]);
    }
    return picked;
}



function evaluateULSD(doses, treatments) {
    let allPerfect = true;
    let anyFail = false;
    let anyWarn = false;
    const results = treatments.map(t => {
        const dose = doses[t.id] || 0;
        const ratio = dose / t.target;
        if (dose < t.target) {
            anyFail = true; allPerfect = false;
            return { id: t.id, grade: 'fail', msg: `Under-treated — ${dose} vs ${t.target} ${t.unit} target` };
        }
        if (ratio > 2.0) {
            anyFail = true; allPerfect = false;
            return { id: t.id, grade: 'fail', msg: `Gross over-treat (${dose} ${t.unit}) — cost overrun and potential fuel degradation` };
        }
        if (ratio > 1.2) {
            anyWarn = true; allPerfect = false;
            return { id: t.id, grade: 'warning', msg: `Over-treated by ${Math.round((ratio - 1) * 100)}% — passes but cost more than needed` };
        }
        return { id: t.id, grade: 'pass', msg: `✅ Spot on` };
    });
    let overallGrade = allPerfect ? 'pass' : anyFail ? 'fail' : 'warning';
    return { results, overallGrade };
}

/* ── Jet Batch Inspector Constants ── */
const JET_LIMITS = {
    flash: { min: 100, max: 999, unit: '°F', label: 'Flash Pt', emoji: '🔥', range: '≥ 100°F' },
    freeze: { min: -999, max: -40, unit: '°F', label: 'Freeze Pt', emoji: '❄️', range: '≤ -40°F' },
    sulfur: { min: 0, max: 3000, unit: 'ppm', label: 'Sulfur', emoji: '💨', range: '≤ 3000 ppm' },
    density: { min: 0.775, max: 0.817, unit: 'kg/L', label: 'Density', emoji: '⚖️', range: '0.775–0.817' },
    smoke: { min: 25, max: 999, unit: 'mm', label: 'Smoke Pt', emoji: '🕯️', range: '≥ 25 mm' }
};

const JET_BATCH_POOL = [
    // good batches
    { id: 1, good: true, flash: 112, freeze: -48, sulfur: 800, density: 0.796, smoke: 28 },
    { id: 2, good: true, flash: 125, freeze: -52, sulfur: 1200, density: 0.800, smoke: 30 },
    { id: 3, good: true, flash: 105, freeze: -42, sulfur: 2800, density: 0.792, smoke: 26 },
    { id: 4, good: true, flash: 130, freeze: -55, sulfur: 500, density: 0.805, smoke: 32 },
    { id: 5, good: true, flash: 118, freeze: -46, sulfur: 1500, density: 0.798, smoke: 27 },
    { id: 6, good: true, flash: 108, freeze: -50, sulfur: 600, density: 0.794, smoke: 29 },
    // bad batches — explicitly defined for feedback
    { id: 7, good: false, flash: 90, freeze: -48, sulfur: 800, density: 0.796, smoke: 28, failSpec: 'flash', failMsg: 'Vapors can ignite at a lower temperature than allowed.' },
    { id: 8, good: false, flash: 115, freeze: -25, sulfur: 800, density: 0.796, smoke: 28, failSpec: 'freeze', failMsg: 'Wax crystals could block filters as the fuel chills at altitude.' },
    { id: 9, good: false, flash: 105, freeze: -45, sulfur: 3400, density: 0.796, smoke: 28, failSpec: 'sulfur', failMsg: 'Sulfur exceeds 3000 ppm — the batch is out of release range and can affect equipment protection and combustion cleanliness.' },
    { id: 10, good: false, flash: 110, freeze: -42, sulfur: 900, density: 0.822, smoke: 28, failSpec: 'density', failMsg: 'Density is out of range — the batch is out of release range and can affect fuel-system performance and planning accuracy.' },
    { id: 11, good: false, flash: 110, freeze: -42, sulfur: 900, density: 0.800, smoke: 18, failSpec: 'smoke', failMsg: 'The test flame smoked too soon, indicating a greater tendency to form soot.' }
];



function buildJetBatchQueue() {
    // 1. Separate and shuffle the pools so we get random selections
    const good = JET_BATCH_POOL.filter(b => b.good).sort(() => Math.random() - 0.5);
    const bad = JET_BATCH_POOL.filter(b => !b.good).sort(() => Math.random() - 0.5);

    let gi = 0, bi = 0;

    // 2. HARDENING: Guarantee at least 2 bad batches in the first 4
    // We pull 2 good and 2 bad, then shuffle this specific mini-batch
    const firstFour = [
        { ...good[gi++] },
        { ...good[gi++] },
        { ...bad[bi++] },
        { ...bad[bi++] }
    ].sort(() => Math.random() - 0.5);

    // 3. Initialize the queue with our stacked deck
    const queue = [...firstFour];

    // 4. Fill the remaining 6 slots using the standard 60/40 ratio
    while (queue.length < 10) {
        if (gi < good.length && (bi >= bad.length || Math.random() < 0.6)) {
            queue.push({ ...good[gi++] });
        } else if (bi < bad.length) {
            queue.push({ ...bad[bi++] });
        } else {
            // Fallback if we run out of unique bad batches
            queue.push({ ...good[gi++ % good.length] });
        }
    }

    return queue;
}
// =============================================================================
//blending minigames
// =============================================================================

function resetLabUI() {
    const labCheck = getEl('lab-check');
    const progressContainer = getEl('test-progress-container');
    const bar = getEl('test-progress');
    const resultEl = getEl('test-result');
    const testBtn = getEl('test-btn');

    // Hide gating UI
    if (labCheck) labCheck.classList.add('hidden');

    // Reset progress
    if (progressContainer) progressContainer.classList.add('hidden');
    if (bar) {
        bar.style.width = '0%';
        bar.style.backgroundColor = '#48bb78';
    }

    // Reset result
    if (resultEl) {
        resultEl.classList.add('hidden');
        resultEl.innerHTML = '';
        resultEl.style.background = '';
        resultEl.style.border = '';
        resultEl.style.color = '';
    }

    // Reset test button
    if (testBtn) {
        testBtn.disabled = true;
        testBtn.innerText = '';
        testBtn.onclick = null;
    }
}

function setupMinigame() {
    cleanupLabTimers();
    const container = getEl('minigame-container');
    const labCheck = getEl('lab-check');
    const testBtn = getEl('test-btn');
    const testProgressContainer = getEl('test-progress-container');
    const testProgress = getEl('test-progress');
    const testResult = getEl('test-result');
    if (!container) return;

    // Clear any running timers from previous game
    // Clear any running timers from previous game
    if (state.jetTimerInterval) { clearInterval(state.jetTimerInterval); state.jetTimerInterval = null; }
    if (state.ulsdTimerInterval) { clearInterval(state.ulsdTimerInterval); state.ulsdTimerInterval = null; }
    window.controller43?.abort();window.stopPour43=null;
    if (window.ulsdToteIntervals) {
        window.ulsdToteIntervals.forEach(clearInterval);
        window.ulsdToteIntervals = [];
    }
    resetLabUI();
    container.innerHTML = '';
    state.itemsAdded = 0;

    if (testBtn) {
        testBtn.disabled = true;      // default: disabled until a minigame enables it
        testBtn.innerText = '';       // prevents Jet inheriting ULSD/Gas text
        testBtn.onclick = null;       // prevents Jet inheriting ULSD click handler
    }

    // ── GASOLINE BLENDER ──────────────────────────────────────────────────────
    if (state.product === 'gasoline' || state.product === 'lpg' || state.product === 'naphtha') {
        state.product = 'gasoline';
        state.gasProduct = state.gasProduct || '87summer';
        state.gasVolumes = { naphtha: 0, butane: 0, reformate: 0, alkylate: 0, fccgasoline: 0 };
        const keys=Object.keys(GAS_COMPONENTS),stocks=Object.values(GAS_COMPONENTS),caps=[2,2,5,5,5],colors=['#f9ce48','#57cbff','#ff8459','#64e7bc','#c8abff'];
        let v,n,b,spec,last,locked=false;
        const history6=[];
        const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),g=(x,y,s,attr='')=>'<g transform="translate('+x+' '+y+')" '+attr+'>'+s+'</g>',r=(x,y,w,h,c,a=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+a+'" fill="'+c+'"/>',e=(x,y,w,h,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'"/>',p=(d,c,w=2,fill='none',cl='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round" class="'+cl+'"/>',t=(x,y,s,z=14,c='#fff')=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" color="'+c+'">'+s+'</text>',metal='url(#gasSteel)',navy='#19394a',mint='#71efc2',white='#f6fcff';
const defs='<defs><linearGradient id="gasSteel"><stop stop-color="#718fa0"/><stop offset=".22" stop-color="#d8e7e9"/><stop offset=".4" stop-color="#fff"/><stop offset=".86" stop-color="#a4bcc5"/><stop offset="1" stop-color="#557284"/></linearGradient><pattern id="gasGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 20V0H20" fill="none" stroke="#8ecadd" opacity=".13"/></pattern><radialGradient id="dark"><stop stop-color="#234572"/><stop offset="1" stop-color="#0a1732"/></radialGradient></defs>';
function pipe(d,i){return p(d,navy,10)+p(d,'#9cbac5',6)+p(d,'#def5f8',1)+(last===i?p(d,colors[i],5,'none','pipe'):'')}
function pump(x,y,i){return g(x,y,e(0,0,13,13,navy)+e(0,0,10,10,colors[i])+'<g class="'+(i===last?'turn':'')+'">'+rep(4,j=>'<path transform="rotate('+90*j+')" d="M0 0Q-6 -6 0 -8L2 -2Z" fill="#123445"/>')+'</g>'+e(0,0,2,2,white))}
function tank(x,y,i,compact=false){
let product=i===5,col=product?'#28af97':colors[i],left=product?n:caps[i]-v[i],level=left/(product?10:caps[i]),but=i===1;
return g(x,y,e(7,46,58,19,'#406a6844')+e(0,42,51,17,'#647d84')+
(but?r(-33,21,11,24,navy)+r(23,21,11,24,navy)+r(-54,-19,108,57,metal,28)+p('M-34 -15V33M34 -15V33','#859eac',2)+r(-10,-26,20,8,navy)+r(-5,-33,10,8,col):
e(0,36,46,14,metal)+r(-46,-24,92,61,metal,0)+rep(3,j=>p('M-46 '+(-18+j*18)+'q46 24 92 0','#7596a7',.85))+e(0,-24,46,14,'#f5faf8')+e(0,-25,39,10,'#acc5ce')+e(0,-26,34,8,'#e0eaea')+p('M-45 -23V-34Q-4 -61 45 -34V-23',navy,1.6)+rep(7,j=>p('M'+(-42+j*14)+' '+(-34-11*Math.sin(j*Math.PI/6))+'v10',navy,1))+p('M-40 -16v56m8 -51v55M-40 -16v-8h8v13',navy,1.7)+rep(8,j=>p('M-40 '+(-12+j*7)+'l8 4',navy,1.4)))+
r(-23,-8,47,42,navy,5)+r(-20,31-level*36,41,level*36,col,2)+rep(4,j=>p('M-20 '+(j*9+1)+'h5',white,1.5))+r(-12,0,26,24,navy,5)+t(1,18,left,17)+
(product&&!compact?r(-54,61,108,44,navy,9)+t(0,79,'Blend tank',15)+t(0,97,n+' / 10',14,mint):''))}
function hybrid(){
 const active=last==null?'#83a3b0':colors[last];
 let s=r(0,0,400,406,'#b3d8c7')+r(0,0,400,406,'url(#gasGrid)')+
 r(137,-2,126,411,'#294958',0)+r(141,-2,118,411,'#193649',0)+r(142,0,116,406,'url(#gasGrid)')+
 rep(6,j=>g(j%2?334:66,47+Math.floor(j/2)*134,r(-61,-42,122,125,'#739d95',12)+r(-59,-40,118,121,j===5?'#8fdac3':'#dbe3d9',10)))+
 r(148,9,104,27,'#0b2534',7)+t(200,27,'Blend header',14)+pipe('M200 43V320H292',-1);
 const branch=i=>'M'+(i%2?304:96)+' '+(52+Math.floor(i/2)*134)+'H200';
 s+=rep(5,i=>pipe(branch(i),-1));
 if(n)s+=p(branch(last)+(last===4?'':'V320')+'H292',active,5,'none','pipe');
 for(let i=0;i<5;i++){
 const x=i%2?245:155,y=52+Math.floor(i/2)*134;
 s+=g(x,y,p('M0 -4V-17',white,3)+r(-10,-21,20,6,i===last?active:'#b0c4cf')+p('M-11 -9L11 9V-9L-11 9Z','#102839',2,v[i]===caps[i]?'#788c98':colors[i]))+
 pump(i%2?278:122,y,i);
 }
 s+=rep(3,i=>g(200,52+134*i,e(0,0,8,8,navy)+e(0,0,5,5,n&&last<2*i+2?active:'#96b0bf')))+
 rep(2,i=>g(200,119+i*134,r(-10,-28,20,5,metal)+r(-10,24,20,5,metal)+p('M-10 -6L0 4L10 -6M-10 5L0 15L10 5',n&&last<2*i+2?active:'#8ba8b6',3)))+
 g(237,320,r(-25,-14,50,28,metal,4)+r(-22,-10,44,20,navy)+rep(4,j=>p('M'+(j*10-20)+' -7l10 14m-10 0l10 -14',j%2?mint:active,2)))+
 t(200,353,'Static mixer',14)+r(150,365,100,30,'#102634',8)+t(200,385,n===10?'Ready for lab':(10-n)+' to go',14,white);
 for(let i=0;i<6;i++)s+=g(i%2?334:66,47+Math.floor(i/2)*134,'<g transform="scale(.82)">'+tank(0,0,i,true)+'</g>');
 return s+r(272,355,124,45,'#06594f',8)+t(334,374,'Blend tank',16)+t(334,392,n+' / 10',14,white);
}
function quality(){
 const low=n&&b.octane<spec.minOctane,high=n&&b.rvp>spec.maxRVP,
 oc=!n?'#99b8c7':low?'#ffad62':mint,vc=!n?'#99b8c7':high?'#ffad62':mint;
 const engine=r(6,12,48,47,'#102333')+p('M6 57V12H54V57','#aec6d6',4)+r(10,41,40,12,metal)+r(24,53,12,12,metal)+r(26,4,8,16,white)+
 (n?p('M31 21L25 30L34 29L28 38',oc,3):'')+(low?p('M13 22l7 7m-7 0l7 -7M40 26l7 7m-7 0l7 -7',oc,2):'');
 const vapor=e(30,35,27,27,'#0b1d31')+rep(n?Math.min(24,Math.ceil(b.rvp*1.6)):0,j=>e(30+Math.cos(j*2.4)*Math.sqrt(j+1)*4.3,35+Math.sin(j*2.4)*Math.sqrt(j+1)*4.3,2.7,2.7,'#80d6ff'))+p('M3 35A27 27 0 0 1 57 35',vc,4);
 const meter=(icon,title,value,message,color)=>'<div class="dial"><svg aria-hidden="true" viewBox="0 0 60 70">'+icon+'</svg><div>'+title+'<b style="color:'+color+'">'+value+'</b><i>'+message+'</i></div></div>';
 return meter(engine,'Octane',n?b.octane.toFixed(1):'—',(n?(low?'Knock risk':'On spec')+' · ':'')+'Min '+spec.minOctane,oc)+meter(vapor,'RVP · psi',n?b.rvp.toFixed(1):'—',(n?(high?'High':'On spec')+' · ':'')+'Max '+spec.maxRVP,vc);
}


        container.innerHTML=`<div id="hg">
          <div class="hg-board"><svg viewBox="0 0 400 406" aria-hidden="true"></svg></div>
          <div class="hg-panel">
           <div class="hg-head"><select aria-label="Grade and season">${Object.entries(GAS_PRODUCTS).map(([k,a])=>'<option value="'+k+'">'+a.label+(state.gasGradesCompleted.includes(k)?' ✓':'')+'</option>').join('')}</select>
           <strong>${state.gasGradesCompleted.length>=2?'Shipping ready':state.gasGradesCompleted.length+' of 2 passed'}</strong>
           <button id="recipe-help-btn">Recipe</button></div>
           <div class="hg-message"></div><div class="hg-strip"></div>
           <div class="hg-quality"></div>
           <div class="hg-actions"><button id="hgUndo">Undo</button><button id="hgReset">Reset</button><button id="hgSubmit">Send to Lab</button></div>
          </div>
        </div>`;
        const find=q=>container.querySelector(q),stage=find('.hg-board'),order=find('select');
        order.value=state.gasProduct;
        const controls=stocks.map((a,i)=>{
          const el=document.createElement('button');
          el.className='hg-source';el.dataset.comp=keys[i];
          el.style.cssText='left:'+(i%2?58.25:1)+'%;top:'+(Math.floor(i/2)*134+3)/4.06+'%;--c:'+colors[i];
          el.innerHTML='<span>'+a.label+'<small>'+a.octane+' / '+a.rvp+' · '+a.costLabel+'</small></span>';
          el.onclick=()=>{if(frozen||locked||n>=10||v[i]>=caps[i])return;history6.push(i);draw()};
          stage.append(el);return el;
        });
        function draw(){
          spec=GAS_PRODUCTS[state.gasProduct];last=history6[history6.length-1];
          v=keys.map((k,i)=>history6.filter(a=>a===i).length);
          state.gasVolumes=Object.fromEntries(keys.map((k,i)=>[k,v[i]]));
          b=calculateBlend(state.gasVolumes);n=b.total;
          const cost=calculateBlendCost(state.gasVolumes);
          find('.hg-board svg').innerHTML=defs+hybrid();
          controls.forEach((el,i)=>{
            const a=stocks[i],left=caps[i]-v[i];
            el.disabled=!left||n===10;el.classList.toggle('empty',!left);
            el.setAttribute('aria-label',a.label+', '+left+' left, '+a.octane+' octane, '+a.rvp+' psi, cost '+a.costIndex);
          });
          find('.hg-message').innerHTML='<strong id="vol-total-display">'+n+'/10</strong> · '+(n?cost.label+' cost '+cost.dollars:'Tap a tank · Octane / psi · cost');
          find('.hg-strip').innerHTML=rep(10,i=>'<div style="background:'+(colors[history6[i]]||'#48647a')+'"></div>');
          find('.hg-quality').innerHTML=quality().replace('Min '+spec.minOctane,'Min <span id="spec-octane">'+spec.minOctane+'</span>').replace('Max '+spec.maxRVP,'Max <span id="spec-rvp">'+spec.maxRVP+'</span>');
          find('#hgUndo').disabled=find('#hgReset').disabled=!n;
          find('#hgSubmit').disabled=testBtn.disabled=n!==10;
          hintMix();scheduleFit();
        }
        order.onchange=()=>{if(frozen||locked){order.value=state.gasProduct;return}state.gasProduct=order.value;history6.length=0;draw()};
        find('#recipe-help-btn').onclick=()=>{if(!frozen&&!locked)showGasRecipePopup()};
        find('#hgUndo').onclick=()=>{if(!frozen&&!locked){history6.pop();draw()}};
        find('#hgReset').onclick=()=>{if(!frozen&&!locked){history6.length=0;draw()}};
        testBtn.innerText='Send to Lab';
        testBtn.onclick=()=>{
          if(frozen||locked||n!==10)return;
          locked=true;container.querySelectorAll('button,select').forEach(el=>el.disabled=true);
          find('#hgSubmit').textContent='Testing…';labCheck.classList.remove('hidden');
          const result=evaluateGasBlend(state.gasVolumes,state.gasProduct);
          runLabTest('',()=>result,result.grade);
        };
        find('#hgSubmit').onclick=()=>testBtn.click();
        state.gasolineIntroShown=true;
        draw();
        // ── JET FUEL COA INSPECTOR ───────────────────────────────────────────────
    } else if (state.product === 'jetfuel') {
        state.jetBatches = buildJetBatchQueue();
        state.jetBatchIndex = 0;
        state.jetTankLevel = 0;
        state.jetTimeLeft = easy()?120:90;
        state.jetLostBbl = 0;
        state.jetCoaCount = 0;

        container.innerHTML = `<div class="lab63" id="jet63">
 <div class="bar63"><b>Jet A · Fuel release</b><small><span id="jet-coa-count">0</span> checked</small><span><strong id="jet-timer">${state.jetTimeLeft}</strong>s</span></div>
 <svg viewBox="0 0 340 64" class="apron64" aria-label="Airport fuel order, four loads required" role="img">
 <defs><linearGradient id="sky64" x2="0" y2="1"><stop stop-color="#204265"/><stop offset=".8" stop-color="#ce836b"/><stop offset="1" stop-color="#ffbd67"/></linearGradient></defs>
 <rect width="340" height="64" fill="url(#sky64)"/><circle cx="285" cy="35" r="16" fill="#ffdd91"/>
 <path d="M0 49H147V40H182V47H304V21H300L296 10H324L320 21H316V43H340V64H0Z" fill="#10293d"/>
 <path d="M300 13h20l-2 5h-16Z" fill="#8ee3e2"/>
 <path d="M0 57H340" stroke="#ffce84" stroke-width="2" stroke-dasharray="3 11"/>
 <g transform="translate(147 1)"><path d="M44 39V50M121 40V50" stroke="#132c43" stroke-width="3"/>
 <path d="M4 32L24 32L13 6H24L48 31H121Q134 32 142 40Q144 45 125 45H47L5 36Z" fill="#edf9ff"/>
 <path d="M10 8H23L42 29H26ZM60 37L29 13H44L93 37Z" fill="#64dbc8"/><path d="M48 36H119" stroke="#193c58" stroke-width="3" stroke-dasharray="3 3"/><path d="M125 34h5l6 4h-11Z" fill="#143650"/><rect x="70" y="39" width="21" height="9" rx="4" fill="#4189a9"/></g>
 <rect width="143" height="51" rx="6" fill="#10293d"/><text x="10" y="18" fill="#9deddc" font-size="11" letter-spacing="1">CRP • RAMP 04</text>
 <text id="release64" x="10" y="40" fill="white" font-size="15">0 / 4 released</text></svg>
 <div id="rig63" data-route="idle">
 <svg viewBox="0 0 330 120" aria-hidden="true">
 <defs><linearGradient id="steel63"><stop stop-color="#77a3bf"/><stop offset=".42" stop-color="#edf8ff"/><stop offset="1" stop-color="#7596ae"/></linearGradient></defs>
 <g stroke="#7499ae" stroke-width="6" fill="none" stroke-linejoin="round"><path d="M166 64V83H45V62M166 83H285V62"/></g>
 <path class="toSlop" d="M166 64V83H45V62"/><path class="toCargo" d="M166 64V83H285V62"/>
 ${[45,285].map(x=>`<g transform="translate(${x},5)"><path d="M-36 60V13L-14 2H14L36 13V60Z" fill="url(#steel63)"/><rect x="-31" width="62" height="42" y="14" rx="2" fill="#102839"/><path d="M-38 13H38M-38 60H38" stroke="#c9efff" stroke-width="3"/></g>`).join('')}
 <path d="M150 3H182V18L193 34V67H139V34L150 18Z" fill="#87cfec" stroke="#efeefe" stroke-width="2"/>
 <rect x="146" width="40" height="8" y="1" rx="3" fill="#b1c3d1"/>
 <g fill="#173750" stroke="#93b2ca" stroke-width="2"><path d="M94 75L118 91V75L94 91Z"/><path d="M212 75L236 91V75L212 91Z"/></g>
 <g font-size="14" text-anchor="middle" fill="#ecf8ff" font-weight="bold"><text x="45" y="112">Slop</text><text x="165" y="112">Lab sample</text><text x="285" y="112">Cargo</text></g></svg>
 <div class="v63 left63"><div class="slop63"></div><b class="count63">0</b></div>
 <div class="v63 middle63" id="jet-test-tank"><div id="jet-test-fill" class="jet-test-fill"></div></div>
 <div class="v63 right63"><div id="jet-tank-fill"></div><b id="jet-tank-pct">0%</b></div>
 </div>
 <div class="tip63">Ramp crew standing by. All five checks must pass.</div>
 <div id="jet-batch-card"></div>
 <div id="jet-feedback" class="hidden"></div>
 <div id="jet-lost-hud" class="hidden"><strong id="jet-lost-bbl">0</strong> bbl lost</div>
 <div class="choices63"><button id="jet-reject" disabled>Reject to slop</button><button id="jet-accept" disabled>Release batch</button></div>
</div>
`;

        if (!state.jetIntroShown) {
            /* Covered by the practice certificate. */
            state.jetIntroShown = true;
        }

        if (testBtn) {
            testBtn.innerText = '🧪 Certify Jet Tank';
            testBtn.disabled = true;
            testBtn.onclick = null;
        }

        startJetCOAGame(container, labCheck);

        // ── ULSD TREATMENT ────────────────────────────────────────────────────────
    } else if (state.product === 'diesel') {
        state.ulsdTreatments = pickULSDTreatments();
        state.ulsdDoses = {};
        state.ulsdTimeLeft = easy()?90:60;
        state.ulsdTreatments.forEach(t => { state.ulsdDoses[t.id] = 0; });
        container.innerHTML = `<div id="dose63" class="lab63">
 <div class="bar63"><b>Diesel dosing · ULSD</b><span><strong id="ulsd-timer">${state.ulsdTimeLeft}</strong>s</span></div>
 <div class="scale63">
 <svg viewBox="0 0 340 115" id="ulsd-visual-tank" role="img" aria-label="Magnified additive measure feeding a thousand-liter batch of ultra-low sulfur diesel">
 <defs>
 <linearGradient id="gold64" x2="0" y2="1"><stop stop-color="#ffd87a"/><stop offset="1" stop-color="#c26e1c"/></linearGradient>
 <linearGradient id="chrome64"><stop stop-color="#7192a7"/><stop offset=".4" stop-color="#e3f3ff"/><stop offset="1" stop-color="#69889a"/></linearGradient>
 </defs>
 <path d="M47 92H153V7H248V19" stroke="#89a8bc" stroke-width="6" fill="none"/>
 <path id="feed64" d="M47 92H153V7H248V19" stroke="#8bf8e1" stroke-width="3" fill="none" stroke-dasharray="6 4" opacity="0"/>
 <rect x="10" y="9" width="51" height="87" rx="7" fill="#0d2538" stroke="#b9daeb" stroke-width="2"/>
 <rect id="measure64" x="13" width="45" fill="#64e4cf"/>
 ${Array.from({length:11},(_,i)=>`<path stroke="white" d="M14 ${92-i*8}h${i%5?6:14}"/>`).join('')}
 <path d="M6 8h60M5 98h60" stroke="#bbe0ed" stroke-width="4"/>
 <g text-anchor="middle" fill="white" font-size="12"><text id="max64" x="36" y="113"/><text x="105" y="33" fill="#b7d6e6">DOSE</text><text id="ml64" x="105" y="43" font-size="18" fill="#83f7dc"/>
 <g id="spoons64"/>
 <text x="105" y="84" id="spoon64" fill="#ffe0a5"/>
 <rect x="182" y="18" width="138" height="82" rx="12" fill="#fff3d3" stroke="#607888" stroke-width="3"/>
 <rect x="185" y="28" width="132" height="70" rx="8" fill="url(#gold64)"/>
 <path d="M184 40H318M184 74H318M184 93H318M201 18V99M225 18V99M273 18V99M299 18V99" stroke="#485865" stroke-width="3"/>
 <path d="M180 104H322M188 109H211M292 109H315" stroke="#7c99ae" stroke-width="6"/>
 <rect x="236" y="13" width="24" height="8" rx="2" fill="#263546"/>
 <rect x="207" y="46" width="88" height="39" rx="4" fill="#122d42"/>
 <text x="251" y="63" font-size="17">1,000 L</text><text x="251" y="78" fill="#ffdc97">DIESEL</text>
 <path id="drop64" fill="#008a75" opacity="0" d="M248 20q-10 14 0 14q10 0 0-14"/>
 </g></svg>
 <div id="live63" aria-live="polite"></div>
 </div>
 <div class="tip63">Hold to pour. Tap to finish in the green band.</div>
 <div id="ulsd-totes-row">
 ${state.ulsdTreatments.map(t=>`<div class="ulsd-tote-unit pour63" id="tote-${t.id}" style="--dye:${t.color}" title="${t.hint}">
 <div><b><span class="icon66" aria-hidden="true">${t.emoji}</span>${t.name}</b><span id="dose-${t.id}"></span>
 <div class="line63"><i id="gauge-${t.id}"></i></div><small class="use64">${t.hint}</small></div>
 <em>Dose</em></div>`).join('')}
 </div>
 <div id="ulsd-feedback" class="hidden"></div>
</div>
`;

        window.controller43?.abort();
        window.controller43=new AbortController();
        container.doseSignal=window.controller43.signal;
        setupULSDTreatmentHandlers(container, labCheck);
        startULSDTimer(container, labCheck);

        if (testBtn) {
            testBtn.innerText = '🧪 Lab Check';
            testBtn.onclick = () => {
                if (state.ulsdTimerInterval) { clearInterval(state.ulsdTimerInterval); state.ulsdTimerInterval = null; }
                const eval_ = evaluateULSD(state.ulsdDoses, state.ulsdTreatments);
                runLabTest('', () => ({
                    pass: eval_.overallGrade !== 'fail', grade: eval_.overallGrade, results: eval_.results,
                    msg: eval_.overallGrade === 'pass'
                        ? 'All treatments within tolerance! ULSD is lab-certified and ready to ship. ✅'
                        : eval_.overallGrade === 'warning'
                            ? 'Extra additive cost money. '+eval_.results.filter(r=>r.grade==='warning').map(r=>state.ulsdTreatments.find(t=>t.id===r.id).name+' '+r.msg.split(' —')[0]).join('. ')+''
                            : 'Too much additive. '+eval_.results.filter(r=>r.grade==='fail').map(r=>state.ulsdTreatments.find(t=>t.id===r.id).name+' exceeded twice the target.').join(' ')+' Try shorter holds and finish with taps.'
                }), eval_.overallGrade);
            };
        }
    }
}

// ── JET COA GAME HELPERS ────────────────────────────────────────────────────

const notes64={
 flash:'Flash point • Below the limit, vapors can ignite at a lower temperature than allowed.',
 freeze:'Freeze point • At altitude, wax crystals can build up and block fuel filters.',
 sulfur:'Sulfur • More sulfur in the fuel means more sulfur oxides in the exhaust.',
 density:'Density • Pilots plan fuel by weight. A liter of denser fuel weighs more.',
 smoke:'Smoke point • A taller smokeless test flame means less tendency to form soot.'
};
function radio64(text){
 const radio=getEl('jet63')?.querySelector('.tip63');
 if(radio){radio.setAttribute('role','status');radio.textContent=text;}
}
const bench65={
 flash:['Flash point','Watch for a flash above the fuel.',
 `<rect x="77" y="32" width="120" height="55" rx="8" fill="url(#metal65)"/><rect x="89" y="40" width="96" height="38" rx="4" fill="#1b4159"/><path d="M89 61h96v17H89z" fill="#ffca65"/><path d="M73 32H201" stroke="#c9dfe7" stroke-width="7"/><path d="M111 9v58" stroke="#effcff" stroke-width="7"/><path d="M111 65V28" stroke="#ee6244" stroke-width="3"/><path d="M220 13H155V36" stroke="#aec4cc" fill="none" stroke-width="7"/><g class="spark65"><path d="M109 60Q116 43 131 54L151 37L163 51L174 47L182 60Z" fill="#ffa543"/><path d="M128 60l25-14 15 14Z" fill="#fff8af"/></g>`],
 freeze:['Freeze point','Warm the sample until the last crystal melts.',
 `<path d="M73 23V87H207V23" stroke="#b2ddf6" stroke-width="4" fill="#30658a"/><path d="M100 8V62Q100 82 140 82T180 62V8" fill="#14374c" stroke="#e3f8ff" stroke-width="3"/><path d="M104 39V62Q104 78 140 78T176 62V39" fill="#63b7ce"/><path d="M146 8V67" stroke="#fff" stroke-width="5"/><g stroke="white" stroke-width="2">${[[115,47],[135,65],[161,49],[119,62],[161,65]].map(([x,y],i)=>`<path class="melt65" style="animation-delay:${i*.12}s" d="M${x} ${y}m-6 0h12m-9-5 6 10m-6 0 6-10"/>`).join('')}</g>`],
 sulfur:['Sulfur','X-rays excite sulfur atoms. A detector reads their signal.',
 `<path d="M86 8l32 34M194 8l-32 34" stroke="url(#metal65)" stroke-width="26"/><rect x="87" y="62" width="106" height="24" rx="5" fill="#dfeef6"/><rect x="94" y="63" width="92" height="16" fill="#ffc862"/><path d="M115 39L140 67" stroke="#82f5de" stroke-width="5" stroke-dasharray="7 4" class="beam65"/><path d="M140 67L165 39" stroke="#ffc760" stroke-width="5" stroke-dasharray="3 5" class="beam65"/><circle cx="140" cy="67" r="6" fill="#fff9c6"/>`],
 density:['Density','A fuel-filled tube vibrates. Its timing reveals density.',
 `<g class="tube65"><path d="M101 18V46a39 32 0 0 0 78 0V18" fill="none" stroke="#dfeffc" stroke-width="16"/><path d="M101 18V46a39 32 0 0 0 78 0V18" fill="none" stroke="#ffbd52" stroke-width="9"/></g><rect x="82" y="7" width="116" height="16" rx="5" fill="url(#metal65)"/><path d="M79 39q-7 11 0 23M70 35q-9 16 0 31M201 39q7 11 0 23M210 35q9 16 0 31" fill="none" stroke="#7cf0d2" stroke-width="3"/>`],
 smoke:['Smoke point','Measure the tallest flame that burns without smoke.',
 `<rect x="91" y="7" width="98" height="78" rx="8" stroke="#729cb2" stroke-width="3" fill="#0a2234"/><path d="M108 12v57m0-6h13m-13-10h8m-8-10h13m-13-10h8m-8-10h13m-13-10h8" stroke="#cef3ff" stroke-width="2"/><rect x="127" y="70" width="43" height="17" rx="4" fill="url(#metal65)"/><path d="M148 70V58" stroke="#efd4ae" stroke-width="7"/><g class="flame65"><path d="M148 64Q121 60 149 13Q174 56 148 64" fill="#ffa337"/><path d="M148 64Q134 59 149 35Q162 57 148 64" fill="#fff7b1"/></g>`]
};
function demo65(key){
 const [title,caption,svg]=bench65[key];
 return `<div class="bench65"><b>${title}</b><svg viewBox="0 0 280 94" aria-hidden="true"><defs><linearGradient id="metal65"><stop stop-color="#7395aa"/><stop offset=".48" stop-color="#e7f5fc"/><stop offset="1" stop-color="#89adbf"/></linearGradient></defs>${svg}</svg><span>${caption}</span></div>`;
}
function nextTest65(container){
 if(!container.deck65?.length){
   const deck=Object.keys(bench65);
   for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
   if(deck[deck.length-1]===container.prev65)deck.reverse();
   container.deck65=deck;
 }
 return demo65(container.prev65=container.deck65.pop());
}

function renderJetCOA() {
    const card = getEl('jet-batch-card');
    if (!card) return;
    const batches = state.jetBatches;
    if (state.jetBatchIndex >= batches.length) {
        card.innerHTML = '<p style="text-align:center;padding:16px;color:#888">⏳ Awaiting next batch…</p>';
        return;
    }
    const batch = batches[state.jetBatchIndex];
    const batchNum = state.jetBatchIndex + 1;

    function specRow(key, value, delay) {
        const lim = JET_LIMITS[key];
        const inSpec = value >= lim.min && value <= lim.max;
        const display = key==='density'?Number(value).toFixed(3):value;
        // Removed the instant red background so the user has to evaluate the numbers!
        return `<div class="jet-spec-row" role="button" tabindex="0" data-spec="${key}" style="animation:specReveal 0.3s ease ${delay}s both">
            <span class="jet-spec-name">${lim.label} <small>${lim.unit}</small></span>
            <span class="jet-spec-range">${lim.range.replace(lim.unit,'').trim()}</span>
            <strong style="color:#333">${display} <span class="jet-hint-fade" style="color:${inSpec ? '#2e7d32' : '#c53030'}">${inSpec ? '✓' : '✕'}</span></strong>
        </div>`;
    }

    card.innerHTML = `
        <div class="jet-batch-header">Certificate of analysis · JA-${String(state.jetCoaCount+1).padStart(3,"0")}</div><div class="cols63"><span>Test</span><span>Limit</span><span>Result</span></div>
        ${specRow('flash', batch.flash, 0.0)}
        ${specRow('freeze', batch.freeze, 0.1)}
        ${specRow('sulfur', batch.sulfur, 0.2)}
        ${specRow('density', batch.density, 0.3)}
        ${specRow('smoke', batch.smoke, 0.4)}
    `;

    const tips=['Ramp crew standing by. Release only if all five checks pass.',...Object.values(notes64)];
    radio64(tips[state.jetCoaCount%tips.length]);
    for(const row of card.querySelectorAll('[data-spec]')){
      row.onclick=()=>{if(getEl('jet-accept')?.disabled)return;card.querySelector('.selected64')?.classList.remove('selected64');row.classList.add('selected64');radio64(notes64[row.dataset.spec]);};
      row.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();row.click()}};
    }

}

const jetDemoMs66 = 3000;
function fillTestTank(callback) {
    const fill = getEl('jet-test-fill');
    const arrow = getEl('jet-flow-arrow');
    if (fill) {
        fill.className = 'jet-test-fill';
        fill.style.height = '0%';
        void fill.offsetWidth; // force reflow
        fill.classList.add('jet-test-filling');
    }
    getEl('rig63').dataset.route='idle';
    if (arrow) { arrow.textContent = '→'; arrow.className = 'jet-flow-arrow'; }
    setTimeout(callback, jetDemoMs66);
}

function drainTestTank(mode) {
    const rig=getEl('rig63');
    rig.dataset.route=mode==='approve'?'cargo':'slop';
    if(mode!=='approve'){const c=rig.querySelector('.count63');c.textContent=Number(c.textContent)+1;rig.querySelector('.slop63').style.height='15%';}
    for(const hint of document.querySelectorAll('#jet-batch-card .jet-hint-fade'))hint.style.animation='none',hint.style.opacity='1';

    // mode: 'approve', 'reject-good', 'reject-bad'
    const fill = getEl('jet-test-fill');
    const arrow = getEl('jet-flow-arrow');
    if (!fill) return;

    fill.classList.remove('jet-test-filling');

    if (mode === 'approve') {
        fill.classList.add('jet-test-draining-good');
        if (arrow) { arrow.textContent = '→ ✅'; arrow.classList.add('jet-flow-good'); }
    } else if (mode === 'reject-bad') {
        fill.classList.add('jet-test-draining-bad');
        if (arrow) { arrow.textContent = '↓ 🚫'; arrow.classList.add('jet-flow-bad'); }
    } else {
        fill.classList.add('jet-test-draining-warn');
        if (arrow) { arrow.textContent = '↓ ⚠️'; arrow.classList.add('jet-flow-warn'); }
    }
}

function startJetCOAGame(container, labCheck) {
    const timerEl = getEl('jet-timer');
    const acceptBtn = getEl('jet-accept');
    const rejectBtn = getEl('jet-reject');
    const testBtn = getEl('test-btn');
    if (!acceptBtn || !rejectBtn) return;

    function updateJetHUD() {
        const fillEl = getEl('jet-tank-fill');
        const pctEl = getEl('jet-tank-pct');
        const coaEl = getEl('jet-coa-count');
        const lostEl = getEl('jet-lost-bbl');
        const lostHud = getEl('jet-lost-hud');
        if (fillEl) fillEl.style.height = state.jetTankLevel + '%';
        if (pctEl) pctEl.textContent = state.jetTankLevel + '%';
        if (coaEl) coaEl.textContent = state.jetCoaCount;
        if (lostEl) lostEl.textContent = state.jetLostBbl.toLocaleString();
        if (lostHud && state.jetLostBbl > 0) lostHud.classList.remove('hidden');
        if (timerEl) timerEl.textContent = state.jetTimeLeft;
    }

    function presentBatch() {
        if(!acceptBtn.isConnected || state.jetTimeLeft<=0)return;
        if (state.jetBatchIndex >= state.jetBatches.length) {
            // Ran out of batches — rebuild queue and continue
            state.jetBatches = buildJetBatchQueue();
            state.jetBatchIndex = 0;
        }
        acceptBtn.disabled = true;
        rejectBtn.disabled = true;

        getEl('jet-batch-card').innerHTML=nextTest65(container);
        fillTestTank(() => {
            if(!acceptBtn.isConnected || state.jetTimeLeft<=0)return;
            getEl('jet-feedback').classList.add('hidden');
            renderJetCOA();
            acceptBtn.disabled = false;
            rejectBtn.disabled = false;
        });
    }

    function handleJetDecision(accepted) {
        if(frozen||state.jetTimeLeft<=0||state.jetTankLevel>=100||acceptBtn.disabled||rejectBtn.disabled)return;
        if (state.jetBatchIndex >= state.jetBatches.length) return;
        const batch = state.jetBatches[state.jetBatchIndex];
        const fb = getEl('jet-feedback');
        acceptBtn.disabled = true;
        rejectBtn.disabled = true;

        if (accepted && !batch.good) {
            // INSTANT FAIL — contamination
            if (state.jetTimerInterval) { clearInterval(state.jetTimerInterval); state.jetTimerInterval = null; }
            drainTestTank('approve');
            const cargoFill = getEl('jet-tank-fill');
            if (cargoFill) cargoFill.style.background = 'linear-gradient(to top, #fca5a5, #ef4444)';
            if (fb) {
                fb.classList.remove('hidden');
                fb.className = 'jet-feedback fail-flash';
                fb.innerHTML = `❌ CONTAMINATION — You approved an off-spec batch!<br>
                    <small>${batch.failMsg}</small><br>
                    <small style="color:#c53030;font-weight:bold">Check each limit before accepting a batch. One off-spec batch puts the cargo at risk.</small>`;
            }
            retryLab('This batch failed a limit. '+batch.failMsg+' Reject it next time.');
            return;
        }

        let fbMsg = '', fbClass = 'jet-feedback';

        if (accepted && batch.good) {
            state.jetTankLevel = Math.min(100, state.jetTankLevel + 25);
            state.jetTimeLeft = Math.min(120, state.jetTimeLeft + 3);
            state.jetCoaCount++;
            drainTestTank('approve');
            fbMsg = `✅ COA #${state.jetCoaCount} approved — batch transferred to cargo tank. +25% capacity, +3s`;
            fbClass = 'jet-feedback pass-flash';

        } else if (!accepted && !batch.good) {
            state.jetTimeLeft = Math.max(0, state.jetTimeLeft - 2);
            state.jetCoaCount++;
            drainTestTank('reject-bad');
            const failLim = JET_LIMITS[batch.failSpec];
            fbMsg = `🛡️ Smart catch! ${failLim ? failLim.emoji + ' ' + failLim.label + ' out of spec.' : 'Off-spec detected.'} Batch diverted to slop tank. -2s<br><small style="color:#15803d;font-weight:bold">${batch.failMsg}</small>`;
            fbClass = 'jet-feedback warn-flash';


        } else if (!accepted && batch.good) {tries++;
            state.jetTimeLeft = Math.max(0, state.jetTimeLeft - 5);
            state.jetLostBbl += 1000;
            drainTestTank('reject-good');
            fbMsg = `❗ That batch was on-spec! All 5 specs passed — 1,000 bbl of good jet fuel wasted. -5s penalty`;
        }

        if (fb) {
            fb.className = fbClass;
            fb.innerHTML = fbMsg;
            fb.classList.remove('hidden');
            
        }

        updateJetHUD();
        getEl('release64').textContent=state.jetTankLevel/25+' / 4 released';
        radio64(accepted ? 'Transfer complete • Cargo '+state.jetTankLevel+'% full. +3 s' : batch.good ? 'All five passed. 1,000 barrels diverted unnecessarily. −5 s' : JET_LIMITS[batch.failSpec].label+' outside limits. Sent to slop. −2 s');
        state.jetBatchIndex++;

        // Check win
        if (state.jetTankLevel >= 100) {
            acceptBtn.onpointerdown=rejectBtn.onpointerdown=null;
            acceptBtn.parentElement.hidden=true;
            radio64('Ramp 04 • Four loads ready. Sign the release.');
            fb.classList.add('hidden');
            if (state.jetTimerInterval) { clearInterval(state.jetTimerInterval); state.jetTimerInterval = null; }
            const card = getEl('jet-batch-card');
            if (card) card.innerHTML = `<div style="text-align:center;padding:16px;color:#2e7d32;font-weight:bold">
                ✈️ Cargo tank full! Jet A certified for delivery.<br>
                <small>COAs reviewed: ${state.jetCoaCount} | ${state.jetLostBbl > 0 ? 'Product lost: ' + state.jetLostBbl.toLocaleString() + ' bbl' : 'Zero product loss — perfect run!'}</small>
            </div>`;
            if (labCheck) labCheck.classList.remove('hidden');
            if (testBtn) {
                testBtn.innerText = '🧪 Certify Jet Tank';
                testBtn.disabled = false;
                testBtn.onclick = () => {
                    if(testBtn.disabled)return;card.innerHTML=nextTest65(container);
                    runLabTest('Cargo tank certified. Jet A COA package complete. ✅', null, 'pass');
                };
            }
            return;
        }

        // Next batch after drain animation
        setTimeout(() => presentBatch(), 1400);
    }

    for(const [btn,ok] of [[acceptBtn,true],[rejectBtn,false]])btn.onclick=e=>{if(!e.detail)handleJetDecision(ok)};
    acceptBtn.onpointerdown = (e) => { e.preventDefault(); handleJetDecision(true); };
    rejectBtn.onpointerdown = (e) => { e.preventDefault(); handleJetDecision(false); };

    // Start timer
    state.jetTimerInterval = setInterval(() => {
        if(!document.querySelector('.jet-intro-overlay, #jet-batch-card .bench65'))state.jetTimeLeft--;
        if (timerEl) timerEl.textContent = state.jetTimeLeft;
        if (state.jetTimeLeft <= 0) {
            clearInterval(state.jetTimerInterval); state.jetTimerInterval = null;
            acceptBtn.disabled = true; rejectBtn.disabled = true;
            const card = getEl('jet-batch-card');
            if (card) card.innerHTML = `<div style="text-align:center;padding:16px;color:#c53030;font-weight:bold">
                ⏱ You missed the delivery window!<br>
                <small>Cargo tank only reached ${state.jetTankLevel}%. Each certificate describes one batch. Check all five readings before you approve it.</small>
            </div>`;
            retryLab('Time ran out. Check each row and approve four good batches.');
        }
    }, 1000);

    // Present first batch
    updateJetHUD();presentBatch();
}

// ── ULSD GAME HELPERS ─────────────────────────────────────────────────────────

function setupULSDTreatmentHandlers(container, labCheck) {
    let finished=false,activeStop=null;
    const testBtn=getEl('test-btn');
    function finishBatch(){finished=true;activeStop?.();clearTimerCollection(window.ulsdToteIntervals)}
    testBtn.addEventListener('click',finishBatch,{once:true,capture:true,signal:container.doseSignal});
    function refresh(){
      if(finished)return;
      const ready=state.ulsdTreatments.every(t=>state.ulsdDoses[t.id]>=t.target);
      if(ready && state.ulsdTimerInterval){
        clearInterval(state.ulsdTimerInterval);state.ulsdTimerInterval=null;
        $('ulsd-timer').parentElement.textContent='Check fuel';
      }
      labCheck.classList.toggle('hidden',!ready);
      testBtn.disabled=!ready||!!activeStop;
      testBtn.textContent=activeStop?'Release to stop':'Lab Check →';
    }
    function showScale63(t,n){
      const capacity={lub:1000,cfpp:500,stat:5,corr:25,stab:125}[t.id];
      const h=n*80/capacity;
      const bar=getEl('measure64');
      bar.setAttribute('height',h);bar.setAttribute('y',92-h);
      getEl('max64').textContent='Meter';
      getEl('ml64').textContent='';
      const count=Math.max(1,Math.ceil(n/5));
      getEl('spoons64').innerHTML=Array.from({length:count>5?1:count},(_,i)=>{
        const x=count>5?105:105+(i-(count-1)/2)*15;
        const fraction=Math.min(1,Math.max(0,n/5-i));
        return `<g transform="translate(${x} 54)"><path stroke="#cbe2f2" stroke-width="3" stroke-linecap="round" d="M0 4v11"/><ellipse rx="6" ry="8" fill="url(#chrome64)"/><ellipse rx="4.5" ry="6.3" fill="#203745"/><ellipse cy="${6*(1-fraction)}" rx="${4.4*Math.sqrt(fraction)}" ry="${6*fraction}" fill="#6cf3d4"/></g>`;
      }).join('');
      getEl('spoon64').textContent=n?(n/5)+' tsp':'';
      getEl('live63').textContent=n?t.name+' · '+n+' ppm':'A teaspoon treats this whole tank at 5 ppm.';
      if(n){
        getEl('feed64').animate([{opacity:1,strokeDashoffset:36},{opacity:0,strokeDashoffset:0}],{duration:450});
        getEl('drop64').animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(19px)',opacity:0}],{duration:350});
      }
    }
    showScale63(state.ulsdTreatments[0],0);
    state.ulsdTreatments.forEach(t => {
        const toteEl = getEl(`tote-${t.id}`);
        const gaugeEl = getEl(`gauge-${t.id}`);
        const doseEl = getEl(`dose-${t.id}`);
        if (!toteEl) return;

        let holdInterval = null, finger=null;
        const cap=t.target*2+t.step;

        function addDose() {
            const prevDose=state.ulsdDoses[t.id];
            if(frozen||finished||prevDose>=cap||state.ulsdTimeLeft<=0||!toteEl.isConnected||!getEl('test-progress-container').classList.contains('hidden')){stopDose();return}
            state.ulsdDoses[t.id]=Math.min(cap,prevDose+t.step);
            const dose = state.ulsdDoses[t.id];

            showScale63(t,dose);
        const ratio43=dose/t.target;
            const msg=ratio43>2?'✕ ':ratio43>1.2?'⚠ ':ratio43>=1?'✓ ':'';
            if(doseEl)doseEl.textContent='';
            toteEl.classList.toggle('dosed42',ratio43>=1&&ratio43<=1.2);
            toteEl.classList.toggle('over43',ratio43>1.2);
            toteEl.classList.toggle('fail43',ratio43>2);
            toteEl.setAttribute('aria-label',t.name+' '+dose+' '+t.unit+', target '+t.target);
            // Fill bar: target = 50% of bar; 2x target = 100%
            const pct = Math.min(100, (dose / (t.target * 2)) * 100);
            if (gaugeEl) {
                gaugeEl.style.width = pct + '%';
                const ratio = dose / t.target;
                gaugeEl.style.background = ratio < 1 ? '#f87171' : ratio <= 1.2 ? t.color : ratio <= 2 ? '#fbbf24' : '#c53030';
            }
            toteEl.querySelector('em').textContent=ratio43>2?'Failed':ratio43>1.2?'Extra cost':ratio43>=1?'✓ Ready':'Dose';if(dose>=cap)stopDose();
        }
        function stopDose(e){
            if(activeStop!==stopDose || (e?.pointerId!=null&&e.pointerId!==finger))return;
            activeStop=null;
            if(holdInterval!=null)clearInterval(holdInterval);
            holdInterval=null;
            window.ulsdToteIntervals=[];
            const id=finger;finger=null;
            try{if(toteEl.hasPointerCapture(id))toteEl.releasePointerCapture(id)}catch{}
            refresh();
        }
        toteEl.addEventListener('pointerdown', e=>{
            e.preventDefault();
            if(finished||frozen||activeStop||state.ulsdDoses[t.id]>=cap||state.ulsdTimeLeft<=0)return;
            activeStop=stopDose;finger=e.pointerId;
            try{toteEl.setPointerCapture(finger)}catch{}
            testBtn.disabled=true;
            addDose();
            if(activeStop!==stopDose)return;
            holdInterval=setInterval(addDose,t.id==='stat'?440:easy()?205:145);
            window.ulsdToteIntervals=[holdInterval];
        });
        for(const name of ['lostpointercapture','pointerup','pointercancel','pointerleave','contextmenu'])toteEl.addEventListener(name,stopDose);
    });
    window.stopPour43=()=>activeStop?.();
    for(const name of ['pointerup','pointercancel','blur'])window.addEventListener(name,e=>activeStop?.(e),{capture:true,signal:container.doseSignal});
}

function startULSDTimer(container, labCheck) {
    const timerEl = getEl('ulsd-timer');if(timerEl)timerEl.textContent=state.ulsdTimeLeft;
    const testBtn = getEl('test-btn');
    state.ulsdTimerInterval = setInterval(() => {
        if(state.ulsdTreatments.every(t=>state.ulsdDoses[t.id]>=t.target))return;
        state.ulsdTimeLeft--;
        if (timerEl) timerEl.textContent = state.ulsdTimeLeft;
        if (state.ulsdTimeLeft <= 0) {
            clearInterval(state.ulsdTimerInterval); state.ulsdTimerInterval = null;
            const fb = getEl('ulsd-feedback');
            if (fb) {
                fb.className = 'ulsd-feedback fail-flash';
                fb.textContent = '⏱ Time expired! Treatment incomplete — batch must be redone.';
                fb.classList.remove('hidden');
            }
            retryLab('Time ran out. Hold to add a larger dose, then tap to reach the target.');
        }
    }, 1000);
}

// =============================================================================
// CHANGE 4: REPLACE runLabTest() FUNCTION
// Location: Find `function runLabTest(defaultMsg, validateFn) {` and replace
//           the entire function with the one below.
// The change adds support for a 'warning' (yellow) grade with proceed/retry
// options, and product-unique lab messages.
// =============================================================================

function runLabTest(defaultMsg, validateFn, gradeHint) {
    const testBtn = getEl('test-btn');
    const progressContainer = getEl('test-progress-container');
    const bar = getEl('test-progress');

    if (testBtn) testBtn.disabled = true;
    if (progressContainer) progressContainer.classList.remove('hidden');
    let width = 0;
    if (bar) {
        bar.style.width = '0%';
        bar.style.backgroundColor = '#48bb78';
    }

    const loadInterval = setInterval(() => {
        width += 20;
        if (bar) bar.style.width = width + '%';

        if (width >= 100) {
            clearInterval(loadInterval);

            let grade = 'pass';
            let finalMsg = defaultMsg;
            let resultDetails = null;

            if (validateFn) {
                const resultObj = validateFn();
                grade = resultObj.grade || (resultObj.pass === false ? 'fail' : 'pass');
                finalMsg = resultObj.msg || defaultMsg;
                resultDetails = resultObj;
            }
            if (gradeHint) grade = gradeHint; // override from caller

            const resultEl = getEl('test-result');

            // Lab message unique to product
            const labIntro = {
                gasoline: '⛽ Gasoline Lab: ',
                jetfuel: '✈️ Jet Lab: ',
                diesel: '🛢️ ULSD Lab: '
            }[state.product] || '🧪 Lab: ';

            if (resultEl) {
                resultEl.classList.remove('hidden');
                resultEl.style.transition = 'color 0.3s';

                if (grade === 'pass') {
                    // --- V-804: Track gasoline grade completion ---
                    if (state.product === 'gasoline' && state.gasProduct) {
                        if (!state.gasGradesCompleted.includes(state.gasProduct)) {
                            state.gasGradesCompleted.push(state.gasProduct);collect('grades',state.gasProduct);
                        }
                        if(!easy()){book.grades50??=[];if(!book.grades50.includes(state.gasProduct))book.grades50.push(state.gasProduct);saveBook()}if(state.gasGradesCompleted.length>=2) markUnitComplete('gasoline'); saveProgress();
                        const gradeBtn = document.querySelector(`.grade-btn[data-grade="${state.gasProduct}"]`);
                        if (gradeBtn) { gradeBtn.classList.add('grade-done'); gradeBtn.innerHTML = '✅ ' + GAS_PRODUCTS[state.gasProduct].label; }
                    }
                    // --- V-804: Track ULSD completion ---
                    if (state.product === 'diesel') {
                        markUnitComplete('ulsd');
                    }
                    if (state.product === 'jetfuel') {
                        markUnitComplete('jetfuel');
                    }


                    resultEl.style.color = '#2e7d32';
                    resultEl.style.background = '#f0fdf4';
                    resultEl.style.border = '2px solid #48bb78';

                    if (state.product === 'gasoline') {
                        const done = state.gasGradesCompleted.length;
                        const canProceed = done >= 2;
                        misses=0;const gradeName=GAS_PRODUCTS[state.gasProduct].label;
                        resultEl.innerHTML=`<span class="cert61">✓ Grade certified</span><strong class="grade61">${gradeName}</strong>
                         <span class="stats61"><span>Octane<b>${resultDetails.blend.octane.toFixed(1)}</b></span><span>RVP<b>${resultDetails.blend.rvp.toFixed(1)} psi</b></span><span>Cost<b>${resultDetails.cost.dollars}</b></span></span>
                         <span class="goal61">${canProceed?'Ready for shipping':'Pass one more grade to unlock shipping.'}</span>
                         ${canProceed?'<button class="btn interactive-element" id="lab-proceed-btn">Ship to Logistics</button>':''}
                         <button class="btn interactive-element" id="lab-retry-btn">Blend another grade</button>`;
                        scheduleFit();
                        setTimeout(() => {
                            const retryBtn = getEl('lab-retry-btn');
                            const proceedBtn = getEl('lab-proceed-btn');
                            if (retryBtn) retryBtn.onclick = () => {if(state.product==='gasoline'&&state.gasGradesCompleted.includes(state.gasProduct))state.gasProduct=Object.keys(GAS_PRODUCTS).find(k=>!state.gasGradesCompleted.includes(k))||state.gasProduct;setupMinigame()};
                            if (proceedBtn) proceedBtn.onclick = () => {
                                showFunFact('blending', () => { updateProductIcon(); showPhase('5'); });
                            };
                        }, 100);
                        if (bar) bar.style.backgroundColor = '#48bb78';
                        return; // Don't auto-advance for gasoline
                    }

                    resultEl.innerText = `✅ PASS! ${labIntro}${finalMsg}`;
                    if (bar) bar.style.backgroundColor = '#48bb78';

                } else if (grade === 'warning') {tries++;
                    resultEl.style.color = '#92400e';
                    resultEl.style.background = '#fffbeb';
                    resultEl.style.border = '2px solid #f59e0b';
                    resultEl.innerHTML = `⚠️ PASS WITH GIVEAWAY<br><small>${labIntro}${finalMsg}</small>
                        <div style="margin-top:8px;display:flex;gap:8px;justify-content:center">
                            <button class="btn interactive-element" id="lab-proceed-btn"
                                style="background:#f59e0b;color:#fff;padding:6px 14px;font-size:0.85rem">
                                Proceed Anyway
                            </button>
                            <button class="btn interactive-element" id="lab-retry-btn"
                                style="background:#fff;color:#92400e;border:1px solid #f59e0b;padding:6px 14px;font-size:0.85rem">
                                Try for Perfect
                            </button>
                        </div>`;
                    if (bar) bar.style.backgroundColor = '#f59e0b';

                    // Bind proceed/retry
                    setTimeout(() => {
                        const proceedBtn = getEl('lab-proceed-btn');
                        const retryBtn = getEl('lab-retry-btn');
                        if (proceedBtn) proceedBtn.onclick = () => {
                            // Track grade completion on proceed-with-warning
                            if (state.product === 'gasoline' && state.gasProduct) {
                                if (!state.gasGradesCompleted.includes(state.gasProduct)) {
                                    state.gasGradesCompleted.push(state.gasProduct);collect('grades',state.gasProduct);
                                }
                                if(!easy()){book.grades50??=[];if(!book.grades50.includes(state.gasProduct))book.grades50.push(state.gasProduct);saveBook()}if(state.gasGradesCompleted.length>=2) markUnitComplete('gasoline'); saveProgress();
                                if (state.gasGradesCompleted.length < 2) {state.gasProduct=Object.keys(GAS_PRODUCTS).find(k=>!state.gasGradesCompleted.includes(k));setupMinigame();return;}
                            }
                            if (state.product === 'diesel') markUnitComplete('ulsd');
                            showFunFact('blending', () => {
                                updateProductIcon();
                                showPhase('5');
                            });
                        };
                        if (retryBtn) retryBtn.onclick = () => {if(state.product==='gasoline'&&state.gasGradesCompleted.includes(state.gasProduct))state.gasProduct=Object.keys(GAS_PRODUCTS).find(k=>!state.gasGradesCompleted.includes(k))||state.gasProduct;setupMinigame()};
                    }, 100);
                    return; // Don't auto-advance

                } else {
                    // FAIL
                    resultEl.style.color = '#c53030';
                    resultEl.style.background = '#fff5f5';
                    resultEl.style.border = '2px solid #c53030';
                    resultEl.innerText = `❌ FAIL ${labIntro}${finalMsg}`;
                    if (bar) bar.style.backgroundColor = '#c53030';
                }
            }

            if (grade === 'pass') {
                setTimeout(() => {
                    showFunFact('blending', () => {
                        updateProductIcon();
                        showPhase('5');
                    });
                }, 1800);
            } else if (grade === 'fail') {
                retryLab(finalMsg);
            }
        }
    }, state.product === "jetfuel" ? jetDemoMs66 / 5 : 200);
}



function updateProductIcon() {
    const display = getEl('product-display');
    if (!display) return;

    const icons = {
        'gasoline': '🚗',
        'jetfuel': '✈️',
        'diesel': '🚛'
    };
    display.innerText = icons[state.product] || '⛽';
}

/* =========================================
   PHASE 5: LOGISTICS (Enhanced — 5 options with animation)
========================================= */
const logisticsMessages = {
    truck: {
        emoji: '🚛',
        vehicle: '🚛',
        sceneClass: 'truck',
        label: 'Tanker truck on the road!',
        message: "Great choice! 🚛 Tanker trucks deliver fuel directly to local gas stations and businesses. Each truck carries about 9,000 gallons — enough to fill up around 600 cars!"
    },
    pipeline: {
        emoji: '🟤',
        vehicle: '🟠 🟡 🟠 🟡 🟠 🟡', // Added more drops, CSS letter-spacing will space them
        sceneClass: 'pipeline',
        label: 'Fuel flowing through the pipeline!',
        message: "Awesome! 🚰 Pipelines move huge amounts of fuel underground across the country. They can carry millions of gallons per day at about 3-5 mph — and they run 24/7, rain or shine!"
    },

    barge: {
        emoji: '🛳️',
        vehicle: '<span style="transform: translateY(-5px);">🛥️</span> 〰️ 🛢️🛢️', // Keeps the tugboat slightly elevated above the tow line
        sceneClass: 'barge',
        label: 'Barge cruising down the waterway!',
        message: "Smart pick! 🛳️ River barges carry large amounts of fuel through inland waterways. A single barge holds about 1 million gallons — around 100 tanker trucks!"
    },

    railcar: {
        emoji: '🚂',
        vehicle: '🚂🚃',
        sceneClass: 'railcar',
        label: 'Rail car heading down the tracks!',
        message: "Great thinking! 🚂 Rail cars haul fuel over long distances where pipelines don't reach. A single rail tank car carries about 30,000 gallons of fuel — that's more than three whole tanker trucks!"
    },
    ship: {
        emoji: '🚢',
        vehicle: '🚢',
        sceneClass: 'ship',
        label: 'Ocean tanker sailing to port!',
        message: "Excellent! 🚢 Ocean tanker ships carry enormous quantities of fuel (often gasoline and ULSD at the same time) across the ocean. The average product ship holds over 10 million gallons — enough to fill about 1 million cars!"
    }
};

function chooseLogistics(transport,confirmed=false) {
    if(!confirmed) return dispatchChoice(transport);
    if(!mission||mission[0]!==transport||state.phase!=="5")return;collect("trips",transport);
    track('select_content', {
        'content_type': 'logistics_choice',
        'item_id': transport
    });
    track('level_end', {
        'level_name': 'Finale',
        'success': true
    });
    $('game-map').classList.remove('hidden');
    if(!state.completedUnits.includes('logistics'))track('first_delivery',{unit_id:'logistics'});
    markUnitComplete('logistics');
    const info = logisticsMessages[transport];
    if (!info) return;

    // Set up the transport animation scene
    $('transport-anim-title').textContent=(products[state.product]||'Fuel')+' on the move';
    const scene = getEl('transport-scene');
    const vehicle = getEl('transport-vehicle');
    const label = getEl('transport-anim-label');

    if (scene && vehicle && label) {
        // Reset scene classes
        scene.className = 'travel51';
        vehicle.innerHTML = scene51(transport,'journey');
        // Force re-trigger of animation
        vehicle.style.animation = 'none';
        void vehicle.offsetWidth;
        vehicle.style.animation = '';
        label.innerText = info.label;
    }

    // Show transport animation screen
    showPhase('transport');

    // After animation completes, show finale
    registerPhaseTimeout('transport', () => {
        const finaleMsg = getEl('finale-message');
        if (finaleMsg) finaleMsg.innerText = info.message;

        showPhase('finale');

        // Reveal game map on completionref
        const gameMap = getEl('game-map');
        if(gameMap){gameMap.classList.remove('hidden');setMapButtonsDisabled(false);saveProgress()}

        
    }, 3200);
}

/* =========================================
   PIPE X-RAY MINIGAME LOGIC
========================================= */
const PIPE_XRAY_DURATION = 45;
const NUM_PIPE_DEFECTS = 3;

function cleanupPipeXray() {
    if (state.pipeGameState.timer) {
        clearInterval(state.pipeGameState.timer);
        state.pipeGameState.timer = null;
    }

    const wrapper = getEl('pipe-xray-wrapper');
    if (wrapper) {
        // Remove global event listeners specifically bound to this element
        // (Using cloneNode is a clean way to strip all event listeners in vanilla JS)
        const newWrapper = wrapper.cloneNode(true);
        wrapper.parentNode.replaceChild(newWrapper, wrapper);
    }

    const lens = getEl('xray-scanner-lens');
    if (lens) lens.style.display = 'none';

    // Remove all thin spots
    document.querySelectorAll('.thin-spot').forEach(el => el.remove());
}

function setXrayTool(toolName) {
    state.pipeGameState.activeTool = toolName;

    const btnScanner = getEl('tool-scanner');
    const btnClamp = getEl('tool-clamp');
    const lens = getEl('xray-scanner-lens');

    if (toolName === 'scanner') {
        btnScanner.classList.add('active');
        btnScanner.style.background = '';
        btnClamp.classList.remove('active');
        btnClamp.style.background = 'var(--color-gray-600)';
        if (lens) lens.style.display = 'block';
    } else {
        btnClamp.classList.add('active');
        btnClamp.style.background = '';
        btnScanner.classList.remove('active');
        btnScanner.style.background = 'var(--color-gray-600)';
        if (lens) lens.style.display = 'none';
    }
};

function setupPipeXray() {
    cleanupPipeXray(); // Ensure clean slate
    state.product = pipeXrayRouteContext.product || DEFAULT_PIPE_XRAY_ROUTE.product;

    state.pipeGameState = {
        timer: null,
        timeLeft: PIPE_XRAY_DURATION,
        spotsClamped: 0,
        activeTool: 'scanner'
    };

    const timerDisplay = getEl('pxray-timer');
    const timeBar = getEl('pxray-time-bar');
    const scoreDisplay = getEl('pxray-score');
    const restartBtn = getEl('pxray-restart-btn');
    const wrapper = getEl('pipe-xray-wrapper');
    const playArea = getEl('pipe-xray-playarea');
    const lens = getEl('xray-scanner-lens');

    if (!wrapper || !playArea) return;

    // Reset UI
    if (timerDisplay) { timerDisplay.textContent = PIPE_XRAY_DURATION.toFixed(1) + 's'; timerDisplay.style.color = 'var(--color-navy)'; }
    if (timeBar) { timeBar.style.width = '100%'; timeBar.style.background = '#48bb78'; }
    if (scoreDisplay) scoreDisplay.textContent = `0/${NUM_PIPE_DEFECTS}`;
    if (restartBtn) restartBtn.classList.add('hidden');
    wrapper.style.pointerEvents = 'auto'; // Re-enable interaction
    wrapper.style.border = '';

    // Force scanner tool default
    setXrayTool('scanner');

    // Spawn hidden defects
    const defects = [];
    const padding = 30; // Don't spawn right on the edge

    for (let i = 0; i < NUM_PIPE_DEFECTS; i++) {
        const spot = document.createElement('div');
        spot.className = 'thin-spot';

        // Lock Y position to the center of one of the 3 horizontal pipes
        const w = playArea.clientWidth || 400;
        const pipeCenters = [43, 100, 157]; // Aligns with CSS flex space-evenly layout

        const x = padding + Math.random() * (w - padding * 2);
        const y = pipeCenters[i];

        spot.style.left = `${x}px`;
        spot.style.top = `${y}px`;
        spot.dataset.id = `defect-${i}`;
        spot.dataset.clamped = 'false';

        playArea.appendChild(spot);

        defects.push({
            element: spot,
            x: x,
            y: y,
            clamped: false
        });
    }

    // Pointer event handling for the wrapper
    wrapper.addEventListener('pointermove', handlePointerMove);
    wrapper.addEventListener('pointerdown', handlePointerDown);

    // Prevent default touch actions (crucial for drag)
    wrapper.addEventListener('touchstart', e => e.preventDefault(), { passive: false });

    function updateScannerPosition(clientX, clientY) {
        const rect = wrapper.getBoundingClientRect();
        let x = (clientX - rect.left)/scale;
        let y = (clientY - rect.top)/scale;

        // Constrain to container
        if (x < 0) x = 0;
        if (y < 0) y = 0;
        if (x > rect.width/scale) x = rect.width/scale;
        if (y > rect.height/scale) y = rect.height/scale;

        if (lens) {
            lens.style.left = `${x}px`;
            lens.style.top = `${y}px`;
        }

        // Check for overlaps if scanner is active
        if (state.pipeGameState.activeTool === 'scanner') {
            const scannerRadius = 45; // Half of 90px width

            defects.forEach(defect => {
                if (defect.clamped) return;

                const dx = x - defect.x;
                const dy = y - defect.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // Defect rad is 20px. Overlap if distance < (scannerRad + defectRad)
                if (distance < (scannerRadius + 20)) {
                    defect.element.classList.add('revealed');
                } else {
                    defect.element.classList.remove('revealed');
                }
            });
        }
    }

    function handlePointerMove(e) {
        if (state.pipeGameState.timeLeft <= 0 || state.pipeGameState.spotsClamped >= NUM_PIPE_DEFECTS) return; // Game over
        if (state.pipeGameState.activeTool === 'scanner') {
            updateScannerPosition(e.clientX, e.clientY);
        }
    }

    function handlePointerDown(e) {
        if (state.pipeGameState.timeLeft <= 0 || state.pipeGameState.spotsClamped >= NUM_PIPE_DEFECTS) return; // Game over

        const rect = wrapper.getBoundingClientRect();
        const clickX = (e.clientX - rect.left)/scale;
        const clickY = (e.clientY - rect.top)/scale;

        // Scanner tool logic: mark spots
        if (state.pipeGameState.activeTool === 'scanner') {
            updateScannerPosition(e.clientX, e.clientY);
            try { wrapper.setPointerCapture(e.pointerId); } catch (err) { }

            // If scanning over a spot, mark it for later
            defects.forEach(defect => {
                if (defect.clamped || defect.marked) return;

                const dx = clickX - defect.x;
                const dy = clickY - defect.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // Slightly tighter radius for explicitly marking
                const scannerRadius = 45;
                if (distance < (scannerRadius + 15)) {
                    defect.marked = true;
                    defect.element.classList.add('marked');
                    // Optional: play a small sound or log it
                }
            });

            return;
        }

        // Clamp tool logic: fix spots
        if (state.pipeGameState.activeTool === 'clamp') {
            // Check if they clicked near a revealed OR marked defect
            const candidates=defects.filter(d=>!d.clamped&&(d.marked||d.element.classList.contains('revealed')));
            const distanceTo=d=>{
                const box=d.element.getBoundingClientRect();
                return Math.hypot(e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2);
            };
            candidates.sort((a,b)=>distanceTo(a)-distanceTo(b)).slice(0,1).forEach(defect=>{
                const reach=(easy()?40:30)*scale;
                if(distanceTo(defect)<(e.pointerType==='mouse'?Math.max(32,reach+12):reach)){
                    defect.clamped = true;
                    defect.element.dataset.clamped = 'true';
                    defect.element.classList.add('clamped');
                    defect.element.classList.remove('revealed');
                    defect.element.classList.remove('marked');

                    // Change visual to clamp
                    defect.element.style.background = '#4a5568';
                    defect.element.style.border = '2px solid #2d3748';
                    defect.element.style.boxShadow = 'inset 0 0 10px rgba(0,0,0,0.8)';
                    defect.element.style.filter = 'none';
                    defect.element.innerText = '🔧';
                    defect.element.style.display = 'flex';
                    defect.element.style.alignItems = 'center';
                    defect.element.style.justifyContent = 'center';
                    defect.element.style.fontSize = '2rem';

                    state.pipeGameState.spotsClamped++;
                    if (scoreDisplay) scoreDisplay.textContent = `${state.pipeGameState.spotsClamped}/${NUM_PIPE_DEFECTS}`;

                    // Check Win
                    if (state.pipeGameState.spotsClamped >= NUM_PIPE_DEFECTS) {
                        winPipeXray();
                    }
                }
            });
        }
    }

    // Start Timer
    const tickRate = 100; // ms
    state.pipeGameState.timer = setInterval(() => {
        state.pipeGameState.timeLeft -= (tickRate / 1000);

        if (state.pipeGameState.timeLeft <= 0) {
            state.pipeGameState.timeLeft = 0;
            losePipeXray();
        }

        // Update UI
        if (timerDisplay) {
            timerDisplay.textContent = state.pipeGameState.timeLeft.toFixed(1) + 's';
            if (state.pipeGameState.timeLeft < 10) {
                timerDisplay.style.color = 'var(--color-red)';
            }
        }
        if (timeBar) {
            const pct = (state.pipeGameState.timeLeft / PIPE_XRAY_DURATION) * 100;
            timeBar.style.width = `${pct}%`;
            if (pct < 25) {
                timeBar.style.background = 'var(--color-red)';
            } else if (pct < 50) {
                timeBar.style.background = 'var(--color-orange)';
            }
        }

    }, tickRate);
}

function winPipeXray() {
    clearInterval(state.pipeGameState.timer);
    state.pipeGameState.timer = null;

    const wrapper = getEl('pipe-xray-wrapper');
    const lens = getEl('xray-scanner-lens');

    if (wrapper) wrapper.style.pointerEvents = 'none';
    if (lens) lens.style.display = 'none';

    markUnitComplete('pipe-xray');

    registerPhaseTimeout('pipe-xray', () => {
        state.product = pipeXrayRouteContext.product || DEFAULT_PIPE_XRAY_ROUTE.product;
        showFunFact('pipe_xray', () => {
            showPhase(pipeXrayRouteContext.nextPhase || DEFAULT_PIPE_XRAY_ROUTE.nextPhase);
        });
    }, 1500);
}

function losePipeXray() { coach();
    clearInterval(state.pipeGameState.timer);
    state.pipeGameState.timer = null;

    const wrapper = getEl('pipe-xray-wrapper');
    const restartBtn = getEl('pxray-restart-btn');
    const lens = getEl('xray-scanner-lens');
    const timerDisplay = getEl('pxray-timer');

    if (wrapper) {
        wrapper.style.pointerEvents = 'none';
        // Visual leak feedback
        wrapper.style.border = '4px solid var(--color-red)';
    }
    if (lens) lens.style.display = 'none';
    if (timerDisplay) timerDisplay.textContent = 'LEAK DEVELOPED!';

    if (restartBtn) restartBtn.classList.remove('hidden');
}

function setPipeXrayRouteContext(options = {}) {
    const {
        product = DEFAULT_PIPE_XRAY_ROUTE.product,
        nextPhase = DEFAULT_PIPE_XRAY_ROUTE.nextPhase
    } = options;

    pipeXrayRouteContext = { product, nextPhase };
    state.product = product;
    return pipeXrayRouteContext;
}

function startPipeXray(options = {}) {
    const {
        skipShowPhase = false,
        product = pipeXrayRouteContext.product || DEFAULT_PIPE_XRAY_ROUTE.product,
        nextPhase = pipeXrayRouteContext.nextPhase || DEFAULT_PIPE_XRAY_ROUTE.nextPhase
    } = options;

    setPipeXrayRouteContext({ product, nextPhase });
    physicsEngine.world.gravity.y = 1;
    cancelFunFactFlow();
    scrollGameIntoView();

    if (skipShowPhase || activePhaseId === 'pipe-xray') {
        setupPipeXray();
        return;
    }

    showPhase('pipe-xray');
}

/* =========================================
   SRU BONUS LEVEL
========================================= */
function buildSruMarkup() {
    return `
        <div id="sru-stage" class="sru-stage">
            <div class="sru-topbar">
                <div class="sru-topbar__lead">
                    <div class="sru-topbar__mode" id="sru-mode-chip">30s Shift</div>
                    <div class="sru-topbar__multi-badge">
                        <span>Multi</span>
                        <strong id="sru-multiplier">x1.0</strong>
                    </div>
                </div>
                <div class="sru-topbar__stats">
                    <div class="sru-stat"><span>Time</span><strong id="sru-time-left">0:30</strong></div>
                    <div class="sru-stat"><span>Score</span><strong id="sru-score">0</strong></div>
                    <div class="sru-stat"><span>Best</span><strong id="sru-best">${state.sruBestScore.toLocaleString()}</strong></div>
                </div>
            </div>

            <div class="sru-plant"><strong class="plantName42">Sulfur recovery</strong><span class="plantNote42">Gas in → Yellow sulfur out</span>
<svg class="sru-plant__svg" viewBox="0 0 660 406" role="img" aria-label="Hydrogen sulfide and air enter the furnace. A catalyst helps make sulfur. Cooling turns the sulfur into liquid. Keep the seal half full as the truck fills.">
 <defs>
  <linearGradient id="metal42"><stop stop-color="#6595a7"/><stop offset=".18" stop-color="#b5e1ea"/><stop offset=".38" stop-color="#effcfc"/><stop offset=".86" stop-color="#6691ac"/><stop offset="1" stop-color="#3f6682"/></linearGradient>
  <linearGradient id="gold42" x2="0" y2="1"><stop stop-color="#fff5b3"/><stop offset=".15" stop-color="#ffe144"/><stop offset="1" stop-color="#f89913"/></linearGradient>
  <radialGradient id="burn42"><stop stop-color="#ffae45"/><stop offset="1" stop-color="#832d21"/></radialGradient>
  <pattern id="pellet42" width="22" height="20" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="6" fill="#5dedce"/><circle cx="17" cy="16" r="5" fill="#60a3bd"/></pattern>
  <pattern id="grid42" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#85e3e4" opacity=".11"/></pattern>
  <g id="rim42"><circle r="16" fill="#071b2d" stroke="#5d839c" stroke-width="3"/><circle r="7" fill="#c3dce9"/></g>
 </defs>
 <rect width="660" height="406" fill="url(#grid42)"/>
 <g font-family="system-ui,sans-serif" font-weight="750" font-size="23" text-anchor="middle" fill="#effbff">
  <text x="155" y="35">Furnace</text><text x="330" y="35">Catalyst</text><text x="514" y="35">Cooler</text>
  <text x="43" y="89" fill="#ffe780">H₂S</text><text x="43" y="171" fill="#9feaff">Air</text>
 </g>
 <g stroke-linejoin="round" fill="none">
  <path d="M8 110H112M8 192H112M194 136H542V212H577V245" stroke="#749aaf" stroke-width="23"/>
  <path d="M8 110H112M8 192H112M194 136H542V212H577V245" stroke="#142f49" stroke-width="14"/>
  <path id="sru-feed-line" d="M8 110H112M194 136H503" stroke="#ffe188" stroke-width="8" stroke-dasharray="14 9"/>
  <path id="wind42" d="M8 192H112" stroke="#74deff" stroke-width="8" stroke-dasharray="9 6"/>
  <path id="cond42" d="M542 172V212H577V245" stroke="#ffdb48" stroke-width="9" stroke-dasharray="12 8"/>
 </g>
 <g stroke="#81b6c7" stroke-width="4" fill="url(#metal42)">
  <rect x="87" y="55" width="136" height="182" rx="44"/>
  <rect x="273" y="55" width="114" height="182" rx="52"/>
  <rect x="442" y="60" width="144" height="126" rx="26"/>
 </g>
 <g stroke="#264963" stroke-width="5">
  <rect x="99" y="81" width="112" height="135" rx="25" fill="url(#burn42)"/>
  <rect x="288" y="80" width="84" height="132" rx="30" fill="#112d48"/>
  <rect x="454" y="74" width="120" height="98" rx="16" fill="#0b4867"/>
 </g>
 <g id="sru-flame-outer">
  <path d="M156 205C95 202 120 152 126 139Q130 157 140 154Q131 128 163 95Q157 129 176 140Q181 131 180 121C204 163 204 203 156 205Z" fill="#ff7842"/>
  <path d="M155 202Q118 198 145 157Q147 167 153 163L161 133Q198 198 155 202" fill="#ffdf54"/>
  <path d="M156 201Q139 191 159 169Q178 196 156 201" fill="#fffde6"/>
 </g>
 <g id="sru-bed-one"><rect x="295" y="98" width="70" height="96" rx="14" fill="url(#pellet42)"/><path stroke="#9fe9dc" stroke-width="5" d="M290 146H370"/></g>
 <path id="coil42" d="M467 92H549Q571 104 549 116H479Q457 129 479 141H559" stroke="#94eeff" stroke-width="10" fill="none" stroke-linecap="round"/>
 <g fill="#fca647"><path d="M232 117L248 101L264 117Z" transform="rotate(90 248 110)"/><path d="M397 117L413 101L429 117Z" transform="rotate(90 413 110)"/></g>
 <path d="M225 310H569" stroke="#527990" stroke-width="21"/><path d="M225 310H569" stroke="#132c41" stroke-width="13"/>
 <path id="sru-sulfur-stream" d="M557 310H218V344" stroke="#ffdc45" stroke-width="9" fill="none" stroke-dasharray="16 6"/>
 <rect x="525" y="226" width="104" height="158" rx="24" fill="url(#metal42)"/>
 <rect x="539" y="241" width="76" height="128" rx="9" fill="#0a2f44"/>
 <rect id="sru-seal-leg-fill" x="542" y="305" width="70" height="64" rx="5" fill="url(#gold42)"/>
 <path d="M536 305H620" stroke="#fff" stroke-width="4" stroke-dasharray="8 6"/><path d="M633 292L617 305L633 318Z" fill="#75ffd6"/>
 <g font-family="system-ui,sans-serif" font-weight="750" font-size="23" text-anchor="middle">
  <text x="453" y="260" fill="#fff">Seal</text><text id="sealText42" x="453" y="289" fill="#7affdc" font-size="29">50%</text>
  <text x="453" y="348" fill="#fcde6d">Drain</text>
  <text x="164" y="276" fill="#ffe586" id="load42">0.0 tons of sulfur</text>
 </g>
 <path d="M20 382H505" stroke="#42637b" stroke-width="5" stroke-dasharray="28 9"/>
 <g id="sru-truck-one">
  <path d="M32 359V333L53 304H106V359Z" fill="#34c8b4" stroke="#142d43" stroke-width="4"/><path d="M43 333L60 311H86V333Z" fill="#124668"/>
  <rect x="112" y="289" width="196" height="67" rx="31" fill="#cdecf5" stroke="#59879e" stroke-width="5"/>
  <rect x="131" y="308" width="156" height="28" rx="12" fill="#12344b"/><rect id="loadbar42" x="135" y="312" width="0" height="20" rx="9" fill="url(#gold42)"/>
  <path d="M29 357H312" stroke="#64879a" stroke-width="10"/><rect x="31" y="341" width="13" height="8" rx="3" fill="#fff88f"/>
  <use href="#rim42" x="65" y="364"/><use href="#rim42" x="131" y="364"/><use href="#rim42" x="248" y="364"/><use href="#rim42" x="284" y="364"/>
 </g>
</svg>
                <div id="sru-overlay" class="sru-overlay"></div>
            </div>

            <div class="sru-rail">
                <div class="sru-rail__metrics">
                    <div class="sru-live-chip">
                        <span>Air match</span>
                        <strong id="sru-air-match-readout">100%</strong>
                    </div>
                    <div class="sru-live-chip">
                        <span>Seal level</span>
                        <strong id="sru-level-readout">50%</strong>
                    </div>
                </div>
                <div class="sru-rail__status" id="sru-strip-status">Set feed, hold air on target, and keep the sulfur leg centered.</div>
                <div class="sru-rail__body">
                    <div class="sru-rail__controls">
                        <div class="sru-inline-control sru-inline-control--feed" aria-label="Set sour gas feed band">
                            <div class="sru-inline-control__head">
                                <span class="sru-inline-control__title">Feed</span>
                                <strong id="sru-feed-value">Medium x1.5</strong>
                            </div>
                            <div class="sru-segmented" id="sru-feed-buttons">
                                <button id="sru-feed-low" class="sru-segmented__btn" type="button">Low</button>
                                <button id="sru-feed-medium" class="sru-segmented__btn is-active" type="button">Med</button>
                                <button id="sru-feed-high" class="sru-segmented__btn" type="button">High</button>
                            </div>
                        </div>
                        <label class="sru-inline-control sru-inline-control--air" aria-label="Adjust combustion air">
                            <div class="sru-inline-control__head">
                                <span class="sru-inline-control__title">Air</span>
                                <strong id="sru-air-value">48%</strong>
                            </div>
                            <div class="sru-slider-shell">
                                <div id="sru-air-target-marker" class="sru-slider-target"></div>
                                <input id="sru-air-input" class="sru-range-input" type="range" min="0" max="100" value="48" aria-label="Combustion air">
                            </div>
                        </label>
                        <label class="sru-inline-control sru-inline-control--draw" aria-label="Adjust sulfur drain valve">
                            <div class="sru-inline-control__head">
                                <span class="sru-inline-control__title">Drain</span>
                                <strong id="sru-draw-value">55%</strong>
                            </div>
                            <div class="sru-slider-shell">
                                <div id="sru-drain-safe-band" class="sru-slider-safe-band"></div>
                                <input id="sru-drain-input" class="sru-range-input sru-range-input--drain" type="range" min="0" max="100" value="55" aria-label="Sulfur drain valve">
                            </div>
                        </label>
                    </div>
                    <div class="sru-rail__actions">
                        <button id="sru-pause-btn" class="btn btn-secondary interactive-element">Pause</button>
                        <button id="sru-map-btn" class="btn interactive-element">Exit to Map</button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function bindSruDom(root) {
    sruDom = {
        root,
        stage: getEl('sru-stage'),
        modeChip: getEl('sru-mode-chip'),
        score: getEl('sru-score'),
        best: getEl('sru-best'),
        multiplier: getEl('sru-multiplier'),
        timeLeft: getEl('sru-time-left'),
        status: getEl('sru-strip-status'),
        pauseBtn: getEl('sru-pause-btn'),
        mapBtn: getEl('sru-map-btn'),
        overlay: getEl('sru-overlay'),
        airMatchReadout: getEl('sru-air-match-readout'),
        levelReadout: getEl('sru-level-readout'),
        feedValue: getEl('sru-feed-value'),
        airValue: getEl('sru-air-value'),
        drawValue: getEl('sru-draw-value'),
        feedLowBtn: getEl('sru-feed-low'),
        feedMediumBtn: getEl('sru-feed-medium'),
        feedHighBtn: getEl('sru-feed-high'),
        airInput: getEl('sru-air-input'),
        drainInput: getEl('sru-drain-input'),
        airTargetMarker: getEl('sru-air-target-marker'),
        feedLine: getEl('sru-feed-line'),
        feedWheel: getEl('sru-feed-wheel'),
        airHandle: getEl('sru-air-handle'),
        flameOuter: getEl('sru-flame-outer'),
        flameCore: getEl('sru-flame-core'),
        furnaceShell: getEl('sru-furnace-shell'),
        bedOne: getEl('sru-bed-one'),
        bedTwo: getEl('sru-bed-two'),
        condenserFill: getEl('sru-condenser-fill'),
        sealLegFill: getEl('sru-seal-leg-fill'),
        pitFill: getEl('sru-pit-fill'),
        sulfurStream: getEl('sru-sulfur-stream'),
        stackPlume: getEl('sru-stack-plume'),
        sournessFill: getEl('sru-sourness-fill'),
        truckOne: getEl('sru-truck-one'),
        truckTwo: getEl('sru-truck-two')
    };

    [['low', sruDom.feedLowBtn], ['medium', sruDom.feedMediumBtn], ['high', sruDom.feedHighBtn]].forEach(([key, button]) => {
        if (!button) return;
        button.addEventListener('click', () => {
            if (!sruRunState || button.disabled) return;
            setSruFeedPreset(key);
            setSruStatus('feed-adjust', `Feed moved to ${SRU_FEED_PRESETS[key].label}. Keep the air marker centered as feed sulfur swings.`, { force: true, holdMs: 800 });
            updateSruUi();
        });
    });

    if (sruDom.airInput) {
        sruDom.airInput.addEventListener('input', event => {
            if (!sruRunState || sruDom.airInput.disabled) return;
            sruRunState.airControl = clampSruValue(Number(event.target.value));
            setSruStatus('air-adjust', 'Air trim updated. Keep the slider on the live target marker.', { force: true, holdMs: 700 });
            updateSruUi();
        });
    }

    if (sruDom.drainInput) {
        sruDom.drainInput.addEventListener('input', event => {
            if (!sruRunState || sruDom.drainInput.disabled) return;
            sruRunState.drainControl = clampSruValue(Number(event.target.value));
            setSruStatus('drain-adjust', 'Drain valve moved. Hold molten sulfur in the middle band.', { force: true, holdMs: 700 });
            updateSruUi();
        });
    }

    if (sruDom.pauseBtn) {
        sruDom.pauseBtn.addEventListener('click', () => {
            if (!sruRunState || sruRunState.mode === 'briefing' || sruRunState.mode === 'result') return;
            sruRunState.paused = !sruRunState.paused;
            updateSruUi();
        });
    }

    if (sruDom.mapBtn) {
        sruDom.mapBtn.addEventListener('click', openGameMapFromSru);
    }

    if (root) {
        root.onclick=event=>{
            const actionEl = event.target.closest('[data-sru-action]');
            if (!actionEl || !sruRunState) return;
            const action = actionEl.getAttribute('data-sru-action');
            if (action === 'start-shift' || action === 'retry') {
                startSruQualification();
            } else if (action === 'resume') {
                sruRunState.paused = false;
                updateSruUi();
            } else if (action === 'back-map') {
                openGameMapFromSru();
            }
        };
    }
}

function syncSruControls() {
    if (!sruRunState || !sruDom) return;
    const lockInputs = sruRunState.mode === 'briefing' || sruRunState.mode === 'result' || sruRunState.countdown > 0 || sruRunState.paused;

    [sruDom.feedLowBtn, sruDom.feedMediumBtn, sruDom.feedHighBtn].forEach((button, index) => {
        if (!button) return;
        button.disabled = lockInputs;
        const key = ['low', 'medium', 'high'][index];
        button.classList.toggle('is-active', sruRunState.feedPreset === key);
    });
    if (sruDom.airInput) {
        sruDom.airInput.value = String(Math.round(sruRunState.airControl));
        sruDom.airInput.disabled = lockInputs;
    }
    if (sruDom.drainInput) {
        sruDom.drainInput.value = String(Math.round(sruRunState.drainControl));
        sruDom.drainInput.disabled = lockInputs;
    }
}

function renderSruOverlay() {
    if (!sruRunState || !sruDom || !sruDom.overlay) return;

    let overlayClass = 'sru-overlay-card';
    let content = '';

    if (sruRunState.mode === 'briefing') {
        const certified = state.completedUnits.includes('sru');
        content = `
            <div class="${overlayClass}">
                <p class="sru-kicker">${certified ? 'Bonus Score Run' : 'Bonus Level'}</p>
                <h3>${certified ? 'SRU Shift' : 'Sulfur Recovery Unit'}</h3>
                <p>Start on Low. Match air to the red marker and keep the seal near 50% for 30 seconds.</p>
                <div class="sru-note-pill">${certified ? 'V-804 already earned. Chase a better score.' : 'Finish one clean shift to add SRU to V-804.'}</div>
                <div class="sru-overlay-actions">
                    <button class="btn interactive-element" data-sru-action="start-shift">${certified ? 'Start Shift' : 'Start V-804 Shift'}</button>
                    <button class="btn btn-secondary interactive-element" data-sru-action="back-map">Back to Map</button>
                </div>
            </div>
        `;
    } else if (sruRunState.countdown > 0) {
        content = `
            <div class="${overlayClass} sru-overlay-card--countdown">
                <p class="sru-kicker">${getSruModeLabel()}</p>
                <h3>${Math.ceil(sruRunState.countdown)}</h3>
                <p>Set feed, air, and drain before the sulfur shift swings.</p>
            </div>
        `;
    } else if (sruRunState.paused) {
        content = `
            <div class="${overlayClass}">
                <p class="sru-kicker">Paused</p>
                <h3>SRU on standby</h3>
                <p>The shift timer is paused. Resume when you are ready to trim the ratio again.</p>
                <div class="sru-overlay-actions">
                    <button class="btn interactive-element" data-sru-action="resume">Resume</button>
                    <button class="btn btn-secondary interactive-element" data-sru-action="back-map">Back to Map</button>
                </div>
            </div>
        `;
    } else if (sruRunState.mode === 'result') {
        overlayClass += ' sru-overlay-card--result';
        const kicker = sruRunState.resultType === 'success'
            ? (sruRunState.qualifiedThisSession ? 'V-804 Credit Earned' : 'Shift Complete')
            : 'Unit Tripped';
        const bestLine = `${state.sruBestScore.toLocaleString()} pts | ${state.sruBestTime.toFixed(1)}s | ${state.sruBestRecovered.toFixed(1)} tons`;
        content = `
            <div class="${overlayClass}">
                <p class="sru-kicker">${kicker}</p>
                <h3>${sruRunState.resultTitle}</h3>
                <p>${sruRunState.resultDetail}</p>
                <div class="sru-result-summary">
                    <div class="sru-result-summary__item">
                        <span>Score</span>
                        <strong>${Math.round(sruRunState.score).toLocaleString()}</strong>
                    </div>
                    <div class="sru-result-summary__item">
                        <span>Best Run</span>
                        <strong>${bestLine}</strong>
                    </div>
                    <div class="sru-result-summary__item">
                        <span>In Zone</span>
                        <strong>${sruRunState.stableSeconds.toFixed(1)}s</strong>
                    </div>
                    <div class="sru-result-summary__item">
                        <span>Sulfur Hauled</span>
                        <strong>${sruRunState.recoveredTons.toFixed(1)} tons</strong>
                    </div>
                </div>
                <div class="sru-fact-card">
                    <span>Fun Fact</span>
                    <strong>${sruRunState.resultFact}</strong>
                </div>
                <div class="sru-overlay-actions">
                    <button class="btn interactive-element" data-sru-action="retry">Run Again</button>
                    <button class="btn btn-secondary interactive-element" data-sru-action="back-map">Back to Map</button>
                </div>
            </div>
        `;
    }

    const signature = JSON.stringify({
        mode: sruRunState.mode,
        countdown: sruRunState.countdown > 0 ? Math.ceil(sruRunState.countdown) : 0,
        paused: sruRunState.paused,
        resultType: sruRunState.resultType,
        resultTitle: sruRunState.resultTitle,
        resultDetail: sruRunState.resultDetail,
        certified: state.completedUnits.includes('sru'),
        content
    });

    if (signature !== sruOverlaySignature) {
        sruOverlaySignature = signature;
        sruDom.overlay.innerHTML = content;
        sruDom.overlay.querySelectorAll('[data-sru-action]').forEach(button => {
            button.onclick = event => {
                event.preventDefault();
                event.stopPropagation();
                const action = button.getAttribute('data-sru-action');
                if (action === 'start-shift' || action === 'retry') {
                    startSruQualification();
                } else if (action === 'resume') {
                    sruRunState.paused = false;
                    updateSruUi();
                } else if (action === 'back-map') {
                    openGameMapFromSru();
                }
            };
        });
    }

    sruDom.overlay.classList.toggle('is-active', Boolean(content));
}

function updateSruBoardVisuals(){
 const s=sruRunState,d=sruDom;if(!s||!d)return;
 const t=s.onlineSeconds,e=s.airControl-s.targetAir,level=clampSruValue(s.condenserLevel);
 const stage=d.stage;
 stage.classList.toggle('is-result',s.mode==='result');
 stage.classList.toggle('warning42',Math.abs(e)>12||level<24||level>76);
 d.feedLine.style.strokeDashoffset=-t*(26+s.throughput);
 $('wind42').style.strokeDashoffset=-t*(15+s.airControl);
 $('cond42').style.strokeDashoffset=-t*38;
 d.sulfurStream.style.strokeDashoffset=-t*(s.drainControl*1.3);
 d.sulfurStream.style.opacity=s.drainControl>0?1:0;
 const flame=Math.max(.42,Math.min(1.1,1+e*.02))+.04*Math.sin(t*16);
 d.flameOuter.setAttribute('transform','translate(155 205) scale(1 '+flame+') translate(-155 -205)');
 d.bedOne.style.opacity=clampSruValue(1-Math.abs(e)/32,.33,1);
 d.sealLegFill.setAttribute('height',level*1.28);
 d.sealLegFill.setAttribute('y',369-level*1.28);
 $('sealText42').textContent=Math.round(level)+'%';
 $('sealText42').setAttribute('fill',level>60||level<40?'#ffae7b':'#7affdc');
 $('load42').textContent=s.recoveredTons.toFixed(1)+' tons of sulfur';
 $('loadbar42').setAttribute('width',148*Math.min(s.recoveredTons/8,1));
 d.airTargetMarker.style.left=clampSruValue(s.targetAir)+'%';
 if(s.mode==='qualification'&&s.countdown<=0){
  const advice=[];
  if(Math.abs(e)>4)advice.push(e>0?'Air −   Move left':'Air +   Move right');
  if(Math.abs(level-50)>9)advice.push(level>50?'Drain +   Lower the level':'Drain −   Raise the level');
  d.status.textContent=advice.join('  •  ')||'On target! Keep the seal near 50%.';
  d.status.classList.toggle('nudge42',!!advice.length);
 }
}
function updateSruUi() {
    if (!sruRunState || !sruDom) return;
    const airMatch = clampSruValue(100 - Math.abs(sruRunState.airControl - sruRunState.targetAir) * 3.2, 0, 100);
    const levelPct = clampSruValue(sruRunState.condenserLevel, 0, 100);
    const timeLeft = Math.max(0, SRU_SHIFT_SECONDS - sruRunState.onlineSeconds);

    if (sruDom.modeChip) sruDom.modeChip.textContent = getSruModeLabel();
    if (sruDom.score) sruDom.score.textContent = Math.round(sruRunState.score).toLocaleString();
    if (sruDom.best) sruDom.best.textContent = state.sruBestScore.toLocaleString();
    if (sruDom.multiplier) sruDom.multiplier.textContent = `x${sruRunState.multiplier.toFixed(1)}`;
    if (sruDom.timeLeft) sruDom.timeLeft.textContent = `0:${String(Math.ceil(timeLeft)).padStart(2, '0')}`;
    if (sruDom.status) sruDom.status.textContent = sruRunState.statusText;
    if (sruDom.feedValue) sruDom.feedValue.textContent = `${getSruFeedPreset().label} x${getSruFeedPreset().multiplier.toFixed(1)}`;
    if (sruDom.airValue) sruDom.airValue.textContent = `${Math.round(sruRunState.airControl)}% · Goal ${Math.round(sruRunState.targetAir)}%`;
    if (sruDom.drawValue) sruDom.drawValue.textContent = `${Math.round(sruRunState.drainControl)}%`;
    if (sruDom.airMatchReadout) {
        sruDom.airMatchReadout.textContent = `${Math.round(airMatch)}%`;
        sruDom.airMatchReadout.className = airMatch >= 84 ? 'is-good' : airMatch >= 68 ? 'is-caution' : 'is-danger';
    }
    if (sruDom.levelReadout) {
        sruDom.levelReadout.textContent = `${Math.round(levelPct)}%`;
        sruDom.levelReadout.className = levelPct >= 40 && levelPct <= 60 ? 'is-good' : levelPct >= 28 && levelPct <= 72 ? 'is-caution' : 'is-danger';
    }
    if (sruDom.pauseBtn) {
        sruDom.pauseBtn.textContent = sruRunState.paused ? 'Resume' : 'Pause';
        sruDom.pauseBtn.disabled = sruRunState.mode === 'briefing' || sruRunState.mode === 'result';
    }

    syncSruControls();
    renderSruOverlay();
    updateSruBoardVisuals();
}

const SRU_SIM_STEP_MS = 50;
const SRU_SHIFT_SECONDS = 30;
const SRU_HEATER_TRIP_SECONDS = 1.5;
const SRU_SO2_TRIP_SECONDS = 1.5;
const SRU_LEVEL_TRIP_SECONDS = 1.0;
const SRU_FUN_FACTS = {
    success: 'Claus sulfur recovery units convert hydrogen sulfide into elemental sulfur so refineries can clean fuels while capturing sulfur as a product instead of venting it.',
    'Heater Trip': 'The Claus furnace needs enough combustion air to stay hot and stable. Too little oxygen can collapse the front-end thermal reaction zone.',
    'SO2 Excursion': 'SRU operators track air-to-acid-gas ratio closely because a big ratio miss can cut sulfur recovery and push stack SO2 upward fast.',
    'Blow Through': 'Liquid sulfur legs act as seals. If the sulfur level is pulled too low, gas can blow through and upset downstream sulfur handling.',
    'Overflow': 'If sulfur is not drawn off fast enough, the condenser leg can back up and force operators to cut rate or shut the train down.'
};
const SRU_FEED_PRESETS = {
    low: { label: 'Low', control: 34, multiplier: 1.0, production: 0.82 },
    medium: { label: 'Medium', control: 52, multiplier: 1.5, production: 1.0 },
    high: { label: 'High', control: 70, multiplier: 2.1, production: 1.28 }
};
let sruGameLoop = null;
let sruRunState = null;
let sruDom = null;
let sruLoopLastTime = 0;
let sruLoopAccumulator = 0;
let sruOverlaySignature = '';

function cleanupSRUPhase() {
    if (sruGameLoop) {
        cancelAnimationFrame(sruGameLoop);
        sruGameLoop = null;
    }
    sruLoopLastTime = 0;
    sruLoopAccumulator = 0;
    sruOverlaySignature = '';
    sruRunState = null;
    sruDom = null;
}

function clampSruValue(value, min = 0, max = 100) {
    return Math.max(min, Math.min(max, value));
}

function sruLerp(start, end, amount) {
    return start + (end - start) * amount;
}

function getSruModeLabel() {
    if (!sruRunState) return '30s Shift';
    if (sruRunState.mode === 'qualification') return '30s Shift';
    if (sruRunState.mode === 'result') return 'Result';
    return '30s Shift';
}

function getSruFeedPreset(preset = null) {
    const key = preset || (sruRunState ? sruRunState.feedPreset : 'medium');
    return SRU_FEED_PRESETS[key] || SRU_FEED_PRESETS.medium;
}

function setSruFeedPreset(preset) {
    if (!sruRunState) return;
    sruRunState.feedPreset = SRU_FEED_PRESETS[preset] ? preset : 'medium';
    const config = getSruFeedPreset();
    sruRunState.feedControl = config.control;
    sruRunState.multiplier = config.multiplier;
}

function updateSruBestStats(score, seconds, recovered) {
    let improved = false;
    if (score > state.sruBestScore) {
        state.sruBestScore = score;
        improved = true;
    }
    if (seconds > state.sruBestTime) {
        state.sruBestTime = seconds;
        improved = true;
    }
    if (recovered > state.sruBestRecovered) {
        state.sruBestRecovered = recovered;
        improved = true;
    }
    if (improved) saveProgress();
    return improved;
}

function getSruFunFact(resultType, resultTitle) {
    if (resultType === 'success') return SRU_FUN_FACTS.success;
    return SRU_FUN_FACTS[resultTitle] || SRU_FUN_FACTS.success;
}

function createSruState() {
    return {
        mode: 'briefing',
        briefingVariant: 'intro',
        resultType: '',
        resultTitle: '',
        resultDetail: '',
        resultFact: '',
        tutorialStep: 0,
        countdown: 0,
        paused: false,
        certifiedPulse: false,
        onlineSeconds: 0,
        stableSeconds: 0,
        stableStreak: 0,
        score: 0,
        multiplier: SRU_FEED_PRESETS.medium.multiplier,
        recoveredTons: 0,
        throughput: SRU_FEED_PRESETS.medium.control,
        recovery: 86,
        thermal: 52,
        emissions: 48,
        condenserLevel: 50,
        feedControl: SRU_FEED_PRESETS.medium.control,
        airControl: 48,
        drainControl: 55,
        feedPreset: 'medium',
        feedSulfur: 48,
        targetAir: 48,
        drawHeld: false,
        drawPulseRemaining: 0,
        demandBias: 0,
        activeEvent: null,
        eventEndsAt: 0,
        nextEventAt: 0,
        statusKey: 'intro',
        statusLockUntil: 0,
        statusText: 'Match air to the marker and hold the molten sulfur level in the middle band.',
        objectiveText: 'Finish the 30-second shift with clean ratio control and steady sulfur level.',
        objectiveProgress: 0,
        tripCause: '',
        tripTimers: {
            thermal: 0,
            emissions: 0,
            condenser: 0,
            levelLow: 0
        },
        controlsUsed: { feed: false, air: false, draw: false },
        tutorialHoldSeconds: 0,
        qualifiedThisSession: false,
        zoneBonus: 0,
        truckOffset: 0
    };
}

function setSruStatus(statusKey, statusText, options = {}) {
    if (!sruRunState) return;
    const { force = false, holdMs = 650 } = options;
    const now = (typeof performance !== 'undefined' && typeof performance.now === 'function') ? performance.now() : Date.now();

    if (!force && sruRunState.statusKey === statusKey) {
        sruRunState.statusText = statusText;
        return;
    }

    if (!force && now < (sruRunState.statusLockUntil || 0)) {
        return;
    }

    sruRunState.statusKey = statusKey;
    sruRunState.statusText = statusText;
    sruRunState.statusLockUntil = now + holdMs;
}

function setSruControlUsage(key) {
    if (!sruRunState || (sruRunState.mode !== 'qualification' && sruRunState.mode !== 'endless')) return;
    sruRunState.controlsUsed[key] = true;
}

function getSruControlsUsedCount() {
    if (!sruRunState) return 0;
    return ['feed', 'air', 'draw'].filter(key => sruRunState.controlsUsed[key]).length;
}

function isSruStable() {
    if (!sruRunState) return false;
    return (
        sruRunState.recovery >= 84
        && sruRunState.condenserLevel >= 38
        && sruRunState.condenserLevel <= 62
    );
}

function setSruTripTimer(key, active, dt) {
    if (!sruRunState) return;
    sruRunState.tripTimers[key] = active
        ? sruRunState.tripTimers[key] + dt
        : Math.max(0, sruRunState.tripTimers[key] - dt * 2.2);
}

function scheduleNextSruEvent() {
    if (!sruRunState) return;
    sruRunState.activeEvent = null;
    sruRunState.eventEndsAt = 0;
    sruRunState.nextEventAt = sruRunState.onlineSeconds + 4.8 + Math.random() * 2.2;
}

function assignSruEvent() {
    if (!sruRunState || sruRunState.mode !== 'qualification') return;
    const pool = [
        { key: 'heavy', label: 'Heavy Sulfur Cut', bias: 12, condenserBoost: 7, scoreBoost: 1.22 },
        { key: 'lean', label: 'Lean Air Demand', bias: -12, condenserBoost: 0, scoreBoost: 1.18 },
        { key: 'draw', label: 'Fast Draw Window', bias: 4, condenserBoost: -6, scoreBoost: 1.14 }
    ];
    sruRunState.activeEvent = pool[Math.floor(Math.random() * pool.length)];
    sruRunState.eventEndsAt = sruRunState.onlineSeconds + 2.2 + Math.random() * 1.4;
    sruRunState.nextEventAt = sruRunState.eventEndsAt + 4.5 + Math.random() * 1.6;
}

function setSruRunDefaults(mode) {
    if (!sruRunState) return;
    sruRunState.mode = mode;
    sruRunState.briefingVariant = 'intro';
    sruRunState.resultType = '';
    sruRunState.resultTitle = '';
    sruRunState.resultDetail = '';
    sruRunState.paused = false;
    sruRunState.countdown = 0;
    sruRunState.onlineSeconds = 0;
    sruRunState.stableSeconds = 0;
    sruRunState.stableStreak = 0;
    sruRunState.score = 0;
    sruRunState.multiplier = SRU_FEED_PRESETS.medium.multiplier;
    sruRunState.recoveredTons = 0;
    sruRunState.feedPreset = 'medium';
    sruRunState.feedControl = SRU_FEED_PRESETS.medium.control;
    sruRunState.airControl = 48;
    sruRunState.drainControl = 55;
    sruRunState.drawHeld = false;
    sruRunState.drawPulseRemaining = 0;
    sruRunState.throughput = SRU_FEED_PRESETS.medium.control;
    sruRunState.recovery = 88;
    sruRunState.thermal = 52;
    sruRunState.emissions = 48;
    sruRunState.condenserLevel = 50;
    sruRunState.feedSulfur = 48;
    sruRunState.targetAir = 48;
    sruRunState.demandBias = 0;
    sruRunState.tripCause = '';
    sruRunState.tripTimers = { thermal: 0, emissions: 0, condenser: 0, levelLow: 0 };
    sruRunState.controlsUsed = { feed: true, air: false, draw: false };
    sruRunState.statusText = 'Bring the air slider onto the live target marker and keep the sulfur level centered.';
    sruRunState.objectiveProgress = 0;
    sruRunState.certifiedPulse = false;
    sruRunState.activeEvent = null;
    sruRunState.eventEndsAt = 0;
    sruRunState.nextEventAt = 0;
    sruRunState.zoneBonus = 0;
    sruRunState.truckOffset = 0;
}

function primeSruTutorialStep(stepIndex) {
    if (!sruRunState) return;
    sruRunState.mode = 'tutorial';
    sruRunState.briefingVariant = 'intro';
    sruRunState.resultType = '';
    sruRunState.resultTitle = '';
    sruRunState.resultDetail = '';
    sruRunState.paused = false;
    sruRunState.tutorialStep = stepIndex;
    sruRunState.tutorialHoldSeconds = 0;
    sruRunState.countdown = 0;
    sruRunState.drawHeld = false;
    sruRunState.drawPulseRemaining = 0;
    sruRunState.tripCause = '';
    sruRunState.onlineSeconds = 0;
    sruRunState.stableSeconds = 0;
    sruRunState.stableStreak = 0;
    sruRunState.score = 0;
    sruRunState.multiplier = 1;
    sruRunState.recoveredTons = 0;
    sruRunState.objectiveProgress = 0;
    sruRunState.tripTimers = { thermal: 0, emissions: 0, condenser: 0, levelLow: 0 };

    if (stepIndex === 0) {
        sruRunState.feedControl = 48;
        sruRunState.airControl = 28;
        sruRunState.throughput = 48;
        sruRunState.thermal = 32;
        sruRunState.emissions = 78;
        sruRunState.recovery = 70;
        sruRunState.condenserLevel = 24;
        sruRunState.statusText = 'Add air until the flame tightens and the plume clears.';
        sruRunState.objectiveText = 'Hold the air damper in the green for 1.2s.';
    } else if (stepIndex === 1) {
        sruRunState.feedControl = 42;
        sruRunState.airControl = 47;
        sruRunState.throughput = 42;
        sruRunState.thermal = 34;
        sruRunState.emissions = 20;
        sruRunState.recovery = 88;
        sruRunState.condenserLevel = 28;
        sruRunState.statusText = 'Raise feed without kicking the furnace out of bounds.';
        sruRunState.objectiveText = 'Hold throughput in the target band for 1.5s.';
    } else {
        sruRunState.feedControl = 58;
        sruRunState.airControl = 52;
        sruRunState.throughput = 58;
        sruRunState.thermal = 38;
        sruRunState.emissions = 18;
        sruRunState.recovery = 92;
        sruRunState.condenserLevel = 72;
        sruRunState.statusText = 'Drain sulfur back to the safe band.';
        sruRunState.objectiveText = 'Click drain and keep the condenser in green for 1.5s.';
    }
}

function startSruTutorial() {
    startSruQualification();
}

function startSruQualification() {
    if (!sruRunState) return;
    setSruRunDefaults('qualification');
    setSruFeedPreset('low');sruRunState.throughput=SRU_FEED_PRESETS.low.control;
    sruRunState.airControl=26;sruRunState.targetAir=26;
    sruRunState.countdown = 3;
    scheduleNextSruEvent();
    sruRunState.objectiveText = 'Finish the 30-second shift with clean ratio control and steady sulfur level.';
    updateSruUi();
}

function startSruEndless() {
    startSruQualification();
}

function finishSruRun(type, title, detail) {
    if (!sruRunState) return;
    sruRunState.mode = 'result';
    sruRunState.resultType = type;
    sruRunState.resultTitle = title;
    sruRunState.resultDetail = detail;
    sruRunState.resultFact = getSruFunFact(type, title);
    sruRunState.paused = false;
    sruRunState.drawHeld = false;
    sruRunState.drawPulseRemaining = 0;
    sruRunState.tripCause = detail;
    sruRunState.statusText = detail;
    const improved = updateSruBestStats(
        Math.round(sruRunState.score),
        sruRunState.onlineSeconds,
        sruRunState.recoveredTons
    );
    const fresh50=!state.completedUnits.includes('sru');
    if(type!=='success')coach();else markUnitComplete('sru');
    if(type==='success'&&fresh50){
        sruRunState.qualifiedThisSession = true;
        sruRunState.certifiedPulse = true;
    }
    if (type === 'success') {
        triggerConfetti();
    }
    if (improved) {
        sruRunState.resultDetail = `${detail} New best run saved locally.`;
    }
    updateSruUi();
}

function openGameMapFromSru() {
    if (sruRunState) {
        sruRunState.paused = true;
        sruRunState.drawHeld = false;
        sruRunState.drawPulseRemaining = 0;
    }
    const gameMap = getEl('game-map');
    if (gameMap) {
        openPanel('map');
    }
    updateSruUi();
}

function stepSruLive(dt) {
    if (!sruRunState || sruRunState.mode !== 'qualification') return;
    if (sruRunState.countdown > 0) {
        sruRunState.countdown = Math.max(0, sruRunState.countdown - dt);
        return;
    }

    sruRunState.onlineSeconds += dt;
    if (!sruRunState.activeEvent && sruRunState.onlineSeconds >= sruRunState.nextEventAt) {
        assignSruEvent();
    } else if (sruRunState.activeEvent && sruRunState.onlineSeconds >= sruRunState.eventEndsAt) {
        scheduleNextSruEvent();
    }
    const eventBias = sruRunState.activeEvent ? sruRunState.activeEvent.bias : 0;
    const eventCondenserBoost = sruRunState.activeEvent ? sruRunState.activeEvent.condenserBoost : 0;
    const eventScoreBoost = sruRunState.activeEvent ? sruRunState.activeEvent.scoreBoost : 1;
    const feedConfig = getSruFeedPreset();
    sruRunState.feedSulfur = clampSruValue(
        48
        + Math.sin(sruRunState.onlineSeconds * 0.34) * 20
        + Math.sin(sruRunState.onlineSeconds * 0.93 + 0.8) * 10,
        18,
        88
    );
    sruRunState.targetAir = clampSruValue(
        feedConfig.control * 0.64 + (sruRunState.feedSulfur - 50) * 0.58 + eventBias,
        18,
        90
    );
    sruRunState.throughput = sruLerp(sruRunState.throughput, feedConfig.control, 0.14);

    const signedAirError = sruRunState.airControl - sruRunState.targetAir;
    const airError = Math.abs(signedAirError);
    const airUndershoot = sruRunState.targetAir - sruRunState.airControl;
    const airMatch = clampSruValue(100 - airError * 3.2, 0, 100);
    const productionDelta = (
        (feedConfig.production * 0.28)
        + (sruRunState.feedSulfur / 100) * 0.35
        + eventCondenserBoost / 100
        - (sruRunState.drainControl / 100) * 0.75
    ) * dt * 20;
    sruRunState.condenserLevel = clampSruValue(sruRunState.condenserLevel + productionDelta, 0, 100);
    const levelScore = clampSruValue(100 - Math.abs(sruRunState.condenserLevel - 50) * 3.1, 0, 100);
    const blendedControl = ((airMatch / 100) * 0.6) + ((levelScore / 100) * 0.4);
    const penalty = (sruRunState.condenserLevel <= 12 || sruRunState.condenserLevel >= 88) ? 0.28 : 1;
    const effectiveControl = blendedControl * penalty;
    sruRunState.recovery = airMatch;
    sruRunState.thermal = levelScore;
    sruRunState.emissions = sruRunState.feedSulfur;

    const hauledThisStep = dt * (sruRunState.drainControl / 100) * feedConfig.production * (0.18 + effectiveControl * 0.45);
    sruRunState.recoveredTons += Math.max(0, hauledThisStep);
    sruRunState.score += dt * 34 * feedConfig.multiplier * (0.25 + effectiveControl * 0.75) * eventScoreBoost;
    sruRunState.truckOffset += dt * (12 + sruRunState.drainControl * 0.16);

    if (isSruStable()) {
        sruRunState.stableSeconds += dt;
        setSruStatus('stable', 'Sweet spot. Ratio is on target and the sulfur seal is holding mid-band.');
    } else if (sruRunState.activeEvent?.key === 'draw') {
        setSruStatus('event-draw', 'Fast draw window. Open the drain just enough to hold the seal in the middle.');
    } else if (sruRunState.activeEvent?.key === 'lean') {
        setSruStatus('event-lean', 'Lean air demand. Catch the target quickly for a score bump.');
    } else if (sruRunState.activeEvent?.key === 'heavy') {
        setSruStatus('event-heavy', 'Heavy sulfur cut moving through. Hold ratio and seal level together.');
    } else if (sruRunState.condenserLevel <= 16) {
        setSruStatus('level-low', 'Level dropping. Ease back the drain before blow-through.');
    } else if (sruRunState.condenserLevel >= 80) {
        setSruStatus('level-high', 'Level rising. Open the drain before the seal leg floods.');
    } else if (airUndershoot >= 12) {
        setSruStatus('air-low-hard', 'Air is too low for this sulfur cut. Catch the red target.');
    } else if (sruRunState.recovery < 74) {
        setSruStatus(
            signedAirError > 0 ? 'air-high' : 'air-low',
            signedAirError > 0
                ? 'Air is high for this sulfur cut. Pull back toward the red target.'
                : 'Air is low for this sulfur cut. Bring the slider onto the target.'
        );
    }

    setSruTripTimer('thermal', airUndershoot >= 18, dt);
    setSruTripTimer('emissions', airError >= 24, dt);
    setSruTripTimer('condenser', sruRunState.condenserLevel >= 92, dt);
    setSruTripTimer('levelLow', sruRunState.condenserLevel <= 8, dt);

    if (sruRunState.tripTimers.thermal >= SRU_HEATER_TRIP_SECONDS) {
        finishSruRun('failure', 'Heater Trip', 'Combustion air stayed too low too long and the reaction furnace tripped on low O2.');
        return;
    }
    if (sruRunState.tripTimers.emissions >= SRU_SO2_TRIP_SECONDS) {
        finishSruRun('failure', 'SO2 Excursion', 'The air ratio drifted too far off target and pushed the SRU into an SO2 excursion.');
        return;
    }
    if (sruRunState.tripTimers.levelLow >= SRU_LEVEL_TRIP_SECONDS) {
        finishSruRun('failure', 'Blow Through', 'The drain valve pulled the sulfur leg dry and the unit blew through.');
        return;
    }
    if (sruRunState.tripTimers.condenser >= SRU_LEVEL_TRIP_SECONDS) {
        finishSruRun('failure', 'Overflow', 'Sulfur backed up in the condenser leg until the SRU overflowed.');
        return;
    }

    if (sruRunState.onlineSeconds >= SRU_SHIFT_SECONDS) {
        finishSruRun(
            'success',
            'Shift Complete',
            !state.completedUnits.includes('sru')
                ? 'You completed the SRU shift and added it to your V-804 path.'
                : 'Shift complete. Score is based on air-match quality and sulfur-level control.'
        );
    }
}

function advanceSruFrame(timestamp) {
    if (!sruRunState || activePhaseId !== 'sru') {
        sruGameLoop = null;
        return;
    }

    if (!sruLoopLastTime) sruLoopLastTime = timestamp;
    const deltaMs = Math.min(120, timestamp - sruLoopLastTime);
    sruLoopLastTime = timestamp;

    if (!sruRunState.paused) {
        sruLoopAccumulator += deltaMs;
        while (sruLoopAccumulator >= SRU_SIM_STEP_MS) {
            stepSruLive(SRU_SIM_STEP_MS / 1000 * (easy()?0.75:1));
            sruLoopAccumulator -= SRU_SIM_STEP_MS;
        }
    }

    updateSruUi();
    sruGameLoop = requestAnimationFrame(advanceSruFrame);
}

function startSRU(options = {}) {
    const { skipShowPhase = false } = options;
    scrollGameIntoView();
    if (skipShowPhase || activePhaseId === 'sru') {
        setupSRU();
        return;
    }
    showPhase('sru');
}

function setupSRU() {
    cleanupSRUPhase();

    const root = getEl('sru-root');
    if (!root) return;

    root.innerHTML = buildSruMarkup();
    sruRunState = createSruState();setSruFeedPreset('low');
    bindSruDom(root);
    updateSruUi();
    sruGameLoop = requestAnimationFrame(advanceSruFrame);
}


/* =========================================
 RESET GAME
========================================= */
function resetGame() {book.route=[];saveBook();
    // Clear saved phase, but remember the map!
    const saved = vault.getItem('refineryRunProgress') || '{}';
    let wasMapUnlocked = false;
    if (saved) {
        wasMapUnlocked = JSON.parse(saved).mapUnlocked;
    }
    vault.setItem('refineryRunProgress', JSON.stringify({
        phase: '1',
        product: null,
        mapUnlocked: wasMapUnlocked,
        completedUnits: state.completedUnits,
        gasGradesCompleted: [],
        sruBestScore: state.sruBestScore,
        sruBestTime: state.sruBestTime,
        sruBestRecovered: state.sruBestRecovered
    }));

    physicsEngine.world.gravity.y = 1;
    if (typeof vacTimeouts !== 'undefined') vacTimeouts.forEach(clearTimeout);
    if (typeof vacIntervals !== 'undefined') vacIntervals.forEach(clearInterval);
    if (typeof cokerIntervals !== 'undefined') cokerIntervals.forEach(clearInterval);
    if (typeof fccIntervals !== 'undefined') fccIntervals.forEach(clearInterval);
    if (typeof alkyIntervals !== 'undefined') alkyIntervals.forEach(clearInterval);
    if (window.ulsdToteIntervals) window.ulsdToteIntervals.forEach(clearInterval);
    document.querySelectorAll('.alky-mol, .alky-tar').forEach(e => e.remove());
    // ---------------------------------------------
    clearPhysics('vac-container');
    clearPhysics('crude-tank');
    clearPhysics('gasoline-vat');
    state.phase = 1;
    state.product = null;
    state.clicks = 0;
    state.gasGradesCompleted = [];
    if (typeof desalterTimeouts !== 'undefined') desalterTimeouts.forEach(clearTimeout);
    const oilLvl = getEl('oil-level');
    if (oilLvl) oilLvl.style.height = '0%';

    // Reset the new sloshing volume graphic
    const crudeVol = document.querySelector('.slosh-volume');
    if (crudeVol) crudeVol.style.height = '0%';

    const pBtn = getEl('pump-btn');
    if (pBtn) {
        pBtn.disabled = false;
        pBtn.innerText = "Pump to Refinery! (0/5)";
    }

    const progressContainer = getEl('test-progress-container');
    if (progressContainer) progressContainer.classList.add('hidden');

    const progress = getEl('test-progress');
    if (progress) progress.style.width = '0%';

    const result = getEl('test-result');
    if (result) result.classList.add('hidden');

    const testBtn = getEl('test-btn');
    if (testBtn) testBtn.disabled = false;

    // Hide game map on restart
    const gameMap = getEl('game-map');
    cancelFunFactFlow();

    // Cancel confetti animation
    if (confettiRAF) {
        cancelAnimationFrame(confettiRAF);
        confettiRAF = null;
    }
    const canvas = getEl('confetti-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    showPhase('1');
}
/* =========================================
   INITIALIZATION & AUTO-LOAD
========================================= */
function loadGame() {
    const saved = vault.getItem('refineryRunProgress') || '{}';

    pendingResume = null;

    if (saved) {
        try {
            const progress = JSON.parse(saved);

            // Preserve the map unlocked behavior exactly as you have it
            if (progress.mapUnlocked || progress.phase==='finale' ||
                (Array.isArray(progress.completedUnits) && progress.completedUnits.includes('logistics')) ||
                book.trips.some(key=>orders.some(order=>order[0]===key))) {
                const gameMap = getEl('game-map');
                if (gameMap) gameMap.classList.remove('hidden');
            }

            // Restore V-804 progress
            if (Array.isArray(progress.completedUnits)) {
                state.completedUnits = [...new Set(progress.completedUnits.filter(id=>V804_UNITS.some(u=>u.id===id)))];
            }
            if (Array.isArray(progress.gasGradesCompleted)) {
                state.gasGradesCompleted = [...new Set(progress.gasGradesCompleted.filter(k=>Object.hasOwn(GAS_PRODUCTS,k)))];state.gasGradesCompleted.forEach(k=>collect('grades',k));
            }
            if (Number.isFinite(progress.sruBestScore)) {
                state.sruBestScore = progress.sruBestScore;
            }
            if (Number.isFinite(progress.sruBestTime)) {
                state.sruBestTime = progress.sruBestTime;
            }
            if (Number.isFinite(progress.sruBestRecovered)) {
                state.sruBestRecovered = progress.sruBestRecovered;
            }
            updateMapUI();

            // V-804 print handler
            const printBtn = getEl('v804-print-btn');

            if(printBtn)printBtn.onclick=certificate50;
            // Stash the resume point, but DO NOT jump yet
            pendingResume = {
                phase: getPhaseScreen(progress.phase) ? progress.phase : null,
                product: Object.hasOwn(products,progress.product)?progress.product:progress.phase==='4'?'gasoline':null
            };
        } catch (e) {
            console.warn("Save file corrupted, starting fresh.");
        }
    }

    // Always re-enter at splash, without overwriting the saved resume point
    suppressAutosave = true;
    showPhase('0', { skipSave: true });
    suppressAutosave = false;
}

boot();
loadGame();
/* =========================================
   BONUS: PUMP SWAP MINIGAME LOGIC
========================================= */
let pumpState = {
    A: { suction: true, motor: true, discharge: true },
    B: { suction: false, motor: false, discharge: false },
    vibration: 10,
    deadheadTimer: 0,
    lastTickAt: 0,
    routeProduct: DEFAULT_PUMP_SWAP_ROUTE.product,
    nextPhase: DEFAULT_PUMP_SWAP_ROUTE.nextPhase,
    failureType: null
};

const PUMP_VIBRATION_START = 10;
const PUMP_VIBRATION_RISE_PER_SECOND = 1.6;
const PUMP_VIBRATION_MILD_SHAKE = 48;
const PUMP_VIBRATION_HARD_SHAKE = 78;
const PUMP_VIBRATION_MAX = 100;
const PUMP_DEADHEAD_LIMIT = 9;
const pumpComponentMeta = {
    suction: { onText: 'Open', offText: 'Closed' },
    motor: { onText: 'Running', offText: 'Stopped' },
    discharge: { onText: 'Open', offText: 'Closed' }
};
const pumpUi = {
    flowBar: getEl('pump-flow-bar'),
    flowStatus: getEl('pump-flow-status'),
    feedback: getEl('pump-feedback-panel'),
    feedbackTitle: getEl('pump-feedback-title'),
    feedbackBody: getEl('pump-feedback-body'),
    retryButton: getEl('pump-retry-btn'),
    vibrationBar: getEl('pump-a-vib-bar'),
    vibrationText: getEl('pump-a-vib-text'),
    bStateText: getEl('pump-b-state-text'),
    skid: getEl('pump-skid'),
    headerLines: {
        suction: getEl('pump-header-suction-line'),
        discharge: getEl('pump-header-discharge-line')
    },
    overlay: getEl('pump-procedure-overlay'),
    pumps: {
        A: {
            container: getEl('pump-a-container'),
            badge: getEl('pump-a-badge'),
            body: getEl('pump-a-pump-body'),
            lines: {
                suction: getEl('pump-a-suction-line'),
                discharge: getEl('pump-a-discharge-line')
            },
            controls: {
                suction: { button: getEl('btn-a-suction'), state: getEl('pump-a-suction-state') },
                motor: { button: getEl('btn-a-motor'), state: getEl('pump-a-motor-state') },
                discharge: { button: getEl('btn-a-discharge'), state: getEl('pump-a-discharge-state') }
            }
        },
        B: {
            container: getEl('pump-b-container'),
            badge: getEl('pump-b-badge'),
            body: getEl('pump-b-pump-body'),
            lines: {
                suction: getEl('pump-b-suction-line'),
                discharge: getEl('pump-b-discharge-line')
            },
            controls: {
                suction: { button: getEl('btn-b-suction'), state: getEl('pump-b-suction-state') },
                motor: { button: getEl('btn-b-motor'), state: getEl('pump-b-motor-state') },
                discharge: { button: getEl('btn-b-discharge'), state: getEl('pump-b-discharge-state') }
            }
        }
    }
};
var pumpGameLoop = null;

if (pumpUi.overlay) {
    pumpUi.overlay.addEventListener('pointerdown', (event) => {
        if (event.target === pumpUi.overlay) {
            closePumpProcedurePopup();
        }
    });
}

function createPumpState(routeContext = DEFAULT_PUMP_SWAP_ROUTE) {
    return {
        A: { suction: true, motor: true, discharge: true },
        B: { suction: false, motor: false, discharge: false },
        vibration: PUMP_VIBRATION_START,
        deadheadTimer: 0,
        lastTickAt: 0,
        routeProduct: routeContext.product,
        nextPhase: routeContext.nextPhase,
        failureType: null
    };
}

function getPumpFlow(pumpId) {
    const pump = pumpState[pumpId];
    return pump.motor && pump.suction && pump.discharge;
}

function isPumpSpinning(pumpId) {
    const pump = pumpState[pumpId];
    return pump.motor && pump.suction;
}

function setPumpFeedback(title, message, tone = 'info') {
    if (!pumpUi.feedback) return;
    pumpUi.feedback.className = `pump-feedback-panel pump-feedback-panel--${tone}`;
    if (pumpUi.feedbackTitle) pumpUi.feedbackTitle.textContent = title;
    if (pumpUi.feedbackBody) pumpUi.feedbackBody.textContent = message;
}

function setPumpBadge(badgeEl, message, modifier = '') {
    if (!badgeEl) return;
    badgeEl.className = modifier
        ? `pump-train-badge pump-train-badge--${modifier}`
        : 'pump-train-badge';
    badgeEl.textContent = message;
}

function setPumpLineState(lineEl, mode = 'idle') {
    if (!lineEl) return;
    lineEl.classList.remove('is-primed', 'is-flowing', 'is-warning');
    if (mode === 'primed') {
        lineEl.classList.add('is-primed');
    } else if (mode === 'flowing') {
        lineEl.classList.add('is-primed', 'is-flowing');
    } else if (mode === 'warning') {
        lineEl.classList.add('is-primed', 'is-flowing', 'is-warning');
    }
}

function setPumpToggleState(pumpId, component, isOn) {
    const control = pumpUi.pumps[pumpId]?.controls[component];
    const meta = pumpComponentMeta[component];
    if (!control || !meta) return;

    control.button.classList.toggle('is-on', isOn);
    control.button.classList.toggle('is-off', !isOn);
    control.button.setAttribute('aria-pressed', String(isOn));
    control.state.textContent = isOn ? meta.onText : meta.offText;
}

function getStandbyReadinessText() {
    if (getPumpFlow('B')) return 'Carrying feed to the tower';
    if (pumpState.B.motor && pumpState.B.suction && !pumpState.B.discharge) return 'Spinning up on closed discharge';
    if (pumpState.B.suction && !pumpState.B.motor) return 'Flooded and ready to start';
    if (pumpState.B.discharge && !pumpState.B.motor) return 'Discharge open with motor stopped';
    return 'Ready but isolated';
}

function updatePumpTrainVisuals(pumpId, flow, spinning, warning) {
    const refs = pumpUi.pumps[pumpId];
    if (!refs) return;

    const isolated = !pumpState[pumpId].suction && !pumpState[pumpId].motor && !pumpState[pumpId].discharge;
    const primed = pumpState[pumpId].suction && !spinning;

    refs.container.classList.toggle('pump-train--running', flow);
    refs.container.classList.toggle('pump-train--primed', primed);
    refs.container.classList.toggle('pump-train--warning', warning);
    refs.container.classList.toggle('pump-train--isolated', isolated);

    refs.body.classList.toggle('is-primed', pumpState[pumpId].suction);
    refs.body.classList.toggle('is-spinning', spinning);
    refs.body.classList.toggle('is-flowing', flow);
    refs.body.classList.toggle('is-warning', warning);
}

function updatePumpUI() {
    const flowA = getPumpFlow('A');
    const flowB = getPumpFlow('B');
    const spinningA = isPumpSpinning('A');
    const spinningB = isPumpSpinning('B');
    const severeVibration = pumpState.vibration >= PUMP_VIBRATION_HARD_SHAKE;
    const dualFlow = flowA && flowB;
    const feedLost = pumpState.failureType === 'feed-loss';
    const pumpAFailed = pumpState.failureType === 'pump-a-failed'
        || pumpState.failureType === 'pump-a-reverse-flow'
        || pumpState.failureType === 'pump-a-cavitation-safe';
    const pumpBFailed = pumpState.failureType === 'pump-b-deadhead'
        || pumpState.failureType === 'pump-b-dry-start'
        || pumpState.failureType === 'pump-b-reverse-flow';
    const aStarved = pumpState.failureType === 'pump-a-cavitation';

    setPumpToggleState('A', 'suction', pumpState.A.suction);
    setPumpToggleState('A', 'motor', pumpState.A.motor);
    setPumpToggleState('A', 'discharge', pumpState.A.discharge);
    setPumpToggleState('B', 'suction', pumpState.B.suction);
    setPumpToggleState('B', 'motor', pumpState.B.motor);
    setPumpToggleState('B', 'discharge', pumpState.B.discharge);

    if (pumpUi.vibrationBar) {
        pumpUi.vibrationBar.style.width = `${Math.max(0, Math.min(pumpState.vibration, 100))}%`;
        if (pumpState.vibration < PUMP_VIBRATION_MILD_SHAKE) {
            pumpUi.vibrationBar.style.background = 'linear-gradient(90deg, #facc15, #fb923c)';
        } else if (pumpState.vibration < PUMP_VIBRATION_HARD_SHAKE) {
            pumpUi.vibrationBar.style.background = 'linear-gradient(90deg, #fb923c, #ef4444)';
        } else {
            pumpUi.vibrationBar.style.background = 'linear-gradient(90deg, #ef4444, #991b1b)';
        }
    }
    if (pumpUi.vibrationText) {
        pumpUi.vibrationText.textContent = `${Math.round(pumpState.vibration)}%`;
    }
    if (pumpUi.bStateText) {
        pumpUi.bStateText.textContent = getStandbyReadinessText();
    }

    if (pumpUi.flowBar) {
        pumpUi.flowBar.classList.remove('is-warning', 'is-danger');
        if (dualFlow) {
            pumpUi.flowBar.style.width = '100%';
            pumpUi.flowBar.classList.add('is-warning');
        } else if (flowA || flowB) {
            pumpUi.flowBar.style.width = '100%';
        } else {
            pumpUi.flowBar.style.width = '0%';
            pumpUi.flowBar.classList.add('is-danger');
        }
    }
    if (pumpUi.flowStatus) {
        pumpUi.flowStatus.className = 'pump-flow-status';
        if (dualFlow) {
            pumpUi.flowStatus.classList.add('is-warning');
            pumpUi.flowStatus.textContent = 'Flow surging';
        } else if (flowA || flowB) {
            pumpUi.flowStatus.textContent = 'Flow stable';
        } else {
            pumpUi.flowStatus.classList.add('is-danger');
            pumpUi.flowStatus.textContent = 'No feed to unit';
        }
    }

    setPumpLineState(
        pumpUi.headerLines.suction,
        flowA || flowB || spinningA || spinningB ? 'flowing' : (pumpState.A.suction || pumpState.B.suction ? 'primed' : 'idle')
    );
    setPumpLineState(
        pumpUi.headerLines.discharge,
        dualFlow ? 'warning' : (flowA || flowB ? 'flowing' : 'idle')
    );
    setPumpLineState(
        pumpUi.pumps.A.lines.suction,
        spinningA ? 'flowing' : (pumpState.A.suction ? 'primed' : 'idle')
    );
    setPumpLineState(
        pumpUi.pumps.A.lines.discharge,
        dualFlow && flowA ? 'warning' : (flowA ? 'flowing' : 'idle')
    );
    setPumpLineState(
        pumpUi.pumps.B.lines.suction,
        spinningB ? 'flowing' : (pumpState.B.suction ? 'primed' : 'idle')
    );
    setPumpLineState(
        pumpUi.pumps.B.lines.discharge,
        dualFlow && flowB ? 'warning' : (flowB ? 'flowing' : 'idle')
    );

    updatePumpTrainVisuals('A', flowA, spinningA, severeVibration);
    updatePumpTrainVisuals('B', flowB, spinningB, pumpState.deadheadTimer > 0 || pumpBFailed);

    if (pumpUi.pumps.A.container) {
        pumpUi.pumps.A.container.classList.toggle('pump-train--mild-shake', pumpState.A.motor && pumpState.vibration >= PUMP_VIBRATION_MILD_SHAKE && pumpState.vibration < PUMP_VIBRATION_HARD_SHAKE);
        pumpUi.pumps.A.container.classList.toggle('violent-shake', pumpState.A.motor && pumpState.vibration >= PUMP_VIBRATION_HARD_SHAKE);
        pumpUi.pumps.A.container.classList.toggle('pump-train--failed', pumpAFailed);
        pumpUi.pumps.A.container.classList.toggle('pump-train--starved', aStarved);
    }
    if (pumpUi.pumps.B.container) {
        pumpUi.pumps.B.container.classList.toggle('pump-train--failed', pumpBFailed);
    }
    if (pumpUi.pumps.A.body) {
        pumpUi.pumps.A.body.classList.toggle('is-failed', pumpAFailed);
    }
    if (pumpUi.pumps.B.body) {
        pumpUi.pumps.B.body.classList.toggle('is-failed', pumpBFailed);
    }
    if (pumpUi.skid) {
        pumpUi.skid.classList.toggle('is-feed-lost', feedLost);
    }

    if (!pumpState.A.motor && !pumpState.A.suction && !pumpState.A.discharge) {
        setPumpBadge(pumpUi.pumps.A.badge, 'Game complete');
    } else if (pumpAFailed) {
        setPumpBadge(pumpUi.pumps.A.badge, 'Pump failed', 'alarm');
    } else if (aStarved) {
        setPumpBadge(pumpUi.pumps.A.badge, 'Lost suction', 'warning');
    } else if (severeVibration) {
        setPumpBadge(pumpUi.pumps.A.badge, 'Severe vibration', 'alarm');
    } else if (flowA) {
        setPumpBadge(pumpUi.pumps.A.badge, 'Primary online', 'alarm');
    } else {
        setPumpBadge(pumpUi.pumps.A.badge, 'Being isolated', 'warning');
    }

    if (flowB) {
        setPumpBadge(pumpUi.pumps.B.badge, 'Standby online', 'running');
    } else if (pumpBFailed) {
        setPumpBadge(pumpUi.pumps.B.badge, 'Pump failed', 'alarm');
    } else if (pumpState.B.motor && pumpState.B.suction && !pumpState.B.discharge) {
        setPumpBadge(pumpUi.pumps.B.badge, 'Spinning up', 'warning');
    } else if (pumpState.B.suction) {
        setPumpBadge(pumpUi.pumps.B.badge, 'Flooded and ready', 'primed');
    } else {
        setPumpBadge(pumpUi.pumps.B.badge, 'Standby isolated');
    }
}

function initializePumpSwapSession() {
    clearPhaseTasks('pump-swap');

    pumpState = createPumpState(pumpSwapRouteContext);
    state.product = pumpSwapRouteContext.product || DEFAULT_PUMP_SWAP_ROUTE.product;
    closePumpProcedurePopup();

    window.requestAnimationFrame(()=>{if(showSteps44||easy())guidePump();else all(".pump-toggle").forEach(b=>b.classList.remove("guide"))});if (pumpUi.retryButton) {
        pumpUi.retryButton.classList.add('hidden');
    }

    setPumpFeedback('Control room', 'Pump A is vibrating. Fill Pump B before starting it.', 'info');
    updatePumpUI();

    if (pumpGameLoop) {
        clearInterval(pumpGameLoop);
    }
    pumpState.lastTickAt = performance.now();
    pumpGameLoop = registerPhaseInterval('pump-swap', () => pumpSystemTick(performance.now()), 250);
}

function startPumpSwap(options = {}) {
    const {
        skipShowPhase = false,
        product = pumpSwapRouteContext.product || DEFAULT_PUMP_SWAP_ROUTE.product,
        nextPhase = pumpSwapRouteContext.nextPhase || DEFAULT_PUMP_SWAP_ROUTE.nextPhase
    } = options;

    pumpSwapRouteContext = { product, nextPhase };
    state.product = product;
    physicsEngine.world.gravity.y = 1;
    cancelFunFactFlow();
    scrollGameIntoView();

    if (skipShowPhase || activePhaseId === 'pump-swap') {
        initializePumpSwapSession();
        return;
    }

    showPhase('pump-swap');
}

function togglePumpComponent(pumpId, component) {
    if (!pumpGameLoop) return;

    pumpState[pumpId][component] = !pumpState[pumpId][component];

    let feedbackMsg = '';
    let feedbackTone = 'info';

    if (component === 'suction' && pumpState[pumpId].suction) {
        feedbackMsg = `Pump ${pumpId} suction opened. The casing can now flood with liquid.`;
    } else if (component === 'suction') {
        feedbackMsg = `Pump ${pumpId} suction closed. The pump is isolated from its source.`;
    } else if (component === 'motor' && pumpState[pumpId].motor) {
        feedbackMsg = `Pump ${pumpId} motor started.`;
    } else if (component === 'motor') {
        feedbackMsg = `Pump ${pumpId} motor stopped.`;
    } else if (component === 'discharge' && pumpState[pumpId].discharge) {
        feedbackMsg = `Pump ${pumpId} discharge opened. Flow can now reach the fractionator header.`;
    } else {
        feedbackMsg = `Pump ${pumpId} discharge closed. The train is cut off from the unit header.`;
    }

    if (pumpId === 'B' && component === 'discharge' && pumpState.B.discharge && !pumpState.B.motor) {
        feedbackMsg = 'Pump B discharge is open with the motor stopped. Start the motor or close the valve to avoid reverse flow.';
        feedbackTone = 'warning';
    }

    setPumpFeedback('Operator Action', feedbackMsg, feedbackTone);
    updatePumpUI();
    evaluatePumpRules();
    if(easy()||showSteps44)guidePump();
}

function evaluatePumpRules() {
    const flowB = getPumpFlow('B');

    if (pumpState.B.motor && !pumpState.B.suction) {
        endPumpGame(false, 'pump-b-dry-start', 'Pump B seal failure', 'You started Pump B dry before opening its suction valve. The standby pump is damaged and unavailable.');
        return;
    }

    if (!pumpState.A.motor && pumpState.A.suction && pumpState.A.discharge) {
        endPumpGame(false, 'pump-a-reverse-flow', 'Pump A reverse flowed', 'Pump A was stopped with both valves open. Header pressure spun the idle pump backward and damaged it.');
        return;
    }

    if (!pumpState.B.motor && pumpState.B.suction && pumpState.B.discharge) {
        endPumpGame(false, 'pump-b-reverse-flow', 'Pump B reverse flowed', 'Pump B was stopped with both valves open. Flow reversed through the idle pump and damaged it.');
        return;
    }

    if (pumpState.A.motor && !pumpState.A.suction) {
        if (flowB) {
            endPumpGame(false, 'pump-a-cavitation-safe', 'Pump A damaged during isolation', 'Pump B kept the unit online, but Pump A was still running when you closed its suction. The idle train cavitated and was damaged.');
        } else {
            endPumpGame(false, 'pump-a-cavitation', 'Pump A lost suction', 'Pump A was still running when its suction valve was closed. Feed collapsed and the unit became unstable.');
        }
        return;
    }

    const flowA = getPumpFlow('A');

    if (!flowA && !flowB) {
        endPumpGame(false, 'feed-loss', 'Unit lost feed', 'Neither pump is sending liquid to the fractionator. The feed header is empty and the unit has tripped.');
        return;
    }

    if (!pumpState.A.motor && !pumpState.A.suction && !pumpState.A.discharge &&
        pumpState.B.motor && pumpState.B.suction && pumpState.B.discharge) {
        endPumpGame(true, 'success', 'Pump swap complete', 'Pump B took over without interrupting the feed. The tower kept getting oil while Pump A stopped.');
    }
}

function pumpSystemTick(now = performance.now()) {
    const elapsedSeconds = (easy()?0.55:1)*Math.max(0.15, Math.min((now - pumpState.lastTickAt) / 1000 || 0.25, 0.35));
    pumpState.lastTickAt = now;

    if (pumpState.A.motor) {
        pumpState.vibration = Math.min(PUMP_VIBRATION_MAX, pumpState.vibration + elapsedSeconds * PUMP_VIBRATION_RISE_PER_SECOND);
        if (pumpState.vibration >= PUMP_VIBRATION_MAX) {
            updatePumpUI();
            endPumpGame(false, 'pump-a-failed', 'Pump A failed', 'Pump A vibration was left unchecked until the bearings failed. This train is now down.');
            return;
        }
    } else {
        pumpState.vibration = Math.max(0, pumpState.vibration - elapsedSeconds * 18);
    }

    if (pumpState.B.motor && pumpState.B.suction && !pumpState.B.discharge) {
        pumpState.deadheadTimer += elapsedSeconds;
        const secondsLeft = Math.max(0, Math.ceil(PUMP_DEADHEAD_LIMIT - pumpState.deadheadTimer));
        setPumpFeedback('Warning', `Pump B is deadheading against a closed discharge. Open the discharge valve within ${secondsLeft}s.`, 'warning');

        if (pumpState.deadheadTimer >= PUMP_DEADHEAD_LIMIT) {
            updatePumpUI();
            endPumpGame(false, 'pump-b-deadhead', 'Pump B overheated', 'Pump B stayed deadheaded too long. The liquid boiled in the casing and the standby pump failed.');
            return;
        }
    } else {
        pumpState.deadheadTimer = 0;

        if (pumpState.A.motor && pumpState.vibration >= PUMP_VIBRATION_HARD_SHAKE && !getPumpFlow('B')) {
            setPumpFeedback('Critical vibration', 'Pump A is near failure. Bring Pump B online and isolate the damaged pump.', 'warning');
        }
    }

    updatePumpUI();
}

function endPumpGame(isWin, failureType, title, detail) {
    clearInterval(pumpGameLoop);
    pumpGameLoop = null;
    pumpState.lastTickAt = 0;
    pumpState.failureType = isWin ? null : failureType;

    if(!isWin) coach(); if (pumpUi.retryButton) {
        pumpUi.retryButton.classList.toggle('hidden', isWin);
    }

    if (pumpUi.pumps.A.container) {
        pumpUi.pumps.A.container.classList.remove('pump-train--mild-shake', 'violent-shake');
    }

    updatePumpUI();
    setPumpFeedback(title, detail, isWin ? 'success' : 'error');

    if (isWin) {
        markUnitComplete('pump-swap');

        registerPhaseTimeout('pump-swap', () => {
            showFunFact('pump_swap', () => {
                state.product = pumpState.routeProduct || pumpSwapRouteContext.product || DEFAULT_PUMP_SWAP_ROUTE.product;
                showPhase(pumpState.nextPhase || pumpSwapRouteContext.nextPhase || DEFAULT_PUMP_SWAP_ROUTE.nextPhase);
            });
        }, 3000);
    }
}

function showPumpProcedurePopup() {freeze(true);showSteps44=true;guidePump();
    if (pumpUi.overlay) {
        pumpUi.overlay.classList.add('is-open');pumpUi.overlay.querySelector('button')?.focus({preventScroll:true});
    }
}

function closePumpProcedurePopup() {if(!$("panel").open)freeze(false);
    if (pumpUi.overlay) {
        const wasOpen=pumpUi.overlay.classList.contains('is-open');
        pumpUi.overlay.classList.remove('is-open');
        if(wasOpen&&showSteps44){
          $('pump-procedure-btn').focus({preventScroll:true});scheduleFit();
        }
    }
}

function getSmokeSnapshot() {
    return {
        phase: state.phase,
        activeScreens: Array.from(document.querySelectorAll('.screen.active')).map(node => node.id),
        sulfurAtoms: document.querySelectorAll('#sulfur-container .physics-body').length,
        vacuumAir: document.querySelectorAll('#vac-container .air-molecule').length,
        pumpLoopActive: Boolean(pumpGameLoop),
        mapLocked: mapJumpLocked,
        factBrowserActive: factBrowserState.active
    };
}

function getTuningSnapshot() {
    return {
        desalter: DESALTER_TUNING,
        hydrotreating: HYDROTREATING_TUNING,
        factsBrowserCount: getFactBrowserEntries().length
    };
}

async function runSmokeSuite() {
    const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    const results = [];
    const record = (name, pass) => {
        const snapshot = getSmokeSnapshot();
        results.push({ name, pass, snapshot });
        debugAssert(pass, name, snapshot);
    };

    showPhase('1', { skipSave: true });
    await wait(900);
    record('Only one screen is active after boot.', document.querySelectorAll('.screen.active').length === 1);

    state.product = 'lpg';
    showPhase('3', { skipSave: true });
    await wait(1200);
    record('Hydrotreating spawns sulfur atoms after activation.', document.querySelectorAll('#sulfur-container .physics-body').length === 7);

    showPhase('vac', { skipSave: true });
    await wait(1200);
    record('Vacuum tower spawns air molecules after activation.', document.querySelectorAll('#vac-container .air-molecule').length > 0);

    state.product = 'jetfuel';
    startPumpSwap({ product: 'jetfuel', nextPhase: '3' });
    await wait(900);
    record('Pump swap becomes the only active screen.', document.querySelectorAll('.screen.active').length === 1 && getPhaseScreen('pump-swap')?.classList.contains('active'));

    return results;
}

if (ENABLE_RUNTIME_ASSERTS && /[?&]smokeTest=1(?:&|$)/i.test(window.location.search)) {
    registerPhaseTimeout(activePhaseId, () => {
        runSmokeSuite().then(results => {
            console.table(results.map(result => ({
                test: result.name,
                pass: result.pass,
                phase: result.snapshot.phase,
                activeScreens: result.snapshot.activeScreens.join(', ')
            })));
        });
    }, 900);
}

/* =========================================
   EXPOSE PUBLIC API (single namespace)
========================================= */
window.Game = {
    erase:()=>{vault.removeItem("refineryRunProgress");vault.removeItem("run3")},
    showPhase,
    startOrResume,
    openFactsBrowser,
    nextFact,
    previousFact,
    closeFactsBrowser,
    mapJump,
    goToDistillation,
    chooseProduct,
    chooseCokerProduct,
    startPumpSwap,
    startPipeXray,
    startSRU,
    startProcessing,
    routeToGasoline,
    chooseVacPath,
    chooseLogistics,
    resetGame,
    addLiquid,
    addDieselDrop,
    runLabTest,
    renderJetCOA,
    setupULSDTreatmentHandlers,
    calculateBlend,
    evaluateGasBlend,
    markUnitComplete,
    updateMapUI,
    showGasRecipePopup,
    startPumpSwap,
    togglePumpComponent,
    showPumpProcedurePopup,
    closePumpProcedurePopup,
    setupPipeXray,
    setXrayTool,
    __debug: {
        runSmokeSuite,
        getSmokeSnapshot,
        getTuningSnapshot,
        getFactBrowserEntries: () => getFactBrowserEntries().map(({ key, emoji, text }) => ({ key, emoji, text })),
        isStaging: IS_STAGING_PATH,
        assertsEnabled: ENABLE_RUNTIME_ASSERTS
    }
};
// Bonus shifts are independent of the V-804 run and its saved routes.
const bay=document.createElement('div');bay.id='b45';bay.hidden=true;$('panel').append(bay);
function drawExtras46(){
 $('extras46')?.remove();
 const box=document.createElement('div');box.id='extras46';
 box.innerHTML='<h3>Bonus units · '+bonusCount45()+'/4 ★</h3><div>'+[0,1,3,4].map(i=>button45('go'+i,art45(i)+(score45()[i]?'✓ ':'')+labs45[i][0])).join('')+'</div>';
 $('game-map').querySelector('.map-grid').after(box);
 box.onclick=e=>{const btn=e.target.closest('button');if(!btn)return;
 hard45=book.mode==='engineer';bay.open=true;bay.hidden=false;$('panel').classList.add('playing46');$('panel').scrollTop=0;start45(+btn.dataset.do.slice(2))};
}
const labs45=[
 ['Heat recovery','Link hot and cold streams','Tap a hot stream, then a blue one. A connected pair can swap partners. Try Hint for one move.','Heat can cross a metal wall while hot oil and cold oil stay apart.','In a counterflow exchanger, the streams travel in opposite directions. The coldest feed meets the coolest part of the hot stream. That keeps heat moving along the exchanger. Recovering 5 MMBtu/h for 8 hours saves 40 million Btu of heating duty.'],
 ['Wastewater','Clean the water','Move one square at a time. Eat every drop without crossing your trail. Reach O₂ to refill. Undo backs up.','Bacteria break down some oil left in the water. Filters catch tiny particles.','Bacteria that use oxygen gather into tiny clumps called flocs. The clumps settle in a quiet tank. Some go back to the aeration tank, carrying a ready supply of microbes to the next batch of wastewater.'],
 null,
 ['Control room','Respond to alarms','Tap P1 first. Acknowledge it and move the gold setpoint into the green band. Wait for the blue reading to settle, then tap Check.','Acknowledging an alarm tells your team you saw it. The reading still needs attention.','One sensor can trigger dozens of alarms if its reading keeps crossing the same limit. Operators call that chatter. A trend graph can reveal that all those messages came from one reading moving back and forth.'],
 ['Dock scheduling','Plan four days at the port','Tap a ship and its first half day, or drag it there. Each box is a morning or afternoon. Fit the entire stay inside the ship’s window. Tap a booked ship to move it.','The first ship to arrive can be the second one to load.','A loaded ship sits deeper in the water. At a shallow port it may need high tide to leave. Giving that ship the berth first can save hours of waiting. The fee for exceeding the time allowed under a charter is called demurrage.']
];
let level45=-1, hard45=false, b={}, drag45=null, suppress45=0, action45=()=>{}, layout45=0;
const score45=()=>book.bonus45?.[book.mode]||[];
function bonusCount45(){return [0,1,3,4].filter(i=>score45()[i]).length}
const button45=(key,label,cls='',attr='')=>'<button type="button" class="'+cls+'" data-do="'+key+'" '+attr+'>'+label+'</button>';
const svg45=(body,box='0 0 96 72')=>'<svg aria-hidden="true" viewBox="'+box+'">'+body+'</svg>';
function art45(i){
 const art=[
 '<path stroke="#ff7251" d="M4 16H70Q90 16 90 35T70 54H51"/><path stroke="#54dfff" d="M92 63H22Q6 63 6 47T22 31H40"/><rect x="32" y="9" width="34" height="53" rx="7" fill="#ffb645" stroke="#f7f4db" stroke-width="3"/><path d="M39 18L59 26L39 34L59 42L39 51" stroke="#8d4525" stroke-width="5"/>',
 '<path d="M47 4Q15 40 23 53A27 27 0 0 0 73 53Q79 41 47 4Z" fill="#32c7f4" stroke="#a8efff" stroke-width="4"/><path stroke="white" stroke-width="5" d="M34 41Q27 53 41 58M76 9V23M69 16H83"/>',
 '<g stroke="#d6f6ff" stroke-width="3"><rect x="8" y="22" width="35" height="43" rx="7" fill="#cf6e36"/><rect x="49" y="9" width="38" height="56" rx="7" fill="#fbbd46"/><path d="M9 33H42M9 54H42M50 21H86M50 54H86"/><path d="M68 26Q49 48 68 49Q86 48 68 26Z" fill="#183650" stroke="none"/></g>',
 '<rect x="7" y="8" width="82" height="47" rx="7" stroke="#bddaf2" stroke-width="5" fill="#0b233e"/><path stroke="#57efc2" stroke-width="5" d="M14 35H28L36 19L45 44L57 26L64 35H80"/><path stroke="#bddaf2" d="M48 56V65M33 65H63"/><circle cx="82" cy="12" r="9" fill="#ff7752" stroke="none"/>',
 '<path d="M13 42V22H22V12H35V42M44 42V27H81V42" fill="#fff" stroke="#beeaf7" stroke-width="3"/><path d="M4 38H92L75 59H19Z" fill="#ff7853" stroke="#ffd294" stroke-width="3"/><path d="M6 65Q16 60 26 65T46 65T66 65T86 65" stroke="#53dfff" stroke-width="6"/>'
 ];return svg45('<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="9">'+art[i]+'</g>');
}
function size45(){
 {
 if(!bay.open)return;
 const f=bay.firstElementChild;f.style.zoom=1;
 const wide=(bay.clientWidth>bay.clientHeight&&bay.clientWidth>530)||bay.clientWidth>900;
 f.classList.toggle('wide45',wide);
 f.style.width=(wide?Math.min(980,Math.max(740,bay.clientWidth-16)):Math.min(470,Math.max(340,bay.clientWidth-12)))+'px';
 const scale=Math.min(innerWidth>=1100?Math.min(1.5,innerHeight/800):1,(bay.clientWidth-8)/f.offsetWidth,(bay.clientHeight-8)/f.offsetHeight);
 f.style.zoom=Math.max(.73,scale);
 bay.scrollTop=0;if(level45===0)draw45();
 }
}
window.addEventListener('resize',size45);
function frame45(content){
 const focus=bay.querySelector(':focus')?.dataset.do;
 bay.innerHTML='<div class="wrap45"><header>'+button45(level45<0?'exit':'hub',level45<0?'× Close':'‹ Map')+'<b>'+(hard45?'Engineer':'Explorer')+' · '+bonusCount45()+'/4 ★</b>'+button45('read','<span aria-hidden="true">🔊</span> Listen')+'</header>'+content+'</div>';
 if(level45>=0){
   const badge=bay.querySelector('header b');
   const status=document.createElement('button');status.dataset.do='status524';
   status.setAttribute('aria-label','Read live game status using the device voice');
   status.append(badge.cloneNode(true),document.createElement('br'),'🔊 Status');
   badge.replaceWith(status);
 }
 let next=all('button',bay).find(x=>x.dataset.do===focus&&!x.disabled);
 (next||bay.querySelector('header button')).focus({preventScroll:true});size45();
}
function hub45(){swim47=null;
 stop520();drag45=null;bay.open=false;bay.hidden=true;bay.innerHTML='';$('panel').classList.remove('playing46');drawExtras46();
 $('game-map').querySelector('.medals50')?.remove();$('extras46').insertAdjacentHTML('afterend',level50());
 const dest=$('extras46').querySelector('[data-do=go'+level45+']');dest.focus({preventScroll:true});dest.scrollIntoView({block:'center'});
}
function start45(i){swim47=null;track('bonus_start',{unit_id:['heat','water','','control','dock'][i]});
 level45=i;b={msg:'',pick:-1,links:[],phase:0,items:[],rot:[1,1,2,1,1,3,0,1,1],values:hard45?[1,9,2]:[2,8],ack:false,rate:2,eco:0,slots:[]};
 stop520();paint45();
}
function win45(summary){track('bonus_complete',{unit_id:['heat','water','','control','dock'][level45]});
 book.bonus45=book.bonus45||{};const a=score45().slice();a[level45]=true;book.bonus45[book.mode]=a;saveBook();
 b.won=summary;b.long=hard45;tone(770);paint45();celebrate50();
}
function paint45(){
 const [name,sub,tips,fact,more]=labs45[level45];
 if(b.won){
 frame45('<div class="hub45 won45"><section>'+(b.harbor||art45(level45))+'<h2>★ '+name+'</h2><p>'+b.won+'</p></section><div class="card45"><strong>'+fact+'</strong>'+(b.long?'<p>'+more+'</p>':'')+button45('more',b.long?'Show less':'Read more','soft45')+'<div class="row45">'+button45('reset','Replay','soft45')+button45('hub','Return to map','gold45')+'</div></div></div>');return;
 }
 const [board,goal,tools,hint]=[heat45,water45,null,control45,dock45][level45]();
 const apply518=action45;
 action45=k=>{b.warning='';apply518(k)};
 const alert=b.warning;
 frame45('<div class="play45 '+(alert?'warn518 ':'')+(level45===3?'operator518':'')+'"><section><h2>'+name+'</h2><p>'+goal+'</p></section><div class="board45">'+board+'</div><div class="foot45"><div role="'+(alert?'alert':'status')+'" class="hint45">'+(alert?'<b>⚠ '+alert+'</b> ':'')+(b.msg||hint)+'</div>'+tools+'<div class="row45">'+button45('reset',alert?'↻ Reset':'Reset','soft45')+button45('help','How to play','soft45')+'</div></div></div>');
 
}

bay.onclick=e=>{
 const el=e.target.closest('[data-do]');if(!el||el.disabled||e.detail&&performance.now()<suppress45&&el.dataset.drag!=null)return;
 const k=el.dataset.do;
 if(el.closest('.pond47')&&e.detail)return;if(k==='read'){say(b.won?labs45[level45][3]+(b.long?' '+labs45[level45][4]:''):(level45===1&&b.phase===2?'Turn each pipe until the blue water reaches the next tile. Follow the zigzag to OUT.':labs45[level45][0]+'. '+labs45[level45][2]));return}
 if(k==='status524'){say(b.won||[bay.querySelector('.board45')?.innerText,bay.querySelector('.hint45')?.innerText].filter(Boolean).join('. '));return}
 stop520();
 if(k==='hub')return hub45();if(k.startsWith('go'))return start45(+k.slice(2));if(k==='reset')return start45(level45);
 if(k==='more'){b.long=!b.long;paint45();return}
 if(k==='help'){b.msg=level45===1&&b.phase===2?'Turn each pipe until the blue water reaches the next tile. Follow the zigzag to OUT.':labs45[level45][2];paint45();return}
 b.msg='';action45(k);
};
function meter45(title,n,max,unit=''){
 return '<div class="meter45"><b>'+title+'</b><strong>'+n+' / '+max+unit+'</strong><span><i style="width:'+Math.min(100,n/max*100)+'%"></i></span></div>';
}
const hot45=[['Diesel',400,20],['Oil',260,16],['Residue',580,28],['Gas oil',340,14]];
const cold45=[['Feed',260,26],['Water',80,16],['Crude',180,18],['Wash',140,18]];
function duty45(i,j){
 const [,t,q]=hot45[i],[,u,d]=cold45[j];
 return Math.max(0,Math.min(q,d,(t-u-20)/10));
}
// Search actual legal moves so every hint still works after a partial or crossed layout.
function transfer48(links,i,j){
 const a=links.slice(),p=a.indexOf(j),old=a[i];
 if(!duty45(i,j)||old===j)return null;
 if(p>=0){
  if(old!=null&&!duty45(p,old))return null;
  a[p]=old??null;
 }
 a[i]=j;return a;
}
function sum48(a){return a.reduce((s,j,i)=>s+(j==null?0:duty45(i,j)),0)}
function clue48(links,n,max){
 const q=[{a:links}],seen=new Set([JSON.stringify(links)]);
 for(let k=0;k<q.length;k++){
  const {a,first}=q[k],options=[];
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const next=transfer48(a,i,j);
   if(!next)continue;
   const key=JSON.stringify(next);if(seen.has(key))continue;
   seen.add(key);
   const score=sum48(next);
   const move=first||{i,j,score};
   if(score===max)return move;
   options.push({a:next,first:move,score})
  }
  q.push(...options.sort((x,y)=>y.score-x.score))
 }
}
function heat45(){
 const n=hard45?4:3,max=hard45?74:60,demand=hard45?78:60;
 const H=i=>hot45[i][0],C=j=>cold45[j][0],total=sum48(b.links);
 const history=b.history??=[];
 const full=b.links.filter(x=>x!=null).length===n,perfect=total===max;
 const columns=[hot45,cold45].map((items,k)=>'<div class="col45 '+(k?'cold45':'hot45')+'"><strong>'+(k?'② Heat users':'① Hot sources')+'</strong>'+items.slice(0,n).map(([label,t,q],i)=>{
 const partner=k?b.links.indexOf(i):b.links[i]??-1,selected=!k&&b.pick===i;
 const preview=k&&b.pick>=0,trial=preview&&transfer48(b.links,b.pick,i);
 let detail=partner>=0?(k?H(partner):C(partner))+' · '+(k?duty45(partner,i):duty45(i,partner)):k?'Needs heat':'Connect';
 if(preview&&partner!==b.pick){
  if(!trial)detail=duty45(b.pick,i)?'Swap blocked':'Too cool';
  else if(partner>=0||b.links[b.pick]!=null){const gain=sum48(trial)-total;detail=(gain>0?'+':'')+gain+' total'}
  else detail=duty45(b.pick,i)+' MMBtu/h';
 }
 const lit=b.tip&&(k?b.tip.j:b.tip.i)===i;
 return button45((k?'c':'h')+i,'<b>'+label+'</b><small>'+t+'°F · '+(k?'needs ':'offers ')+q+'</small><em>'+detail+'</em>','port45 '+(selected?'pick45 ':'')+(lit?'aim48 ':trial?'valid46 ':''),k?'data-end="'+i+'"':'data-drag="'+i+'"');
 }).join('')+'</div>').join('');
 function hint(){
  b.pick=-1;
  if(perfect){b.msg='Best recovery! Tap Finish.';return}
  const tip=b.tip=clue48(b.links,n,max);
  if(!tip){b.msg='Undo your last move and try Hint again.';return}
  const {i,j,score}=tip,old=b.links[i],p=b.links.indexOf(j);
  const path=H(i)+' → '+C(j);
  const gain=score-total;
  if(old!=null&&p>=0){
   b.msg='Tap '+path+'. Get '+duty45(i,j)+' instead of '+duty45(i,old)+'. '+H(p)+' moves to '+C(old)+'. '+(gain>0?'Gain '+gain+' MMBtu/h.':'This frees the next match.');
  }else{
   b.msg='Try '+path+'. '+(i===2&&j===0?'Only Residue can supply all 26.':i===1&&j===1?'Water is cool enough to take all 16.':'This pair transfers '+duty45(i,j)+' MMBtu/h.');
  }
 }
 action45=k=>{
  if(k==='undo'){if(history.length)b.links=history.pop();b.tip=null;b.pick=-1}
  else if(k==='hint'||k==='run'){
   if(k==='run'&&perfect)return win45(total+' MMBtu/h recovered. That saves '+(total*8000000).toLocaleString('en-US')+' Btu in eight hours. '+(hard45?'Gas oil can supply only 14 of 18, so 4 MMBtu/h must come from outside.':'All heat needs are covered.'));
   hint();if(k==='run')b.warning=full?'Below target':'Loops incomplete';
  }else if(k[0]==='h'){
   b.pick=b.pick===+k[1]?-1:+k[1];
   if(b.tip?.i!==b.pick)b.tip=null;
   if(b.pick===1&&!b.tip)b.msg='Oil is only 80°F hotter than Crude. After the 20°F gap, it can give 6. Water can take all 16.';
  }else if(k[0]==='c'){
   const i=b.pick,j=+k[1];
   if(i<0)b.msg='Choose a hot source first.';
   else if(b.links[i]===j){b.pick=-1;b.tip=null}
   else{
    const a=transfer48(b.links,i,j);
    if(!a)b.warning='Connection blocked',b.msg=!duty45(i,j)?'Too cool. The hot source must be over 20°F warmer.':'The other hose would be too cool. Try Hint.';
    else{
     const changed=sum48(a)-total;
     history.push(b.links);b.links=a;b.pick=-1;b.tip=null;
     if(sum48(a)===max)b.msg=hard45?'Best possible! Gas oil gives 14 of 18. The final 4 need outside heat.':'Perfect! No outside heat needed.';
     else if(a.filter(x=>x!=null).length===n)b.warning='Below target',b.msg=(max-sum48(a))+' more MMBtu/h possible. Tap Hint to see a swap.';
     else b.msg=H(i)+' → '+C(j)+' transfers '+duty45(i,j)+' MMBtu/h.'+(changed<0?' Recovery fell. Try Undo.':'');
    }
   }
  }
  paint45()
 };
 return [meter45('Recovered',total,max,' MMBtu/h')+'<div id="hoses45">'+columns+'<svg aria-hidden="true" id="lines45"></svg></div><div class="summary45">Outside heat · '+(demand-total)+' MMBtu/h · Best '+(demand-max)+'</div>',
 full?'Tap or drag to swap partners. Keep the most heat.':'Tap a hot source, then a blue user. Or drag a hose across.',
 '<div class="row45">'+button45('undo','Undo','soft45',history.length?'':'disabled')+(!perfect?button45('hint','Hint','soft45'):'')+button45('run',perfect?'Finish':'Test loops','gold45')+'</div>',
 b.pick>=0?(b.tip?'Tap '+C(b.tip.j)+' to complete this move.':'Choose a blue card. “Total” shows the change in recovery.'):perfect?'Best possible! Tap Finish.':hard45?'Aim for 74. The last 4 MMBtu/h need outside heat.':'Start with Residue → Feed. Then match Oil → Water.'];
}
function draw45(point){
 const svg=$('lines45');if(!svg)return;
 const r=svg.getBoundingClientRect();if(!r.width)return;
 svg.setAttribute('viewBox','0 0 '+r.width+' '+r.height);
 const pin=(kind,i)=>{const q=bay.querySelector('[data-'+kind+'="'+i+'"]').getBoundingClientRect();return [(kind==='drag'?q.right:q.left)-r.left,q.top+q.height/2-r.top]};
 const path=(i,end)=>{
 const [x,y]=pin('drag',i),[u,v]=end,m=(x+u)/2,d='M'+x+' '+y+' C'+m+' '+y+' '+m+' '+v+' '+u+' '+v;
 return '<g stroke-linecap="round" fill="none"><path stroke="#102f4e" stroke-width="11" d="'+d+'"/><path stroke="'+['#ffbb42','#53e4bb','#f09cc9','#c1a2ff'][i]+'" stroke-width="6" d="'+d+'"/><path stroke="#fff" stroke-width="3" stroke-dasharray="3 14" d="'+d+'"/></g>';
 };
 svg.innerHTML=b.links.map((j,i)=>j==null?'':path(i,pin('end',j))).join('')+(point?path(drag45.i,[point.clientX-r.left,point.clientY-r.top]):'');
}
bay.addEventListener('pointerdown',e=>{
 const src=e.target.closest('[data-drag]');if(!src||drag45||e.button>0)return;
 drag45={id:e.pointerId,i:+src.dataset.drag,x:e.clientX,y:e.clientY,src};
 try{src.setPointerCapture(e.pointerId)}catch{}
});
bay.addEventListener('pointermove',e=>{
 const d=drag45;if(!d||e.pointerId!==d.id)return;
 if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>7)d.moved=true;
 if(!d.moved)return;
 if(level45===0){draw45(e);all('[data-end]',bay).forEach(x=>{const j=+x.dataset.end,a=transfer48(b.links,d.i,j),v=duty45(d.i,j),gain=a?sum48(a)-sum48(b.links):0;
 x.classList.toggle('valid46',!!a);
 if(b.links[d.i]!==j)x.querySelector('em').textContent=!a?(v?'Swap blocked':'Too cool'):b.links.includes(j)||b.links[d.i]!=null?(gain>0?'+':'')+gain+' total':v+' MMBtu/h'})}
 d.end=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-end]');
 all('[data-end]',bay).forEach(el=>el.classList.toggle('over45',el===d.end));
});
function release45(e){
 const d=drag45;if(!d||e.pointerId!==d.id)return;drag45=null;
 if(!d.moved)return;
 suppress45=performance.now()+100;
 const end=e.type==='pointerup'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-end]');
 b.pick=d.i;b.msg='';
 if(end)action45(end.dataset.do);else{b.msg='Tap the destination to finish, or pick another.';paint45()}
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])bay.addEventListener(event,release45);
// Route the colony across a four-column aeration basin.
let swim47=null;
bay.addEventListener('pointerdown',e=>{
 if(!e.target.closest('.pond47 button')||e.button>0||swim47)return;
 swim47={id:e.pointerId,last:b.path.at(-1),start:e.target.closest('button').dataset.do};
 bay.setPointerCapture(e.pointerId);
});
bay.addEventListener('pointermove',e=>{
 const s=swim47;if(!s||s.id!==e.pointerId)return;
 const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pond47 button');
 if(!cell||cell.dataset.do===s.start)return;
 s.start=cell.dataset.do;s.drag=true;b.msg='';action45(s.start);
});
for(const ev of ['pointerup','lostpointercapture','pointercancel'])bay.addEventListener(ev,e=>{
 if(e.pointerId!==swim47?.id)return;
 const s=swim47;swim47=null;
 if(ev==='pointerup'&&!s.drag){b.msg='';action45(s.start)}
});
function water45(){
 if(b.phase!==2){
 const oil=hard45?[4,9,5,2,6,14,7,3]:[1,6,7,8],air=hard45?[8,1,10,11]:[5,3,10],walls=hard45?[12,13]:[4];
 const path=b.path??=[0],at=path.at(-1),cap=hard45?3:4;
 const left=cap-path.length+1+Math.max(0,...air.map(x=>path.lastIndexOf(x)));
 const ate=oil.filter(x=>path.includes(x)).length,done=ate===oil.length;
 const can=i=>!done&&left>0&&!walls.includes(i)&&!path.includes(i)&&Math.abs(at%4-i%4)+Math.abs((at>>2)-(i>>2))===1;
 if(!done&&!Array.from({length:hard45?16:12},(_,i)=>i).some(can)){
  b.warning=left?'Path blocked':'Out of oxygen';
  b.msg='Undo a move or reset the route.';
 }
 const micro='<g class="micro47" ><path d="M18 40Q4 54 4 28" stroke="#cafb94" stroke-width="4" fill="none"/><rect x="13" y="12" width="52" height="43" rx="22" fill="#96ef69" stroke="#146147" stroke-width="3"/><path d="M22 26Q27 18 37 20" stroke="#edffae" stroke-width="5" fill="none"/><circle cx="39" cy="31" r="4"/><circle cx="55" cy="31" r="4"/><path d="M41 40Q47 49 54 40" stroke="#173c52" stroke-width="3" fill="none"/></g>';
 const drop='<path d="M35 7Q26 20 17 32A21 21 0 1 0 53 32Z" fill="#5c301d" stroke="#ffcf78" stroke-width="3"/><path d="M23 44L29 33" stroke="#d89f69" stroke-linecap="round" stroke-width="6"/>';
 const bubble='<circle cx="33" cy="38" r="24" fill="#91efff" stroke="white" stroke-width="3"/><circle cx="55" cy="11" r="7" fill="none" stroke="white" stroke-width="3"/><text x="33" y="46" text-anchor="middle" font-size="23" font-weight="bold" fill="#104161">O₂</text>';
 const pond=Array.from({length:hard45?16:12},(_,i)=>{
 const used=path.includes(i),food=oil.includes(i),rock=walls.includes(i);
 const art=i===at?micro+(food?'<g class="bite47">'+drop+'</g>':''):used?'<circle cx="35" cy="35" r="8" fill="#b6ffc2"/>':rock?'<path d="M4 55L14 25L34 15L55 26L67 55Z" fill="#53728a" stroke="#97b8ca" stroke-width="4"/>':food?drop:air.includes(i)?bubble:'';
 return button45('w'+i,svg45(art,'0 0 70 70'),can(i)?'next47':used?'trail47':'','aria-label="Tile '+(i+1)+' '+(i===at?'bacteria':used?'visited':rock?'rock':food?'oil':air.includes(i)?'oxygen':'water')+'"')
 }).join('');
 action45=k=>{
 if(k==='filter'&&done){b.phase=2;paint45();return}
 if(k==='undo'&&path.length>1)path.pop();
 else if(k.startsWith('w')){
 const i=+k.slice(1);
 if(i===at||done)return;
 if(i===path.at(-2))path.pop();
 else if(can(i)){path.push(i);tone(oil.includes(i)?640:air.includes(i)?800:360)}
 else b.msg='Use Undo or move to a lit neighbor.';
 }
 paint45()};
 return ['<div class="air47"><b>Oil eaten '+ate+' / '+oil.length+'</b><b>O₂ '+left+' '+Array.from({length:cap},(_,i)=>'<i class="'+(i<left?'full47':'')+'"></i>').join('')+'</b></div><div class="pond47">'+pond+'</div>','Guide the bacteria to every oil drop. Blue bubbles refill oxygen.', '<div class="row45">'+button45('undo','Undo','soft45',path.length<2?'disabled':'')+button45('filter','Filters','gold45',done?'':'disabled')+'</div>',done?'All clean here! Tap Filters.':!Array.from({length:16},(_,i)=>i).slice(0,hard45?16:12).some(can)?'Out of moves! Undo and try a different route.':'Tap a dashed square or drag the bacteria. Each move costs 1 O₂.'];
 }
 // Each tile has exactly two openings. Follow the connected path from the inlet.
 const target=hard45?[-1,-1,0,3,-1,1,2,-1,-1]:[-1,-1,0,-1,-1,1],seq=hard45?[0,1,2,5,4,3,6,7,8]:[0,1,2,5,4,3];
 const tiles=target.map((t,i)=>{const bend=t!==-1,r=(b.rot[i]??[0,0,0,0,0,0,2,1,0][i])%(bend?4:2);return {t,r,bend,ok:(bend?t:0)===r}});
 let stop=seq.findIndex(i=>!tiles[i].ok);if(stop<0)stop=seq.length;
 const board=tiles.map(({r,bend},i)=>{
 const on=seq.indexOf(i)<stop,d=bend?'M0 40H27Q40 40 40 53V80':'M0 40H80';
 return button45('p'+i,svg45('<g transform="rotate('+r*90+' 40 40)" fill="none"><path d="'+d+'" stroke="#a3bbc9" stroke-width="26"/><path d="'+d+'" stroke="'+(on?'#16dedb':'#1f4766')+'" stroke-width="16"/>'+(on?'<path d="'+d+'" stroke="white" stroke-width="3" stroke-dasharray="4 9"/>':'')+'</g>'+(i===4||i===1?'<rect x="26" y="22" width="28" height="36" rx="6" fill="#ffcb5b"/><path stroke="#845627" stroke-width="3" d="M32 30H48M32 40H48M32 50H48"/>':''),'0 0 80 80'),!hard45&&seq[stop]===i?'turn45':'','aria-label="Turn pipe '+(i+1)+(on?', connected':'')+'"')
 }).join('');
 action45=k=>{if(k==='test'){if(stop===seq.length)return win45('Residual oil treated. The filter loop is ready for the next treatment step.');b.warning='Flow blocked';b.msg=stop?'Turn the first dark pipe after the blue line.':'Turn the top left pipe to connect IN.'}
 else{let i=+k.slice(1);b.rot[i]=tiles[i].r+1}paint45()};
 return ['<div class="pipegrid45 '+(hard45?'three45':'')+'">'+board+'</div><div class="summary45">'+stop+' of '+seq.length+' connected · Gold filters</div>','Step 2 · Tap pipes to turn them. Join IN to OUT through both gold filters.',button45('test','Test water path','gold45'),stop===seq.length?'Connected! Test your path.':'Follow the bright water. Each row flows in the opposite direction.'];
}
function control45(){
 const loops=[['LIC-101','Tank level',2,'%'],['TIC-102','Cooler outlet',1,'°F'],['FIC-103','Flow',3,' gpm']].slice(0,b.values.length);
 const fixed=b.fixed??=[], pending=[1,0,2].filter(i=>loops[i]&&!fixed.includes(i)),next=pending[0];
 const channels=b.channels??=b.values.map(v=>({pv:v*10,sp:v*10,ack:false,lag:0,samples:Array.from({length:5},()=>[v*10,v*10])}));
 const inside=v=>v>=40&&v<=60, selected=b.pick>=0, index=selected?b.pick:next;
 const [tag,name,priority,unit]=loops[index],ch=channels[index];
 const ready=x=>inside(x.sp)&&!x.lag&&x.pv===x.sp;
 const val=x=>Number(x.toFixed(1));
 const label=i=>fixed.includes(i)?'Stable':inside(channels[i].pv)?'In band':channels[i].pv>60?'HIGH':'LOW';
 const point=i=>{
  const [id,title,pr,u]=loops[i],a=channels[i],done=fixed.includes(i);
  return button45('a'+i,'<b>'+id+' · P'+pr+'</b><strong>'+val(a.pv)+u+'</strong><small>'+title+' · '+label(i)+'</small>','tag61 t'+i+(done?' done61':i===next?' first61':''),done?'disabled':'')
 };
 const graphic=svg45(`<defs><linearGradient id="v61"><stop stop-color="#7896a9"/><stop offset=".45" stop-color="#e2eff3"/><stop offset="1" stop-color="#88a7b9"/></linearGradient></defs>
 <g fill="none" stroke="#aac4cd" stroke-width="5" stroke-linejoin="round"><path d="M0 110H57V175H155V132H350"/><path d="M245 93V174H316" stroke="#599bbe" stroke-width="4"/></g>
 <g stroke="#d7eaf1" stroke-width="1.5" stroke-dasharray="4 4" fill="none"><path d="M63 70V96M284 70V132M173 175V212"/></g>
 <rect x="20" y="91" width="81" height="100" fill="url(#v61)" rx="14"/><ellipse cx="60" cy="99" rx="37" ry="8" fill="#cadde4"/>
 <rect x="31" y="111" width="58" height="69" rx="4" fill="#172f40"/><rect class="fill61" x="32" y="${179-channels[0].pv*.66}" width="56" height="${channels[0].pv*.66}" fill="#3fccd2"/>
 <path d="M32 139H46M32 152H46" stroke="white" stroke-width="2"/>
 <circle cx="155" cy="175" r="19" fill="#81b7bd" stroke="#e6fcff" stroke-width="2"/><path d="M146 164L168 175L146 186Z" fill="#19354c"/>
 <circle cx="245" cy="132" r="29" fill="#203c51" stroke="#d2e2e8" stroke-width="4"/><path d="M217 132H226L235 117L252 147L262 132H273" stroke="#7fe2dc" stroke-width="4" fill="none"/>
 <path d="M111 170l9 5-9 5M328 125l13 7-13 7" fill="#fff"/><path d="M171 121L197 143V121L171 143Z" fill="#a7bcca" stroke="#132a38" stroke-width="2"/>
 <g text-anchor="middle" fill="#cfdfeb" font-size="13" font-weight="700"><text x="60" y="210">TK-101</text><text x="172" y="109">Flow valve</text><text x="260" y="195">E-102 cooler</text><text x="61" y="259">Feed</text><text x="298" y="259">Product</text></g>`,'0 0 350 286');
 const overview='<div class="unit61">'+graphic+point(0)+point(1)+(loops.length>2?point(2):'<span class="auto61">P-101 · RUN</span>')+'</div>';
 const x=i=>8+i*17,y=v=>104-.96*v;
 const trend=()=>{
 let pv='',sp='';ch.samples.forEach(([a,z],j)=>{pv+=(j?' L':'M')+x(j)+' '+y(a);sp+=j?' H'+x(j)+' V'+y(z):'M8 '+y(z)});
 return svg45(`<rect x="8" y="46.4" width="272" height="19.2" fill="#19665e"/><path d="M8 8H280M8 104H280M8 46.4H280M8 65.6H280" stroke="#7094a8" stroke-dasharray="3 4"/>
 <path d="${pv}" fill="none" stroke="#70e8ff" stroke-width="3"/><path d="${sp}" fill="none" stroke="#ffd472" stroke-width="2" stroke-dasharray="6 4"/><circle cx="${x(ch.samples.length-1)}" cy="${y(ch.pv)}" r="4" fill="#89f4ff"/>
 <g fill="#d7ecff" font-size="12"><text x="286" y="13">100</text><text x="286" y="49">60</text><text x="286" y="70">40</text><text x="286" y="108">0</text></g>`,'0 0 319 114')};
 const live=()=>'<div class="read61"><span>Reading <b>'+val(ch.pv)+unit+'</b></span><span>Setpoint <b>'+ch.sp+unit+'</b></span></div>'+trend();
 const card='<div class="face61"><div class="tagline61"><b>'+tag+' · P'+priority+'</b>'+button45('overview','Overview','back61')+'</div><strong>'+name+'</strong><div class="live61">'+live()+'</div><small>Target 40–60'+unit+' · 4 s trend · AUTO</small></div>';
 const actions=!ch.ack?button45('ack','Acknowledge','gold45'):'<div class="row45 steps518">'+button45('down','− 10','',ch.sp<=0?'disabled':'')+button45('up','+ 10','',ch.sp>=100?'disabled':'')+button45('check','Check','gold45')+'</div>';
 const hint=()=>!selected?'Tap P'+loops[next][2]+' on the equipment graphic.':!ch.ack?'Acknowledge the alarm before adjusting the setpoint.':!inside(ch.sp)?(ch.sp>60?'Lower':'Raise')+' the setpoint into the target band.':ready(ch)?'Stable in the green band. Tap Check.':'Watch the blue reading catch up to the gold setpoint.';
 b.refresh61=()=>{
  const target=bay.querySelector('.live61');
  if(target){
   target.innerHTML=live();
   if(b.warning==='Still settling'&&ready(ch)){b.warning='';b.msg='';bay.querySelector('.play45').classList.remove('warn518');bay.querySelector('.hint45').setAttribute('role','status')}
   if(!b.warning&&!b.msg&&bay.querySelector('.hint45').textContent!==hint())bay.querySelector('.hint45').textContent=hint()
  }else{
   channels.forEach((a,i)=>{const z=bay.querySelector('.t'+i+' strong');if(z){z.textContent=val(a.pv)+loops[i][3];z.nextElementSibling.textContent=loops[i][1]+' · '+label(i)}});
   const tank=bay.querySelector('.fill61');if(tank){tank.setAttribute('y',179-channels[0].pv*.66);tank.setAttribute('height',channels[0].pv*.66)}
  }
 };
 if(!b.ticking){
  b.ticking=true;const session=b;
  const tick=()=>{
   if(session!==b||!bay.open||b.won){session.ticking=false;return}
   if(!document.hidden){
    channels.forEach((a,i)=>{
      if(fixed.includes(i))return;
      if(a.lag)a.lag--;
      else if(Math.abs(a.pv-a.sp)<.5)a.pv=a.sp;
      else a.pv+=(a.sp-a.pv)*.47;
      a.samples.push([a.pv,a.sp]);if(a.samples.length>17)a.samples.shift();
    });b.refresh61();
   }
   window.setTimeout(tick,250)
  };window.setTimeout(tick,250)
 }
 action45=k=>{
  if(/^a[012]$/.test(k)){
   if(+k[1]!==next){b.warning='P'+loops[next][2]+' first';b.msg='Handle the highest priority alarm first.'}
   else b.pick=next
  }else if(k==='overview')b.pick=-1;
  else if(selected&&k==='ack')ch.ack=true;
  else if(selected&&ch.ack&&(k==='up'||k==='down')){
   ch.sp=Math.max(0,Math.min(100,ch.sp+(k==='up'?10:-10)));ch.lag=2;
  }else if(selected&&ch.ack&&k==='check'){
   if(!ready(ch)){b.warning=inside(ch.sp)?'Still settling':'Outside target';b.msg=hint()}
   else{
    fixed.push(next);
    if(pending.length===1)return win45('All '+loops.length+' loops are stable. You cleared the alarms in priority order.');
    b.pick=-1;b.msg=tag+' stable. Select P'+loops[pending[1]][2]+'.';tone(660)
   }
  }
  paint45()
 };
 return [selected?card:overview,pending.length+' open · '+fixed.length+' of '+loops.length+' cleared',selected?actions:'',hint()]
}
function dock45(){
 const late=b.phase===1;
 const ships=[['Ruby',late?3:0,late?8:6,4,'#ff9d79'],['Pearl',2,7,1,'#a4d9ff'],['Mint',0,2,2,'#84e9bb'],['Gold',2,8,1,'#ffcd58']].slice(0,hard45?4:3);
 const when=j=>['Mon','Tue','Wed','Thu'][j>>1]+(j%2?' PM':' AM');
 const stay=h=>h===1?'½ day':h===2?'1 day':'2 days';
 const span=(j,h)=>when(j)+(h===1?'':' – '+when(j+h-1));
 const occ=Array.from({length:8},(_,j)=>ships.findIndex((v,i)=>b.slots[i]!=null&&j>=b.slots[i]&&j<b.slots[i]+v[3]));
 const ready=ships.every((_,i)=>b.slots[i]!=null);
 const boat=c=>svg45('<path d="M14 42V21H36V42M21 21V12" fill="white" stroke="#123652" stroke-width="3"/><path d="M18 27H31" stroke="#217ba7" stroke-width="6"/><path d="M40 23H81V41H40Z" fill="#faac3c" stroke="#16324a" stroke-width="3"/><path d="M4 39H92L74 60H17Z" fill="'+c+'" stroke="#143554" stroke-width="4"/><path d="M5 64Q15 57 26 64T48 64T70 64T92 64" fill="none" stroke="#16728d" stroke-width="4"/>');
 const fleet=ships.map(([name,start,end,h,color],i)=>button45('s'+i,boat(color)+'<span><b>'+name+' · '+stay(h)+'</b><small>'+span(start,end-start)+'</small></span><strong>'+(b.slots[i]==null?'Choose start':span(b.slots[i],h))+'</strong>','ship45 '+(b.pick===i?'pick45':''),'style="--ship:'+color+'" data-drag="'+i+'" aria-pressed="'+(b.pick===i)+'"')).join('');
 const reason=(i,j)=>{
 const [name,start,end,h]=ships[i];
 if(j<start)return name+' arrives '+when(start)+'. Choose a later start.';
 if(j+h>end)return name+' needs '+stay(h)+'. Finish by the end of '+when(end-1)+'.';
 const hit=occ.slice(j,j+h).find(x=>x!==-1&&x!==i);
 return hit!=null?ships[hit][0]+' is here. Move it or choose a free half day.':''
 };
 const pending=ships.map((_,i)=>i).filter(i=>b.slots[i]==null);
 const fits=(ids,busy)=>{
  if(!ids.length)return true;
  const [id,...rest]=ids,[,start,end,h]=ships[id];
  for(let j=start;j+h<=end;j++){
   const mask=((1<<h)-1)<<j;
   if(!(busy&mask)&&fits(rest,busy|mask))return true;
  }
  return false;
 };
 const blocked=pending.find(i=>occ.every((_,j)=>reason(i,j)));
 const conflict=!fits(pending,occ.reduce((mask,id,j)=>id<0?mask:mask|(1<<j),0));
 if(conflict&&!b.warning){
  b.warning=blocked==null?'Schedule conflict':'No slot for '+ships[blocked][0];
  b.msg=late&&b.slots[1]>2?'Move Pearl to Tue AM to free up the berth.':'Move a booked ship or reset the plan.';
 }else if(!conflict&&b.msg.includes('Ruby is delayed'))b.msg='Pick Ruby, then choose a new start time.';
 const timeline=occ.map((id,j)=>button45('t'+j,'<b>'+when(j)+'</b><small>'+(id<0?'Free':ships[id][0])+'</small>','slot45 '+(b.pick>=0&&!reason(b.pick,j)?'valid46':''),'data-end="'+j+'" style="background:'+(id<0?'#e2f3fa':ships[id][4])+'"')).join('');
 const line=ships.map(([name,,,h,color],i)=>b.slots[i]==null?'':'<b style="left:'+b.slots[i]*12.5+'%;width:'+h*12.5+'%;background:'+color+'">'+name[0]+'</b>').join('');
 action45=k=>{
 if(k==='sail'){
 if(!ready)b.warning='Schedule incomplete',b.msg='Give each ship a start time.';
 else if(!late){b.phase=1;b.pick=-1;b.slots[0]=null;b.msg='Ruby is delayed. Move Pearl earlier to make room.';tone(300)}
 else{
 const last=Math.max(...ships.map((v,i)=>b.slots[i]+v[3]-1));
 b.harbor='<div class="harbor47" aria-label="Ships in departure order">'+ships.map((ship,i)=>[b.slots[i],ship]).sort((a,b)=>a[0]-b[0]).map(([j,ship],i)=>'<span style="animation-delay:'+i*.2+'s">'+boat(ship[4])+'<b>'+ship[0]+'</b><small>'+when(j+ship[3]-1)+'</small></span>').join('')+'</div>';
 return win45('All '+ships.length+' ships finished by the end of '+when(last)+'. The berth was busy for '+(ships.reduce((sum,v)=>sum+v[3],0)/2)+' of 4 days. No missed departures!')
 }
 }else if(k[0]==='s')b.pick=+k[1]===b.pick?-1:+k[1];
 else if(k==='clear'){b.slots[b.pick]=null;b.pick=-1}
 else{
 const j=+k[1],i=b.pick;
 if(i<0){if(occ[j]>=0)b.pick=occ[j];else b.msg='Pick a ship first.'}
 else if(reason(i,j))b.warning='Slot unavailable',b.msg=reason(i,j);
 else{b.slots[i]=j;b.pick=-1;tone(490);b.msg=ships[i][0]+' booked for '+span(j,ships[i][3])+'.'}
 }paint45()};
 return ['<div class="fleet45">'+fleet+'</div><div class="summary45">One berth · Each box is ½ day</div><div class="pier47">'+line+'</div><div class="slots45">'+timeline+'</div>',late?'Fog delay! Ruby arrives Tue PM. Find four boxes in a row.':'Tap or drag a ship to its first half day. Fit its full stay inside the dates shown.','<div class="row45">'+button45('clear','Unbook','soft45',b.slots[b.pick]==null?'disabled':'')+button45('sail',late?'Dispatch':'Check plan','gold45')+'</div>',ready?'All ships booked. Check your schedule.':b.pick<0?'Use consecutive boxes. Tap a booked ship to move it.':'Dashed boxes show starts. None? Move another ship.'];
}
// Reveal controls only after the engine, event handlers and public API are ready.
document.querySelector('.splash-actions').hidden=false;
if(requestedUnit()){const play=document.querySelector('.btn-splash');play.dataset.missionName=requestedUnit().textContent.trim();play.textContent='Practice · '+play.dataset.missionName;play.setAttribute('aria-label',play.textContent)}
$('launchNote').hidden=true;
 if(options50.get('preview')==='cards')samples54();
});
