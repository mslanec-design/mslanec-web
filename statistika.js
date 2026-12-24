/* Anonymní počítání návštěv (mslanec.goatcounter.com). Bez cookies a bez cizího skriptu.
   Posílá jen název stránky nebo sekce, odkud návštěvník přišel a šířku displeje.
   Nikdy ne to, co si kdo zapíše nebo spočítá, proto ani parametry z adresy.
   Jediná výjimka je značka v odkazu, který sdílíme: mslanec.cz/?li = LinkedIn, ?li-hra = LinkedIn (hra), ?mail, ?qr.
   Po započítání z adresy zmizí, aby se nešířila dál, když někdo odkaz zkopíruje.
   Vlastní zařízení se vyřadí otevřením mslanec.cz/#nepocitat, zpátky se zapne přes mslanec.cz/#pocitat. */
(()=>{
const CIL='https://mslanec.goatcounter.com/count',KL='nepocitat';
let mimo=false;try{mimo=localStorage.getItem(KL)==='1';
  if(/^#(ne)?pocitat$/.test(location.hash)){mimo=location.hash==='#'+KL;mimo?localStorage.setItem(KL,'1'):localStorage.removeItem(KL);history.replaceState(null,'',location.pathname);
    alert(mimo?'Hotovo, návštěvy z tohoto zařízení se nepočítají.':'Návštěvy z tohoto zařízení se zase počítají.')}}catch(e){}
const jede=!mimo&&!navigator.webdriver&&/(^|\.)mslanec\.cz$/.test(location.hostname);
let znacka='';try{const q=new URLSearchParams(location.search);
  for(const k of[...q.keys()]){const m=/^(li|mail|qr)(?:-([a-z0-9-]{1,30}))?$/.exec(k);if(m){znacka={li:'LinkedIn',mail:'E-mail',qr:'QR kód'}[m[1]]+(m[2]?' ('+m[2]+')':'');q.delete(k)}}
  if(znacka)history.replaceState(null,'',location.pathname+(q.size||[...q].length?'?'+q:'')+location.hash)}catch(e){}
const uz=new Set();
function posli(p,t,udalost){
  if(uz.has(p))return;uz.add(p);
  const d={p,t,s:screen.width,b:0,rnd:Math.random().toString(36).slice(2,7)};
  if(udalost)d.e='true';
  else if(znacka)d.r=znacka;
  else try{const r=new URL(document.referrer);if(r.hostname!==location.hostname)d.r=r.origin+r.pathname}catch(e){}
  const u=CIL+'?'+new URLSearchParams(d);
  if(window.__zkus)return window.__zkus.push(u);
  if(!jede)return;
  try{if(navigator.sendBeacon&&navigator.sendBeacon(u))return}catch(e){}
  new Image().src=u}
window.pocitej=n=>posli(n,n,true);
const cesta=location.pathname.replace(/index\.html$/,'')||'/';
posli(document.querySelector('meta[name=robots][content*=noindex]')?'/404':cesta,document.title);
/* sekce úvodní stránky: počítá se, až je člověk opravdu uvidí */
const sekce=document.querySelectorAll('main section[id]');
if(cesta==='/'&&sekce.length&&'IntersectionObserver'in window){
  const cas=new Map(),o=new IntersectionObserver(z=>z.forEach(e=>{const n='sekce: '+e.target.querySelector('h2').textContent.trim();
    clearTimeout(cas.get(n));if(e.isIntersecting)cas.set(n,setTimeout(()=>pocitej(n),1200))}),{rootMargin:'-45% 0px -45% 0px'});
  sekce.forEach(s=>o.observe(s))}
/* kalkulačka: který výpočet si vybrali */
const vypocet=()=>{const a=document.querySelector('.ntab.active');if(a)pocitej('kalkulačka: '+a.textContent.trim())};
if(document.getElementById('nav-sel')){vypocet();
  document.addEventListener('click',e=>{if(e.target.closest('.ntab'))setTimeout(vypocet)});
  document.getElementById('nav-sel').addEventListener('change',()=>setTimeout(vypocet))}
/* odkazy ven */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  if(a.protocol==='mailto:')pocitej('odkaz: e-mail');
  else if(/^http/.test(a.protocol)&&a.hostname!==location.hostname)pocitej('odkaz: '+a.hostname.replace(/^www\./,'')+(a.pathname.length>1&&!/linkedin/.test(a.hostname)?' (kalkulátor)':''))},true);
addEventListener('appinstalled',()=>pocitej('instalace: '+(document.querySelector('h1')||{}).textContent));
})();
