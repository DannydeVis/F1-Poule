/**
 * De datapagina "Hoe voorspelbaar was F1 in 2026?" (zoekplan GEO 3.1), in de
 * vorm van de pagina's in site/paginas.mjs, gebouwd uit
 * site/data/statistiek-2026.json (scripts/statistiek.mjs).
 *
 * Online sinds 23 december 2026 (STATISTIEK_LIVE). Nagelopen tegen de uitslagen
 * op formula1.com: Suzuka, Las Vegas en Abu Dhabi, en wie er van pole startte bij
 * alle races. Voor een volgend seizoen: STATISTIEK_JAAR in scripts/statistiek.mjs,
 * en STATISTIEK_LIVE uit tot de finale gereden en nagelopen is (BEDIENING, "De
 * datapagina"). Met PTR_CONCEPT=1 maakt de generator hem dan toch, om hem te
 * bekijken; test/statistiekpagina.test.mjs doet dat in een kopie van de repo.
 *
 * Elk getal komt uit het bestand; de teksten noemen geen getal van zichzelf.
 * Een zin met de belangrijkste uitkomst staat er zo dat hij zonder de rest te
 * begrijpen is, met het getal, het jaar en de bron (zoekplan AEO).
 */

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STATISTIEK_JAAR, BESTAND, csv, netjes, plaats } from './statistiek.mjs';
import { RACEDATA, RACEPAGINAS } from './racepaginas.mjs';

const wortel = join(dirname(fileURLToPath(import.meta.url)), '..');
export const STATISTIEK_LIVE = true;
export const CSV_PAD = `data/voorspelbaarheid-${STATISTIEK_JAAR}.csv`;
// De grafiek als plaatje, om te delen (scripts/maak-statistiekbeeld.mjs).
export const BEELD = (code) => `site/beeld/voorspelbaarheid-${STATISTIEK_JAAR}-${code}.png`;

const vul = (tekst, v) => String(tekst).replace(/\{(\w+)\}/g, (heel, k) => (k in v ? String(v[k]) : heel));
const getal = (code, x) => new Intl.NumberFormat(code, { maximumFractionDigits: 1 }).format(x);
const opsom = (code, xs) => new Intl.ListFormat(code, { type: 'conjunction' }).format(xs);
// De eigen pagina van een race, op de dag van de race. Alleen voor races die er
// een hebben (site/races.mjs); gaan de racepagina's naar een volgend seizoen, dan
// vervalt de link vanzelf.
const racepaginaVan = (datum) => {
  const r = (RACEDATA?.races ?? []).find((x) => x.sessies?.some((y) => y.naam === 'Race' && String(y.start).slice(0, 10) === datum));
  return (r && RACEPAGINAS.find((pg) => pg.id === `race-${r.slug}`)) ?? null;
};

const T = {
  nl: {
    pad: 'f1-{jaar}-voorspelbaarheid',
    titel: 'Hoe voorspelbaar was F1 in {jaar}? | Predict the Race',
    omschrijving: 'Hoeveel punten een simpele voorspelling in {jaar} opleverde: de kwalificatie, de WK-stand, de vorige race of een willekeurige top 10. Per race, met de data.',
    kop: 'Hoe voorspelbaar was F1 in {jaar}?',
    kort: 'Wie in {jaar} bij elke race de uitslag van de kwalificatie als voorspelling voor de top 10 invulde, scoorde gemiddeld {kwali} van de {max} punten per race (Predict the Race, op basis van OpenF1, {gereden} races). De WK-stand vóór de race leverde gemiddeld {stand} op, de uitslag van de vorige race {vorige}, en een willekeurige top 10 maar {willekeurig}.',
    soorten: { kwalificatie: 'De uitslag van de kwalificatie', stand: 'De WK-stand vóór de race', vorige: 'De uitslag van de vorige race', willekeurig: 'Een willekeurige top 10' },
    gemiddeldVraag: 'Welke simpele voorspelling scoorde het best in {jaar}?',
    gemiddeldKort: 'In {jaar} scoorde de uitslag van de kwalificatie het best als voorspelling voor de race: gemiddeld {kwali} van de {max} punten. Dat is {keer} keer zoveel als een willekeurige top 10, die gemiddeld {willekeurig} punten opleverde.',
    gemiddeldTekst: 'Scoor je in je poule gemiddeld meer dan {kwali} punten op de top 10 van de race, dan doe je het beter dan wie alleen de kwalificatie overneemt.',
    gemiddeldBijschrift: 'Gemiddelde punten per race voor de top 10, {jaar}',
    gemiddeldKop: ['Voorspelling', 'Gemiddeld', 'Races'],
    perRaceVraag: 'Hoeveel punten leverde elke voorspelling per race op?',
    perRaceKort: 'Hieronder staat per race van {jaar} hoeveel van de {max} punten elke voorspelling opleverde voor de top 10. De eerste race had nog geen WK-stand en geen vorige race.{elkeRace}',
    elkeRace: ' Een willekeurige top 10 is elke race gemiddeld {willekeurig} punten waard.',
    perRaceBijschrift: 'Punten per race voor de top 10, {jaar}',
    perRaceKop: ['Race', 'Kwalificatie', 'WK-stand', 'Vorige race', 'Willekeurig'],
    besteVraag: 'Welke races waren het voorspelbaarst en het minst voorspelbaar?',
    besteKort: 'De uitslag van de kwalificatie voorspelde de race in {jaar} het best in {best}: {bestPunten} van de {max} punten. Het minst leverde hij op in {slechtst}: {slechtstPunten} punten.',
    stavenBijschrift: 'Punten per race met de uitslag van de kwalificatie als voorspelling, van de {max}. De races van {jaar}, de voorspelbaarste bovenaan.',
    stavenLijn: 'gemiddeld {kwali}',
    stavenUitleg: '{race}: kwalificatie {q}, WK-stand {s}, vorige race {v}',
    poleVraag: 'Hoe vaak won in {jaar} wie van pole startte?',
    poleKort: 'In {jaar} won wie van pole startte {gewonnen} van de {races} races ({deel}). De andere {rest} werden gewonnen door iemand die verder naar achteren startte.{straffen}',
    poleStraf: ' In {plaats} was {snelste} de snelste in de kwalificatie, maar door een gridstraf startte {pole} van pole.',
    methodeVraag: 'Hoe is dit uitgerekend?',
    methodeKort: 'Met de puntentelling van Predict the Race voor de top 10: 5 punten voor een coureur op de goede plek, 3 als hij één plek ernaast eindigde en 1 bij twee plekken ernaast. Het maximum is {max} punten per race.',
    methodeLijst: [
      'De uitslag van de kwalificatie: de volgorde van de kwalificatie, als voorspelling voor de race.',
      'De WK-stand vóór de race: de volgorde van het kampioenschap na de races en sprints ervoor, met de gewone punten (25, 18, 15 tot en met 1 voor de race, 8 tot en met 1 voor de sprint). Bij gelijke punten staat wie vaker hoger eindigde voor.',
      'De uitslag van de vorige race: de top 10 van de race ervoor.',
      'Een willekeurige top 10, zoals automatisch invullen in de app doet: niet nagespeeld, maar exact uitgerekend. Elke coureur staat met dezelfde kans op elke plek.',
    ],
    beperkingVraag: 'Wat zit er niet in?',
    beperkingKort: 'De voorspelling op de kwalificatie neemt de uitslag van de kwalificatie, niet de startopstelling: gridstraffen zitten er niet in. Afgelaste races tellen niet mee{afgelast}.{bijzonder} De uitslagen komen van OpenF1, net als de punten in de app.',
    afgelast: ' ({lijst})',
    dataVraag: 'Kan ik de data gebruiken?',
    dataKort: 'Ja. Alle cijfers per race staan in een CSV-bestand. De uitslagen komen van OpenF1 en vallen onder CC BY-NC-SA 4.0; noem bij gebruik Predict the Race en OpenF1 als bron.',
    dataKnop: 'De data als CSV',
    dataBeeld: 'De grafiek als plaatje',
    datasetNaam: 'Hoe voorspelbaar was F1 in {jaar}: punten per race voor vier simpele voorspellingen',
  },
  en: {
    pad: 'en/how-predictable-was-f1-{jaar}',
    titel: 'How predictable was F1 in {jaar}? | Predict the Race',
    omschrijving: 'How many points a simple prediction scored in {jaar}: qualifying, the standings, the previous race or a random top 10. Per race, with the data.',
    kop: 'How predictable was F1 in {jaar}?',
    kort: 'Anyone who entered the qualifying result as their top 10 prediction for every race in {jaar} scored {kwali} of {max} points per race on average (Predict the Race, based on OpenF1, {gereden} races). The championship standings before the race scored {stand} on average, the previous race result {vorige}, and a random top 10 only {willekeurig}.',
    soorten: { kwalificatie: 'The qualifying result', stand: 'The standings before the race', vorige: 'The previous race result', willekeurig: 'A random top 10' },
    gemiddeldVraag: 'Which simple prediction scored best in {jaar}?',
    gemiddeldKort: 'In {jaar} the qualifying result was the best simple prediction for the race: {kwali} of {max} points on average. That is {keer} times as much as a random top 10, which scored {willekeurig} points on average.',
    gemiddeldTekst: 'If you average more than {kwali} points on the race top 10, you are doing better than someone who simply copies qualifying.',
    gemiddeldBijschrift: 'Average points per race for the top 10, {jaar}',
    gemiddeldKop: ['Prediction', 'Average', 'Races'],
    perRaceVraag: 'How many points did each prediction score per race?',
    perRaceKort: 'The table shows, for every race of {jaar}, how many of the {max} points each prediction scored for the top 10. The first race had no standings and no previous race yet.{elkeRace}',
    elkeRace: ' A random top 10 is worth {willekeurig} points on average in every race.',
    perRaceBijschrift: 'Points per race for the top 10, {jaar}',
    perRaceKop: ['Race', 'Qualifying', 'Standings', 'Previous race', 'Random'],
    besteVraag: 'Which races were the most and the least predictable?',
    besteKort: 'In {jaar}, the qualifying result predicted the race best in {best}: {bestPunten} of {max} points. It scored least in {slechtst}: only {slechtstPunten} points.',
    stavenBijschrift: 'Points per race with the qualifying result as the prediction, out of {max}. The races of {jaar}, most predictable first.',
    stavenLijn: 'average {kwali}',
    stavenUitleg: '{race}: qualifying {q}, standings {s}, previous race {v}',
    poleVraag: 'How often did the driver on pole win in {jaar}?',
    poleKort: 'In {jaar} the driver who started from pole won {gewonnen} of {races} races ({deel}). The other {rest} were won from further back on the grid.{straffen}',
    poleStraf: ' In {plaats}, {snelste} was fastest in qualifying, but a grid penalty put {pole} on pole.',
    methodeVraag: 'How was this calculated?',
    methodeKort: 'With the Predict the Race scoring for the top 10: 5 points for a driver in the right place, 3 if he finished one place off and 1 for two places off. The maximum is {max} points per race.',
    methodeLijst: [
      'The qualifying result: the qualifying order, as a prediction for the race.',
      'The standings before the race: the championship order after the races and sprints before it, with the usual points (25, 18, 15 down to 1 for the race, 8 down to 1 for the sprint). On equal points, whoever finished higher more often goes first.',
      'The previous race result: the top 10 of the race before.',
      'A random top 10, as autofill in the app does: not simulated but calculated exactly. Every driver has the same chance of every place.',
    ],
    beperkingVraag: 'What is not included?',
    beperkingKort: 'The qualifying prediction uses the qualifying result, not the starting grid: grid penalties are not included. Cancelled races do not count{afgelast}.{bijzonder} The results come from OpenF1, the same as the points in the app.',
    afgelast: ' ({lijst})',
    dataVraag: 'Can I use the data?',
    dataKort: 'Yes. All figures per race are in a CSV file. The results come from OpenF1 and fall under CC BY-NC-SA 4.0; name Predict the Race and OpenF1 as the source when you use them.',
    dataKnop: 'The data as CSV',
    dataBeeld: 'The chart as an image',
    datasetNaam: 'How predictable was F1 in {jaar}: points per race for four simple predictions',
  },
};

// Wat er dat jaar anders was en een lezer anders mist.
const BIJZONDER = {
  2026: {
    nl: ' De Grand Prix van Bahrein werd in oktober in Maleisië ingehaald en staat in de tabel als Kuala Lumpur.',
    en: ' The Bahrain Grand Prix was run in Malaysia in October and is listed as Kuala Lumpur.',
  },
};

export function leesStatistiek() {
  const pad = join(wortel, BESTAND);
  return existsSync(pad) ? JSON.parse(readFileSync(pad, 'utf8')) : null;
}

/** De pagina uit de data, of null als er niets te laten zien is. */
export function statistiekPagina(data) {
  if (!data?.races?.length || !data.gemiddeld?.kwalificatie || !data.gemiddeld?.willekeurig) return null;
  const jaar = data.jaar;
  const talen = {};
  for (const [code, K] of Object.entries(T)) {
    const g = (s) => (data.gemiddeld[s] ? getal(code, data.gemiddeld[s].gemiddeld) : '-');
    const pad = vul(K.pad, { jaar });
    const terug = '../'.repeat(pad.split('/').length);
    const naam = (r) => plaats(r.naam, code);
    // De race met de meeste of de minste punten, of alle races die dat delen.
    const gelijk = (xs) => opsom(code, xs.filter((x) => x.punten === xs[0].punten).map(naam));
    // Een race met een eigen pagina linkt ernaartoe.
    const metLink = (r) => {
      const pg = racepaginaVan(r.datum);
      return pg?.talen[code] ? { tekst: naam(r), pagina: pg.id } : naam(r);
    };
    const v = {
      jaar, max: data.max, gereden: data.gereden,
      kwali: g('kwalificatie'), stand: g('stand'), vorige: g('vorige'), willekeurig: g('willekeurig'),
      keer: getal(code, Math.round(10 * data.gemiddeld.kwalificatie.gemiddeld / data.gemiddeld.willekeurig.gemiddeld) / 10),
      best: gelijk(data.best), bestPunten: data.best[0]?.punten,
      slechtst: gelijk(data.slechtst), slechtstPunten: data.slechtst[0]?.punten,
      gewonnen: data.pole.gewonnen, races: data.pole.races, rest: data.pole.races - data.pole.gewonnen,
      straffen: (data.pole.straffen ?? []).map((x) => vul(K.poleStraf, { plaats: naam(x), snelste: netjes(x.snelste), pole: netjes(x.pole) })).join(''),
      deel: new Intl.NumberFormat(code, { style: 'percent' }).format(data.pole.races ? data.pole.gewonnen / data.pole.races : 0),
      afgelast: data.afgelast.length ? vul(K.afgelast, { lijst: opsom(code, data.afgelast.map((x) => plaats(x, code))) }) : '',
      bijzonder: BIJZONDER[jaar]?.[code] ?? '',
      elkeRace: '',
    };
    const cel = (x) => (x === null || x === undefined ? '-' : getal(code, x));
    // Een willekeurige top 10 is bijna altijd elke race evenveel waard (het hangt
    // alleen af van het aantal deelnemers en finishers): dan een zin in plaats van
    // een kolom met steeds hetzelfde getal.
    const gelijkeKans = new Set(data.races.map((r) => r.punten.willekeurig)).size === 1;
    if (gelijkeKans) v.elkeRace = vul(K.elkeRace, v);
    const secties = [
      {
        id: code === 'nl' ? 'beste-voorspelling' : 'best-prediction',
        vraag: vul(K.gemiddeldVraag, v),
        kort: vul(K.gemiddeldKort, v),
        tabel: { bijschrift: vul(K.gemiddeldBijschrift, v), kop: K.gemiddeldKop, klasse: 'compact',
          rijen: ['kwalificatie', 'stand', 'vorige', 'willekeurig'].filter((s) => data.gemiddeld[s])
            .map((s) => [K.soorten[s], getal(code, data.gemiddeld[s].gemiddeld), String(data.gemiddeld[s].races)]) },
        tekst: [vul(K.gemiddeldTekst, v)],
      },
      {
        id: code === 'nl' ? 'per-race' : 'per-race',
        vraag: vul(K.perRaceVraag, v),
        kort: vul(K.perRaceKort, v),
        tabel: { bijschrift: vul(K.perRaceBijschrift, v), kop: gelijkeKans ? K.perRaceKop.slice(0, -1) : K.perRaceKop, klasse: 'statistiek',
          rijen: data.races.map((r) => [metLink(r), cel(r.punten.kwalificatie), cel(r.punten.stand), cel(r.punten.vorige),
            ...(gelijkeKans ? [] : [cel(r.punten.willekeurig)])]) },
      },
      {
        id: code === 'nl' ? 'voorspelbaarst' : 'most-predictable',
        vraag: vul(K.besteVraag, v),
        kort: vul(K.besteKort, v),
        staven: { bijschrift: vul(K.stavenBijschrift, v), max: data.max,
          rijen: data.races.filter((r) => r.punten.kwalificatie !== null)
            .sort((a, b) => b.punten.kwalificatie - a.punten.kwalificatie || a.ronde - b.ronde)
            .map((r) => ({ naam: naam(r), waarde: r.punten.kwalificatie, uitleg: vul(K.stavenUitleg, { race: naam(r),
              q: cel(r.punten.kwalificatie), s: cel(r.punten.stand), v: cel(r.punten.vorige) }) })),
          lijn: { waarde: data.gemiddeld.kwalificatie.gemiddeld, tekst: vul(K.stavenLijn, v) } },
      },
      { id: 'pole', vraag: vul(K.poleVraag, v), kort: vul(K.poleKort, v) },
      { id: code === 'nl' ? 'methode' : 'method', vraag: vul(K.methodeVraag, v), kort: vul(K.methodeKort, v), lijst: K.methodeLijst },
      { id: code === 'nl' ? 'beperkingen' : 'limitations', vraag: vul(K.beperkingVraag, v), kort: vul(K.beperkingKort, v) },
      { id: 'data', vraag: vul(K.dataVraag, v), kort: vul(K.dataKort, v), knop: { tekst: K.dataKnop, href: `${terug}${CSV_PAD}` },
        bestanden: [{ tekst: K.dataBeeld, href: `${terug}${BEELD(code)}` }] },
    ];
    talen[code] = {
      pad,
      titel: vul(K.titel, v),
      omschrijving: vul(K.omschrijving, v),
      kop: vul(K.kop, v),
      kort: vul(K.kort, v),
      secties,
      faq: [],
      leesOok: [],
      dataset: {
        id: code === 'nl' ? 'per-race' : 'per-race',
        naam: vul(K.datasetNaam, v),
        omschrijving: vul(K.kort, v),
        waarden: [['races', data.gereden], ...['kwalificatie', 'stand', 'vorige', 'willekeurig'].filter((s) => data.gemiddeld[s])
          .map((s) => [T.en.soorten[s], data.gemiddeld[s].gemiddeld]), ['maximum', data.max]],
      },
    };
  }
  return { id: `voorspelbaarheid-${jaar}`, soort: 'data', verwant: ['puntentelling', 'races'], talen, csv: { pad: CSV_PAD, inhoud: csv(data) } };
}

const aan = STATISTIEK_LIVE || process.env.PTR_CONCEPT === '1';
const pagina = aan ? statistiekPagina(leesStatistiek()) : null;
export const STATISTIEKPAGINAS = pagina ? [pagina] : [];
