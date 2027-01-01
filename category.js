const learnMenu=document.querySelector('.topics');
const categories=[...learnMenu.querySelectorAll('.category')];
learnMenu.addEventListener('toggle',()=>{if(!learnMenu.open)categories.forEach(c=>c.open=false)});
for(const c of categories)c.addEventListener('toggle',()=>{
 if(!c.open)return;
 for(const other of categories)if(other!==c)other.open=false;
 requestAnimationFrame(()=>{const s=c.querySelector('summary');if(s.getBoundingClientRect().top<90)s.scrollIntoView({block:'nearest'})});
});

for(const link of learnMenu.querySelectorAll('a[href]')){
 if(link.pathname===location.pathname)link.setAttribute('aria-current','page');
}
