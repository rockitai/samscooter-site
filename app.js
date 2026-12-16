'use strict';
const $ = (s,el=document) => el.querySelector(s);
const $$ = (s,el=document) => Array.from(el.querySelectorAll(s));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const production = location.protocol === 'https:' && ['samscooter.co.il','www.samscooter.co.il'].includes(location.hostname);
const modelNames = {c:'קלנועית C',g1:'קלנועית G1',cpro:'קלנועית C-PRO',portable:'קלנועית מתקפלת',gb120:'קלנועית Carry On',gb147z:'קלנועית GB147Z',gb148:'קלנועית GB148',gb149:'קלנועית GB149',efoldi:'קלנועית eFOLDi'};
if (production) {
  for (const src of ['assets/site-0.js','assets/site-1.js']) {
    const s=document.createElement('script');s.src=src;document.head.append(s);
  }
} else $$('[data-demo]').forEach(e=>e.hidden=false);

const burger=$('.burger'), nav=$('#navigation');
function toggleMenu(open) {
  burger.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
}
burger.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!burger.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if (e.key==='Escape' && nav.classList.contains('open')) {toggleMenu(false);burger.focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('.bar'))toggleMenu(false)});
function swipe(element,go) {
  let start=null;
  element.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  element.addEventListener('touchend',e=>{
    if(!start)return;
    const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.6)go(x>0?1:-1);
    start=null;
  },{passive:true});
}
const carousel=$('.carousel');
if(carousel) {
  const slides=$$('.slide'), dots=$$('.dots button'),toggle=$('.toggle');
  let index=0, paused=motion.matches, timer;
  function show(i) {
    index=(i+slides.length)%slides.length;
    carousel.dataset.position=String(index);
    slides.forEach((p,j)=>{
      p.classList.toggle('active',index===j);p.setAttribute('aria-hidden',String(index!==j));
      dots[j].setAttribute('aria-pressed',String(index===j));
    });
  }
  function schedule() {
    clearInterval(timer);
    toggle.classList.toggle('stopped',paused);
    toggle.setAttribute('aria-label',paused?'הפעלת המצגת':'עצירת המצגת');
    if (!paused && !document.hidden) timer=setInterval(()=>show(index+1),6500);
  }
  function choose(i) {paused=true;show(i);schedule()}
  $('.next',carousel).onclick=()=>choose(index+1);
  $('.prev',carousel).onclick=()=>choose(index-1);
  dots.forEach((button,i)=>button.onclick=()=>choose(i));
  toggle.onclick=()=>{paused=!paused;schedule()};
  carousel.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft')choose(index+1);
    if(e.key==='ArrowRight')choose(index-1);
  });
  carousel.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')&&!paused){paused=true;schedule()}});
  swipe($('.scene'),diff=>choose(index+diff));
  document.addEventListener('visibilitychange',schedule);
  motion.addEventListener('change',e=>{if(e.matches){paused=true;schedule()}});
  schedule();
}
const filters=$$('.filters button');
function applyFilter(idx) {
  if(!filters.length)return;
  filters.forEach((x,j)=>x.setAttribute('aria-pressed',String(j===idx)));
  const label=filters[idx].textContent;
  const cards=$$('.model');
  cards.forEach(x=>x.hidden=idx!==0&&!x.dataset.kind.split(' ').includes(label));
  $('#count').textContent='מספר הקלנועיות המוצגות הוא '+cards.filter(c=>!c.hidden).length;
}
filters.forEach((b,i)=>b.onclick=()=>{applyFilter(i);history.replaceState({filter:i},'',location.href)});
if(filters.length) {
  applyFilter(history.state?.filter||0);
  document.querySelectorAll('a[href="#models"]').forEach(a=>a.addEventListener('click',()=>applyFilter(0)));
}
const reviews=$('.quotes');
if(reviews) {
 const prev=$('.reviewnav .prev'),next=$('.reviewnav .next');
 function reviewNav(){
   prev.disabled=Math.abs(reviews.scrollLeft)<2;
   next.disabled=reviews.scrollWidth-reviews.clientWidth-Math.abs(reviews.scrollLeft)<2;
 }
 function move(s){reviews.scrollBy({left:s*(reviews.firstElementChild.getBoundingClientRect().width+24),behavior:motion.matches?'auto':'smooth'})}
 next.onclick=()=>move(-1);prev.onclick=()=>move(1);
 reviews.addEventListener('scroll',reviewNav,{passive:true});window.addEventListener('resize',reviewNav);reviewNav();
}
const gallery=$('.gallery');
if(gallery){
 const dialog=$('dialog'),thumbs=$$('.thumbnail'),image=$('.view img'),large=$('dialog img');
 let number=0;
 function setFit(){image.classList.toggle('wide',image.naturalWidth / image.naturalHeight >=1.6 && number===0)}
 function pick(i) {
   if(!thumbs.length)return;
   number=(i+thumbs.length)%thumbs.length;
   const button=thumbs[number];
   thumbs.forEach((x,j)=>x.setAttribute('aria-pressed',String(j===number)));
   image.src=large.src=$('img',button).src;
   image.alt=large.alt=button.getAttribute('aria-label');
   $('.photo-caption').textContent=image.alt;
   if(image.complete)setFit();
 }
 image.addEventListener('load',setFit);setFit();
 thumbs.forEach((t,i)=>t.onclick=()=>pick(i));
 $('.view').onclick=()=>dialog.showModal();
 $('.dismiss').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 if(thumbs.length){
   pick(0);
   $('.next',dialog).onclick=()=>pick(number+1);
   $('.prev',dialog).onclick=()=>pick(number-1);
   swipe($('.frame'),d=>pick(number+d));swipe(dialog,d=>pick(number+d));
   gallery.addEventListener('keydown',e=>{
     if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
     e.preventDefault();pick(number+(e.key==='ArrowLeft'?1:-1));
     if(e.target.closest('.thumbnail'))thumbs[number].focus();
   });
 }
}
const form=$('.lead');
if(form) {
 const submit=$('[type=submit]',form),error=$('.notice',form),fields=form.elements;
 const orig=submit.textContent,choice=$('.choices',form);
 let working=false;
 const id=new URL(location.href).searchParams.get('model');
 let model=Object.hasOwn(modelNames,id)?modelNames[id]:'';
 if(model){
   choice.hidden=false;
   $('span',choice).textContent='ייעוץ על '+model;
   $('button',choice).onclick=()=>{
     model='';choice.hidden=true;
     const url=new URL(location.href);url.searchParams.delete('model');history.replaceState({},'',url);
     fields.namedItem('name').focus();
   }
 }
 function ready(){
   submit.disabled=false;submit.textContent=orig;working=false;
   form.removeAttribute('aria-busy');
 }
 function invalid(field,msg){
   error.textContent=msg;field.setAttribute('aria-invalid','true');field.focus();
 }
 form.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');error.textContent=''});
 form.addEventListener('submit',async e=>{
   e.preventDefault();
   if(working)return;
   const full=fields.namedItem('name'),tel=fields.namedItem('phone'),email=fields.namedItem('email'),message=fields.namedItem('message'),consent=fields.namedItem('privacy_consent');
   const name=full.value.trim(),phone=tel.value.replace(/[\s()-]/g,'').replace(/^\+9720?/,'0');
   if(!/\p{L}/u.test(name)||name.length<2)return invalid(full,'נא למלא שם מלא.');
   if(!/^0(?:[23489]\d{7}|[57]\d{8})$/.test(phone))return invalid(tel,'נא למלא מספר טלפון ישראלי כולל קידומת.');
   if(email&&!email.validity.valid)return invalid(email,'נא למלא כתובת דואר אלקטרוני תקינה.');
   if(message&&!message.value.trim())return invalid(message,'נא לכתוב הודעה קצרה.');
   if(!consent.checked)return invalid(consent,'כדי שנוכל לחזור אליכם יש לסמן את תיבת ההסכמה.');
   working=true;submit.disabled=true;submit.textContent='שולחים…';form.setAttribute('aria-busy','true');error.textContent='';
   const payload={websiteId:'3b80aea9-1d4c-4383-a3e5-efdd0ff9a393',name,phone,email:email?.value.trim()||'',
     message:message?.value.trim()||('בקשה לחזרה לייעוץ אישי'+(model?' בנושא '+model:'')),
     subject:message?'יצירת קשר באתר סאמסקוטר':'בקשה לייעוץ אישי',
     currentPagePath:location.pathname,extraFields:{full_name:name,privacy_consent:'on',...(model?{model}:{})}};
   try{
     if(production) {
       await postLead(payload);
       try{window.zappyFireMarketingEvent?.('contact_form_submitted',{pagePath:location.pathname})}catch{}
     }
     form.reset();
     location.assign('thank-you.html');
   } catch {
     ready();error.textContent='לא התקבל אישור לשליחת הפנייה. נסו שוב או התקשרו אלינו למספר 052-612-1871.';
   }
 });
 window.addEventListener('pageshow',ready);
 ready();
}
async function postLead(payload) {
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),16000);
 try {
   const response=await fetch('https://api.zappy5.com/api/email/contact-form',{
     method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal
   });
   if(!response.ok || (await response.json()).success!==true)throw new Error('Unconfirmed');
 } finally {clearTimeout(timeout)}
}
