// De datapagina "Hoe voorspelbaar was F1 in 2026?" (zoekplan GEO 3.1), als
// concept sinds 19 november, online sinds 23 december.
//
// Wat hier vastligt:
//   1. Wat er online staat, komt uit site/data/statistiek-2026.json: de twee
//      pagina's, de CSV, de sitemap en llms.txt; en er wordt naar gelinkt, vanaf
//      de gids over de puntentelling en vanaf elke racepagina van dat seizoen, in
//      het Nederlands en Engels.
//   2. Elk getal op de pagina komt uit de data: de gemiddelden, het maximum,
//      het aantal races, de voorspelbaarste race en wie van pole won. De zin met
//      de uitkomst noemt het jaar en de bron. Na een gridstraf staat erbij wie de
//      snelste was en wie van pole startte; delen twee races de laagste score, dan
//      staan ze er allebei.
//   3. Nederlands en Engels, met de link naar de CSV goed vanuit elke map, met de
//      naam waar een race om bekend is (Abu Dhabi, niet Yas Marina), met een link
//      naar de racepagina als die er is, en zonder streepjes, emoji of
//      {plekhouders}.
//   4. Zonder data, of zonder gemiddelde, geen pagina.
//   5. In een kopie van de repo, met een eigen voorbeeld: de generator maakt
//      de twee pagina's en de CSV, zet ze in de sitemap en in llms.txt onder
//      Data, met een Dataset in de JSON-LD die naar de CSV wijst; op 360
//      pixels past alles zonder horizontale scroll. Staat STATISTIEK_LIVE uit
//      (een nieuw seizoen), dan is er geen pagina, geen CSV en geen link.

import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync, execSync } from 'node:child_process';
import { chromium } from 'playwright';
import { maakControle, wortel } from './hulp.mjs';
import { STATISTIEK_LIVE, STATISTIEKPAGINAS, CSV_PAD, BEELD, leesStatistiek, statistiekPagina } from '../scripts/statistiekpagina.mjs';
import { voorspelbaarheid, polenUit, plaats, csv } from '../scripts/statistiek.mjs';
import { RACEPAGINAS, RACEDATA } from '../scripts/racepaginas.mjs';

const { check, afronden } = maakControle('de datapagina');
const lees = (...pad) => readFileSync(join(wortel, ...pad), 'utf8');

// ---- 1. online ----------------------------------------------------------------------------
const PADEN = ['f1-2026-voorspelbaarheid', 'en/how-predictable-was-f1-2026'];
{
  const echt = leesStatistiek();
  check('de pagina staat aan, voor een heel seizoen: 23 races, de laatste in Abu Dhabi', STATISTIEK_LIVE === true && STATISTIEKPAGINAS.length === 1
    && echt.gereden === 23 && echt.laatste.naam === 'Yas Marina', `${echt?.gereden} ${echt?.laatste?.naam}`);
  const inhoud = PADEN.map((x) => lees(...x.split('/'), 'index.html').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/\s+/g, ' '));
  const getallen = (code) => ['kwalificatie', 'stand', 'vorige', 'willekeurig']
    .map((x) => new Intl.NumberFormat(code, { maximumFractionDigits: 1 }).format(echt.gemiddeld[x].gemiddeld));
  check('met de gemiddelden uit het bestand, in het Nederlands en het Engels',
    getallen('nl').every((x) => inhoud[0].includes(x)) && getallen('en').every((x) => inhoud[1].includes(x)), getallen('nl').join());
  // Officieel, na de gridstraf van Antonelli in Las Vegas (formula1.com): 15 van de 23.
  check('wie van pole startte won 15 van de 23 races, en de gridstraf in Las Vegas staat erbij', echt.pole.gewonnen === 15 && echt.pole.races === 23
    && inhoud[0].includes('won wie van pole startte 15 van de 23 races')
    && inhoud[0].includes('In Las Vegas was Kimi Antonelli de snelste in de kwalificatie, maar door een gridstraf startte Max Verstappen van pole.')
    && inhoud[1].includes('In Las Vegas, Kimi Antonelli was fastest in qualifying, but a grid penalty put Max Verstappen on pole.'), JSON.stringify(echt.pole));
  const beelden = ['nl', 'en'].map((code) => readFileSync(join(wortel, BEELD(code))));
  check('de grafiek als plaatje is er in beide talen (1080 bij 1350), en de pagina linkt ernaar',
    beelden.every((x) => x.toString('latin1', 1, 4) === 'PNG' && x.readUInt32BE(16) === 1080 && x.readUInt32BE(20) === 1350)
      && PADEN.every((x, i) => lees(...x.split('/'), 'index.html').includes(BEELD(i ? 'en' : 'nl'))), beelden.map((x) => x.length).join());
  check('de CSV online is die van het bestand, met een regel per race', lees(...CSV_PAD.split('/')) === csv(echt) && csv(echt).trim().split('\n').length === 24);
  check('in de sitemap en in llms.txt', PADEN.every((x) => lees('sitemap.xml').includes(`/${x}/`)) && lees('llms.txt').includes('how-predictable-was-f1-2026'));
  const races = RACEPAGINAS.filter((pg) => pg.soort === 'race');
  const naar = (pad, code) => lees(...pad.split('/'), 'index.html').includes(`${PADEN[code === 'nl' ? 0 : 1]}/"`);
  const mis = ['nl', 'en'].flatMap((code) => [{ id: 'puntentelling', pad: code === 'nl' ? 'f1-poule-puntentelling' : 'en/f1-prediction-scoring-system' },
    ...races.map((pg) => ({ id: pg.id, pad: pg.talen[code].pad }))].filter((x) => !naar(x.pad, code)).map((x) => `${code} ${x.id}`));
  check('de gids over de puntentelling en elke racepagina linken ernaartoe', races.length > 0 && mis.length === 0, mis.join());
}

// ---- 2 tot en met 4. de pagina uit de data ------------------------------------------------
const d = Array.from({ length: 20 }, (_, i) => String(i + 1));
const schud = (zaad) => {
  const a = [...d]; let z = zaad;
  for (let i = a.length - 1; i > 0; i--) { z = (z * 16807) % 2147483647; const j = z % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const NAMEN = ['Melbourne', 'Shanghai', 'Suzuka', 'Sakhir', 'Miami Gardens', 'Spa-Francorchamps', 'Monza', 'São Paulo'];
const RIJEN = NAMEN.map((name, i) => ({ season: 2026, round: i + 1, name, afgelast: name === 'Sakhir',
  deadline_race: `2026-0${3 + Math.floor(i / 3)}-1${i}T05:00:00Z`, drivers: d,
  quali_result: name === 'Sakhir' ? null : schud(i + 11), race_result: name === 'Sakhir' ? null : i === 2 ? schud(13) : schud(i + 31) }));
// Van pole startte de snelste in de kwalificatie, behalve in de tweede race: daar
// kreeg die een gridstraf en startte nummer twee van pole.
const iemand = (nr) => ({ nr, naam: `Coureur Nummer${nr}` });
const POLEN = polenUit({ circuits: [{ perRace: RIJEN.filter((r) => r.quali_result).map((r, i) => ({ datum: r.deadline_race.slice(0, 10),
  pole: iemand(r.quali_result[i === 1 ? 1 : 0]), ...(i === 1 ? { snelste: iemand(r.quali_result[0]) } : {}) })) }] });
const DATA = voorspelbaarheid(RIJEN, Object.fromEntries(d.map((n) => [n, { naam: `Coureur NUMMER${n}`, team: 'Team' }])), POLEN);
const pg = statistiekPagina(DATA);
const tekst = (t) => JSON.stringify(t);
{
  const nl = pg.talen.nl; const en = pg.talen.en;
  const g = (s, code) => new Intl.NumberFormat(code, { maximumFractionDigits: 1 }).format(DATA.gemiddeld[s].gemiddeld);
  check('Nederlands en Engels, met hun eigen pad', nl.pad === 'f1-2026-voorspelbaarheid' && en.pad === 'en/how-predictable-was-f1-2026'
    && pg.soort === 'data');
  check('de zin met de uitkomst: de gemiddelden, het maximum, het aantal races, het jaar en de bron',
    nl.kort.includes(`gemiddeld ${g('kwalificatie', 'nl')} van de 50 punten`) && nl.kort.includes(`${DATA.gereden} races`)
      && nl.kort.includes('2026') && nl.kort.includes('Predict the Race, op basis van OpenF1')
      && nl.kort.includes(g('willekeurig', 'nl')) && en.kort.includes(`${g('kwalificatie', 'en')} of 50 points`), nl.kort);
  check('de voorspelbaarste race en wie van pole won komen uit de data',
    tekst(nl).includes(`het best in ${plaats(DATA.best[0].naam, 'nl')}: ${DATA.best[0].punten} van de 50 punten`)
      && tekst(nl).includes(`won wie van pole startte ${DATA.pole.gewonnen} van de ${DATA.pole.races} races`)
      && tekst(nl).includes(`De andere ${DATA.pole.races - DATA.pole.gewonnen} werden gewonnen`), DATA.best[0].naam);
  const snelst = RIJEN[1].quali_result;
  check('na een gridstraf staat erbij wie de snelste was en wie van pole startte, alleen bij die race',
    tekst(nl).includes(`In Shanghai was Coureur Nummer${snelst[0]} de snelste in de kwalificatie, maar door een gridstraf startte Coureur Nummer${snelst[1]} van pole.`)
      && tekst(en).includes(`In Shanghai, Coureur Nummer${snelst[0]} was fastest in qualifying, but a grid penalty put Coureur Nummer${snelst[1]} on pole.`)
      && (tekst(nl).match(/gridstraf startte/g) ?? []).length === 1, nl.secties.find((x) => x.id === 'pole').kort);
  const samen = statistiekPagina({ ...DATA, slechtst: [{ ronde: 1, naam: 'Yas Marina', punten: 4 }, { ronde: 2, naam: 'Mexico City', punten: 4 }, { ronde: 3, naam: 'Suzuka', punten: 8 }] });
  check('delen twee races de laagste score, dan staan ze er allebei, met de bekende naam',
    tekst(samen.talen.nl).includes('Het minst leverde hij op in Abu Dhabi en Mexico-Stad: 4 punten.')
      && tekst(samen.talen.en).includes('It scored least in Abu Dhabi and Mexico City: only 4 points.'), samen.talen.nl.secties.find((x) => x.id === 'voorspelbaarst').kort);
  const perRace = nl.secties.find((s) => s.id === 'per-race').tabel;
  check('per race een regel, de afgelaste niet; een willekeurige top 10 is elke race evenveel waard en staat dus in de zin, niet in een kolom',
    perRace.rijen.length === DATA.gereden && !perRace.rijen.some((r) => r[0] === 'Sakhir') && perRace.kop.length === 4 && perRace.rijen.every((r) => r.length === 4)
      && perRace.rijen[0][2] === '-' && perRace.rijen[0][3] === '-'
      && nl.secties.find((s) => s.id === 'per-race').kort.endsWith(`Een willekeurige top 10 is elke race gemiddeld ${g('willekeurig', 'nl')} punten waard.`), JSON.stringify(perRace.rijen[0]));
  const verschil = statistiekPagina({ ...DATA, races: DATA.races.map((r, i) => (i ? r : { ...r, punten: { ...r.punten, willekeurig: 5.1 } })) }).talen.nl.secties.find((s) => s.id === 'per-race');
  check('scheelt het per race wel, dan is het een kolom', verschil.tabel.kop.length === 5 && verschil.tabel.rijen.every((r) => r.length === 5)
    && !verschil.kort.includes('willekeurige'), JSON.stringify(verschil.tabel.rijen[0]));
  // De grafiek: elke race, de voorspelbaarste bovenaan, tegen het maximum.
  const staven = nl.secties.find((s) => s.staven).staven;
  check('de grafiek: elke race een staaf van de 50, de meeste punten bovenaan, met het gemiddelde als lijn',
    staven.max === 50 && staven.rijen.length === DATA.gereden && staven.rijen.every((r, i) => !i || staven.rijen[i - 1].waarde >= r.waarde)
      && staven.rijen[0].naam === plaats(DATA.best[0].naam, 'nl') && staven.rijen[0].waarde === DATA.best[0].punten
      && staven.lijn.waarde === DATA.gemiddeld.kwalificatie.gemiddeld && staven.lijn.tekst === `gemiddeld ${g('kwalificatie', 'nl')}`
      && staven.rijen.every((r) => r.uitleg.startsWith(`${r.naam}: kwalificatie ${r.waarde}, WK-stand `)), JSON.stringify(staven.rijen.slice(0, 2)));
  check('de afgelaste race staat bij de beperkingen', tekst(nl).includes('(Sakhir)') && tekst(en).includes('(Sakhir)'));
  check('de link naar de CSV klopt vanuit elke map',
    nl.secties.at(-1).knop.href === `../${CSV_PAD}` && en.secties.at(-1).knop.href === `../../${CSV_PAD}`);
  // Een race met een eigen pagina linkt ernaartoe; de andere zijn tekst.
  const eigen = RACEDATA.races.find((r) => r.slug === 'abu-dhabi');
  const dag = eigen.sessies.find((x) => x.naam === 'Race').start.slice(0, 10);
  const metPagina = statistiekPagina({ ...DATA, races: [{ ...DATA.races[0] }, { ...DATA.races[1], naam: 'Yas Marina', datum: dag }] });
  const rijen = (code) => metPagina.talen[code].secties.find((x) => x.id === 'per-race').tabel.rijen.map((r) => r[0]);
  check('een race met een eigen pagina linkt ernaartoe, een andere niet', JSON.stringify(rijen('nl')) === JSON.stringify(['Melbourne', { tekst: 'Abu Dhabi', pagina: 'race-abu-dhabi' }]),
    JSON.stringify(rijen('nl')));
  check('geen streepjes, emoji of plekhouders', !/[–—]|\p{Extended_Pictographic}|\{[a-zA-Z]+\}/u.test(tekst(pg.talen)),
    (tekst(pg.talen).match(/.{0,20}([–—]|\{[a-zA-Z]+\}).{0,20}/u) ?? [''])[0]);
  check('de CSV hoort bij de pagina', pg.csv.pad === CSV_PAD && pg.csv.inhoud.split('\n').length === DATA.gereden + 2);
}
check('zonder data geen pagina', statistiekPagina(null) === null && statistiekPagina({ races: [] }) === null
  && statistiekPagina({ ...DATA, gemiddeld: { ...DATA.gemiddeld, willekeurig: null } }) === null);

// ---- 5. aangezet, in een kopie ------------------------------------------------------------
const kopie = mkdtempSync(join(tmpdir(), 'statistiekpagina-'));
execSync(`tar --exclude=./node_modules --exclude=./.git -cf - . | (cd "${kopie}" && tar xf -)`, { cwd: wortel, shell: '/bin/bash' });
symlinkSync(join(wortel, 'node_modules'), join(kopie, 'node_modules'));
writeFileSync(join(kopie, 'site', 'data', 'statistiek-2026.json'), JSON.stringify(DATA));
const maak = spawnSync('node', [join(kopie, 'scripts', 'maak-site.mjs')], { env: { ...process.env, PTR_CONCEPT: '1' }, encoding: 'utf8' });
check('aangezet maakt de generator de twee pagina\'s en de CSV', maak.status === 0
  && existsSync(join(kopie, 'f1-2026-voorspelbaarheid', 'index.html')) && existsSync(join(kopie, 'en', 'how-predictable-was-f1-2026', 'index.html'))
  && readFileSync(join(kopie, CSV_PAD), 'utf8') === pg.csv.inhoud, maak.stderr.slice(0, 300));
check('en zet ze in de sitemap en in llms.txt, onder Data',
  readFileSync(join(kopie, 'sitemap.xml'), 'utf8').includes('/f1-2026-voorspelbaarheid/')
    && /## Data\n[\s\S]*how-predictable-was-f1-2026/.test(readFileSync(join(kopie, 'llms.txt'), 'utf8')));
{
  const html = readFileSync(join(kopie, 'en', 'how-predictable-was-f1-2026', 'index.html'), 'utf8');
  const graaf = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1].replace(/<\\\//g, '</'))['@graph'];
  const set = graaf.find((x) => x['@type'] === 'Dataset');
  check('met een Dataset in de JSON-LD die naar de CSV wijst, voor 2026',
    set?.distribution?.[0]?.contentUrl?.endsWith(`/${CSV_PAD}`) && set.distribution[0].encodingFormat === 'text/csv'
      && set.temporalCoverage === '2026' && set.variableMeasured.some((v) => v.name === 'The qualifying result'), JSON.stringify(set)?.slice(0, 300));
}
{
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 360, height: 760 } });
  const breed = [];
  const lengtes = [];
  for (const pad of ['f1-2026-voorspelbaarheid', 'en/how-predictable-was-f1-2026']) {
    await page.goto(`file://${join(kopie, pad, 'index.html')}`);
    breed.push(await page.evaluate(() => Math.max(document.documentElement.scrollWidth,
      ...[...document.querySelectorAll('table, .staven li, .staven .lijn span')].map((t) => Math.ceil(t.getBoundingClientRect().right)))));
    // Een staaf is zo lang als zijn punten: de langste hoort bij de meeste.
    lengtes.push(await page.$$eval('.staven li', (li) => li.map((x) => [Number(x.querySelector('b').textContent),
      x.querySelector('.baan i').getBoundingClientRect().width / x.querySelector('.baan').getBoundingClientRect().width])));
  }
  check('op 360 pixels past alles, ook de tabel per race en de grafiek', breed.every((b) => b <= 360), breed.join(', '));
  check('elke staaf is zijn deel van de 50 punten lang', lengtes.every((l) => l.length === DATA.gereden && l.every(([n, deel]) => Math.abs(deel - n / 50) < 0.01)),
    JSON.stringify(lengtes[0]?.slice(0, 3)));
  await browser.close();
}
// Een nieuw seizoen begint met STATISTIEK_LIVE uit.
{
  const script = join(kopie, 'scripts', 'statistiekpagina.mjs');
  writeFileSync(script, readFileSync(script, 'utf8').replace('STATISTIEK_LIVE = true', 'STATISTIEK_LIVE = false'));
  const uit = spawnSync('node', [join(kopie, 'scripts', 'maak-site.mjs')], { env: { ...process.env, PTR_CONCEPT: '' }, encoding: 'utf8' });
  const gids = readFileSync(join(kopie, 'f1-poule-puntentelling', 'index.html'), 'utf8');
  check('uitgezet: niets in de sitemap of llms.txt, en geen link ernaartoe', uit.status === 0
    && !readFileSync(join(kopie, 'sitemap.xml'), 'utf8').includes('voorspelbaar') && !readFileSync(join(kopie, 'llms.txt'), 'utf8').includes('predictable-was')
    && !gids.includes('voorspelbaarheid'), uit.stderr.slice(0, 200));
}
rmSync(kopie, { recursive: true, force: true });

process.exit(afronden() ? 0 : 1);
