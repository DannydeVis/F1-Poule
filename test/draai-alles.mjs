// Draait alle tests en geeft een samenvatting.
//   node test/draai-alles.mjs             één voor één
//   TEGELIJK=4 node test/draai-alles.mjs  vier naast elkaar, zoals in de CI
//
// Naast elkaar kan omdat elk bestand zijn eigen browser start en zijn server op
// een vrije poort zet. De uitvoer komt dan per bestand, als het klaar is. Zakt er
// daar een, draai dat bestand dan eerst los: een drukke machine is traag.

import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const hier = dirname(fileURLToPath(import.meta.url));
const tests = readdirSync(hier).filter((n) => n.endsWith('.test.mjs')).sort();

// De uitvoer gaat gewoon door naar het scherm, én wordt bewaard voor het geval
// het bestand zakt. Reden: in de CI staat die uitvoer middenin zeventienhonderd
// regels log, en de samenvatting onderaan zei alleen wélk bestand zakte en niet
// wat eraan mankeerde. Een fout die je niet kunt lezen is bijna net zo erg als
// geen test. Nu staat de uitvoer van wat er zakte nog een keer onderaan, waar
// je hem meteen ziet.
const TEGELIJK = Math.max(1, Number(process.env.TEGELIJK) || 1);
const draai = (bestand) => new Promise((klaar) => {
  const p = spawn(process.execPath, [join(hier, bestand)]);
  let uit = '';
  const vang = (stuk) => { uit += stuk; if (TEGELIJK === 1) process.stdout.write(stuk); };
  p.stdout.on('data', vang);
  p.stderr.on('data', vang);
  p.on('close', (code) => {
    if (TEGELIJK > 1) process.stdout.write(uit);
    klaar({ goed: code === 0, uit });
  });
});

const gezakt = [];
const wachtrij = [...tests];
await Promise.all(Array.from({ length: TEGELIJK }, async () => {
  while (wachtrij.length) {
    const bestand = wachtrij.shift();
    const { goed, uit } = await draai(bestand);
    if (!goed) gezakt.push({ bestand, uit });
  }
}));
gezakt.sort((a, b) => a.bestand.localeCompare(b.bestand));

console.log('\n' + '='.repeat(52));
if (gezakt.length) {
  console.log(`${gezakt.length} van de ${tests.length} testbestanden gezakt:`);
  for (const { bestand } of gezakt) console.log(`  - ${bestand}`);
  for (const { bestand, uit } of gezakt) {
    console.log('\n' + '-'.repeat(52));
    console.log(`uitvoer van ${bestand}:`);
    console.log('-'.repeat(52));
    process.stdout.write(uit.endsWith('\n') ? uit : uit + '\n');
  }
  process.exit(1);
}
console.log(`alle ${tests.length} testbestanden geslaagd`);
