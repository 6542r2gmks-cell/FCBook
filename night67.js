(()=>{
const panel=document.querySelector('.coast67'),canvas=panel.querySelector('canvas'),ctx=canvas.getContext('2d'),slider=panel.querySelector('input');
const W=840,H=490;
canvas.width=W*2;canvas.height=H*2;
ctx.scale(2,2);
function draw(){
const t=+slider.value/100,d=Math.min(1,t*1.22),tw=Math.sin(t*Math.PI),lit=Math.min(1,Math.max(0,(t-.26)*1.6));
let seed=539;
const rng=()=>((seed=seed*16807%2147483647)/2147483647);
const mix=(a,b,f=d)=>a.map((n,i)=>Math.round(n+(b[i]-n)*f)),color=(a,b,f)=>'rgb('+mix(a,b,f)+')';
const grad=(y,h,stops,x=0,hor=false)=>{let g=ctx.createLinearGradient(x,y,x+(hor?h:0),y+(hor?0:h));stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g};
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function line(x,y,X,Y,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()}
function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function glow(x,y,r,c){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.startsWith('rgba')?c.replace(/,[^,]*$/,' ,0)'):c.slice(0,7)+'00');box(x-r,y-r,2*r,2*r,g)}
const metal=color([74,103,117],[11,28,49]),edge=color([44,71,86],[5,19,36]),shiny=color([239,243,230],[92,123,148]),sky=color([64,155,203],[6,18,43]);
box(0,0,W,407,grad(0,395,[sky,color([159,218,232],[23,56,93]),'rgb('+mix(mix([255,245,211],[96,94,109]),[255,144,74],tw)+')']));
for(let i=0;i<110;i++)dot(rng()*W,rng()*233,rng()*1.25,'rgba(255,248,208,'+Math.max(0,t*2-1)*.74+')');
if(t<.78){let y=56+t*398;glow(641,y,133,'#ffde8fa8');dot(641,y,24,'#fff4cb')}
if(t>.77){ctx.globalAlpha=(t-.77)/.23;glow(649,74,58,'#c7eff84f');dot(649,74,17,'#fff9d4');dot(656,68,16,sky);ctx.globalAlpha=1}
const reflections=[];
function lamp(x,y,warm=true,r=2){
 const c=warm?'#ffbd55':'#92e9ff';
 if(lit){ctx.globalAlpha=lit;ctx.globalCompositeOperation='lighter';glow(x,y,11*r,c+'52');glow(x,y,4*r,c+'b0');dot(x,y,r,'#fff4bb');ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
 reflections.push([x,c,r]);
}
function cylinder(x,y,w,h){const g=grad(0,w,[metal,shiny,color([170,183,188],[45,72,94]),edge],x,true);box(x,y,w,h,g);ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x+w/2,y,w/2,w*.23,0,0,7);ctx.fill()}
function rail(x,y,w){box(x,y,w,4,edge);for(let j=x;j<x+w;j+=11)line(j,y,j,y-11,metal,1.4);line(x,y-11,x+w,y-11,metal,1.4);line(x,y-5,x+w,y-5,metal)}
function tower(x,y,w){
 const a=x-w/2;
 cylinder(a,y,w,396-y);
 for(let i=0;i<3;i++){let X=a-10-i*5;line(X,389,X,y+16+i*38,metal,4);line(X,y+16+i*38,x,y+16+i*38,metal,4)}
 for(let j=y+6,k=0;j<382;j+=37,k++){
 rail(a-9,j,w+18);let side=k%2?1:-1,X=x+side*(w/2+11);
 line(X,j,X-18*side,j+37,edge,3);line(X+6*side,j,X-12*side,j+37,metal,1.5);
 line(X,j,X,j-17,edge,2);line(X,j-17,X+6*side,j-17,edge,2);lamp(X+6*side,j-16,k%4!==1,2.3);
 }
}
for(let j=0;j<50;j++){let x=rng()*W,y=250+rng()*116;box(x,y,4+rng()*15,397-y,color([115,152,165],[35,59,84]));lamp(x,y,false,1)}
for(const [x,y,w] of [[60,241,25],[125,189,31],[348,197,31],[413,230,21],[665,261,36]])tower(x,y,w);
for(let i=0;i<5;i++){let x=15+i*93;line(x,348,x,253+i*12,metal,6);line(x,253+i*12,x+103,253+i*12,metal,6)}
tower(218,93,54);tower(296,158,34);
for(let j=0;j<6;j++){
 let y=131+j*39;rail(109,y,66);line(112,y,112,371,edge,4);line(173,y,173,378,edge,4);let x=j%2?170:113,X=j%2?113:170;
 for(let k=0;k<12;k++)box(x+(X-x)*k/12,y+k*3.25,6,2,edge);
 line(x,y-11,X,y+28,metal,2);lamp(x,y-9,true,2.2)
}
rail(173,131,23);
for(let i=0;i<3;i++){
 let x=471+54*i;
 for(let j=0;j<42;j++){
 const f=j/41,X=x+Math.pow(f,1.6)*108+(rng()-.5)*f*61,Y=283-f*151;
 glow(X,Y,18+f*48,'rgba(225,243,255,'+(.17*(1-f)+.017)+')')
 }
 box(x-23,280,46,23,metal);box(x-25,279,50,4,shiny);
}
box(435,299,182,85,metal);rail(430,300,192);
for(let x=442;x<610;x+=18){box(x,310,14,42,edge);for(let y=311;y<352;y+=6)box(x,y,14,2,metal)}
for(let x=441;x<620;x+=54)lamp(x,293,false,2.7);
for(let x of [4,335,598,770]){cylinder(x,340,101,57);rail(x,341,101);lamp(x+12,331,true,2.2)}
for(let i=0;i<3;i++)box(0,360+i*8,840,7,grad(360+i*8,7,[shiny,metal,edge]));
for(let x=0;x<W;x+=47){box(x,355,5,40,edge);if(x%94===0){line(x,362,x,328,metal,3);lamp(x,328,true,3.3)}}
box(0,388,W,14,edge);box(0,402,W,90,grad(402,87,[color([57,132,159],[17,55,77]),color([101,176,193],[6,24,43])]));
for(let i=0;i<600;i++)box(rng()*W,402+rng()*87,rng()*22,1,rng()>.5?'#061c3533':'#70b9ce26');
ctx.globalAlpha=lit*.46;
for(const [x,c,r] of reflections)for(let i=0;i<12;i++){let y=rng()*Math.min(90,27*r);box(x-4+(rng()-.5)*(6+y*.26),403+y,rng()*11,1.6,c)}
ctx.globalAlpha=1;
const phase=t<.34?'Daylight':t<.77?'Dusk':'Night';
slider.setAttribute('aria-valuetext',phase);panel.querySelector('h2').textContent=t>.65?'Slide back to daylight':'Slide toward night';
}
slider.oninput=draw;draw();
const buttons=panel.querySelectorAll('button'),notes=panel.querySelectorAll('p[data-view]');
function pick(n){buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===n));notes.forEach(p=>p.hidden=p.dataset.view!==n)}
buttons.forEach(b=>b.onclick=()=>pick(b.dataset.id));pick('1');panel.classList.add('running');
})();
