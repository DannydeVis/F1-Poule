// De eigen cijfers per maand in docs/zoekplan/meting.md (23 december).
//
// Danny vulde ze met de hand in, of niet. Nu schrijft de workflow "Zoekcijfers"
// ze elke maandag. Draait zonder internet, tegen een nagebootste PostgREST. Wat
// hier vastligt:
//   1. Welke maanden een run schrijft: deze, in de eerste acht dagen ook de
//      vorige, en niets van voor december 2026 (daar zitten onze eigen
//      testrondes nog in).
//   2. Een regel per maand, op volgorde; een tweede keer in dezelfde maand
//      schrijft eroverheen en de opmerking blijft staan. De rest van het bestand
//      verandert niet. Zonder de tabel een duidelijke fout.
//   3. Het script telt poules en spelers zonder ze op te halen (count=exact, een
//      regel hoogstens), telt bezoeken op over meer dan duizend rijen, vraagt
//      alleen die maand op, en zet alleen aantallen in de log.
//   4. Zonder sleutel doet het niets en is de run groen; met DROOG schrijft het
//      niets; geeft de database een fout, dan zakt de run en schrijft het niets.
//   5. De workflow geeft de sleutel mee, elke maandag, en legt ook vast als er
//      alleen iets in meting.md veranderd is.

import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, cpSync } from 'node:fs';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { maakControle, wortel } from './hulp.mjs';
import { maanden, grenzen, zetRegel, METING_PAD, VANAF } from '../scripts/eigencijfers.mjs';

const { check, afronden } = maakControle('eigen cijfers per maand');

// ---- 1. welke maanden -----------------------------------------------------------------
check('midden in de maand alleen die maand', maanden('2027-01-18').join() === '2027-01');
check('in de eerste acht dagen ook de vorige, ook over de jaarwisseling', maanden('2027-01-04').join() === '2026-12,2027-01'
  && maanden('2027-03-08').join() === '2027-02,2027-03' && maanden('2027-03-09').join() === '2027-03');
check(`niets van voor ${VANAF}`, maanden('2026-12-07').join() === '2026-12' && maanden('2026-11-20').length === 0);
check('de grenzen van een maand', grenzen('2026-12').join() === '2026-12-01,2027-01-01' && grenzen('2027-02').join() === '2027-02-01,2027-03-01');

// ---- 2. de regel ------------------------------------------------------------------------
const MD = readFileSync(join(wortel, METING_PAD), 'utf8');
{
  const c = { poules: 5, spelers: 9, site: 120, app: 80 };
  const een = zetRegel(MD, '2031-01', c);
  const tabel = (md) => md.split('## Eigen cijfers')[1].split('\n## ')[0].split('\n').filter((r) => /^\| \w+ \d{4}/.test(r));
  check('de tabel staat in meting.md, met oktober, november en december', tabel(MD).length >= 3
    && ['okt 2026', 'nov 2026', 'dec 2026'].every((m, i) => tabel(MD)[i].startsWith(`| ${m} `)), tabel(MD).map((r) => r.slice(0, 14)).join());
  check('een nieuwe maand komt onderaan de tabel, de rest blijft gelijk', tabel(een).at(-1) === '| jan 2031 | 5 | 9 | 120 | 80 | |'
    && tabel(een).slice(0, -1).join() === tabel(MD).join() && een.replace('| jan 2031 | 5 | 9 | 120 | 80 | |\n', '') === MD, tabel(een).at(-1));
  const metTekst = een.replace('| jan 2031 | 5 | 9 | 120 | 80 | |', '| jan 2031 | 5 | 9 | 120 | 80 | testweek |');
  const twee = zetRegel(metTekst, '2031-01', { poules: 6, spelers: 11, site: 150, app: 90 });
  check('dezelfde maand nog een keer: de getallen nieuw, de opmerking blijft, geen tweede regel',
    tabel(twee).at(-1) === '| jan 2031 | 6 | 11 | 150 | 90 | testweek |' && tabel(twee).length === tabel(een).length, tabel(twee).at(-1));
  let fout = '';
  try { zetRegel('# leeg\n', '2031-01', c); } catch (e) { fout = e.message; }
  check('zonder de tabel een duidelijke fout', /Eigen cijfers/.test(fout), fout);
}

// ---- 3 en 4. het script, tegen een nagebootste database ------------------------------------
const verzoeken = [];
let stuk = false;
// Drie pagina's bezoeken aan de site: 1000 + 1000 + 40 rijen van 2.
const RIJEN = { site_bezoeken: 2040, bezoeken: 93 };
const server = createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  const tabel = u.pathname.split('/').at(-1);
  verzoeken.push({ tabel, zoek: u.search, kop: req.headers });
  if (stuk && tabel === 'bezoeken') { res.writeHead(500); return res.end('{}'); }
  if (tabel === 'pools') { res.writeHead(206, { 'content-type': 'application/json', 'content-range': '0-0/7' }); return res.end('[{"created_at":"2027-01-05"}]'); }
  // Geen enkele speler: PostgREST geeft dan 416 met */0.
  if (tabel === 'pool_members') { res.writeHead(416, { 'content-range': '*/0' }); return res.end('{}'); }
  const [limiet, vanaf] = ['limit', 'offset'].map((k) => Number(u.searchParams.get(k)));
  const n = Math.max(0, Math.min(limiet, RIJEN[tabel] - vanaf));
  res.writeHead(200, { 'content-type': 'application/json' });
  return res.end(JSON.stringify(Array.from({ length: n }, () => ({ aantal: 2 }))));
});
await new Promise((klaar) => server.listen(0, '127.0.0.1', klaar));
const map = mkdtempSync(join(tmpdir(), 'eigencijfers-'));
for (const d of ['scripts', 'app', 'docs/zoekplan']) mkdirSync(join(map, d), { recursive: true });
cpSync(join(wortel, 'scripts', 'eigencijfers.mjs'), join(map, 'scripts', 'eigencijfers.mjs'));
cpSync(join(wortel, 'app', 'index.html'), join(map, 'app', 'index.html'));
const pad = join(map, METING_PAD);
const draai = (extra = {}) => new Promise((klaar) => {
  writeFileSync(pad, MD);
  verzoeken.length = 0;
  const p = spawn(process.execPath, [join(map, 'scripts', 'eigencijfers.mjs')], { env: { ...process.env, SUPABASE_KEY: 'geheim-1', DROOG: '',
    SUPABASE_URL: `http://127.0.0.1:${server.address().port}`, VANDAAG: '2027-01-18', ...extra } });
  let uit = '';
  p.stdout.on('data', (d) => { uit += d; });
  p.stderr.on('data', (d) => { uit += d; });
  p.on('close', (code) => klaar({ code, uit, md: readFileSync(pad, 'utf8') }));
});
{
  const r = await draai();
  check('de regel van januari: 7 poules, 0 spelers, en de bezoeken over drie pagina\'s rijen opgeteld', r.code === 0
    && r.md.includes('| jan 2027 | 7 | 0 | 4080 | 186 | |'), `${r.code} ${r.uit.trim()}`);
  const tellen = verzoeken.filter((v) => /pool/.test(v.tabel));
  check('poules en spelers worden geteld, niet opgehaald', tellen.length === 2
    && tellen.every((v) => v.kop.prefer === 'count=exact' && v.kop.range === '0-0' && /select=created_at&/.test(v.zoek)), tellen.map((v) => v.zoek).join(' '));
  check('alleen die maand, met de sleutel', verzoeken.every((v) => /gte\.2027-01-01/.test(v.zoek) && /lt\.2027-02-01/.test(v.zoek)
    && v.kop.authorization === 'Bearer geheim-1') && verzoeken.filter((v) => v.tabel === 'site_bezoeken').length === 3, String(verzoeken.length));
  check('in de log alleen aantallen, geen sleutel', /2027-01: 7 nieuwe poules, 0 nieuwe spelers, 4080 bezoeken aan de site, 186 aan de app/.test(r.uit)
    && !r.uit.includes('geheim-1'), r.uit.trim());
  const begin = await draai({ VANDAAG: '2027-01-04' });
  check('begin januari ook december, met de opmerking die er al stond', /\| dec 2026 \| 7 \| 0 \| 4080 \| 186 \| .*6 december/.test(begin.md)
    && begin.md.includes('| jan 2027 | 7 |') && begin.md.includes('| nov 2026 | 9 | 31 | ongeveer 660 |'), begin.md.match(/\| dec 2026.*/)?.[0]);
  const droog = await draai({ DROOG: '1' });
  check('met DROOG alleen in de log', droog.code === 0 && droog.md === MD && /DROOG: niets geschreven/.test(droog.uit), droog.uit.trim());
  const zonder = await draai({ SUPABASE_KEY: '' });
  check('zonder sleutel niets, en groen', zonder.code === 0 && zonder.md === MD && verzoeken.length === 0 && /Geen SUPABASE_KEY/.test(zonder.uit), zonder.uit.trim());
  stuk = true;
  const fout = await draai();
  check('geeft de database een fout, dan zakt de run en verandert er niets', fout.code !== 0 && fout.md === MD && /bezoeken gaf 500/.test(fout.uit)
    && !fout.uit.includes('geheim-1'), fout.uit.trim().slice(-160));
}
server.close();
rmSync(map, { recursive: true, force: true });

// ---- 5. de workflow -----------------------------------------------------------------------
{
  const wf = readFileSync(join(wortel, '.github', 'workflows', 'zoekcijfers.yml'), 'utf8');
  const stap = wf.split('- name: Eigen cijfers')[1]?.split('- name:')[0] ?? '';
  check('de workflow draait het elke maandag, met de sleutel als secret', /cron: '\d+ \d+ \* \* 1'/.test(wf)
    && /SUPABASE_KEY: \$\{\{ secrets\.SUPABASE_KEY \}\}/.test(stap) && /run: node scripts\/eigencijfers\.mjs/.test(stap), stap);
  // De twee delen hebben niets met elkaar te maken: weigert Search Console, dan
  // komen de eigen cijfers er gewoon in.
  check('ook als Search Console weigert, en dan legt hij het vast', /if: always\(\)/.test(stap)
    && /if: always\(\)/.test(wf.split('- name: Vastleggen')[1] ?? '') && /git add docs\/zoekplan\/meting\.md\n/.test(wf));
}

process.exit(afronden() ? 0 : 1);
