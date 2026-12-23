/* Přidání nástroje do telefonu a práce bez internetu. Tlačítko na stránce má atribut data-instalace. */
const VPLOSE=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
function Instalace(o){
  const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1), ANDROID=/Android/.test(navigator.userAgent);
  const SDILET='<svg width="17" height="21" viewBox="0 0 17 21" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5.5 7.5H2v11.6h13V7.5h-3.5M8.5 13V1.6M4.9 5l3.6-3.6L12.1 5"/></svg>';
  let vyzva=null;
  const st=document.createElement('style');
  st.textContent=`dialog.inst{margin:auto;border:2px solid #17181a;background:#ffffff;color:#17181a;padding:22px 20px;width:min(520px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;font-size:1rem}
dialog.inst::backdrop{background:rgba(23,24,26,.65)}
dialog.inst h2{font-size:1.45rem;line-height:1.15;font-weight:750;font-stretch:106%;letter-spacing:-.02em;margin:0 0 16px}
dialog.inst h3{font-size:1rem;font-weight:700;margin:22px 0 6px}
dialog.inst p{display:block;margin:0;font-weight:400}
dialog.inst ol{padding-left:1.3em;margin:0}dialog.inst li{margin-top:6px;padding-left:.2em}dialog.inst li::marker{font-weight:700}
dialog.inst ol+p,dialog.inst p+p{margin-top:12px}dialog.inst svg{vertical-align:-4px;margin:0 1px}
dialog.inst button{font:inherit;font-weight:600;color:#17181a;cursor:pointer;background:none;border:1.5px solid #17181a;min-height:44px;padding:8px 16px}
dialog.inst button:hover,dialog.inst button.p{background:#17181a;color:#fff}
@media print{[data-instalace]{display:none!important}}`;
  document.head.append(st);
  const d=document.createElement('dialog');d.className='inst';document.body.append(d);
  function otevri(){
    const i=`<h3>iPhone</h3><ol><li>Otevřete tuhle stránku v Safari. Uvnitř Facebooku nebo LinkedInu to nejde.</li><li>Klepněte na Sdílet ${SDILET}. Když ho nevidíte, je schovaný pod třemi tečkami.</li><li>Vyberte <b>Přidat na plochu</b>. Bývá níž v nabídce.</li><li>Otevírání jako webová aplikace nechte zapnuté a klepněte na <b>Přidat</b>.</li></ol>${o.iphone?o.iphone():''}`;
    const a=`<h3>Android</h3>${vyzva?'<p>Stačí jedno klepnutí a potvrdit.</p><p><button type="button" class="p" data-ano>Nainstalovat</button></p>':'<ol><li>Otevřete tuhle stránku v Chromu.</li><li>Klepněte na tři tečky. Podle telefonu jsou nahoře, nebo dole.</li><li>Vyberte <b>Nainstalovat a vytvořit zástupce</b>. Někde se položka jmenuje <b>Přidat na plochu</b>.</li><li>Zvolte <b>Nainstalovat</b> a potvrďte.</li></ol>'}`;
    d.innerHTML=`<h2>Aplikace ve vašem telefonu</h2><p>Přidejte si ${o.nazev} na plochu. Bude mít vlastní ikonu, otevře se jako běžná aplikace a funguje i bez internetu. Nic se nestahuje z obchodu.${IOS||ANDROID?'':` V telefonu otevřete <b>mslanec.cz/${o.soubor}</b>.`}</p>${IOS?i:ANDROID?a:i+a}<p style="margin-top:20px"><button type="button" data-zavri>Zavřít</button></p>`;
    if(!d.open)d.showModal();d.scrollTop=0;
  }
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();vyzva=e;if(d.open)otevri()});
  d.addEventListener('click',e=>{if(e.target.closest('[data-zavri]'))d.close();if(e.target.closest('[data-ano]')){const v=vyzva;vyzva=null;d.close();v.prompt()}});
  document.addEventListener('click',e=>{if(e.target.closest('[data-instalace]'))otevri()});
  if(VPLOSE)document.querySelectorAll('[data-instalace]').forEach(b=>b.hidden=true);
}
