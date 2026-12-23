// Gedeeld gereedschap voor de browsertests: index.html serveren met de
// netwerk-import naar Supabase vervangen door de lokale nabootsing.

import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const hier = dirname(fileURLToPath(import.meta.url));
export const wortel = join(hier, '..');

// ---- wat GitHub Pages publiceert ----------------------------------------------
// De exclude-lijst uit _config.yml, gelezen zoals Jekyll 3 (de versie van GitHub
// Pages) hem toepast: een patroon sluit een pad uit als het er met fnmatch op
// past, zonder vlaggen, dus `*` pakt ook een `/` mee, of als het pad ermee
// begint. En net als Jekyll: wat met een punt of liggend streepje begint,
// komt nooit online. De testservers hieronder serveren alleen wat hier door
// komt, zodat een te ruim patroon de browsertests laat zakken in plaats van
// pas op de echte site een plaatje of lettertype kwijt te raken.
// En de include-lijst: wat daarin staat komt wel online, ook met een punt
// ervoor (.well-known, voor de Android-app).
export const INGESLOTEN = (() => {
  const blok = readFileSync(join(wortel, '_config.yml'), 'utf8').match(/^include:\n((?:[ \t]+-[^\n]*\n?)+)/m);
  return blok ? blok[1].split('\n').map((r) => r.replace(/^\s*-\s*/, '').trim().replace(/^["']|["']$/g, ''))
    .filter(Boolean) : [];
})();
export const UITGESLOTEN = (() => {
  const tekst = readFileSync(join(wortel, '_config.yml'), 'utf8');
  const blok = tekst.match(/^exclude:\n((?:[ \t]+-[^\n]*\n?)+)/m);
  if (!blok) throw new Error('_config.yml heeft geen exclude-lijst');
  return blok[1].split('\n').map((r) => r.replace(/^\s*-\s*/, '').trim().replace(/^["']|["']$/g, ''))
    .filter(Boolean);
})();
const alsPatroon = (p) => new RegExp('^' + p.replace(/\/$/, '').split('').map((c) =>
  c === '*' ? '.*' : c === '?' ? '.' : c.replace(/[.+^${}()|[\]\\]/g, '\\$&')).join('') + '$');
const PATRONEN = UITGESLOTEN.map((p) => ({ tekst: p.replace(/\/$/, ''), re: alsPatroon(p) }));
export const gepubliceerd = (pad) => {
  const rel = pad.replace(/^\/+/, '');
  if (INGESLOTEN.some((i) => rel === i || rel.startsWith(`${i}/`))) return true;
  if (rel.split('/').some((deel) => /^[._#~]/.test(deel))) return false;
  return !PATRONEN.some(({ tekst, re }) => re.test(rel) || rel.startsWith(tekst));
};

export function maakControle(titel) {
  const resultaten = [];
  console.log(`\n=== ${titel} ===`);
  return {
    resultaten,
    check(naam, ok, extra = '') {
      resultaten.push({ naam, ok });
      console.log(`${ok ? '  ok  ' : ' FAIL '} ${naam}${extra ? ' — ' + extra : ''}`);
    },
    afronden() {
      const gezakt = resultaten.filter((r) => !r.ok);
      console.log(`${resultaten.length - gezakt.length}/${resultaten.length} geslaagd`);
      return gezakt.length === 0;
    },
  };
}

// aanpassen() krijgt de broncode van de nabootsing en mag hem wijzigen,
// zodat een test een kapotte database kan naspelen.
//
// schaal: de pixeldichtheid (deviceScaleFactor), voor scherpe schermafdrukken
// in de Play Store (scripts/maak-winkel.mjs).
// userAgent doet zich voor als een ander apparaat. Nodig voor de iOS-kant van
// "zet op beginscherm": daar bestaat de installatieprompt van Chrome niet en
// hangt het scherm dus aan wat navigator.userAgent zegt.
// voorafAan() krijgt de Playwright-pagina in handen vlak vóór de eerste
// navigatie. Daar hoort alles wat de app al bij het opstarten leest:
// test/talen.test.mjs zet er bijvoorbeeld navigator.languages mee om, en dat
// moet gebeurd zijn voordat de app zijn taal kiest.
// De vraag "Mogen we meetellen?" (toestemming.js) ligt onderin over het scherm
// tot je iets kiest, net over de navigatiebalk. Een echte bezoeker kiest één
// keer; een testbrowser begint elke keer leeg en zou er in elke test over
// struikelen. Dus kiest de test hier "nee", zoals een bezoeker dat doet, behalve
// in test/toestemming.test.mjs (toestemming: true), die de vraag zelf test.
// Alleen als er nog niets gekozen is, zodat een test het zelf anders kan zetten.
function zegNeeTegenMeten() {
  try {
    if (localStorage.getItem('ptr:analytics') === null) localStorage.setItem('ptr:analytics', 'nee');
  } catch { /* niets */ }
}

// De regels van de pitmuur (pitmuur() in de app), allemaal.
export const PITREGELS = ['agenda', 'omschrijving', 'premium', 'teams', 'periodes', 'groepsapp',
  'openbaar', 'toegang', 'autofill', 'jokers', 'contrair', 'seizoen', 'vragen',
  // En die van Profiel (profielRegels()).
  'p-prestaties', 'p-melding', 'p-mail', 'p-taal', 'p-team', 'p-verhaal', 'p-app', 'p-deel', 'p-link',
  'p-account', 'p-contact', 'p-privacy', 'p-over', 'p-uitlog', 'p-beheer',
  // En de seizoensvragen op de Stand-tab, buiten de aanloop naar het seizoen.
  's-seizoen'];

export async function startPagina({ aanpassen = (s) => s, indexPad, userAgent, schaal,
                                   taal = 'nl', verhaal = false, toestemming = false, voorafAan,
                                   pitmuur = true, nieuw = false } = {}) {
  const map = mkdtempSync(join(tmpdir(), 'poule-test-'));

  const nabootsen = (bron, waar) => {
    const html = bron.replace(
      /await import\(\s*'https:\/\/esm\.sh\/@supabase\/supabase-js@2'\s*\)/,
      "await import('./nabootsing-supabase.mjs')");
    if (html === bron) throw new Error(`de import-regel van supabase-js is niet gevonden in ${waar}`);
    return html;
  };
  const nabootsing = aanpassen(readFileSync(join(hier, 'nabootsing-supabase.mjs'), 'utf8'));
  writeFileSync(join(map, 'index.html'),
    nabootsen(readFileSync(indexPad ?? join(wortel, 'app', 'index.html'), 'utf8'), 'index.html'));
  writeFileSync(join(map, 'nabootsing-supabase.mjs'), nabootsing);
  // De taalbestanden (app/talen/), die de app naast zich ophaalt.
  mkdirSync(join(map, 'talen'));
  for (const f of readdirSync(join(wortel, 'app', 'talen'))) {
    writeFileSync(join(map, 'talen', f), readFileSync(join(wortel, 'app', 'talen', f)));
  }
  // De beheerpagina staat er ook, op /beheer/, met dezelfde nabootsing: dezelfde
  // herkomst als de app, dus dezelfde sessie en dezelfde "database", net als op
  // de echte site. Een test gaat erheen met page.goto(url + 'beheer/').
  mkdirSync(join(map, 'beheer'));
  writeFileSync(join(map, 'beheer', 'index.html'),
    nabootsen(readFileSync(join(wortel, 'beheer', 'index.html'), 'utf8'), 'beheer/index.html'));
  writeFileSync(join(map, 'beheer', 'nabootsing-supabase.mjs'), nabootsing);

  const types = { '.html': 'text/html', '.mjs': 'text/javascript',
                  // sw.js hoort als javascript geserveerd te worden, anders
                  // weigert de browser hem als service worker.
                  '.js': 'text/javascript', '.woff2': 'font/woff2',
                  '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json',
                  '.ics': 'text/calendar' };
  const server = createServer((req, res) => {
    // Eerst de querystring eraf: de app leest ?code= uit de link, dus '/'
    // komt hier ook binnen als '/?code=RTM026'.
    const pad = req.url.split('?')[0];
    const naam = pad.endsWith('/') ? pad + 'index.html' : pad;
    try {
      // Eerst de tijdelijke map (daar staan index.html en de nabootsing), dan
      // de repo zelf. Dat tweede is er voor de lettertypen: die staan sinds
      // kort in lettertypen/ en horen ook in een test gewoon te laden, anders
      // rendert elke test met andere letters dan de echte app.
      let body;
      try { body = readFileSync(join(map, naam)); }
      catch {
        // Uit de repo alleen wat GitHub Pages ook echt publiceert.
        if (!gepubliceerd(naam)) throw new Error('niet gepubliceerd');
        body = readFileSync(join(wortel, naam.replace(/^\//, '')));
      }
      res.writeHead(200, { 'Content-Type': types[naam.slice(naam.lastIndexOf('.'))] ?? 'text/plain' });
      res.end(body);
    } catch { res.writeHead(404); res.end('niet gevonden'); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));

  const browser = await chromium.launch();
  const page = await browser.newPage({ ...(userAgent ? { userAgent } : {}), ...(schaal ? { deviceScaleFactor: schaal } : {}) });
  // De app kiest zijn taal uit de browser als niemand zelf iets gekozen heeft,
  // en een testbrowser staat op Engels. Alle testen hieronder letten op de
  // Nederlandse tekst, dus die keuze wordt hier gemaakt in plaats van per
  // test. test/talen.test.mjs doet het juist zonder, en test daarmee de
  // automatische keuze zelf.
  if (taal) await page.addInitScript((t) => {
    try { localStorage.setItem('poule:taal', t); } catch { /* niets */ }
  }, taal);
  // Het verhaal na een uitslag (speelVerhaal() in de app) legt zich over het
  // hele scherm, zodra er een recente uitslag is waar jij iets voor inleverde.
  // Tientallen tests zetten zo'n uitslag klaar om iets anders te bekijken, en
  // horen daar niet over te struikelen. Dus staat het uit, zoals een speler
  // het in Profiel uitzet, behalve in test/verhaal.test.mjs. Alleen als er
  // nog niets staat, zodat een test het halverwege zelf aan kan zetten.
  if (!verhaal) await page.addInitScript(() => {
    try {
      if (localStorage.getItem('poule:verhaal') === null) localStorage.setItem('poule:verhaal', 'uit');
    } catch { /* niets */ }
  });
  // De instellingen op de Poule-tab zijn regels die je openklapt (de pitmuur),
  // en het toestel onthoudt welke openstaan. Tientallen tests bedienen een
  // knop in zo'n blok om iets anders te bekijken; die krijgen de regels open,
  // zoals bij een speler die ze allemaal al eens opendeed. Alleen als er nog
  // niets staat. test/pitmuur.test.mjs doet het juist zonder.
  if (pitmuur) await page.addInitScript((regels) => {
    try {
      if (localStorage.getItem('poule:pitmuur') === null) {
        localStorage.setItem('poule:pitmuur', JSON.stringify(regels));
      }
    } catch { /* niets */ }
  }, PITREGELS);
  // De kaart "nieuw in de app" op het racescherm: in een test staat hij in de
  // weg, zoals bij een speler die hem al wegtikte. test/nieuw.test.mjs doet
  // het juist zonder.
  if (!nieuw) await page.addInitScript(() => {
    try { if (localStorage.getItem('poule:nieuw') === null) localStorage.setItem('poule:nieuw', '9999-12-31'); } catch { /* niets */ }
  });
  if (!toestemming) await page.addInitScript(zegNeeTegenMeten);
  // Turnstile (turnstile.js heeft een site key) komt in een test nooit van
  // Cloudflare: zonder token gaat elke aanroep gewoon door, net als op een
  // toestel waar een adblocker Turnstile tegenhoudt. test/misbruik.test.mjs
  // zet er in voorafAan een nagebootste Turnstile voor in de plaats (een
  // route die later komt, gaat voor).
  await page.route('https://challenges.cloudflare.com/**', (r) => r.abort());
  if (voorafAan) await voorafAan(page);
  const jsFouten = [];
  page.on('pageerror', (e) => jsFouten.push(String(e)));
  const url = `http://127.0.0.1:${server.address().port}/`;
  await page.goto(url);

  return {
    page, jsFouten, url,
    async stoppen() { await browser.close(); server.close(); },
  };
}

// Ná een [data-lid]-, #maak- of #klaar-klik die zou moeten uitkomen in de
// poule.
//
// Een verse claim (en een net aangemaakte poule) start sinds
// rondleidingScherm() eenmalig een korte rondleiding; een claim die al
// bestond niet (bijvoorbeeld dezelfde naam twee keer, of nog een speler op
// hetzelfde toestel die aan niemand komt te hangen). Vandaar op allebei
// wachten en alleen overslaan als hij er ook echt is — één plek voor deze
// naad, in plaats van in elk testbestand apart. test/rondleiding.test.mjs
// loopt de rondleiding zelf na.
// Een regel van de pitmuur (Poule) of van Profiel opendoen, als hij dicht is.
// Voor tests die niet via startPagina beginnen en de regels dus dicht vinden.
export async function openRegel(page, id) {
  const regel = page.locator(`details[data-pit="${id}"]`);
  await regel.waitFor({ state: 'attached' });
  if (!(await regel.evaluate((d) => d.open))) await regel.locator('summary').click();
}

export async function naDeClaim(page) {
  await Promise.race([
    page.waitForSelector('#rondleidingweg'),
    page.waitForSelector('[data-race]'),
  ]);
  if (await page.$('#rondleidingweg')) await page.click('#rondleidingweg');
  await page.waitForSelector('[data-race]');
}

// De vaste eerste stappen: poulecode invoeren en jezelf aanwijzen.
export async function meedoen(page) {
  await page.fill('#code', 'RTM026');
  await page.click('#mee');
  await page.waitForSelector('[data-lid]');
  await page.click('[data-lid]');
  await naDeClaim(page);
}

// Een open race staat over het hele scherm, ook op een computer: de racelijst
// is dan weg. Na herladen staat de laatst geopende race ook weer open. Eerst
// dus terug naar de lijst, met de pijl linksboven, als die er staat.
export async function naarLijst(page) {
  await page.locator('[data-race]:visible, #terug:visible').first().waitFor();
  if (await page.isVisible('#terug')) await page.click('#terug');
  await page.waitForSelector('[data-race]');
}

export async function openRace(page, naam) {
  await naarLijst(page);
  await page.click(`[data-race]:has(.nm:text-is("${naam}"))`);
  await page.waitForSelector('#paneel');
}

// Vult de top 10 af: tik een lege plek aan, kies de eerste coureur die nog
// mag, herhaal. Sinds het keuzeblad staat er geen coureurlijst meer los op
// het scherm — je wijst eerst de plek aan die je bedoelt.
export async function kiesTien(page) {
  for (let i = 0; i < 10; i++) {
    const leeg = await page.$('.slot.leegplek');
    if (!leeg) break;
    await leeg.click();
    await page.waitForSelector('#kiesblad .kiesknop:not([disabled])');
    await page.click('#kiesblad .kiesknop:not([disabled])');
    await page.waitForSelector('#kiesblad', { state: 'detached' });
  }
}

// Eén plek of één vraag invullen via het keuzeblad. Zonder `nr` pakt hij de
// eerste coureur die nog te kiezen is.
export async function kiesVoor(page, kies, nr) {
  await page.click(kies);
  await page.waitForSelector('#kiesblad');
  await page.click(nr
    ? `#kiesblad [data-kiesdrv="${nr}"]`
    : '#kiesblad .kiesknop:not([disabled])');
  await page.waitForSelector('#kiesblad', { state: 'detached' });
}

// Welke coureur staat er nu op een plek of bij een vraag?
export const opPlek = (page, kies) =>
  page.$eval(kies, (n) => n.querySelector('.code')?.textContent.trim() ?? '');

// De site zoals GitHub Pages hem serveert: de landingspagina in de hoofdmap,
// de talen in hun eigen map en de app in app/. startPagina() hierboven zet de
// app op / en is er voor alles wat óver de app gaat; dit is er voor wat over
// de weg ernaartoe gaat -- het doorsturen vanaf /, de paden tussen de mappen,
// en wat een bezoeker zonder poule te zien krijgt.
//
// De app krijgt ook hier de nabootsing in plaats van Supabase. Alles wat naar
// een andere host wil, wordt geweigerd en onthouden in `extern`: de pagina's
// horen niets van buiten te laden. userAgent: net als bij startPagina(), voor
// een iPhone of Android (het blok "De app" op de voorpagina, appblok.test.mjs).
export async function startSite({ voorafAan, taal = null, toestemming = false, userAgent } = {}) {
  const types = { '.html': 'text/html', '.mjs': 'text/javascript', '.js': 'text/javascript',
                  '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg',
                  '.xml': 'application/xml', '.txt': 'text/plain', '.ics': 'text/calendar',
                  '.webmanifest': 'application/manifest+json' };
  const appBron = readFileSync(join(wortel, 'app', 'index.html'), 'utf8').replace(
    /await import\(\s*'https:\/\/esm\.sh\/@supabase\/supabase-js@2'\s*\)/,
    "await import('./nabootsing-supabase.mjs')");
  const server = createServer((req, res) => {
    const pad = decodeURIComponent(req.url.split('?')[0]);
    const stuur = (body, soort) => { res.writeHead(200, { 'Content-Type': soort }); res.end(body); };
    if (pad === '/app/' || pad === '/app/index.html') return stuur(appBron, 'text/html');
    if (pad === '/app/nabootsing-supabase.mjs') {
      return stuur(readFileSync(join(hier, 'nabootsing-supabase.mjs')), 'text/javascript');
    }
    let vol = join(wortel, pad.replace(/^\//, ''));
    try {
      // Alleen wat GitHub Pages ook echt publiceert (zie gepubliceerd()).
      if (!gepubliceerd(pad)) throw new Error('niet gepubliceerd');
      if (statSync(vol).isDirectory()) vol = join(vol, 'index.html');
      stuur(readFileSync(vol), types[vol.slice(vol.lastIndexOf('.'))] ?? 'application/octet-stream');
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/html' });
      res.end(readFileSync(join(wortel, '404.html')));
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const context = await browser.newContext(userAgent ? { userAgent } : {});
  const extern = [];
  await context.route((u) => !u.href.startsWith(url), (route) => {
    extern.push(route.request().url());
    return route.abort();
  });
  // De teller van de site (teller.js, 1 november) gaat wel naar buiten, naar
  // tel_pagina() bij Supabase. Die vangen we hier op in plaats van hem af te
  // breken: zo zien de tests wat er geteld wordt, en telt hij niet als "iets
  // van een andere website". Later geregistreerd, dus deze gaat voor.
  //
  // teller.js slaat een browser die door een programma wordt bestuurd over, en
  // dat is Playwright ook. Hier doet de browser zich daarom voor als een gewone.
  // Een test die de site zonder startSite() opent, telt dus nooit mee.
  await context.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
  const tellers = [];
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS' };
  await context.route((u) => /\/rest\/v1\/rpc\/tel_pagina$/.test(u.pathname) && !u.href.startsWith(url), (route) => {
    const verzoek = route.request();
    if (verzoek.method() === 'POST') {
      let body = null;
      try { body = JSON.parse(verzoek.postData() ?? 'null'); } catch { /* niets */ }
      tellers.push({ url: verzoek.url(), body });
    }
    return route.fulfill({ status: 204, headers: cors, body: '' });
  });
  if (taal) await context.addInitScript((t) => {
    try { localStorage.setItem('poule:taal', t); } catch { /* niets */ }
  }, taal);
  if (!toestemming) await context.addInitScript(zegNeeTegenMeten);
  const page = await context.newPage();
  if (voorafAan) await voorafAan(page, context);
  const jsFouten = [];
  page.on('pageerror', (e) => jsFouten.push(String(e)));
  return {
    page, context, url, extern, tellers, jsFouten,
    async stoppen() { await browser.close(); server.close(); },
  };
}

// Voor page.evaluate(): elke zichtbare tekst die de contrastdrempel niet haalt
// (4,5:1, of 3:1 voor grote letters), tegen de achtergrond die er echt onder
// ligt. Gebruikt door test/site.test.mjs en test/openpoule.test.mjs.
export const CONTRAST = () => {
  const rgba = (s) => { const m = s.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const lum = (k) => 0.2126 * lin(k.r) + 0.7152 * lin(k.g) + 0.0722 * lin(k.b);
  const achter = (el) => {
    const lagen = [];
    for (let n = el; n; n = n.parentElement) {
      const k = rgba(getComputedStyle(n).backgroundColor);
      if (k.a > 0) lagen.push(k);
      if (k.a >= 1) break;
    }
    let onder = lagen.length && lagen[lagen.length - 1].a >= 1 ? lagen.pop() : rgba(getComputedStyle(document.body).backgroundColor);
    while (lagen.length) { const k = lagen.pop();
      onder = { r: k.r * k.a + onder.r * (1 - k.a), g: k.g * k.a + onder.g * (1 - k.a), b: k.b * k.a + onder.b * (1 - k.a), a: 1 }; }
    return onder;
  };
  const uit = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!['summary'].includes(el.tagName.toLowerCase()) && el.closest('details:not([open])') && !el.closest('summary')) continue;
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.display === 'none' || !el.getBoundingClientRect().width) continue;
    if (el.closest('.alleenlezer')) continue;
    const a = lum(rgba(s.color)), b = lum(achter(el));
    const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const groot = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700);
    if (r < (groot ? 3 : 4.5)) uit.push(`${el.className || el.tagName} "${el.textContent.trim().slice(0, 20)}" ${r.toFixed(2)}`);
  }
  return [...new Set(uit)];
};
