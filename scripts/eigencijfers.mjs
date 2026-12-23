#!/usr/bin/env node
/**
 * De eigen cijfers per maand in docs/zoekplan/meting.md: nieuwe poules, nieuwe
 * spelers, en bezoeken aan de site en de app. Zo hoeft niemand ze uit het
 * beheer over te typen.
 *
 *   node scripts/eigencijfers.mjs           ophalen en de regel schrijven
 *   DROOG=1 node scripts/eigencijfers.mjs   alleen in de log
 *
 * Draait elke maandag in .github/workflows/zoekcijfers.yml, met dezelfde
 * sleutel als de sync (SUPABASE_KEY). Alleen aantallen: geen namen, codes of
 * adressen, ook niet in de log, want die is openbaar. Zonder sleutel doet het
 * niets en zakt het niet.
 *
 * Elke run schrijft de regel van deze maand, en in de eerste acht dagen van een
 * maand ook die van de vorige: die was bij de vorige run nog niet af. Wat er bij
 * "opmerking" staat blijft staan. De maanden voor december 2026 blijven zoals
 * ze met de hand zijn ingevuld: in de bezoeken van november zitten onze eigen
 * testrondes nog (BEDIENING §16).
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const wortel = join(dirname(fileURLToPath(import.meta.url)), '..');
export const METING_PAD = 'docs/zoekplan/meting.md';
export const VANAF = '2026-12';
const KOP = '| maand | nieuwe poules | nieuwe spelers | bezoeken site | bezoeken app | opmerking |';
const PAGINA = 1000;

/** De maanden die deze run schrijft, de oudste eerst: '2026-12', '2027-01'. */
export function maanden(vandaag) {
  const [jaar, maand, dag] = vandaag.split('-').map(Number);
  const m = (j, n) => new Date(Date.UTC(j, n - 1, 1)).toISOString().slice(0, 7);
  return [...(dag <= 8 ? [m(jaar, maand - 1)] : []), m(jaar, maand)].filter((x) => x >= VANAF);
}

/** De eerste dag van een maand en die van de maand erna. */
export function grenzen(maand) {
  const [jaar, n] = maand.split('-').map(Number);
  return [`${maand}-01`, new Date(Date.UTC(jaar, n, 1)).toISOString().slice(0, 10)];
}

const maandNaam = (maand) => {
  const [jaar, n] = maand.split('-').map(Number);
  return `${new Intl.DateTimeFormat('nl', { month: 'short', timeZone: 'UTC' }).format(Date.UTC(jaar, n - 1, 1)).replace('.', '')} ${jaar}`;
};

/** De regel van een maand erin of over de oude heen, op volgorde; de opmerking blijft. */
export function zetRegel(md, maand, c) {
  const regels = md.split('\n');
  const kop = regels.indexOf(KOP);
  if (kop === -1) throw new Error(`${METING_PAD}: de tabel "Eigen cijfers" staat er niet meer in`);
  let eind = kop + 2;
  while (regels[eind]?.startsWith('|')) eind++;
  const naam = maandNaam(maand);
  const oud = regels.findIndex((r, i) => i > kop + 1 && i < eind && r.startsWith(`| ${naam} `));
  const opmerking = oud === -1 ? '' : regels[oud].split('|').slice(6, -1).join('|').trim();
  const regel = `| ${naam} | ${c.poules} | ${c.spelers} | ${c.site} | ${c.app} | ${opmerking ? `${opmerking} ` : ''}|`;
  if (oud === -1) regels.splice(eind, 0, regel); else regels[oud] = regel;
  return regels.join('\n');
}

// Hoeveel rijen, zonder ze op te halen: PostgREST zegt het in content-range.
async function aantal(basis, sleutel, tabel, [van, tot]) {
  const res = await fetch(`${basis}/rest/v1/${tabel}?select=created_at&created_at=gte.${van}&created_at=lt.${tot}`, {
    headers: { apikey: sleutel, Authorization: `Bearer ${sleutel}`, Prefer: 'count=exact', Range: '0-0' } });
  // 416: er is geen enkele rij, dus ook geen eerste.
  if (!res.ok && res.status !== 416) throw new Error(`${tabel} gaf ${res.status}`);
  const n = Number(res.headers.get('content-range')?.split('/')[1]);
  if (!Number.isInteger(n)) throw new Error(`${tabel}: geen aantal in content-range`);
  return n;
}

// De som van een teltabel (een rij per dag en pagina), in stukken van duizend.
async function som(basis, sleutel, tabel, [van, tot]) {
  let totaal = 0;
  for (let vanaf = 0; ; vanaf += PAGINA) {
    const res = await fetch(`${basis}/rest/v1/${tabel}?select=aantal&dag=gte.${van}&dag=lt.${tot}&order=dag,pad&limit=${PAGINA}&offset=${vanaf}`, {
      headers: { apikey: sleutel, Authorization: `Bearer ${sleutel}` } });
    if (!res.ok) throw new Error(`${tabel} gaf ${res.status}`);
    const rijen = await res.json();
    totaal += rijen.reduce((n, r) => n + r.aantal, 0);
    if (rijen.length < PAGINA) return totaal;
  }
}

export async function ophalen(basis, sleutel, maand) {
  const g = grenzen(maand);
  return {
    poules: await aantal(basis, sleutel, 'pools', g),
    spelers: await aantal(basis, sleutel, 'pool_members', g),
    site: await som(basis, sleutel, 'site_bezoeken', g),
    app: await som(basis, sleutel, 'bezoeken', g),
  };
}

async function main() {
  const sleutel = process.env.SUPABASE_KEY;
  if (!sleutel) { console.log('Geen SUPABASE_KEY: geen eigen cijfers, niets geschreven.'); return; }
  const basis = process.env.SUPABASE_URL
    ?? readFileSync(join(wortel, 'app', 'index.html'), 'utf8').match(/const SUPABASE_URL = '([^']+)';/)?.[1];
  if (!basis) throw new Error('app/index.html: SUPABASE_URL niet gevonden');
  const pad = join(wortel, METING_PAD);
  let md = readFileSync(pad, 'utf8');
  for (const maand of maanden(process.env.VANDAAG ?? new Date().toISOString().slice(0, 10))) {
    const c = await ophalen(basis, sleutel, maand);
    console.log(`${maand}: ${c.poules} nieuwe poules, ${c.spelers} nieuwe spelers, ${c.site} bezoeken aan de site, ${c.app} aan de app`);
    md = zetRegel(md, maand, c);
  }
  if (process.env.DROOG) console.log('DROOG: niets geschreven');
  else writeFileSync(pad, md);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
