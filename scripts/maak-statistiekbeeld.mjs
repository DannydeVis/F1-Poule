#!/usr/bin/env node
/**
 * De grafiek van de datapagina als plaatje, om te delen (Reddit, LinkedIn, een
 * blog): site/beeld/voorspelbaarheid-<jaar>-{nl,en}.png, 1080 bij 1350.
 *
 *   node scripts/maak-statistiekbeeld.mjs
 *
 * Met de hand draaien, na de finale en als site/data/statistiek-<jaar>.json
 * verandert; test/statistiekpagina.test.mjs houdt bij dat de plaatjes er zijn.
 * De teksten en getallen komen van de pagina zelf (scripts/statistiekpagina.mjs),
 * dus er staat nooit iets anders op dan online.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { statistiekPagina, leesStatistiek, BEELD } from './statistiekpagina.mjs';

const wortel = join(dirname(fileURLToPath(import.meta.url)), '..');
const lettertype = (bestand) =>
  `data:font/woff2;base64,${readFileSync(join(wortel, 'lettertypen', bestand)).toString('base64')}`;
const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const logo = `data:image/png;base64,${readFileSync(join(wortel, 'pictogrammen', 'predicttherace-logo.png')).toString('base64')}`;

const TEKST = {
  nl: {
    onder: 'Punten van de {max} als je de uitslag van de kwalificatie had overgenomen als top 10 van de race.',
    hoe: '5 punten voor de goede plek, 3 voor één plek ernaast, 1 voor twee. Gemiddeld per race: de kwalificatie {kwalificatie}, de WK-stand {stand}, de vorige race {vorige}, een willekeurige top 10 maar {willekeurig}.',
    bron: 'Uitslagen: OpenF1 (CC BY-NC-SA 4.0). Cijfers: predicttherace.com',
  },
  en: {
    onder: 'Points out of {max} if you had copied the qualifying result as your top 10 for the race.',
    hoe: '5 points for the right place, 3 for one place off, 1 for two. Average per race: qualifying {kwalificatie}, championship standings {stand}, previous race {vorige}, a random top 10 only {willekeurig}.',
    bron: 'Results: OpenF1 (CC BY-NC-SA 4.0). Figures: predicttherace.com',
  },
};

const data = leesStatistiek();
const pagina = statistiekPagina(data);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
for (const [code, T] of Object.entries(TEKST)) {
  const t = pagina.talen[code];
  const g = t.secties.find((s) => s.staven).staven;
  const getal = (x) => new Intl.NumberFormat(code, { maximumFractionDigits: 1 }).format(x);
  const vul = (x) => x.replace(/\{(\w+)\}/g, (_, k) => (k === 'max' ? data.max : getal(data.gemiddeld[k].gemiddeld)));
  await page.setContent(`<!DOCTYPE html><html lang="${code}"><head><style>
    @font-face{font-family:K;src:url(${lettertype('barlow-condensed-700-latin.woff2')})}
    @font-face{font-family:B;font-weight:400;src:url(${lettertype('barlow-400-latin.woff2')})}
    @font-face{font-family:B;font-weight:600;src:url(${lettertype('barlow-600-latin.woff2')})}
    *{box-sizing:border-box}
    body{margin:0;width:1080px;height:1350px;overflow:hidden;background:#f2f1ee;color:#14151a;font:400 25px/1.35 B;padding:52px 60px 44px;display:flex;flex-direction:column}
    h1{font:700 66px/1 K;text-transform:uppercase;margin:0 0 12px}
    .onder{color:#5b5f67;margin:0 0 18px;font-size:27px}
    .vlak{position:relative;padding-top:34px;flex:1;display:flex}
    ol{list-style:none;margin:0;padding:0;flex:1;display:grid;grid-auto-rows:1fr}
    li{display:grid;grid-template-columns:190px 1fr 46px;gap:16px;align-items:center;line-height:1}
    .baan{display:block;height:19px;border-radius:0 4px 4px 0;background:rgba(217,61,36,.12)}
    .baan i{display:block;height:100%;border-radius:0 4px 4px 0;background:#d93d24}
    b{font-weight:600;text-align:right;font-variant-numeric:tabular-nums}
    .lijn{position:absolute;top:30px;bottom:0;border-left:2.5px dashed #5b5f67;left:calc(206px + (100% - 268px) * var(--deel))}
    .lijn span{position:absolute;bottom:100%;left:0;transform:translateX(-50%);white-space:nowrap;font-size:22px;color:#5b5f67}
    .hoe{color:#5b5f67;font-size:22px;margin:20px 0 16px}
    .bron{display:flex;align-items:center;gap:12px;font-size:21px;margin:0;color:#14151a}
    .bron img{width:26px;height:26px}
  </style></head><body>
    <h1>${esc(t.kop)}</h1><p class="onder">${esc(vul(T.onder))}</p>
    <div class="vlak"><ol>${g.rijen.map((r) => `<li><span>${esc(r.naam)}</span><span class="baan"><i style="width:${100 * r.waarde / g.max}%"></i></span><b>${r.waarde}</b></li>`).join('')}</ol>
      <div class="lijn" style="--deel:${g.lijn.waarde / g.max}"><span>${esc(g.lijn.tekst)}</span></div></div>
    <p class="hoe">${esc(vul(T.hoe))}</p>
    <p class="bron"><img src="${logo}" alt="">${esc(T.bron)}</p>
  </body></html>`);
  await page.evaluate(() => document.fonts.ready);
  const past = await page.evaluate(() => {
    const onder = document.querySelector('.bron').getBoundingClientRect().bottom;
    const breed = [...document.querySelectorAll('li span:first-child')].every((s) => s.scrollWidth <= 190 && s.getBoundingClientRect().height < 40);
    return { onder, breed };
  });
  if (past.onder > 1350 || !past.breed) throw new Error(`${code}: het plaatje past niet (${JSON.stringify(past)})`);
  writeFileSync(join(wortel, BEELD(code)), await page.screenshot({ type: 'png' }));
}
await browser.close();
console.log(`Gemaakt: ${Object.keys(TEKST).map(BEELD).join(' en ')}`);
