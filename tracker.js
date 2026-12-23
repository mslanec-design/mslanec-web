/* Společný základ pro Zdraví Tracker a Body Tracker. Data zůstávají jen v prohlížeči. */
function Tracker(C){
'use strict';
const $=(s,e=document)=>e.querySelector(s), app=$('#app');
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const OKDATE=/^\d{4}-\d{2}-\d{2}$/;
let recs=read(C.key,[]);if(!Array.isArray(recs))recs=[];
recs=recs.filter(r=>r&&OKDATE.test(r.date));
let prof=C.fixProfile(read(C.profKey,{}),recs), demo=false, sel=C.metrics[0].k;
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const day=s=>new Date(s+'T12:00:00');
const dLong=s=>day(s).toLocaleDateString('cs-CZ');
const dShort=s=>day(s).toLocaleDateString('cs-CZ',{day:'numeric',month:'numeric'});
const num=(v,d)=>v==null?'–':v.toLocaleString('cs-CZ',{minimumFractionDigits:0,maximumFractionDigits:d??1});
const data=()=>(demo?C.demo(P()):recs).slice().sort((a,b)=>a.date<b.date?-1:1);
const P=()=>demo?{...prof,...C.demoProfile}:prof;
const vis=rs=>C.metrics.filter(m=>!m.hide||!m.hide(P(),rs));
const parts=(m,r)=>{const v=m.get?m.get(r,P()):r[m.k];return Array.isArray(v)?v:[v??null]};
const full=(m,r)=>{const a=parts(m,r);return a.every(x=>x==null)?null:a};
const show=(m,a)=>a?a.map(x=>num(x,m.dec)).join('/'):'–';
const name=m=>typeof m.label==='function'?m.label(P()):m.label;
const lastOf=(m,rs)=>{for(let i=rs.length-1;i>=0;i--){const a=full(m,rs[i]);if(a)return{a,r:rs[i],i}}return null};
const stat=(m,a)=>a&&m.status&&a.every(x=>x!=null)?m.status(a.length>1?a:a[0],P()):null;

/* přidání na plochu telefonu */
const VPLOSE=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const ANDROID=/Android/.test(navigator.userAgent);
let instalace=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instalace=e;if(dlg.open&&$('.how',dlg)){dlg.close();openPwa()}});
const SDILET='<svg width="17" height="21" viewBox="0 0 17 21" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5.5 7.5H2v11.6h13V7.5h-3.5M8.5 13V1.6M4.9 5l3.6-3.6L12.1 5"/></svg>';
function openPwa(){
  const i=`<h3>iPhone</h3><ol><li>Otevřete tuhle stránku v Safari. Uvnitř Facebooku nebo LinkedInu to nejde.</li><li>Klepněte na Sdílet ${SDILET}. Když ho nevidíte, je schovaný pod třemi tečkami.</li><li>Vyberte <b>Přidat na plochu</b>. Bývá níž v nabídce.</li><li>Otevírání jako webová aplikace nechte zapnuté a klepněte na <b>Přidat</b>.</li></ol>
   <p><b>Zapisovat začněte až v aplikaci na ploše.</b> Má vlastní úložiště a měření ze Safari v ní neuvidíte.${recs.length?' Ta, která už tu máte, přenesete zálohou: dole na stránce ji stáhněte a v aplikaci na ploše nahrajte.':' Kdybyste nějaká měli, přenesete je zálohou.'}</p>`;
  const a=`<h3>Android</h3>${instalace?'<p>Stačí jedno klepnutí a potvrdit.</p><p style="margin-top:10px"><button type="button" class="btn p" data-inst>Nainstalovat</button></p>':'<ol><li>Otevřete tuhle stránku v Chromu.</li><li>Klepněte na tři tečky. Podle telefonu jsou nahoře, nebo dole.</li><li>Vyberte <b>Nainstalovat a vytvořit zástupce</b>. Někde se položka jmenuje <b>Přidat na plochu</b>.</li><li>Zvolte <b>Nainstalovat</b> a potvrďte.</li></ol>'}`;
  dlg.innerHTML=`<h2>Aplikace ve vašem telefonu</h2><p>Přidejte si ${C.title} na plochu. Bude mít vlastní ikonu a otevře se jako běžná aplikace. Nic se nestahuje z obchodu.${IOS||ANDROID?'':' V telefonu otevřete <b>mslanec.cz/'+C.file+'</b>.'}</p><div class="how">${IOS?i:ANDROID?a:i+a}</div><div class="acts"><button type="button" class="btn" data-x>Zavřít</button></div>`;
  const b=$('[data-inst]',dlg);if(b)b.onclick=async()=>{const p=instalace;instalace=null;dlg.close();p.prompt()};
  dlg.showModal();dlg.scrollTop=0;
}
function render(){
  const rs=data(), any=rs.length>0;
  if(any&&!vis(rs).some(m=>m.k===sel))sel=vis(rs)[0].k;
  app.innerHTML=`${demo?`<div class="demo"><div class="wrap"><span>Tohle je ukázka s vymyšlenými hodnotami.</span><button class="lk" data-a="undemo">Ukončit ukázku</button></div></div>`:''}
  <div class="top"><div class="wrap"><h1>${C.title}</h1><p>${C.intro}</p>
  <div class="acts"><button class="btn p" data-a="add">Zapsat měření</button>${C.settings?'<button class="btn" data-a="set">Nastavení</button>':''}${VPLOSE?'':'<button class="btn" data-a="pwa">Přidat do telefonu</button>'}</div></div></div>
  ${any?`<div class="wrap main"><section class="det${C.figure?'':' sticky'}" id="det" aria-live="polite"></section><section id="pick"></section></div>
  <section class="wrap hist"><h2>Historie</h2><div class="tw" id="tab" tabindex="0" role="region" aria-label="Historie měření"></div>${backup()}</section>`
  :`<div class="wrap"><div class="empty"><h2>Zatím tu nic není</h2><p>Zapište první měření, nebo se nejdřív podívejte, jak to vypadá s vymyšlenými hodnotami.</p>
  <div class="acts"><button class="btn" data-a="demo">Ukázat příklad</button></div>${backup()}</div></div>`}`;
  if(any){pick(rs);detail(rs);table(rs)}
}
function backup(){return demo?'':`<div class="bk"><p>Údaje jsou uložené jen v tomto prohlížeči. Když smažete jeho data, zmizí i měření, proto si občas stáhněte zálohu.</p>
  <div class="acts" style="margin-top:6px;gap:4px 22px">${recs.length?'<button class="lk" data-a="save">Stáhnout zálohu</button>':''}<label class="lk">Nahrát zálohu<input type="file" accept="application/json,.json" id="imp"></label></div><p class="err" id="imp-err" role="alert"></p></div>`}
function pick(rs){
  const li=m=>{const l=lastOf(m,rs),s=l&&stat(m,l.a);
    return `<li><button data-m="${m.k}" aria-pressed="${m.k===sel}"><b>${name(m)}</b><em>${show(m,l&&l.a)}${l&&m.unit&&!C.figure?` <small>${m.unit}</small>`:''}</em>${s&&!C.figure?`<i class="${s[1]?'warn':''}">${s[0]}</i>`:''}</button></li>`};
  const ms=vis(rs);
  $('#pick').innerHTML=C.figure
   ?`<div class="body"><div class="fig">${C.figure(P(),sel)}<div class="seg" role="group" aria-label="Postava"><button data-p="m" aria-pressed="${P().postava==='m'}">Muž</button><button data-p="z" aria-pressed="${P().postava==='z'}">Žena</button></div></div><div><ul class="list">${ms.map(li).join('')}</ul><p class="meta" style="margin-top:8px;font-size:.94rem">Míry jsou v centimetrech.</p></div></div>`
   :C.groups.map((g,i)=>`<h3${i?'':' style="margin-top:0"'}>${g[1]}</h3><ul class="list">${ms.filter(m=>m.g===g[0]).map(li).join('')}</ul>`).join('');
}
function detail(rs){
  const m=C.metrics.find(x=>x.k===sel), l=lastOf(m,rs), el=$('#det');
  if(!l){el.innerHTML=`<h2>${name(m)}</h2><p class="st" style="margin-top:8px">${m.need?m.need(P()):'Tuhle hodnotu jste zatím nezapsali.'}</p>${info(m)}`;return}
  const s=stat(m,l.a), pts=rs.map(r=>({d:r.date,a:full(m,r)})).filter(p=>p.a);
  const ch=(a,b)=>{const x=+(b[0]-a[0]).toFixed(m.dec??1);return x===0?'beze změny':(x>0?'o '+num(x,m.dec)+' víc':'o '+num(-x,m.dec)+' míň')};
  const pv=pts[pts.length-2], f=pts[0], one=l.a.length===1;
  let c=`Změřeno ${dLong(l.r.date)}.`;
  if(one&&pv)c+=` Oproti minulému měření ${ch(pv.a,l.a)}${pts.length>2?`, oproti prvnímu ${ch(f.a,l.a)}`:''}.`;
  el.innerHTML=`<h2>${name(m)}</h2><p class="big">${show(m,l.a)}${m.unit?`<small>${m.unit}</small>`:''}</p>${s?`<p class="st">${s[2]||s[0]}</p>`:''}<p class="meta">${c}</p>
  ${m.series?`<div class="legend">${m.series.map((n,i)=>`<span><i style="background:${COL[i]}"></i>${n}</span>`).join('')}</div>`:''}
  <div class="chart" id="ch"></div>${info(m)}`;
  chart(m,pts);
}
const COL=['#c8281f','#0a7ea8'];
const info=m=>`<div class="info">${m.info(P()).map(x=>`<p>${x}</p>`).join('')}</div>`;
function chart(m,pts){
  const box=$('#ch'), W=Math.max(260,box.clientWidth), H=W<500?230:290, L=46,R=22,T=14,B=30;
  const b=m.band?m.band(P()):null, lim=b?b.lines:[];
  let vs=pts.flatMap(p=>p.a).filter(x=>x!=null), lo=Math.min(...vs), hi=Math.max(...vs);
  const span=(hi-lo)||Math.abs(hi)*.1||1;
  for(const x of lim)if(x.v>lo-span*3&&x.v<hi+span*3){lo=Math.min(lo,x.v);hi=Math.max(hi,x.v)}
  const pad=((hi-lo)||span)*.12;lo-=pad;hi+=pad;if(vs.every(v=>v>=0))lo=Math.max(0,lo);
  const raw=(hi-lo)/5,e=10**Math.floor(Math.log10(raw)),st=[1,2,5,10].find(k=>k*e>=raw)*e;
  const t0=+day(pts[0].d),t1=+day(pts[pts.length-1].d);
  const x=d=>t1===t0?(L+W-R)/2:L+8+(+day(d)-t0)/(t1-t0)*(W-L-R-16), y=v=>T+(hi-v)/(hi-lo)*(H-T-B), cl=v=>Math.max(T,Math.min(H-B,y(v)));
  let g='';
  if(b&&b.lo!=null)g+=`<rect x="${L}" width="${W-L-R}" y="${cl(b.hi)}" height="${Math.max(0,cl(b.lo)-cl(b.hi))}" fill="#dfe7e6"/>`;
  for(let v=Math.ceil(lo/st)*st;v<=hi+1e-9;v+=st)g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#c3d0cf"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end">${num(v,Math.max(0,-Math.floor(Math.log10(st))))}</text>`;
  for(const q of lim)if(q.v>lo&&q.v<hi)g+=`<line x1="${L}" x2="${W-R}" y1="${y(q.v)}" y2="${y(q.v)}" stroke="#16262c" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${L+4}" y="${y(q.v)+(y(q.v)<T+18?15:-6)}" style="fill:#16262c;paint-order:stroke;stroke:#f7faf9;stroke-width:4px">${q.t}</text>`;
  const n=Math.min(pts.length,W<500?4:7),seen=new Set();
  for(let i=0;i<n;i++){const p=pts[n===1?0:Math.round(i*(pts.length-1)/(n-1))],X=x(p.d);if([...seen].some(s=>Math.abs(s-X)<44))continue;seen.add(X);g+=`<text x="${X}" y="${H-8}" text-anchor="middle">${dShort(p.d)}</text>`}
  const ns=pts[0].a.length;
  for(let k=0;k<ns;k++){const q=pts.filter(p=>p.a[k]!=null);
    g+=`<polyline fill="none" stroke="${COL[k]}" stroke-width="2.5" stroke-linejoin="round" points="${q.map(p=>x(p.d).toFixed(1)+','+y(p.a[k]).toFixed(1)).join(' ')}"/>`;
    if(q.length<40)g+=q.map(p=>`<circle cx="${x(p.d)}" cy="${y(p.a[k])}" r="4.5" fill="${COL[k]}" stroke="#f7faf9" stroke-width="2"/>`).join('')}
  box.innerHTML=`<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Vývoj: ${name(m)}, od ${dLong(pts[0].d)} do ${dLong(pts[pts.length-1].d)}. Hodnoty jsou v historii pod grafem.">${g}<line id="cx" y1="${T}" y2="${H-B}" stroke="#16262c" visibility="hidden"/></svg><div class="tip" hidden></div>`;
  const tip=$('.tip',box),cx=$('#cx',box);
  box.onpointermove=box.onpointerdown=ev=>{const px=ev.clientX-box.getBoundingClientRect().left;
    const p=pts.reduce((a,c)=>Math.abs(x(c.d)-px)<Math.abs(x(a.d)-px)?c:a),X=x(p.d);
    tip.hidden=false;tip.innerHTML=`${dLong(p.d)}<b>${show(m,p.a)} ${m.unit||''}</b>`;
    tip.style.left=Math.max(0,Math.min(W-tip.offsetWidth,X>W/2?X-tip.offsetWidth-12:X+12))+'px';
    cx.setAttribute('x1',X);cx.setAttribute('x2',X);cx.setAttribute('visibility','visible')};
  box.onpointerleave=()=>{tip.hidden=true;cx.setAttribute('visibility','hidden')};
}
function table(rs){
  const cs=vis(rs).filter(m=>!m.calc);
  $('#tab').innerHTML=`<table><thead><tr><th scope="col">Datum</th>${cs.map(m=>`<th scope="col">${name(m)}</th>`).join('')}${demo?'':'<th><span hidden>Úpravy</span></th>'}</tr></thead><tbody>${rs.slice().reverse().map(r=>`<tr><td>${dLong(r.date)}</td>${cs.map(m=>`<td>${show(m,full(m,r))}</td>`).join('')}${demo?'':`<td><button class="lk" data-e="${r.date}">Upravit</button><button class="lk" data-d="${r.date}">Smazat</button></td>`}</tr>`).join('')}</tbody></table>`;
}
/* formuláře */
const dlg=document.createElement('dialog');document.body.append(dlg);
const field=(f,v)=>`<label class="f">${typeof f.label==='function'?f.label(prof):f.label}<span class="ir"><input name="${f.k}" type="number" inputmode="decimal" step="any" min="${f.min}" max="${f.max}" value="${v??''}"><span>${f.unit}</span></span></label>`;
function openForm(date){
  if(demo){demo=false;render()}
  const d=date||iso(new Date());
  const fill=d=>{const r=recs.find(x=>x.date===d)||{};const fs=C.fields.filter(f=>!f.hide||!f.hide(prof,recs));
    dlg.innerHTML=`<form novalidate><h2>${r.date?'Upravit měření':'Zapsat měření'}</h2><div class="g"><label class="f w">Datum<span class="ir"><input type="date" name="date" value="${d}" max="${iso(new Date())}" required></span></label>${fs.map(f=>field(f,r[f.k])).join('')}</div>
    <p class="meta" style="margin-top:12px">Vyplňte jen to, co jste měřili.</p><p class="err" role="alert"></p><div class="acts"><button class="btn p">Uložit měření</button><button type="button" class="btn" data-x>Zrušit</button></div></form>`;
    $('[name=date]',dlg).onchange=e=>{const v=e.target.value;if(OKDATE.test(v)&&recs.some(x=>x.date===v))fill(v)};
    $('form',dlg).onsubmit=e=>{e.preventDefault();const fd=new FormData(e.target),nd=fd.get('date'),er=$('.err',dlg);
      if(!OKDATE.test(nd)||nd>iso(new Date()))return er.textContent='Vyberte datum, které už nastalo.';
      const o={};for(const f of fs){const el=e.target.elements[f.k],s=el.value;
        if(el.validity.badInput){er.textContent='Zadejte číslo.';el.focus();return}
        if(s===''){o[f.k]=null;continue}
        const v=+s;if(v<f.min||v>f.max){er.textContent=`${typeof f.label==='function'?f.label(prof):f.label}: zadejte hodnotu od ${num(f.min)} do ${num(f.max)} ${f.unit}.`;el.focus();return}o[f.k]=v}
      if(Object.values(o).every(v=>v==null))return er.textContent='Vyplňte aspoň jednu hodnotu.';
      if(o.tlak_sys!=null!==(o.tlak_dia!=null))return er.textContent='U tlaku vyplňte horní i dolní hodnotu.';
      if(o.tlak_sys!=null&&o.tlak_sys<=o.tlak_dia)return er.textContent='Horní tlak musí být vyšší než dolní.';
      const old=recs.find(x=>x.date===nd)||{},next=recs.filter(x=>x.date!==nd&&x.date!==date).concat({...old,...o,date:nd});
      if(!write(C.key,next))return er.textContent='Prohlížeč nedovolil údaje uložit. Zkuste vypnout anonymní režim.';
      recs=next;dlg.close();render()}};
  fill(d);dlg.showModal();
}
function openSet(){
  if(demo){demo=false;render()}
  dlg.innerHTML=`<form novalidate><h2>Nastavení</h2><div class="g">${C.settings(prof)}</div><p class="err" role="alert"></p><div class="acts"><button class="btn p">Uložit nastavení</button><button type="button" class="btn" data-x>Zrušit</button></div></form>`;
  let s=prof.pohlavi;dlg.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{s=b.dataset.s;dlg.querySelectorAll('[data-s]').forEach(q=>q.setAttribute('aria-pressed',q===b))});
  $('form',dlg).onsubmit=e=>{e.preventDefault();const r=C.saveSettings(e.target.elements,prof,s),er=$('.err',dlg);
    if(typeof r==='string')return er.textContent=r;
    if(!write(C.profKey,r))return er.textContent='Prohlížeč nedovolil nastavení uložit.';
    prof=r;dlg.close();render()};
  dlg.showModal();
}
dlg.addEventListener('click',e=>{if(e.target.closest('[data-x]'))dlg.close()});
const goDemo=v=>{demo=v;render();scrollTo(0,0)};
app.addEventListener('click',e=>{const b=e.target.closest('button,[data-m]');if(!b)return;const d=b.dataset;
  if(d.m){sel=d.m;const rs=data();pick(rs);detail(rs);$(`#pick button[data-m="${sel}"]`).focus({preventScroll:true});
    const t=$('#det').getBoundingClientRect().top;if(innerWidth<900&&(t<0||t>innerHeight*.6))$('#det').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return}
  if(d.p){prof={...prof,postava:d.p};if(demo)C.demoProfile={postava:d.p};else write(C.profKey,prof);render();$(`[data-p="${d.p}"]`).focus({preventScroll:true});return}
  if(d.e)return openForm(d.e);
  if(d.d){if(confirm(`Smazat měření z ${dLong(d.d)}?`)){const n=recs.filter(r=>r.date!==d.d);if(write(C.key,n)){recs=n;render()}}return}
  ({add:()=>openForm(),set:openSet,pwa:openPwa,demo:()=>goDemo(true),undemo:()=>goDemo(false),save:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(recs,null,1)],{type:'application/json'}));a.download=C.key+'-zaloha.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)}})[d.a]?.();
});
app.addEventListener('change',async e=>{if(e.target.id!=='imp'||!e.target.files[0])return;
  try{const d=JSON.parse(await e.target.files[0].text());
    if(!Array.isArray(d)||!d.length||!d.every(r=>r&&OKDATE.test(r.date)&&Object.entries(r).every(([k,v])=>k==='date'||C.fields.some(f=>f.k===k)&&(v===null||typeof v==='number'))))throw 0;
    const by={};recs.concat(d).forEach(r=>by[r.date]=r);const n=Object.values(by);if(!write(C.key,n))throw 0;recs=n;prof=C.fixProfile(read(C.profKey,{}),recs);render();
  }catch{$('#imp-err').textContent='Soubor se nepodařilo načíst. Vyberte zálohu staženou z této aplikace.'}});
let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;const rs=data();if(rs.length)detail(rs)}});
render();
}
