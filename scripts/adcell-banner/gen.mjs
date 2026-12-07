import { chromium } from '/Users/benjaminroos/Projekte/myhb-os/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const logo = `  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1243 407" fill="#fff">     <path       d="M317.29 0h60.072l93.351 166.049L563.379 0h59.731v254.451h-44.371V58.023l-92.668 162.468h-32.084L361.319 58.023v196.428H317.29V0zm367.26 0h54.952l80.72 111.44L901.284 0h53.076L842.578 152.396v102.055h-45.736V152.396L684.55 0zM59.892 331.086h14.455v73.557H59.892v-31.425H14.455v31.425H0v-73.557h14.455v29.6h45.437v-29.6zm43.957 0h62.26v12.529h-47.805v17.909h44.746l-5.033 12.187h-39.713v18.401h51.012v12.531h-65.467v-73.557zm123.582 12.333l-15.786 32.857h31.524l-15.738-32.857zm-28.713 61.224h-15.244l35.669-73.557h17.168l35.768 73.557h-15.786l-7.944-16.28h-41.835l-7.796 16.28zm91.714-73.557h14.454v60.926h46.276v12.631h-60.73v-73.557zm60.089 0h72.225v12.728h-28.909v60.829h-14.406v-60.829h-28.91v-12.728zm150.569 0h14.454v73.557H501.09v-31.425h-45.438v31.425h-14.454v-73.557h14.454v29.6h45.438v-29.6zm108.289 63.049c4.604 0 8.617-1.004 12.036-3.011l-22.842-20.72c-4.11 2.895-6.166 6.431-6.166 10.607 0 3.915 1.562 7.08 4.688 9.497s7.218 3.627 12.284 3.627zm26.69-58.907l-4.786 12.138a34.54 34.54 0 0 0-18.699-5.378c-4.077 0-7.219.659-9.421 1.974s-3.306 3.157-3.306 5.525c0 2.565 1.595 5.295 4.786 8.189l25.752 23.434c1.744-3.78 2.614-8.091 2.614-12.926h13.567c0 8.454-2.023 15.854-6.067 22.2l15.736 14.259h-19.88l-5.181-4.539c-6.316 4.31-13.813 6.463-22.496 6.463-9.045 0-16.528-2.287-22.448-6.857-5.855-4.54-8.781-10.476-8.781-17.811 0-8.091 3.964-14.848 11.89-20.276-2.961-3.815-4.441-7.992-4.441-12.531 0-5.921 2.435-10.672 7.303-14.258 4.9-3.518 11.526-5.279 19.881-5.279 9.177 0 17.169 1.892 23.977 5.673zm91.564 8.388v48.496h33.548c3.88 0 6.924-.855 9.126-2.566s3.306-4.061 3.306-7.054-1.111-5.336-3.331-7.03-5.287-2.541-9.2-2.541h-28.023l5.083-12.333h22.841c3.223 0 5.747-.758 7.572-2.271s2.739-3.583 2.739-6.216-.929-4.703-2.788-6.216-4.399-2.269-7.623-2.269h-33.25zm-14.455-12.53h46.473c8.058 0 14.347 1.662 18.871 4.982s6.783 7.926 6.783 13.813c0 6.776-2.731 11.891-8.19 15.344v.395c7.302 3.881 10.952 9.949 10.952 18.204 0 6.61-2.385 11.734-7.153 15.368s-11.512 5.452-20.227 5.452h-47.509v-73.558zm97.979 0h62.26v12.529h-47.805v17.909h44.745l-5.03 12.187h-39.715v18.401h51.012v12.531h-65.467v-73.557zm123.583 12.333l-15.788 32.857h31.525l-15.737-32.857zm-28.714 61.224h-15.244l35.668-73.557h17.17l35.766 73.557h-15.785l-7.944-16.28h-41.835l-7.796 16.28zm88.753-73.557h14.451v41.834c0 6.415 2.03 11.488 6.1 15.22 4.06 3.734 9.61 5.6 16.65 5.6s12.62-1.866 16.75-5.6c4.12-3.732 6.19-8.805 6.19-15.22v-41.834h14.35v43.758c0 9.77-3.33 17.448-10.01 23.04-6.51 5.526-15.61 8.288-27.28 8.288-11.58 0-20.67-2.762-27.29-8.288-6.606-5.624-9.911-13.304-9.911-23.04v-43.758zm91.221 0h72.23v12.728h-28.92v60.829h-14.4v-60.829H1086v-12.728zm78.64 0h17.07l22.84 31.721 22.74-31.721h16.68l-32.41 44.548v29.009h-14.46v-29.009l-32.46-44.548z"     />   </svg> `;
const photos = { arzt: '2026_MYHB_Tag1_78_4436aca9ab.jpg', beratung: '2026_MYHB_Tag2_31_f4737c5d02.jpg', empfang: '2026_MYHB_Tag2_05_6b1d220536.jpg' };
// Native-Ad-Stil: Neugier-Schlagzeile, Gold-Markierung, Störer, starker Button. HWG: keine Versprechen, kein Botox, keine Preise.
const copy = {
  arzt:     { h: 'Frischer aussehen – <mark>ohne OP?</mark>', s: 'Was Ästhetik-Ärzte wirklich machen' },
  beratung: { h: 'Warum alle plötzlich zum <mark>Ästhetik-Arzt</mark> gehen', s: 'Erstgespräch beim Arzt in 10 Städten' },
  empfang:  { h: '<mark>Neu</mark> in deiner Stadt: die Ästhetik-Klinik', s: '10 Kliniken · Termin online in 2 Minuten' },
};
const C='Jetzt kostenlos beraten lassen →', Cs='Kostenlos beraten →', ST='KOSTENLOSE<br>BERATUNG';
const specs = {
  '300x250': {m:'v', ph:104, pad:11, logo:12, h:20, s:11, cta:11.5, gap:5, st:56, short:true},
  '300x600': {m:'v', ph:265, pad:20, logo:20, h:33, s:15, cta:14.5, gap:12, st:92},
  '160x600': {m:'v', ph:270, pad:12, logo:16, h:23, s:12, cta:11.5, gap:12, st:64, short:true},
  '728x90':  {m:'h', ph:150, pad:14, logo:12, h:21, s:11.5, cta:13, gap:3, short:true},
  '970x250': {m:'h', ph:340, pad:30, logo:18, h:33, s:15, cta:16, gap:8, st:96, ctaBelow:true},
  '1200x628':{m:'h', ph:540, pad:52, logo:30, h:58, s:24, cta:24, gap:18, st:150, ctaBelow:true},
  '468x60':  {m:'s', logo:20, h:15, cta:12, text:'Frischer aussehen <mark>ohne OP?</mark>'},
  '320x50':  {m:'s', logo:15, h:12.5, cta:11, text:'<mark>Ohne OP</mark> frischer aussehen?'},
};
const css=(w,h)=>`*{box-sizing:border-box;margin:0}body{width:${w}px;height:${h}px;overflow:hidden;font-family:Inter,sans-serif;color:#fff;background:#141414;display:flex;position:relative}
.ph{background-size:cover;background-position:center 25%;flex:none;position:relative}.logo svg{height:100%;width:auto;display:block}
.h{font-weight:800;line-height:1.06;letter-spacing:-.02em}.s{color:#d9cfc8;font-weight:500}
mark{background:linear-gradient(transparent 55%,#c9a36a 55%);color:#fff;padding:0 .08em}
.cta{background:#c9a36a;color:#141414;font-weight:800;padding:.6em 1em;border-radius:999px;white-space:nowrap;flex:none;box-shadow:0 0 0 3px rgba(201,163,106,.35)}
.st{position:absolute;border-radius:50%;background:#fff;color:#141414;font-weight:900;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.05;transform:rotate(-12deg);box-shadow:0 4px 14px rgba(0,0,0,.35);letter-spacing:-.01em}`;
function sticker(x,pos){ if(!x.st) return ''; return `<div class="st" style="width:${x.st}px;height:${x.st}px;font-size:${Math.round(x.st*0.135)}px;${pos}">${ST}</div>`; }
function html(w,h,photo,k,x){
  const img=`background-image:url(${photo})`, c=copy[k], cta=x.short?Cs:C;
  let body;
  if (x.m==='v') body=`<div style="display:flex;flex-direction:column;width:100%"><div class="ph" style="height:${x.ph}px;${img}">${sticker(x,'right:8px;bottom:-'+Math.round((x.st||0)*0.35)+'px')}</div>
   <div style="flex:1;padding:${x.pad}px;display:flex;flex-direction:column;justify-content:center;gap:${x.gap}px">
   <div class="logo" style="height:${x.logo}px">${logo}</div><div class="h" style="font-size:${x.h}px">${c.h}</div>
   <div class="s" style="font-size:${x.s}px">${c.s}</div><div><span class="cta" style="font-size:${x.cta}px;display:inline-block">${cta}</span></div></div></div>`;
  else if (x.m==='h') body=`<div class="ph" style="width:${x.ph}px;${img}">${sticker(x,'right:-'+Math.round((x.st||0)*0.4)+'px;top:12px')}</div>
   <div style="flex:1;padding:0 ${x.pad}px 0 ${x.pad+(x.st?Math.round(x.st*0.55):0)}px;display:flex;align-items:center;gap:${x.pad}px">
   <div style="flex:1;display:flex;flex-direction:column;gap:${x.gap}px"><div class="logo" style="height:${x.logo}px">${logo}</div>
   <div class="h" style="font-size:${x.h}px">${c.h}</div><div class="s" style="font-size:${x.s}px">${c.s}</div>
   ${x.ctaBelow?`<div><span class="cta" style="font-size:${x.cta}px;display:inline-block">${cta}</span></div>`:''}</div>
   ${x.ctaBelow?'':`<span class="cta" style="font-size:${x.cta}px">${cta}</span>`}</div>`;
  else body=`<div style="display:flex;align-items:center;gap:8px;padding:0 8px;width:100%"><div class="logo" style="height:${x.logo}px">${logo}</div>
   <div class="h" style="flex:1;font-size:${x.h}px">${x.text}</div><span class="cta" style="font-size:${x.cta}px">${Cs}</span></div>`;
  return `<html><head><link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800;900&display=swap" rel="stylesheet"><style>${css(w,h)}</style></head><body>${body}</body></html>`;
}
const b=await chromium.launch(); const p=await b.newPage(); fs.rmSync('out',{recursive:true,force:true}); fs.mkdirSync('out');
const report=[];
for (const [k,x] of Object.entries(specs)) { const [w,h]=k.split('x').map(Number);
  for (const [n,f] of Object.entries(photos)) { if (x.m==='s' && n!=='arzt') continue;
    fs.writeFileSync('b.html', html(w,h,f,n,x)); await p.setViewportSize({width:w,height:h});
    await p.goto('file://'+process.cwd()+'/b.html'); await p.waitForTimeout(700);
    const over = await p.evaluate(()=>[...document.querySelectorAll('.cta,.h,.s,.logo')].some(e=>{const r=e.getBoundingClientRect();return r.bottom>innerHeight+0.5||r.right>innerWidth+0.5||r.top<-0.5}));
    report.push(k+'_'+n+(over?' UEBERLAUF':''));
    await p.screenshot({path:`out/myhb_${k}_${x.m==='s'?'text':n}.png`}); } }
await b.close(); console.log(report.join('\n'));
