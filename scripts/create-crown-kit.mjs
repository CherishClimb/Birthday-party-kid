import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const star = '<svg viewBox="0 0 120 120"><path d="m60 8 14 34 37 2-29 24 10 36-32-20-32 20 10-36L9 44l37-2Z"/></svg>';
const heart = '<svg viewBox="0 0 120 120"><path d="M60 103 18 62C-4 35 18 8 42 21l18 17 18-17c24-13 46 14 24 41Z"/></svg>';
const flower = '<svg viewBox="0 0 120 120"><g><circle cx="60" cy="27" r="20"/><circle cx="91" cy="48" r="20"/><circle cx="80" cy="84" r="20"/><circle cx="40" cy="84" r="20"/><circle cx="29" cy="48" r="20"/><circle cx="60" cy="57" r="18"/></g></svg>';
const cloud = '<svg viewBox="0 0 150 100"><path d="M25 80Q5 78 10 55Q13 35 38 38Q46 10 72 22Q89 4 108 31Q141 27 140 57Q141 80 119 81Z"/></svg>';
const rainbow = '<svg viewBox="0 0 180 120"><path d="M12 108a78 78 0 0 1 156 0M36 108a54 54 0 0 1 108 0M60 108a30 30 0 0 1 60 0"/></svg>';
/** The game's unicorn as a colouring outline. */
const unicornFace = `<g fill="#fff" stroke="#39343c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
<path d="M136 92C96 96 84 140 104 166c-16 22-4 52 22 54 16 2 30-12 34-28ZM264 92c40 4 52 48 32 74 16 22 4 52-22 54-16 2-30-12-34-28Z"/>
<path d="M136 92c-20-22-22-46-12-60 22 2 40 18 46 42ZM264 92c20-22 22-46 12-60-22 2-40 18-46 42Z"/>
<path d="M200 66c50 0 84 32 84 76 0 46-36 72-84 72s-84-26-84-72c0-44 34-76 84-76Z"/>
<path d="M184 80Q195 35 200 4 205 35 216 80Z"/><path d="M187 68q14 3 24-9M191 50q9 2 16-7" fill="none"/>
<path d="M202 64c-42-14-78 8-82 48 18 4 32-4 42-16 0 14 4 22 12 26 6-22 14-36 30-46Z"/><path d="M200 64c40-14 74 6 80 44-22 6-50-2-76-32Z"/>
<g fill="#39343c"><ellipse cx="162" cy="146" rx="15" ry="20"/><ellipse cx="238" cy="146" rx="15" ry="20"/></g>
<g stroke="none"><circle cx="167" cy="138" r="6.5"/><circle cx="243" cy="138" r="6.5"/><circle cx="157" cy="154" r="3.5"/><circle cx="233" cy="154" r="3.5"/></g>
<path d="M148 130l-10-8M145 139l-12-3M252 130l10-8M255 139l12-3M186 188q14 13 28 0" fill="none"/>
<circle cx="140" cy="176" r="9"/><circle cx="260" cy="176" r="9"/></g>`;
const unicorn = `<svg viewBox="84 -4 232 232">${unicornFace}</svg>`;
const motifs = [
  ['Star', star], ['Heart', heart], ['Flower', flower],
  ['Cloud', cloud], ['Rainbow', rainbow], ['Unicorn', unicorn],
];
const cutouts = motifs.map(([name, art]) => `<div class="motif"><div class="motif-art">${art}</div><span>${name}</span></div>`).join('');

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><style>
@page landscape{size:A4 landscape;margin:0}
@page portrait{size:A4 portrait;margin:0}
*{box-sizing:border-box}
html,body{margin:0;padding:0;font-family:Arial,"Segoe UI",sans-serif;color:#302b35}
.page{break-after:page;position:relative;padding:10mm 11mm;overflow:hidden;background:#fff}
.page:last-child{break-after:auto}
.wide{page:landscape;width:297mm;height:210mm}
.tall{page:portrait;width:210mm;height:297mm}
h1{font-size:23pt;margin:0 0 2mm;letter-spacing:.2px}
h2{font-size:14pt;margin:0 0 3mm}
p{margin:0;line-height:1.35}
.kicker{font-size:8pt;letter-spacing:1.6px;text-transform:uppercase;color:#765a76;font-weight:bold;margin-bottom:2mm}
.sub{font-size:9pt;color:#655e68}
.template{display:block;width:100%;height:151mm;margin:4mm auto 0}
.template path,.template rect,.template circle,.template ellipse,.template line{vector-effect:non-scaling-stroke}
.outline{fill:#fff;stroke:#342f37;stroke-width:3}
.detail{fill:none;stroke:#514953;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.soft{fill:#fff;stroke:#514953;stroke-width:2.2}
.dash{fill:none;stroke:#817884;stroke-width:2;stroke-dasharray:8 7}
.label{font:18px Arial,sans-serif;fill:#645b68}
.small-label{font:14px Arial,sans-serif;fill:#776b77}
.decor-page h1{font-size:22pt}
.decor-grid{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,1fr);gap:4mm;margin-top:8mm;height:202mm}
.motif{border:1.3px dashed #948b95;border-radius:4mm;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3mm}
.motif-art{width:53mm;height:48mm;display:grid;place-items:center}
.motif-art svg{width:100%;height:100%;fill:white;stroke:#39343c;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}
.motif span{font-size:9pt;color:#6b626d}
.hint{font-size:9pt;color:#625b64;margin-top:5mm}
.guide-title{font-size:22pt;margin-bottom:7mm}
.guide-section{border:1px solid #d5c9d6;border-radius:4mm;padding:5mm 6mm;margin:0 0 5mm}
.guide-section h2{color:#634b66}
.columns{display:grid;grid-template-columns:1fr 1fr;gap:7mm}
.checklist{list-style:none;padding:0;margin:0}
.checklist li{margin:2.3mm 0;font-size:10pt;line-height:1.3}
.box{display:inline-block;width:4mm;height:4mm;border:1px solid #524b55;vertical-align:-.5mm;margin-right:2mm}
.steps{display:grid;grid-template-columns:repeat(2,1fr);gap:4mm 7mm}
.step{display:flex;gap:3mm;font-size:10pt;line-height:1.35}
.number{width:7mm;height:7mm;flex:none;border:1px solid #846d88;border-radius:50%;display:grid;place-items:center;font-weight:bold;color:#654e68}
.muted{font-size:9pt;color:#625b64}
.timeline{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm}
.slot{background:#f6f0f7;border-radius:3mm;padding:3mm;font-size:9pt;line-height:1.3}
.slot b{display:block;color:#624a66;margin-bottom:1mm}
.footer{position:absolute;bottom:7mm;left:11mm;right:11mm;font-size:8pt;color:#79717a;border-top:1px solid #ddd5de;padding-top:2mm;display:flex;justify-content:space-between}
@media print{.page{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
</style></head><body>
<section class="page wide">
 <div class="kicker">Cut, colour & make · Ausschneiden, anmalen & basteln</div>
 <h1>My little unicorn crown</h1>
 <p class="sub">Print one copy per child on A4 paper or light card. Colour first; an adult helps with cutting and fitting.</p>
 <svg class="template" viewBox="0 0 1100 600" role="img" aria-label="Cut-out unicorn crown and two paper extensions">
  <path class="outline" d="M35 500V280Q35 224 99 244L185 75Q193 58 202 78L279 244Q344 206 410 244L510 101 550 22 590 101 690 244Q756 206 821 244L898 78Q907 58 915 75L1001 244Q1065 224 1065 280V500Z"/>
  <path class="dash" d="M36 405H1064"/>
  <g transform="translate(550 150) scale(.66) translate(-200 0)">${unicornFace}</g>
  <path class="soft" d="M175 329l13-27 13 27 30 4-22 20 7 30-28-15-28 15 7-30-22-20Z"/>
  <path class="soft" d="M897 329l13-27 13 27 30 4-22 20 7 30-28-15-28 15 7-30-22-20Z"/>
  <text class="label" x="550" y="376" text-anchor="middle">MY UNICORN'S NAME · DER NAME MEINES EINHORNS</text>
  <g transform="translate(22 522)">
   <rect class="outline" x="0" y="0" width="510" height="62" rx="8"/>
   <path class="dash" d="M42 1V61M468 1V61"/>
   <text class="small-label" x="255" y="38" text-anchor="middle">SIDE BAND 1 · TAPE FOLD · KLEBELASCHE</text>
  </g>
  <g transform="translate(568 522)">
   <rect class="outline" x="0" y="0" width="510" height="62" rx="8"/>
   <path class="dash" d="M42 1V61M468 1V61"/>
   <text class="small-label" x="255" y="38" text-anchor="middle">SIDE BAND 2 · TAPE FOLD · KLEBELASCHE</text>
  </g>
 </svg>
 <div class="footer"><span>Cut solid lines. The centre dotted line is an optional band fold; side-band dotted lines are tape tabs.</span><span>Durchgezogen schneiden; mittig optional falten; seitlich sind Klebelaschen.</span></div>
</section>
<section class="page tall decor-page">
 <div class="kicker">A little extra magic · Noch ein bisschen Zauber</div>
 <h1>Choose, colour & decorate!</h1>
 <p class="sub">Colour the pictures, then ask a grown-up to cut them out. Glue a few onto your crown.</p>
 <div class="decor-grid">${cutouts}</div>
 <p class="hint">You can also draw your own favourite thing. There is no wrong way to decorate a birthday crown.</p>
 <div class="footer"><span>One sheet per child · Print at actual size / 100%</span><span>Eine Seite pro Kind · Druck bei 100%</span></div>
</section>
<section class="page tall">
 <div class="kicker">Grown-up page · Für Erwachsene</div>
 <h1 class="guide-title">Easy party craft: unicorn crowns</h1>
 <div class="guide-section columns">
  <div><h2>Shopping list</h2><ul class="checklist">
   <li><i class="box"></i>One crown sheet + one decoration sheet per child, plus 2 spares</li>
   <li><i class="box"></i>Light card (160–220 gsm); ordinary paper works if backed with clean cereal-box card</li>
   <li><i class="box"></i>Washable crayons or coloured pencils</li>
   <li><i class="box"></i>Glue sticks and paper tape / washi tape</li>
   <li><i class="box"></i>Child-safe scissors for grown-up-supervised use</li>
   <li><i class="box"></i>Optional: large paper stickers; avoid loose glitter and tiny beads</li>
  </ul></div>
  <div><h2>Before guests arrive</h2><ul class="checklist">
   <li><i class="box"></i>Print pages 1–2 for each child; print this guide once.</li>
   <li><i class="box"></i>Set out crayons, glue and decorations on a wipeable tablecloth.</li>
   <li><i class="box"></i>Pre-cut the crown outlines if the group is young; adults do all cutting.</li>
   <li><i class="box"></i>Keep a few finished crowns ready, but never insist that a child wears one.</li>
   <li><i class="box"></i>Let the birthday girl choose a colour, decorate with a trusted adult, or just watch.</li>
  </ul></div>
 </div>
 <div class="guide-section">
  <h2>Make it (about 15–20 minutes)</h2>
  <div class="steps">
   <div class="step"><b class="number">1</b><span>Colour the crown and choose a few stars, hearts, flowers or rainbows.</span></div>
   <div class="step"><b class="number">2</b><span>An adult cuts around the solid outlines and cuts out the decorations.</span></div>
   <div class="step"><b class="number">3</b><span>Children glue on their choices; writing or talking is always optional.</span></div>
   <div class="step"><b class="number">4</b><span>Tape a side band to each end. Fit gently, overlap the ends and tape; loosen if needed.</span></div>
  </div>
  <p class="muted" style="margin-top:4mm">Use paper tape only; no staples or tight elastic. Let children take crowns home or leave them on the table.</p>
 </div>
 <div class="guide-section">
  <h2>A relaxed 75–90 minute party flow</h2>
  <div class="timeline">
   <div class="slot"><b>Arrive · 15 min</b>Quiet colouring, stickers and settling in.</div>
   <div class="slot"><b>Welcome · 10 min</b>Grown-ups join the short unicorn adventure.</div>
   <div class="slot"><b>Craft · 15–20 min</b>Make crowns together; watching is welcome too.</div>
   <div class="slot"><b>Cake · 15 min</b>Birthday song, cake and kind wishes; no child has to answer.</div>
  </div>
  <p class="muted" style="margin-top:3mm">After cake: free play, bubbles or a calm story. End while the children are still enjoying it.</p>
 </div>
 <div class="footer"><span>DM: crayons, glue sticks, stickers & wipes (stock varies).</span><span>EDEKA: snacks, fruit, drinks, candles & party plates.</span></div>
</section>
</body></html>`;

const browser = await chromium.launch({channel:'chrome',headless:true});
try {
  const page = await browser.newPage();
  await page.setContent(html,{waitUntil:'load'});
  await page.emulateMedia({media:'print'});
  await page.pdf({
    path:path.resolve('Unicorn-Crown-Craft-Kit.pdf'),
    format:'A4',
    preferCSSPageSize:true,
    printBackground:true,
    margin:{top:0,right:0,bottom:0,left:0},
  });
  fs.copyFileSync(path.resolve('Unicorn-Crown-Craft-Kit.pdf'),path.resolve('public','Unicorn-Crown-Craft-Kit.pdf'));
  console.log('Created Unicorn-Crown-Craft-Kit.pdf');
} finally {
  await browser.close();
}
