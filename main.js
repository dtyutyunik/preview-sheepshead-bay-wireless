const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const touch = matchMedia('(pointer: coarse)').matches;

/* Hero sign: fit REPAIR to its column without squeezing the letters */
const title = $('h1 span');
function fitTitle(){
  title.style.fontSize = '';
  const width = Math.min(innerWidth <= 880 ? innerWidth*.86 : innerWidth*.41, 620);
  const size = parseFloat(getComputedStyle(title).fontSize);
  title.style.fontSize = (size*width/title.offsetWidth).toFixed(1)+'px';
}
fitTitle();
document.fonts.ready.then(fitTitle);
window.addEventListener('resize', fitTitle);

/* Hours: today's row and open now, in New York time */
function updateHours(){
  const time = new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'long',hour:'numeric',hourCycle:'h23'});
  const parts = Object.fromEntries(time.formatToParts(new Date()).map(p=>[p.type,p.value]));
  const rows = [...document.querySelectorAll('#visit tr')];
  const day = rows.findIndex(row=>row.cells[0].textContent===parts.weekday);
  rows.forEach((row,i)=>row.classList.toggle('today',i===day));
  const hour = Number(parts.hour);
  const open = day<6 && hour >= (day===5?11:10) && hour < (day===5?15:18);
  $('#status').textContent=open?'Open now':'Closed now';
  $('#when').textContent=day===6?'Opens Monday at 10am ↓':'Today · '+rows[day].cells[1].textContent+' ↓';
}
updateHours();
setInterval(updateHours,30000);

/* Mobile menu */
function menu(open){
  $('#toggle').setAttribute('aria-expanded',open);
  $('nav').classList.toggle('open',open);
}
$('#toggle').onclick=()=>menu(!$('nav').classList.contains('open'));
$('nav').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

/* Hero photo carousel */
const photos=[
 ['gloved-hands-holding-phone','Blue-gloved hands lifting a phone display'],
 ['phone-components-exposed','Exposed components inside a phone'],
 ['technician-fixing-phone','A technician working on an open phone']
];
let photo=0;
$('.controls').hidden=false;
document.querySelectorAll('.controls button').forEach((button,i)=>button.onclick=()=>{
  photo=(photo+(i?1:-1)+photos.length)%photos.length;
  $('.gallery img').src='assets/'+photos[photo][0]+'.jpg';
  $('.gallery img').alt=photos[photo][1];
  $('.controls .count').textContent=(photo+1)+' / '+photos.length;
});

/* Issues list, linked to the 3D phone */
const names=['screen','battery','port'];
const issues=[
 ['broken-phone-in-hand','A hand holding a phone with shattered glass',$('article p').textContent],
 ['phone-parts-removed','Phone components on a bench','How long does a full charge last? Tell us if the phone shuts off with battery life left.'],
 ['broken-phone-table','Charging port at the bottom of a phone','Does the cable feel loose? Tell us if you’ve tried another cable or charger.']
];
const rows=[...document.querySelectorAll('#issues button')];
let view=null, current=0;
function selectIssue(i){
  current=i;
  const [image,alt,copy]=issues[i];
  rows.forEach((row,n)=>row.setAttribute('aria-expanded',n===i));
  document.querySelectorAll('.hot').forEach(h=>h.classList.toggle('is-on',h.dataset.hot===names[i]));
  rows[i].after($('article'));
  $('article img').src='assets/'+image+'.jpg';
  $('article img').alt=alt;
  $('article p').textContent=copy;
  view?.show(names[i]);
}
rows.forEach((row,i)=>row.onclick=()=>selectIssue(i));
document.querySelectorAll('.hot').forEach(h=>h.onclick=()=>selectIssue(names.indexOf(h.dataset.hot)));
const linked=names.indexOf(new URLSearchParams(location.search).get('issue'));
selectIssue(linked<0?0:linked);

/* 3D phone (three.js): loads only when the section comes near. The photo stays if it can't. */
const stage=$('[data-stage]');
if(stage && 'IntersectionObserver' in window){
  const watch=new IntersectionObserver(async entries=>{
    if(!entries.some(e=>e.isIntersecting))return;
    watch.disconnect();
    try{
      const mod=await import('./js/repair-view.js');
      view=await mod.mount(stage,{reduce:reduced.matches,mobile:touch||innerWidth<720});
      view.show(names[current],true);
    }catch(err){console.warn('3D view unavailable',err);}
  },{rootMargin:'400px 0px'});
  watch.observe(stage);
}

/* Before and after slider */
const cmp=$('[data-compare]');
const range=cmp.querySelector('input');
range.oninput=()=>cmp.style.setProperty('--pos',range.value+'%');

/* Mobile dock: appears once the hero buttons scroll away */
const dock=$('[data-dock]');
const heroCta=$('[data-hero-cta]');
if('IntersectionObserver' in window){
  new IntersectionObserver(([e])=>dock.classList.toggle('shown',!e.isIntersecting&&e.boundingClientRect.top<0)).observe(heroCta);
}else dock.classList.add('shown');

/* Desktop motion: smooth scroll and one quiet photo reveal */
if(!reduced.matches && innerWidth>880){
  const load=path=>new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://cdn.jsdelivr.net/npm/'+path;
    script.onload=resolve;
    script.onerror=reject;
    document.head.append(script);
  });
  window.addEventListener('load',async()=>{
    try{
      await load('gsap@3.13.0/dist/gsap.min.js');
      await Promise.all([load('gsap@3.13.0/dist/ScrollTrigger.min.js'),load('lenis@1.3.8/dist/lenis.min.js')]);
      gsap.registerPlugin(ScrollTrigger);
      const scroll=new Lenis({autoRaf:true,anchors:true,lerp:.17});
      scroll.on('scroll',ScrollTrigger.update);
      gsap.from('.compare',{clipPath:'inset(10% 0% 0% 0%)',duration:.8,ease:'power3.out',scrollTrigger:{trigger:'.compare',start:'top 85%',once:true}});
    }catch{/* Native scrolling remains available offline. */}
  });
}
