# Predict the Race: overdracht

Poule-app voor F1 kwalificatie- en race-top-10 voorspellen met vrienden.
Single-file frontend (`app/index.html`), Supabase als backend (`schema.sql`),
en een synchronisatie die de OpenF1-data binnenhaalt. In de hoofdmap staat
sinds 24 september 2026 de landingspagina, in zeven talen; zie het hoofdstuk
"Een landingspagina in zeven talen" onderaan. **Waar in de oudere hoofdstukken
`index.html` staat, is de app bedoeld — die heet nu `app/index.html`.**

Live op: https://predicttherace.com (de app: https://predicttherace.com/app/)
Repo: https://github.com/DannydeVis/F1-Poule

## Stand van zaken

De bewaar-bug is opgelost en staat live. `schema.sql` is op 26 augustus 2026
opnieuw tegen het echte Supabase-project gedraaid, met de kolommen voor de
handmatige uitslag en de losse winnaar erbij, en kwam schoon door: de drie
structurele controles op `ok`, en 25 races met 22 deelnemerslijsten bleven
staan.

Daarna bleek in de praktijk dat het opslaan nog steeds niet leek te werken,
en dat de poulecode elke keer opnieuw ingevuld moest worden. Dat had een
andere oorzaak dan de eerste bug; zie hieronder. Op 25 augustus 2026 is in
de live app bevestigd dat een voorspelling nu blijft staan.

**De dubbele poules zijn opgeruimd op 26 augustus 2026.** Er stonden er negen,
met dertien "spelers". Bij het uitzoeken bleek er niets tussen te zitten dat
bewaard moest worden: alle negen heetten Test, test, tres of danny, en alle
dertien spelers waren dezelfde persoon vanaf verschillende toestellen —
Danny, danny, Danny De Visser werk, Werk, 17pro. Er bestond dus nog geen
echte poule; dit was allemaal aanloop.

Opgeruimd met één regel, want alle foreign keys staan op `on delete cascade`:

```sql
delete from pools;
```

Spelers en voorspellingen gaan daarmee vanzelf mee. **De races bleven met
opzet staan**: die 25 rijen met hun deelnemerslijsten zijn het echte werk en
kosten een volledige sync om terug te halen. Gebruik hiervoor dus nooit
`reset.sql`, want die gooit de races ook weg.

Dat dit kon ontstaan lag aan de bug hieronder: de app onthield nooit in welke
poule je zat, dus elke keer opnieuw beginnen leverde een nieuwe op. Sinds de
uitnodigingslink (`?code=`) is er bovendien geen reden meer voor een vriend om
zelf een poule aan te maken. Eén ding blijft gedrag en geen bug: wie op het ene
toestel "Werk" intikt en op het andere "Danny" krijgt nog steeds twee spelers,
want de app hergebruikt alleen dezelfde naam. Op "Wie ben jij?" staan nu punten
bij elke naam, zodat je jezelf herkent en aantikt in plaats van typt.

Zou je dit later opnieuw willen nakijken, dan laat deze query zien waar wat zit:

```sql
select p.name, p.join_code, p.id,
       count(distinct m.member_id) as spelers,
       count(distinct v.race_id)   as voorspellingen,
       string_agg(distinct m.display_name, ', ') as namen
from pools p
left join pool_members m on m.pool_id = p.id
left join answers      v on v.pool_id = p.id
group by p.id, p.name, p.join_code
order by voorspellingen desc, spelers desc;
```

## Het ontwerp

`index.html` volgt sinds 26 augustus 2026 het ontwerp uit Claude Design
(project "F1-geïnspireerde app redesign", bestand `F1 Poule ontwerp.dc.html`).
Alles zit nog steeds in dat ene bestand: geen build, geen framework.

**De vormtaal.** Barlow Condensed voor koppen, namen en coureurcodes,
Space Mono voor alles wat een tijd of een plek is, Barlow voor lopende tekst.
Ze komen van Google Fonts, maar via een niet-blokkerende `<link>`: zonder
netwerk valt de app terug op de systeemletters en werkt hij gewoon door.
Rood (`--accent`) is de enige signaalkleur, groen is "open", amber is
"uitslag". De teamkleur van een coureur zit in de linkerrand van zijn rij,
zoals hij ook uit de database komt.

**Licht en donker** volgen het toestel via `prefers-color-scheme`. Beide
paletten staan als variabelen bovenin; er is bewust geen knop om te
wisselen, want die stond ook niet in het ontwerp.

**Drie schermbreedtes uit één opmaak.** Onder 960px is het één kolom met de
navigatie als segmentbalk bovenaan. Daarboven wordt diezelfde navigatie een
zijbalk en splitst de inhoud in twee kolommen: links de kalender, rechts de
race die je open hebt staan — of, als er geen race openstaat, de stand met
de laatste uitslag. Dat is precies het verschil tussen de iPad- en de
desktop-tekening: dezelfde opzet, andere vulling.

**Wat er nieuw bij kwam, en waarom.**

- Een **hero-kaart** met de tijd tot de eerstvolgende deadline, die blijft
  lopen zonder herladen (elke 30 seconden). De vijf startlichten eronder
  gaan één voor één aan naarmate de deadline dichterbij komt: boven de week
  één lampje, onder de zes uur alle vijf.
- De hero wijst naar de eerstvolgende race waar ook echt iets te kiezen
  valt. Staat de deelnemerslijst er nog niet, dan wordt die race
  overgeslagen — anders is het een knop naar een leeg scherm.
- Het **startgrid**: de tien plekken staan om en om links en rechts
  ingesprongen, zoals een echte startopstelling.
- Een **Stand-pagina** met podium, en een **Poule-pagina** met de code om te
  delen. Op mobiel waren dat losse tekeningen; de segmentbalk bovenaan is de
  enige toevoeging aan het ontwerp, want zonder die knoppen is er op een
  telefoon geen weg naar die twee schermen.
- Het racedetail opent op het tabblad dat nog openstaat. Is de kwalificatie
  al begonnen, dan begin je dus meteen bij de race in plaats van bij een
  gesloten scherm.

**Wat er niet veranderde.** Alle logica eronder: `scoreLijst()`, `laad()`,
`bewaar()` met zijn expliciete `onConflict`, het onthouden van poule en
speler, en alle foutmeldingen uit `uitleg()`. De haakjes waar de tests aan
hangen (`#code`, `#opslaan`, `.slot.vol`, `.drv`, `.mk i`, `.melding`,
`.err`) zijn met opzet blijven staan, dus de regressietests uit `test/`
dekken de nieuwe opmaak net zo goed als de oude.

## Architectuurkeuzes, en waarom

- **Geen Supabase Auth.** Eerst wel gebouwd met magic-link login, maar dat
  liep vast op `file://` URLs die Supabase niet als geldige redirect
  accepteert. Nu: spelers kiezen zichzelf uit een lijst, hun keuze wordt
  onthouden in `localStorage` per pool. Geen wachtwoord, poulecode is de
  enige drempel. RLS-policies staan daarom open voor de `anon` rol op alle
  tabellen (`using (true)`), behalve de deadline-triggers op `predictions`
  en `answers`, die zijn wel hard afgedwongen in de database.

- **Punten via `max(0, 5 - 2 * afstand)`**, niet 10/1. Reden: bij 10/1 straft
  een cascade (één coureur valt uit, de rest schuift op) een bijna perfecte
  voorspelling zwaar af. Zit als losse, apart geteste functie `scoreLijst()`
  bovenin het script.

- **`quali_result` en `race_result` bevatten de volledige uitslag**, niet
  alleen de top 10. Anders levert P10-die-P11-wordt onterecht 0 punten op
  in plaats van 3.

- **Sync draait op GitHub Actions** (`scripts/sync.mjs`, elk uur via
  `.github/workflows/sync.yml`), met de service_role key als repository
  secret. Er is lang bewust géén Node gebruikt omdat er op de werk-pc niets
  te installeren valt; op een runner speelt dat bezwaar niet, dus daar kan
  het wel. Het script gebruikt alleen de ingebouwde `fetch`, dus ook daar
  geen `npm install`.

- **`sync.html` bestond als handmatige noodknop**, voor als je buiten het
  schema om iets wilde ophalen. Die draaide in de browser op de anon key, en
  daarom stond de `races`-tabel ook voor `anon` schrijfbaar. Hier stond al:
  "zou je `sync.html` ooit uitfaseren, dan kan die policy strenger". Dat is
  precies wat er gebeurd is — zie "Uitslagen komen alleen nog van de sync"
  onderaan.

## Opgelost: opslaan van een voorspelling

**Wat er mis was.** `bewaar()` schreef netjes naar de database, maar werkte
`S.preds` in het geheugen niet bij. Het racesoverzicht en `openRace()` lezen
de ingevulde top 10 uit `S.preds`, dus bij het opnieuw openen van de race stond
er niets — terwijl de rij in Supabase gewoon klopte. De eerder bedachte fix
(na `bewaar()` ook `laad()` aanroepen) stond nog niet in de repo; de laatste
commit bevatte hem niet.

Nagespeeld in Chromium met een nagebootste Supabase: de oude versie schrijft
de rij weg en toont daarna 0 van de 10 plekken ingevuld. Precies het gemelde
symptoom. Dat de controletabel later 4 bestaande voorspellingen liet zien,
bevestigt het: er werd al die tijd wél weggeschreven.

**Wat er nu gebeurt bij opslaan:**

1. `bewaar()` doet de upsert met een expliciete `onConflict` op
   `(pool_id, race_id, member_id)` en vraagt de weggeschreven rij terug.
   Komt er niets terug, dan is dat een fout in plaats van stille schijnwinst.
2. `laad()` haalt de stand opnieuw op — dit is de eigenlijke fix.
3. Het racesoverzicht toont een bevestiging plus per race twee vinkjes
   (Q en R) die laten zien wat er écht in de database staat.

**Andere dingen die stilzwijgend fout konden gaan en nu een leesbare
melding geven** (belangrijk, want de poule draait op een werk-pc zonder
devtools): ontbrekende unieke sleutel, ontbrekende tabel of kolom, een
RLS-policy die blokkeert, en een mislukte lees-actie in `laad()`.

**Twee bijkomende bugs meegenomen:**

- Na de kwalificatiedeadline stuurde het opslaan de ongewijzigde
  quali-kolom toch mee. Een trigger die op "kolom aanwezig" test in plaats
  van op "kolom gewijzigd" blokkeert dan het opslaan van je race-top-10.
  De frontend stuurt nu alleen nog de lijst waarvan de deadline open staat,
  en de trigger in `schema.sql` vergelijkt `old` met `new`.
- Staat de deelnemerslijst (`races.drivers`) nog niet in de database, dan
  bleef het scherm leeg met een knop die op "nog 10 te kiezen" bleef hangen.
  Nu legt het scherm uit dat de lijst automatisch wordt opgehaald.

## Opgelost: poulecode elke keer opnieuw, en "opslaan lukt niet"

Twee klachten die dezelfde oorzaak deelden.

**De poule werd nooit onthouden.** In `localStorage` stond alleen wie je was
*binnen* een poule (`poule:<id>:mijn_id`), maar nergens wélke poule. De app
startte daardoor altijd op het codescherm. Nu wordt de laatst gebruikte poule
bewaard (`poule:laatste`) en begin je meteen weer in je eigen poule; met een
knop "Andere poule" om eruit te stappen.

**"Meedoen" maakte altijd een nieuwe speler aan.** Kwam je op het scherm
"Wie ben jij?" en typte je je naam in plaats van hem aan te klikken, dan deed
de app blind een `insert` en kreeg je een nieuw `member_id`. Je voorspellingen
hangen aan het oude id en waren daarmee onvindbaar — dat is wat er als
"opslaan lukt niet" uitzag, terwijl de rijen gewoon in de database stonden.
Nu wordt een bestaande naam in dezelfde poule hergebruikt (hoofdletters maken
niet uit) in plaats van gedupliceerd.

Dit verklaart ook waarom er 7 poules en 7 spelers in de database stonden voor
een kleine vriendengroep: elke keer opnieuw beginnen leverde een nieuwe.

**Werkt `localStorage` niet** — privévenster, of een browser die opslag per
site blokkeert — dan lukt onthouden sowieso niet. De app valt daar niet meer
over om (alle toegang zit in een `try`), en zegt het nu met een waarschuwing
op het overzicht in plaats van het stilzwijgend te laten mislukken.

## Opgelost: fout 42830 bij schema.sql

> ERROR: 42830: there is no unique constraint matching given keys for
> referenced table "pool_members"

De productiedatabase had een oudere opzet waarin `member_id` in een
samengestelde primaire sleutel `(pool_id, member_id)` zat. `member_id` is dan
op zichzelf niet uniek, en een foreign key ernaartoe wordt geweigerd.
`create table if not exists` had die tabel ongemoeid gelaten.

`schema.sql` zet dit nu zelf recht: het zet er een unieke sleutel op
`member_id` bij en laat de bestaande primaire sleutel en alle gegevens
staan. Dit pad wordt in CI nagespeeld (`test/oude-structuur.sql`), dus het
kan niet stilzwijgend terugvallen.

## De database opnieuw opzetten

Nodig na een schemawijziging, of als er iets grondig scheef staat:

1. `schema.sql` in de Supabase SQL editor. Is opnieuw uit te voeren op een
   bestaande database en laat onderaan een controletabel zien waar overal
   `ok` hoort te staan.
2. Gaat er iets mis, dan `diagnose.sql`. Dat leest alleen en toont welke
   tabellen, kolommen, sleutels en rijaantallen er werkelijk staan.
3. Wijkt de structuur te ver af: `reset.sql`, dan `schema.sql` opnieuw. Let
   op, `reset.sql` gooit alles weg.
4. Daarna de kalender terughalen: het Actions-tabblad → "Uitslagen
   synchroniseren" → Run workflow, met "Ook de kalender opnieuw ophalen"
   aangevinkt.

## Weekendwinnaar, groepsapp en wie er nog moet invullen

De eerste drie punten van `ROUTEKAART.md` staan erin. Alle drie zijn ze een
berekening over gegevens die er al waren; er is niets aan de database
veranderd.

- **Weekendwinnaar.** Onder elke uitslag staat wie dat weekend de meeste
  punten pakte, en op de standpagina een tweede ranglijst met het aantal
  weekendoverwinningen. Dit is er om de reden die de routekaart noemt: wie
  300 punten achterstaat kan nog steeds één weekend winnen, en zonder dat
  is de poule voor de helft van de deelnemers in juni al afgelopen. Een
  gelijke stand levert een gedeelde overwinning op — allebei een streepje
  erbij is eerlijker dan er willekeurig één aanwijzen. Let op het verschil
  met "de rest" eronder: dat blok telt één sessie, de weekendwinnaar telt
  kwalificatie en race samen. Daarom staat dat in het kopje.

- **Kopieerknop voor de groepsapp.** Onder een uitslag zet één knop de
  weekendstand plus de seizoensstand als tekst op het klembord, in de opmaak
  uit de routekaart. Lukt `navigator.clipboard` niet — een oude browser, of
  een pagina die niet over https loopt — dan valt hij terug op
  `document.execCommand('copy')`, en anders komt de tekst gewoon in beeld om
  zelf te selecteren. Stil mislukken is hier het ergste wat er kan gebeuren.

- **Wie heeft er nog niet ingevuld.** Op het racesoverzicht staat in de kaart
  van de openstaande race wie er nog niks heeft ingeleverd. Alleen de
  anderen: dat jij nog moet, zegt de knop eronder al. Samen met de
  kopieerknop is dat het herinneringssysteem, zonder mailserver of
  pushmeldingen.

## Een uitslag met de hand invullen

Punt 4 van `ROUTEKAART.md`. Twee races kregen eerder een 404 op
`session_result` bij OpenF1 en moesten via de Supabase Table Editor worden
rechtgezet; dat kan nu in de app zelf.

**Waar het zit.** Op een sessie waarvan de deadline voorbij is en waar nog
geen uitslag staat, verschijnt op het racescherm de knop "Uitslag zelf
invullen". Je tikt de coureurs aan op volgorde van finish — dezelfde
handeling als het voorspellen, want slepen is op een telefoon een stuk
onbetrouwbaarder. Pas als iedereen een plek heeft kan er opgeslagen worden;
een halve uitslag zou de puntentelling laten denken dat de rest is
uitgevallen.

**De hele uitslag, niet de top 10.** `quali_result` en `race_result`
bevatten de volledige volgorde, om dezelfde reden als hierboven onder
Architectuurkeuzes: anders levert P10-die-P11-wordt onterecht 0 punten op.
De invoer vraagt daarom om het hele deelnemersveld.

**Nooit overschrijven.** `races` is niet van één poule — die tabel is gedeeld
met elke poule in de database, en er is geen login, dus de poulecode is de
enige drempel. Een verkeerde correctie zou dus bij iedereen aankomen. Daarom
kan alleen een lége uitslag ingevuld worden. De controle zit in de
schrijfactie zelf (`update(...).eq(id).is(kolom, null)`), niet in een
controle vooraf: vult iemand anders hem in terwijl jouw scherm openstaat,
dan raakt jouw opslag niets en krijg je dat te zien.

**Waarom er een vlag bij hoort.** `scripts/sync.mjs` vult alleen een uitslag
die nog `null` is. Wat hier met de hand in gaat wordt dus nooit meer
automatisch gecorrigeerd. De kolommen `quali_handmatig` en `race_handmatig`
in `races` houden bij welke dat zijn; het racescherm zet er "handmatig
ingevuld · niet van openf1" boven en `schema.sql` telt ze onderaan in de
controletabel.

**Dit vraagt wel een schemawijziging.** Draai `schema.sql` opnieuw in de
Supabase SQL editor voordat je dit gebruikt. Doe je dat niet, dan geeft het
opslaan de bestaande melding voor een ontbrekende kolom (42703), die naar
`schema.sql` verwijst. De rest van de app blijft gewoon werken.

## Onderlinge duels

Punt 5 van `ROUTEKAART.md`, op de standpagina onder de weekendoverwinningen.
Per raceweekend wie van twee spelers de meeste punten pakte, opgeteld over
het seizoen: "jij tegen Davy: 8 – 6". Dat is waar mensen elkaar in de
groepsapp op aanspreken, veel meer dan op plek 4 van de 6.

Het scherpe punt zit in wat níét meetelt. Een weekend waarin geen van beiden
iets heeft ingeleverd is geen gelijkspel maar een weekend dat er voor dit
duel niet was; zonder die regel staat het na een winterstop 12–12 zonder dat
er iets gebeurd is. Hebben ze allebei wél ingeleverd en scoren ze allebei
nul, dan is dat wel een gelijkspel.

De telling zit als losse functie `duelStand()` bovenin het script, net als
`scoreLijst()`, en wordt in `test/duel.test.mjs` apart getest — die knipt hem
uit `index.html` zodat de test de echte code controleert.

## Uitnodigingslink

Punt 7 van `ROUTEKAART.md`. `https://predicttherace.com/app/?code=RTM026`
brengt je meteen in die poule, zonder het codescherm. Op de Poule-pagina
zet één knop die link plus de poulenaam op het klembord, met dezelfde
terugval als de kopieerknop voor de groepsapp.

Drie dingen die daarbij goed moesten:

- **De link wint van de onthouden poule.** Wie zo'n link aanklikt wil naar
  díé poule, niet naar zijn vorige.
- **De code gaat daarna uit de adresbalk** (`history.replaceState`). Anders
  trekt elke herlaadactie je terug naar die poule, ook nadat je met "Andere
  poule" bewust bent overgestapt. Het maakt herladen meteen de vluchtweg als
  de link een verkeerde code bevatte.
- **Een code die niet bestaat zegt dat ook.** Stilzwijgend doorgaan naar je
  eigen poule zou betekenen dat je nooit merkt dat de uitnodiging kapot was.
  De code wordt in het veld gezet om te verbeteren, maar alleen als hij in
  het veld past: een poulecode is zes tekens, en `maxlength` knipt een waarde
  uit het attribuut niet af.

`test/hulp.mjs` serveerde `/` alleen zonder querystring, dus de testserver
kon `/?code=...` niet vinden. Dat is meteen rechtgezet.

## De winnaar als aparte vraag

Punt 6 van `ROUTEKAART.md`, en daarmee de laatste van die lijst. Op het
race-tabblad staat bovenaan "wie wint de race?" met het hele deelnemersveld;
goed is 25 punten.

**Bewust zwaar.** Een perfecte top 10 levert 50 op, dus deze ene keuze is het
halve weekend waard. Dat is de bedoeling: het houdt een weekend spannend voor
wie op punten al ver achterloopt, net als de weekendwinnaar hierboven.

**Niet verplicht.** Wie geen winnaar kiest kan gewoon opslaan; er staat wel
een gele regel onder die zegt dat daar 25 punten ligt. Niemand hoort te
blijven hangen op een knop die niet werkt. Nog een keer op dezelfde coureur
tikken haalt de keuze weer weg.

**De deadline.** De winnaar hangt aan de race-deadline, precies zoals de
race-top-10, en de database dwingt dat af — zowel bij een nieuwe rij als bij
een wijziging. Zonder die bewaking zou je je winnaar nog kunnen omgooien
terwijl de race al liep. `test/schema-gedrag.test.sql` speelt alle drie de
gevallen na tegen een echte PostgreSQL. (Sinds de overstap naar `answers`
hieronder doet `poule_antwoord_deadline()` dat werk; de oude
`poule_deadline_bewaken()` op `predictions` staat er nog voor die tabel.)

**Draai `schema.sql` opnieuw** in de Supabase SQL editor voordat je dit
gebruikt; zonder de kolom geeft opslaan de bestaande 42703-melding.

**Let op bij de knoppen.** De winnaarkeuze gebruikt bewust de klasse `wknop`
en niet `drv`. Ze zien er hetzelfde uit, maar `.drv` is de top-10-kiezer waar
`test/hulp.mjs` op klikt; één gedeelde klasse zou die tests op het verkeerde
raster laten klikken.

## De vragenlijst in de database

Stap 1 van `BEDIENING.md` §9, in twee helften gebouwd: eerst het schema,
daarna de app. **Beide zijn er nu.** `index.html` leest en schrijft
`answers`; de kolommen `quali_top10`, `race_top10` en `race_winnaar` op
`predictions` staan er nog wel, maar worden niet meer gebruikt.

**Waarom nu.** `BEDIENING.md` §1 zegt: doe die migratie nu, er is nog geen
seizoen aan voorspellingen om over te zetten. Sinds het opruimen hierboven is
dat niet "weinig" maar letterlijk nul, dus er valt niets te migreren.
Goedkoper wordt het niet meer.

**Drie tabellen:**

- `questions` — één rij per vraagsoort, met naam, punten, aan welke deadline
  hij hangt (`sessie`), wat voor antwoord hij verwacht (`soort`), en of hij
  als gokvraag telt. Die laatste vlag is er voor de waarschuwing uit §8: die
  moet kunnen weten wélke vragen van geluk afhangen.
- `pool_questions` — welke vragen meedoen in een poule. Aanwezig is aan; dat
  scheelt een boolean die toch altijd op `true` zou staan.
- `answers` — één rij per ingevulde vraag, met `waarde` als `jsonb`. Dat moest
  wel: een top 10 is een lijst, een winnaar een tekst, het aantal safety cars
  een getal en de rode vlag een ja of nee.

**De negen vragen en hun punten** staan in `schema.sql` zelf, met een
`on conflict do update` zodat het bestand opnieuw uit te voeren blijft. De
presets uit §3 tellen daarmee op tot precies **100 / 145 / 202**.

Dat laatste is geen toeval maar ook geen garantie, en daar zit
`test/vragen.test.sql` op: de presets staan in een document en de punten in
de database, en zonder die test lopen die twee stil uit elkaar zodra iemand
aan een vraag sleutelt. Die test draait in CI op een eigen verse database,
zodat de gedragstest er niet doorheen loopt.

**Twee kolommen op `pools`** erbij: `owner_member_id` en `questions_locked`.
Over die eerste is `BEDIENING.md` §7 terecht eerlijk — zonder login kan de
database niet controleren wie de poulebaas is, dus het voorkomt ongelukken en
geen kwaadwilligheid.

**Eén afwijking van de rest van het schema:** `questions` is de enige tabel
die niet openstaat voor schrijven vanaf de anon-sleutel. Lezen mag, want de
app moet namen en punten kunnen tonen, maar de lijst zelf hoort uit
`schema.sql` te komen en niet uit de app.

`reset.sql` gooit de drie nieuwe tabellen nu ook weg; anders bleven ze na een
schone herstart achter met een vragenlijst die niet meer bij de rest past.

### En de app die erop draait

De tweede helft. `index.html` haalt bij het laden vijf dingen tegelijk op —
races, spelers, antwoorden, de vragenlijst en de vragen van deze poule — en
schrijft voorspellingen weg als losse rijen in `answers`.

**Het scherm hoefde niet mee te veranderen.** Tussen de opslag en de opmaak
zit een vertaallaag van vijftien regels: `bouwPreds()` vouwt de losse
antwoordrijen terug tot de vorm die de schermen al kenden
(`{quali_top10, race_top10, race_winnaar}` per speler per race). Zo bleef de
puntentelling, de stand, de duels en het overzicht ongemoeid, terwijl er
onderaan een heel andere tabel ligt. Een vraag die dit scherm nog niet kent
wordt daarbij overgeslagen, dus de zes nieuwe vraagsoorten kunnen alvast in
de database staan zonder iets te breken.

**Leeggemaakt is weg, niet leeg.** `waarde` is `not null`, dus een
voorspelling die je helemaal wist krijgt geen lege rij maar geen rij. Dat is
ook inhoudelijk goed: een lege top 10 zou als "alles fout" scoren in plaats
van als "niet meegedaan". `bewaar()` doet daarom een upsert voor wat ingevuld
is en een delete voor wat je hebt leeggemaakt.

**Alleen wat open is.** Wat achter een verstreken deadline zit gaat niet mee
in de upsert, en `vraagActief()` houdt vragen tegen die deze poule heeft
uitgevinkt. De database controleert dat nog een keer zelf, per vraag, via
`questions.sessie`.

**Bestaande voorspellingen verhuizen mee.** `schema.sql` zet rijen uit
`predictions` over naar `answers` (`on conflict do nothing`, dus opnieuw
uitvoeren kan), met de deadline-trigger er even uit — die voorspellingen zijn
destijds op tijd ingevuld en een race van vorige maand zou nu geweigerd
worden. In deze database valt er niets over te zetten, maar het bestand moet
ook kloppen voor een database waar dat wel zo is.

**Draai `schema.sql` opnieuw** in de Supabase SQL editor voordat je dit
gebruikt. Nu wel: deze keer hoort de app erbij.

## De pole en de teamgenoot-duels

De eerste twee van de zes vraagsoorten die alleen nog in de database stonden.
Deze twee eerst, omdat ze aan uitslagen hangen die er al zijn: de pole is
gewoon P1 van de kwalificatie, en wie zijn teamgenoot verslaat lees je af uit
de finishvolgorde. De andere vier (snelste ronde, snelste pitstop, safety
cars, rode vlag) hebben gegevens nodig die nog nergens staan; die vragen om
een kolom op `races` en een uitbreiding van de sync.

**De pole, 10 punten.** Dezelfde keuze als de winnaar maar dan aan de
kwalificatiekant, en een stuk lichter — hij is veel beter te raden.
`scoreEerste()` is de gedeelde regel voor "wijs de bovenste van een lijst
aan"; `scoreWinnaar()` en `scorePole()` zijn er allebei een laagje omheen met
hun eigen aantal punten.

**De teamgenoot-duels, 15 punten.** Per team met precies twee coureurs één
duel: wie eindigt er voor de ander? Bij een invaller staan er drie in de
lijst en verdwijnt dat team uit de duels, want dan is "de teamgenoot" niet
meer één iemand.

De punten gaan **naar rato van wat je invult**, en dat is de belangrijkste
keuze in dit stuk. Vier duels invullen en alle vier goed hebben levert
evenveel op als tien van de tien. Zou de deling over álle teams gaan, dan was
overal maar iets aantikken altijd beter dan alleen invullen wat je weet — en
dat maakt van een kennisvraag een gokvraag. Een duel waarin geen van beiden
finishte telt niet mee; dat is pech, geen fout antwoord.

**Alleen de pole invullen mag ook.** De opslaanknop hing aan "tien coureurs
gekozen", en dat zou wie alleen de pole of een paar duels invult buitensluiten.
Nu mag opslaan zodra de top 10 vol is óf leeg is en er iets anders gekozen is.
Een halve top 10 gaat er nog steeds niet in: negen namen zeggen niets.

**Eén plek waar punten opgeteld worden.** `scoreTab()` telt wat een speler op
één tab scoort — de top 10 plus de losse vragen die aan diezelfde deadline
hangen — en "jouw punten", "de rest" en de seizoensstand lezen alle drie
daaruit. Ze liepen anders vroeg of laat uit elkaar, en dat zie je pas als
iemand het navraagt.

**`GEBOUWD`** is de lijst met vragen die dit scherm kan stellen en scoren.
Wat daar niet in staat wordt overgeslagen, ook als de poule hem heeft
aangevinkt. Zo kan de vragenlijst in de database vooruitlopen op de app
zonder dat er halve schermen ontstaan.

## Een poule aanmaken in vier stappen

`BEDIENING.md` §3. Voorheen was aanmaken één invoerveld op het codescherm:
naam invullen, klaar. Nu is het een eigen scherm met vier stappen — naam van
de poule, jouw naam, wat jullie gaan voorspellen, en de code om te delen.

**Waarom een eigen scherm en niet één formulier.** Om die derde stap. De
vragenset ligt vast zodra de eerste race gescoord is, dus dat is het enige
moment waarop je er nog rustig naar kunt kijken. Weggestopt onder een
naamveld zou iedereen hem overslaan en het pas een half seizoen later
merken.

**De drie voorstellen** komen uit §3 en tellen op tot 100 / 145 / 202. Die
getallen staan niet in `index.html` maar worden opgeteld uit `questions`,
dus als de punten in de database veranderen verandert het scherm mee.
Klassiek staat voorgeselecteerd: wie doorklikt zonder na te denken krijgt
iets dat leuker is dan twee top-tienen, zonder overweldigd te raken.

**Zelf samenstellen** zit achter een knop, met alle negen vragen, hun punten
en een totaal dat live meetelt. Vragen die de app nog niet stelt staan er wel
bij — ze horen bij de presets — maar zijn gemerkt als **binnenkort**, en
eronder staat hoeveel van het totaal nu al echt gevraagd wordt. Anders belooft
het scherm punten die er dit seizoen nog niet zijn.

**De gokwaarschuwing** uit §8 verschijnt zodra de gokvragen samen boven 30%
van het maximum uitkomen. Hij blokkeert niets — het is hun poule — maar hij
staat er wel, want anders kiest iemand vroeg of laat alleen de gokvragen en
wint de gelukkigste in plaats van wie de sport volgt. Bij Gevorderd komt hij
niet op: 32 van de 202 punten is 16%.

**Wat er bij stap 3 naar de database gaat:** de poule, jezelf als eerste lid,
`owner_member_id` op jou, en een rij in `pool_questions` per gekozen vraag.
Wat al gelukt is blijft in `S.maak` staan, zodat een tweede poging na een
mislukte stap geen tweede poule aanmaakt.

**Bestaande poules merken hier niets van.** Een poule zonder rijen in
`pool_questions` doet aan alles mee wat de app kan; dat was al zo en is niet
veranderd.

**Bug gevonden bij het echte draaien (na PR #24):** de uitnodigingsknop op
stap 4 deed niets. `knoopUitnodiging()` was er al — hij staat ook op de
poulepagina — maar las daar altijd `S.poule`. Op stap 4 bestaat die nog niet;
die wordt pas gezet zodra je op "Naar de poule" klikt. De knop klapte dus
stil op een `null`-verwijzing en er kwam geen foutmelding op het scherm te
zien, alleen niets. `knoopUitnodiging()` en `uitnodigingsTekst()` nemen nu
een `poule`-parameter (die op de poulepagina gewoon op `S.poule` blijft
staan), en stap 4 geeft de net aangemaakte poule expliciet mee.
`poule-aanmaken.test.mjs` klikt de knop nu ook echt aan; zonder de fix loopt
die test vast op een timeout in plaats van gewoon te zakken, want de knop
verandert dan letterlijk nooit.

## De vragenset beheren, en wanneer hij op slot gaat

`BEDIENING.md` §5 t/m §8, de laatste stap van dat document. Onder **Poule**
staat nu dezelfde vragenlijst als bij het aanmaken, met een opslaanknop en
een knop om je wijziging ongedaan te maken zolang je nog niet bewaard hebt.

**Alleen het verschil wordt weggeschreven** — de nieuwe vinkjes erbij, de
weggehaalde eraf. Alles weggooien en opnieuw invoeren zou tussendoor een
poule opleveren die even aan alles meedoet, en dat is precies het moment
waarop iemand anders zijn scherm ververst.

**Een poule zonder rijen toont alle vinkjes aan.** Geen rijen betekent "doet
aan alles mee", dus dat is wat er op het scherm hoort te staan. Zou het
scherm dat als "niets aangevinkt" tonen, dan zet je met één keer opslaan de
hele poule uit. Daar staat een test op.

**Wie mag erbij.** De poulebaas, dus `owner_member_id`. Poules van vóór het
aanmaakscherm hebben er geen, en die op slot doen zou niemand meer bij de
vragenset laten — daar mag dus iedereen aan, met een regel eronder die
uitlegt waarom.

**Op slot** gaat het via `questions_locked`. De lijst wordt dan alleen-lezen
met de regel uit §6 eronder, en die noemt de race waarna het gebeurde. Dat
komt niet uit een extra kolom maar uit de eerste race van het seizoen met
een uitslag; dat is per definitie het moment waarop de sync hem heeft
dichtgezet.

**Wie zet dat slot om.** `scripts/sync.mjs`, want dat is het enige stuk dat
draait op het moment dat een uitslag binnenkomt — alle punten worden verder
in de browser geteld. §6 noemt "de scoringslogica"; die bestaat als backend
niet, dus dit is de plek. Het gaat **per poule en niet per seizoen**: een
poule wordt op slot gezet zodra er een antwoord van hem aan een race hangt
die inmiddels een uitslag heeft. Wie halverwege het seizoen een nieuwe poule
begint zit dus niet meteen vast.

Dat laatste stukje draait alleen op de runner en heeft geen test — de rest
van `sync.mjs` ook niet, en er is geen harnas voor. Met de hand na te kijken
met: `select name, questions_locked from pools;` na een run waarin een
uitslag binnenkwam.

## De snelste ronde en de snelste pitstop

Vraag drie en vier van de zeven. Ze werken als de winnaar en de pole — je
wijst één coureur aan — maar ze verschillen op één punt dat door de hele
code doorwerkt: **ze staan niet in de finishvolgorde.** Er is dus een eigen
kolom voor nodig: `races.fastest_lap` en `races.fastest_pitstop`, allebei één
coureurnummer, elk met een `_handmatig`-vlag ernaast.

**Eén tabel voor alle vier.** `COUREURVRAAG` beschrijft nu per vraag aan
welke sessie hij hangt, welke teksten erbij horen en — het belangrijkste —
welke lijst de uitslag is. Bij de winnaar en de pole is dat de hele
finishvolgorde; bij deze twee is die lijst één naam lang. Daarmee is het
overal dezelfde regel: klopt de bovenste van de lijst met jouw keuze, dan
krijg je de punten. De schermen lopen die tabel af in plaats van per vraag
een eigen tak te hebben, dus de volgende vraag van dit soort is een regel in
die tabel.

**`scoreWinnaar()` en `scorePole()` zijn weg.** Ze deden hetzelfde als
`scoreEerste()` met een hardgecodeerd aantal punten — en dat was een tweede
waarheid naast `questions.punten`, waar de rest van de app inmiddels uit
leest. Zou je de punten in de database aanpassen, dan bleef de app 25 tellen.
Nu leest alles uit `puntenVoor()`. De losse waarden liggen daarmee alleen nog
in `schema.sql` vast, en `test/vragen.test.sql` houdt ze daar op hun plek —
inclusief de 50 en de 25, want daar leunen de teksten in de app op.

**"Werd P4" zegt niets bij een uitslag van één naam.** Een misser laat
daarom zien wie het wél werd.

**Zelf invullen.** OpenF1 heeft deze twee niet altijd, en zonder waarde valt
er niets te scoren. Naast de uitslag staat daarom dezelfde mogelijkheid als
bij een hele uitslag: zelf invullen, met dezelfde waarschuwing (het geldt
voor iedereen, niet alleen voor jouw poule) en dezelfde bescherming
— `is(kolom, null)` hoort bij de schrijfactie zelf, zodat een waarde die er
inmiddels staat blijft staan. Zolang de uitslag er niet is staat er geen
"je hebt punten laten liggen": dat zou een verwijt zijn voor iets waar de
speler niets aan kan doen.

**De sync haalt ze nog niet op.** Dat is bewust: `api.openf1.org` is vanuit
de bouwomgeving niet bereikbaar, dus de veldnamen van `laps` en `pit` zijn
hier niet te controleren. Ongecontroleerde code in een dagelijkse job zetten
die stil niets doet is slechter dan hem er nog niet in hebben. Dit is de
volgende stap, en die moet één keer tegen de echte API gedraaid worden voor
hij te vertrouwen is. Tot dan is zelf invullen de weg.

## Safety cars en de rode vlag

De laatste twee, en de enige die niet over een coureur gaan. Het aantal
safety cars is een getal, de rode vlag is ja of nee. `EXTRAVRAAG` beschrijft
ze net zoals `COUREURVRAAG` de andere vier beschrijft; ze delen de opbouw van
het blok, het zelf invullen en de plek in de puntentelling.

**Hier zit de valkuil van deze twee.** "Nul safety cars" en "nee, geen rode
vlag" zijn échte antwoorden, geen leeg veld. Overal waar de rest van de code
`|| null` gebruikt om te zien of er iets is ingevuld, zou dat deze twee
wegvegen: `0 || null` is `null` en `false || null` ook. Bij het opslaan
betekent dat "haal de rij weg", en dan scoort een terechte gok op een saaie
race als niet meegedaan — zonder dat het scherm iets afwijkends laat zien.
Vandaar `leegAntwoord()` en `?? null` op de plekken die over deze twee gaan,
en drie tests die precies daarop mikken.

**De puntentelling.** Bij het aantal safety cars lopen de punten af met de
afstand, net als bij de top 10: precies goed is 12, eentje ernaast 6, twee
ernaast niets meer. Eén safety car ernaast zitten is nu eenmaal niet
hetzelfde als een verkeerd antwoord. Bij de rode vlag bestaat geen "bijna",
dus daar is het alles of niets — en 20 punten voor een ja-of-nee is veel,
maar hij staat als gokvraag gemarkeerd en daar hangt de waarschuwing uit §8
aan.

**Het aantal loopt van 0 tot 6+**, waarbij 6 letterlijk 6 is. Een race met
meer dan zes safety cars bestaat in de praktijk niet; komt hij er ooit, dan
scoort niemand hem en dat is dan terecht.

Ook deze twee worden nog niet door de sync opgehaald, om dezelfde reden als
hierboven. Ze zijn wel het makkelijkst met de hand in te vullen van alle
vier: een getal en een ja-of-nee.

**Hiermee doen alle negen vragen mee.** `GEBOUWD` is compleet, dus de
"binnenkort"-markering in het aanmaakscherm heeft niets meer te markeren. Het
mechanisme staat er nog voor de volgende vraag, en `poule-aanmaken.test.mjs`
houdt het in de gaten met een verzonnen tiende vraag in de nabootsing.

### Drie dingen die met negen vragen niet meer klopten

Bij het nalezen van de schermen met alle negen vragen erin bleken er drie
plekken uit de pas te lopen. Geen van drieën gaf een foutmelding; ze deden
gewoon iets anders dan ze zeiden.

**Een race die niemand invulde was niet meer aan te vullen.** Wie zelf niets
had voorspeld kreeg "je hebt hier niks ingevuld" en verder niets — inclusief
geen knop om de ontbrekende snelste ronde of het aantal safety cars in te
vullen. Sloeg de hele poule een race over, dan kon niemand er meer bij en
bleef die uitslag voorgoed leeg. `openUitslagen()` zet die knoppen er nu ook
bij als je zelf niets hebt ingeleverd.

**`heeftVoorspeld()` liep achter op de vragenlijst.** Hij noemde de vragen
één voor één op, en de vier nieuwste stonden er niet bij. Iemand die alleen
het aantal safety cars invulde telde daarmee niet mee voor het onderlinge
duel — een weekend waarin hij wél meedeed werd overgeslagen. Hij loopt nu
langs `GEBOUWD`, zodat een nieuwe vraag hier niet meer vergeten kan worden.

**"Nog niks ingevuld: Danny"** klopte niet meer zodra Danny wél iets had
ingevuld, alleen geen top 10. Dat lijstje kijkt bewust alleen naar de top 10
— daar ligt het meeste, en de knop eronder zegt "Top 10 invullen" — dus nu
zegt de tekst dat ook: "nog geen top 10".

## Wat er nog bij kan

Niets van dit alles is nodig om de poule te laten draaien. `ROUTEKAART.md`
zet met kosten en argumenten op een rij wat er nog kan — extra vraagsoorten,
seizoensmechaniek, een uitnodigingslink — inclusief een voorgestelde
volgorde en een lijstje van wat je beter kunt overslaan. Alle zeven punten
uit die volgorde zijn gebouwd en staan hierboven beschreven; wat overblijft
is groep 3 en verder — extra vraagsoorten en seizoensmechaniek.

`BEDIENING.md` gaat over de stap daarna: de navigatie, een aanmaakproces in
vier stappen, en het omzetten van de vaste kolommen `quali_top10` en
`race_top10` naar een `questions`-tabel met een rij per vraag. Van dat
document zijn alle vijf de stappen gebouwd, en alle negen vragen worden
gesteld en gescoord. Wat er nog ligt is één ding:

- **De sync voor de vier losse uitslagen.** `fastest_lap`, `fastest_pitstop`,
  `safety_cars` en `rode_vlag` worden nu alleen met de hand gevuld. De
  gegevens zitten bij OpenF1 in `laps`, `pit` en `race_control`, maar die
  endpoints zijn vanuit de bouwomgeving niet te bereiken en dus ook niet te
  controleren. Wie dit oppakt: draai de aanroepen één keer met de hand tegen
  de echte API voor je ze in `scripts/sync.mjs` zet, en laat de sync bij
  twijfel niets invullen in plaats van iets — de handmatige invoer werkt, een
  verkeerd gevulde kolom is niet meer terug te draaien.

Let op bij het lezen van dat document: een deel ervan beschrijft dingen die
er inmiddels al zijn (de drie tabs, de strook met de eerstvolgende deadline,
de drie onderdelen op Stand, de uitnodigingslink, de winnaar van 25 punten).
Er zaten twee gaten in, en die zijn allebei dichtgelopen. §1 vraagt vier
extra vragen terwijl de presets in §3 er zeven nodig hebben: alle zeven staan
nu in `schema.sql`. En §6 verwijst naar "de scoringslogica" die als backend
niet bestaat — alle punten worden in de browser berekend. `questions_locked`
komt daarom uit `scripts/sync.mjs`, dat toch al met de service_role key
draait op het moment dat een uitslag binnenkomt.

## Openstaande datakwaliteit

- 22 van de 25 races hebben een deelnemerslijst. Bij de andere 3 valt nog
  niets in te vullen; de app legt dat inmiddels uit. De sync haalt de lijst
  vanzelf op zodra OpenF1 hem publiceert. Welke races het zijn:

  ```sql
  select round, name, quali_key is null as geen_quali_key
  from races where season = 2026 and drivers is null order by round;
  ```

  Staat `geen_quali_key` op `true`, dan kent OpenF1 die kwalificatiesessie
  niet en moet het handmatig via de Table Editor.

- Eerder gaven twee races een 404 op `session_result` bij OpenF1 zelf. Niet
  oplosbaar vanuit de code: `session_result` is bij hen een beta-endpoint,
  bevestigd via hun eigen GitHub-issues. De sync probeert het elke run
  opnieuw, dus dit lost zichzelf op zodra OpenF1 het gat dicht.

## Tests

Bij elke pull request en elke push naar `main` draait GitHub de tests uit
`test/`: `index.html` wordt echt in Chromium nagespeeld tegen een nagebootste
Supabase, en `schema.sql` wordt uitgevoerd tegen een echte PostgreSQL 16 —
inclusief het migratiepad van de oude tabelstructuur hierboven. De bewaar-bug
kan dus niet stilzwijgend terugkomen.

**De poule zelf heeft geen npm of build-stap nodig.** `index.html` en
`index.html` blijft een bestand dat je rechtstreeks in een browser opent. Node
draait alleen op de runner van GitHub. Zie `test/LEESMIJ.md`.

Een pull request vanaf een `claude/*`-branch wordt automatisch gemerged zodra
die tests groen zijn (`.github/workflows/automerge.yml`). De pull request
blijft dus bestaan als plek waar de tests draaien vóór de code live gaat —
`main` is de site — maar er hoeft niet meer met de hand op Merge geklikt te
worden. Rood betekent geen merge.

## Bestanden in de repo

| Bestand | Doel |
|---|---|
| `index.html` | De poule zelf: races bekijken, voorspellen, stand |
| `schema.sql` | Volledig databaseschema, opnieuw te draaien in de Supabase SQL editor |
| `diagnose.sql` | Leest alleen: toont de werkelijke tabellen, kolommen en sleutels |
| `reset.sql` | Gooit oude tabellen weg, draai vóór schema.sql bij een schone herstart |
| `scripts/sync.mjs` | Haalt kalender en uitslagen uit OpenF1, draait in GitHub Actions |
| `.github/workflows/sync.yml` | Draait de sync elk uur, plus een knop om hem los te starten |
| `.github/workflows/tests.yml` | Draait de tests bij elke pull request en push naar main |
| `.github/workflows/automerge.yml` | Mergt een `claude/*`-pull request zodra de tests groen zijn |
| `test/` | Automatische tests (zie `test/LEESMIJ.md`) |
| `ROUTEKAART.md` | Wat er nog bij kan, op volgorde van opbrengst gedeeld door kosten |
| `BEDIENING.md` | Ontwerp voor de navigatie, het aanmaakproces en de vragenset |

Supabase-project: `etifamdwqxjfaeaordlr`. De URL en de anon key staan bovenin
`index.html` en is bewust publiek; dat hoort bij de anon key.
De service_role key die de Actions-sync gebruikt staat als repository secret
(`SUPABASE_URL` en `SUPABASE_KEY`) en hoort nergens in de code te staan.

## Het invulscherm: tikken op een plek, dan kiezen

Feedback uit de poule zelf, in twee rondes. Eerst: *"Ik vind het opstellen
van de top 10 een beetje onduidelijk"* en *"is veel te groot"*. En daarna het
voorstel dat het echt oploste: **"als je drukt op het lege vak dat je dan
iemand kan kiezen, en alles op 1 scherm."**

**Wat er misging.** Alle vragen stonden onder elkaar, elk met twaalf
coureurknoppen. Met alle negen vragen aan was dat op een telefoon ruim
drieduizend pixels, en de coureurlijst voor de top 10 stond zeshonderd pixels
onder de plekken waar je keuze landde. Je tikte iemand aan en zag niet waar
hij heen ging.

**De eerste poging waren twee tabbladen** — de top 10 achter het ene, de
losse vragen achter het andere. Dat halveerde de lengte, maar het verplaatste
het probleem: je zag nog steeds niet waar je keuze landde, en de helft van je
voorspelling was nu onzichtbaar. Die tabbladen zijn er weer uit.

**Nu: er staat nergens een coureurlijst open.** Elke keuze is één regel — een
plek in de top 10, of een losse vraag — en pas als je die aantikt schuift het
keuzeblad omhoog met de twaalf coureurs erin. Je hebt dus zelf al gezegd
waar je keuze heen gaat vóór je hem maakt, en na het kiezen sta je weer
precies waar je was.

Dat scheelt genoeg om alles weer op één scherm te krijgen:

| | vóór | nu |
|---|---|---|
| alle negen vragen | ± 3200 px | 1608 px |
| Klassiek (de standaard) | ± 1900 px | 850 px |

**De top 10 heeft nu gaten.** `S.keuze[tab]` is een vaste lijst van tien
plekken waarin `null` "nog leeg" betekent, in plaats van een lijst die je
alleen achteraan kon aanvullen. Daardoor kun je P7 invullen zonder eerst P1
tot P6 te doen — je tikt de plek aan die je bedoelt. `naarPlekken()`,
`gevuld()` en `compleet()` vertalen tussen die vorm en de dichte lijst van
tien die de database wil.

Let op bij `naarPlekken()`: daar staat `(uit ?? [])` en niet een
standaardwaarde `uit = []`. Een niet-ingevulde top 10 komt als `null` uit de
database, en een standaardwaarde vangt alleen `undefined`. Dat kostte een
ronde debuggen.

**Een halve top 10 wordt niet bewaard.** Met gaten erin kan `bewaar()` niet
meer op de lengte afgaan, dus die kijkt nu naar `compleet()`: tien plekken of
niets. Tien lege plekken wegschrijven zou als "alles fout" scoren in plaats
van als "niet meegedaan".

**Dezelfde coureur kan niet twee keer.** Wie al ergens in je top 10 staat is
in het blad uitgeschakeld — behalve op zijn eigen plek, want daar mag je hem
laten staan.

**Twee dingen die hierbij boven water kwamen.** Een poule die de top 10 heeft
uitgezet kreeg het volledige raster tóch te zien, vulde het in, en het werd
bij het opslaan stilzwijgend overgeslagen omdat de vraag niet meedeed. En de
opslaanknop begon over een top 10 bij een poule die er geen heeft.

**Het handmatig invoeren van een uitslag is niet meegegaan.** Dat scherm
gebruikt nog steeds de lijst met `.drv`-knoppen: daar zet je twintig coureurs
op volgorde, en dan is een blad per plek juist omslachtig.

---

## Omschrijving per poule, en meer dan één poule tegelijk

Aanleiding: *"Graag ook omschrijvingen aan de poule toevoegen. En mensen
moeten meerdere poules kunnen beheren. Dus wellicht een inlog bouwen?"*

**De omschrijving.** Eén tekstkolom erbij, `pools.beschrijving`, en een veld
in stap 1 van het aanmaken. De poulebaas kan hem later aanpassen onder Poule,
naast de vragenset en om dezelfde reden alleen hij: zonder login kan de
database niet controleren wie dat is, dus `magBeheren()` houdt de knop weg bij
wie hem niet nodig heeft (zie BEDIENING.md §7 voor wat dat wel en niet is).

Leeg opslaan zet `null`, niet een lege tekst. Anders staat er straks een lege
regel onder de naam, en is "hij heeft er geen" niet te onderscheiden van "hij
heeft er een die toevallig leeg is".

Het veld tekent niet opnieuw bij elke toetsaanslag — dat zou de cursor uit het
veld gooien. De opslaanknop wordt daarom met de hand aan- en uitgezet in
`knoopOmschrijving()`. Dat is de enige plek in de app waar dat zo gaat; overal
elders is een klik het startsein voor `render()`, en dan is dit niet nodig.

**Meer dan één poule.** De app onthield tot nu toe alleen `poule:laatste`: één
id. Wie met het werk in de ene en met vrienden in de andere zit moest de code
elke keer opnieuw intypen om te wisselen. Naast `poule:laatste` staat nu
`poule:poules`: een lijstje van maximaal twaalf poules waar je bij hoort, met
naam, code en omschrijving erbij zodat het zonder database te tonen is. Het
wordt bijgewerkt op de drie plekken waar je in een poule belandt — aanmaken,
code intypen, en de uitnodigingslink.

`naarPoule()` haalt de poule daarna wél opnieuw op. Het lijstje is een
adresboekje, geen kopie van de database: de naam kan veranderd zijn, en een
poule die verwijderd is hoort eruit te vallen (`vergeetUitLijst()`) in plaats
van je op een leeg scherm te zetten.

**"Andere poule" wist alleen `poule:laatste`.** Het lijstje blijft staan. Zou
die knop het lijstje leegmaken, dan raak je al je poules kwijt door één keer
te kijken of er nog een andere was.

**Waar het lijstje staat.** Onderaan de Poule-tab, en op het startscherm. Niet
als tussenscherm bij binnenkomst: je speelt vrijwel altijd in dezelfde poule
verder, en dan is een keuzescherm ertussen een extra tik. BEDIENING.md §5 is
op dat punt bijgewerkt, want daar stond het oorspronkelijke plan.

**Lange poulenamen.** `.smalkop` heeft `overflow-wrap:anywhere` gekregen.
"Vrijdagmiddagpoule" is één woord van achttien letters in een 34px condensed
hoofdletterfont; op een telefoon viel het eind er stilletjes af.

### En die inlog?

Nog niet gebouwd, en het is de moeite waard om te weten waarom niet — het is
een keuze, geen vergeten punt.

Wat je hierboven krijgt is *meerdere poules op dit toestel*. Dat is wat de
vraag in de praktijk was: wisselen zonder de code op te zoeken. Een inlog lost
iets anders op: *één identiteit over meerdere toestellen*. Dat is een echt
probleem in deze poule — dezelfde persoon staat er nu als vijf spelers in,
omdat hij op zijn telefoon, zijn laptop en het werk apart heeft meegedaan —
maar het is een ander probleem, en het lijstje in `localStorage` maakt het
niet erger.

De oude reden om geen inlog te bouwen is vervallen. Die was dat Supabase geen
magic link naar een `file://`-pagina wil sturen; de app draait nu op GitHub
Pages, dus op een echte https-origin, en Supabase Auth zou het gewoon doen.

Wat het wél kost, zodat de afweging op tafel ligt:

- `pool_members` moet aan een `auth.users`-id gekoppeld worden, met een pad
  voor de spelers die er nu al in staan zonder account.
- De RLS-policies staan nu wagenwijd open (`using (true)`), omdat iedereen met
  de anon key alles mag. Met een login moeten die allemaal herschreven worden,
  en dat is het moment waarop een fout niet "iemand ziet iets te veel" is maar
  "niemand kan meer bij zijn eigen poule".
- Meedoen kost dan een e-mail en een mailtje openen, in plaats van een code
  intypen. Voor een vriendenpoule is dat de duurste knop in de hele app.

Een tussenweg die dit alles niet vraagt: dezelfde speler op een tweede toestel
laten binnenkomen via een persoonlijke link (`?code=...&speler=...`), zodat je
jezelf niet opnieuw aanmaakt. Dat lost het echte probleem op — vijf keer
dezelfde persoon in de stand — zonder RLS aan te raken.

---

## Je eigen link: jezelf meenemen naar een tweede toestel

De vervolgstap op de vorige sectie, en het antwoord op het echte probleem
daaronder: dezelfde persoon stond vijf keer in de stand, omdat hij op zijn
telefoon, zijn laptop en op het werk apart had meegedaan. De app weet alleen
per toestel wie je bent — `poule:<id>:mijn_id` in `localStorage` — dus op een
nieuw toestel maak je jezelf opnieuw aan, en je punten staan vanaf dat moment
op twee spelers.

Onder Poule staat nu **Kopieer je eigen link**: `?code=...&speler=<member_id>`.
Open je die op je laptop, dan ben je daar dezelfde speler.

**Waarom dit geen inlog is, en toch genoeg.** Wie deze link heeft speelt onder
jouw naam. Dat klinkt eng tot je bedenkt dat wie de poulecode heeft sowieso in
de poule kan, en dat de anon key in de broncode staat: de app beschermt tegen
ongelukken, niet tegen kwaadwilligheid, en dat staat zo in BEDIENING.md §7. De
knoptekst zegt het er daarom expliciet bij — deel hem met niemand. Voor een
vriendenpoule is dat de goede afweging; bouw er geen dingen op die echt
beschermd moeten zijn.

**Een onbekende speler in de link is geen fout.** Staat dat id niet (meer) in
de poule, dan valt de link stilletjes terug op wat een gewone uitnodiging doet:
"wie ben jij?". Een melding over een id dat niemand herkent helpt niemand, en
de link werkt dan nog steeds voor het deel dat er wél toe doet.

**Waarom `onthoud()` én de expliciete keuze.** In `hervat()` staan twee regels
die op elkaar lijken: eerst `onthoud(pool, uitLid.member_id)`, daarna
`const bekend = uitLid ? uitLid.member_id : mijnId(...)`. Die tweede lijkt
overbodig — `mijnId()` leest immers terug wat er net is weggeschreven — en een
test die alleen de tweede weghaalt blijft dan ook groen. Maar in een browser
die niets mag opslaan doet `onthoud()` niets, en dan is die tweede regel het
enige wat je nog als jezelf binnenlaat. `opslagWerkt` is precies het geval
waarin je zo'n link nodig hebt.

**`knoopKopieer` heette al zo.** Die bestond al voor de groepsapp-tekst, dus de
gedeelde versie voor de twee links heet `kopieerknop`. Beide doen hetzelfde
terugvalgedrag: lukt het klembord niet, dan komt de tekst in een veld dat je
zelf kunt selecteren.

---

## Inleg en betaalverzoek

> **Achteraf: dit is er weer uit gehaald.** Zie "Geen geld in de app" onderaan.
> De rest van deze sectie blijft staan omdat het uitlegt wat er gebouwd was en
> waarom — het weghalen is een aparte beslissing met een eigen reden.

Joey, in de groepsapp: *"Doe gelijk een betaalverzoek er in 😉 Of ook wat de
inleg moet zijn enzo."* Twee kolommen op `pools` (`inleg numeric(8,2)` en
`betaallink text`), één op `pool_members` (`betaald boolean`), en een blok onder
Poule plus een blok op stap 4 van het aanmaken. Zie BEDIENING.md §10 voor wat
het doet; hier staat waarom het zo gebouwd is.

**`numeric`, geen float.** Geld in een float geeft vroeg of laat 4,999999 in
beeld. Acht cijfers met er twee achter de komma is ruim voor een vriendenpoule
en houdt het bedrag exact.

**De betaallink is het enige stukje in deze app dat echt gevaarlijk kon zijn.**
Hij komt uit een tekstveld en belandt in een `href`. Een `javascript:`-adres
daar wordt uitgevoerd zodra een lid op de knop tikt — en de RLS-policies staan
open (`using (true)`), dus iedereen met de anon key uit de broncode kan zo'n
adres rechtstreeks in `pools` zetten. Vandaar `veiligeLink()`, en vandaar dat
die niet alleen bij het opslaan draait maar ook bij het tónen. Een controle die
alleen bij het invoeren zit is geen controle als de invoer ook buiten de app om
kan. `test/inleg.test.mjs` test allebei de kanten; sloop je `veiligeLink()`,
dan vallen er drie controles om.

Wat opgeslagen wordt is de link zoals hij getoond gaat worden (`https://` er al
voor), niet zoals hij ingetypt was. Anders staat er in de database iets anders
dan wat de poulebaas op zijn scherm heeft goedgekeurd.

**"vijf euro" is een fout, geen lege inleg.** `leesBedrag()` gooit eerst alles
weg wat geen cijfer, punt of komma is. Dat betekent dat "vijf euro" als lege
tekst overblijft, en dan zou hij als "geen inleg" opgeslagen worden: je vult
iets in, drukt op opslaan, en er gebeurt niets. Nu is dat NaN en dus een
melding.

Dat gaf trouwens een tweede bug in dezelfde hoek. De opslaanknop vergeleek
eerst het *gelezen* bedrag met wat er in de database stond. "vijf euro" leest
als leeg, leeg is gelijk aan leeg, dus de knop bleef uit — een veld waarin je
typt naast een knop die niets doet, zonder uitleg. De vergelijking gaat nu over
de getypte tekst.

**Het bedrag gaat met een komma terug het veld in.** `12.5` in beeld krijgen
nadat je "€ 12,50" hebt opgeslagen leest als een fout van de app.

**Wie heeft betaald is een lijstje, geen boekhouding.** De app ziet geen
betalingen en gelooft alleen het vinkje van de poulebaas. Dat staat er expliciet
bij, want een app die "betaald" toont wekt makkelijk de indruk dat hij het
gecontroleerd heeft.

Je eigen streepje zie je alleen als het gezet is. "Nog niet afgevinkt" bij elk
bezoek is zeuren van een machine, en de poulebaas heeft de lijst al.

**De spelerrij is een `<button>` of een `<div>`.** Alleen als er inleg is én jij
de poulebaas bent valt er iets te tikken; anders zou er een knop staan die
niets doet. Zie `spelerRij()`.

**Waarom het op stap 4 staat en niet op stap 1.** Stap 1 is al naam plus
omschrijving; er nog twee velden bij zou van "één vraag per scherm" een
formulier maken. Stap 4 is het scherm waarop je de uitnodiging kopieert, en de
tekst een regel lager verandert meteen mee als je hier iets invult. Dat is ook
precies het moment waarop het ertoe doet.

---

## De laatste vier uitslagen: automatisch, en wat dat kostte

Aanleiding: *"Ik wil dat alles automatisch gaat. Dit wordt geen app die ik
alleen ga gebruiken."*

**Eerst een rechtzetting, want die staat ook in de eerdere secties fout.** Ik
heb hier meerdere keren geschreven dat de sync voor snelste ronde, snelste
pitstop, safety cars en rode vlag "geblokkeerd" was omdat `api.openf1.org`
onbereikbaar is. Dat is onjuist over dit project. `sync.mjs` draait al
negenentwintig keer met succes op een GitHub-runner en praat daar prima met
OpenF1 — zo zijn de deelnemerslijsten binnengekomen. Wat onbereikbaar is, is
de bouwomgeving waarin deze code geschreven wordt: daar zijn zowel OpenF1 als
Supabase geblokkeerd. Dat is een beperking van de werkplek, geen eigenschap
van het product, en die twee zijn hier door elkaar gehaald.

De uitweg staat nu in de repo: `scripts/verkennen.mjs` plus een workflow. Die
draait waar OpenF1 wél bereikbaar is en zet in de log wat er terugkomt.

### Waarom zoeken op "safety car" fout gaat

De verkenner haalde de berichten van de wedstrijdleiding op over veertien
races. Dit is wat er langskomt:

| Wat | Hoe vaak |
|---|---|
| `SafetyCar \| VSC DEPLOYED` | 17× in 8 races |
| `SafetyCar \| SAFETY CAR DEPLOYED` | 8× in 6 races |
| `Other \| SAFETY CAR LIGHTS ON` | 3× in 2 races |
| `SafetyCar \| SAFETY CAR IN THIS LAP` | 7× (het einde) |
| `Other \| LAPPED CARS MAY NOW OVERTAKE THE SAFETY CAR: 77` | — |
| `Other \| SAFETY CAR WILL USE START/FINISH STRAIGHT` | — |
| `Other \| … NOTED - SAFETY CAR INFRINGEMENT` | tientallen |
| `Other \| … NOTED - CAR SAFETY LIGHTS` | — |

Monte Carlo had achttien berichten met "safety car" erin en drie echte safety
cars. Een filter op het losse woord zou daar zes keer te veel tellen, en het
zou nooit opvallen omdat er geen tweede bron is om het tegen af te zetten.

Vandaar dat `SAFETYCAR_START` de zinnen met naam en toenaam noemt, verankerd
aan het begin van het bericht. Hetzelfde bij de rode vlag: `RED FLAG - RACE
SUSPENDED` telt, `… - RED FLAG INFRINGEMENT` niet.

Drie dingen die de gegevens zelf lieten zien en die je niet verzint:

- **Dezelfde gebeurtenis heeft twee namen.** Zandvoort meldde zijn safety cars
  als `SAFETY CAR LIGHTS ON` (category `Other`), andere races als `SAFETY CAR
  DEPLOYED` (category `SafetyCar`). Daarom telt `telSafetyCars()` per ronde en
  niet per bericht: twee zinnen over hetzelfde moment zijn één safety car.
- **Gelijke tijden bestaan echt.** Zandvoort had twee coureurs op 74.321, en
  `pit_duration` komt soms in hele seconden terug. Bij gelijk wint wie hem het
  eerst reed.
- **Niet elke race in de kalender wordt gereden.** Van de kwalificatie én de
  race van Sakhir en Jeddah 2026 bestaat geen enkele rij — alleen de sessie in
  de kalender. Zie de sectie hieronder: die races zijn afgelast.

### Telt een virtual safety car mee?

Ja, en dat is een keuze geweest. Acht van de veertien races hadden geen enkele
échte safety car; met alleen die telling is "0" bijna altijd het goede antwoord
en is de vraag niet de moeite waard. Met de virtual erbij zit een race meestal
op één tot drie.

Belangrijker dan welke kant het opvalt: **de regel staat nu in de app**, bij de
vraag zelf. Een vraag waarvan de spelers de telregel niet kennen is geen
eerlijke vraag, en dit is precies het soort ding waar in een groepsapp ruzie
over ontstaat. Andersom willen? Het VSC-deel uit `SAFETYCAR_START` halen en de
zin in `EXTRAVRAAG.safety_cars.uitleg` aanpassen.

### Twee bugs die hierbij boven water kwamen

**Sakhir en Jeddah kregen nooit hun race-uitslag.** Alle ophaalacties van een
race stonden in één `try`. Hun kwalificatie geeft een 404, en daardoor sloeg de
sync de rest van diezelfde race over — inclusief de race-uitslag, die er wel
had kunnen zijn. Twee weekenden lang geen punten, en in de log stond alleen dat
de kwalificatie ontbrak. Elk stukje gaat nu apart via `probeer()`.

**Een 429 is geen ontbrekende data.** De eerste droogloop meldde dat OpenF1
voor Budapest en Zandvoort niets had — terwijl Zandvoort 333 berichten en 1369
rondes heeft. Het waren rate limits: zes verzoeken per race, met `laps` als
zware. Vier pogingen van maximaal acht seconden waren te kort. Nu zes pogingen
met oplopende pauzes, en de log zegt erbij dat de gegevens er wél zijn. Zonder
dat onderscheid lijkt een drukke run op een gat in de data, en ga je zoeken
waar niets te vinden is.

### `leeg()` en de valstrik met nul

In `sync.mjs` staat `leeg = (w) => w === null || w === undefined`, en dat is
geen omslachtigheid. Nul safety cars en "geen rode vlag" zijn echte uitslagen.
Met een gewone `!`-controle zou de sync ze elk uur opnieuw ophalen, en —
erger — een met de hand ingevulde nul niet als ingevuld herkennen en
overschrijven. Dezelfde valstrik als `leegAntwoord()` in de app.

---

## Afgelaste races

Correctie op de vorige sectie. Daar staat dat OpenF1 "gaten" heeft omdat er van
Sakhir en Jeddah 2026 geen enkele rij bestaat. Dat klopt als waarneming, maar de
verklaring erbij was verkeerd: **die races zijn afgelast.** Er is niets te
missen, er is nooit iets geweest.

Dat is geen detail, want het leidde tot de verkeerde oplossing. Bij een gat in
de gegevens is handmatig invoeren het antwoord. Bij een afgelaste race is dat
juist níét het antwoord — er is geen uitslag om in te voeren, en het probleem
is dat de race eeuwig op "wacht op uitslag" bleef staan. Voor iemand in de
poule is dat niet te onderscheiden van een app die stuk is, en op een kalender
van vijfentwintig races met twee zulke regels is dat het eerste wat opvalt.

**Hoe de sync het merkt.** OpenF1 heeft geen veld dat "afgelast" zegt. Wat je
ziet is een sessie die in de kalender staat en waar verder niets van bestaat.
`lijktAfgelast()` maakt daar een regel van: een race die zeven dagen na zijn
geplande tijd nog steeds een 404 geeft, is niet doorgegaan.

Twee dingen die die regel voorzichtig houden:

- **Alleen een 404 telt als bewijs.** Een 429 betekent dat wij te snel vroegen,
  en de gegevens er wél zijn. Zonder dat onderscheid zou een drukke run races
  als afgelast markeren — precies de fout die de droogloop eerder maakte toen
  hij zei dat Zandvoort niets had.
- **Zeven dagen.** Een echte uitslag staat er binnen een uur. Een week is ruim
  genoeg om nooit een gewone vertraging te raken.

**Een uitslag wint altijd van de vlag.** Overal waar het ertoe doet staat
`afgelastEnLeeg(r)`: afgelast én zonder uitslag. Blijkt de race toch verreden,
of vult iemand hem met de hand in, dan telt hij gewoon weer mee zonder dat er
een vlaggetje omgezet hoeft te worden. Dat is de weg terug als de regel er een
keer naast zit, en die moest er zijn — een automatische gevolgtrekking zonder
handmatige uitweg is een val.

**`new Date(null)` is 1 januari 1970.** Dat kostte een test. De eerste versie
van `lijktAfgelast()` controleerde alleen met `Number.isFinite()`, en nul is
een keurig eindig getal dat ruim een week geleden ligt — een race zonder
geplande tijd zou dus stilzwijgend als afgelast eindigen.

**En één die de browsertest ving.** De afgelast-melding stond eerst in
`geslotenWeergave()`, de tak voor een race waarvan de deadline verstreken is.
Maar een race kan afgelast worden terwijl zijn deadline nog loopt, en dan komt
hij daar nooit langs: je kreeg gewoon het invulscherm voor een race die nooit
gereden wordt. Nu is `afgelastEnLeeg(r)` in `vulPaneel()` genoeg om hem dicht
te zetten, wat de klok ook zegt.

---

## Het onderlinge duel: van wie is "1 – 0"?

Aanleiding: een screenshot met de rij "JOE" en daarnaast "1 – 0", met de
vraag "als het 1-0 voor Danny is, waarom staat er dan 1-0 bij Joe?"

Het antwoord was niet een rekenfout — `scores/controle-stand.mjs` (zie de
vorige sectie) had de 1-0 al bevestigd tegen de echte database. Het was de
weergave: de rij heet naar de tegenstander ("onderlinge duels · jij tegen
JOE"), en dan lijkt het eerste cijfer van "1 – 0" bij die naam te horen.
Feitelijk is het eerste cijfer altijd `d.ik` (jouw score) en het tweede
`d.ander` — maar die volgorde staat nergens met woorden bij, alleen als een
kleurtje op het cijfer (`.duel.voor .mijn{color:var(--groen)}`), en een
kleurtje lees je niet hardop voor jezelf terug als "dit is van mij".

De oplossing is één woord: een `.jij`-label (dezelfde badge die al overal
elders in de app naast je eigen naam staat) vlak ná je eigen cijfer, zodat
er "1 jij – 0" staat in plaats van kaal "1 – 0". Geen kleur nodig om het te
snappen, en het staat vast aan jouw cijfer — ook als dat cijfer toevallig het
laagste is (dus "0 jij – 1" als je achterstaat), niet aan het grootste getal.
`test/duel-weergave.test.mjs` test beide kanten expliciet, en is gecontroleerd
tegen de oude weergave: zonder het label faalt hij op precies dit punt.

Dit relativeert niets aan de vorige sectie: de rekenkern was en is correct.
Het is een herinnering dat "de code klopt" en "de gebruiker snapt het scherm"
twee verschillende dingen zijn, en bij een app voor het grote publiek is het
tweede net zo belangrijk.

---

## De sync draait nu elk uur, niet elke drie uur

Aanleiding: twee keer achter elkaar "de race/kwalificatie is klaar maar de
sync heeft het nog niet gedaan". Beide keren bleek de uitslag bij OpenF1 al
lang klaar te staan; de sync had 'm alleen nog niet opgehaald. Niet omdat er
iets stuk was aan `sync.mjs` — hij had het prima gevonden zodra hij draaide —
maar omdat de geplande run zelf te laat kwam.

`workflow_dispatch`-cron in GitHub Actions is best-effort: bij drukte op
GitHub's platform kan een geplande run een tijd later starten dan gepland, en
dat "een tijd later" bleek in de praktijk 2 tot 5 uur te kunnen zijn — zie de
tijdstippen van de runs in het Actions-tabblad, die met een schema van elke 3
uur soms 5 uur uit elkaar lagen in plaats van 3. Uitgerekend tijdens een
raceweekend, als er het meest te zien valt, is dat wanneer GitHub Actions het
drukst is.

Elk uur in plaats van elke 3 uur maakt zo'n vertraging minder erg voelen. Het
kost niets extra: draait de sync en is er niets nieuws, dan schrijft hij ook
niets weg (`console.log('Niks nieuws')` en klaar). Het is geen garantie — een
geplande run kan nog steeds laat komen — maar de bandbreedte van de
vertraging wordt kleiner.

**Wat dit niet oplost:** als iemand precies pech heeft en de eerstvolgende
geplande run zelf ook laat is, duurt het nog steeds langer dan een uur. Voor
dat moment is er de knop in het Actions-tabblad (`Uitslagen synchroniseren` →
Run workflow) om hem meteen te laten draaien.

## Terugkijken: je eigen inzending en die van de anderen

Twee klachten die onder water hetzelfde probleem waren.

*"Als de kwalificatie begint kan ik niet meer zien wat ik gekozen had."* Klopte.
Zodra de deadline voorbij was viel je in `geslotenWeergave()`, en daar stond
alleen "Inzendingen zijn gesloten" plus de punten van de rest. Je eigen keuze
was tot de uitslag binnenkwam nergens meer te vinden — precies op het moment
dat je hem wilt nakijken.

*"Ik wil zien wat de andere spelers gekozen hebben."* De namen onder "de rest"
waren dode tekstregels met een getal erachter.

Allebei willen ze een ingeleverde voorspelling zien zonder eraan te kunnen
zitten. Dat staat nu één keer in `keuzeOverzicht()`: de top 10, de losse
vragen, de extra vragen en de duels, met per regel wat het werd en wat het
opleverde zodra de uitslag er is.

Twee keuzes daarin die het uitleggen waard zijn:

**Geen puntenkolom zolang de uitslag er niet is.** Een dikke `0` bij een vraag
waarvan de uitslag simpelweg nog niet binnen is leest als "fout", terwijl er
nog niets beslist is. `null` betekent hier "daar valt nog niets over te
zeggen", en dat is iets anders dan nul punten — dezelfde onderscheiding die
`leeg()` in de sync maakt.

**Niet `uitslagWeergave()` hergebruikt.** Die is van jou, gaat over de uitslag,
en heeft de weekendwinnaar, de knop voor de groepsapp en de losse invoervelden
om zich heen. `keuzeOverzicht()` is van iemand, gaat over de inzending, en mag
nergens een knop hebben. Ze delen de scoreregels, niet het scherm.

De grendel op andermans keuze zit in `vulPaneel()` en niet alleen op de knop:

```js
const gesloten = !!lijstKlaar || afgelastEnLeeg(r) || dicht[S.tab];
if (S.bekijk && !gesloten) S.bekijk = null;
```

Sta je bij iemands gesloten kwalificatie en klik je door naar de race die nog
openstaat, dan val je er vanzelf uit. Vóór de deadline is andermans keuze
geheim, en dat hoort niet van één knop af te hangen.

Meegenomen: "de rest" hing zijn puntenaantal op aan een ingevulde top 10. Wie
alleen de pole of een paar duels invulde stond daardoor op `—` terwijl hij
gewoon punten had. Nu telt `heeftVoorspeld()`, net als in de stand.

## Wis alles, met twee tikken in plaats van een confirm()

*"Ik wilde een nieuwe voorspelling doen maar er stond geen wis alles knop. Ik
moest het 1 voor 1."*

De knop wist alleen het tabblad waar je op staat. De kwalificatie en de race
zijn twee losse inzendingen; wie zijn race overdoet mag zijn kwalificatie niet
kwijtraken.

Geen `confirm()`. Die popup is op een telefoon lelijk, hij wordt in sommige
browsers geblokkeerd, en hij ziet er precies zo uit als de meldingen die mensen
geleerd hebben blind weg te klikken — dus beschermt hij niet tegen de misklik
waar hij voor bedoeld is. De knop stelt de vraag zelf ("Alles wissen? Tik nog
een keer"), en vergeet hem na vijf seconden weer. Een losse misklik is daarmee
nooit gevaarlijk, en het is te testen zonder dialoogafhandeling.

## De deelnemerslijst bevroor op de eerste keer dat we hem ophaalden

*"Soms valt er wel eens een coureur uit. Dan komt er een reserve coureur of ze
gaan wisselen van team. Dat zag ik niet gebeuren."*

Eén regel in `sync.mjs` verklaarde dat:

```js
if (!race.drivers && race.quali_key) { ... }
```

De lijst werd één keer opgehaald — bij de kwalificatie — en daarna nooit meer
aangeraakt. Wat er die ene keer in stond, stond er de rest van het seizoen in.
Dat is meer dan een verkeerde naam op het scherm: de teamgenoot-duels worden
gescoord op `teamParen(race.drivers)`, dus een verouderde lijst scoort de duels
op de verkeerde paren.

`deelnemersUit()` beslist nu per race waar de lijst vandaan moet komen:

- Geen lijst? Ophalen, hoe ver de race ook weg is — anders valt er niets te
  kiezen zodra OpenF1 hem publiceert.
- Weekend nog niet gereden en binnen veertien dagen? Verversen. De lijst mag
  in die periode nog schuiven.
- Race gereden? Met rust laten. `sync.mjs` heeft hem op het moment dat de
  uitslag binnenkwam één keer uit de **rácesessie** gehaald, en dat is de enige
  lijst die zegt wie er echt gereden heeft.

Het venster van veertien dagen staat er om te voorkomen dat we elk uur de
deelnemers van een race in december ophalen.

### Wat OpenF1 hier wél en niet weet

Voor Monza is nagekeken of OpenF1 het verschil zelf kent, met
`COUREURS=Monza node scripts/verkennen.mjs` op een runner. Het antwoord is
nee: de kwalificatie (11357) en de race (11361) geven exact dezelfde 22
coureurs met exact dezelfde teams. In OpenF1's velddata voor 2026 rijdt Lawson
het hele seizoen voor Red Bull en komt Hadjar helemaal niet voor.

### Wat er dan wél mis was, en hoe het zichzelf repareert

`scripts/controle-coureurs.mjs` over alle 25 races gaf één afwijking, en die
was raak. Alleen Monza:

```
=== ronde 15 Monza ===
  opgeslagen: 22 coureurs
  kwalificatie (11357): 22 coureurs bij OpenF1
      #30 LAW: database Racing Bulls -> openf1-kwalificatie Red Bull Racing
      #6 HAD (Red Bull Racing) staat alleen in database
      #22 TSU (Racing Bulls) staat alleen in openf1-kwalificatie
  race (11361): ... hetzelfde
      LET OP: #22 staat in de race-uitslag maar niet in onze deelnemerslijst
```

De andere 24 races komen exact overeen. Dus de klacht klopte, alleen zat de
oorzaak niet waar hij leek te zitten: **OpenF1 heeft geen wissel geregistreerd
tussen kwalificatie en race — de opgeslagen lijst van Monza was al verouderd
voordat het weekend begon.** Hij is opgehaald op een moment dat OpenF1's
opgave nog de oude was, en daarna bevroren. Hadjar stond erin terwijl hij dit
seizoen bij OpenF1 nergens voorkomt, Lawson stond bij het verkeerde team, en
Tsunoda ontbrak volledig — terwijl die de race gewoon uitreed.

Dat laatste is het aanknopingspunt. **Niemand finisht een race zonder aan de
start te staan**, dus een uitslag met een coureur die niet in onze lijst staat
bewijst dat de lijst kapot is — en dat is vast te stellen zonder OpenF1 ook
maar iets te vragen, uit gegevens die we al hebben. `deelnemersUit()` maakt
daar één uitzondering voor op "een gereden race laten we met rust", en haalt de
lijst dan alsnog uit de racesessie. Monza repareert zichzelf zo bij de
eerstvolgende sync, en dezelfde vergissing kan nergens blijven staan.

Wat dit *niet* vangt is een lijst met alleen een teveel — een coureur die er
niet meer bij hoort maar wiens afwezigheid nergens uit blijkt. Daar is geen
bewijs voor zonder het aan OpenF1 te vragen, en dat elk uur voor elke gereden
race doen is het niet waard. `controle-coureurs.mjs` meldt het wel, en dan is
één sync met de kalenderknop genoeg.

De eerlijke restrictie blijft staan: **een wissel die OpenF1 zelf niet
registreert, kan de app ook niet laten zien.**

## Kuala Lumpur bestaat niet

> **Achteraf, 26 september 2026: dit klopte niet.** Kuala Lumpur was de echte,
> verplaatste Bahrein-race. Zie "Kuala Lumpur bestaat wél" onderaan dit
> bestand; het filter hieronder is weg.

*"Ik weet niet hoe je aan Kuala Lumpur komt maar volgens mij is dat geen race."*

Terecht. `sync.mjs` nam letterlijk over wat OpenF1 op
`sessions?year=2026&session_name=Race` teruggeeft, zonder één controle. Daar
zit een testrecord tussen:

```
2026-09-26  meeting 1295  Baku          ... AZERBAIJAN GRAND PRIX 2026
2026-10-04  meeting 1308  Kuala Lumpur  ... BAHRAIN GRAND PRIX IN MALAYSIA 2026
2026-10-11  meeting 1296  Marina Bay    ... SINGAPORE GRAND PRIX 2026
```

"Bahrain Grand Prix in Malaysia" bestaat niet, en de `meeting_key` valt buiten
de hele reeks van het seizoen (1279 t/m 1302). Dat tweede is het bruikbare
signaal, want daar hoef je geen namen voor te lezen: OpenF1 deelt `meeting_key`
op kalendervolgorde uit, dus bij de echte races loopt hij gelijk op met de
datum. Precies één record breekt dat.

`hoortNietInDeKalender()` rekent per race uit welk deel van de races vóór hem
een hogere `meeting_key` heeft, en welk deel van de races ná hem een lagere.
Bewust een **aandeel** en geen aantal: Kuala Lumpur staat op vier na achteraan,
dus er kunnen maar zeven races na hem misstaan. Met een vaste drempel verdwijnt
zo'n record precies daar waar het staat — en niemand zet een testrecord bij
voorkeur in het midden. Als aandeel is het glashelder: van de zeven races die
erna komen, staan er zeven fout. Bij de echte kalender van 2026 komt geen
enkele race boven 0,06 uit; Kuala Lumpur zit op 1,00.

Daarachter zit een rem. Deze uitkomst leidt tot het doorstrepen van races, dus
hij mag nooit een heel seizoen meenemen. Wijst hij meer dan een kwart van de
kalender aan, dan is niet de kalender raar maar deze regel niet van toepassing
— bijvoorbeeld als OpenF1 ooit aflopend gaat nummeren. Dan liever niets doen
dan alles weggooien. Dat is precies wat de test aantoonde: zonder die rem
haalde een aflopend genummerde kalender alle 24 races onderuit.

Niet op de naam gefilterd, en bewust. Een lijst van "echte" circuits zou elk
jaar bijgewerkt moeten worden en zou een nieuwe Grand Prix weggooien — en juist
een nieuwe race is er een die niemand verwacht.

Een record dat er al in stond wordt **doorgestreept en niet verwijderd**: er
kunnen voorspellingen aan hangen, en `afgelast` vertelt in de app precies het
goede verhaal — hij telt voor niemand mee, en wat je had ingevuld blijft staan.

## De knip op regelnummers brak, en dat hoorde een test te vangen

`scripts/controle-stand.mjs` knipt de rekenkern letterlijk uit `index.html`, om
de audit op de productiecode te laten draaien in plaats van op een kopie. Dat
ging op regelnummers:

```js
const primitieven = knip(675, 769);
```

Die schoven mee met elke bewerking erboven. Na een wijziging van 247 regels
begon het blok midden in een functie en viel het script om op `SyntaxError:
Illegal return statement` — een foutmelding die niets zegt over wat er echt aan
de hand was, en pas zichtbaar op een GitHub-runner, want hier is Supabase niet
bereikbaar.

Nu staan er merktekens in `index.html`:

```js
// <knip primitieven>
...
// </knip primitieven>
```

Namen schuiven niet mee. Het knippen zelf staat in `scripts/knipsel.mjs`, zodat
de audit en de test hetzelfde gebruiken, en `test/knipsel.test.mjs` bouwt de
rekenkern bij elke pull request op en rekent er een uitkomst mee na die met de
hand na te rekenen is. Zakt die, dan is de audit stuk — nog vóór iemand hem
start.

## Het rondenummer bleek een identiteit te zijn

Dit kwam pas boven water toen het kalenderfilter van hierboven voor het eerst
echt draaide. De log zag er goed uit:

```
overgeslagen: Kuala Lumpur 2026-10-04 — meeting 1308 valt buiten de reeks
24 races weggeschreven
Uitslagen controleren voor 25 races      <- 25?
ronde 18 Marina Bay: drivers             <- Marina Bay stond op 19
```

De upsert gaat op `(season, round)`:

```js
sb('races?on_conflict=season,round', ...)
```

en het rondenummer werd doorgeteld over de races die overbleven. Haal je er
halverwege één uit, dan schuift alles erachter een plaats op. De rij die Kuala
Lumpur was werd Marina Bay, de rij die Marina Bay was werd Austin, en de
laatste ronde bleef als wees achter — een tweede Yas Marina.

**Het rondenummer is in de praktijk de identiteit van een rij**, en aan die rij
hangen via `races.id` alle voorspellingen. Schuift het nummer, dan komt een
voorspelling bij een andere race te staan. Dit keer viel dat mee: alle 26
antwoorden zaten op Monza en op de verschoven races stond nog niets. Maar dat
is geluk en geen ontwerp — was dit twee weken later gebeurd, dan had iedereen
zijn Marina Bay-voorspelling bij Austin teruggevonden.

De echte identiteit van een race is zijn `race_key`: dat is de sessie bij
OpenF1 en die verandert nooit. `rondeToewijzing()` houdt dat vast — een race
die we al kennen houdt het rondenummer dat hij had, wat er ook vóór hem
gebeurt. Alleen een race die we nog nooit gezien hebben krijgt een nieuw
nummer, en dan één hoger dan het hoogste dat al bestaat.

Nadrukkelijk niet het laagste vrije nummer. Een gat in de nummering is precies
de plek waar ooit een race stond die eruit gehaald is; daar een nieuwe race in
schuiven maakt van dat gat weer een verwarring. En het geeft rare uitkomsten:
een race die in december wordt toegevoegd zou zo ronde 1 kunnen krijgen. Dat
was ook precies wat de test liet zien — de eerste versie deed het wel zo.

De achtergebleven dubbele rij ruimt `ruimDubbelenOp()` op, maar met een rem
die er echt toe doet: `answers.race_id` heeft `on delete cascade`, dus een rij
weggooien gooit de voorspellingen die eraan hangen mee weg. Hangt er iets aan,
dan wordt hij doorgestreept in plaats van verwijderd en staat er hardop in de
log dat er een mens naar moet kijken.

Wat hier eigenlijk misging is een schemakeuze: `(season, round)` als sleutel
van de upsert terwijl `race_key` de sleutel is die betekenis heeft. Dat
rechtzetten in `schema.sql` is netter dan dit, maar het is een migratie op een
draaiende database met voorspellingen erin. `rondeToewijzing()` maakt de fout
onbereikbaar zonder dat risico; de schemawijziging is een aparte klus voor als
er ooit toch aan die tabel gewerkt wordt.

## Refresh gooide je terug naar het beginscherm

*"Als ik op refresh druk gaat hij altijd terug naar het begin scherm."*

Klopte. `hervat()` onthield al **welke poule** en **welke speler** je was
— dat probleem was eerder al opgelost (zie hierboven, "poule en speler
onthouden") — maar niet **waar je stond**. Elke keer begon `S.weergave` weer
op `'races'` met `S.race = null`, dus een refresh midden in een racescherm,
op de Stand-tab, of op een specifiek tabblad (kwalificatie/race) zette je
terug op het overzicht.

`onthoudScherm()` schrijft bij elke render van de app-schil (`toonApp()`)
weg wat er nu op het scherm staat: de actieve tab (races/stand/poule), welke
race open is (als dat zo is) en welk tabblad (kwalificatie/race) daarbinnen.
`herstelScherm()` leest dat terug zodra de poule en de speler bekend zijn, en
zet je terug op precies dat scherm.

Twee dingen die het uitleggen waard zijn:

**Geknoopt aan `openRace()`, niet ernaast.** Bij het herstellen wordt gewoon
`openRace(raceId, tab)` aangeroepen — dezelfde functie die ook een klik op
een racekaart afhandelt. Dat bouwt `S.keuze` opnieuw op uit de actuele
voorspelling, in plaats van een tweede kopie van die logica te onderhouden
die uit de pas kan gaan lopen. `openRace()` kreeg er een optioneel
`startTab`-argument bij zodat het onthouden tabblad het standaardgedrag
(het eerstvolgende tabblad dat nog openstaat) kan overstemmen.

**Een race die er niet meer is, wordt niet alsnog geopend.** Sinds #37/#38
kan een race doorgestreept worden (het testrecord Kuala Lumpur, een
verdwenen dubbele rij). Was die race de laatst bekekene, dan checkt
`herstelScherm()` eerst of hij nog in `S.races` voorkomt voor hij hem opent
— anders val je terug op het overzicht in plaats van op een foutmelding of
een leeg scherm.

Bewust **niet** onthouden: een halverwege ingevulde maar niet-opgeslagen
top 10 (`S.keuze`). Dat is short-lived werk in de browser, geen navigatie,
en het risico op een stale of dubbele invoer na een refresh weegt niet op
tegen het gemak. Wie halverwege ververst is zijn getikte keuzes kwijt, net
als voorheen — alleen het racescherm zelf blijft nu openstaan.

Vier controles erbij in `poule-onthouden.test.mjs` (14 nu), gecontroleerd
door de drie `herstelScherm()`-aanroepen terug te draaien: zonder de
aanpassing verdween het racescherm inderdaad na een refresh.

## Geen geld in de app

De inleg met het betaalverzoek is er weer uit. Niet omdat hij niet werkte — hij
werkte prima, met 23 controles — maar omdat het doel van de app veranderd is:
van een vriendenpoule naar iets dat vreemden gaan gebruiken.

Zodra er geld in een poule zit (inleg, pot, prijs) kom je in Nederland in de
buurt van de Wet op de kansspelen. Bij je eigen vrienden is dat theorie; zodra
je de link publiek deelt is het dat niet meer. Ik ben geen jurist en dit is
geen juridisch advies — maar dit is de goedkoopste voorzorg die er is, want de
functie kost niets om weg te laten.

Wat eruit ging:

- `pools.inleg`, `pools.betaallink` en `pool_members.betaald` uit `schema.sql`,
  inclusief `drop column if exists` zodat een bestaande database ze bij de
  volgende run kwijtraakt
- `euro()`, `bedragTekst()`, `veiligeLink()`, `heeftInleg()`, `inlegBlok()`,
  `inlegBeheerBlok()`, `knoopInleg()`, `inlegBewaren()`, `betaaldZetten()` en
  de bijbehorende CSS uit `index.html`
- Het bedrag en de betaallink uit de uitnodigingstekst
- Het open/betaald-vinkje achter elke spelernaam; `spelerRij()` is daarmee
  weer een regel in plaats van soms een knop
- `test/inleg.test.mjs`

**De drop is onomkeerbaar, en dat is de bedoeling.** Een kolom leeglaten staan
met een bedrag en een Tikkie-link erin is precies wat je niet wilt als de reden
van het weghalen juridisch is.

Om te bewijzen dat het weghalen ook echt gebeurt bij een bestaande database,
zijn de kolommen mét gegevens (`12.50`, een Tikkie-link, `betaald = true`)
toegevoegd aan `test/oude-structuur.sql`, en controleert
`oude-structuur-controle.sql` nu dat ze ná `schema.sql` weg zijn in plaats van
dat ze aangemaakt zijn. Nagekeken tegen een echte PostgreSQL 16: eerst
aanwezig, na `schema.sql` verdwenen, en de poule, speler en race staan er nog.
Zonder de drop-regels zakt die controle met `gezakt: pools.inleg of
pools.betaallink staat er nog`.

Hier hangt nog iets aan vast dat het onthouden waard is: **OpenF1 is voor
niet-commercieel gebruik**. Advertenties of een betaalde variant breken die
voorwaarde en dwingen je naar een betaalde databron. Geen geld in de app is dus
niet alleen een juridische keuze, het houdt ook de databron open.

## Uitslagen komen alleen nog van de sync

Dit volgt uit één ding in het schema dat makkelijk over het hoofd te zien is:
**`races` heeft geen `pool_id`.** Er is één rij per race per seizoen, gedeeld
door élke poule in de app. Wie daar iets in schreef, veranderde de uitslag voor
iedereen die dat seizoen volgde — niet alleen voor zijn eigen poule.

De app was daar eerlijk over ("geldt voor iedereen die dit seizoen volgt, niet
alleen voor jouw poule"), en onder vrienden is zo'n waarschuwing genoeg.
Publiek is het dat niet: het is een knop waarmee één iemand elke poule in de
app kan verzieken, en die is niet terug te draaien omdat de sync alleen lege
uitslagen vult.

Dus eruit:

- `uitslagInvoer()`, `bewaarUitslag()`, `losseInvoer()`, `losseBewaren()`,
  `knoopLosse()`, `magInvullen()`, `openUitslagen()`, `UITSLAGKOLOM` en de
  knoppen "Uitslag zelf invullen" en "Zelf invullen"
- `S.uitslag` en `S.losse` uit de toestand
- `sync.html`, dat met de anon key naar `races` schreef

Op de plek van die invulformulieren staat nu `wachtOpUitslag()`: één regel die
zegt dat de uitslag nog volgt. `HANDVLAG` blijft, want uitslagen die er vóór
deze wijziging met de hand in zijn gezet blijven gemarkeerd — de sync
corrigeert die niet.

### Twee sloten in plaats van één

De policy op `races` staat nu op `for select` in plaats van `for all`. Maar er
is meer aan de hand, en dat was de echte vondst: **`schema.sql` had helemaal
geen `grant`-regels.** Supabase geeft `anon` en `authenticated` standaard alles
op `public`, dus dat werkte — maar het stond nergens, en in de CI werden de
rollen kaal aangemaakt (`create role anon;`), zonder rechten. Daardoor waren de
RLS-policies daar nooit uitgeoefend: een test die als `anon` iets probeerde
kreeg "permission denied" op tabelniveau en kwam nooit bij de policy.

Nu staan de rechten expliciet in `schema.sql`, en `races` krijgt er een tweede
slot bij:

```sql
grant select on public.races to anon, authenticated;
revoke insert, update, delete on public.races from anon, authenticated;
```

Een policy die per ongeluk weer te ruim wordt komt daar alsnog niet langs.

`test/races-alleen-lezen.test.sql` draait als `anon` én als `authenticated` en
controleert dat lezen mag en schrijven niet — update, insert en delete alle
drie. Let op één detail in die test: RLS gooit bij een `update` die niets mag
raken géén fout, hij raakt gewoon nul rijen. Daarom meet de test `found` en
niet alleen of er een exception kwam.

Nagekeken tegen een echte PostgreSQL 16, inclusief de tegenproef: met de oude
`races_open`-policy en de bijbehorende grants erin zakt de test op *"gezakt:
anon kon een uitslag overschrijven"*.

### Wat dit kost

Er is nu geen weg meer om een uitslag die OpenF1 mist met de hand aan te
vullen. Dat is een echt verlies, en het is aanvaardbaar geworden door wat er
deze week al gebouwd is: de sync draait elk uur, herkent zelf afgelaste races,
repareert een verouderde deelnemerslijst, en er is een knop in het
Actions-tabblad om hem meteen te draaien. Blijft er tóch iets ontbreken, dan is
dat nu een klus voor de beheerder met de `service_role` key — niet iets wat
elke bezoeker kan.

## Fundament voor de login: wie ben je, en waar hoor je bij

Eerste stap van `PUBLIEK.md` §1.1, en met opzet een stap die **niets aan het
gedrag verandert**. De policies staan nog precies zoals ze stonden; wat erbij
komt is het gereedschap om ze straks te kunnen dichtzetten. Reden: zou ik de
policies omzetten terwijl de gedeployde app nog geen login heeft, dan sluit ik
iedereen buiten zijn eigen poule — inclusief de Vrijdagmiddagpoule die nu
gewoon draait. Dat is een storing, geen migratie.

Eén verwachting die niet uitkwam: `PUBLIEK.md` zegt "herstel de policies uit de
oorspronkelijke `schema.sql`". Die bestaan niet in deze repo. Nagekeken met
`git log -S "auth.uid"` over alle 99 commits, tot en met de allereerste upload:
er is nooit een versie met `auth.uid()` of `is_member()` geweest. Dit is dus
nieuw schrijven, niet terugzetten.

### auth bestaat niet in gewone PostgreSQL

`auth.uid()` komt van Supabase. Lokaal en in de CI draait kale PostgreSQL, dus
zodra er een policy op `auth.uid()` staat is `schema.sql` daar niet eens meer
uit te voeren. Dat is precies de val waar #42 al langs schampte: een test die
niet kan draaien bewijst niets.

`test/auth-nabootsing.sql` maakt `auth.users` en `auth.uid()` na, en volgt
daarbij de echte implementatie: `auth.uid()` leest de `sub` uit de JWT-claims
die PostgREST per verzoek als session-instelling meegeeft. Een test wordt
daarmee iemand:

```sql
set local role authenticated;
set local request.jwt.claims = '{"sub":"<uuid>"}';
```

Zonder claims is `auth.uid()` null — precies wat een niet-ingelogde bezoeker
hoort te zijn. Dit bestand hoort **niet** in `schema.sql`: bij Supabase bestaat
dit al, en het daar nog eens aanmaken is op zijn best overbodig.

### user_id, en waarom hij leeg mag zijn

`pool_members.user_id` verwijst naar `auth.users(id)` met `on delete cascade`.
Nullable, en dat is geen slordigheid: de app werkte een half seizoen zonder
login, en die spelers bestaan nog. Zij krijgen straks de kans hun eigen naam te
claimen; tot die tijd staat de kolom leeg.

Daar hangt een subtiliteit aan die de test expliciet vastlegt: een speler
zonder `user_id` mag níémand lid maken. In SQL is `null = null` niet waar, dus
dat klopt vanzelf — maar het is precies het soort ding dat je per ongeluk
weggooit met een `coalesce`, en dan kan iedereen zonder account in elke oude
poule. Vandaar een controle die er speciaal op staat.

De unieke index staat op `(pool_id, user_id) where user_id is not null`. Eén
account kan dus niet twee keer dezelfde poule in — anders sta je twee keer in
de stand met je punten verdeeld, precies het probleem dat de eigen link ooit
moest oplossen. Twee spelers zónder account naast elkaar mag wel, want de index
slaat lege waarden over.

### security definer, en de lus die anders ontstaat

```sql
create or replace function public.is_member(p_pool uuid)
returns boolean language sql stable
security definer set search_path = public
as $$ select exists (select 1 from public.pool_members
                     where pool_id = p_pool and user_id = auth.uid()); $$;
```

`security definer` is hier geen luxe. Deze functie leest `pool_members`, en
straks staat er een policy óp `pool_members` die deze functie aanroept. Zonder
definer gaat die select opnieuw door RLS, roept de policy zichzelf aan, en
draait Postgres in een oneindige lus. Dat is de klassieke RLS-valkuil in
Supabase, en hij kost je een uur als je hem pas in productie tegenkomt.

`set search_path = public` hoort er onlosmakelijk bij: zonder dat kan iemand
met een eigen schema in zijn `search_path` een ándere `pool_members` laten
vinden dan bedoeld.

### Wat er nog moet

De policies zelf, en de frontend die anonieme sessies opzet en bestaande
spelers laat claimen via het `member_id` dat al in `localStorage` staat. In die
volgorde: eerst de frontend die inlogt, dán de policies dicht. Andersom sluit
je de deur terwijl iedereen nog buiten staat.

*(De frontend staat inmiddels in [De frontend logt in, zonder
inlogscherm](#de-frontend-logt-in-zonder-inlogscherm). Daar bleek er nog een
stap tussen te moeten: een mailadres koppelen, anders sluit je alsnog iedereen
buiten die op een tweede toestel speelt.)*

---

## De frontend logt in, zonder inlogscherm

Het fundament lag ([hierboven](#fundament-voor-de-login-wie-ben-je-en-waar-hoor-je-bij)):
`pool_members.user_id`, de unieke sleutel erop, en `is_member()`. Wat ontbrak
was de kant die iemand daadwerkelijk een account geeft. Dit is die kant.

De opdracht was expliciet: *"gebruikersvriendelijk en alles automatisch"*. Een
inlogscherm is precies het tegenovergestelde — het is de plek waar de helft van
je bezoekers afhaakt bij een app die ze nog niet vertrouwen. Dus:
`signInAnonymously()`. Iedereen krijgt een account, niemand merkt het.

### Drie keuzes die het gedrag bepalen

**1. Het account wordt lui aangemaakt.** Niet bij het openen van de pagina,
maar op het moment dat er echt iets aan jou gehangen moet worden: een speler
claimen, een speler aanmaken, een poule aanmaken. `bestaandeSessie()` leest bij
de start alleen wat er al staat — dat is een localStorage-leesactie van
supabase-js, geen netwerkverkeer. `zorgVoorAccount()` doet de aanmelding, en
alleen die kost een rondje naar Supabase.

Dit is geen micro-optimalisatie. Deze pagina wordt publiek. Een account per
paginaweergave betekent een rij in `auth.users` voor elke crawler, elke
linkpreview, elke keer dat iemand de URL in een chat plakt. Dat is niet op te
ruimen zonder te raden welke accounts echt van iemand zijn.

**2. Claimen kan alleen wat van niemand is.**

```js
await db.from('pool_members').update({ user_id: uid })
  .eq('member_id', memberId).is('user_id', null).select();
```

Die `.is('user_id', null)` is het hele verhaal. Raakt de update niets, dan is
dat geen fout maar een antwoord: de speler was al geclaimd. Vandaar `.select()`
— zonder teruggegeven rijen weet je niet of het gelukt is, en RLS geeft straks
óók geen fout op een geblokkeerde update, alleen nul rijen. Dat is de valkuil
die in `test/lidmaatschap.test.sql` al vastligt en die hier hetzelfde werkt.

**3. Alles is vergevingsgezind.** Staat anoniem inloggen uit in het
Supabase-project, of gaat de aanmelding mis, dan blijft de app werken zoals hij
deed. Elke `try` valt terug op `null`, en op `null` slaat de app het claimen
gewoon over. Zolang de policies openstaan kost dat niets. Een speler die niet
meer kan opslaan omdat een aanmeldpoging faalde zou onvergeeflijk zijn.

### Het gedeelde toestel, en waarom er geen foutmelding komt

Eén account kan maar één speler per poule zijn — dat is de gedeeltelijke unieke
index uit `schema.sql`, en hij is er met reden: anders sta je twee keer in
dezelfde stand met je punten verdeeld.

Maar er is een heel gewoon geval waarin dat botst. Danny maakt de poule aan op
zijn telefoon en geeft hem door zodat Joey zich kan inschrijven. Zelfde
browser, zelfde account, tweede speler in dezelfde poule: Postgres weigert met
`23505`.

De eerste versie liet die fout gewoon aan de speler zien. Dat was fout, en niet
zo'n beetje ook: iemand kan zich niet inschrijven omdat de telefoon van een
ander was. `maakSpeler()` doet nu een tweede poging zónder `user_id`:

```js
const uit = await nieuweSpeler(uid);
if (uid && alBezetDoorAccount(uit.error)) return nieuweSpeler(null);
```

Joey doet gewoon mee. Zijn speler hangt alleen nog aan niemand, tot hij de app
op zijn eigen toestel opent en hem daar claimt. Precies zoals elke speler van
vóór de accounts.

`alBezetDoorAccount()` kijkt naar de naam van de sleutel in het foutbericht,
niet alleen naar de code: `23505` betekende tot nu toe "dubbele voorspellingen,
draai `schema.sql` opnieuw", en dat is een misleidend antwoord op deze botsing.
`uitleg()` heeft er daarom een aparte tekst voor.

### herkenMij(), en de volgorde die erin zit

Dezelfde vier regels stonden op vijf plekken uitgeschreven — bij `#mee`, bij
`naarPoule()`, twee keer in `hervat()`, en bij de start in demomodus. Ze liepen
bij elke aanpassing uit de pas. Nu is er één `herkenMij()`, en die heeft een
bewuste volgorde:

1. Wat dit toestel onthouden heeft (`localStorage`). Snel, en klopt bijna altijd.
2. Pas als het toestel niets weet: welke speler bij mijn account hoort.

Die tweede is nieuw. Hij is de reden dat "Speler wisselen" een refresh
overleeft — het toestel weet dan wie je koos, en dat wint — én dat een toestel
dat helemaal niets weet je alsnog terugvindt zodra je account meekomt.

### Wat dit nog níét is

Je account reist nog niet mee naar een tweede toestel. De sessie staat in
`localStorage` van díé browser; er hangt geen mailadres aan. Cross-device gaat
dus nog steeds via de eigen link.

Dat is meteen de volgorde van wat er nog moet, en die is niet vrijblijvend:

1. **Een mailadres koppelen** (`updateUser({ email })` op het anonieme account,
   en `signInWithOtp()` op het tweede toestel). Optioneel, zoals afgesproken.
2. **Dán pas de policies dicht.**

Andersom is een storing. Zodra de policies dicht zijn is de eigen link niet
genoeg meer: hij zet wel `S.ik`, maar het tweede toestel heeft een ánder
anoniem account, en dat is geen lid. Zonder mailkoppeling zou zo'n speler op
zijn laptop stilletjes niets meer kunnen opslaan.

*(Stap 1 staat inmiddels in [Je account meenemen: één mailadres, en een botsing
in de adresbalk](#je-account-meenemen-één-mailadres-en-een-botsing-in-de-adresbalk).
Daar bleek `?code=` twee dingen te betekenen — de poulecode van deze app én de
sleutel waarmee Supabase je terugstuurt.)*

### Eén ding dat handmatig moet

Anoniem inloggen staat standaard **uit** in een Supabase-project. Dashboard →
Authentication → Sign In / Providers → *Anonymous sign-ins* aanzetten. Zonder
dat faalt elke `signInAnonymously()` met `anonymous_provider_disabled`, blijft
de app werken zoals hij deed (dat is het punt van de vergevingsgezindheid
hierboven), en wordt er stilletjes niets geclaimd. Dat merk je pas als de
policies dichtgaan en iedereen buiten staat — dus dit is de plek om het te
zeggen.

### Wat de nabootsing erbij kreeg

`test/nabootsing-supabase.mjs` heeft nu `auth`, met één keuze die de tests
scherp maakt: de **sessie staat in `localStorage`**, de **accounts in de
"database"**. Dat is hoe supabase-js het zelf doet, en het betekent dat de
bestaande truc `localStorage.clear()` — waarmee tests al een ander toestel
naboots(t)en — nu ook echt een ander account oplevert. Zonder die keuze zou
"een ander toestel neemt je speler niet over" niets bewijzen.

De nabootsing dwingt ook de gedeeltelijke unieke index af. Zonder dat zou de
app een claim kunnen doen die de echte database weigert, en zou geen enkele
test dat merken.

---

## Je account meenemen: één mailadres, en een botsing in de adresbalk

De vorige stap gaf iedereen een account, maar dat account bleef op één browser
staan. Dit is de stap die het meeneemt — en het is de laatste stap vóór de
policies dicht kunnen, want zonder dit sluit je elke speler buiten die ook op
zijn laptop meedoet.

Het is nadrukkelijk optioneel gebleven, zoals afgesproken. Wie geen mailadres
koppelt speelt gewoon door. Het staat onderaan onder Poule, en op het
beginscherm staat de tegenhanger ("Inloggen met je mailadres") onder de knop om
een nieuwe poule te maken. Verreweg de meeste mensen typen gewoon hun
poulecode.

### De valstrik: `?code=` betekent twee dingen

Dit is het soort fout dat je pas in productie vindt, en dan een uur kost.

Supabase stuurt je na een inloglink terug met `?code=<lange sleutel>` in de
adresbalk (de PKCE-flow). Deze app zet zijn **poulecode** in precies dezelfde
parameter: `?code=RTM026`. Zonder onderscheid zou de app na het inloggen
vrolijk melden dat "die poulecode niet bestaat", en zou je nooit binnenkomen.

Twee dingen houden dat tegen:

```js
const ZIET_ERUIT_ALS_POULECODE = (code) => /^[A-Z0-9]{1,8}$/.test(String(code ?? ''));
```

`codeUitLink()` laat alleen door wat dáárop lijkt. Iets van vijf of zeven tekens
mag nog steeds doorgaan voor een typfout in een poulecode — daar hoort een nette
melding bij — maar een sleutel van tientallen tekens is nooit van ons.

En andersom: `emailRedirectTo` krijgt géén poulecode mee. Supabase plakt zijn
eigen `?code=` achter die url, en `URLSearchParams.get('code')` geeft dan de
eerste van de twee terug — dus zou supabase-js onze poulecode proberen in te
wisselen voor een sessie. De poule komt na het inloggen ergens anders vandaan;
zie hieronder.

### Wat er in de adresbalk stond moet je meteen vastleggen

```js
const VAN_INLOGLINK = (() => { ... })();
```

Dit staat bovenaan, vóór de import van supabase-js. Dat is geen stijlkeuze:
supabase-js ruimt de adresbalk op zodra hij de sleutel gebruikt heeft, en dat
gebeurt tijdens die import. Wie het daarna probeert vast te stellen vindt niets
meer.

Waarom het uitmaakt: normaal wint wat dit toestel onthouden heeft van wat je
account zegt (zie `herkenMij()`). Maar wie zojuist bewust op een inloglink heeft
geklikt bedoelt het omgekeerde. Zonder deze vlag zou je na het inloggen alsnog
de speler zijn die op dit toestel toevallig het laatst gekozen was — bijvoorbeeld
de logeergast aan wie je je telefoon had uitgeleend.

`await bestaandeSessie()` vóór `await hervat()` is om dezelfde reden
load-bearing geworden: `getSession()` wacht tot supabase-js de sleutel heeft
omgezet, en pas daarna haalt `hervat()` diezelfde adresbalk leeg met
`vergeetLinkCode()`.

### En dan sta je op een leeg toestel voor het codescherm

Inloggen dat je vervolgens alsnog om de poulecode vraagt is geen inloggen. Op
een tweede toestel is `localStorage` leeg: geen poules, geen speler. Dus haalt
de app na een inloglink op wat je account weet:

```js
const { data } = await db.from('pool_members').select('pool_id').eq('user_id', mijnUid);
```

Die poules gaan in het lijstje van dit toestel, en is het er precies één dan
loopt de app er meteen in door. Dit is meteen de eerste plek waar `user_id`
échte functionaliteit levert in plaats van alleen een controlemogelijkheid.

### Een foutmelding van nul pixels hoog

Bij het testen van het mailformulier bleek de foutmelding niet zichtbaar. Ze
stond er wel, met de goede tekst, maar nul pixels hoog.

De oorzaak zat in de CSS en was ouder dan deze wijziging: `.err` had
`min-height:0`. De kolommen zijn flexkolommen die op een breed scherm zelf
scrollen, en een flexitem met `min-height:0` mag door de browser tot niets
worden platgedrukt zodra de inhoud niet past. Dat gold dus ook voor de
foutmeldingen bij de omschrijving en bij de vragenset — die waren al onzichtbaar,
alleen was daar nog nooit iemand tegenaan gelopen.

`flex:none` in plaats van `min-height:0`. Een lege melding blijft nul hoog, een
gevulde niet meer.

### Twee dingen die niet in de code staan maar wel gedaan moeten worden

1. **Redirect-url toestaan** in Supabase (Authentication → URL Configuration →
   Redirect URLs). Staat de url van de app er niet in, dan negeert Supabase de
   terugkeerlink.
2. **Eigen SMTP instellen.** De ingebouwde mailer van Supabase stuurt een paar
   mails per uur en is uitdrukkelijk niet voor productie. Zonder een eigen
   mailleverancier is dit een knop die bij de derde gebruiker ophoudt te
   werken — en dat merk je niet, want de app krijgt keurig "verstuurd" terug.

### Wat de nabootsing erbij kreeg

`__mail.laatsteLink()` geeft de link die verstuurd zou zijn, en die openen ís
"op de link klikken". De nabootsing doet ook `detectSessionInUrl` na, inclusief
het opruimen van de adresbalk — juist dat opruimen is wat getest moet kunnen
worden, want het is de reden dat de app die sleutel niet als poulecode ziet.

Verschil tussen de twee soorten links, net als bij Supabase: een
bevestigingslink (van `updateUser`) maakt het adres definitief, een inloglink
(van `signInWithOtp`) zet alleen de sessie op dat toestel.

### Eén open eind, en het hoort bij de policies

Wie op het "Wie ben jij?"-scherm op een naam klikt, claimt die speler voor dít
toestel. Dat is precies de bedoeling — zo hoort een speler bij een account —
maar het gaat mis als iemand op de verkeerde naam klikt, of als je je telefoon
uitleent en de logeergast zichzelf aanwijst met jouw account nog actief. Die
speler hangt dan aan een account dat er niets mee te maken heeft, en zolang de
policies openstaan merkt niemand het.

Zodra ze dichtgaan wél: die speler is dan door niemand meer te gebruiken. Er
moet dus een weg terug komen, en die hoort bij de policies-wijziging, niet
hier. De voor de hand liggende vorm is een "deze speler is niet van mij" die de
claim losmaakt, met dezelfde drempel als vandaag geldt — wie de poulecode heeft,
mag het. Meer beveiliging dan dat heeft de app op dit punt nooit gehad, en
minder mag het niet worden.

### Wat er nog moet

De policies. Nu pas kan dat: iedereen heeft een account, spelers hangen eraan,
en wie op een tweede toestel speelt kan zichzelf meenemen. Met het open eind
hierboven erbij.

*(Gebeurd, in [De policies dicht, zonder iemand buiten te
sluiten](#de-policies-dicht-zonder-iemand-buiten-te-sluiten). Het open eind is
daar een losmaakknop voor de poulebaas geworden — met één scherpe kant die
niet weg te ontwerpen bleek.)*

---

## De policies dicht, zonder iemand buiten te sluiten

Dit is waar de hele login voor gebouwd is. De anon key staat publiek in
`index.html` — dat hoort zo, dat is wat een anon key is — en tot vandaag was
dat genoeg om andermans top 10 te overschrijven of weg te gooien.

Wat er nu vastligt: **jouw inzending is van jou**. En wat er nadrukkelijk
níét vastligt: lezen.

### De regel die het ongevaarlijk maakt

```sql
create or replace function public.mag_voor_speler(p_member uuid)
...
  where member_id = p_member
    and (user_id = auth.uid() or user_id is null)
```

Die tweede regel is de belangrijkste van de hele wijziging. Zonder hem zou het
dichtzetten op de dag van livegang een halve poule buitensluiten: iedereen die
de app nog niet geopend had sinds er accounts zijn, plus elke tweede speler die
op een gedeeld toestel is ingeschreven.

En dat zou je niet eens merken. **RLS geeft geen foutmelding op een
geblokkeerde schrijfactie** — hij raakt gewoon nul rijen. De app zou zwijgend
niets opslaan, precies het beeld van "het opslaan lukt niet" dat een half jaar
geleden al eens de ronde deed.

Met die regel groeit de bescherming mee. Iedereen die de app opent claimt
zichzelf, en vanaf dat moment kan niemand anders meer bij zijn inzending. Het
getal `spelers zonder account` onderaan `schema.sql` telt af hoeveel er nog te
gaan zijn; staat het op 0, dan kan de tweede regel weg.

### Wat er open blijft, en waarom dat geen slordigheid is

Lezen. Iedereen mag alles lezen, en dat volgt uit hoe de app werkt: je zoekt
een poule op zijn code voordat je lid bent, en je kiest jezelf uit de
spelerslijst voordat je meedoet. Allebei vóór er van lidmaatschap sprake is.

De eerlijke consequentie: wie de anon key uit de broncode plukt kan poules en
namen uitlezen, en zich aanmelden bij een poule die niet van hem is. Vervelend,
niet destructief — hij staat er dan als extra speler in en komt nog steeds bij
niemands antwoord.

Dichttimmeren kán, maar vraagt om een `security definer`-functie voor "poule
zoeken op code" plus eentje voor de spelerslijst, en dus om een verbouwing van
het meedoen-scherm. Dat is een volgende stap, geen onderdeel van deze.

### Eén misklik, en iemands seizoen hangt aan het verkeerde account

Wie op het "Wie ben jij?"-scherm op een naam klikt, claimt die speler. Dat is
de bedoeling. Maar één misklik, of een telefoon die je uitleent, en het zit
vast: de database laat een geclaimde speler met opzet niet overnemen.

Vandaar precies één uitweg, en niet meer dan één: de poulebaas ziet bij zo'n
speler een klein **losmaken** onder Poule. Twee tikken (dezelfde vraag-stelt-
zichzelf-knop als "Wis alles", want een `confirm()` wordt weggeklikt), en de
volgende die zich als die speler aanmeldt claimt hem opnieuw.

`mag_beheren()` dekt ook de poules van vóór het aanmaakscherm, die geen
eigenaar hebben: daar mag elk lid het. Anders zou juist de oudste poule geen
uitweg hebben.

### Wat de poulebaas níét kan: zichzelf redden

Dit is de scherpe kant van echt eigenaarschap, en het hoort opgeschreven te
staan in plaats van ontdekt te worden.

Maak je je browser leeg zonder een mailadres gekoppeld te hebben, dan krijg je
een nieuw anoniem account. Je speler hoort nog bij het oude. Je kunt niets meer
voor jezelf opslaan, en losmaken kan alleen wie mét het eigenaarsaccount
inlogt — dus jij niet meer.

Er is geen slimme uitweg gevonden die de bescherming heel laat:

- *Iedereen mag losmaken* haalt de hele wijziging onderuit.
- *De eigen link (`&speler=<member_id>`) als bewijs* leek elegant — je hebt hem
  aantoonbaar ooit gehad — maar `pool_members` staat open voor lezen, dus die
  member_id is geen geheim. Zou alleen werken als de spelerslijst dichtgaat, en
  dat kan niet zolang het "Wie ben jij?"-scherm bestaat.
- *Controleren of het oude account nog bestaat* helpt niet: een anoniem account
  blijft gewoon staan als jij je browser leegt.

Het mailadres ís de reservesleutel. Daarom vraagt het scherm er nu explicieter
om — niet met "dan kun je op een ander toestel inloggen", maar met wat er
gebeurt als je het niet doet.

### De nabootsing doet de policies na

`test/nabootsing-supabase.mjs` heeft nu `magVoorSpeler()` en `magBeheren()`.
Niet omdat de nabootsing de policies moet bewijzen — dat doet
`test/policies.test.sql` tegen een echte PostgreSQL 16, met 27 controles die
allemaal `found` meten en niet op een exception wachten — maar omdat een
browsertest anders stiekem door een open deur loopt. De schermen die uitleggen
"deze speler hoort bij een ander toestel" zouden dan nooit te zien zijn.

Met datzelfde onderscheid als in Postgres: een verboden insert geeft `42501`,
een verboden update of delete raakt zwijgend nul rijen. `index.html` vangt
allebei op en maakt er hetzelfde leesbare antwoord van.

### Wat er nog kan

- De spelerslijst en het zoeken op poulecode achter een `security definer`
  functie, zodat een poule niet meer uit te lezen is door wie de code niet
  heeft.
- De tweede regel uit `mag_voor_speler()` schrappen zodra
  `spelers zonder account` op 0 staat.
- Een privacyverklaring en "verwijder mijn account" — dat laatste is
  technisch al voorbereid (`on delete cascade` op `pool_members.user_id`),
  maar er zit nog geen knop aan.

---

## Wat de app van je weet, en hoe je het weer weg krijgt

Sinds de mailkoppeling slaat deze app een persoonsgegeven op. Daarmee is een
privacyverklaring en een verwijderknop geen vinkje meer op een lijstje, maar
iets dat er hoort te zijn — en dat ook echt moet doen wat het belooft.

### Twee smaken, en het verschil is niet cosmetisch

In een poule is "alles weg" niet vanzelf de vriendelijke keuze. Je
voorspellingen zitten in de stand van je medespelers; gooi je ze weg, dan klopt
hun seizoen niet meer. Dat is jouw recht, maar het mag geen verrassing zijn.

Dus staan er twee knoppen, met er onder wat ze doen:

| | Wat er gebeurt |
| --- | --- |
| **Mijn account verwijderen** | Het account en het mailadres gaan weg. Je spelers blijven staan met hun naam en punten, maar horen bij niemand meer. |
| **Alles verwijderen** | Ook je spelers en al je voorspellingen, in elke poule. Onomkeerbaar. |

De eerste is de standaard in de zin dat hij bovenaan staat en de zachtste
formulering heeft. Beide vragen twee tikken, met dezelfde knop-stelt-zijn-
eigen-vraag als "Wis alles".

### Waarom het een databasefunctie is

Alleen de `service_role` mag in `auth.users` schrijven, en die sleutel hoort
nooit in de frontend — hij staat in dit project alleen als GitHub secret voor
de sync. Dus:

```sql
create or replace function public.verwijder_mijn_account(p_ook_spelers boolean default false)
returns integer language plpgsql security definer set search_path = public
```

`security definer` laat hem draaien met de rechten van wie hem aanmaakt (de
`postgres`-rol in de SQL editor), en `auth.uid()` zorgt dat je alleen jezelf
kunt verwijderen. Er is geen parameter waarin je iemand anders kunt aanwijzen —
dat is bewust, niet toevallig.

Het verschil tussen de smaken zit in de volgorde:

- **Niet ook de spelers:** eerst `user_id = null` zetten, dán het account
  verwijderen. De cascade vindt daarna niets meer.
- **Wel:** meteen verwijderen; `on delete cascade` neemt de spelers mee, en de
  foreign key op `answers.member_id` neemt de antwoorden mee.

### Het detail dat je pas later zou vinden

`pools.owner_member_id` heeft **geen** foreign key. Verwijdert de poulebaas
alles, dan wijst die kolom naar een speler die niet meer bestaat, en dan geeft
`mag_beheren()` voor iedereen `false`: de poule wordt onbeheerbaar. Niemand kan
nog aan de vragenset of de omschrijving komen, en er is geen foutmelding die
uitlegt waarom.

De functie zet `owner_member_id` daarom op `null`. Dan valt de poule terug op
het geval "poule van vóór het aanmaakscherm", waar elk lid mag beheren. Dat
gedrag stond er al; het hoefde alleen aangesloten te worden.

### De eerlijke regel over Google Fonts

De verklaring zegt: geen advertenties, geen analytics, geen trackers. Dat is
waar en te controleren — er staat niets van dien aard in `index.html`.

Maar de app haalt wel drie lettertypen op bij `fonts.googleapis.com`, en
daarbij ziet Google het IP-adres van de bezoeker. Dat weglaten zou de
verklaring onwaar maken, dus staat het erbij. Het weghalen is een betere
oplossing dan het opschrijven: de woff2-bestanden in de repo zetten en er
relatief naar verwijzen. Dat is een aparte wijziging, niet deze.

### Wat er niet mee opgelost is

`verwijder_mijn_account()` kan falen als de `postgres`-rol in een Supabase-
project niet aan `auth.users` komt. Dat is hier niet te testen — het sandbox-
netwerk komt niet bij Supabase — dus de app vangt het af met een melding die
zegt dat het aan de beheerder ligt en niet aan de speler, en `BEDIENING.md §12`
noemt de uitweg (een Edge Function met de service_role key).

`test/verwijderen.test.sql` draait wél tegen een echte PostgreSQL 16 met de
auth-nabootsing, dus de *logica* ligt vast: 12 controles over beide smaken, het
baasschap, en dat je zonder sessie niets kunt verwijderen.

### Twee dingen die de beheerder nog moet invullen

`PRIVACY_CONTACT` bovenin `index.html` is leeg. Zolang dat zo is staat er geen
contactregel in de verklaring, en dat hoort er wel te staan. Bewust leeg
gelaten: die pagina is publiek, en een mailadres publiceren is niet iets om
namens iemand te beslissen.

En de regio van de database staat in het Supabase-dashboard; voor Nederlandse
gebruikers is het het vermelden waard waar hun gegevens staan.

---

## De lettertypen uit de app zelf

De privacyverklaring uit de vorige stap had één regel die ik er liever niet in
had gehad: *"De app haalt wel lettertypen op bij Google Fonts; daarbij ziet
Google je IP-adres."*

Dat was waar, dus het stond er. Maar een verklaring die iets vervelends
opschrijft is minder waard dan een app die het niet doet.

De drie families staan nu in `lettertypen/`, letterlijk de woff2-bestanden die
Google Fonts serveert (Open Font License), met `@font-face`-regels in de
`<style>` van `index.html`.

### Wat er wel en niet in zit

Alleen **latin** en **latin-ext**, geen vietnamees: dat zou een derde toevoegen
aan iets dat hier nooit geladen wordt. En alleen de acht gewichten die de app
echt gebruikt.

Zestien bestanden, 278 KB bij elkaar — maar dat is niet wat een bezoeker
ophaalt. De `unicode-range` per regel laat de browser alleen pakken wat hij
nodig heeft: voor een Nederlandse poule is dat het latin-deel, en daarbinnen
alleen de gewichten die op dat scherm staan. Op het beginscherm bleken dat er
vijf van de zestien.

`font-display: swap` blijft, zodat de tekst leesbaar is voordat ze binnen zijn.

### De test die het moet vasthouden

Een verklaring die zegt "er gaat niets naar buiten" is alleen iets waard als
iets dat bewaakt. `privacy.test.mjs` kijkt daarom in de markup:

```js
[...document.querySelectorAll('link[href], script[src], img[src]')]
  .map((e) => e.getAttribute('href') || e.getAttribute('src'))
  .filter((u) => /^https?:\/\//.test(u ?? ''))
```

Nul verwijzingen naar een vreemde host. Sluipt er ooit weer een `<link>` naar
Google Fonts in, dan valt die test om.

### En de test rendert nu ook met de echte letters

`test/hulp.mjs` serveerde alleen `index.html` en de nabootsing uit een
tijdelijke map. De lettertypen zouden daar 404 geven, en dan zou elke
browsertest met andere letters renderen dan de echte app — precies het soort
verschil waardoor een test wél slaagt en het scherm tóch scheef staat. De
testserver valt nu terug op de repo zelf voor wat hij niet in die map heeft.

### Wat er nog van buiten komt

Eén ding: de supabase-client, van `esm.sh`. Die ziet daarbij het IP-adres van
de bezoeker, en dat staat nu in de verklaring waar eerst Google stond.

Dat wilde ik in dezelfde stap wegwerken — esm.sh kan met `?bundle` een
zelfstandig bestand serveren — maar die host is vanuit deze omgeving niet
bereikbaar (403 via de proxy). Het is dus een aparte stap, en het is de laatste
partij die overblijft.

---

## De eerste indruk: wat is dit eigenlijk?

Alles tot hier ging over spelers die al wisten waar ze aan begonnen. Iemand met
een uitnodiging heeft context; hij krijgt een code in een groepsapp en weet van
wie. Maar de opdracht was expliciet dat dit geen app voor één vriendengroep
wordt, en dan komt er vroeg of laat iemand binnen zonder die context.

Die zag: *"Doe mee met je poule — je hebt alleen de code van je poule nodig."*
En verder niets. Geen woord over wát je voorspelt, hoe het scoren werkt, of het
geld kost, of je een account nodig hebt. Dat is geen kleine omissie; dat is het
verschil tussen een app en een deur zonder bordje.

### Twee regels die tegen elkaar in werken

Ze gelden allebei, en dat is precies waarom het blok is zoals het is:

**Alleen voor een leeg toestel.** Staan er al poules in `mijnPoules()`, dan
verdwijnt de uitleg. Wie het spel kent wil doorklikken. Uitleg die blijft staan
nadat je hem gelezen hebt is geen uitleg meer maar ruis.

**Onder het codeveld, nooit erboven.** Wie wél een uitnodiging heeft moet zijn
code meteen kunnen intikken. Een uitleg die je eerst moet wegscrollen om te
kunnen doen waarvoor je kwam, kost meer dan hij oplevert. `eerste-indruk.test.mjs`
controleert de volgorde in de DOM, niet alleen dat beide dingen er staan —
anders zou een latere verplaatsing er stil doorheen glippen.

Wat er in staat is kort gehouden: wat je voorspelt, de puntenregel (5 exact, 3
ernaast, 1 twee ernaast), dat de uitslagen vanzelf binnenkomen, en dat het
gratis is zonder wachtwoord en zonder geld. Dat laatste staat er bewust: het is
een keuze (BEDIENING.md §10), en het is precies waar iemand naar zoekt voordat
hij ergens aan begint.

### Een PWA-manifest, en een PNG-schrijver van dertig regels

Een poule-app leeft op een telefoon. "Zet op beginscherm" gaf tot nu toe een
browsersnelkoppeling; met `manifest.webmanifest` geeft het een echte tegel in
een eigen venster.

Daar horen pictogrammen bij, en er is in deze omgeving geen enkele
beeldbibliotheek: geen PIL, geen ImageMagick, geen sharp. Dat hoefde ook niet.
Een PNG is een handvol zlib-gecomprimeerde scanlijnen met een crc erachter, en
`zlib` en `struct` zitten in de standaardbibliotheek. `scripts/maak-pictogrammen.py`
is dertig regels en levert 602 bytes voor 192×192.

Het motief is het **startgrid** uit het ontwerp van de app zelf: twee kolommen
die om en om verspringen, in de kleuren van de app. Alleen rechte hoeken, dus
geen anti-aliasing nodig en overal scherp — wat je wilt bij een tegel die soms
48 pixels groot is. En het is `maskable`, met alles wat telt binnen de veilige
zone, zodat Android hem in de vorm van het toestel mag snijden.

De pictogrammen in de repo zijn byte voor byte wat het script maakt; dat is
gecontroleerd, zodat ze later te wijzigen zijn zonder gokwerk.

### En de testserver serveert het mee

`test/hulp.mjs` kent nu ook `.png` en `.webmanifest`, zodat de test het
manifest echt ophaalt en de pictogrammen echt opvraagt in plaats van te
controleren dat er een regel in de HTML staat. Een manifest dat 404 geeft ziet
er in de broncode precies hetzelfde uit als eentje die werkt.

---

## De deadlines in je agenda, en waarom niet in je mailbox

Het laatste echte gat: de app weet precies wanneer de kwalificatie sluit, maar
wie hem niet toevallig opent mist het weekend. En niets invullen is in een
poule het ergste wat er kan gebeuren — dan doe je gewoon niet mee.

Er waren vier manieren, en de afweging is de moeite van het opschrijven waard
omdat de gekozen oplossing op het eerste gezicht de minst voor de hand liggende
is.

**Mail via een cron-job.** Kan: de sync draait al elk uur met de service_role
key en kan dus zien wie wat niet heeft ingevuld, en sinds de mailkoppeling
hebben sommige spelers een adres. Maar het vraagt om een mailleverancier met
een sleutel, en die is er niet — de login-mails lopen nu nog over de ingebouwde
mailer van Supabase, die een paar mails per uur doet. Bovendien komt er dan van
alles bij kijken dat niets met een poule te maken heeft: afmelden, bounces,
niet in de spammap belanden.

**Web push.** Meer bewegende delen dan mail: een service worker, VAPID-sleutels,
een pushdienst, en per speler een opgeslagen endpoint. En op iOS werkt het
alleen als de app op het beginscherm staat — wat sinds het manifest wél kan,
maar het blijft een voorwaarde. Geen terugval als het misgaat.

**Scherper waarschuwen in de app.** Kost niets, en de hero zegt al wie er nog
niets heeft ingevuld. Maar het lost het probleem niet op: het bereikt precies
niemand die de app níét opent.

**Een agenda-abonnement.** Dit is het geworden. De sync draait toch al elk uur
en kent alle deadlines; die schrijft `kalender.ics` naast `index.html`, GitHub
Pages serveert hem, en wie zich er één keer op abonneert krijgt elke deadline
in zijn eigen agenda — met de melding die hij daar al gewend is. Verschuift een
sessie, dan past de sync het bestand aan en volgt de agenda vanzelf.

Geen nieuwe secrets, geen mailleverancier, geen pushdienst, en geen enkel
gegeven van een speler dat ergens heen gestuurd wordt: het bestand is voor
iedereen hetzelfde.

De eerlijke beperking staat er ook bij, in de app en in BEDIENING.md: een
agenda-item geldt voor iedereen en kan dus niet zeggen "jij hebt nog niets
ingevuld". Het bereikt je wél, en dat is precies wat de andere opties niet
doen zonder infrastructuur.

### Twee details die pas maanden later pijn zouden doen

**De UID moet vastliggen.** Zonder een vaste `UID` per sessie zet een agenda-app
bij elke verversing een nieuw item naast het oude in plaats van het te
vervangen. Na een half seizoen staat elke deadline er dan tien keer in. De UID
hangt daarom aan `race_key` en de sessie, niet aan het moment van maken.

**De DTSTAMP mag níét "nu" zijn.** Dat is wat de standaard suggereert, maar de
sync draait elk uur: een bestand dat elke run van zichzelf verschilt zou elk
uur een commit opleveren voor een kalender die een paar keer per jaar
verschuift. `DTSTAMP` is daarom gelijk aan `DTSTART`, en de workflow legt
alleen vast als `git diff` iets vindt. Een test controleert dat twee keer
dezelfde races byte voor byte hetzelfde bestand geven.

### De bug die de test ving

`new Date(null)` is niet ongeldig — het is 1 januari 1970. Een race waarvan de
kwalificatietijd nog niet bekend is (dat gebeurt: OpenF1 heeft die pas als de
sessie is ingepland) zou daarmee een item in ieders agenda hebben gezet in het
jaar dat Formule 1 nog zwart-wit was. `stempel()` controleert nu eerst op leeg,
en de test legt vast dat `null`, `undefined` en `''` alle drie niets opleveren.

### Wat er nog niet af is

`kalender.ics` in de repo is leeg tot de sync voor het eerst draait. Dat is een
geldige agenda — hij vult zichzelf binnen het uur — maar wie zich in dat
gaatje abonneert ziet even niets.

En de `VALARM` van twee uur van tevoren is een suggestie: veel agenda-apps
negeren die bij een abonnement en gebruiken de melding die de gebruiker zelf
per agenda instelt. Hij staat er wel, maar er leunt niets op.

---

## Zo dichtbij: waar bleven de punten?

Met het fundament af was de vraag wat er nog waarde toevoegt. Het antwoord
stond in `ROUTEKAART.md`, een lijst die al een tijdje meeliep: drie punten uit
groep 2 zijn puur rekenwerk over gegevens die er al zijn, geen schemawijziging,
geen infrastructuur. Dit is de eerste ervan.

De uitslaglijst zei per coureur al "werd P4". Maar niemand telt zelf op waar de
punten bleven, en dat is precies de vraag die na afloop in de groepsapp gesteld
wordt. De app had het antwoord al staan zonder het te tonen.

### Wat er wel en niet in mag

Alleen coureurs die je nog iets opleverden: één of twee plekken ernaast. Wie je
drie of meer plekken misgokte scoorde nul, en die onder de kop "zo dichtbij"
zetten zou spot zijn. Een uitvaller telt ook niet mee — daar viel niets aan te
doen.

De volgorde is het dichtstbij eerst, en bij gelijke afstand de hoogste plek in
jouw eigen lijst: daar zit de meeste spijt.

### Een getal dat twee dingen betekende

De eerste versie telde op "wat een perfecte top 10 méér waard was geweest".
Dat klinkt logisch, maar het is een ander getal dan waar het blok over gaat, en
de test viel er meteen over: bij een uitvaller wist ik zelf niet meer of hij nu
wel of niet meetelde.

Twee redenen om het te veranderen. Het staat feitelijk al in het scoreblok
erboven (je punten, en hoeveel je exact had). En het is vooral deprimerend: "een
perfecte kaart was 34 punten meer geweest" is geen gesprek, dat is een
rapportcijfer.

Nu telt het alleen de bijna-treffers op — "bij elkaar scheelden die net-niets 8
punten" — en dat hoort bij de lijst die erboven staat.

### De helft die je anders vergeet

`bijna-goed.test.mjs` doet allebei: de rekenkern (geknipt uit `index.html`, net
als bij `scoreLijst`) én de echte app in Chromium. Een rekenkern die klopt
terwijl niemand het blok ooit te zien krijgt is nog steeds stuk. De
browserhelft controleert ook het omgekeerde: bij een foutloze voorspelling
staat er niets.

### En een oude regel in de routekaart rechtgezet

"Handmatig een uitslag invullen in de app — gebouwd" stond er nog als
afgevinkt, terwijl dat bij het klaarmaken voor publiek gebruik juist weer is
weggehaald. Met meer dan één poule in de app is een verkeerd ingevulde uitslag
namelijk niet je eigen probleem meer, maar dat van iedereen die dat weekend
meedeed.

### Wat er nog in die lijst staat

Twee dingen uit dezelfde groep, allebei rekenwerk over bestaande rijen:

- **Je persoonlijke blinde vlek** — "je zet Verstappen gemiddeld twee plekken te
  laag", of "je bent het scherpst op het middenveld". Dit bestaat alleen omdat
  alle historische voorspellingen bewaard blijven.
- **Moeilijkste race van het seizoen** — het poulegemiddelde per race, zodat je
  ziet welk weekend iedereen verraste.

---

## Terugblik: je blinde vlek, en het weekend waarin iedereen tegenviel

De laatste twee punten uit groep 2 van `ROUTEKAART.md`, en daarmee is die groep
leeg. Allebei rekenwerk over rijen die er al staan — ze bestaan alleen omdát
elke voorspelling bewaard blijft.

Op de standpagina staat nu een blok **terugblik** met tot drie zinnen:

> Je zet **HAM** gemiddeld 4,0 plekken te hoog, over 6 voorspellingen.
> Je bent het scherpst op **P1 tot P3**: gemiddeld 4,2 van de 5 punten per plek.
> **Monza** was het zwaarste weekend voor de poule: gemiddeld 31 punten, tegen 58 in Melbourne.

### Het echte werk zat in wanneer de app zijn mond houdt

Dit is precies het soort getal waarmee een app makkelijk met gezag onzin
verkoopt. "Je zet Verstappen structureel te laag" klinkt als inzicht, maar na
twee weekenden is het toeval met een lettertype eromheen.

Drie drempels, en die zijn het punt van de hele wijziging:

- **Onder zes ingeleverde lijsten zegt hij niets.** De kwalificatie en de race
  tellen als aparte lijsten, dus dat is drie raceweekenden.
- **Een coureur telt pas mee vanaf vier voorspellingen mét uitslag.** Anders is
  één uitschieter genoeg voor een "patroon".
- **Onder een hele plek afwijking is er geen blinde vlek.** Dat is geen fout,
  dat is goed spelen.

En bij de poulegemiddelden: een race telt pas mee vanaf twee inzendingen. Het
gemiddelde van één speler is geen poulegemiddelde.

De test controleert die stiltes even hard als de uitspraken: met één gescoorde
race mag er niets over jouw patronen staan, met drie wél — en dan met de juiste
coureur en het juiste aantal erbij.

### Twee kleine keuzes met een reden

**Kwalificatie en race tellen apart.** Het zijn twee voorspellingen, en je kunt
in de ene scherper zijn dan in de andere. Ze optellen tot één "weekendlijst"
zou dat verschil wegpoetsen.

**Een uitvaller telt nergens mee.** Staat een coureur niet in de uitslag, dan
valt er geen afwijking uit af te leiden — je weet niet waar hij geëindigd zou
zijn. Hetzelfde principe als bij "zo dichtbij".

### En een test die een fout van mij ving

Ik had in de opzet geschreven dat de speler coureur 44 "drie plekken te hoog"
zette. Het waren er vier: P1 bij mij, P5 in het echt. De code had gelijk, de
test had gelijk, mijn commentaar niet — en dat is precies waarom de verwachte
waarde in de test een exact getal is en geen "ongeveer".

### Wat er nog in de routekaart staat

Groep 2 is leeg. Wat overblijft is groep 3 (extra vraagsoorten: die vragen wél
schemawerk en een keuze over de puntenverdeling) en groep 4
(seizoensmechaniek). Plus de dingen die op een beslissing van de eigenaar
wachten: het contactadres in de privacyverklaring, de regio van de database, en
de instellingen in het Supabase-dashboard.

---

## Inloggen met Google, en waarom niet met Apple

De vraag was of Google en Apple niet makkelijker zijn dan een maillink. Voor de
speler: ja. Maar het antwoord daarop is niet "vervang de login", want er ís
geen login om te vervangen — de voordeur is een poulecode en dat blijft zo.

Google komt op precies de plek waar de mailkoppeling staat: bij **je account
meenemen**, onder Poule. Onder water is het hetzelfde verhaal.
`linkIdentity({ provider: 'google' })` hangt Google aan het anonieme account
dat je al had, net zoals `updateUser({ email })` dat met een mailadres doet,
dus je spelers en punten gaan mee. Op een leeg toestel is het
`signInWithOAuth`, want daar is nog geen account om aan te hangen.

Wat het oplevert is drie handelingen minder — "open je mail, zoek het bericht,
klik de link" wordt één tik — en het maakt een eigen mailserver optioneel. Dat
laatste was een van de vervelendste openstaande punten: SMTP opzetten voor een
poule-app is een scheve verhouding.

### De mailweg blijft staan

Google groot, mail klein eronder. Niet iedereen heeft een Google-account of wil
er een gebruiken, en de belofte van deze app is dat er geen drempel is. Met
Google als hoofdweg en mail als uitzondering redt de ingebouwde mailer van
Supabase het waarschijnlijk ook zonder eigen leverancier.

### Apple: niet gebouwd, en dat is een keuze

Sign in with Apple vereist een Apple Developer-account van ongeveer €99 per
jaar. De regel dat je het móét aanbieden zodra je een andere social login
aanbiedt geldt voor App Store-apps, en dit is een webapp — dus die bijt hier
niet. iPhone-gebruikers kunnen Google of hun mailadres gebruiken. Komt er ooit
een echte App Store-app, dan verandert die afweging.

### Wat het kost aan eerlijkheid

De privacyverklaring heeft er een alinea bij: log je met Google in, dan weet
Google dat je deze app gebruikt en krijgt de app je naam en mailadres.

Dat is iets anders dan het lettertypeverhaal van eerder vandaag, en het is de
moeite waard om dat verschil te benoemen. Daar lekte het IP-adres van élke
bezoeker naar Google zonder dat iemand iets koos; dat is weggehaald. Hier
kiest iemand er zelf voor, en wie het niet wil houdt de mailweg.

### Wat er in de nabootsing bij moest

`linkIdentity` en `signInWithOAuth`, plus `identities` op het accountobject —
daar zet Supabase elke gekoppelde manier van inloggen in, `anonymous`
inbegrepen. De terugkomst van Google gebruikt dezelfde `?code=` als een
maillink, dus die machinerie stond er al sinds de mailkoppeling.

`__mail.googleAls(adres)` stelt in met welk Google-account de nabootsing
inlogt. Daarmee kan een test twee verschillende mensen naspelen, en dat is de
controle die er echt toe doet: iemand anders zijn Google-account mag niet in
jouw speler belanden.

### Eén verschil met de mailweg dat opzettelijk is

Bij een maillink staat `shouldCreateUser: false`: een onbekend adres maakt geen
account aan, want één typfout zou je een leeg account opleveren waarin al je
voorspellingen verdwenen lijken. Bij Google staat dat niet aan, en dat hoort
ook niet: Google zelf is het bewijs dat jij het bent, en er valt geen typfout
te maken. Een onbekend Google-account krijgt dus gewoon een eigen account —
precies wat je wilt als een nieuwe speler zo binnenkomt.

### Wat de beheerder moet doen

Authentication → Sign In / Providers → Google aanzetten, met een client-ID en
-secret uit een Google Cloud-project. En **Manual linking** aan onder
Authentication → Settings, anders werkt alleen het inloggen op een leeg toestel
en niet het koppelen aan een bestaand anoniem account. Gaat er iets van dat
tweetal mis, dan zegt de app dat het niet aan de speler ligt.

---

## De sync draaide niet elk uur, en Madrid kwam uit de verkeerde sessie

Twee dingen die allebei dezelfde vorm hadden: er stond ergens een aanname, en
niemand had hem ooit nageteld.

### De deelnemerslijst kwam uit een sessie die nog niet gereden was

"Hadjar is dit weekend weer uitgevallen en wordt vervangen door Lawson. En
Tsunoda komt erbij. Maar die kan ik niet kiezen."

Ik heb daar eerst het verkeerde antwoord op gegeven — "OpenF1 weet het niet" —
en dat was fout omdat mijn controle naar precies dezelfde twee sessies keek als
de sync zelf. Op een runner uitgevraagd gaf OpenF1 dit voor Madrid:

    Practice 1  11362  vrijdag  11:30   #22 TSU Racing Bulls  #30 LAW Red Bull
    Practice 2  11363  vrijdag  15:00   #22 TSU Racing Bulls  #30 LAW Red Bull
    Practice 3  11364  zaterdag 10:30   #22 TSU Racing Bulls  #30 LAW Red Bull
    Qualifying  11365  zaterdag 14:00   #22 TSU Racing Bulls  #30 LAW Red Bull
    Race        11369  zondag   13:00   #6  HAD Red Bull      #30 LAW Racing Bulls

De vrije trainingen wisten het vanaf vrijdagmiddag.

Een sessie die nog niet gereden is vult OpenF1 met de inschrijflijst van het
seizoen, en die kan weken oud zijn. `deelnemersUit()` keek alleen naar
`quali_key` en `race_key`. Zolang die twee niet gereden waren gaven ze allebei
diezelfde oude lijst terug — keurig gelijk aan wat wij opgeslagen hadden, dus
het zag eruit alsof er niets mis was.

`weekendBron()` in `scripts/uitslagen.mjs` pakt nu de laatste sessie die **al
begonnen** is. Nog niet begonnen telt niet mee: dat is juist de sessie met de
oude opgave, dus die meenemen zou Hadjar terugzetten. Eén uitzondering — de
eerste sessie van het weekend wordt overgeslagen, want daar moeten teams een
rookie in de auto zetten en die rijdt de race niet.

`sync.mjs` haalt de sessies van het hele seizoen in één verzoek op en zoekt per
race het weekend erbij via `race_key` of `quali_key`; daar is geen kolom voor
nodig. Lukt dat verzoek niet, dan valt alles terug op het oude gedrag.

### En de racesessie mag het niet terugdraaien

Zodra de race gereden is haalt `sync.mjs` de lijst uit de rácesessie, want die
zegt wie er echt gereden heeft. Maar dat is precies de sessie die het hele
weekend nog op de oude opgave stond. `lijstDekt()` toetst daarom wat we al
weten: wie finisht, stond aan de start. Staat er in de uitslag een nummer dat
niet in de aangeboden lijst voorkomt, dan is die lijst niet af en nemen we hem
niet over.

Dezelfde redenering als de Monza-reparatie, maar andersom gebruikt: daar
bewijst hij dat ónze lijst kapot is, hier dat die van OpenF1 dat is.

### Wat dit niet oplost

Een wissel die bekend wordt voordat er ook maar iets gereden is. Dan is er geen
gereden sessie om aan te vragen en blijft het de opgave die OpenF1 heeft.

### De sync draaide niet elk uur

In `sync.yml` stond `cron: '0 * * * *'` met erboven de aanname dat hij dan ook
elk uur draait. Nageteld over zes dagen:

    ingesteld        24 keer per dag
    werkelijk        5 a 7 keer per dag
    kortste gat      1u55
    langste gat      4u59
    gaten < 1 uur    geen enkele

Er is dus niets veranderd toen dit van elke 3 uur naar elk uur ging. GitHub
laat geplande runs vallen bij drukte, en drukte is precies een raceweekend.

De cron staat nu op vier keer per uur. Meer pogingen is de enige knop die we
hebben zonder er een server bij te zetten; een garantie is het niet.
`scripts/controle-sync.mjs` telt het voortaan na en draait mee in de
controle-workflow, zodat de volgende die hier komt niet weer op de cron-regel
hoeft af te gaan.

### Wat de controlescripts erbij kregen

`controle-coureurs.mjs` vergelijkt nu met álle gereden sessies van het weekend
en zegt erbij welke de sync zou pakken — precies wat ontbrak toen ik de
verkeerde conclusie trok. `verkennen.mjs` dumpt de volledige lijst per sessie
plus wat er van sessie op sessie verandert. En `controle-stand.yml` heeft een
`race`-invoer, zodat je één race kunt nakijken zonder op alle vierentwintig te
wachten.

---

## ~~Zonder je slechtste weekend~~ — weggehaald

> Op 24 september 2026 weer uit de app gehaald; zie "Zonder je slechtste
> weekend, weggehaald" onderaan. Wat hieronder staat is hoe het was.

Uit groep 4 van de routekaart: "Bij 24 races tellen de beste 22. Vangt één
vakantie en één ramprace op."

Het punt erachter staat bovenaan diezelfde lijst. Wat een vriendenpoule kapot
maakt is niet een tekort aan vraagsoorten, maar dat iemand na acht races
onbereikbaar achterstaat en afhaakt. Eén gemiste race kost vijftig tot honderd
punten en die haal je in een seizoen niet meer in.

### Ernaast, niet in plaats van

`zonderSlechtste()` rekent het uit, `streepBlok()` zet het op de standpagina
onder de weekendoverwinningen. De officiële stand blijft alles meetellen.

Dat is een keuze. Het seizoen loopt — race 16 van de 24 — en er zit een echte
poule in met echte punten. Iedereen op één dag zijn totaal zien zakken omdat de
app het voortaan anders telt is geen verbetering, ook niet als de uitkomst
eerlijker is. Het blok beantwoordt de vraag waar het om gaat ("hoe ver sta ik
echt achter?") zonder iemand iets af te pakken. Wil je het later wél de
officiële telling maken, dan is dat één regel in `standRijen()`.

### De regel groeit mee met het seizoen

Per twaalf gereden races valt er één weekend af, met een maximum van twee. Bij
vierentwintig races zijn dat er dus twee, precies zoals bedoeld.

Dat meegroeien is niet cosmetisch. Zou je meteen vanaf race één twee weekenden
wegstrepen, dan telt er na drie races nog één mee en is de stand onzin.

### De fout die de test ving

Mijn eerste versie filterde weggestreepte weekenden van nul punten uit de zin
eronder, met als redenering "wie nog niks heeft ingeleverd streept nullen weg".
Dat klopt voor iemand die nooit meedeed, maar het haalde de zin ook weg bij
precies de persoon voor wie dit blok bestaat: degene die één weekend miste. De
browsertest liep er meteen op vast. Het filter kijkt nu of je het hele seizoen
iets gescoord hebt, niet of dat ene weekend boven nul zat.

### Wat het doet, aan een voorbeeld

Danny mist Monaco (0 punten), Davy deed alles mee. In de stand staan ze allebei
op 420. In het blok: Danny blijft 420 — zijn nul valt weg — en Davy zakt naar
392, want hij levert zijn slechtste weekend van 28 in. Het vangnet geldt voor
iedereen gelijk, anders is het een beloning voor wegblijven.

---

## Een uitslag die achteraf verandert

"Belangrijk dat hij een dag na de race ook nog gesynchroniseerd wordt, omdat er
wel eens achteraf wat veranderd."

Dat deed de sync niet. De voorwaarde was letterlijk:

    if (!race.race_result && race.race_key && rijp(race.deadline_race))

Eén keer opgehaald, daarna nooit meer gekeken. Hetzelfde gold voor de
kwalificatie en voor de vier losse uitslagen (`if (leeg(race.fastest_lap))`).
Een tijdstraf die na afloop wordt uitgedeeld verandert de klassering, een
diskwalificatie haalt iemand er helemaal uit, en een geschrapte
kwalificatietijd schuift de grid op. Niets daarvan kwam ooit in de app terecht,
terwijl het de punten van iedereen in de poule verandert.

### Twee vensters, en waarom ze uren breed zijn

`opnieuwNakijken()` in `scripts/uitslagen.mjs`:

    2 tot 8 uur na de start    de race is net uit, de wedstrijdleiding doet
                               zijn onderzoeken — hier valt het meeste
    20 tot 32 uur na de start  "een dag later", waar een enkele beslissing en
                               de meeste correcties in de gegevens landen

Met opzet uren en geen minuten. GitHub levert een geplande run niet
betrouwbaar af (zie hierboven), dus een venster van een kwartier zouden we
regelmatig helemaal missen.

### Wat een herkeuring kost, en wat niet

Alleen de klassering wordt opnieuw opgehaald — dat is `session_result`, een
klein antwoord. De snelste ronde en de pitstops komen uit `laps` en `pit`, en
dat zijn de zwaarste antwoorden die OpenF1 geeft (elke ronde van elke coureur).
Die worden alleen opnieuw opgehaald als de klassering ook echt geschoven is.

En er wordt alleen weggeschreven wat werkelijk anders is (`zelfdeWaarde()`).
Zonder dat zou elke herkeuring dezelfde uitslag terugschrijven en "bijgewerkt"
melden — en dan is die melding niets meer waard op het moment dat er wél iets
verandert. Verandert er wel iets, dan zegt de log wat er stond en wat er nu
staat.

### Drie dingen die deze wijziging zelf gevaarlijk maakten

1. **`uitslag()` gaf `[]` terug bij een half antwoord**, en `leeg()` vindt `[]`
   niet leeg. Zolang we alleen lege velden vulden was dat onzichtbaar; bij een
   herkeuring zou één storing bij OpenF1 een complete klassering overschrijven
   met niets. Geeft nu `null`.
2. **Een korte lijst is geen uitslag.** `veiligeVervanging()` accepteert een
   nieuwe klassering alleen als hij hooguit twee plaatsen korter is dan wat er
   stond — een diskwalificatie haalt er één of twee uit, veel korter is een
   storing.
3. **Een 404 tijdens een herkeuring is geen afgelasting.** Dat gold als bewijs
   dat een race niet doorgegaan was; bij een allang gereden race zou dat de hele
   ronde voor iedereen wegzetten. Nu telt dat alleen als er nooit een uitslag
   was.

### Waarom de cron niet op raceweekenden staat

Dat was de vraag, en het antwoord is dat cron de kalender niet kent. Het weekend
zit daarom in `sync.mjs`, waar de kalender wél bekend is: `opnieuwNakijken()`
bepaalt wanneer er iets na te kijken valt, en buiten het verversvenster haalt de
sync niet eens de sessielijst van het seizoen op.

Op de dagen filteren gaat bovendien mis. Uit `kalender.ics` van dit seizoen:

    kwalificatie   23x zaterdag, 1x vrijdag  (Baku)
    race           23x zondag,   1x zaterdag (Baku)
    tijden         04:00 tot 21:00 UTC

Baku schuift een hele dag op, en het tweede hercontrolevenster van een race om
21:00 UTC valt op dinsdagochtend. Een cron van vrijdag tot en met zondag mist
die allebei.

### Wat hier niet aan te doen is

"Een kwartier na de kwalificatie" is geen belofte die we kunnen doen. De sync
begint te vragen vanaf 45 minuten na de start van een sessie, en OpenF1 geeft
historische gegevens pas vrij 30 minuten na afloop — bij een kwalificatie van
een uur is dat dus op zijn vroegst anderhalf uur na de start. Daarna hangt het
af van of GitHub de geplande run aflevert, en dat is de onbetrouwbare schakel.
`controle-sync.mjs` laat zien hoe goed dat gaat.

---

## Waarom vaker vragen niet hielp

De dag nadat de cron van elk uur naar elk kwartier ging (#56), liet
`controle-sync.mjs` zien dat er niets veranderd was: van 19:44 tot 06:31 uur
kwamen er precies vier runs door, met een gat tot 5u15. Dat is niet beter dan
de oude instelling.

De oorzaak staat in GitHub's eigen community-discussies
([community#201738](https://github.com/orgs/community/discussions/201738),
[community#185355](https://github.com/orgs/community/discussions/185355)):
nieuwe accounts en repo's zonder opgebouwde "trust score" komen in een
laagprioritaire wachtrij die een paar keer per dag geleegd wordt — ongeacht
welke cron erin staat. Deze repo bestaat sinds 24 augustus 2026, precies het
profiel waar dat op slaat. Een fijnere cron doorbreekt dat plafond niet.

Dit is dus geen bug om op te lossen, en er is verder omhoogschroeven van de
cron ook niet zinvol. Het verklaart wel waarom de hercontrolevensters in
`opnieuwNakijken()` bewust 6 tot 12 uur breed zijn gemaakt: die vensters zijn
niet extra voorzichtig naast dit probleem gebouwd, ze zijn de manier waarop de
sync dit overleeft. Zolang GitHub een paar keer per dag wél een run oppakt —
en dat gebeurt, gemiddeld 5 à 7 keer — valt die met een marge van dat formaat
bijna altijd binnen een venster.

Twee dingen die hier wel bij zouden helpen, mocht het ooit nodig zijn: de
trust score van een repo/account bouwt op met de tijd en met activiteit, dus
dit kan vanzelf verbeteren; en een externe pinger (een gratis dienst als
cron-job.org die op tijd de GitHub API aanroept om de workflow te starten)
omzeilt GitHub's eigen scheduler helemaal. Dat laatste is nu niet gedaan,
omdat het een extra afhankelijkheid toevoegt voor een probleem dat de brede
vensters al opvangen.

---

## Eén keer gevraagd: wil je koppelen?

"Ik denk wel dat als mensen de app openen voor de 1e keer, dat moeten ze de
keuze krijgen of ze willen inloggen of niet." Terecht — degene die dit
voorstelde had er zelf net last van: een Google-koppeling die op de
verkeerde plek verstopt zat, ontdekt op het moment dat hij al nodig was.

Tot nu toe stond die keuze alleen onder het Poule-tabblad (`mailBlok()`),
precies het scherm dat iemand die net drie tikken verder is (poulecode, naam,
klaar) nog nooit gezien heeft.

### Wanneer hij verschijnt

`koppelVraagScherm()` verschijnt direct na een verse, eigen claim — vóór het
eerste scherm van de poule — via drie plekken in `kiesSpeler()`: een nieuwe
naam typen (`#maak`), een bestaande naam opnieuw typen (dezelfde persoon op
een ander toestel), en een onclaimde naam uit de lijst aantikken. Daarna
nooit meer, ook niet in een tweede poule op hetzelfde toestel:
`magKoppelVraagTonen()` onthoudt dat met een eigen `localStorage`-sleutel
(`poule:koppelgevraagd`), dezelfde aanpak als de rest van dit bestand.

Hij hergebruikt `mailBlok()` (Google-knop, mailknop, alle bestaande logica)
in plaats van die logica te dupliceren, met een even grote "Nu niet, ik speel
liever anoniem"-knop ernaast — bewust als `knop spook`, dezelfde neutrale
stijl als de andere twee keuzes, en niet `knop primair`. Die laatste zou de
sterkste kleur op het scherm geven aan "niet koppelen", en dat is precies het
omgekeerde van een eerlijke keuze aanbieden.

### Het scherpe geval dat bijna misging

Eén account mag maar één speler per poule zijn. Wie zijn telefoon doorgeeft
aan een tweede speler (bijvoorbeeld om zelf toe te voegen aan de poule) ziet
die speler wél aangemaakt worden, maar `claimSpeler()` raakt dan niets — de
speler hangt aan niemand. Zonder een extra controle zou de koppel-vraag hier
"Welkom Joey" zeggen en vervolgens Google aan Danny's account hangen, want
`mijnUid` is en blijft Danny's account. `isNuVanMij(memberId)` checkt na de
claimpoging of de speler ook echt van dít account is, en houdt de vraag anders
tegen.

### Wat dit kostte aan de testkant

Vrijwel elke browsertest simuleert "meedoen" door op een onclaimde, gezaaide
speler te klikken — precies het moment waarop dit nieuwe scherm nu verschijnt.
`test/hulp.mjs` kreeg er daarom een gedeelde `naDeClaim()` bij, die na zo'n
klik op zowel de vraag als het gewone vervolg wacht en de vraag wegklikt als
hij er is. Vier testbestanden met een eigen, lokale variant van diezelfde
klik-en-wacht-stap (`account.test.mjs`, `eerste-indruk.test.mjs`,
`mailkoppeling.test.mjs`, `uitnodiging.test.mjs`) kregen dezelfde behandeling.
`privacy.test.mjs` had het scherpst: account verwijderen wist ook
`poule:koppelgevraagd` (met opzet — na een nieuw account is de vraag weer
relevant), dus de vraag kan daar een tweede keer verschijnen.

### Controles

10 in `test/koppel-vraag.test.mjs`: dat de vraag verschijnt met de eigen naam
erin, dat hij nooit een tweede keer komt (ook niet na al gekoppeld te
hebben), en het scherpe gedeelde-toestel-geval met de bijbehorende
`user_id: null`-controle.

---

## Een poulebaas voor poules die er nog nooit een hadden

"Volgens mij kan iedereen de poule aanpassen. Er moet een beheerdersfunctie
komen." Klopte, en wel heel letterlijk voor de echte "Vrijdagmiddagpoule":
die is aangemaakt vóór `owner_member_id` bestond, dus staat hij open voor
iedereen. Dat mechanisme was al half gebouwd — `magBeheren()` en
`beheerBlok()` kennen het ownerless-geval al en tonen er zelfs een zin over
("Deze poule heeft geen poulebaas... Iedereen kan hem dus aanpassen"), en
`pouleAanmaken()` zet `owner_member_id` bij het aanmaken van een nieuwe
poule. Wat ontbrak was de uitweg voor een bestaande, ownerless poule: een
knop die het alsnog regelt.

### De knop

`beheerBlok()` krijgt naast die uitlegtekst een knop "Ik word poulebaas",
alleen zichtbaar zolang `S.poule.owner_member_id` leeg is — dus voor iedereen
die de sectie sowieso al mag zien via `magBeheren()`. De handler in
`knoopBeheer()` volgt hetzelfde stramien als `knoopLosmaken()`: knop op slot,
wegschrijven, database opnieuw laden, netjes melden wat er gebeurd is.

Het schrijven zelf is `db.from('pools').update({ owner_member_id: S.ik.id
}).eq('id', S.poule.id).is('owner_member_id', null)`. Die laatste `.is()` is
geen decoratie: zonder die voorwaarde zouden twee mensen die toevallig
tegelijk op de knop drukken elkaar straffeloos kunnen overschrijven. Met de
voorwaarde raakt de tweede update nul rijen, en die krijgt gewoon te horen
dat iemand anders net iets sneller was.

De database dwingt eigenaarschap zelf nog niet af — de policies staan nog
open, zie `schema.sql` en BEDIENING.md §7 — dus deze knop is voorlopig, net
als de rest van `owner_member_id`, een UI-afspraak en geen slot. Maar het is
wel de afspraak die ontbrak: zonder deze knop kon een ownerless poule dat
nooit meer worden, ook niet met de beste bedoelingen.

### Controles

7 in `test/beheerder.test.mjs`: dat de knop en de uitleg verschijnen bij een
ownerless poule, dat klikken de database ook echt bijwerkt en een
bevestiging toont, en dat knop én uitleg daarna verdwenen zijn.

---

## "Andere poule" verhuisd naar de zijbalk

"Het verwisselen naar een andere poule zit ver weg en is niet duidelijk."
Terecht: de knop stond onderaan het Races- én het Poule-tabblad, achter een
hero, een kalender of — op Poule — vijf andere blokken. Op de Standpagina
stond hij helemaal niet, en in een racescherm ook niet.

De oplossing was geen nieuwe functie, alleen een nieuwe plek. `#anderePoule`
zelf — inclusief de handler die hem al had in `toonApp()` — bleef ongewijzigd;
hij verhuisde van `racesPagina()` en `poulePagina()` naar de `.merk`-balk
bovenin de vaste zijbalk. Die zijbalk is onderdeel van de `toonApp()`-schil
en staat er dus op elk tabblad en in elk racescherm, sticky bovenaan op
mobiel en als permanente kolom op breder scherm — precies de dekking die
ontbrak. De knop kreeg een eigen klasse (`.wisselknop`, dezelfde compacte
stijl als `.losmaak` bij een speler) in plaats van de generieke `knop klein`,
zodat hij in de smalle `.merk`-rij past zonder de poulenaam te verdringen.

Omdat de id en de klik-logica identiek bleven, hoefden bestaande tests die al
op `#anderePoule` klikten (`eerste-indruk`, `account`, `mailkoppeling`,
`poules-en-omschrijving`) niet aangepast te worden.

### Controles

7 nieuwe in `test/poule-wisselen.test.mjs`: dat de knop zichtbaar is op
races, stand, poule én middenin een racescherm — vier plekken waarvan er
eerder maar twee waren — en dat een klik nog steeds hetzelfde doet: terug
naar het codescherm, met de poule intact in het lijstje van bekende poules.

---

## Een Profiel-tab, en voor het eerst echt uitloggen

Derde en laatste van de drie gevraagde verbeteringen: "als ik ingelogd ben,
staat er nog steeds een optie inloggen via.... ik denk dat we een profiel
functie moeten bouwen zodat je daar alles kan veranderen en eventueel
uitloggen." Twee aparte gebreken bleken hierachter te zitten.

### Gebrek 1: het beginscherm wist niet dat je al was ingelogd

`inlogBlok()` (op het beginscherm, `toonStart()`) bood altijd "Inloggen met
Google" / "Inloggen met je mailadres" aan, ongeacht of dit toestel al een
gekoppeld account had. Terecht verwarrend: als je net via "Andere poule"
terugkwam op dat scherm terwijl je account allang aan een mailadres hing, zag
je een aanbod om in te loggen op precies het account waar je al in zat.

De functie kende zijn eigen antwoord al niet, maar `mailBlok()` (de
tegenhanger onder wat nu Profiel heet) had het patroon allang: eerst checken
of `kanTerugkomen()` waar is, en zo ja, een statuszin tonen in plaats van de
knoppen. `inlogBlok()` kreeg dezelfde voorwaarde: is er al een weg terug, dan
staat er nu "Je bent al ingelogd, als &lt;adres&gt;" in plaats van de twee
inlogknoppen.

### Gebrek 2: alles over je account stond verspreid onder Poule

`mailBlok()` (account koppelen), `eigenLinkBlok()` (jezelf meenemen) en
`privacyBlok()` (wat de app weet, en de twee manieren om weg te gaan) stonden
alle drie onder het Poule-tabblad, tussen de spelerslijst en het
beheergedeelte — poule-instellingen en accountinstellingen door elkaar.

Nieuwe vierde tab **Profiel** (`profielPagina()`, toegevoegd aan `NAVNAMEN`)
bundelt nu alles wat over jou gaat in plaats van over de poule: wie je hier
speelt, daarna die drie bestaande blokken ongewijzigd hergebruikt, plus de
nieuwe uitlogknop. `agendaBlok()` en `omschrijvingBlok()`/`beheerBlok()`
bleven bewust onder Poule — die gaan over déze poule, niet over jouw account.

### De nieuwe knop: uitloggen, maar alleen als het veilig is

Een eerdere, bewuste ontwerpkeuze (nu achterhaald, zie de bijgewerkte
testcommentaren) was dat uitloggen niet bestond: zonder gekoppeld account is
er na `auth.signOut()` geen weg terug naar je speler, want die blijft in de
database gewoon aan je (nu ontoegankelijke) account hangen — anders dan bij
"Mijn account verwijderen", dat `user_id` expliciet leegmaakt. Uitloggen zou
zonder die voorwaarde een valkuil zijn, geen knop.

`uitlogBlok()` toont de knop daarom alleen als `kanTerugkomen()` waar is.
Is dat niet zo, dan staat er een uitleg waarom niet, met de aansporing om
eerst een account te koppelen. Is het wel zo, dan doet `knoopUitloggen()`
(zelfde twee-tik-bevestiging als "losmaken" en "wis alles" elders in de app)
precies drie dingen: `db.auth.signOut()`, `vergeetMijOpDitToestel()` (dezelfde
opruiming als na accountverwijdering — alle `poule:*:mijn_id`-sleutels weg,
de lijst met bekende poules blijft staan), en een herlaadbeurt. Niets in de
database verandert; alleen de sessie in déze browser wordt ongeldig.

De weg terug is daarna expliciet de inloglink, niet de eigen naam opnieuw
aanklikken in de spelerslijst — dat geeft nu netjes "hoort bij een ander
toestel", precies zoals elk ander toestel dat al bij iemand hoort.

### Wat dit kostte aan de testkant

Vijf bestaande testbestanden klikten al op `#mailopen`, `#eigenlink` of
`#privacyopen` na `[data-weergave="poule"]`: `oauth-fout.test.mjs`,
`google.test.mjs`, `mailkoppeling.test.mjs`, `uitnodiging.test.mjs` en
`privacy.test.mjs`. Die navigeren nu eerst naar `[data-weergave="profiel"]`
voor die controles; waar een test zowel een poule-check (`.speler.zelf`) als
een accountcheck nodig had, is dat nu twee aparte tabwissels. Een verouderde
code-comment in `mailkoppeling.test.mjs` ("Uitloggen bestaat niet in de app")
is bijgewerkt.

### Controles

13 nieuwe in `test/profiel-en-uitloggen.test.mjs`: de Profiel-tab toont wie
je bent; zonder gekoppeld account geen uitlogknop maar wel de uitleg waarom
niet; na koppelen verschijnt de knop; het beginscherm biedt daarna geen
dubbele inlog meer aan; terugkomen in de poule via een bekende-poule-knop
herkent je automatisch; uitloggen vraagt eerst een bevestiging; na uitloggen
is de lokale sessie weg maar het account en de speler bestaan nog gewoon;
en de eigen naam aanklikken op dit toestel wijst daarna netjes naar de
inloglink in plaats van je zomaar weer binnen te laten.

---

## Openbare poules: meedoen zonder code

"Wellicht ook iets doen met publieke en prive poules?" stond in
`ROUTEKAART.md` met drie open ontwerpvragen. Alle drie zijn met opzet zo
klein mogelijk beantwoord, om niet in een RLS-herziening te belanden voor
iets dat ook zonder kan.

### De beslissing: "privé" verandert niet

`pools_lezen` in `schema.sql` staat al open voor iedereen met de anon key —
zie de uitleg bij "Toegang" in dat bestand: lezen moet open zijn, want je
moet een poule op zijn code kunnen vinden vóórdat je lid bent. Dat betekent:
wie een poule-id of -code al heeft, kon hem altijd al lezen. Openbaar maken
verandert dus niets aan wie mág lezen, alleen of een poule in een lijst
*staat* om gevonden te worden. Geen nieuwe policy, geen nieuwe blootstelling
— alleen een nieuwe kolom en een nieuwe weg naar dezelfde data.

Dat scheelt een hoop scope: geen "stand pas zichtbaar na meedoen"-semantiek,
geen aparte leesregels voor openbaar versus privé. Als daar ooit vraag naar
komt is dat een aparte, latere beslissing — deze kolom staat er niet los van
in de weg.

### Wat er is gebouwd

- **`pools.is_public`** (schema.sql, default `false`). De bestaande
  `pools_bijwerken`-policy (`mag_beheren(id)`) dekt het schrijven al: geen
  nieuwe policy nodig, dezelfde die de omschrijving en de vragenset al
  beschermt.
- **`openbaarBlok()`/`knoopOpenbaar()`** onder Poule, naast de omschrijving:
  een knop "Maak openbaar" / "Maak weer privé", alleen zichtbaar voor wie
  `magBeheren()` — hetzelfde poulebaas-mechanisme als overal elders.
- **`openbarePoulesBlok()`** op het beginscherm (`toonStart()`): dichtgeklapt
  achter "Blader door openbare poules", want dit is de uitzondering, niet de
  voordeur. Open klappen haalt `pools` op met `is_public = true` en toont ze
  met `pouleKnop()` — dezelfde render- en klikfunctie die de "jouw poules"-
  lijst al gebruikt, dus een klik doet precies wat daar ook gebeurt:
  `naarPoule(id)`, en je landt op "Wie ben jij?" zonder ooit een code te
  hebben getikt.

### Wat dit bewust niet doet

Geen filter, geen zoekveld, geen regio of categorie — alleen naam en
omschrijving in een platte lijst. Geen paginering: voor een vriendenapp
zonder centrale promotie wordt die lijst voorlopig niet lang genoeg om dat
nodig te maken. Allebei makkelijk toe te voegen zodra dat een keer wringt.

### Controles

12 in `test/openbare-poules.test.mjs`: een poule is standaard niet openbaar;
de knop wisselt hem naar openbaar en terug, met de database mee; een tweede,
niet-openbare poule blijft uit de lijst; en een volledig vers toestel (geen
bekende poules, geen sessie) vindt de openbare poule via de lijst, komt op
de spelerslijst uit zonder een code te tikken, en kan zichzelf daar gewoon
aanwijzen. Ook `schema.sql`, `test/schema-gedrag.test.sql`,
`test/policies.test.sql` en de rest van de PostgreSQL-suite opnieuw gedraaid
tegen een lokale database — de nieuwe kolom verandert niets aan bestaand
gedrag.

---

## "Speler wisselen" weggehaald

"Nutteloos voor mij, kan weg." Terechte vraag om op te helderen wat de knop
precies deed: hij liet je op hetzelfde toestel teruggaan naar "Wie ben
jij?" zonder je sessie kwijt te raken — anders dan **Wissel** (verlaat de
poule, houdt je account) en **Uitloggen** (beëindigt je account overal),
vergat deze knop alleen lokaal wie je *in deze ene poule* was.

Voordat hij wegging, is expliciet gevraagd of dat gevolgen had: ja, want het
was ook de enige weg om op één telefoon meerdere mensen achter elkaar te
laten inschrijven (BEDIENING.md §7, "een gedeeld toestel"). Met die
consequentie helder gekozen voor volledige verwijdering.

### Wat er nu niet meer via de UI kan

`maakSpeler()` heeft een terugval: probeer je een nieuwe naam aan te maken
terwijl je account al een andere speler in dezelfde poule heeft, dan krijg
je hem zonder eigenaar in plaats van een foutmelding (de unieke-sleutel-
botsing wordt opgevangen). Die code blijft gewoon staan — hij is onschadelijk
en verwijderen was geen onderdeel van de vraag — maar zonder "Speler
wisselen" is er geen manier meer om via de app zelf terug te komen bij "Wie
ben jij?" wanneer je al een speler in de huidige poule hebt. Wie een tweede
account nodig heeft, opent de app nu gewoon op zijn eigen toestel; dat was
toch al de aangeraden weg.

### Wat er is weggehaald

- De knop zelf (`racesPagina()` en `poulePagina()`) en zijn click-handler in
  `toonApp()`.
- `vergeet(poolId)`, de enige aanroeper van die handler — dood zonder hem.

### Wat dit kostte aan de testkant

Vier testbestanden gebruikten `#wissel` niet om de knop zelf te testen, maar
als kortste weg naar "een tweede lokale identiteit op dezelfde pagina":

- **`test/vragen-beheren.test.mjs`** — triviaal: de knop stond alleen in een
  `waitForSelector`-fallback, vervangen door `#uitnodiging`.
- **`test/eigen-inzending.test.mjs`** — volledig herbouwd zonder verlies:
  "meekijken bij Joey" wordt nu een echte vreemdeling die de poule voor het
  eerst opent (`localStorage.clear()` + code), en "losmaken" gebeurt door een
  nieuwe, echt geclaimde speler ("Casper") die via zijn eigen link
  (`?code=...&speler=lid-9`) naar Joey's rij kijkt zonder zijn eigen account
  te verliezen — dezelfde truc als `eigenLinkBlok()`, hier gebruikt om te
  kijken in plaats van om jezelf mee te nemen.
- **`test/account.test.mjs`** — het "ander toestel neemt niemand over"-deel
  werd twee onafhankelijke verse bezoeken in plaats van één bezoek met een
  wissel ertussen (realistischer toch: twee vreemdelingen, niet één die van
  gedachten verandert). Het "gedeeld toestel"-deel zelf (Joey via `#maak`
  aanmaken terwijl Danny's sessie actief is) kon niet gelijkwaardig herbouwd
  worden — dat vereist precies het mechanisme dat wegging — en is vervangen
  door Joey rechtstreeks als niet-geclaimde speler in de "database" te
  zetten, met een comment dat uitlegt waarom.
- **`test/koppel-vraag.test.mjs`** — twee scenario's (`"Nooit een tweede
  keer op hetzelfde toestel"` en `"Het scherpe geval: een gedeeld toestel,
  een tweede speler"`) konden niet zonder het mechanisme zelf getest worden
  en zijn vervangen door een toelichting op de plek waar ze stonden, inclusief
  een verwijzing hierheen.

### Controles

Geen nieuwe test — dit is een verwijdering. Het aantal testbestanden blijft
40; de volledige suite is opnieuw groen gedraaid. De vier aangepaste
bestanden dekken het gedrag dat nog wél bereikbaar is, en zijn expliciet in
hun commentaar over wat dat niet meer is.

---

## De inlog ziet er eindelijk uit als een inlog

"Ik zie niet de standaard Google-inlog die ik altijd zie op websites."
Terecht, en het lag niet aan wat er ontbrak maar aan hoe het erbij stond. De
knoppen wáren er al — `inlogBlok()` bood Google en een maillink aan — maar:

- ze stonden onderaan het beginscherm, ná het codeveld, ná "Nieuwe poule
  maken", ná de openbare poules én ná de hele "wat is dit?"-uitleg;
- allebei in `knop spook`, de lichtste stijl die de app heeft, in kapitalen
  zoals elke andere knop;
- met een voorwaardelijke zin ervóór ("Speelde je al mee en heb je je account
  gekoppeld?") in plaats van een kop die zegt waar je naar kijkt.

Niets daarvan is fout, en allemaal samen zorgt het ervoor dat je het niet
ziet.

### Wat er veranderd is

Het blok staat nu direct onder het codeveld, met een `label` "inloggen"
erboven. De Google-knop is de enige knop in de app die met opzet de huisstijl
niet volgt: eigen klasse `.knop.google`, het officiële vierkleurenlogo, en
gewone schrijfwijze in plaats van kapitalen. Die afwijking ís het punt — de
knop moet herkend worden als dezelfde knop die overal elders staat, en dat
lukt niet in een eigen jasje.

Het logo zit inline als SVG. Een `<img>` naar Google's CDN zou een regel
breken die de app zichzelf oplegt (de privacyverklaring belooft dat er niets
bij een vreemde host wordt opgehaald) en waar `test/privacy.test.mjs` op
afrekent.

Verder blijft de Google-knop nu ook staan zodra het mailveld openklapt. Dat
veld was daarvoor een doodlopende weg: eenmaal open was er geen knop meer
terug naar Google, alleen een herlaadactie.

### Wat bewust níét veranderd is

De poulecode blijft de voordeur: hij staat erboven en houdt als enige de
primaire rode knop. En er komt **geen wachtwoord**. Dat is expliciet
afgewogen: op datzelfde scherm staat "Geen wachtwoord" als belofte, de
inloglink bewijst precies hetzelfde (dat het adres van jou is) zonder dat
iemand iets kan vergeten, en een vergeten-wachtwoordstroom valt sowieso
terug op diezelfde mail. Google doet het in één tik.

### Een valse alarmbel onderweg

De eerste schermafdruk in donkere modus liet een lichtgrijze, uitgeschakeld
ogende knop zien. Dat bleek de CSS-transitie op `background` (180ms, staat op
`.knop`): de afdruk werd genomen terwijl de kleur nog van licht naar donker
onderweg was. Na 600ms wachten meet hij `#15161a` op `--paneel`, precies
zoals bedoeld. Vermeld omdat het er in een afdruk uitziet als een echte fout,
en het dat niet is.

### Controles

3 nieuwe in `test/eerste-indruk.test.mjs`, precies op de dingen die dit
opnieuw kunnen laten verwateren: de inlog staat boven "Nieuwe poule maken"
(en dus boven de openbare poules en de uitleg), de Google-knop bevat het
echte logo (`svg path[fill="#4285F4"]`), en hij staat in gewone schrijfwijze
(`text-transform: none`). In `test/google.test.mjs` is de controle die
beweerde dat Google "onderaan" staat bijgewerkt; die bewaakt nu wat er echt
toe doet — dat `mee` de enige primaire knop op het scherm blijft.

---

## Gereden races zakken naar beneden, en gaan iets zeggen

"Kunnen we iets moois maken met de races die al geweest zijn. Die blijven
bovenaan staan." Twee klachten in één zin, en de tweede is de echte.

De kalender was één chronologische lijst, van ronde 01 tot 24. Dat werkt in
maart prima en is in juni een probleem: het seizoen duwt zichzelf naar
beneden, en de race waar je iets mee moet staat onder acht weekenden die al
geweest zijn. De `hero` bovenaan wees de eerstvolgende race wel aan, maar de
lijst eronder bleef bij het begin beginnen.

### De splitsing

`racesPagina()` deelt nu op in twee lijsten: **kalender** (alles zonder
uitslag — open, komt nog, of wacht op zijn uitslag) en **gereden** (uitslag
binnen, plus de afgelaste races). Gereden staat eronder en gaat **omgekeerd
chronologisch**: terugkijken begin je bij vorige week.

Dat "wacht op uitslag" bij de kalender hoort en niet bij gereden is bewust:
dat is de race waar je nog iets van verwacht, niet eentje die je afvinkt.

Twee soorten leegte die eerst hetzelfde zinnetje deelden, staan nu uit
elkaar: een poule die nog op de kalender wacht ("de kalender wordt
automatisch opgehaald") en een seizoen dat erop zit ("alle races zijn
gereden"). Dat eerste zinnetje in december is gewoon onwaar.

### Wat de gereden races nu vertellen

Een afgelopen race zei alleen `uitslag · 78 ptn` — je eigen score, zonder
enige maat. `weekendWinstTekst()` zet ernaast wie dat weekend in de poule won:
`100 ptn · jij won`, `16 ptn · Michael won`, en bij gelijkspel `Davy en
Michael deelden` (op alfabet, want zo sorteert `weekendUitslag()` al). Vanaf
drie namen wordt het `3 spelers deelden` — een opsomming die niemand leest is
geen informatie.

`weekendWinnaars()` bestond al voor de weekendoverwinningen op de Standpagina;
dit is dezelfde bron, alleen per race getoond in plaats van opgeteld.

Het woord "uitslag ·" is uit `raceStand()` gehaald. De kop "gereden" en de
finishvlag in de rij zeggen het al, en zonder dat voorvoegsel past de regel
op een telefoon weer op één regel in plaats van twee.

### Controles

10 in `test/gereden-races.test.mjs`, met een half seizoen nagespeeld (drie
races met uitslag, drie die nog komen, drie spelers die verschillend gokten):
dat "gereden" een eigen lijst is en ónder de kalender staat, dat de rondes in
`04,05,06,03,02,01` staan, en alle drie de winnaarsvarianten — jij, iemand
anders, en een gedeelde winst. Plus dat een race die nog moet komen niets over
winnen zegt.

Ook met de hand bekeken in Chromium op telefoonbreedte: dat de regel na het
toevoegen van de winnaar nog op één regel past was precies de reden om
"uitslag ·" weg te halen.

---

## Punten in de kleuren van een timingscherm

"Wat vind je ervan dat we dezelfde kleuren als F1. Dus paars, groen en geel.
Dus bijvoorbeeld als je het goed heb geraden dan word het paars?"

Het aardige: de app had de schaal al, alleen niet af. `.v5/.v3/.v1/.v0`
kleurden het puntenblokje per plek, maar `.v3` (één plek ernaast, 3 punten) en
`.v1` (twee ernaast, 1 punt) waren allebei amber. De score kende dus vier
treden en de kleur drie. Met paars erbij valt dat vanzelf goed:

    .v5 → paars   exact
    .v3 → groen   één plek ernaast
    .v1 → geel    twee plekken ernaast
    .v0 → grijs   mis

Eén regel CSS en één nieuwe variabele (`--paars`, donkerder in het lichte
thema en lichter in het donkere, net als `--groen` en `--amber`). Omdat alles
door `puntKlasse()` loopt, pakt élke plek waar punten staan het mee: de top
10, de losse vragen (pole goed is nu een paarse ✓), de inkijk bij een
medespeler en het `delta`-label ("exact", "↓ 1").

### Twee dingen die de kleur niet mag worden

**Niet de rij.** Die uitslagregels dragen al kleur met een andere betekenis:
de linkerrand is de teamkleur van de coureur, op acht plekken in de code. De
scorekleur zit daarom rechts, op het puntenblokje. Zo staan de twee
betekenissen naast elkaar in plaats van door elkaar.

**Niet het enige signaal.** Groen en geel zijn precies het paar dat bij de
meest voorkomende kleurenblindheid samenvalt. Het getal stond er al naast en
blijft er staan; de kleur is een extraatje.

### Wat bewust niet meeveranderde

Het grote totaal in het scoreblok (`.score .getal`) blijft groen. Dat is geen
oordeel over één gok maar een som, en paars daarvoor gebruiken zou paars
precies de schaarste afnemen waar het zijn kracht aan ontleent. Ook de
letterlijke F1-betekenis is losgelaten: daar is paars "snelste van iedereen",
hier is het "jij had 'm exact". Dat is een bewuste keuze, geen vergissing.

### Controles

8 in `test/puntenkleuren.test.mjs`, met één uitslag waar alle vier de treden
in voorkomen: welke trede welke variabele pakt (niet welke tint dat is — de
kleuren mogen bijgesteld worden), dat vier scores ook echt vier kleuren zijn
(de fout die er zat), dat paars alleen bij raak staat, en dat het getal er
altijd naast staat.

Ook met de hand bekeken in Chromium, licht en donker, op een uitslag met
exact, één ernaast, twee ernaast en een DNF door elkaar.

---

## Zet op beginscherm — en zeggen dat het kan

"Kan je maken dat deze app geïnstalleerd kan worden via de 'zet op
beginscherm' op je telefoon of iPad. En daarbij een onboarding bij"

Het eerste deel was er al. `manifest.webmanifest` staat er sinds het begin, met
`display: standalone` en maskable pictogrammen, dus wie het zelf opzocht kreeg
al een echte app-tegel in een eigen venster. Wat ontbrak was dat iemand het ooit
te horen kreeg. Dit stuk werk is dus vooral het tweede deel: het aanbieden.

Onderaan het beginscherm staat nu een blok **op je beginscherm**, onder "wat is
dit?". Daar en niet hoger: wie een poulecode heeft moet die kunnen intikken
zonder eerst langs een aanbieding te scrollen.

### Twee wegen, want de browsers zijn het oneens

Chrome stuurt `beforeinstallprompt` zodra hij vindt dat de app installeerbaar
is. We roepen daar `preventDefault()` op — anders zet Chrome zijn eigen balk
onderin en die kiest zijn eigen moment — en bewaren het event, zodat onze knop
hem later kan afvuren. Zo'n event is eenmalig: na één `prompt()` is hij op, dus
de knop verdwijnt en komt pas terug als de browser hem opnieuw aanbiedt (wat hij
doet als de installatie niet doorging).

Safari kent die API niet. Daar is de enige weg Deel → "Zet op beginscherm", en
dat is precies het soort ding dat niemand uit zichzelf vindt. Dus staat er op
een iPhone of iPad een zin die het voorzegt, met het deel-teken er inline in
getekend: een instructie die naar een knop verwijst die je niet laat zien is een
halve instructie.

Die kant hangt aan de user agent, en daar zit één val in: een iPad meldt zich
sinds iPadOS 13 als `MacIntel`. `navigator.maxTouchPoints > 1` is wat hem
verraadt. Zonder die tweede helft krijgt de helft van de vraag ("of iPad") niets
te zien.

### Wanneer het blok er níét staat

Drie gevallen, en dat is de hele logica van `installBlok()`:

- de app draait al als app — `display-mode: standalone`, of `navigator
  .standalone` op iOS;
- de speler tikte op **Nu niet**. Dat zet `poule:installweg` in localStorage en
  is definitief. Eén keer nee is nee; een aanbieding die blijft terugkomen is
  een banner;
- de browser heeft geen prompt gestuurd én het is geen Apple-toestel. Dan kan
  deze browser het misschien niet, en dan beloven we niets.

### Een eigen pictogram voor iOS

Het maskable pictogram is verkeerd voor Apple. Android snijdt er zijn eigen vorm
uit, dus houdt een maskable icoon 17% rand vrij; Apple snijdt niet maar legt er
alleen ronde hoeken omheen. Dezelfde plaat komt daar dus uit als een klein
motief in een brede lege rand.

`scripts/maak-pictogrammen.py` kreeg daarom een parameter: `startgrid(N, rand)`.
De bestaande twee bestanden komen er byte-voor-byte identiek uit (nagekeken), en
er komt één bij, `poule-apple-180.png` op `rand=0.08` — vullend. 568 bytes, nog
steeds zonder beeldbibliotheek. 180 is de maat die een iPhone op zijn scherpst
vraagt; een iPad schaalt hem terug.

Verder in de `<head>`: `apple-mobile-web-app-capable`, zodat iOS de app zonder
adresbalk opent in plaats van als snelkoppeling naar Safari.

### Wat dit niet is

Geen service worker, dus geen offline. De app is één bestand dat zijn data live
uit Supabase haalt; offline zou betekenen dat je een oude stand te zien krijgt
terwijl je denkt dat hij klopt, en dat is erger dan een foutmelding. "Eigen
tegel, eigen venster, geen adresbalk" is wat er beloofd wordt, en dat is ook
precies wat je krijgt.

### Controles

24 in `test/beginscherm.test.mjs`, over vier verse pagina's: de Android-weg (de
knop verschijnt pas ná de prompt, roept hem één keer aan, verdwijnt daarna,
komt terug bij een nieuwe prompt), de iOS-weg (uitleg uit zichzelf, mét het
deel-teken, zonder installatieknop, en het teken loopt mee met de tekst in
plaats van de regel op te blazen), het wegklikken dat een herlading overleeft
ook als de browser blijft aanbieden, allebei de manieren waarop een browser
"draait al als app" meldt, en het manifest zelf inclusief of het
Apple-pictogram echt bestaat.

`test/hulp.mjs` kreeg daarvoor een `userAgent`-optie op `startPagina()` — de
iOS-kant hangt nu eenmaal aan wat de browser over zichzelf zegt. Een echte
`beforeinstallprompt` kan Playwright niet afvuren (die stuurt Chrome alleen bij
een echte installatie), dus die wordt nagespeeld met een event met hetzelfde
oppervlak.

Ook met de hand bekeken in Chromium op telefoonbreedte, licht en donker, in
allebei de varianten. De installatieknop is `.knop spook` geworden en niet
`.knop klein`: in die eerste opzet hadden "Zet op beginscherm" en "Nu niet"
precies evenveel gewicht, terwijl de rest van het beginscherm zijn echte acties
(nieuwe poule, openbare poules) al als spook zet.

---

## Automatisch invullen bij vergeten

Bovenaan `ROUTEKAART.md` staan drie dingen die een vriendenpoule slopen. Twee
ervan zijn allang aangepakt — de weekendwinnaar en de duels zorgen dat je niet
uitgeteld bent na acht races, de terugblik en de kopieerknop geven een reden om
terug te komen. De derde stond er nog: mensen vergeten in te vullen. Wie een
weekend mist staat op nul, en twee gemiste weekenden is meestal het einde van
iemands seizoen.

Nu krijgt wie een top 10 vergeet de WK-stand van dat moment als lijst. Dat is
met opzet de saaiste voorspelling die er is: in de test levert hij 60 van de
100 punten op tegen 100 voor iemand die het weekend goed had. Genoeg om
aangehaakt te blijven, te weinig om vergeten aantrekkelijk te maken.

### Het moeilijke deel is niet het invullen

Dat is tien regels. Het moeilijke deel is dat dit de spelregels van een
draaiende poule verandert, en daar zit dit werk vol met keuzes over.

**Een moment, geen vinkje.** `pools.autofill_vanaf` bewaart wannéér het
aanging. Alleen deadlines daarna tellen mee. Een vinkje zou betekenen dat de
poulebaas op een dinsdagavond in september iedereen punten geeft over races uit
mei, en dan is de stand 's ochtends een andere dan 's avonds zonder dat er
gereden is. Dezelfde afweging als bij "slechtste twee races vallen weg", waar
het antwoord ook was: niet met terugwerkende kracht aan een lopend seizoen
zitten.

Bijkomend: uitzetten wist het moment. Opnieuw aanzetten begint dus opnieuw en
vult de tussenliggende races niet alsnog in.

**Er wordt niets weggeschreven.** Geen rijen in `answers`. `vulAutoAan()` draait
na `bouwPreds()` en zet de lijst in het geheugen, met een `auto`-veld erbij dat
zegt welke lijsten niet van de speler komen. Dat scheelt een schrijfrecht dat
niemand zou moeten hebben (de app zou namens een ander moeten schrijven), het
maakt uitzetten echt ongedaan, en niemands inzending raakt vervuild met een
keuze die hij niet zelf maakte.

**De stand van tóén, niet die van nu.** `autoLijst()` telt WK-punten over de
races met `round <` deze race. Met de huidige stand zou de score van een race
in mei nog veranderen door wat er in september gebeurt, en dan klopt een
uitslag die je in de groepsapp geplakt hebt een maand later niet meer. Coureurs
met evenveel punten staan op hun gemiddelde finishplek, wie nog nooit finishte
achteraan. Voor race 1 van een seizoen is er niets om op te bouwen en gebeurt
er dus ook niets.

**Je wint er geen weekend mee.** Dit is de enige plek waar de punten wél en
niet meetellen. De seizoensstand telt ze gewoon — dat is het hele doel — maar
`weekendWinnaars()` slaat automatische inzendingen over. "Davy won Monza"
terwijl Davy niets inleverde is precies de grap waar een poule zuur van wordt.
De grens: de stand houdt je aangehaakt, een weekend winnen is iets wat je doet.

Datzelfde onderscheid zit in `heeftVoorspeld()`, die automatisch ingevulde
velden nu overslaat. Daarmee telt het onderlinge duel een weekend waarin geen
van beiden iets inleverde ook niet als gespeeld.

### Overal zeggen dat het niet van jou is

Punten die eruit komen zijn echt; de keuze is van de app. Dat verschil mag
nergens wegvallen, dus `autoNoot()` staat op je eigen uitslagscherm en in de
inkijk bij een ander, `andermans()` zet "automatisch ingevuld" in plaats van
"niets ingevuld" (mét de punten, want die zijn er), en het Q/R-vinkje op de
racelijst blijft leeg — dat vinkje betekent "dit heb jij ingevuld", en dat is
dan niet zo.

### Controles

22 in `test/automatisch-invullen.test.mjs`, met drie gereden races die elk een
eigen rol spelen: Melbourne (ronde 1, geen eerdere uitslag dus geen stand),
Shanghai (gereden vóór de streep) en Suzuka (erna, de enige die meedoet). Danny
levert nergens iets in, Michael levert in Suzuka precies dezelfde lijst in als
de automatische, en Casper heeft de uitslag exact goed.

Dat Michael en de automaat op de punt gelijk uitkomen is het hart van de test:
dezelfde lijst, dezelfde punten, en tóch wint alleen wie hem zelf koos. Verder
ligt vast dat aanzetten geen enkele gereden race raakt, dat de streep precies
tussen Shanghai en Suzuka valt, dat de automatische lijst het verliest van
iemand die het weekend goed had, dat de Q/R-vinkjes leeg blijven, en dat
uitzetten de punten meteen weer weghaalt.

De `schema.sql`-wijziging (één nullable kolom, geen nieuwe policy — de
bestaande `pools_bijwerken` met `mag_beheren(id)` dekt hem al) is lokaal tegen
PostgreSQL 16 gedraaid in dezelfde volgorde als de CI-job, inclusief de
herstel- en reset-stappen. Alle 44 browsertestbestanden groen.

### Wat dit níét doet

Alleen de twee top 10-lijsten worden aangevuld. De pole, de winnaar, de duels,
safety cars en de rode vlag blijven leeg. Daar is geen "saaiste voorspelling"
voor te bedenken die niet gewoon gokken is, en een gok namens iemand anders
neerzetten is iets anders dan een gat vullen met de bekende stand.

---

## leegmaken.sql: opnieuw beginnen zonder de kalender kwijt te raken

"Als dadelijk alles klaar is wil ik toch een volledige reset van spelers en
poules."

Er was al een `reset.sql`, maar die is iets anders: die doet `drop table` op
alles. Daarna staat er geen structuur meer, moet `schema.sql` opnieuw, en moet
de hele kalender via de sync opnieuw opgehaald worden — inclusief de uitslagen
van het seizoen tot dan toe. Dat is een hersteloperatie voor als er iets stuk
is, niet een opschoning.

Wat hier gevraagd werd is het andere ding: de poules en de spelers weg, de rest
laten staan. Vandaar een eigen bestand.

### Wat weg gaat en wat niet

Weg: poules, spelers, antwoorden en de vragenkeuze per poule. Blijven: de
races met hun deelnemerslijsten en uitslagen, de vragenlijst zelf, en de
accounts.

Dat laatste is de enige echte keuze in dit bestand. Een account is niet
hetzelfde als een speler: `auth.users` zegt wie je bent, `pool_members` zegt
welke naam je in welke poule hebt. Wie na een opschoning opnieuw inlogt is dus
gewoon weer zichzelf en maakt een nieuwe speler aan — en dat is bijna altijd
wat je wilt. Het blok dat de accounts wél weghaalt staat erin, maar
uitgecommentarieerd, met de waarschuwing dat je eigen inlog er dan ook aan gaat.

### Waarom vijf deletes en niet één

`delete from public.pools` zou genoeg zijn: alles hangt er met
`on delete cascade` aan. Ze staan er toch alle vijf, om twee redenen. Je ziet
zo welke tabellen geraakt worden zonder de sleutels in `schema.sql` na te
lopen, en op een database van vóór die sleutels — waar `pool_members.pool_id`
nog nullable was — kan een cascade een losse rij laten staan die hier wel
meegaat.

Alles in één transactie, met onderaan een controlelijstje in de stijl van het
blok waar `schema.sql` zelf mee eindigt: links hoort alles nul te zijn, rechts
hoort alles te staan zoals het stond.

### Controles

Zes in `test/leegmaken.test.sql`, in de CI-job naast de andere SQL-tests. Het
zet een poule klaar met een speler, een account, een race, een vragenkeuze, een
antwoord en een oude voorspelling, draait het bestand, en controleert beide
kanten.

De tweede kant is de belangrijke. Dat de poules leeg zijn na een bestand dat
"leegmaken" heet controleert zichzelf wel; wat stil kan breken is dat de races
met hun uitslagen er nog staan. Gaan die per ongeluk mee, dan is het verschil
met `reset.sql` weg en moet iemand na een opschoning de hele kalender opnieuw
ophalen zonder te begrijpen waarom. Ook getest: dat de accounts níét zijn
aangeraakt, en dat twee keer draaien net zo veilig is als één keer.

Eén ding dat onderweg bleek en het opschrijven waard is: de deadline-trigger
weigert een antwoord op een sessie die al dicht is. De test moest daarom eerst
een race in de toekomst zetten, het antwoord invoeren, en de race daarna pas
"gereden" maken. Dat is precies de volgorde waarin het in het echt ook gaat, en
het is goed dat de database dat afdwingt.

---

## Fase 0: het lek dichten

Het grootste gat dat de app heeft gehad, en het stond er vanaf het begin in.
`pools_lezen`, `pool_members_lezen` en `answers_lezen` stonden alle drie op
`using (true)`. De anon key staat met opzet publiek in `index.html`, dus
daarmee kon iedereen élke poule, élke spelersnaam en élk antwoord in de hele
database uitlezen — niet alleen die van zijn eigen poule.

Onder vrienden was dat te verdedigen, en het stond ook eerlijk in BEDIENING.md:
wie de code heeft ziet alles, net als in de groepsapp waar die code in staat.
Wat niet klopte was dat het ook gold voor mensen die de code *niet* hadden.

### Waarom het zo lang open stond

Niet uit slordigheid. Om een poule binnen te komen moet je hem kunnen lezen
vóórdat je lid bent: je typt een code in, krijgt de spelerslijst te zien, en
wijst jezelf aan. Op dat moment kent de database je nog niet, dus
`is_member()` is onwaar en een policy op lidmaatschap sluit je buiten.

De kern van het probleem is dat **een policy niet kan eisen dát je filtert**.
"Een poule zoeken op zijn code" en "de hele tabel leegvissen" zijn voor RLS
dezelfde rechten. Een functie met een verplichte parameter kan dat verschil
wél maken. Vandaar vier `security definer`-functies:

    poule_ophalen(code, id)      de poule met spelers, inzendingen en vragenset
    poule_meedoen(pool, naam)    jezelf inschrijven
    poule_claim_speler(member)   jezelf aanwijzen op "Wie ben jij?"
    poule_aanmaken(...)          poule + speler + baasschap + vragenset

Wat je moet weten om binnen te komen is de code of het id, en allebei zijn ze
een geheim: zes tekens uit md5, of een uuid. Dezelfde grens als voorheen — wie
de code heeft ziet de poule. Wat weg is, is het sleepnet.

### Wat me onderweg verraste

**`returning` heeft leesrecht nodig.** Dit is de val waar het meeste werk in
ging zitten. `insert(...).select()` en `update(...).select()` raken nul rijen
als de rij die terugkomt buiten je leespolicy valt — en dat is precies de
situatie bij meedoen, claimen en aanmaken: je maakt of claimt een rij op het
moment dat je nog geen lid bent. Geen foutmelding, gewoon niets. Dat is waarom
die drie functies moesten worden en niet als gewone schrijfactie konden
blijven.

Het kwam boven doordat `test/policies.test.sql` omviel op "Chris kan een vrije
speler niet claimen". Dat was geen achterhaalde verwachting maar een echte
regressie, en zonder die test had ik hem pas op het live domein gevonden.

Dezelfde val zat in het terugpakken na een losmaakactie: de poulebaas maakt
een speler los, en op dat moment ziet die speler zijn eigen rij niet meer
staan. Ook dat loopt nu langs `poule_claim_speler()`.

**De aanmaker kon zijn eigen verse poule niet lezen.** Een poule zonder leden
valt buiten `pools_lezen`, dus `insert(...).select()` op een nieuwe poule gaf
niets terug. Opgelost door het hele aanmaken één functie te maken — poule,
speler, baasschap en vragenset in één transactie. Dat is meteen beter dan wat
er stond: ging er eerder onderweg iets mis, dan bleef er een halve poule
achter, wel een poule maar geen speler of wel een speler en geen vragen. En
het baasschap wordt nu in dezelfde transactie gezet, dus er is geen moment
meer waarop een verse poule geen eigenaar heeft en dus voor elk lid te beheren
is. Daarmee vervalt ook het voorbehoud dat in BEDIENING.md §7 stond.

### Wat het de app opleverde

`laad()` deed vijf parallelle queries en doet er nu drie: races, questions en
één `poule_ophalen()`. Die laatste geeft de poule, de spelers, de inzendingen
en de vragenset in één keer terug. Veiliger én minder werk.

`maakSpeler()` is van elf regels naar vier gegaan: de botsing op een gedeeld
toestel (twee spelers op één account in één poule) zat in de app en zit nu in
`poule_meedoen()`. Dat hoort daar — het is een regel van de database, niet van
het scherm.

### Controles

16 in `test/afscherming.test.sql` en 12 in `test/afscherming.test.mjs`, allebei
met een eigen CI-stap. Ze leggen dezelfde twee kanten vast:

- een vreemde ziet geen poule, geen naam, geen inzending en geen vragenset, en
  kan de poulestabel niet leegvissen;
- met de code kom je er gewoon in, zie je de spelerslijst, en kun je je
  inschrijven — en een verzonnen code levert niets op.

De browsertest zet daarvoor een tweede poule neer waar de speler niets mee te
maken heeft. Dat is met opzet: gaat `index.html` ooit weer een gewone `select`
op `pools` doen, dan blijft dat in de nabootsing gewoon werken zolang je zélf
lid bent. Je zou het pas merken op het echte domein, bij iemand anders.

`test/nabootsing-supabase.mjs` heeft de leespolicies er in dezelfde vorm bij
gekregen, inclusief de `returning`-regel — zonder dat zou de nabootsing
vrolijker zijn dan de echte database, en dat is het gevaarlijkste soort
testopstelling.

Hele SQL-suite lokaal gedraaid in de volgorde van de CI-job, alle 45
browsertestbestanden groen.

---

## Fase 1: RacePicks

De app heette overal "Poule". Dat is nu RacePicks, met een zin erbij die zegt
waarom je zou meedoen:

> **Het F1-voorspelspel voor jou en je vrienden.** Voorspel de grid, versla je
> maten en win het weekend.

Die staat bovenaan het "wat is dit?"-blok, vóór de uitleg over hoe het scoren
werkt. Dat stond er lang andersom — alleen hoe, geen woord over waarom. De zin
is trouwens geen marketing die de app nog moet waarmaken: "win het weekend" is
letterlijk de weekendoverwinning en "versla je maten" het onderlinge duel, en
allebei zitten ze er al in.

### Waarom nu en niet later

Omdat "zet op beginscherm" er sinds gisteren is. Een geïnstalleerde tegel pakt
de naam en het icoon van het moment van installeren en werkt niet bij, ook niet
na een update. Elke week wachten was een week langer met mensen die "Poule" op
hun telefoon hebben staan tot ze hem weggooien en opnieuw zetten.

### Wat er niet veranderde: de kleuren

Het advies van buitenaf noemde als richting "zwart/donkergrijs, off-white, één
fel rood-oranje accent, Barlow behouden". Dat is geen wijziging maar een
beschrijving van wat er al stond: `--bg:#0b0b0c`, `--ink:#f2f3f5`,
`--accent:#ee4d33`, en Barlow plus Barlow Condensed zelf gehost in
`lettertypen/`. Er is dus geen kleur aangeraakt. Wat van dat advies overblijft
— grotere cijfers, minder randen, minder kadertjes — is een herindeling van het
scherm en hoort bij fase 2.

### Het woord "poule" blijft

Alleen de merknaam is vervangen, niet het gewone woord. De app is Nederlands en
je speelt nog steeds in een poule, met een poulecode en een poulebaas. Dat is
geen halfslachtigheid: "je RacePicks" zou nergens op slaan, en de zin die er nu
staat is precies de reden — het spel heet RacePicks, wat je erin doet heet een
poule.

Concreet negen plekken in `index.html` (`<title>`, de apple-titel, de vier
merkbalken, de installatietekst, de beschrijving) plus `name`, `short_name` en
`description` in het manifest.

### Het icoon

Hetzelfde startgrid, maar met één vak in het accent in plaats van om en om.
Dat ene vak is de "picks" uit de naam: één keuze die eruit springt op een grid.
De oude versie wisselde alle acht de vakken af, en dat is op een tegel van 48
pixels een streepjespatroon — ruis in plaats van één ding.

De bestanden heten nu `racepicks-192`, `-512` en `-apple-180`, uit hetzelfde
`scripts/maak-pictogrammen.py`. Nog steeds zonder beeldbibliotheek: het motief
bestaat uit rechthoeken, dus overal scherp en geen anti-aliasing nodig.

### Controles

Geen nieuw testbestand. `test/eerste-indruk.test.mjs` controleerde de
manifestnaam al en die verwachting is meeveranderd; hij haalt de pictogrammen
ook echt op, dus de hernoeming had daar stukgelopen als er een verwijzing was
blijven staan. `test/beginscherm.test.mjs` doet hetzelfde voor het
Apple-pictogram.

Wat er níét mee verandert en dus bewust niet aangeraakt is: `poule:laatste`,
`poule:poules` en de andere localStorage-sleutels. Die hernoemen zou iedereen
die de app al gebruikt uit zijn poule gooien, voor precies nul winst — niemand
ziet ze ooit.

Alle 45 testbestanden groen, en met de hand bekeken in licht en donker op
telefoonbreedte.

---

## Fase 2: het racescherm wordt een dashboard

Er stond al een `hero()` bovenaan met een afteller en vijf startlampjes. Mooi,
maar hij beantwoordde maar één van de drie vragen waarmee iemand de app opent.
Die drie zijn:

1. welke race komt eraan;
2. moet ik nog iets doen;
3. hoe sta ik ervoor.

Alle drie de antwoorden lagen al in de app, maar door elkaar: je moest zelf uit
de kalenderlijst opmaken dat Shanghai de volgende was, uit de Q- en R-vinkjes
dat je de race nog niet had, en van de standpagina hoe dat uitpakte. Nu staan
ze op die volgorde op één kaart.

### Wat er nieuw is

**De circuitnaam groot.** Stond als klein labeltje naast "nu open", waar je
hem overheen las. Het is het antwoord op vraag één, dus het hoort na de klok
het grootste op de kaart te zijn.

**Een regel per sessie.** `✓ klaar`, `· deels`, `! open`, of `~ automatisch`.
Allebei de sessies, niet alleen de open — wie de kwalificatie al deed wil dat
zien staan.

**De knop wijst naar wat er nog ligt.** Dit is het enige echt lastige stukje
logica op de kaart. Hij hing eerst aan `openLijst()`, die de eerstvolgende
deadline teruggeeft. Heb je de kwalificatie al af terwijl de race nog open
staat, dan las je daar "Je inzending bekijken" terwijl er juist nog werk lag.
Nu zoekt hij de eerste sessie die nog open én nog niet af is, en zegt er ook bij
welke: "Top 10 race invullen".

**De positieregel.** Plek, punten en het vorige weekend, als drie grote
getallen onder een streep. Valt weg bij een poule van één, want "1e van 1" is
geen informatie.

### Het detail dat twee keer fout ging

Een automatisch aangevulde lijst is vol maar niet van jou. In de eerste opzet
telde hij als `klaar` — de app zou dan zeggen dat je klaar was terwijl je niets
had gedaan, precies de verkeerde geruststelling. Toen ik dat repareerde viel
hij op `deels`, en dat is net zo fout: het suggereert dat je zélf begonnen was.

Hij heeft nu een eigen woord op de kaart, `~ kwalificatie · automatisch`. Dat
is dezelfde lijn als bij automatisch invullen zelf: de punten zijn echt, de
keuze is van de app, en dat verschil mag nergens wegvallen.

### Wat er niet veranderde

De kalender eronder blijft zoals hij was, inclusief de race die ook op de kaart
staat. Die eruit halen omdat hij hierboven al genoemd wordt zou je laten zoeken
naar een race die er wél hoort te zijn.

De kleuren zijn niet aangeraakt, en er is geen kadertje bij gekomen: de
sessieregels en de positieregel zijn tekst met een streep ertussen. Dat was de
bruikbare helft van het advies van buitenaf — grotere cijfers, minder randen,
minder losse kadertjes.

### Controles

16 in `test/weekendkaart.test.mjs`. Het zwaartepunt ligt op vraag twee, want
daar zitten de valkuilen: dat allebei de sessies er staan en niet alleen de
open, dat een ingevulde sessie omslaat en de andere niet, dat de knop naar de
race wijst als de kwalificatie al af is, dat de positieregel wegvalt bij een
poule van één, en dat een automatische lijst niet als "klaar" en niet als
"deels" geldt.

Alle 46 testbestanden groen, en met de hand bekeken in licht en donker op
telefoonbreedte.

---

## Fase 3: wat er gebeurd is, niet alleen waar je staat

Drie dingen erbij op de standpagina, alle drie rekenwerk over data die er al
lag. Geen kolom, geen tabel, geen nieuwe bron.

### Positiewijziging

`standRijen()` telde altijd alles op. Nu neemt hij een grens mee: `standRijen(n)`
telt alleen races met een rondenummer onder `n`. Daarmee is "de stand zoals hij
vóór dit weekend was" dezelfde functie, één weekend eerder afgekapt, en is het
verschil tussen die twee posities het pijltje.

Twee grenzen die erin zitten omdat het anders onzin vertelt. Geen pijltje als
er niets veranderd is — een "0" erbij maakt van "er is niets gebeurd" een
mededeling. En geen pijltjes na één gereden race, want dan is iedereen nieuw en
zou elke rij iets krijgen dat nergens op slaat.

### Reeksen

Hoeveel weekenden op rij je hebt ingeleverd, vanaf drie, klein naast de naam.
Telt terug vanaf de laatste gereden race en stopt bij het eerste weekend dat je
oversloeg. Leunt op `heeftVoorspeld()`, en die slaat automatisch aangevulde
lijsten over — dus een reeks die de app voor je invulde telt niet. Dezelfde
grens als bij de weekendwinst: het is iets wat je doet, niet iets wat je
overkomt.

### De seizoenslijn

Je positie per race, als lijn. Met de hand getekende SVG en geen bibliotheek:
het is één pad over hooguit 24 punten, en daar een grafiekpakket voor inladen
zou meer wegen dan de hele app.

Drie beslissingen erin:

- **De y-as staat op zijn kop**, want plek 1 hoort bovenaan. Bij een poule van
  twee zou `(totaal - 1)` anders door nul delen, vandaar het aparte geval.
- **Drie races is de ondergrens**, en in je eentje verschijnt hij niet. Twee
  punten zijn een streepje en geen verloop, en een grafiek die een trend
  suggereert die er niet is, is erger dan geen grafiek.
- **De getallen eronder zijn het echte antwoord.** Waar je begon, je beste, je
  slechtste en waar je nu staat. De lijn laat de vorm zien; de getallen maken er
  informatie van, en ze zijn ook het enige wat overblijft voor wie de grafiek
  niet kan zien. Het `aria-label` op de svg vertelt hetzelfde in één zin.

Wie nooit van plek wisselde krijgt geen "slechtste" te zien — dat zou twee keer
hetzelfde getal zijn.

De labels heetten eerst "hoogste" en "laagste". Klopt letterlijk (plek 1 is de
hoogste), maar je leest het twee keer voordat je het doorhebt. Nu "beste" en
"slechtste".

### Controles

10 in `test/klimmen-en-reeksen.test.mjs` en 12 in
`test/seizoensgrafiek.test.mjs`. Het zwaartepunt ligt op de drempels en op de
gevallen die stil fout gaan: geen pijltje bij geen beweging, geen grafiek bij
twee races of in je eentje, een gebroken reeks na één gemist weekend, en geen
dubbel getal in de voet als je nooit van plek wisselde.

Alle 48 testbestanden groen.

### Wat er van fase 3 níét in zit

**Race Recap als eigen pagina.** Die bestaat grotendeels al, verspreid: "zo
dichtbij", de weekendwinnaar, je score en de inkijk bij anderen staan allemaal
op het racescherm. Er samenbrengen wat er al staat levert een pagina op die
hetzelfde zegt op een andere plek. Als er ooit iets bijkomt wat er nog niet is,
is dat het moment.

**Profielstatistieken.** Race wins, accuracy, beste circuit. Kan, maar de
drempels uit de terugblik gelden hier net zo hard: onder een handvol races zegt
"accuracy 72%" niets, en het is precies het soort getal waarmee een app met
gezag onzin verkoopt.

**Share cards als afbeelding.** Zie `ROUTEKAART.md` — er staat al een knop die
de uitslag als tekst op je klembord zet, en tekst is in een groepsapp beter dan
een plaatje.

---

## Fase 4: de fundering, en één ding dat ik bewust niet heb gedaan

### Zonder verbinding

`index.html` haalde supabase-js op met een `await import` op het hoogste niveau
van de module. Mislukt die, dan stopt het hele script — en dan blijft er
letterlijk een leeg vlak staan, want alles wat een scherm tekent staat
eronder. Zonder bereik zag de app er dus uit alsof hij stuk was in plaats van
alsof je geen verbinding had. Dat is precies het verschil dat een mens wél
maakt en een blanco pagina niet.

Er staat nu een `try` omheen en een eigen scherm: "Even geen bereik", met de
uitleg dat de standen live opgehaald worden en dat je inzendingen veilig
staan. Nadrukkelijk een ander scherm dan `toonFout()`: daar is iets misgegaan,
hier is er gewoon niets om mee te praten.

**De fout die dat kostte, want hij is leerzaam.** Eerst zette ik er
`if (laadfout) { geenVerbinding(); return; }` neer, boven `bestaandeSessie()`.
Die regel staat op het hoogste niveau van de module en niet in een functie, dus
JavaScript gaf "Illegal return statement" — en daarmee brak het hele bestand,
op precies dezelfde manier als het probleem dat ik aan het oplossen was. De
suite viel meteen om op `#code` dat nooit verscheen. Het is nu een eigen
`else if`-tak, met die geschiedenis in een commentaarregel erboven.

Waarom er geen service worker komt staat in de overdracht bij "zet op
beginscherm": een oude stand tonen alsof hij klopt is erger dan een
foutmelding.

### Toegankelijkheid, gemeten in plaats van geschat

`test/toegankelijkheid.test.mjs` loopt over élk element met eigen tekst in
allebei de thema's en rekent de WCAG-contrastverhouding uit tegen de
achtergrond waar het écht op ligt — niet tegen de variabele die er in theorie
achter zit. Dat vond vier dingen die met het oog niet opvallen:

| | was | is |
|---|---|---|
| `--ink3` licht (de kleine labels) | 2.77 | 4.55 |
| `--ink3` donker | 3.36 | 4.61 |
| `--groen` licht, op zijn eigen tint | 4.42 | 4.54 |
| `--amber` licht | 3.27 | 4.51 |
| `.sessie.open i` ("!" op `--gedempt`) | 4.36 | 13.58 |

Alleen de tekstkleuren zijn verschoven, en steeds naar de lichtste waarde die
de grens haalt — zo blijft de rangorde tussen `--ink`, `--ink2` en `--ink3` zo
groot als hij kan zijn. De vlakken en randen eronder zijn achtergronden en
hoeven niets te halen; die staan nog op hun oorspronkelijke tint.

Dat laatste geval kwam uit mijn eigen fase 2-werk: het uitroepteken op de
weekendkaart, uitgerekend het teken dat je moet zien. Het heeft nu de volle
tekstkleur, en dat klopt ook inhoudelijk — het is de enige van de vier die om
aandacht vraagt.

Verder getest: elke knop haalt 44 pixels (de maat die Apple en Google allebei
aanhouden — de wisselknop in de merkbalk zat op 27), toetsenbordfocus geeft een
zichtbare rand, en de pagina zegt in welke taal hij staat.

Eén ding aan die test is de moeite van het onthouden waard: de focuscontrole
drukt een échte Tab en gebruikt geen `.focus()` vanuit script. `:focus-visible`
slaat alleen aan bij toetsenbordbediening, dus met een programmatische focus
faalde hij onterecht.

### Wat ik bewust niet heb gedaan: index.html opsplitsen

Dit stond in `ROUTEKAART.md` als fase 4, met het plan om de vier knip-blokken
uit `scripts/knipsel.mjs` echte modules te maken. Ik heb het nagemeten
voordat ik begon:

    primitieven   235 regels    0 verwijzingen naar S
    vragen        112 regels    1
    zoeken          4 regels    1
    optellen      479 regels   54

`primitieven` is inderdaad puur en zou zo te verplaatsen zijn. Maar `optellen`
— het grootste blok, en het blok waar het om gaat — hangt met 54 verwijzingen
aan de toestand van de app. Dat is geen module maken, dat is een verbouwing van
de state van de hele app, met 49 testbestanden die er tegelijk op leunen.

En alleen `primitieven` verplaatsen levert het slechtste van twee werelden op:
de app is dan geen één bestand meer (wat het hele ontwerp is — geen bouwstap,
geen bundel) én `knipsel.mjs` blijft alsnog nodig voor de andere drie.

Dus: niet gedaan, en de routekaart zegt nu waarom, met die telling erbij. Het
advies dat ik er zelf in schreef geldt nog steeds — doe dit als een fúnctie
moeilijk toe te voegen wordt, niet op een regelaantal. Dat moment is er nog
niet geweest: fase 1 tot en met 4 zijn er zonder gedoe in gekomen.

---

## De laatste ronde: vier dingen die alleen opvallen als je kijkt

Na fase 4 ben ik elk scherm langsgelopen met een volle poule (vier spelers,
zes gereden races) in allebei de thema's. Wat een test niet vangt maar een
mens wel:

**"Gemiddeld 78,0 punten, tegen 78,0 in Miami."** De terugblik zette het
zwaarste en het makkelijkste weekend naast elkaar, ook als ze precies gelijk
waren. Twee dezelfde getallen als tegenstelling presenteren is het soort gezag
waarmee een app onzin verkoopt — en het gebeurt juist aan het begin van een
seizoen, als er nog weinig verschil is. Die vergelijking valt nu weg als er
niets te vergelijken valt. Vastgelegd in `test/terugblik.test.mjs`.

**"Casper & Danny & Davy."** Bij een gedeelde weekendwinst werden de namen aan
elkaar geplakt met ampersands. Dat is geen Nederlands. Nu een gewone
opsomming: komma's, en "en" voor de laatste. Het staat los van
`weekendWinstTekst()`, die vanaf drie namen juist géén namen meer noemt — daar
past het niet op één regel, in de voet van het racescherm wel.

**Het profiel leidde met een deur die op slot zit.** Bovenaan stond
"uitloggen — kan nog niet: zonder gekoppeld mailadres is er geen weg terug",
en de knop die dat oplost stond eronder. Nu andersom: eerst wat je kunt doen,
dan wat er daarna mogelijk wordt.

**De beheerblokken op de poulepagina.** Vier blokken die alleen de poulebaas
ziet liepen naadloos door op de spelerslijst, en dan lijkt het alsof iedereen
aan de instellingen kan zitten. Nu onder één kop met een accentstreep, met de
regel erbij dat de rest van de poule dit niet ziet.

Geen van de vier is een storing; alle vier zijn ze het verschil tussen "werkt"
en "is af".


---

## Fase 0 staat live (21 september)

Gemerged en gedraaid zijn twee verschillende dingen, en bij fase 0 is dat
verschil het hele punt: de policies en de functies zitten in `schema.sql`, niet
in de app. Zolang dat bestand niet tegen de productiedatabase gedraaid was,
stond het gat gewoon nog open — hoe groen de CI ook stond.

Nagemeten op de echte database:

    fase 0 functies (hoort 4)                4 van 4
    leespolicies nog op iedereen (hoort 0)   0

En `pages build and deployment` is geslaagd op de merge van #82, dus de app die
bij die functies hoort staat er ook. App en database zijn allebei bij.

De controlevraag staat in `ROUTEKAART.md`. Hij is zo geschreven dat hij het ook
fóút kan zeggen — op een database van vóór fase 0 antwoordt hij `0 van 4` en
`4` — en dat is nagegaan door hem tegen een oude `schema.sql` uit de
git-geschiedenis te draaien. Een controle die altijd "ok" zegt bewijst niets.

### Wat hierbij het opletten waard was

De vijf spelers zonder account blijven werken, en dat is niet vanzelfsprekend.
Onder de nieuwe policies kan een speler met `user_id is null` zijn eigen rij
niet lezen op een toestel dat nog nergens lid van is. Dat het toch goed gaat
komt doordat binnenkomen sinds fase 0 langs `poule_ophalen()` loopt, en die
functie gaat als `security definer` langs RLS heen. Daarna claimen ze zichzelf
met `poule_claim_speler()`, en opslaan mag omdat `mag_voor_speler()` een speler
zonder account met opzet toelaat.

Precies de groep die bij een onzorgvuldige dichtzetting stilletjes
buitengesloten zou zijn — RLS geeft namelijk geen fout op een geblokkeerde
lees-actie, hij geeft gewoon niets terug.

---

## Sprintweekenden, en de tweedeling die eronder zat

Zes van de vierentwintig weekenden hebben een derde sessie. Dat lijkt een
tabje erbij, en dat was het niet — het was de laatste van de vier punten uit
groep 4 die nog open stond, en de enige die zonder streep of knop kon.

**Waarom hij zonder overgangsregeling kon.** De andere drie (contrair,
jokers, seizoenslaag) veranderen wat een punt waard is voor poules die nu al
lopen. De sprint niet: een poule kiest bij het aanmaken welke vragen ze stelt,
en die set gaat op slot zodra de eerste race gescoord is. Een lopende poule
heeft `sprint_top10` dus domweg niet in `pool_questions` staan en merkt er
niets van. Een poule die later wordt aangemaakt kan hem aanzetten.

**Wat het wél kostte.** De app was rond precies twee sessies gebouwd.
Veertien keer stond er ergens een variant van

    welk === 'quali' ? r.quali_result : r.race_result

en drie keer een handgeschreven `const dicht = { quali: ..., race: ... }`.
Dat tweede is het gevaarlijke: zo'n object zegt `undefined` over een sessie
die het niet kent, en `undefined` is niet dicht. Een sprint zou dus ná zijn
eigen deadline nog invulbaar zijn geweest, en dat merk je niet aan een
foutmelding maar aan iemand die zaterdagavond nog "voorspelt".

Dat is eerst in één tabel getrokken — `SESSIES`, met per sessie de naam, de
kolommen en de deadline — in een eigen commit zonder gedragsverandering. Pas
daarna kwam de sprint erbij als derde regel in die tabel. Wie een vierde
sessie wil toevoegen zet er een regel bij en voegt de kolommen toe aan
`schema.sql`; de rest van het bestand hoeft er niets van te weten.

**Drie dingen die niet vanzelf goed gingen:**

- **De sprint gaat vóór de kwalificatie.** Sprintkwalificatie op vrijdag,
  sprint zaterdagochtend, gewone kwalificatie zaterdagmiddag. `SESSIEVOLGORDE`
  staat daarom op `['sprint', 'quali', 'race']`. `openLijst()` sorteert
  bovendien op de klok en niet op die lijst, want de volgorde van de tabs en
  de vraag "wat sluit het eerst" zijn twee verschillende dingen.
- **`poule_antwoord_deadline()` in `schema.sql` had een `else`.** Er stond
  `case when sessie_van = 'quali' then r.deadline_quali else r.deadline_race
  end`. Elke sessie die geen `quali` was viel daarmee stilletjes op de
  race-deadline terug — een sprintantwoord zou tot zondagmiddag aangenomen
  zijn. Nu een drieweg-`case` met een eigen melding per sessie.
- **`heeftUitslag()`.** Op elf plekken stond `r.quali_result ||
  r.race_result` als "is dit weekend al gereden". De sprintuitslag komt
  zaterdagmiddag binnen, vóór de kwalificatie-uitslag, dus zo'n weekend zou
  een paar uur lang "nog niets gereden" heten terwijl er al punten op stonden.

**De weging zit in `SESSIES.sprint.weging`, niet in het puntenaantal van de
vraag.** Dezelfde top 10, dezelfde 5/3/1 per plek, maal 0,5. De losse vragen
eronder hangen aan hun eigen puntenaantal en worden niet nog eens geschaald.
En "maximaal per weekend" laat de sprint erbuiten (`weekendSom()`) maar noemt
hem er apart bij (`sprintSom()`) — anders staat het weekendmaximum achttien
van de vierentwintig weekenden te hoog. Die twee staan naast elkaar omdat het
preset-kaartje en de voet eronder het eerder niet eens waren: 227 tegen 202.

---

## Jokers, en waarom de regel in de database staat

Vijf per seizoen. Je legt er een op een weekend en dat weekend telt dubbel.
De laatste van de vier punten uit groep 4 die geen overgangsregeling kon
ontwijken: de sprint kon dat wel, want een poule kiest zijn vragen bij het
aanmaken en een lopende poule krijgt `sprint_top10` domweg niet. Een joker is
geen vraag maar een regel over de telling zelf, dus die moest de streep van
`autofill_vanaf` overnemen: `pools.jokers_vanaf` bewaart wanneer hij aanging,
en een weekend dat toen al liep telt niet mee.

**Per weekend en niet per vraag.** `ROUTEKAART.md` zei "niet twee keer op
dezelfde vraag", en dat was bedoeld om te voorkomen dat iedereen zijn jokers
automatisch op de race-top-10 legt. Met één joker per weekend bestaat dat
probleem niet: je kiest wélk weekend, en dat ís de keuze. Het scheelt ook een
sterretje bij elke puntenregel in de app — de verdubbeling staat op één plek,
in `scoreWeekend()`, en komt daardoor vanzelf terecht in de stand, de
weekendwinst, de seizoensgrafiek en de terugblik zonder dat die vier hem apart
hoeven te kennen.

**De regel staat in `schema.sql`, niet in het scherm.** Trigger
`jokers_bewaken` weigert een joker op een weekend dat al begonnen is, weigert
hem net zo goed weg te halen, weigert de zesde, en weigert er een in een poule
waar de regel uitstaat. Dat is naast de deadline op `answers` de tweede regel
die hard in de database zit, en om precies dezelfde reden: een joker die je
achteraf mag verzetten is geen keuze maar een knop om de uitslag mee te
herschrijven. De knoppen in de app verdwijnen ook, maar dat is de beleefde
versie, niet het slot.

**Het ding dat bijna misging: een cascade is geen speler die van gedachten
verandert.** De eerste versie van de trigger weigerde élke delete op een
begonnen weekend. Dat betekende dat `leegmaken.sql` vastliep, en erger: dat
"verwijder mijn account" zou stranden op een joker van drie races geleden. De
speler kon zijn eigen gegevens dan niet meer weggooien, en dat is precies het
soort deur dat niet op slot hoort te zitten. De uitzondering staat er nu als

    if tg_op = 'DELETE' and pg_trigger_depth() > 1 then return old; end if;

`pg_trigger_depth()` is 1 als de app zelf schrijft en hoger zodra een andere
trigger ons aanroept — en een `on delete cascade` is zo'n trigger. Dat is
nagegaan door de regel tijdelijk weg te halen: `test/jokers.test.sql` zakt dan
op precies de foutmelding die de accountverwijdering geblokkeerd zou hebben.

`leegmaken.sql` doet een rechtstreekse `delete from public.jokers` en valt dus
niet onder die uitzondering. Daar staat de trigger één regel lang uit, met de
reden erbij: die regel is er voor spelers, niet voor de beheerder die de boel
opruimt.

---

## Terugbladeren naar een vorig seizoen

`ROUTEKAART.md` zei hierover: "nu bouwen betekent gokken hoe een archief eruit
moet zien voordat er iets te archiveren valt". Dat bezwaar klopte, en het is
opgelost door geen archief te bouwen.

De gegevens stonden er namelijk al. Elke race draagt zijn `season` en elk
antwoord hangt aan een race, dus een vorig seizoen ging nergens heen — het werd
weggefilterd bij het ophalen, met `.eq('season', …)`. Eén regel.

Wat er nu staat:

- De kalender wordt opgehaald met `.lte('season', pouleSeizoen())`: alles tot
  en met het seizoen dat de poule speelt. Dat groeit met 24 rijen per jaar.
  Wordt dat ooit te veel, dan kan `poule_ophalen()` erbij zeggen in welke
  seizoenen deze poule iets heeft staan en filtert die regel daarop.
- `S.alleRaces` is wat er geladen is, `S.races` is de snede waar je naar kijkt.
  De rest van het bestand loopt nog steeds over `S.races` — de stand, de
  grafiek, de terugblik en de duels hoeven van het terugbladeren niets te
  weten.
- `pouleSeizoen()` is het seizoen dat de poule speelt, `seizoen()` het seizoen
  dat je bekijkt. Die twee waren eerst hetzelfde; het verschil is de hele
  functie.

Drie dingen die aandacht kostten:

**De keuzelijst hoort in de pagina en niet in de kop.** Op een telefoon staat
`.kop` op `display:none` — daar heeft elke pagina zijn eigen `.smalkop`. Een
seizoenskiezer in die kop zou op precies het apparaat waar de app voor gemaakt
is onzichtbaar zijn. Hij staat nu boven de kalender en boven de stand.

**`kiesSeizoen()` raakt `S.race` niet aan.** De eerste versie zette hem op
null, want bij het wisselen van seizoen hoort een open racescherm te sluiten.
Maar `laad()` roept `kiesSeizoen()` aan, en `laad()` draait ook direct na het
opslaan van een voorspelling — terwijl je nog op dat scherm staat. Het sluiten
doet nu de knop zelf.

**De vragenset gaat mee en blijft op slot.** Een nieuw seizoen is een
natuurlijk moment om de vragen te herzien, en toch kan het niet:
`pool_questions` kent geen seizoen, dus een andere set zou de stand van vorig
jaar met terugwerkende kracht veranderen. Wie dat ooit wél wil, weet nu de weg:
een `season`-kolom op `pool_questions`, en `vraagActief()` het seizoen van de
race meegeven in plaats van dat van de poule. Dat raakt `scoreTab()` en alles
eronder, dus het is geen kolom maar een verbouwing — en daarom staat er nu
"maak een nieuwe poule aan" in `BEDIENING.md` §6c.

---

## De seizoenslaag

Vier vragen die je vóór de eerste race invult en die pas aan het eind van het
jaar gescoord worden: wereldkampioen (50), constructeurstitel (40), aantal
verschillende racewinnaars (30), welk team vierde wordt (30). Samen 150 punten,
ongeveer zes races aan gewicht.

**Ze konden de overgangsregeling ontwijken, net als de sprint.** Het zijn
vragen, en een poule kiest zijn vragen bij het aanmaken; de set gaat op slot
zodra de eerste race gescoord is. Een poule die nu loopt heeft ze dus niet in
`pool_questions` staan en merkt er niets van. Dat is de reden dat dit kon en de
contrair-multiplier nog steeds niet: die is geen vraag maar een regel over de
telling zelf.

**Ze hangen aan ronde 1, en dat is geen truc.** De antwoorden gaan in `answers`
met de `race_id` van de eerste race van het seizoen. Dat lijkt een plek zoeken
voor iets wat nergens hoort, maar het is precies de deadline die ze nodig
hebben: je vult ze in voordat er iets gereden is. `poule_antwoord_deadline()`
heeft daarvoor een eigen tak —

    when 'seizoen' then least(r.deadline_sprint, r.deadline_quali, r.deadline_race)

— en dus de vroegste sessie van dat weekend, niet de race. Zonder die tak
zouden ze op de race-deadline vallen en kon je de wereldkampioen nog kiezen
terwijl de eerste kwalificatie liep. Dat staat vast in
`test/schema-gedrag.test.sql` §10.

**De uitslag komt uit de races.** `wkStand()` telt het echte WK-puntenschema op
over alle races van het seizoen — 25-18-15-12-10-8-6-4-2-1 voor een race en
8-7-6-5-4-3-2-1 voor een sprint — en groepeert dat per coureur en per team. De
teamindeling komt uit de deelnemerslijsten van diezelfde races. Daaruit rollen
de kampioen, de constructeurstitel en het vierde team. Het aantal verschillende
winnaars is een `Set` over `race_result[0]`.

Dat sprintpunten meetellen is geen detail: op een seizoen met zes sprints gaat
het om 48 punten per coureur, meer dan een racezege, en een kampioenschap dat
ze weglaat geeft gewoon het verkeerde antwoord.

**Twee dingen die de telling raken:**

- **Gescoord wordt er pas als het seizoen erop zit** (`seizoenKlaar()`: elke
  race heeft een uitslag of is afgelast). Een halve WK-stand is geen kampioen,
  en een tussenstand zou suggereren dat het al vastligt. Tot die tijd staat er
  een streepje bij elke vraag.
- **Alleen in de volledige stand.** `standRijen(tot)` wordt ook gebruikt om de
  stand van vóór een weekend na te rekenen, voor de pijlen omhoog en omlaag.
  Een eindstand hoort daar niet in: dat zou de pijlen van het laatste weekend
  laten slaan op punten die niets met dat weekend te maken hebben. Vandaar de
  `tot === Infinity`.

**Het aanmaakscherm telt nu in drie bakjes.** "Maximaal per weekend" gaat over
één weekend; de sprint komt op zes weekenden langs en de seizoenslaag één keer
per jaar. Alle drie bij elkaar optellen zou een preset laten beloven wat hij
niet elk weekend geeft. `weekendSom()`, `sprintSom()` en `seizoenSom()` delen
ze op aan de hand van `questions.sessie`, zodat er maar één plek is waar dat
onderscheid staat.

**Waarom hier geen keuzeblad zit.** De rest van de app laat je een coureur
kiezen via een blad dat je openklikt — dat is er omdat een lijst van twaalf
coureurs bij elke vraag het racescherm onbruikbaar lang maakte. Deze vier
vragen zie je één keer per jaar, en dan is een gewone `<select>` korter,
toegankelijker en sneller.

---

## Een seintje op je telefoon

Push stond op de lijst met "bewust niet gebouwd", en het bezwaar was de service
worker: zodra die verzoeken onderschept kan hij een oude versie of een oude
stand serveren terwijl de speler denkt dat hij kijkt naar hoe het nú staat. Een
verkeerde stand die eruitziet als de goede is erger dan een foutmelding.

Dat bezwaar is niet genegeerd maar weggenomen. **`sw.js` heeft geen
`fetch`-handler en cachet niets.** Hij luistert naar `push` en naar
`notificationclick`, en verder niets. `test/meldingen.test.mjs` leest het
bestand en zakt als daar ooit een fetch-handler in terechtkomt — dat is precies
het soort regel die iemand er ooit "even" bij zet.

### Drie stukken, en waarom ze los staan

**`scripts/push.mjs`** — het protocol. Web push is drie RFC's: 8188 voor het
`aes128gcm`-formaat, 8291 voor hoe je de sleutel afleidt uit een abonnement, en
8292 voor VAPID. Geen pakket, om dezelfde reden als de rest van de sync: die
draait op een runner zonder `npm install`, en één pakket erbij haalt die keuze
onderuit. Node's ingebouwde `crypto` heeft alles wat nodig is —
`createECDH`, `hkdfSync`, `createCipheriv('aes-128-gcm')` en `sign` met
`dsaEncoding: 'ieee-p1363'` (dat laatste is niet optioneel: een JWT-handtekening
is r‖s als kale bytes, en Node geeft standaard de DER-verpakking die een
pushdienst weigert).

**`scripts/herinneringen.mjs`** — de regel wie een seintje krijgt, als functie
zonder netwerk erin. Een melding te veel is vervelend, één te weinig maakt de
functie zinloos, en allebei merk je pas op iemands telefoon. Als losse functie
is het na te rekenen:

- hooguit één per toestel per ronde, over de sessie die het eerst dichtgaat;
- alleen binnen drie uur voor de deadline (de sync draait per uur, dus elke
  deadline valt minstens één keer in dat venster);
- alleen als die poule die vraag stelt en die speler nog niets invulde;
- niet twee keer dezelfde: `push_abonnementen.laatst` houdt de laatste tag bij.

**`sw.js` en het blok onder Profiel** — het scherm. Drie toestanden: niet
aangeboden (geen `VAPID_PUBLIEK`), geweigerd (met uitleg en een verwijzing naar
het agenda-abonnement), of aan.

### Nagerekend in plaats van vertrouwd

`test/push.test.mjs` draait de testvectoren uit RFC 8291 Appendix A en RFC 8292
§2.4. Dat is het hele punt van die vectoren: de versleutelde uitkomst ligt
byte-voor-byte vast bij een gegeven sleutel en zout, dus een fout in de
afleiding zakt hier en niet pas op een telefoon die stil blijft. De
VAPID-handtekening is niet deterministisch (ECDSA gebruikt een willekeurig
getal), dus daar wordt gecontroleerd wat wél vastligt: de kop, de eisen, en dat
de handtekening klopt met de publieke sleutel die meegaat — plus dat hij níét
klopt met een andere sleutel, want anders bewijst die controle niets.

Twee tests in deze map starten dus geen browser. Dat is nieuw en het klopt:
`draai-alles.mjs` draait elk `*.test.mjs`-bestand met Node, en wat hier kapot
kan gaan is rekenwerk.

### Wat er uit blijft staan tot iemand het inricht

`VAPID_PUBLIEK` staat leeg in `index.html` en `VAPID_PRIVE` bestaat niet als
secret. Zolang dat zo is biedt de app niets aan en stuurt de sync niets — geen
foutmelding, geen lege log-regel, niets. `node scripts/push-sleutels.mjs` maakt
een paar en zegt waar de twee helften heen moeten. De privésleutel hoort
nergens anders dan in de repository-secrets: wie hem heeft kan meldingen
namens deze app versturen.

### Wat dit niet oplost

Het agenda-abonnement blijft staan en is niet vervangen. Het werkt zonder
meldingsrecht, zonder sleutels, zonder dat er ergens een lijst met toestellen
ligt, en op elk apparaat. Push kan één ding dat de agenda niet kan: kijken of
jíj nog iets open hebt staan. Dat is de hele meerwaarde, en het is genoeg —
maar het is geen reden om het andere weg te halen.

---

## De contrair-multiplier, en waarom hij niet op de top 10 zit

Het laatste punt uit groep 4. Het probleem: als iedereen bij "wie wint"
dezelfde naam invult, maakt die vraag nul verschil in de stand. Iedereen krijgt
hetzelfde, of iedereen krijgt niets. De vraag kost ruimte op het scherm en
levert geen spanning op.

De formule stond al in `ROUTEKAART.md`: `min(1 + (1 - aandeel), 2.0)`, waarbij
`aandeel` het deel van de poule is dat hetzelfde antwoordde. Iedereen hetzelfde
is 1,0; in je eentje goed in een poule van vier is 1,8.

**Alleen de losse vragen.** Dat is de enige plek waar het ontwerp afwijkt van
wat er in de routekaart stond, en het is een bewuste keuze. Bij een top 10 zou
je per plek moeten uitrekenen hoe zeldzaam je was, en dan is niet meer na te
vertellen waar een getal vandaan komt. Juist een puntentelling die je niet kunt
naretellen sloopt het vertrouwen in een poule — dat is dezelfde afweging als
bij `max(0, 5 - 2 * afstand)` in plaats van 10/1. De teamgenoot-duels vallen er
om dezelfde reden buiten.

**Afgerond op één decimaal, en dat is geen slordigheid.** De eerste versie
rekende met de kale breuk en toonde `toFixed(1)`. Op een poule van vier gaf dat
"×1,8" naast een getal dat uit 1,75 kwam — precies het soort ding waar iemand
met een rekenmachine op stuit en waardoor hij de rest ook niet meer gelooft.
De afronding zit nu in `contrairVoor()` zelf, dus het getal op het scherm is
het getal waarmee gerekend is.

**Het staat altijd bij de vraag.** `contrairNoot()` zet er "×1,5 (2 van de 4
zeiden dit)" achter. Zonder die regel is een vraag die ineens 38 punten
oplevert in plaats van 25 gewoon een fout.

**Vier momenten, één patroon.** `autofill_vanaf`, `jokers_vanaf`,
`contrair_vanaf` en het doorschuiven van `season` staan nu naast elkaar op de
poulepagina, en ze hebben allemaal dezelfde vorm: een moment in plaats van een
vinkje, en wat vóór dat moment gereden is verandert niet. Dat is met opzet één
patroon geworden — wie er een vijfde bij bouwt weet hoe het hoort.

**Wat het niet is.** Er zit geen bescherming in tegen een poule die de regel
halverwege aan- en uitzet om een uitkomst te sturen. Die staat er ook niet bij
de andere drie. Het is een vriendenpoule en de poulebaas kan sowieso de
vragenset zien; de verdediging daartegen is dat iedereen ziet wanneer het
aanging, niet dat het niet kan.

---

## Je seizoen delen, zonder de deur van fase 0 weer open te zetten

Een publiek profiel stond op de lijst met "bewust niet gebouwd", en het bezwaar
was scherp: fase 0 heeft er werk van gemaakt dat je alleen ziet wat bij jouw
poule hoort, en een publieke pagina die een poule uitleest draait dat terug.

Dus werkt het andersom. **Er gaat geen enkel leesrecht open.**

Je eigen app rekent je cijfers uit — met `standRijen()`, `scoreWeekend()` en
`scoreLijst()`, dezelfde functies die de stand tekenen — en legt het resultaat
als één blokje jsonb op je eigen rij in `pool_members`. De publieke pagina
leest alleen dat blokje, via `publiek_profiel(code)`: een `security
definer`-functie met precies één `select` erin die precies één kolom
teruggeeft. Geen join, geen naam uit `pool_members`, geen poule, geen
medespelers, geen antwoorden.

Dat lost meteen een tweede probleem op dat niet in het bezwaar stond: er is nog
steeds maar één plek waar de punten uitgerekend worden. Een profielpagina die
de score in PL/pgSQL nabouwt zou binnen een half jaar iets anders zeggen dan de
stand, en dan geloof je geen van beide meer.

### Wat erin gaat, en waarom zo weinig

    { naam, seizoen, punten, plek, spelers, gereden, races, beste, exact, bijgewerkt }

Je naam, je getallen, en "van 6 spelers" zonder te zeggen wie die vijf anderen
zijn of hoe de poule heet. Dat is van hen, niet van jou. `publiek-profiel.test.mjs`
controleert dat ook echt: de poulenaam, de poulecode en de naam van een
medespeler mogen nergens in de momentopname of op de pagina voorkomen.

### De kolomgrens op pool_members

`profiel_code` is de link naar je pagina, en die deel je zelf of niet — ook
niet met je medespelers. RLS werkt per rij en kan dat onderscheid niet maken.
Een grant per kolom wel:

    revoke select on public.pool_members from anon, authenticated;
    grant select (member_id, pool_id, display_name, user_id, created_at)
      on public.pool_members to anon, authenticated;

Dat is de enige tabel in dit schema met zo'n grens. Twee gevolgen om te
onthouden:

- **Je eigen code krijg je gewoon te zien.** `poule_ophalen()` geeft
  `profiel_code` en `profiel` mee voor de rijen die aan jouw account hangen, en
  die functie is `security definer` en gaat dus langs de grants heen.
- **`.select()` zonder kolommen werkt niet meer op deze tabel.** PostgREST
  vertaalt dat naar `select *`, en dan struikelt hij over `profiel_code`. Bij
  het losmaken van een speler staat daarom `.select('member_id')`. Wie hier
  ooit een `select *` neerzet krijgt "permission denied for column" en weet nu
  waarom.

### Hoe vers de pagina is

`misschienSnapshot()` draait aan het eind van `render()`, hooguit één keer per
minuut, en `ververSnapshot()` schrijft alleen als er echt een getal veranderd
is. Anders zou elke klik een rij wegschrijven. Gevolg: de pagina is zo vers als
jouw laatste bezoek, en dat staat er onderaan bij. Dat is eerlijker dan doen
alsof hij live is.

### Wat het niet is

Geen profiel over meerdere poules heen, en geen profiel dat je kunt opzoeken.
Er is geen lijst, geen zoekfunctie en geen naam in de url — alleen een
willekeurige code van zes tekens uit een alfabet zonder verwarrende letters. Wie
de link niet heeft komt er niet, en wie de link kwijtraakt maakt een nieuwe aan;
de oude komt dan nergens meer uit.

---

## Nederlands en Engels

Dit stond in ROUTEKAART.md als het duurste punt van fase 5, en het bezwaar was
scherp: *"de tekst zit niet in een sleutel-waardelijst maar in de
HTML-sjablonen. Dat is een vertaalslag én een verbouwing."* Dat eerste klopte,
het tweede niet — omdat de tekst er niet uit hóéft.

### De Nederlandse zin is de sleutel

```js
function T(nl, vars) {
  const uit = (TAAL === 'en' && ENGELS[nl]) || nl;
  return vars
    ? uit.replace(/\{(\w+)\}/g, (heel, naam) => naam in vars ? String(vars[naam]) : heel)
    : uit;
}
```

Elf regels, en daar volgt de rest uit:

- **Geen tweede naamgeving.** Er is geen `wis_alles_knop` die iemand over een
  half jaar moet terugzoeken. In het sjabloon staat `T('Wis alles')`, en dat
  leest als de knop die het is.
- **Een gat valt terug, niet om.** Een zin die niet in `ENGELS` staat komt er
  in het Nederlands uit. Het slechtste geval is één Nederlandse zin tussen het
  Engels: lelijk, zichtbaar, en daarmee repareerbaar. Geen lege knop en geen
  `[missing.key.42]`.
- **De bestaande tests waren het vangnet.** De achtenvijftig testbestanden die
  er stonden kijken allemaal naar de Nederlandse tekst. Die tekst veranderde
  niet, dus ze bewaakten de hele omzetting zonder dat er één regel aan
  veranderd hoefde te worden. Bij een omzetting van vierhonderd zinnen is dat
  het verschil tussen doen en niet doen.

`vars` is er voor de zinnen met een getal of een naam erin. Zonder dat zou je
elke zin in stukjes moeten hakken, en in het Engels staat het getal soms ergens
anders: `'{n} punten'` wordt `'{n} points'`, maar `'nog {over} van je {totaal}
jokers'` wordt `'{over} of your {totaal} jokers left'`. Dezelfde plaatshouders,
andere volgorde.

### Welke taal je krijgt

`beginTaal()` kijkt eerst naar `poule:taal` in localStorage. Staat daar niets,
dan beslist `navigator.languages`: begint die met `nl`, dan Nederlands, anders
Engels. Kies je zelf — de knop rechtsboven op het beginscherm, of het blok
"taal" onder Profiel — dan wordt dat opgeslagen en wint het voortaan.

Twee plekken voor één knop, en dat is geen slordigheid: wie eenmaal in een
poule zit ziet het beginscherm nooit meer.

### Getallen en datums zijn ook tekst

De valkuil bij een vertaling is dat je alleen de zinnen ziet. Drie dingen
staan er op het scherm die geen zin zijn en toch bij de taal horen:

- **Het decimaalteken.** `komma()` gaf altijd `78,0`, en dat leest in het
  Engels als achtenzeventigduizend. Nu hangt het scheidingsteken aan `TAAL`.
  De enige plek waar een decimaal op het scherm komt is de
  contrair-vermenigvuldiger, en daar staat de controle dan ook:
  `contrair.test.mjs` kijkt of er `×1.8` staat en niet `×1,8`. Een controle op
  een scherm zonder decimalen zou altijd slagen en niets bewaken.
- **De datumnotatie.** `sluitTekst()` en `datumKort()` stonden vast op
  `nl-NL`. Nu kiest `streek()` de locale. Bewust `en-GB` en niet `en-US`: dit
  is een Europese sport op een 24-uursklok, en "2:00 pm" bij een kwalificatie
  helpt hier niemand.
- **De afkortingen op de aftelklok.** `3d 4u` is Nederlands; een uur is een
  hour. `d` en `m` vallen toevallig samen, en daarom staan ze in
  `test/talen.test.mjs` in de lijst van zinnen die in beide talen hetzelfde
  mogen zijn — anders zou de controle op kopieerfouten erover struikelen.

### De melding op je telefoon is de uitzondering

Eén stuk tekst kan niet uit `ENGELS` komen: de push-herinnering. Die wordt
opgesteld door `scripts/herinneringen.mjs` in een GitHub-runner, en daar is
geen browser, geen `TAAL` en geen localStorage. De enige plek waar de keuze
dan kan staan is de database, dus staat er een kolom `taal` op
`push_abonnementen`.

Per abonnement en niet per speler, want een abonnement is een toestel: je
telefoon op Engels en je laptop op Nederlands is een gewoon geval, en de twee
rijen weten het elk voor zichzelf.

`pushAanzetten()` schrijft `TAAL` mee bij het aanmelden, en `zetTaal()` roept
`pushTaalBijwerken()` aan — bewust zonder `await` en zonder foutmelding. Van
taal wisselen mag nooit blijven hangen op een netwerkverzoek, en het ergste
wat er misgaat is één herinnering in de vorige taal.

De woordenlijst aan die kant is geen tweede kopie van `ENGELS` maar zeven
zinnen in `WOORDEN`, want daar gaat de hele melding over. Alles wat geen `'en'`
is valt terug op Nederlands, dus een abonnement uit de tijd vóór deze kolom
werkt gewoon door.

### Wat er níét vertaald is, met reden

- **De code zelf.** Functienamen, variabelen en commentaar blijven Nederlands.
  Dat is de taal waarin over deze app nagedacht is; het vertalen zou de code
  veranderen zonder dat één gebruiker er iets van merkt.
- **Wat uit de database komt.** Poulenamen typt iemand zelf in, racenamen komen
  van OpenF1. Die staan er zoals ze er staan — ook in de melding: daar staat
  "Suzuka: qualifying closes in 2 hours".
- **De merknaam en de twee taalnamen.** De merknaam blijft staan zoals hij is
  (inmiddels "Predict the Race"), en de
  knoppen "Nederlands" en "English" staan met opzet elk in hun eigen taal —
  anders kan wie de verkeerde taal te zien krijgt de juiste niet herkennen.

### Hoe dit heel blijft

`test/talen.test.mjs` doet twee dingen die je met de hand fout doet.

Het eerste is de woordenlijst zelf: geen dubbele sleutel (de tweede zou de
eerste stilletjes overschrijven), geen lege kant, en elke `{plaatshouder}` in
het Nederlands ook in het Engels — een `{n}` die in de vertaling `{count}` gaat
heten belandt letterlijk als `{count}` op het scherm. De lijst wordt daarvoor
niet met een regex gelezen maar als JavaScript geïmporteerd, want de lijst kent
drie schrijfwijzen en elke regex die dat aankan mist stilzwijgend een vierde.
En andersom: elke sleutel moet ook echt ergens in de code staan. Een sleutel
die nergens voorkomt is blijven hangen nadat de zin veranderde, of er staat een
typefout in de `T()`-aanroep die hem nooit vindt — allebei stil, allebei zo
zichtbaar.

Het tweede is het omgekeerde, en dat is de belangrijkste: **staat er nog
zichtbare tekst buiten `T()` om?** De test gumt de woordenlijst weg, gumt elke
`T(...)`-aanroep weg, gumt elke `${...}` weg die geen geneste template bevat,
en kijkt wat er dan nog aan tekst tussen twee tags staat. Op de merknaam en de
twee taalnamen na hoort dat leeg te zijn. Die check betrapt het nieuwe
schermpje dat iemand over een jaar toevoegt en waarvan de tekst rechtstreeks in
het sjabloon staat.

Beide controles zijn nagelopen op of ze ook echt afgaan: met een dubbele
sleutel erin valt de eerste om, en met één `T()` weggehaald noemt de tweede de
regel en de zin. Hetzelfde geldt voor de klok en de kalender: met `streek()`
weer vastgezet op `nl-NL` zakken de twee controles die daarover gaan.

Waar die sweep niet komt is een tekenreeks die nergens tussen twee tags staat
— `knop.textContent = 'Bezig...'` bijvoorbeeld. Die zijn met een aparte
leesronde over álle string-literals opgespoord, met de hand nagelopen en
gerepareerd. Dat is geen controle die in een test past: hij levert een paar
honderd regels op waarvan de meeste CSS-klassen en element-id's zijn.

---

## De controletabel was zelf niet gecontroleerd

Onderaan `schema.sql` staat een tabel die zegt hoe je database ervoor staat.
Danny draaide hem op de productiedatabase en er stonden drie dingen in die
verkeerd lazen. Geen van drieën was een datafout — het waren regels die niet
waren meegegroeid met de app.

| regel | stond er | hoort er te staan |
|---|---|---|
| vragen in de lijst | `14` | `ok` |
| punten Simpel / Klassiek / Gevorderd | `100 / 145 / 377` | `100 / 145 / 202` |
| handmatig ingevulde uitslagen | `0` | het echte aantal |

**De vragenlijst** werd vergeleken met negen. Er staan er veertien sinds de
sprint en de seizoenslaag erbij kwamen, dus hij liet het aantal zien in plaats
van "ok" — wat leest als een waarschuwing terwijl er niets aan de hand is. Hij
kijkt nu naar de namen die de presets in `index.html` gebruiken. Een telling
zegt "ok" ook als er één ontbreekt en er een andere bij staat.

**De presets** telden álle vragen bij elkaar op. Dat gaf 377: de 202 van een
gewoon weekend, plus de sprint (25) en de seizoenslaag (150). Precies het
getal dat de app bewust nooit toont, want de sprint komt op zes van de
vierentwintig weekenden langs en de seizoenslaag één keer per jaar. De
controletabel splitst ze nu net als `weekendSom()` dat doet.

**Handmatig ingevuld** keek naar `quali_handmatig or race_handmatig`. Er zijn
er zeven: daar kwamen sprint, snelste ronde, snelste pitstop, safety cars en
rode vlag bij. Een met de hand gezette sprintuitslag telde dus als nul —
en dit is nou juist de regel die hoort te zeggen "hier heeft iemand
ingegrepen".

### Waarom het een view is geworden

Een controle die stilletjes veroudert is erger dan geen controle: hij laat je
zoeken naar een probleem dat er niet is, en hij zwijgt over een probleem dat er
wel is. De reden dat dit kon gebeuren is dat het een losse `select` onderaan
een bestand was — je kreeg hem alleen te zien door het hele schema te draaien,
en niets kon hem nalopen.

Nu is het `public.poule_controle`. Dat scheelt twee dingen. Je kunt hem op elk
moment opvragen met `select * from poule_controle;` in plaats van `schema.sql`
opnieuw te moeten uitvoeren. En `test/controle.test.sql` kan hem bevragen: die
haalt een vraag weg en kijkt of hij klaagt, en zet alle zeven handmatig-vlaggen
één voor één aan om te zien of ze elk apart meegeteld worden. Dat laatste is
nagelopen op of het afgaat — met de oude twee-vlaggen-telling terug zakt de
test op `sprint_handmatig`.

Met opzet géén `grant`: de app vraagt deze view nooit op, en "hoeveel poules en
spelers zijn er" is precies het soort overzicht dat fase 0 heeft dichtgezet.
De test controleert dat `anon` en `authenticated` er niet bij kunnen.

---

## De seizoenslaag halverwege het seizoen

Danny liet een scherm zien van een poule die al veertien races onderweg was:
vier seizoensvragen, alle vier leeg, geen invoerveld, en erboven het woord
**"ingevuld"**. Twee fouten in één blok.

### De regel was te grof

De streep gold per seizoen: vóór de eerste race mag alles, daarna niets meer.
Dat is precies goed voor wie op tijd is, en het sluit iedereen buiten die
halverwege instapt. Die heeft de gemiste races al als achterstand; er dan ook
nog eens honderdvijftig punten bij optellen die hij onmogelijk kon halen is een
tweede straf voor hetzelfde.

De streep geldt nu **per antwoord**:

| wanneer | invullen | veranderen | weghalen |
|---|---|---|---|
| vóór de eerste race | ja | ja | ja |
| seizoen loopt | ja, als je nog niets had | nee | nee |
| seizoen erop | nee | nee | nee |

Eén schot, wanneer je ook binnenkomt. `seizoenVraagOpen(id)` in `index.html`
en de tak voor `'seizoen'` in `poule_antwoord_deadline()` zeggen hetzelfde; wie
er één verandert moet de andere mee.

**Wat dit niet oplost, en met opzet niet:** wie in ronde 20 de kampioen
aanwijst weet meer dan wie dat in ronde 1 deed. Dat is een echte scheefheid.
Voor een vriendenpoule weegt "mag ik wel meedoen" zwaarder, en dat is een keuze
en geen vergissing.

### Het gat dat erbij hoorde

De trigger stond op `before insert or update`. Wat je niet mocht wijzigen kon
je dus wél verwijderen en opnieuw invoeren. Zolang alles op één harde streep
stond viel dat niet op — na de start werd een insert net zo goed geweigerd.
Zodra invullen ná de start mag, wordt het een werkend lek.

De trigger staat nu ook op `delete`, met dezelfde cascade-uitzondering als bij
de jokers (`pg_trigger_depth() > 1`): gaat de poule of de speler weg, dan horen
de antwoorden mee. Zonder die uitzondering zou "verwijder mijn account"
stranden op een antwoord dat vastligt, en dat is geen regel maar een val.

`leegmaken.sql` zet de trigger er tijdelijk uit, net als bij de jokers — dat
bestand is voor de beheerder, niet voor een speler.

En de controleregel erover is meegegaan. Die keek of er een trigger met die
naam stond, en zei dus "ok" over een half dichte deur: `insert or update` ziet
er in `pg_trigger` net zo uit als `insert or update or delete`. Hij leest nu
het bitmasker (`tgtype & 4/8/16`) en meldt **"ZONDER DELETE — draai schema.sql
opnieuw"** als er een van de drie ontbreekt. Dat is de enige manier waarop je
aan een draaiende database ziet of deze fix er al in zit — en precies het geval
waar Danny in zat toen hij de tabel liet zien: alles op ok, met het gat nog
open.

### En het woord "ingevuld"

De kop van het blok was `open ? ... : uit ? ... : 'ingevuld'`. Die laatste tak
kende maar één geval, dus met niets ingevuld stond er "ingevuld". Nu telt hij
wat er nog openstaat en zegt hij "nog 2 in te vullen · het seizoen loopt al",
met de waarschuwing erbij dat wat je nu kiest meteen vastligt.

### Waar het getest wordt

`test/seizoenslaag.test.sql` (nieuw, 11 controles) legt de hele tabel hierboven
vast, inclusief het delete-gat en de cascade. `test/seizoenslaag.test.mjs` kreeg
er een §4b bij: één antwoord uit de nabootsing halen zet precies de toestand
van een late instapper neer, en dan hoort dat ene veld terug te komen terwijl
de andere drie dicht blijven.

De nabootsing dwingt geen deadlines af, dus de browsertest toetst de regel van
de app en de SQL-test die van de database. Dat is geen dubbelop: de app bepaalt
wat je ziet, de database bepaalt wat er kan — en wie de anon key uit de
broncode plukt komt om het scherm heen, niet om een trigger.

---

## De jokerbalk op een breed scherm

Uit hetzelfde bericht: op desktop stond de jokerbalk als een kolom van zestig
pixels met één woord per regel, acht regels hoog.

```css
.knop{ ... width:100%}                        /* een knop pakt normaal de rij */
.jokerregel .knop{flex:none; ...}             /* en krimpt hier niet mee      */
```

Samen betekent dat "geef mij alles en krimp niet". De knop eiste 100% van de
rij op, de tekst ernaast werd tot zijn langste woord geknepen. Op een telefoon
viel het niet op omdat de tekst daar tóch afbreekt; zodra er ruimte is wordt
het meteen zichtbaar. Eén woord — `width:auto` — plus `flex:1;min-width:0` op
de label ernaast, en de tekst krijgt wat er overblijft.

De regressietest in `test/jokers.test.mjs` meet en vergelijkt geen plaatje: een
schermafdruk zou op elke lettertypewijziging afgaan. Wat gemeten wordt is de
verhouding — vult de tekst de ruimte naast de knop? — en dat is de enige maat
die niet meebeweegt met de breedte van het scherm. Op 1100px staat de app in
twee kolommen en is de rechterkolom van zichzelf smal; een vast aantal regels
zou daar niets zeggen.

Let op de `maat.ruimte > 40` in die test. Die stond er eerst niet, en toen bleek
de controle leeg te lopen: zonder de fix komt `ruimte` negatief uit en klopt
"label >= ruimte" ook op nul. Er moet eerst rúímte zijn. Nagelopen op of hij
afgaat — met `width:auto` weggehaald zakken alle vier de breedtes én de
regeltelling.

---

## Het jokerpaneel

Danny stuurde een ontwerp: een paneel met een schijf met een ster, een kop
**JOKER: ACTIEF**, daaronder één zin die zegt wat het doet, en een knop ernaast.
Met de vraag of die bovenrand duidelijker kon.

Wat er stond was één regel kleine hoofdletters — `je joker ligt hier · dit
weekend telt dubbel` — met een rand van één pixel op `--amber-rand`, en dat is
40% dekking. Het verschil tussen "er ligt een joker" en "er ligt er geen" was
een grijstint die je moest zoeken, op het paneel dat juist het hardst om
aandacht mag vragen: het verdubbelt je weekend.

Nu: twee pixels, en `--groen-sterk` (85% in het licht, 70% in het donker).
Plus de schijf, die het verschil van een meter afstand zichtbaar maakt —
gevuld met een volle ster als de joker ligt, leeg met een open ster als hij nog
te vergeven is. Wie het zeker wil weten leest de zin eronder; wie langsloopt
ziet het aan de schijf.

`--groen-ink` is de kleur van de ster ín die schijf. Groen is donker in het
licht en licht in het donker, dus die keert mee om: wit op #117c3e (5,3:1),
bijna zwart op #34b264 (7,2:1).

### Wat er niet uit het ontwerp is overgenomen

Twee dingen, allebei omdat ze geen opmaak zijn maar een spelregel:

- **"Kies op welke voorspelling je joker inzet"**, met een `★ JOKER`-label op
  één coureur in de top 10. In deze app geldt een joker voor het héle weekend
  — kwalificatie, sprint, race en alle losse vragen. Dat staat zo in
  `scoreWeekend()`, in `BEDIENING.md` §6b en in de trigger `jokers_bewaken`.
  Hem per voorspelling laten gelden is een ander spel, geen ander scherm.
(De groene kleur uit het ontwerp is er in tweede instantie wél gekomen; zie
hieronder.)

De kop van het ontwerp zei "Je punten voor deze **race** worden verdubbeld";
dat is in deze app niet waar. Er staat nu "dit **weekend**".

### De meting in de test

`test/jokers.test.mjs` meet nog steeds of de tekst de ruimte naast de knop
vult, maar het paneel heeft nu drie kinderen in plaats van twee. De berekening
trekt daarom ook de schijf en het tweede gat af, en de regeltelling kijkt naar
`.jokeruitleg` en niet meer naar het hele tekstvak — dat bevat sinds deze
wijziging twee regels, de kop en de uitleg.

---

## En toen werd de joker toch groen

Het bezwaar hierboven — groen betekent in deze app "nog open" — is voorgelegd
en Danny koos alsnog groen. Dat is zijn keuze; wat hier staat is hoe het is
uitgevoerd, niet of het moest.

De hele jokertaal is mee omgegaan, want twee jokerkleuren is erger dan één
verkeerde: het paneel, de schijf, de kop, het vetgedrukte woord in de uitleg,
de `2×` naast de knop en het merkteken in de kalender. `--amber-sterk` en
`--amber-ink` zijn weg; er staat nu `--groen-sterk` en `--groen-ink`.

### De botsing die er wél toe deed

Niet de abstracte ("groen betekent open"), maar een concrete die pas bij het
uitvoeren zichtbaar werd: het `2×` in de kalender staat **pal naast** de
Q/R/S-vinkjes, en `.mk i.aan` is al groen-op-groen-vlak met een groene rand —
"deze sessie heb je ingevuld". Een groen `2×` in dezelfde behandeling zou
daar niet meer uit te halen zijn.

Daarom is de vlag **gevuld** en niet omlijnd: een dekkende groene pil naast
doorzichtige vakjes. Dat is ook dezelfde taal als de gevulde schijf in het
paneel — vol betekent "hier ligt je joker", omlijnd betekent "dit heb je
ingevuld".

`jokers.test.mjs` legt dat vast met de berekende `backgroundColor`: de vlag
moet `rgb(...)` zijn (dekkend) en het vinkje `rgba(...)` (doorzichtig), en ze
moeten van elkaar verschillen. Nagelopen op of het afgaat — de vlag terug op
`--groen-vlak` met een rand laat allebei die controles zakken.

---

## Rondt het seizoen ooit af?

De seizoenslaag wordt gescoord zodra `seizoenKlaar()` waar is, en dat is:

```js
S.races.length > 0 && S.races.every(r => heeftUitslag(r) || r.afgelast)
```

Élke race, zonder uitzondering. Blijft er één hangen — de kalender zegt dat hij
gereden is, er is niets binnengekomen en hij staat niet op afgelast — dan wordt
die honderdvijftig punten nooit uitgekeerd en blijft "Begin aan het volgende
seizoen" grijs. Voor altijd, zonder foutmelding.

Dat is geen theoretisch geval. Deze kalender heeft twee races die niet zijn
doorgegaan en een testrecord van OpenF1 (Kuala Lumpur, `meeting_key` 1308
terwijl het seizoen tussen 1279 en 1302 zit). Alle drie moeten op `afgelast`
staan voordat het seizoen kan afronden. De sync doet dat zelf — een race die
OpenF1 een week na de deadline nog steeds niet heeft wordt afgelast, en het
spookrecord wordt doorgestreept bij het ophalen van de kalender — maar of dat
gelúkt is stond nergens.

Nu wel, in drie regels onderaan `schema.sql`:

| regel | wat je eraan hebt |
|---|---|
| `afgelaste races` | hoeveel er doorgestreept zijn |
| `seizoen 2026 rond` | `ok`, `nog N te gaan`, of `geen kalender` |
| `blijven hangen (deadline > week geleden, niets binnen)` | **hoort nul te zijn** |

Die laatste is de eigenlijke controle. Hij telt races waarvan de deadline meer
dan een week geleden is, waar van geen enkele sessie een uitslag binnenkwam, en
die niet afgelast zijn. Dat is precies het geval dat de sync had moeten
opruimen, dus een getal boven nul zegt dat er iets niet werkt — en het zegt het
in september in plaats van in december.

`seizoen 2026 rond` heeft een derde antwoord dat er niet uitziet als een
uitzondering maar het wel is: **`geen kalender`**. Op een lege database zou
"ok" gelden omdat er geen race is die het tegenspreekt, en dat is precies het
soort ok waar je niets aan hebt. `controle.test.sql` controleert alle drie de
antwoorden, met een race die hangt, een race die afgelast is en een die
gereden is.

---

## Wanneer een vastgelopen race zichzelf níét opruimt

De controleregel `blijven hangen` noemt sinds deze wijziging de races bij naam.
Reden: op het moment dat er iets staat wil je weten wélke race, niet hoevéél.
Zonder naam is de volgende stap "uitzoeken welke", en dat is de stap waar je op
afhaakt.

Belangrijker is wat eronder zit. De sync ruimt een niet-gereden race zelf op:

```js
if (!race.afgelast && raceOntbreekt
    && lijktAfgelast({ raceGevonden: false, deadline: race.deadline_race })) {
  patch.afgelast = true;
```

`lijktAfgelast()` is de makkelijke helft — zeven dagen na de racedeadline. De
lastige helft is `raceOntbreekt`, en die staat maar op één plek waar:

```js
if ((!race.race_result || herkeuring) && race.race_key && rijp(race.deadline_race)) {
  ...
  raceOntbreekt = !raceGevonden && !race.race_result
    && gemist.some((g) => g.startsWith('race_result') && g.includes('404'));
}
```

Twee voorwaarden waar een race stilletjes op kan stranden:

1. **Geen `race_key`.** Dan draait het hele blok niet, blijft `raceOntbreekt`
   op `false` staan en wordt de race nooit afgelast — hoe lang je ook wacht.
2. **Geen 404 maar een lege uitslag.** Alleen een 404 telt als bewijs, en dat
   is met opzet zo: een 429 betekent dat wij te snel vroegen, en een
   herkeuring zou anders een allang gereden race kunnen wegzetten. Maar een
   sessierecord dat wél bestaat en geen resultaten heeft — precies wat een
   testrecord is — geeft geen 404.

Allebei eindigen in hetzelfde: `seizoen 2026 rond` komt nooit op `ok`, de
seizoenslaag keert zijn honderdvijftig punten nooit uit, en "Begin aan het
volgende seizoen" blijft grijs. Zonder foutmelding.

Daarom noemt de regel de naam en staat in `BEDIENING.md` §11 de handmatige
uitweg erbij (`update public.races set afgelast = true where ...`). Dit
repareren in de sync zou betekenen dat je "leeg" als bewijs gaat accepteren, en
dat is precies de aanname die de rest van dat blok zorgvuldig vermijdt.

---

## Het scherm zegt zelf welke race het seizoen tegenhoudt

De controleregel in `schema.sql` vertelt dit ook, maar die moet je draaien. Dat
betekent dat je een datum moet onthouden — en een waarschuwing die afhangt van
of iemand eraan denkt is geen waarschuwing.

De gegevens staan al in de browser: `S.races` draagt `afgelast`, de uitslagen
en de deadlines. `vastgelopenRaces()` is daarmee één filter:

```js
const VAST_NA_DAGEN = 7;
const vastgelopenRaces = () => S.races.filter(r =>
  !r.afgelast && !heeftUitslag(r) && r.deadline_race
  && Date.now() - new Date(r.deadline_race).getTime() > VAST_NA_DAGEN * 864e5);
```

Staat daar iets in, dan verschijnt er onder de seizoensvragen een amberen
regel die de race bij naam noemt. Op de **standpagina**, niet in het
beheerscherm: het gaat om ieders honderdvijftig punten, en iedereen kijkt daar.
De poulebaas is degene die het oplost, maar die hoeft er dan niet als enige aan
te denken.

### Drie keuzes die erin zitten

**Zeven dagen**, dezelfde grens als `lijktAfgelast()` in
`scripts/uitslagen.mjs` en als de regel in `schema.sql`. Eerder klagen zou
betekenen dat je elke zondagavond een waarschuwing krijgt over een uitslag die
gewoon nog onderweg is.

**Alleen tijdens het seizoen.** Vóór de eerste race is er nog niets gereden, en
ná afloop is er niets meer tegen te houden — dan staat er een puntentotaal.

**Een gewone zin en geen `label`.** Eerst stond hij als `label amber`, en dat
is mono, kapitalen en letterspatiëring. Prima voor "geen duels gekozen · 15
punten laten liggen", onleesbaar voor twee regels lopende tekst. Het is nu
`zacht` met een amberen kleur.

`seizoenslaag.test.mjs` §4c legt alle drie vast: twee dagen na de deadline
zwijgt hij, tien dagen erna noemt hij de race bij naam, en een afgelaste race
houdt niets tegen.

---

## Het aantal jokers is een keuze van de poule geworden

Er stond in `index.html` een comment dat dit expres géén databasekolom was:

> Het getal is een spelregel zoals 5/3/1 dat is, dus het staat hier en niet in
> de database: een poule die er vier of zes zou willen is een andere vraag dan
> deze.

Dat klopte, tot Danny die andere vraag stelde. Het is nu `pools.jokers_aantal`,
één tot vijf, standaard vijf — ook voor elke poule van vóór de kolom.

**Nul zit er niet bij.** Nul jokers is de regel uitzetten, en dat doet
`jokers_vanaf` al. Twee knoppen voor hetzelfde is een uitnodiging om ze uit
elkaar te laten lopen.

### Waar je het kiest, en waarom daar

Het gevraagde was "als je een poule maakt". Dat is het niet geworden: jokers
zitten niet in de aanmaakstappen. Die gaan over de naam, jouw naam en de
vragenset, en jokers staan daarna nog gewoon uit. Een aantal kiezen voor iets
wat je nog niet hebt aangezet is een vraag zonder aanleiding.

De keuzelijst staat daarom in het jokerblok onder **Poule → beheer**, op
precies het moment dat je besluit dát je jokers wilt. Wil je het alsnog als
vierde stap in het aanmaakscherm, dan is dat een kleine verplaatsing.

### Twee regels in de database, niet één

De voor de hand liggende (`poule_joker_bewaken` leest het aantal in plaats van
een vaste 5) en de omgekeerde, die minder opvalt:

```sql
if new.jokers_aantal < hoogst then
  raise exception 'Er ligt al iemand met % jokers, dus % kan niet', hoogst, new.jokers_aantal;
```

Zonder die tweede zet de poulebaas het op 1 terwijl drie mensen er vier hebben
liggen. Dan gaat `jokersOver()` negatief, en zegt het scherm "je hebt je 1
jokers al gezet" tegen iemand die er vier heeft. Omhoog mag wél altijd:
iedereen krijgt er evenveel bij, dus dat scheeft niets.

`jokers.test.sql` legt beide kanten vast, inclusief dat omlaag tot precies wat
er ligt wél mag en dat een joker terugnemen weer ruimte maakt.

### Wat er meeverschoof

De foutmelding van de trigger zei "je vijf jokers" voluit; die noemt nu het
getal dat echt geldt (`'Je hebt je % jokers...'`). De assertie in
`jokers.test.sql` die op `%vijf jokers%` zocht is daarop bijgewerkt — en dat is
precies waarom die test er staat.

En `test/nabootsing-supabase.mjs` telt nu ook mee: de nabootsing kende de grens
van vijf helemaal niet, want die zat in de app. Nu hij in de database zit,
hoort de nabootsing hem na te doen.

---

## Een vangnet onder het tekenen

Tot hier had de app precies één manier om te falen die de gebruiker iets
vertelde: `toonFout()`, en die gaat over het láden. Voor een fout tijdens het
*tekenen* van een scherm was er niets, en dat is niet hetzelfde geval.

`render()` deed dit:

```js
function render() {
  if (S.maak)   { maakPagina(); return; }
  if (!S.poule) { toonStart(); return; }
  if (!S.ik)    { kiesSpeler(); return; }
  toonApp();
}
```

Klapte er iets in `toonApp()`, dan gebeurde er letterlijk niets. Twee smaken,
allebei naar:

- **Vóór `app.innerHTML =`.** Het oude scherm bleef staan. Je tikt op Stand,
  er verandert niks, je tikt nog eens, er verandert nog steeds niks.
- **Ná `app.innerHTML =`, tijdens het knopen van de handlers.** Het nieuwe
  scherm staat er, ziet er normaal uit, en geen enkele knop doet iets.

Het tweede is het ergste, want er is niets te zien waar iets aan te zien is.
En in beide gevallen was er geen weg terug: herladen tekent hetzelfde scherm,
dus dezelfde fout. Voor wie de app als tegel op zijn beginscherm heeft is de
enige uitweg dan "site-instellingen → gegevens wissen", en dat vindt een
normaal mens niet.

### Wat er nu gebeurt

`render()` staat in een `try`, en `toonKapot()` neemt het over: wat er misging
(in mono, gedempt, duidelijk niet-advies maar iets om door te geven), de
geruststelling dat je inzendingen in de database staan en niet in dit scherm,
en twee uitwegen.

### De twee uitwegen, en waarom het er twee zijn

**Opnieuw proberen** gooit eerst het onthouden scherm weg en herlaadt dan pas.
Zonder dat eerste stuk is het een knop die gegarandeerd hetzelfde doet — de
app onthoudt welk scherm je open had (`poule:<poule>:<lid>:scherm`), dus na een
herlaadbeurt komt hij precies terug op het scherm dat net klapte. Weggooien
kost niets: het ergste wat je verliest is dat je weer op het racesoverzicht
begint.

**Begin op dit toestel opnieuw** is het laatste redmiddel en vergeet alles wat
onder `poule:` staat — welke poule, wie je bent, welke poules je kent. Twee
tikken, hetzelfde patroon als "alles wissen", en de tweede tik zegt erbij wat
het betekent: je kiest daarna je naam opnieuw in de poule. Dat kan ook, want
een bestaande speler aanwijzen is precies hoe je binnenkwam.

Eén sleutel blijft staan: `poule:taal`. Die hoort niet bij het probleem en wel
bij het ongemak — iemand die de app op Engels heeft gezet wil na een storing
geen Nederlands terug. Veilig ook: die waarde wordt nergens anders voor
gebruikt dan als opzoekwaarde in het woordenboek, en wat er niet in staat valt
terug op het Nederlands. Een corrupte taalsleutel kán je dus niet buitensluiten.

### Wat het vangnet met opzet níét doet

**De fout opslokken.** In de `catch` staat:

```js
setTimeout(() => { throw fout; });
toonKapot(fout);
```

Die `setTimeout` gooit hem buiten de `catch` opnieuw op, ongevangen, zodat hij
gewoon in de console belandt — en daarmee in `page.on('pageerror')`, waar elke
browsertest op let. Zonder die regel zou dit vangnet elke renderbug in de hele
testsuite onzichtbaar maken. Een vangnet dat bugs verstopt is erger dan geen
vangnet, en `test/vangnet.test.mjs` legt dat vast: haal die ene regel weg en de
test zakt.

**Een werkend scherm wegvagen.** Er hangen ook luisteraars op `error` en
`unhandledrejection`, voor het geval dat een klik stilletjes strandt buiten het
tekenen om. Die krijgen géén heel scherm maar een balkje onderaan
(`#stillefout`), weg te klikken. Een losse mislukte belofte is geen reden om
iemand uit een app te gooien waar hij net in zat te werken. En ook hier: geen
`preventDefault()`, dus de fout blijft in de console staan.

**Zichzelf laten overtekenen.** `render()` begint met `if (kapot) return;`.
Zonder dat zou de eerste de beste achtergebleven handler het vangnet
overschrijven met precies dezelfde klap, en is de uitweg onbereikbaar.

### Over de test

De klap moet van buitenaf komen, want de app heeft geen knop die hem
veroorzaakt. `test/vangnet.test.mjs` vervangt via `addInitScript` de
`querySelectorAll` van `Element.prototype` door eentje die gooit zodra er naar
`[data-weergave]` gevraagd wordt. Dat is het eerste wat `toonApp()` doet ná het
zetten van `innerHTML`, dus het nabootst precies de nare smaak: het scherm
staat er, de knoppen doen niets.

Eén valkuil zat in de opstelling zelf. `startPagina()` zet `poule:taal` bij
élke navigatie terug, dus na de wisbeurt-plus-herlaadbeurt staat die sleutel er
hoe dan ook weer — de check "de taalkeuze bleef staan" slaagde ook toen ik de
uitzondering eruit sloopte. Vacuüm dus. De test zet de taal nu zelf, eenmalig,
met een vlag die `test:` heet in plaats van `poule:` en de wisbeurt daarom
overleeft. Nu zakt hij wel als de uitzondering weggaat.

---

## De omroep: wat de app zegt, ook voor wie het niet ziet

De app is een single-page app die bij elke tik `app.innerHTML` in zijn geheel
vervangt. Voor wie kijkt is dat prima. Voor wie met een schermlezer werkt is
het stilte: een DOM die onder je vandaan vervangen wordt, wordt niet
voorgelezen. Elke melding ("Voorspelling voor Shanghai opgeslagen", "Iedereen
heeft nu 3 jokers dit seizoen") en elke foutregel stond er dus wel, en kwam
bij een deel van de mensen niet aan. `grep -c aria-live index.html` gaf nul.

### Het vak

Eén `<div id="omroep" aria-live="polite" aria-atomic="true">` in de `body`,
**buiten `#app`**. Dat "buiten" is de hele truc en geen netheid: een live
region die op hetzelfde moment ontstaat als zijn inhoud wordt níét
voorgelezen. Hij moet er al staan en daarna pas veranderen. Stond hij in
`#app`, dan werd hij bij elke hertekening opnieuw gemaakt en zei hij nooit
iets. `test/omroep.test.mjs` zet daarom een merkteken op het element en kijkt
of dat een hertekening overleeft.

Verstopt met de gebruikelijke `.alleenlezer` (1 pixel, `clip-path`), en
nadrukkelijk niet met `display:none` of `visibility:hidden` — die halen het
uit de voorleesvolgorde, en dan valt er niets meer te roepen.

### Waarom het aan de DOM hangt en niet aan render()

De eerste opzet riep aan het einde van `render()` wat er te melden viel. Dat
leek de ene plek die niemand kan vergeten — `S.melding` wordt op 33 plekken
gezet en een `.err` op 19, en die wilde ik geen van alle aanraken.

Het was te weinig, en de test wees het aan. De foutregel na een mislukte
opslag komt niet uit `render()` maar uit `invulWeergave(paneel, r, dicht)`,
rechtstreeks aangeroepen in de `catch` van de opslaanknop. Er zijn meer van
die paden en er komen er bij.

Dus hangt de omroep nu aan een `MutationObserver` op `#app`. Wat er ook
tekent, langs welke weg ook, nu of later: komt er een melding of een foutregel
op het scherm, dan wordt hij geroepen. Aan een plek die niemand hoeft te
onthouden valt niets te vergeten.

### Hetzelfde bericht, en hetzelfde bericht opnieuw

Twee gevallen die op elkaar lijken en tegengesteld moeten uitpakken:

- **Het bericht staat er nog** en het scherm wordt om iets anders opnieuw
  getekend. Niet opnieuw roepen.
- **Hetzelfde bericht, nieuw voorval** — je tikt nog eens op opslaan en
  krijgt dezelfde fout. Wél opnieuw roepen, want stilte klinkt als gelukt.

Het onderscheid zit in de elementen, niet in de tekst: `invulWeergave()`
vervangt `paneel.innerHTML`, dus de tweede fout staat in een *nieuw* element.
`kijkOfErIetsTeMeldenIs()` vergelijkt daarom tekst én elementidentiteit.

En omdat een live region alleen op verandering reageert, maakt `omroep()` het
vak eerst leeg en zet de tekst een tik later. Zonder die lege tussenstap is
dezelfde tekst geen verandering en blijft het stil. Dat is precies wat de test
meet: hij neemt de opeenvolging van waarden op zoals een schermlezer die
meekrijgt, en eist dat er een lege stap tussen zit. Het vak in de test zelf
leegmaken zou die check vacuüm maken — dan slaagt hij ook als de app het niet
doet.

### Wat er níét geroepen wordt

Alleen de eerste melding en de eerste gevúlde foutregel. Lege `.err`-elementen
staan op veel schermen vast klaar te wachten en hebben niets te zeggen; die
worden overgeslagen. En verder niets: een schermlezer die bij elke tik het
halve scherm opnieuw voorgelezen krijgt is net zo onbruikbaar als eentje die
zwijgt.

---

## De controletabel wist niets van de jokergrens

Danny stuurde zijn uitdraai van `poule_controle` en vroeg zich af of zijn
`schema.sql`-run geland was. Uit die tabel viel dat niet op te maken, en dat
is een tekort van de tabel en niet van de vraag: de jokergrens verhuisde in
#102 van de app naar de database, en er kwam geen regel over in de
controletabel. Precies het soort wijziging waarvan je wilt weten of hij bij
jou ook is aangekomen — en dat is waar die tabel voor bestaat.

Twee regels erbij:

- **`jokeraantal: grens en bewaking`** — of de check `pools_jokers_aantal`
  (1 t/m 5) er ligt en of de trigger `pools_jokeraantal` er is, die verlagen
  onder wat er al ligt tegenhoudt. Ontbreekt er een, dan zegt de regel welke
  en dat je `schema.sql` opnieuw moet draaien.
- **`poules met een eigen jokeraantal`** — hoeveel poules van de standaard
  vijf afwijken. Nul betekent: niemand heeft eraan gezeten.

### De kolom zelf krijgt geen eigen regel

Dat is met opzet en het is geen slordigheid. De tweede regel hierboven telt op
`pools.jokers_aantal`, dus de view hángt van die kolom af: zonder kolom bestaat
de view niet eens. Een regel "staat de kolom er?" zou dus altijd `ok` zeggen —
een controle die per constructie niet kan afgaan. Wat wél los kan ontbreken is
de grens en de bewaking, en daar gaan de regels dan ook over.

### Beide faaltakken zijn nagemeten

`test/controle.test.sql` §6 loopt alle drie de uitkomsten langs: vers gedraaid
schema is `ok`, trigger weg geeft `ZONDER BEWAKING`, constraint weg geeft
`GRENS 1-5 ONTBREEKT`, en daarna staat alles weer terug. Plus de teller, in
beide richtingen: een poule die afwijkt telt mee, en terug op vijf niet meer.
Een regel die alleen `ok` kan zeggen controleert niets — dat was de hele les
van de vorige keer dat deze tabel verouderd bleek.

---

## De focus overleefde geen enkele tik

Na de omroep bleef er nog een gat in dezelfde hoek, en dit was het ergere van
de twee. Eerst gemeten, net als bij `aria-live`:

```
na twee keer Tab:       button.navknop "Races"
na Enter (navigatie):   (body — focus kwijt)
focus op een tabknop:   button "Race"
na Enter (tabwissel):   (body — focus kwijt)
```

Elke tik vervangt `app.innerHTML` in zijn geheel, dus het element dat de focus
had bestaat daarna niet meer en de focus valt terug op de body. Niet alleen
bij navigeren — ook bij een tabwissel binnen hetzelfde scherm, en dat is het
geval dat je het vaakst tegenkomt. Wie met een toetsenbord werkt moest dus na
élke handeling opnieuw vanaf het begin van de pagina tabben. Dat is geen
ongemak maar onbruikbaarheid.

### Een handvat, geen verwijzing

Een verwijzing naar het oude element bewaren heeft geen zin: dat element is
weg. Wat wel werkt is een *handvat* — het eerste dat het herkenbaar maakt,
`id` of het eerste gevulde `data-*`-attribuut. De knoppen in deze app dragen
die allemaal (`data-weergave`, `data-tab`, `data-race`, `data-vraagplek`), dus
na de hertekening is het nieuwe element gewoon terug te vinden.

Met opzet geen samengestelde CSS-selector maar een `{soort, waarde}`-paar dat
met een predicaat gezocht wordt. Een aanhalingsteken in een attribuutwaarde
zou anders ontsnapt moeten worden, en daar gaat zoiets altijd een keer mis.

### Waar het aan hangt

Aan dezelfde `MutationObserver` als de omroep, en om dezelfde reden: er zijn
meerdere tekenpaden (`render()`, `invulWeergave()`, `vulPaneel()`) en er komen
er bij. Aan een plek die niemand hoeft te onthouden valt niets te vergeten.

### Drie stukken, alle drie nagemeten

1. **Herstellen** — zonder dit zakken zes van de twaalf checks.
2. **Terugvallen op de inhoud** als het handvat niet meer bestaat. Focus op
   `.hoofd` (die daarvoor `tabindex="-1"` kreeg), zodat de volgende Tab dáár
   begint en een schermlezer de nieuwe inhoud oppakt. Zonder dit zakken er
   drie.
3. **Niet stelen.** Staat de focus al ergens in de app, dan blijft hij daar.
   Zonder dit zou "herstellen" ook mogen betekenen: altijd terug naar het
   laatste handvat springen, ook als je inmiddels ergens anders staat.

### Over dat derde punt, en een test die eerst niets bewees

Mijn eerste versie van die laatste check focuste een element dát een handvat
heeft. Dan wijst het handvat naar precies het element waar de focus al staat,
en komt het met en zonder waarborg op hetzelfde neer — de check slaagde ook
met de waarborg eruit gesloopt.

Hij meet nu met een element zónder handvat, want alleen dan verschillen de
twee uitkomsten. In de hele app is er precies één knop die daaraan voldoet: de
agendalink op het poulescherm, een `<a>` zonder id en zonder data-attribuut.
Verdwijnt die ooit, dan zakt deze test en niet de app; zoek dan een andere.

### En een valkuil bij het meten zelf

De eerste opzet gebruikte `#terug` als "knop die verdwijnt". Op 1280 breed
bestaat die knop wel in de DOM maar staat hij verborgen — op desktop staat de
lijst er altijd naast, dus er is niets om naar terug te gaan.
`page.focus('#terug')` liet de focus daardoor gewoon op de body staan, en dan
meet je niets. Die stap draait nu op 390 breed, waar de knop echt bestaat en
echt verdwijnt, met een check ervoor dat hij ook werkelijk te focussen was.

### Over de focusring

`BEDIENING.md` zei dat een `.focus()` vanuit script geen `:focus-visible`
oplevert. Nagemeten in Chromium klopt dat hier niet: een kale `.focus()` geeft
wel degelijk de ring. Daarom is er geen toetsenbord-detectie nodig en is het
herstel één regel. De test controleert die ring ook, want focus zonder ring is
voor wie kijkt net zo goed verdwaald zijn.

---

## De rest van de toegankelijkheidsronde

Na de omroep en het focusherstel bleef de vraag: wat is er nog meer stuk? Weer
eerst gemeten in plaats van gegokt, met een script dat alle zes de schermen
langsloopt. Drie dingen kwamen eruit.

**Twee invoervelden zonder label.** Boven allebei stond een
`<span class="label">`: het zíét eruit als een label, maar er is niets dat het
aan het veld koppelt. Een schermlezer zegt dan alleen "invoerveld". Het ging om
`#code` — het poulecodeveld, het állereerste wat iemand aanraakt — en
`#pouleomschrijving`. Allebei nu een echte `<label for=>`. Dat kost niets aan
opmaak (`.veldblok` is een flexkolom, dus een `<label>` valt precies zo als een
`<span>`) en levert er en passant bij op dat je op het woord kunt tikken om in
het veld te komen.

**Het racesscherm had geen h1.** Stand, poule en profiel hadden er alle drie
een; races begon bij een `<h2 class="heronaam">`. Wie op koppen navigeert vond
daar dus geen ingang. Die kop is nu een `<h1>` — `.heronaam` zet grootte,
gewicht, regelhoogte en marge zelf, dus er verandert niets aan het beeld. Het
racescherm erfde hetzelfde probleem, want op desktop blijft de linkerkolom de
raceslijst tonen.

### De test keurt schermen, geen gevallen

`test/toegankelijk.test.mjs` loopt de zes schermen af en stelt er per stuk
dezelfde vier vragen aan: heeft elke knop een naam, elk invoerveld een label,
elke afbeelding een alt, en is er een h1 zonder overgeslagen niveau.

Dat is met opzet zo opgezet en niet als lijstje losse gevallen. Een test die
"`#code` heeft een label" zegt, zegt niets over het volgende veld dat iemand
toevoegt. Een test die "geen enkel veld op het beginscherm mist een label"
zegt, keurt ook alles wat er later bij komt. Komt er een scherm bij, dan is het
één regel: `await keur('nieuwscherm')`.

Nagemeten door de oude opmaak terug te zetten: vier checks zakken, en ze noemen
precies het element dat mankeert (`input#code.veld`, koppen `2`).

---

## Een visuele ronde die niets opleverde, en dat is de uitkomst

Na de toegankelijkheidsronde heb ik de app bekeken zoals iemand hem gebruikt:
schermafdrukken van alle zes de schermen, op 1280 en op 390 breed. Dat leverde
twee keer een alarm op dat na meten geen alarm bleek. Allebei staan ze hier,
zodat de volgende die ze ziet niet opnieuw begint te repareren.

**De opslaanbalk leek P8 en P9 te bedekken.** Op de afdruk van het racescherm
staat "NOG NIETS GEKOZEN" middenin de lijst met plekken, met P10 er onderuit
piepend. Dat ziet eruit als een kapotte opmaak. Gemeten:

```
bovenaan:  balk 670-760, bedekteSlots [8, 9]
onderaan:  balk 670-760, bedekteSlots []
```

`.opslaanbalk` is `position:sticky;bottom:0` in een kolom die zelf scrolt
(`section.kol`, `overflow-y:auto`, inhoud 1001 in een vak van 710). Tijdens het
scrollen zweeft hij over de lijst -- dat hoort bij een sticky actiebalk -- en
onderaan gescrold keert hij terug naar zijn eigen plek en bedekt hij niets.
Alles is bereikbaar. De veertig pixels inhoud die onder de balk zichtbaar
blijven zijn de `padding-bottom` van de kolom, en dat is precies waarom hij
niet tegen de onderrand plakt.

**De navigatie leek middenin het poulescherm te staan.** Dat was een artefact
van `fullPage: true`: sticky elementen belanden in een aan elkaar genaaide
afdruk op hun vastgezette positie, dus middenin. In een gewone
vensterafdruk staat de navigatie waar hij hoort, onderaan het scherm.

Les voor de volgende keer: een `fullPage`-afdruk liegt over alles wat sticky
is. Neem een vensterafdruk, of beter: meet.

### En een check die het niet werd

Ik wilde de eerste bevinding vastleggen met een controle: "onderaan gescrold
bedekt de opslaanbalk geen enkele plek". Hij slaagde -- maar hij bleef ook
slagen toen ik de balk verving door een vaste werkbalk over de volle breedte,
en dat is precies het faalgeval waarvoor hij bedoeld was. Een controle die niet
kan afgaan om de reden waarvoor hij bestaat is geen controle.

Hij is er weer uit. De eigenschap is trouwens al gedekt, en beter: `kiesTien()`
in `test/hulp.mjs` klikt in elke test die een top 10 invult alle tien de
plekken aan. Raakt er eentje onbereikbaar, dan zakt dat meteen op een stuk of
tien plaatsen.

### Wat er wel bij kwam

De bewegingsvoorkeur. De app heeft 25 animaties en overgangen en één regel die
ze allemaal uitzet (`@media (prefers-reduced-motion:reduce)` met een
`*`-selector en `!important`). Die werkt -- nagemeten -- en het is het soort
regel dat stil kan sneuvelen. `test/toegankelijk.test.mjs` controleert nu
allebei de kanten: met de voorkeur staat alles uit, en zónder de voorkeur staat
het juist aan. Die tweede is er omdat de eerste anders ook zou slagen als er
helemaal geen animaties meer waren.

---

## "Kan die oude predictions-tabel weg?" — nu beantwoordbaar

De `predictions`-tabel wordt door de app niet meer gebruikt; de antwoorden
staan sinds de migratie in `answers`. Hij staat er alleen nog voor wie zijn
oude gegevens nog niet had overgezet. Weghalen is dus op enig moment de
bedoeling, maar het is een onomkeerbare ingreep op andermans gegevens, en de
vraag die daaraan voorafgaat is: *zit er nog iets in dat nergens anders staat?*

De controletabel gaf daar geen antwoord op. Er stond alleen een getal:

```
oude voorspellingen (ongebruikt) | 1
```

Daar kun je niets mee. Eén rij in een ongebruikte tabel — en dan?

### Wat de regel nu zegt

Elke rij in `predictions` levert maximaal drie antwoorden op: `quali_top10`,
`race_top10` en `winnaar`. Staat elk daarvan ook in `answers`, dan bevat die
rij niets meer dat nergens anders staat. Dat is exact te controleren, en dus
doet de regel dat nu:

```
oude voorspellingen (ongebruikt) | 1 — allemaal overgezet naar answers
oude voorspellingen (ongebruikt) | 3 — LET OP: 2 nog niet overgezet
oude voorspellingen (ongebruikt) | 0
```

Bij nul blijft het een kale nul: er valt niets uit te leggen over een lege
tabel.

### Woordelijk dezelfde voorwaarden als de migratie

De `where` in deze regel is met opzet letterlijk dezelfde als die van de
migratie hierboven in `schema.sql`, inclusief dat een lege lijst *"niet
ingevuld"* betekent en dus niet telt als iets wat mist. Zonder dat zou de
tabel eeuwig "nog niet overgezet" melden voor rijen waar niets in staat.

Lopen die twee ooit uit de pas, dan meldt deze regel iets wat de migratie niet
doet — en een controle die het verkeerde zegt is erger dan geen controle. Dat
is precies waarom `test/controle.test.sql` §7 ook die lege lijst apart
nagaat, naast de drie hoofduitkomsten.

### Wat er níét gebeurt

De tabel gaat hier niet weg. Dat blijft een beslissing voor wie de database
bezit, niet voor `schema.sql`. Wat er wel is, is het antwoord dat je nodig
hebt om die beslissing in één minuut te nemen.

> **Achterhaald.** Dat antwoord kwam er: `allemaal overgezet naar answers`.
> Zie "De predictions-tabel is weg" hieronder — de regels uit dit hoofdstuk
> bestaan niet meer, want er valt niets meer te tellen.

---

## Een afgekapte naam was nergens meer te lezen

In de schermafdrukken stond de poulenaam als `VRIJDAGMIDDAGPOU…`. Dat is op
zichzelf goed — afkappen met een ellipsis is beter dan een kop die over drie
regels uitloopt — maar alleen als je hem ergens kunt nalezen. Dat kon niet.

Eerst gemeten, met lange namen in de nabootsing, over alle vier de schermen:

```
--- races:
    GEEN span.nm     "Danny van der Meulen-Hoogendoorn"
    GEEN span.ptitel "Vrijdagmiddagpoule met de collega's van ..."
--- stand / poule / profiel: hetzelfde beeld
```

Dertien plekken in de opmaak kappen af, en op elk scherm raakte zowel de
poulenaam als de spelersnaam onleesbaar. Bij vrienden met een dubbele
achternaam gebeurt dat meteen, en dan staat er iemand in de stand van wie je
niet kunt zien wie het is.

### Waarom dit niet bij het tekenen kan

De voor de hand liggende oplossing is een `title` meegeven in de sjablonen.
Dat is achttien plekken werk, en het klopt niet: **afkappen hangt van de
breedte af, niet alleen van de tekst.** Een naam die op 1280 past wordt op 900
afgekapt, en andersom. Een title die bij het tekenen gezet wordt is dus óf
altijd aanwezig — ook op een naam die prima past, en dan is het een tooltip
die herhaalt wat je al leest — óf verkeerd zodra iemand zijn venster
versleept.

Dus wordt het gemeten: `titelsBijAfkappen()` zet een `title` als
`scrollWidth > clientWidth`, en haalt hem weer weg als hij niet meer nodig is.
Aan dezelfde `MutationObserver` als de omroep en het focusherstel, plus een
`resize`-luisteraar, want bij een maatverandering verandert de DOM niet en
vuurt die waarnemer dus niet.

Kosten nagemeten: acht elementen, 0,032 ms per ronde. Het lezen van
`scrollWidth` dwingt een herberekening van de opmaak af, dus dat was de moeite
van het meten waard voordat het in een waarnemer terechtkwam.

Let op bij wijzigen: die waarnemer kijkt naar `childList`, `subtree` en
`characterData` en **niet** naar attributen. Daarom roept het zetten van een
`title` hem niet opnieuw aan. Zet daar ooit `attributes: true` bij, dan is dit
een oneindige lus.

### Het "jij" hoorde er niet in

In de stand zit het label "jij" ín de naamregel. `textContent` levert dan
"Danny van der Meulen-Hoogendoorn de Vries jij" op, en een tooltip die dat
zegt leest als een fout. `eigenTekst()` neemt daarom alleen de losse
tekstknopen van het element zelf, en valt terug op het geheel als de hele
tekst in een kind zit.

### Nagemeten

`test/lange-namen.test.mjs`, tien checks, en alle drie de onderdelen zijn
eruit gesloopt om te zien dat de bijbehorende check zakt: zonder de titels,
zonder het opruimen bij breder worden, en zonder het weglaten van het label.
Plus de tegenkant: een naam die past — een racenaam uit OpenF1 — hoort juist
geen tooltip te krijgen.

---

## De predictions-tabel is weg

Danny's uitdraai zei `1 — allemaal overgezet naar answers`, en op de vraag wat
ermee moest: *"ik zou niet weten wat het is, kijk maar wat je er mee doet."*
Dus weg ermee.

### Eerst overzetten, dán weggooien

Niet met een kale `drop`. `schema.sql` zet nu eerst over wat er nog in zit en
laat de tabel daarná vallen, in die volgorde. Dat is het hele punt: draait dit
op een database die de migratie nooit gedraaid heeft — en die bestaan, want de
migratie zat pas in een latere versie — dan mag er niets verdwijnen.

Het blok begint met `if to_regclass('public.predictions') is null then return`,
dus de tweede run slaat zichzelf over. PL/pgSQL bereidt een statement pas voor
bij de eerste uitvoering, en daarom mogen de `alter table`- en `select`-regels
daaronder gewoon naar een tabel verwijzen die niet meer bestaat.

### Drie dingen die de oude opruimlogica deed, nu anders

De `delete`-blokken die vóór de migratie draaiden bestonden alleen om de
sleutels op `predictions` te kúnnen leggen. Die sleutels zijn er niet meer,
dus die deletes ook niet — maar wat ze regelden geldt nog wel:

- **Dubbele rijen.** Zonder unieke sleutel kon een "wijziging" een tweede rij
  opleveren; de laatst bijgewerkte is dan de goede. Dat is nu een
  `distinct on (pool_id, race_id, member_id) ... order by updated_at desc` in
  de migratie zelf: deterministisch, in plaats van het aan `on conflict` over
  te laten welke rij er toevallig eerst langskomt.
- **Verweesde rijen.** `answers` heeft foreign keys, dus een rij die naar een
  verdwenen poule, race of speler wijst past daar niet in. Die worden nu
  overgeslagen met drie `exists`-voorwaarden, in plaats van eerst verwijderd.
  Slaat de migratie er eentje over, dan gaat de rest gewoon door.
- **Ontbrekende kolommen.** Dit was bijna misgegaan. `race_winnaar` en
  `updated_at` kwamen pas later bij `predictions`; op een echt oude database
  bestaan ze niet, en dan klapt de `select` op precies de database waarvoor
  deze migratie bedoeld is. De vier `add column if not exists` staan daarom nu
  binnen de bewaking. `test/oude-structuur.sql` maakt zo'n tabel zonder die
  kolommen aan, en die test wees het aan.

### Wat er uit de controletabel verdween

Drie regels gingen over een tabel die er niet meer is: `unieke sleutel op
predictions`, `deadline-trigger` (die op predictions) en `dubbele
voorspellingen`. Plus de regel uit het vorige hoofdstuk, die de vraag
beantwoordde die nu beantwoord is. `deadline-trigger op answers` blijft, en
draagt nu de kolomnamen van de view.

### De testen: overgezet, niet weggegooid

`schema-gedrag.test.sql` testte negen gedragingen op `predictions`. Acht
daarvan bestaan nog gewoon, alleen op `answers`, en zijn woordelijk overgezet:
een antwoord hoort geweigerd te worden zodra de deadline die erbij hoort
verstreken is, en welke deadline dat is hangt van de vraag af.

Eén is níét meegekomen, en dat is met opzet: de controle dat het meesturen van
een ongewijzigde quali-kolom het opslaan niet blokkeert. Dat was een valkuil
van één brede rij met een kolom per vraag. In `answers` staat elke vraag op
zijn eigen rij, dus dat geval kán niet meer bestaan — een test ervoor zou
coverage voorwenden die nergens over gaat.

`schema-herstel.test.sql` is van karakter veranderd en daardoor beter. Hij
controleerde of een tweede run een beschadigde `predictions` opruimde; die
reparatielogica bestaat niet meer. Nu zet `schema-gedrag.test.sql` aan het eind
een échte oude database neer — een `predictions` zonder sleutel en zonder
trigger, met vier rijen — en controleert `schema-herstel.test.sql` na de tweede
run alle vier de gevallen:

```
ok: de oude predictions-tabel is weg
ok: wat er nog in zat is eerst overgezet
ok: van twee dubbele rijen is de nieuwste overgezet
ok: en wat er al stond is niet overschreven
ok: een rij naar een verdwenen race is overgeslagen, niet geklapt
```

Dat is precies de riskante kant van deze wijziging, en die was eerst nergens
getest.

### En de rest

`oude-structuur-controle.sql` keek of de foreign key die 42830 gaf er lag; die
zat op `predictions`. `answers` wijst naar dezelfde kolom en liep tegen
dezelfde fout aan, dus die check kijkt nu daarnaar — en controleert er meteen
bij dat de oude tabel ook vanuit die structuur opgeruimd wordt.
`leegmaken.sql`, `diagnose.sql` en de nabootsing zijn meegegaan. `reset.sql`
houdt zijn `drop table if exists`: die is er juist om een oude wereld op te
ruimen.

---

## Rustiger typografie: niet alles kan even hard schreeuwen

Danny liet een mockup zien die ChatGPT gemaakt had en zei wat hij ervan wilde:
*"niet de functies, maar wel het design spreekt me aan"*, en *"met name die
kleine lettertype"*.

Het eerste dat opviel bij het vergelijken: het design-DNA klopte al. Diezelfde
Barlow, dezelfde Barlow Condensed voor de grote dingen, Space Mono voor de
labels, en in het donker is de accentkleur van de app (`#ee4d33`) vrijwel
identiek aan die van de mockup. Er was dus niets om over te nemen aan kleur of
letterkeuze.

Wat wél verschilde is hoe die middelen ingezet worden, en daar zit het woord
"klein" in. In de mockup is bijna alles klein en rustig -- de navigatie, de
namen in de ranglijst -- zodat een paar dingen écht groot kunnen zijn: de
paginatitel, de afteller, de punten. In deze app stond bijna álles in
condensed hoofdletters op twintig pixels of meer. De navigatie schreeuwde even
hard als de paginatitel ernaast, een spelersnaam woog net zo zwaar als zijn
puntentotaal, en als alles even hard schreeuwt hoor je niets.

### Wat er stiller is geworden

| wat | was | is |
|---|---|---|
| navigatie | condensed 18/21px, hoofdletters, bold | 14/15px, gewone schrijfwijze |
| naam in de stand (`.speler`) | condensed 26px, hoofdletters | 16px |
| naam in het zijpaneel (`.strij`) | condensed 24px, hoofdletters | 15px |
| speler onderin de zijbalk | condensed 20px, hoofdletters | 15px |
| racenaam in de kalender | condensed 24px, hoofdletters | 16px |
| naam in de restlijst | condensed 20px, hoofdletters | 15px |
| toelichtende tekst (`.zacht`) | 15px | 14px |

### Wat met opzet groot bleef

De racenaam op de weekendkaart, de afteller, de puntentotalen, de paginatitel
-- en de namen op het podium. Dat laatste is geen inconsistentie: een podium
ís het moment dat eruit hoort te springen, en nu de rest stil is springt het
er ook echt uit. Hetzelfde geldt voor de kop boven iemands profiel: dat is een
titel en geen lijstregel.

De coureurscodes (VER, NOR, LEC) blijven hoofdletters, want dat zíjn ze.

### Wat dit niet is

Geen nieuwe schermen, geen stat-tegels, geen iconen in de navigatie. Danny
vroeg om het design, niet om de functies uit die mockup, en dat verschil is
hier aangehouden.

Alle 65 testbestanden bleven groen: de hoofdletters kwamen van
`text-transform` in de CSS, dus `textContent` verandert niet en geen enkele
test die op tekst let merkt er iets van.

---

## Van RacePicks naar Predict the Race

Danny kocht `predicttherace.com`, en daarmee verviel de reden waarom de vorige
naam bleef staan: `racepicks.com` was bezet en uitwijken naar een `.app` of
`.nl` leek goedkoper dan hernoemen. Nu er een `.com` ligt is de naam
meeverhuisd.

De checklist uit `ROUTEKAART.md` klopte: dertien plekken, en nergens anders.
Het gewone woord "poule" is met opzet níét meeveranderd — je speelt nog steeds
in een poule, met een poulecode en een poulebaas.

### Wat er veranderde

`index.html` (22 plekken: de titel, de apple-titel, de vijf merkbalken, de
pictogramverwijzingen, en de zinnen waar de naam ín staat — die laatste aan
allebei de kanten van het woordenboek, want de Nederlandse zin ís de sleutel),
`manifest.webmanifest`, `sw.js`, de pictogrammen, en vier testbestanden die op
de naam letten.

### Twee dingen die aandacht vroegen

**`short_name` is niet dezelfde naam.** Dat is het label ónder het pictogram op
een beginscherm, en dat kapt rond de twaalf tekens af: "Predict the Race" zou
daar "Predict the…" worden. Er staat nu `PredictRace`. Dat is de enige plek waar
een tweede schrijfwijze bestaat, en het is bewust.

**Het merkblok moest opnieuw.** "RacePicks" paste op 24 pixels naast het blokje
en de wisselknop; "Predict the Race" niet — gemeten: er blijft 121 pixel over
en op 17px heeft de naam er precies 121 nodig. Precies passen is geen passen,
dus het is 16px geworden, met de ondertitel "voor jou en je vrienden" op een
eigen regel eronder. Dat is meteen de lockup uit de mockup die de aanleiding
was, en klein mag hier: een merkblok hoeft niet het luidste op het scherm te
zijn.

Onderweg heeft de talentest zijn werk gedaan. Een eerdere poging brak het
woordmerk over twee regels met een extra `<span>`, en toen zakte de sweep op
"er staat zichtbare tekst buiten `T()` om: Predict". Terecht: dat was een los
tekstdeel geworden. Het is niet op de uitzonderingslijst gezet maar opgelost —
de naam is weer één tekstknoop, en de wisselknop deelt de regel.

### Het pictogram is niet veranderd

Alleen de bestandsnaam. Het motief -- één vak in het accent op een startgrid,
"één keuze die eruit springt" -- gaat over voorspellen en niet over de oude
naam, dus het werkt bij deze net zo goed. `scripts/maak-pictogrammen.py` heeft
ze opnieuw weggeschreven; die heeft geen beeldbibliotheek nodig.

### Wat jij nog moet doen, buiten deze repo

Zie `ROUTEKAART.md`: in Google Cloud de nieuwe origin toevoegen, in Supabase de
Site URL en de Redirect URLs, een `CNAME` voor GitHub Pages, en een DNS-record.
De app zelf hoeft niets: `linkBasis()` leest `location.origin` uit, dus
uitnodigingslinks en OAuth-redirects werken op elk domein waar hij draait.

En let op het moment: een geïnstalleerde tegel pakt de naam van het moment van
installeren en werkt die niet bij. Hoe langer je wacht, hoe meer mensen
"RacePicks" op hun beginscherm houden tot ze hem weggooien en opnieuw zetten.

---

## Tweede ronde naar dat ontwerp: het ging niet alleen om de letter

De eerste pas maakte de typografie stiller, en dat was niet genoeg. Danny:
*"ik denk dat je beter moet kijken naar de voorbeelden. ook die banen zijn nog
groot, het gaat niet alleen om de lettertype maar de mockup ziet er gewoon net
wat beter uit."*

Terecht. Bij het naast elkaar leggen van zijn schermafdruk en de mockup zaten
de verschillen niet in de lettergrootte maar in vier andere dingen.

### 1. Kleur was de standaard geworden in plaats van de uitzondering

Elke rij had een balk van vier pixels aan de linkerkant: groen voor een open
race, de teamkleur voor elke coureur in de uitslag, grijs voor de rest. Op een
scherm met twintig rijen zijn dat twintig gekleurde balken, en dan betekent
kleur niets meer. In de mockup is bijna alles neutraal en licht alleen je
eigen regel op.

Die balken zijn nu drie pixels, met een kader van één pixel eromheen dat het
werk doet. De teamkleuren blijven — ze zeggen iets — maar ze domineren niet
meer.

### 2. De startlichten waren een meetinstrument geworden

Vijf balken van zes pixels hoog over de volle breedte van de kaart, met een
animatie erop. Ze namen meer ruimte dan de sessies eronder, terwijl het een
terloopse aanwijzing is hoe dichtbij de deadline is. Nu drie pixels.

### 3. De knop schreeuwde harder dan de racenaam

`.knop` stond in condensed hoofdletters op 22 pixels met letterspatiëring,
zestig pixels hoog, over de volle breedte. Dat is groter dan de naam van de
race erboven. Nu gewone schrijfwijze op 16 pixels en 52 hoog — hij blijft de
duidelijkste plek op het scherm doordat hij vol in het accent staat, niet
doordat hij het hardst roept.

### 4. De drukste regel van het scherm was de kop

Poulenaam, seizoen, aantal spelers, de afteller en de hoofdknop stonden alle
vijf op één regel. In de mockup staat het kleine regeltje *boven* de titel.
Dat is precies wat er nu gebeurt: eerst waar je bent (`SEIZOEN 2026 · 3
SPELERS`), dan hoe het heet. Eén element minder op de drukste regel.

### Rijhoogtes

Kalender 76 → 64, stand 68 → 58, zijpaneel 64 → 56, uitslagrij 52 → 46. Dat
was het andere deel van "die banen zijn nog groot": rijen met één regel tekst
op 76 pixels staan leeg.

### Onderweg een race in mijn eigen test gevonden

`toegankelijk.test.mjs` zakte in de volle suite op "beginscherm: geen koppen",
en slaagde los drie keer achter elkaar. Geen fout in de app: de eerste keuring
las de DOM vóórdat de app getekend had. `startPagina()` keert terug zodra de
pagina geladen is, maar de app tekent pas na een async import en een ronde
naar de database. Los won hij die race, in de volle suite niet. Er staat nu
een `waitForSelector('#code')` voor.

Dezelfde soort fout als die in `vangnet.test.mjs`: een test die van iets
uitgaat in plaats van erop te wachten.

## Derde ronde: de banners, de lijsten en de beweging

Danny: *"bekijk nog een keer het design. Alles moet clean zijn. mooie
overgangen en duidelijke tekst. nu is bijvoorbeeld overal de tekst aangepast
maar niet de banners."*

Opnieuw de drie mockups naast elk scherm gelegd, licht en donker, op 1280 en
op 390 pixels breed. Wat er nog anders was, zat niet meer in de letter maar in
de vlakken.

### Banners: vijf jassen werden één

Er stonden vijf soorten meldingen in de app, en elk had een eigen jasje:

| | was | is |
|---|---|---|
| `.melding` (na opslaan) | groen vlak over de volle breedte, groene tekst | paneel, ✓ in een groen rondje, zo breed als de zin |
| `.waarschuwing` (gele vlag) | geel vlak, gele tekst | paneel, ! in een geel rondje, gewone tekstkleur |
| `.leeg` (gesloten, afgelast, niets ingevuld) | stippelrand | paneel, i in een grijs rondje |
| `.uitleg` (punten per plek) | wit blok | paneel, i in een grijs rondje |
| `.bijna` (zo dichtbij, terugblik) | grijs blok | paneel, ↗ in een rood rondje |

Op de standpagina stonden er vier verschillende onder elkaar, en dan ziet een
scherm eruit als een prikbord. Nu is het overal hetzelfde paneel met een
dunne rand en 14 pixels hoek, en zegt alleen het rondje wat voor melding het
is. Het tekentje is versiering (`content: "✓" / ""`, met een lege
voorleestekst) — de zin ernaast zegt het al.

De rode vlag (geen verbinding, er ging iets mis, vastgelopen) had nog een
tweede kader binnen de kaart; een kader in een kader scheidt niets, dus dat
is weg. De jokerregel is effen in plaats van gestippeld.

Een valkuil onderweg: `.uitleg` en `.melding` zijn één doorlopende zin met
`<b>` erin. Als flexkolom werd elk stukje tekst tussen twee vetgedrukte
woorden een eigen regel ("Punten per plek: / 5 / exact, / 3 / …"). Alleen de
banners met losse alinea's (`.waarschuwing`, `.leeg`, `.bijna`) zijn nog een
flexkolom.

### Lijsten: één kaart in plaats van een toren van kaartjes

Elke regel in de stand, de kalender, de uitslag, de weekendwinnaars, de
duels, de spelers en de vragenlijst was een eigen kaartje: eigen rand, eigen
hoek, en de gap van de kolom (18 pixels) ertussen. Zo zag "die banen zijn nog
groot" er in de tweede ronde nog steeds uit. In de mockup is een lijst één
kaart met haarlijnen ertussen, zoals een instellingenlijst.

Dat is nu `.groep` (plus `.kalender`, `.strip`, `.kiesregels` en
`.vragenlijst`, die al een eigen omhulsel hadden). De regels zelf hebben geen
achtergrond en geen rand meer; die komen van de groep. De regels voor de
groep staan onderaan de stylesheet, vlak voor de breedschermregels, omdat de
haarlijn anders verliest van `border:0` op de regel zelf.

Waar een lijst los in een kolom stond, heeft hij een `<div class="groep">`
om zich heen gekregen. Eén test liep van het kopje naar de regels via
`nextElementSibling`, en die loopt nu de groep in
(`test/streep-weergave.test.mjs`).

Je eigen regel krijgt de accentstreep links en een zachte gloed die ervandaan
wegloopt (`--eigen`), zoals "Danny · YOU" in de mockup. De teamkleur in de
uitslag is geen gekleurde rand langs de hele regel meer, maar een streepje van
drie pixels tussen de plek en de code — tien regels met elk een andere kleur
aan de rand was een regenboog. De kleur komt via `style="--team:…"`.

### Overig stiller

- **Tabs** (kwalificatie/race) zijn een schakelaar in gewone letter, geen
  tweede rij condensed kapitalen van 19 pixels.
- **Het podium** heeft namen in gewone letter en panelen met een dunne rand;
  de winnaar een accentrand en een gloed in plaats van een massief rood blok.
- **"jij"** stond in gespatieerde mono en las als "j i j".
- **De seizoensvragen** zijn regels in één kaart, met keuzelijsten in dezelfde
  letter als de rest.
- **Lege plekken in de grid** hebben een streepjesrand van één pixel in plaats
  van een gestippelde balk van vijf pixels links.
- **De startknop** stond op 24 pixels; nu 17.
- **De weekendkaart** heeft een gloed linksboven en het rondenummer groot en
  bijna onzichtbaar op de achtergrond (`data-ronde` en `::after`).

### Beweging: alleen bij iets nieuws

Hier zat een echte fout. De app tekent een scherm in één klap opnieuw, en dat
gebeurt vaak. Animaties hingen aan vaste klassen (`.slot.vol`, `.speler`),
dus die speelden bij elke keer tekenen opnieuw af: na elke gekozen coureur
reed de hele startgrid opnieuw binnen. En aanwijzen met de muis schoof rijen
vier pixels opzij en liet knoppen omhoogspringen.

Nu staat er `data-intro="plek|sleutel"` op wat mag opkomen: de kolommen
(sleutel = het scherm), het paneel van een race (sleutel = het tabblad), de
melding (sleutel = de tekst), elke gevulde plek in de grid (sleutel = de
coureur) en de toegangskaarten. `markeerNieuw()` draait mee in de bestaande
MutationObserver en geeft alleen een element waarvan de sleutel veranderd is
de klasse `.intro`. Wordt er binnen de animatie opnieuw getekend met dezelfde
sleutel, dan loopt hij door waar hij was (een negatieve `animation-delay`) in
plaats van halverwege stil te vallen. Iets nieuws ín iets dat zelf al opkomt
beweegt niet nog eens apart.

Aanwijzen verandert nu alleen de achtergrond. Daarvoor is er een eigen kleur,
`--zweef`: op `--paneel2` zakte de kleinste grijze tekst naar 4,19 — de
contrasttest ving dat, doordat de muis na het meedoen toevallig boven een
kalenderregel stond. In het donker is `--zweef` iets díeper dan het paneel,
want alles lichter haalt `--ink3` niet. Om dezelfde reden is er
`--accent-tekst` voor "jij": het gewone accent haalt 4,52 op wit en zakt op de
gloed eronder.

Met "liever minder beweging" staat alles uit, zoals al het geval was.

### Wat er getest wordt

- `test/ontwerp.test.mjs` (nieuw, 17 controles): alle banners dezelfde hoek,
  hetzelfde vlak, een effen rand en een tekentje; uitslag en stand als één
  kaart zonder gaten tussen de regels; een ander scherm en een nieuwe melding
  komen op, opnieuw tekenen op hetzelfde scherm niet; bij de tweede keuze in
  de grid beweegt alleen de nieuwe plek; met minder beweging beweegt niets.
  Gemeten met `getAnimations()`, dus wat de browser echt afspeelt. Elke
  controle is nagelopen met een mutant die precies die verbetering terugdraait
  (negen stuks), en zakte telkens op de juiste plek.
- `test/toegankelijkheid.test.mjs` keurt het contrast nu op zes schermen in
  plaats van alleen het overzicht (open race, gesloten race, stand, poule,
  profiel), en telt een doorzichtig vlak op bij wat eronder ligt. Eerst werd
  `rgba(…, .12)` gelezen alsof het massief was. Een knop die uitgeschakeld is
  telt niet mee (WCAG 1.4.3 zondert die uit).

## De jaarwisseling: geen jaartal meer om bij te werken

Danny vroeg wat de volgende fase was. De routekaart was af, dus eerst gekeken
wat er vanzelf mis zou gaan als niemand iets deed. Dat bleek de jaarwisseling:

- `.github/workflows/sync.yml` gaf `SEIZOEN: '2026'` mee, en `scripts/sync.mjs`
  viel zonder die regel ook terug op 2026. De kalender van 2027 was dus nooit
  opgehaald.
- De app had al een knop **Begin aan 2027**, maar wie daarop drukte kwam in een
  lege kalender — zonder foutmelding, want er ging niets mis. Er kwam alleen
  niets.
- `poule_aanmaken()` nam `max(races.season)`. Zodra de kalender van 2027 er wél
  zou staan, begon een poule uit november in 2027, met de laatste races van
  2026 nog voor de deur.
- De controletabel telde overal `season = 2026`, en had in januari
  "seizoen 2026 rond: ok" gezegd over een jaar dat niemand meer speelt.
- `controle-kalender.mjs`, `controle-coureurs.mjs`, `controle-stand.mjs` en
  `verkennen.mjs` stonden ook op 2026.

### Hoe de sync nu kiest

`scripts/seizoenen.mjs` beslist per ronde, zonder netwerk en dus te testen:

- **Uitslagen** van elk seizoen waar nog iets te halen valt: een race die nog
  komt, een race die op zijn uitslag wacht, of een race die minder dan tien
  dagen geleden gereden is (de herkeuringen lopen tot 32 uur, afgelast volgt
  na zeven dagen). Rond de jaarwisseling zijn dat er twee.
- **Kalender** van het volgende seizoen zodra de finale minder dan zestig dagen
  weg is. Zolang OpenF1 er niets van heeft kost dat één licht verzoek per
  ronde: `kalender()` stopt na een lege lijst races en vraagt de kwalificaties
  en sprints er niet achteraan. Voor 2026 (finale 6 december) begint dat rond
  7 oktober.
- Een lege database begint bij het jaar van vandaag. `SEIZOEN` meegeven kan nog
  steeds, en doet dan wat het altijd deed: alleen dat seizoen.

Drie dingen die erbij moesten:

- **Een dagelijkse kalenderronde** (tweede cron in `sync.yml`, 04:23 UTC, met
  `KALENDER=true`). De kalender van volgend jaar komt nu maanden voor de eerste
  race binnen, en tot die tijd kan er nog van alles schuiven. Eerst werd de
  kalender alleen opgehaald als hij leeg was of als iemand op de knop drukte;
  een verschoven race midden in het seizoen bleef dus ook staan zoals hij
  stond. Dezelfde route als de knop, dus niets nieuws: rondenummers blijven
  vast, nep-records worden doorgestreept, dubbelen opgeruimd.
- **Een rem op deelnemerslijsten van ver vooruit** (`lijstKanWachten`). Een race
  zonder lijst werd elke ronde opnieuw gevraagd, hoe ver weg ook. Binnen een
  seizoen maakte dat niet uit — OpenF1 zet de inschrijflijst van het seizoen bij
  elke sessie — maar vierentwintig races van volgend jaar zonder lijst waren
  vierentwintig verzoeken per ronde geweest, maandenlang, voor niets. Zo'n
  race wacht nu op de dagelijkse ronde, tot hij binnen het verversvenster van
  veertien dagen komt.
- **Nooit een lege agenda.** `schrijfAgenda()` schrijft niets als er geen races
  zijn, en de agenda heet voortaan "Predict the Race" in plaats van
  "F1 Poule 2026": rond de jaarwisseling staan er twee seizoenen in.

### In de database

- `poule_aanmaken()` kiest het seizoen van de eerstvolgende race (niet
  afgelast), anders het laatste seizoen dat er is, anders het jaar van vandaag.
- De controletabel gaat over `controle_seizoen()`: het eerste seizoen met een
  race die nog niets heeft, anders het laatste. Een race die blijft hangen
  houdt de tabel dus bij het oude jaar — die hoort in beeld te blijven, ook als
  de nieuwe kalender er al is. De labels schuiven mee ("races in 2027",
  "seizoen 2027 rond").
- De standaard van `pools.season` is het jaar van vandaag in plaats van 2026.
  Niets leunt erop, maar een vast jaartal als standaard is een val.

**Dit moet in Supabase gedraaid worden** (`schema.sql` in de SQL Editor, zoals
altijd), en wel vóór 7 oktober. Daarna kan de sync de kalender van 2027 al
binnenhalen, en met het oude `poule_aanmaken()` zou een nieuwe poule dan in
2027 beginnen. De sync zelf hoeft niets: die draait vanaf de merge op de
nieuwe manier.

### In de app

Het racesoverzicht zegt het nu als het seizoen erop zit. De poulebaas krijgt
daar de knop om door te schuiven (hij stond alleen onder Poule → beheer, en in
januari opent niemand dat); de rest leest "Zodra de poulebaas doorschuift naar
2027 staat hier de nieuwe kalender". Wie terugbladert naar een afgelopen jaar
krijgt het aanbod niet.

### Hoe het getest is

- `test/sync-seizoenen.test.mjs` (27): de regel zelf, van midden in het seizoen tot
  januari, met de randen (de dag voor de zestig, een race zonder tijd, een lege
  uitslag).
- `test/jaarwisseling.test.mjs` (25): de échte `sync.mjs` als los proces tegen
  een nagebootste OpenF1 en PostgREST (`OPENF1_URL` is daarvoor de enige
  nieuwe knop). Zeven fases: midden in het seizoen, vijf weken voor de finale
  zonder 2027, OpenF1 publiceert 2027, de finale, januari, de dagelijkse ronde,
  een lege database. De scripts worden naar een tijdelijke map gekopieerd
  zodat de echte `kalender.ics` niet overschreven wordt. Vijf mutanten (vast op
  2026, geen stop bij een lege kalender, een lege agenda, geen rem op de
  lijsten, geen dagelijkse ronde) zakken elk op de juiste controle.
- `test/seizoenswissel.test.sql` (10): de controletabel en `poule_aanmaken()`
  over de jaarwisseling. Tegen het oude schema zakt hij op de poule uit
  november; met de view terug op 2026 op "na de finale".
- `test/seizoenseinde.test.mjs` (17): het racesoverzicht voor de poulebaas en
  voor een gewone speler, doorschuiven met en zonder kalender van volgend jaar.
- In `test/controle.test.sql` zocht de controle op een lege kalender naar het
  label "seizoen 2026 rond". Vanaf 2027 had hij niets gevonden, en
  `null <> 'geen kalender'` laat een `if` stilletjes slagen. Nu `like` en
  `is distinct from`.

## Een landingspagina in zeven talen

Danny: *"zullen we een landingpagina maken in alle talen net zoals
padel-bracket.com? voeg gewoon toe wat we geleerd hebben met SEO, GEO, AEO
enz."*

### De opbouw, zoals bij padel-bracket.com

| url | wat |
|---|---|
| `/` | landingspagina, Nederlands |
| `/en/` `/de/` `/fr/` `/es/` `/it/` `/pt/` | dezelfde pagina in zes andere talen; `/en/` is x-default |
| `/app/` | de app (was `/`) |
| `/sitemap.xml` `/robots.txt` `/llms.txt` `/404.html` | voor zoekmachines en taalmodellen |

De pagina's worden gemaakt door `scripts/maak-site.mjs` uit `site/teksten.mjs`
en staan gewoon in de repo — GitHub Pages serveert ze zoals ze zijn, dus er is
nog steeds geen bouwstap. Een tekst aanpassen is: `site/teksten.mjs` bewerken,
`node scripts/maak-site.mjs` draaien, alles committen. Vergeet je het tweede,
dan zakt `test/site.test.mjs`.

De punten in de puntentabel komen niet uit de teksten maar uit de app: de
generator leest `VRAGEN`, `PRESETS` en de formule uit `scoreLijst()` in
`app/index.html`. Verandert daar iets, dan klopt de pagina na één keer
opnieuw genereren vanzelf.

De schermafdrukken en deelplaatjes (`site/beeld/`, `site/og/`) maakt
`scripts/maak-beelden.mjs`, met de nabootsing uit de tests en verzonnen namen.
Alleen nodig als de app er anders uit is gaan zien. Sinds 13 oktober in alle
zeven talen: `site/beeld/<scherm>-<taal>-<licht|donker>.jpg`, en elke
voorpagina neemt die van zijn eigen taal.

### De app naar app/, zonder dat er iets breekt

Alles wat er al rondging wijst naar `/`: uitnodigingen in groepsapps
(`?code=RTM026`), je eigen link (`&speler=`), gedeelde profielen
(`?profiel=`), inloglinks uit de mail en van Google (`#access_token=`, of
`?code=` met een lange sleutel), en elke app die op een beginscherm staat.
Bovenin de landingspagina staat daarom een scriptje, vóór alles, dat die
bezoekers doorstuurt naar `app/` met alles wat er in de adresbalk stond:

- elke querystring behalve campagnevlaggetjes (`utm_…`, `fbclid`, `gclid`);
- een hash met een `=` erin (een inlogsleutel; `#faq` blijft gewoon hier);
- een app op het beginscherm van een iPhone (`navigator.standalone` — daar
  wordt de start_url nooit bijgewerkt). Eerst stond hier ook `display-mode:
  standalone`; dat is eruit, zie "Linkvoorbeelden en het foutbalkje";
- een terugkerende speler (er staat een poule op dit toestel), behalve als hij
  van een eigen pagina komt: wie vanaf `/en/` of vanuit de app naar `/` klikt,
  wil de folder juist lezen.

Verder: de app verwijst met `../` naar de lettertypen, de pictogrammen, het
manifest en `sw.js`, die allemaal in de hoofdmap blijven. `sw.js` blijft daar
met opzet, zodat een eventueel pushabonnement op dezelfde plek blijft hangen.
Het manifest heeft nu `"id": "./"` (dezelfde identiteit als voorheen, zodat
een geïnstalleerde app niet als nieuwe app geldt) en `"start_url": "app/"`.
De agendalink wordt met `new URL('../kalender.ics', …)` gemaakt; plakken gaf
`app/kalender.ics`, een 404 — de test ving dat. En de app staat op `noindex`:
de landingspagina is de pagina om gevonden te worden, en een uitnodiging met
een poulecode erin hoort niet in zoekresultaten.

Nieuwe uitnodigingen wijzen meteen naar `app/?code=…`; `linkBasis()` volgt de
plek van de pagina. Het doorsturen is er alleen voor wat er al rondgaat.

### Wat er van padel-bracket.com is overgenomen

- **Alles in de HTML zelf.** De meeste AI-crawlers (GPTBot, ClaudeBot,
  PerplexityBot) voeren geen JavaScript uit; wat pas na een script op het
  scherm komt, bestaat voor hen niet.
- **Een antwoordblok bovenaan** ("Wat is Predict the Race?"), een alinea die
  zonder context te citeren is. Vragen als koppen, antwoorden eronder.
- **De puntentelling als echte `<table>`**, en dezelfde tabel in `llms.txt`.
  Tabellen worden door zoekmachines en taalmodellen het makkelijkst letterlijk
  overgenomen.
- **JSON-LD** in één `@graph`: WebSite, Organization, WebPage (met speakable
  en dateModified), WebApplication (gratis, featureList, schermafdrukken),
  FAQPage en HowTo. De FAQ in de JSON-LD is woord voor woord de FAQ op het
  scherm; Google negeert een FAQPage die iets anders zegt dan de pagina.
- **hreflang wederkerig** op elke pagina en in de sitemap, x-default naar
  `/en/`, canonical naar zichzelf.
- **robots.txt die de taalmodellen uitdrukkelijk toelaat**, en `llms.txt` met
  de feiten in het Engels: wat het is, hoe het werkt, de punten, de FAQ.
- **Een deelplaatje per taal** (1200×630) voor WhatsApp en sociale media, met
  de kop in die taal.
- **Wie het maakt** (E-E-A-T): een blok met de maker, een link naar de
  broncode, en de disclaimer dat dit geen officiële F1-app is.

### Wat er anders is dan bij padel-bracket.com

- **Geen automatische doorverwijzing op browsertaal.** padel-bracket stuurt
  een bezoeker met een Engelse browser van `/` naar `/en/`. Googlebot crawlt
  met een Engelse browser, dus die ziet de Nederlandse pagina dan nooit. Hier
  staat in plaats daarvan een balkje "This page is also available in English",
  en een taal die je zelf kiest wordt onthouden.
- **Geen analytics en geen lettertypen van Google.** De app belooft "geen
  trackers" en laadt niets van buiten; de pagina ervoor doet hetzelfde. De
  test controleert dat er geen enkel verzoek naar een andere host gaat.
- **De app zegt eerlijk dat hij in twee talen is.** De Duitse, Franse,
  Spaanse, Italiaanse en Portugese pagina's zeggen in de FAQ dat de app zelf
  in het Engels en Nederlands is.

### Wat pas werkt als het domein gekoppeld is

Canonical, hreflang, sitemap en deelplaatjes wijzen naar
`https://predicttherace.com`. Zolang de site op
`dannydevis.github.io/F1-Poule/` staat, doet dat weinig: `robots.txt` en de
sitemap worden alleen gelezen in de hoofdmap van een domein, en die is daar
van GitHub. De pagina's werken wel gewoon (alle links zijn relatief), maar
voor zoekmachines telt het pas vanaf de koppeling. Zie het hoofdstuk
hieronder en `BEDIENING.md` §15.

### Hoe het getest is

- `test/site.test.mjs` (159 controles): per taal de taal, titel- en
  omschrijvingslengte, één h1, canonical, de hreflang-set, geldige JSON-LD
  met FAQ en HowTo gelijk aan het scherm, de punten uit de app, alt-teksten,
  links die bestaan, contrast in licht en donker, geen horizontale scroll op
  360 pixels. Daarnaast: geen verzoek naar een andere host, geen 404, de app
  op noindex met een manifest dat naar `app/` wijst, en sitemap, robots.txt,
  llms.txt en 404.html. Vijf mutanten (een hreflang weg, een ander FAQ-antwoord
  in de JSON-LD, Google Fonts erbij, noindex weg, andere punten in de app)
  zakken elk op de juiste controle.
- `test/doorsturen.test.mjs` (19): elke route van `/` naar de app en elke
  route die op de landingspagina hoort te blijven, plus het codeveld en de
  agendalink. Zeven mutanten, elk gevangen.
- Voor beide draait de site zoals GitHub Pages hem serveert: `startSite()` in
  `test/hulp.mjs`, met de nabootsing in plaats van Supabase.
- De contrasttest ving de kolomkoppen van de puntentabel (4,19 in licht) en
  witte tekst op de rode knop in donker; allebei rechtgezet.

## Het eigen domein: predicttherace.com

Op 24 september 2026 is de repo omgezet naar `predicttherace.com`. Dat was
weinig werk, omdat bijna alles al zo gebouwd was dat het domein er niet toe
doet: de app leest zijn eigen adres uit de adresbalk (`linkBasis()`), de links
op de landingspagina zijn relatief, en canonical, hreflang, sitemap en
deelplaatjes wezen al naar het domein. Wat de gebruiker nog moet doen (DNS,
GitHub Pages, Supabase, Google Cloud, zoekmachines) staat stap voor stap in
`BEDIENING.md` §15.

### Wat er veranderd is

- **`APP_URL` in `scripts/sync.mjs`** wijst nu naar
  `https://predicttherace.com/app/`. Dat adres komt in elk agenda-item en in
  elke melding. Bewust de app en niet de landingspagina: wie op een deadline
  tikt wil invullen. `kalender.ics` noemde tot de eerstvolgende sync-run nog
  het oude adres; de sync schrijft hem dan zelf opnieuw, want hij vergelijkt
  het hele bestand en niet alleen de races. Dat was dezelfde middag: een
  handmatige run na de koppeling zette het nieuwe adres in alle 96 links.
- **De documentatie**: de "Live op"-regels, de voorbeeldlinks en de
  Redirect URL in `BEDIENING.md`. In de oude hoofdstukken hierboven staat het
  oude adres nog waar het over toen gaat.
- **Een opmerking in de app** die het oude adres noemde. Onschuldig, maar hij
  zat in wat de browser binnenkrijgt, en de nieuwe test kijkt daarnaar.

### Wat er met opzet níét in zit: het `CNAME`-bestand

GitHub Pages leest het domein uit een bestand `CNAME` in de hoofdmap. Zet je
dat erin voordat de DNS klaarstaat, dan stuurt GitHub `dannydevis.github.io`
al door naar een domein dat nog nergens heen wijst, en is de site plat. En een
PR die automatisch samenvoegt wacht niet op de DNS.

Maar het hoeft ook niet: wie het domein onder Settings → Pages opslaat, krijgt
van GitHub zelf een commit met dat bestand in `main`. Dan valt het moment
vanzelf goed, want je slaat het pas op als de DNS-controle groen is.
`test/domein.test.mjs` loopt het na zodra het er staat.

### Wat er gebeurt met alles wat al rondging

GitHub stuurt `dannydevis.github.io/F1-Poule/<pad>?<rest>` door naar
`predicttherace.com/<pad>?<rest>`. Een oude uitnodiging (`…/F1-Poule/?code=`)
komt dus op de landingspagina uit, en die stuurt hem door naar `app/` — het
doorsturen uit het vorige hoofdstuk. Oude inloglinks idem. Agenda-abonnementen
op `…/F1-Poule/kalender.ics` volgen de doorverwijzing.

`404.html` rekent zijn weg naar huis nog steeds uit voor beide adressen. Op het
domein is de tak voor `/F1-Poule/` dode code, maar tot de koppeling is hij
precies wat de site bij elkaar houdt.

Wat níét meegaat is wat de browser per adres bewaart: welke poule, wie je
bent, het anonieme account. Op het nieuwe domein begint iedereen één keer
opnieuw. Met Google of een gekoppeld mailadres is dat één tik; zonder moet de
poulebaas de speler losmaken. `BEDIENING.md` §15, stap 0, heeft de query om te
zien wie het betreft. Er is geen manier om dat vanuit de code over te zetten:
zodra het domein gekoppeld is draait er op het oude adres geen regel
javascript meer, want GitHub verwijst door voordat er een pagina is. De
service worker verandert daar niets aan; die onderschept niets.

### Hoe het getest is

`test/domein.test.mjs` (6 controles, 7 met een `CNAME`): `BASIS` is een kaal
https-adres, `APP_URL` is `<BASIS>/app/`, de workflow overschrijft hem niet
met iets anders, `CNAME` noemt precies het domein, geen geserveerd bestand
noemt nog `dannydevis.github.io`, en de app, de service worker en het manifest
noemen geen vast domein. Acht mutanten, elk op de juiste controle gezakt:
`APP_URL` terug naar het oude adres en naar de landingspagina, een andere
`APP_URL` in de workflow, `CNAME` met `https://` en met `www.`, het oude adres
terug in een opmerking in de app, het domein in de service worker, en `BASIS`
met een slash erachter. Een goede `CNAME`, met en zonder regeleinde, slaagt.

### Gekoppeld, dezelfde dag

Het domein staat bij TransIP. Op 24 september 2026 zijn daar de vier A-records
en de `www`-CNAME naar `dannydevis.github.io` gezet; de mailrecords van TransIP
(`transip-*._domainkey`, `_dmarc`) staan ernaast en bijten niet. Daarna, in
deze volgorde: het domein opgeslagen onder Settings → Pages (GitHub zette
`CNAME` zelf in `main`), het certificaat en Enforce HTTPS, Supabase (Site URL en
Redirect URLs), Google Cloud (JavaScript origin, en onder Branding de
startpagina en de links naar privacy en voorwaarden), Search Console met de
sitemap, en Bing.

Wat anders liep dan het stappenplan zei, en daarin inmiddels verbeterd is:

- **Bing kan een Domain-property uit Search Console niet overnemen.** De
  import zegt dan "we didn't find any sites from GSC". Handmatig toevoegen met
  een CNAME naar `verify.bing.com` werkte wel.
- **De agenda hoefde niet op de dagelijkse run te wachten.** `schrijfAgenda()`
  draait bij elke sync-run; een handmatige run was genoeg.
- **Google Branding verwees voor privacy en voorwaarden naar het oude adres.**
  Die links stonden nergens in de repo, dus ook de test kon ze niet vinden.

## De privacyverklaring als losse pagina

De verklaring stond alleen in de app, onder Profiel. Dat was genoeg voor wie
al speelt, maar niet voor wie wil weten waar hij aan begint, en niet voor
Google: het inlogscherm vraagt om een openbare link naar een
privacyverklaring. Daar stond nog het oude adres, en daar stond alleen de
landingspagina.

Nu staat hij op `predicttherace.com/privacy/` en `/en/privacy/`. Twee talen,
net als de app; de Duitse, Franse, Spaanse, Italiaanse en Portugese
landingspagina's linken naar de Engelse, en zeggen dat erbij.

### Hoe het in elkaar zit

- **`site/privacy.mjs`** heeft de tekst, het contactadres (`CONTACT`) en de
  datum. Geen HTML in de tekst; de sjabloon maakt links van `{contact}` en
  `{ap}` (de Autoriteit Persoonsgegevens).
- **`scripts/maak-site.mjs`** maakt er de twee pagina's van, met dezelfde kop,
  letters en kleuren als de landingspagina maar zonder hero, plaatjes of
  taalbalkje. Ze staan in de sitemap (met hreflang tussen de twee) en in
  `llms.txt`. Elke landingspagina linkt ernaar vanuit het blok "Geen
  advertenties" en vanuit de voet.
- **De app** heeft nu een contactadres (`PRIVACY_CONTACT`), als maillink, en
  een link naar de losse pagina in zijn eigen taal. Links in een `.uitleg`
  hebben de tekstkleur met een streep eronder; zonder dat werden ze het blauw
  van de browser, en dat haalt op donker het contrast niet.

### Wat er inhoudelijk bij kwam

De pagina zegt twee dingen die de app nog niet zei:

- **GitHub Pages ziet je IP-adres.** Dat doet elke webserver, en de site en de
  app staan daar. Het staat nu ook in de app, onder "Waar het staat".
- **Wat de app op je toestel bewaart**: in welke poule je zit, wie je bent en
  je taal. Geen trackingcookie, maar het hoort gezegd.

En de rechten die er horen te staan: inzien en weghalen (in de app zelf),
corrigeren of vragen (per mail), en klagen bij de Autoriteit
Persoonsgegevens.

### Het contactadres is publiek

Het staat op de site en in deze openbare repo. Wie het ooit wil vervangen
door een adres op het domein (`privacy@predicttherace.com` als doorsturing
bij TransIP), verandert `CONTACT` in `site/privacy.mjs` en `PRIVACY_CONTACT`
in de app, en draait de generator. De test zakt als er maar één van de twee
verandert.

### Hoe het getest is

`test/privacypagina.test.mjs` (45 controles):

- Het contactadres is in de app en op de pagina hetzelfde.
- De diensten die de app noemt staan ook op de pagina, en andersom, in beide
  talen. Dezelfde beloften ook: IP-adres, "alleen als je het zelf koppelt",
  "geen trackers", "niet terug te draaien". De zinnen staan in de broncode van
  de app in stukken (`'… zelf ' + 'koppelt'`), dus de test plakt die eerst aan
  elkaar.
- De pagina's zelf: taal, titel en omschrijving, één h1 en een h2 per
  onderwerp, canonical, hreflang, geen verzoek naar buiten, geen 404, geen
  kapotte link, contrast in licht en donker, geen horizontale scroll op 360
  pixels.
- Elke landingspagina linkt ernaar, en de app ook, in zijn eigen taal. Het
  adres bestaat (200), het contactadres is een maillink, en de links hebben
  de tekstkleur.

Acht mutanten, en elk ervan zakt op de controle die erbij hoort:

- een ander adres in de app;
- esm.sh weg van de Nederlandse pagina;
- Apple en Mozilla weg uit de app;
- de voetlink weg;
- de app die altijd naar de Nederlandse pagina linkt;
- de linkkleur weg;
- x-default naar de Nederlandse pagina;
- het adres als tekst in plaats van als maillink.

`test/site.test.mjs` verwacht de twee pagina's nu ook in de sitemap.

## Het logo en het deelplaatje

Op 24 september 2026 kwam Danny met een logo (een P die uit drie banen lijkt
te bestaan, oranje op zwart) en een ontwerp voor het plaatje dat verschijnt
als iemand een link deelt: een baan van bovenaf, met links PREDICT THE RACE,
een korte regel en het domein. Beide zitten er nu in.

### De bron

`site/bron/` bewaart wat hij aanleverde, zodat alles opnieuw te maken is:

- `pictogram.png`: de P op zwart, 512×512. Het app-pictogram.
- `logo.webp`: de P los, doorzichtig, 1254×1254. Voor de meldingsbadge, en
  voor later (een logo in de kop van de site of de app).
- `baan.webp`: de achtergrond van het deelplaatje, zonder tekst.

### De pictogrammen: `scripts/maak-pictogrammen.mjs`

- **Gewoon** (192 en 512): de bron zelf. De 512 gaat er ongewijzigd in; de
  PNG-encoder van de browser zou hem bijna twee keer zo groot maken.
- **Maskable** (192 en 512): Android knipt er een cirkel of druppel uit, en
  alleen het middelste rondje van 80% blijft gegarandeerd staan. De poot van
  de P ligt in de bron op 44% van het midden, dus net buiten. In de maskable
  versie staat hij op 82%. Het manifest had één bestand voor allebei
  (`"any maskable"`); dan kies je tussen een afgeknipte poot en een pictogram
  dat overal te klein staat. Nu zijn het vier regels.
- **iPhone** (180): op zwart, want iOS maakt doorzichtig zwart of wit.
- **Meldingsbadge** (96): het icoontje in de statusbalk van Android. Daar telt
  alleen de vorm; een volledig plaatje wordt een wit vierkantje. Dit is de P
  uit `logo.webp` in wit op doorzichtig, en `sw.js` gebruikt hem.
- **`favicon.ico`** (16, 32, 48): wat browsers en zoekmachines vanzelf
  opvragen, ook op `404.html`. Een ICO mag PNG's bevatten; het script schrijft
  de kop zelf.

Wie de app al op zijn beginscherm heeft: Android haalt het nieuwe pictogram
binnen een paar dagen zelf op, een iPhone pas als je hem opnieuw toevoegt.
Door de verhuizing naar het domein moest iedereen dat toch al.

### De deelplaatjes: `scripts/maak-beelden.mjs og`

Eén per taal, in `site/og/`. De achtergrond, de rode streep, PREDICT THE RACE
en het domein zijn overal hetzelfde; de regel eronder komt uit `ogRegel` in
`site/teksten.mjs` ("Voorspel. Speel. Win.", "Predict. Play. Win.",
"Tippen. Spielen. Gewinnen." enzovoort).

De maten zijn nagemeten op zijn voorbeeld, en de letter is dezelfde:
DejaVu Sans. Dat is niet de letter van de site, maar wel die van het ontwerp.
Hij staat op elke Linux en niet op een Mac, dus het script stopt als hij
ontbreekt, in plaats van stilletjes in een andere letter te tekenen. Het
stopt ook als een regel zo lang is dat hij onder de baan doorloopt.

Ongeveer 126 kB per plaatje. WhatsApp laat een voorbeeld weg boven de
300 kB. De landingspagina's zeggen er nu ook bij dat het een JPEG is
(`og:image:type`).

Een link die al eens gedeeld is, houdt bij WhatsApp en Facebook het oude
plaatje tot hun cache verloopt. Via de Sharing Debugger van Facebook
(developers.facebook.com/tools/debug) kun je die voor een adres verversen,
en dat geldt dan ook voor WhatsApp.

### Hoe het getest is

`test/beelden.test.mjs` (50 controles):

- elk pictogram op zijn maat, en het manifest met een gewone en een aparte
  maskable versie;
- de P binnen de veilige cirkel. De test bekijkt ook dat de gewone versie
  daar wél buiten steekt, anders bewijst die controle niets;
- de pictogrammen voor iPhone en maskable nergens doorzichtig, de badge wit
  op doorzichtig;
- `favicon.ico` met 16, 32 en 48;
- per taal een eigen JPEG van 1200×630 onder de 300 kB, met een eigen regel;
- op elke pagina een link naar favicon en iPhone-pictogram, en die bestaan.

Negen mutanten, en elk ervan zakt op de controle die erbij hoort:

- de gewone versie als maskable;
- het manifest terug naar `"any maskable"`;
- een doorzichtig iPhone-pictogram;
- de badge terug naar het volle pictogram;
- geen `favicon.ico`;
- het Duitse plaatje gelijk aan het Engelse;
- een Italiaans plaatje van 438 kB;
- `og:image:type` weg;
- de privacypagina zonder favicon.

`test/eerste-indruk.test.mjs` eiste dat élk pictogram in het manifest
maskable was: precies de oude opzet. Die controle vraagt nu om een gewone en
een maskable versie, allebei in 192 en 512.

## Linkvoorbeelden en het foutbalkje

Dezelfde avond stuurde Danny drie schermafdrukken. Joey had om 17:37 in
iMessage een link gekregen met het grote deelplaatje eronder, zoals het hoort.
Om 18:09, na het nieuwe logo, gaven iMessage en WhatsApp bij dezelfde link
alleen een klein pictogram. WhatsApp zette er "Het F1-voorspelspel voor jou en
je vrienden. Voorspel de grid, …" bij, en dat is niet de omschrijving van de
voorpagina maar die van de app. Het voorbeeld was dus van `app/` gemaakt. Op
de derde schermafdruk stond in de app het balkje "Er ging iets mis op de
achtergrond", zonder te zeggen wat.

### Een link naar de app kreeg geen deelplaatje

`app/index.html` had geen enkele `og:`-tag. Elk voorbeeld van een app-adres
viel daardoor terug op het pictogram en de gewone omschrijving. Dat gold ook
voor elke uitnodiging, want die wijzen sinds de verhuizing naar
`app/?code=…`. Nu heeft de app dezelfde deeltags als de Nederlandse
voorpagina: titel, omschrijving, het deelplaatje van 1200×630 en
`summary_large_image`.

Twee keuzes daarin:

- **Geen `og:url`.** Anders wijst het voorbeeld naar `app/` zonder de
  `?code=` erachter, en is de uitnodiging kwijt voor wie erop tikt.
- **Het plaatje met het volle adres.** Een relatief adres pakt niet elke app
  op. Het is de enige plek waar de app zijn eigen domein noemt;
  `test/domein.test.mjs` sluit die tags uit van de regel "de app noemt geen
  domein", en controleert dat ze gelijk zijn aan `BASIS` en aan
  `teksten.nl`.

### Waarom de voorpagina in het voorbeeld de app werd

Het doorstuurscriptje op `/` stuurde ook alles door wat zich als
`display-mode: standalone` meldt. Dat was bedoeld voor geïnstalleerde apps
met de oude `start_url`. Maar de onzichtbare browservensters waarmee
berichtenapps een voorbeeld maken, melden zich waarschijnlijk ook zo: er zit
geen adresbalk omheen. Dan kreeg een gedeelde link naar de voorpagina het
voorbeeld van de app. Waarom het om 17:37 nog goed ging en om 18:09 niet, is
hier niet na te spelen: een echte iPhone kunnen we niet naspelen, en de site
is vanuit deze omgeving niet bereikbaar.

De regel is eruit. Er blijft `navigator.standalone` voor een app op het
beginscherm van een iPhone. Op Android heeft een geïnstalleerde app toch al
een poule op het toestel, en valt dus onder de regel van de terugkerende
speler. Zou een voorbeeld desondanks bij de app uitkomen, dan krijgt het nu
in elk geval het grote plaatje (zie hierboven).

### Het balkje zegt nu wat er misging

Op een telefoon is er geen console, dus "er ging iets mis" kon niemand
verder helpen. Nu staat de melding er in klein schrift onder (hooguit 160
tekens), en die staat dan op de schermafdruk die iemand stuurt.

Eén soort fout krijgt geen balkje meer: `AuthRetryableFetchError`. Dat is
supabase-js dat op de achtergrond je inlog ververst terwijl de verbinding
hapert, meestal net als een telefoon het tabblad weer wakker maakt. Het
probeert dat zelf opnieuw, en aan het scherm verandert niets. Of dit de fout
van Danny's schermafdruk was, weten we niet. De volgende keer staat het erbij.

### Daarna: "Script error."

Een half uur later stond de oorzaak er voor het eerst onder: `Script error.`
Meer zegt een browser niet over een fout in een script van een andere
herkomst: geen melding, geen regel, geen foutobject. In deze app is dat nooit
de app zelf. Die staat als één script in de pagina, en supabase-js komt als
module van esm.sh binnen, en van een module geeft de browser de echte melding
door. Wat overblijft is wat Safari er zelf in zet: een extensie, een
advertentieblokker, een wachtwoordbeheerder. Daar kan de speler niets mee, en
het scherm klopt er gewoon om. Zo'n fout geeft nu geen balkje meer. Elke fout
mét inhoud nog steeds wel.

### Waarom de voorpagina voor Danny zelf de app is

Tikte Danny op predicttherace.com, dan kwam hij meteen in de app. Dat is de
regel van de terugkerende speler: wie een poule op het toestel heeft en de
site intikt of een link volgt, wil naar zijn poule. Een nieuwe bezoeker, en
het voorbeeld in een berichtenapp, zien de voorpagina wel. Wie met een poule
toch de voorpagina wil zien, komt er via een eigen pagina (de privacypagina
→ "Naar de voorpagina"), via `/en/` (alleen `/` stuurt door), of in een
privévenster.

Danny wilde het doorsturen zo houden, maar ook een weg terug. Die staat nu
onderaan **Profiel**: "Naar de voorpagina", in de taal van de app. Het
doorstuurscriptje laat iedereen staan die van een eigen pagina komt. Die
controle stond ná die van de iPhone-beginschermapp, en daardoor stuurde zo'n
app je meteen weer terug. Nu staat hij ervoor. `test/doorsturen.test.mjs`
loopt het na, in het Nederlands, in het Engels en als iPhone-beginschermapp.
Drie mutanten zakken elk op de juiste controle: de volgorde terug, geen knop,
en altijd de Nederlandse voorpagina.

### Hoe het getest is

- `test/domein.test.mjs`: de app heeft het deelplaatje met het volle adres,
  dezelfde titel en omschrijving als de voorpagina, en geen `og:url`. Buiten
  die tags noemt de app nog steeds geen domein.
- `test/doorsturen.test.mjs`: een iPhone-beginschermapp (`navigator.standalone`)
  gaat naar de app. Een venster dat zich als standalone meldt zonder poule op
  het toestel (een linkvoorbeeld) blijft op de voorpagina.
- `test/vangnet.test.mjs`: een haperende inlogverversing geeft geen balkje,
  een "Script error." zonder inhoud ook niet; een andere losse fout wel, met de
  melding erbij.

Acht mutanten, en elk ervan zakt op de controle die erbij hoort:

- geen `og:image` in de app;
- een `og:url` in de app;
- een andere titel in de app;
- het domein buiten de deeltags;
- de `display-mode`-regel terug;
- de iPhone-regel weg;
- de haperende verbinding die weer een balkje geeft;
- geen foutmelding in het balkje;
- en later, bij "Script error.": het filter weg (twee controles zakken).

## Het logo in de kop, waar het rode blokje stond

Het rode vierkantje naast de naam, in de app en op de site, was een
plaatsvervanger tot er een logo was. Nu staat daar de P.

- **`pictogrammen/predicttherace-logo.png`** (128×128) maakt
  `scripts/maak-pictogrammen.mjs` uit `site/bron/logo.webp`. Het is de P in
  zijn eigen kleuren op doorzichtig, en strak bijgesneden, zodat hij op 24
  pixels nog een P is. De grijze schaduw uit de bron zit er niet in: die
  stond op de donkere kop van de site als een vlek.
- **In de app** is het een achtergrond van `.merk .blok`, 28 pixels. Het blok
  staat op zes plekken in de sjablonen, en zo blijven die gewoon
  `<span class="blok">`.
- **Op de site** (voorpagina's en privacypagina) is het een `<img>` met een
  relatief pad, 24 pixels. Daar weet de generator hoe diep de pagina staat.
- De schermafdrukken op de voorpagina (`site/beeld/`) zijn opnieuw gemaakt,
  want daarop stond de app nog met het blokje. De deelplaatjes veranderden
  niet; die hebben geen kop.

`test/beelden.test.mjs` controleert het logo: 128×128, oranje op
doorzichtig, geen grijze pixels. Ook dat de app en elke pagina van de site
het gebruiken. Vier mutanten zakken elk op de juiste controle: een logo met
de schaduw uit de bron, de app terug naar het rode blokje, de site terug naar
het blokje, en het logo weg.

## Zonder je slechtste weekend, weggehaald

Het blok op de standpagina stond er sinds augustus als vangnet: de stand
zonder ieders slechtste weekend(en), naast de echte stand. Het was bedoeld
voor wie een weekend mist en daarna denkt dat hij niet meer mee kan doen.

In de praktijk herhaalde het in Danny's poule de stand erboven: dezelfde
volgorde, dezelfde punten, met eronder "Dat verandert niets aan je plek". Twee
lijsten die hetzelfde zeggen maken de pagina langer en niet duidelijker, en
Danny's oordeel was kort: weg ermee.

Wat er weg is:

- **In de app**: `streepBlok()` (het blok), `streepStand()` en
  `zonderSlechtste()` (de rekenkant), en de zeven vertaalde zinnen die alleen
  daar gebruikt werden. De officiële stand telde altijd al alles mee, dus aan
  de punten verandert niets.
- **Op de voorpagina**: de zin "Er is ook een stand zonder je slechtste
  weekenden" in het antwoord op "Wat als ik een race vergeet?", in alle zeven
  talen, en dus ook in de JSON-LD en `llms.txt`.
- **De tests**: `test/streep.test.mjs` en `test/streep-weergave.test.mjs`
  testten alleen dit blok.

Wie een weekend mist heeft nog steeds automatisch invullen (als de poulebaas
dat aanzet) en de jokers. Komt het vangnet ooit terug, dan staat het oude
hoofdstuk hierboven, en de code in de geschiedenis van de repo (commit vóór
deze).

## "Wie zit erachter?" van de voorpagina

Naast het privacyblok op de voorpagina stond een tweede kaart: wie de app
maakte, dat er geen investeerders of geld achter zitten, en een link naar de
broncode. Danny wilde hem weg; hij is weg, in alle zeven talen (`maker` uit
`site/teksten.mjs`, de kaart uit `scripts/maak-site.mjs`). Het privacyblok
staat er nu alleen, op 760 pixels breed zodat de regels niet over de hele
pagina lopen.

Wat er niet mee weg is, en waarom:

- **"Speel je om geld?"** staat nog als vraag in de FAQ; daar hoort het
  antwoord ook.
- **De link naar de broncode** in de voet van elke pagina.
- **De naam van de maker** in de gestructureerde gegevens voor zoekmachines
  (`founder` en `author` in de JSON-LD) en in `llms.txt`. Die ziet een
  bezoeker niet, maar zoekmachines en taalmodellen wel. Weghalen is één
  regel in `jsonLd()` en `llms()`.
- **De naam op de privacypagina.** Een privacyverklaring hoort te zeggen wie
  verantwoordelijk is voor de gegevens; die blijft staan.

### En een test die op GitHub zakte

Bij deze PR zakte `test/publiek-profiel.test.mjs` in GitHub Actions, terwijl
hij lokaal drie keer op rij slaagde. De oorzaak zat in de test zelf: hij
wachtte tot `document.body` het woord "punten" bevatte, maar het script van de
app staat ín de body, en daarin staat "punten" tientallen keren. De voorwaarde
was dus meteen waar, en de test las de pagina terwijl er nog "Even kijken…"
stond. Op een snelle machine was de app net op tijd, op GitHub niet.

Nagespeeld door de app kunstmatig 800 ms te laten wachten: de oude test zakte
op precies dezelfde controles als op GitHub, de nieuwe slaagt. Nu wacht hij op
de tekst in `#app`. `test/meldingen.test.mjs` had dezelfde loze wacht (op
"herinneringen"); die is ook rechtgezet. Wie een nieuwe test schrijft: wacht op
`#app`, nooit op `document.body`.

## Een race op het hele scherm, en de uitslag als plaatje

Danny: *"Als ik nu op de vorige race druk met de uitslag, dan krijg ik een
klein venster aan de zijkant. Het is natuurlijk mooier als die groot opent,
bovenin dan een terug knop. Daarnaast is de deel knop lelijk, het kopiëren en
plakken. Kunnen we daar niet een mooie afbeelding van maken?"*

### Een race op het hele scherm

Vanaf 960 pixels stond een open race in de rechterkolom, naast de racelijst.
Dat was bedoeld om snel van race naar race te springen, maar een uitslag met
tien coureurs, losse vragen, duels en de weekendwinnaar werd daardoor een smal
venstertje. Nu werkt het net als op de telefoon: de lijst gaat weg, de race
staat in het midden (hooguit 880 pixels, anders lopen de regels van rand tot
rand), en de pijl terug staat linksboven. Escape doet hetzelfde, behalve als
je in een veld typt.

Het zat in één regel: in de media query werd `.shell.detail .kol.links` weer
op `display:flex` gezet. Die is weg; de regel voor smalle schermen verbergt de
lijst nu ook op brede. Daarbij één kolom in het raster en de pijl terug
zichtbaar.

Dat raakte twaalf tests. De testbrowser is 1280 pixels breed, en die tests
klikten van race naar race, of herlaadden met een race open en zochten dan de
lijst (een open race blijft na herladen open). Beide kan niet meer zonder eerst
terug te gaan. Daarvoor is er nu `naarLijst(page)` in `test/hulp.mjs`: die
tikt op de pijl terug als die er staat. `openRace()` doet dat vanzelf; waar een
test na herladen op de lijst wachtte, staat nu `naarLijst()`.

### De uitslag als plaatje

"Kopieer voor de groepsapp" is vervangen door **Deel de uitslag**. Die tekent
een plaatje van 1080 bij 1350 (4:5, wat WhatsApp en Instagram zonder
bijsnijden tonen) op een canvas, in de app zelf:

- geen server en geen bibliotheek; `tekenDeelplaatje(race)` in `app/index.html`;
- dezelfde letters als de app (Barlow Condensed, Space Mono), die eerst met
  `document.fonts.load()` worden opgehaald. Een canvas telt voor de browser
  niet als "deze letter wordt gebruikt", dus zonder die stap tekent hij de
  eerste keer in Arial. Na twee seconden gaat hij toch door;
- altijd donker, wat het toestel ook doet, zodat iedereen in de groep
  hetzelfde plaatje ziet. De kleuren staan in `DEELKLEUR`, als kopie van het
  donkere thema;
- erop: de ronde, de race (zo groot als hij in twee regels past), de poule,
  de weekendwinnaar, de weekenduitslag van iedereen, en de top 3 van het
  seizoen met wie er geklommen of gezakt is. Na één race valt dat laatste weg,
  want dan is het dezelfde lijst nog eens. Na alleen de kwalificatie heet het
  een tussenstand;
- de stand is die ná dit weekend (`standNaWeekend()`): voor het laatste
  weekend de stand van nu, voor een ouder weekend de stand van toen, met de
  pijltjes ten opzichte van het weekend ervoor;
- gelijke punten krijgen dezelfde plek (1, 1, 3). Past niet iedereen, dan
  staat er "en nog 4" en kom jij er toch op, onderaan;
- namen die te lang zijn worden ingekort met een beletselteken (`pasIn()`),
  ook de winnaars als het er zes zijn;
- het adres onderaan is `location.host`: de app noemt nergens een vast domein
  (zie test/domein.test.mjs).

Het venster (`openDeelvenster()`) hangt los van `#app` aan de body, zodat een
nieuwe render het niet weghaalt. Het is een aparte stap in plaats van meteen
het deelmenu, en dat is met opzet: `navigator.share()` mag alleen vlak na een
tik, en het tekenen duurt net te lang om daar nog onder te vallen. Nu tik je
op Delen terwijl het plaatje er al ligt, en zie je eerst wat je deelt.

- **Delen** als `navigator.canShare({ files })` ja zegt (telefoons): het
  deelmenu van het toestel, met het plaatje als bestand. Wegtikken
  (`AbortError`) is geen fout. Elke andere fout maakt er alsnog Opslaan van.
- **Opslaan** als het toestel geen bestanden kan delen (de meeste computers):
  een download, `predict-the-race-<race>.png`.
- **Kopieer plaatje** als de browser `ClipboardItem` kent, voor WhatsApp Web.
- **Kopieer als tekst**: de oude `groepsappTekst()`, met hetzelfde vangnet als
  vroeger als het klembord niet mag.

Sluiten met het kruisje, naast het venster tikken of Escape. Escape sluit
alleen het venster, niet de race eronder: de toets wordt op `window` in de
capture-fase afgevangen. Daarna wordt het plaatje uit het geheugen gehaald
(`URL.revokeObjectURL`) en gaat de focus terug naar de knop.

Eén ding moest daarvoor anders in `herstelFocus()`: die zet na elke render de
focus terug in de app als hij "kwijt" is, en een venster buiten `#app` telde
als kwijt. Hij laat de focus nu staan als die in een `[role="dialog"]` zit.

### Getest

`test/uitslag-delen.test.mjs` (47 controles). Wat er op het plaatje staat wordt
niet uit de pixels gelezen: de test vangt elke `fillText()` op, met plek,
lettertype en of dat lettertype al geladen was. Zo test hij de tekst en de
volgorde en niet hoe Chromium een letter rondt. Delen en het klembord worden
nagebootst.

Elke controle is teruggezet tegen een mutant die de fix weghaalt (de lijst
weer tonen, geen één-kolomsraster, geen Escape, geen letters laden, plekken
als 1-2-3, de stand van nu onder een ouder weekend, jouw rij niet onderaan,
AbortError als fout, geen revoke, Escape die doorlekt naar de race, focus die
wegspringt, winnaars niet ingekort, de oude knop terug). Ze zakken allemaal.

## Het weekend als verhaal

Danny: *"Ik denk ook na over als de uitslag bekend is. Ipv dat mensen naar de
pagina gaan dat er zodra de uitslag bekend is een animatie is, of een scherm
waar je 1 voor 1 de punten ziet. Zoiets als een story op insta. Uiteraard ook
te skippen om direct naar de uitslag te gaan. Denk na wat technisch mogelijk
is."*

### Wat technisch kan, en wat er gebouwd is

Alles hiervan kan in de browser zelf, zonder video, server of bibliotheek:
schermen van gewone HTML, CSS-animaties voor wat er binnenkomt, en een klok in
`requestAnimationFrame` voor de balkjes bovenin. `speelVerhaal(race)` in
`app/index.html` legt het over het hele scherm, los van `#app`, net als het
deelvenster.

De schermen (`verhaalDias()`):

1. **Start**: vijf startlichten die één voor één aangaan en dan uit, daarna de
   ronde en de race.
2. **Per sessie** (kwalificatie, sprint, race): je punten groot, die optellen
   van nul, hoeveel je er exact had, en je top 10 als tijdenbord: paars voor
   exact, groen voor één ernaast, amber voor twee (de kleuren van
   `puntKlasse()`).
3. **Je weekend**: het totaal, de optelling per sessie, de joker als je die
   had, en je plek in de poule, of "Jij wint het weekend!".
4. **Wie won**: de weekenduitslag, van onder naar boven binnenkomend, de
   winnaar als laatste. Hooguit zeven rijen; val jij erbuiten, dan sta je
   als zevende.
5. **De stand** na dit weekend (`standNaWeekend()`, dezelfde als op het
   deelplaatje): "Je klimt naar 3e", met de pijltjes.
6. **Einde**: Bekijk de uitslag, Deel de uitslag, Nog een keer.

In een poule van één vallen 4 en 5 weg. Na de eerste race van het seizoen valt
5 weg, want dan valt er niets te vergelijken.

Bediening: rechts tikken is verder, links (het linkerderde) terug, vasthouden
(langer dan een kwart seconde) pauzeert zonder te bladeren, de pijltjestoetsen
bladeren. Na een paar seconden gaat hij vanzelf door; op een verborgen tabblad
staat de klok stil. **Overslaan** en Escape sluiten het verhaal en openen de
uitslag van die race, op het racetabblad. Escape wordt op `window` in de
capture-fase afgevangen, zodat hij niet ook de race eronder weer sluit.

Met "minder beweging" (prefers-reduced-motion) staan de getallen meteen op hun
plek en beweegt er niets; de algemene regel in de stylesheet zet de animaties
al uit. Doorbladeren gaat nog steeds vanzelf.

### Wanneer hij vanzelf komt

`verhaalKandidaat()` en `kijkNaarVerhaal()`, aangeroepen aan het eind van elke
`toonApp()`:

- alleen de **laatste race met een race-uitslag**. Na alleen de kwalificatie
  nog niet, want het verhaal gaat over het hele weekend;
- tot **tien dagen** na de start van de race. Wie pas bij de volgende race
  weer kijkt krijgt hem nog, wie na de winterstop terugkomt niet;
- alleen als je dat weekend **zelf iets had ingeleverd** (`heeftVoorspeld()`).
  Het verhaal gaat over jouw punten, en een automatisch ingevulde lijst telt
  niet;
- **één keer per toestel**: `poule:<poule>:<speler>:verhaal` onthoudt welke
  race je al zag. Dat wordt gezet zodra hij opent, niet pas aan het eind: wie
  hem wegtikt wil hem de volgende keer niet alsnog krijgen;
- alleen **op het overzicht**. Wie een race aan het invullen is, in de stand
  kijkt of een ander venster open heeft, wordt niet onderbroken. Die krijgt hem
  zodra hij terug is op het overzicht. Komt de uitslag binnen terwijl de app al
  openstaat op het overzicht, dan speelt hij ook;
- niet als het in Profiel **uit** staat (`poule:verhaal` = `uit`).

Onder elke uitslag staat **Speel het weekend af** (alleen als je iets had
ingeleverd), om hem opnieuw te zien.

### Wat er nog kan: een melding als de uitslag binnen is

Nu komt het verhaal zodra iemand de app opent. De echte "zodra de uitslag
bekend is" is een pushmelding die de sync stuurt als hij een race-uitslag
binnenhaalt. De meldingen zelf zijn er al (BEDIENING.md, herinneringen), maar
de sleutels (VAPID) zijn nog niet ingesteld. Staan die er, dan is het één
soort melding erbij in de sync, met als link de app. Het verhaal speelt dan
vanzelf, want dat regelt de app al.

### In de tests

Het verhaal legt zich over het hele scherm zodra er een recente uitslag is
waar jij iets voor inleverde, en tientallen tests zetten zo'n uitslag klaar om
iets anders te controleren. Daarom zet `startPagina()` in `test/hulp.mjs` het
standaard uit (`poule:verhaal` = `uit`, zoals een speler dat in Profiel doet),
behalve met `{ verhaal: true }`. Dat doen `test/verhaal.test.mjs` en
`test/vangnet.test.mjs` (die controleert dat na "vergeet dit toestel" alleen
`poule:taal` overblijft).

`test/verhaal.test.mjs` (50 controles) loopt alles hierboven langs, ook de
keren dat hij níét hoort te komen. Elke regel is teruggezet tegen een mutant
die hem weghaalt; ze zakken allemaal.

## De stand delen

Danny: *"Ik mis alleen nog het delen van de totale stand. Een losse deelknop
daar."*

Onder de stand op het scherm Stand staat nu **Deel de stand**. Die opent
hetzelfde deelvenster als een uitslag (Delen of Opslaan, Kopieer plaatje,
Kopieer als tekst), met een plaatje van de hele seizoensstand
(`tekenStandplaatje()`). Daarop staan:

- "stand · seizoen 2026", de naam van de poule groot, en na hoeveel races;
- de koploper, of koplopers bij een gelijke stand;
- iedereen met zijn punten, en een pijltje voor wie er sinds de vorige race
  geklommen of gezakt is (`positieWissels()`, dezelfde als op het scherm).

Past niet iedereen erop, dan geldt hetzelfde als bij de uitslag: "en nog 4",
en jij staat er onderaan toch op. De knop staat er pas als er een race gereden
is. De tekstversie (`standTekst()`) begint met 🏆 en de naam van de poule.

Om dat te kunnen delen is het tekenen opgesplitst in stukken die beide
plaatjes gebruiken: `deelDoek()` (achtergrond en kop), `deelKop()` (de grote
naam), `deelKaart()` (winnaar of koploper), `deelLijst()` (de ranglijst, met
"en nog …" en jouw rij) en `deelVoet()`. `openDeelvenster()` krijgt nu een
beschrijving mee (`uitslagDelen(race)` of `standDelen()`): hoe het plaatje
getekend wordt, hoe het bestand heet, wat een schermlezer erover zegt, en de
tekstversie.

Getest in `test/uitslag-delen.test.mjs` (nu 56 controles), met vier mutanten
erbij (geen knop, geen pijltjes, maar één koploper, de verkeerde tekst). Ze
zakken alle vier.

## Gelijke punten, gelijke plek

Het deelplaatje en het verhaal gaven bij gelijke punten dezelfde plek (1, 1,
3); de stand in de app nummerde gewoon door (1, 2, 3). Wie op alfabet boven de
ander stond, stond daarmee "hoger". Danny wilde de app gelijk aan het plaatje.

Nu telt alles zo, via `gedeeldePlekken(rijen)` en `plekVan(rijen, id)` (naast
`standRijen()` in `app/index.html`):

- de nummers in de stand (`standRij()`);
- je plek op de weekendkaart (`mijnPositie()`): "1e van 2" als je gelijk
  staat, ook als de ander op alfabet boven je staat;
- de pijltjes (`positieWissels()`, en `standNaWeekend()` voor het plaatje en
  het verhaal). Twee spelers die gedeeld eerste stonden en dat nog steeds
  doen, krijgen geen pijltje; wie erbij komt wel. Vroeger kreeg de een ↑1 en
  de ander ↓1 omdat het alfabet ze van plek liet wisselen;
- je positie in de seizoensgrafiek, en daarmee je beste en slechtste plek;
- de plek op je publieke pagina (`maakSnapshot()`);
- de tekstversie van een weekenduitslag (`groepsappTekst()`).

De volgorde zelf verandert niet: bij gelijke punten staat de een nog steeds
op alfabet boven de ander. Alleen het nummer ervoor is nu eerlijk.

Wat blijft doornummeren, omdat het geen stand is: de spelerslijst onder
Poule (01, 02, …) en de lijst "wie ben jij?" bij het kiezen van je speler.

Getest in `test/klimmen-en-reeksen.test.mjs` (allebei eerste, wie erbij komt
klimt, wie zijn plek deelt zakt niet, "1e van 2" op de weekendkaart),
`test/verhaal.test.mjs` en `test/uitslag-delen.test.mjs`. Vijf mutanten, één
per plek waar het vroeger doornummerde; ze zakken alle vijf.

## Het donkere deelplaatje terug

Het deelplaatje van de site (wat WhatsApp en de rest laten zien bij een link
naar predicttherace.com) was even het lichte ontwerp: een racebaan met
"PREDICT THE RACE" en "Voorspel. Speel. Win.". Danny wilde toch het vorige
terug: donker, met de kop van de voorpagina ("Voorspel de grid. Versla je
vrienden.") en een telefoon met de app ernaast. Dat zegt meteen wat de app
doet, en Joey vond het "overzichtelijk".

Het is terug in `scripts/maak-beelden.mjs`, met twee verschillen met toen:

- het P-logo in plaats van het rode blokje voor "Predict the Race";
- een nieuwe schermafdruk van de app op de telefoon, met het logo in de kop.

Daardoor zijn ook de schermafdrukken op de voorpagina (`site/beeld/`) nieuw:
ze laten de app van nu zien, met het logo, gedeelde plekken en "Deel de
stand". Het script stopt nu als de kop in een taal onder de telefoon zou
doorlopen; het Duits ("Tippe die Startaufstellung.") past.

Weg: `ogRegel` in `site/teksten.mjs` (de korte regel op het lichte plaatje) en
`site/bron/baan.webp` (de racebaan). Allebei staan ze nog in de geschiedenis,
commit 5574718, voor als het lichte ontwerp ooit terug moet.

`test/beelden.test.mjs` controleert nu per taal dat het plaatje donker is,
met de kop in het accent. Het lichte plaatje terugzetten laat die controle
zakken.

## Een race op een groot scherm

Danny, met een schermafdruk van een monitor van zo'n 2700 pixels breed: *"Op
een groot scherm is het geen gezicht."* De race stond daar als één kolom van
880 pixels in het midden, met links en rechts een lege vlakte.

Vanaf 1280 pixels breed staat een race nu in twee kolommen, en mag hij daarvoor
breder worden, tot 1240 pixels:

- **een uitslag**: links je punten, de top 10 en "zo dichtbij"; rechts de
  losse vragen (pole, winnaar, …), de rest en de weekendwinnaar met de knoppen
  om af te spelen en te delen;
- **het invulscherm**: links de top 10, rechts de losse vragen, de extra
  vragen, de duels en Opslaan. Zijn er naast de top 10 geen vragen, dan
  blijft het één kolom van 880: een rechterkolom met alleen een knop is geen
  verbetering;
- **een gesloten race**: links je inzending, rechts de rest. In je eentje
  één kolom.

Gebouwd met `tweeKolommen({ noot, boven, hoofd, zij })` in `app/index.html`.
Onder 1280 pixels (en op een telefoon) krijgen de kolommen `display:contents`,
zodat alles weer onder elkaar staat in de volgorde van altijd. Wat op een
breed scherm bovenaan een kolom staat maar op een telefoon vooraan hoort (de
noot over een handmatige of automatische lijst, en de losse vragen), krijgt
daar een `order` die het weer vooraan zet. De race wordt alleen breder als er
ook echt twee kolommen zijn (`.kol.rechts:has(.kolom2)`).

(Sinds de tegels hieronder is dat `tweeKolommen({ hoofd, zij })`: de noot en
je punten staan boven de twee kolommen, de losse vragen in de kaart van je
voorspelling, en er hoeft niets meer met `order` naar voren.)

Getest in `test/breed-scherm.test.mjs` op 2560, 1366, 1100 en 390 pixels, met
vijf mutanten (geen raster, niet breder, de telefoonvolgorde kwijt, altijd twee
kolommen bij het invullen, het raster ook op smalle schermen). Ze zakken alle
vijf. `test/uitslag-delen.test.mjs` verwachtte op 1366 precies 880 pixels; dat
is nu de volle breedte naast de navigatie.

## Het racescherm in tegels

Danny stuurde een voorbeeld van hoe de uitslag eruit zou kunnen zien, met de
vraag: *"ik denk ook toepassen bij het voorspel scherm?"* Allebei gedaan, en
de zijbalk uit het voorbeeld ook.

**De kop van een race** heeft nu de vlag van het land (`vlagVan()`, via
`VLAGGEN`: de landnaam zoals OpenF1 hem levert, naar een tweeletterige code)
en daaronder wat je er ziet: *jouw uitslag*, *voorspellen*, *gesloten* of
*afgelast*. De vlaggen staan in `vlaggen/` en komen uit
[flag-icons](https://github.com/lipis/flag-icons) 7.5.0 (MIT, de licentie
staat erbij). Spanje en Mexico zijn als SVG zo'n 80 kB door hun wapen; die
twee zijn omgezet naar een PNG van 96×72 (`VLAGBESTAND`). Een land dat er niet
in staat krijgt geen vlag, geen kapot plaatje.

**De uitslag** (`uitslagWeergave()`):

- je punten groot over de volle breedte, met *N van 10 exact voorspeld*;
- links **Jouw voorspelling** als tabel: voorspeld, coureur (achternaam, via
  `achternaam()`, met het teamstreepje), uitslag en punten. Exact goed krijgt
  een paars vlakje en een pilletje *✓ exact*. Paars en niet groen zoals in het
  voorbeeld: paars is in de hele app al de kleur van "raak" (5 punten), groen
  van één plek ernaast. De losse vragen (pole, …) staan onderin dezelfde kaart;
- rechts **De poule** (`pouleKaart()`): iedereen op punten met een rondje met
  zijn eerste letter, jij gemarkeerd met *(jij)* en zonder knop (jouw
  inzending staat er al), de anderen als knop naar hun inzending, en een knop
  **Bekijk poulestand →**. In je eentje geen kaart;
- daaronder **Zo dichtbij** als één zin in plaats van een lijstje (*"Antonelli,
  Norris en Hamilton zaten er maar één plek naast. Daar liet je samen 6 punten
  liggen."*), en de weekendwinnaar met de knoppen om af te spelen en te delen.

**Het voorspelscherm** (`invulWeergave()`) in dezelfde tegels: **Jouw top 10**
met de teller en een dun balkje dat volloopt (amber, groen als hij af is),
**Losse vragen** met *N van M ingevuld* (de duels tellen als één), en **De
poule** met wie er voor dít tabblad al iets heeft ingeleverd
(`pouleKaart(r, { open: true })` en `ingeleverdVoor()`). Wát ze kozen blijft
geheim tot de deadline, dus daar zijn de namen geen knop. Opslaan staat buiten
de tegels, omdat een tegel `overflow:hidden` heeft en de balk dan niet meer
onderaan blijft plakken. Op een breed scherm staan de vragen, de poule en
Opslaan rechts van de top 10; is er naast de top 10 niets (geen vragen, geen
poule), dan blijft het één kolom. De zigzag van het startgrid is gebleven.

**De zijbalk** (vanaf 960 pixels): een pictogram per onderdeel (niet in de
balk onderin op een telefoon, daar is het te krap), een kopieerknop naast de
poulecode (lukt het klembord niet, dan wordt de code geselecteerd om zelf te
kopiëren), en je eigen naam onderin als knop naar Profiel, met een pijltje.

De koppen van de tegels zijn `h2`: onder de `h1` van de race mag geen niveau
overgeslagen worden (`test/toegankelijk.test.mjs`). De kopieerknop is 44
pixels, zoals elke knop (`test/toegankelijkheid.test.mjs`).

Getest in `test/racescherm.test.mjs` (43 controles). Bijgewerkt:
`breed-scherm` (de nieuwe indeling), `bijna-goed` (de zin in plaats van het
lijstje, plus enkelvoud), `terugkijken` (de kop van je eigen inzending).
36 mutanten, van de vlag tot de selectie bij een mislukte kopie; ze zakken
allemaal.

## Teksten in gewone taal

Danny, bij een schermafdruk van *"Inzendingen zijn gesloten. De uitslag volgt
zodra de sync hem bij OpenF1 heeft opgehaald; die draait elk uur."*: *"dit
soort teksten is niet nodig. Een gebruiker boeit dat niet en wil alleen weten
wanneer de uitslag bekend is."*

Alle 572 teksten in `ENGELS` nagelopen. Wat er veranderd is:

- **Een gesloten tabblad** zegt nu wanneer de uitslag er is
  (`wanneerUitslag()`): tijdens de sessie *"De kwalificatie is begonnen en je
  voorspelling ligt vast. Rond za 15:00 is het afgelopen, en een paar uur
  later staat de uitslag hier."*, daarna *"… binnen een paar uur"*, en na acht
  uur *"De uitslag laat langer op zich wachten dan normaal. Hij komt vanzelf;
  je hoeft niets te doen."* De eindtijd is de start plus `SESSIES[w].duur`
  (kwalificatie en sprint een uur, race twee). Een precieze tijd voor de
  uitslag beloven kan niet: GitHub pakt de ophaalronde soms uren later op
  (zie `.github/workflows/sync.yml`). Het label is *uitslag volgt nog* in plaats
  van *gesloten*; dat staat al in de kop.
- **Een race zonder coureurs**: *"De coureurs volgen nog. Wie er meerijdt is
  nog niet bekend. Zodra dat zo is, kun je hier je voorspelling invullen."* In
  de kalender *coureurs volgen* in plaats van *deelnemers volgen*.
- **Foutmeldingen bij opslaan** (`uitleg()`): geen `schema.sql`, RLS of
  tabelnamen meer, maar *"Dat lukte niet door een storing aan onze kant …"* met
  de foutcode erachter. Wat een code betekent staat nu in BEDIENING.md, "Als
  opslaan een foutcode geeft", en de Engelse melding in de console. Geen
  verbinding zegt dat gewoon. Meldingen die `schema.sql` zelf voor spelers
  schrijft (code `P0001`) blijven staan. Onbekende codes gaven eerst de
  Engelse melding uit de database; nu ook de storingszin.
- **Account verwijderen dat niet lukt**: het privacyadres in plaats van
  "BEDIENING.md §12" of "draai schema.sql".
- Kleiner: *handmatig ingevuld* zonder "niet van openf1", *"De kalender
  verschijnt hier vanzelf"*, *"Losmaken lukte niet. Alleen de poulebaas mag
  dat."*, het vangnet zegt *"is gewoon bewaard"* in plaats van *"staat veilig
  in de database"*, en een voorspelling die misschien niet is opgeslagen zegt
  wat je moet doen in plaats van dat een RLS-policy het blokkeert.
- Op de voorpagina (alle zeven talen): *"De officiële uitslag komt vanzelf
  binnen"* zonder "via OpenF1".

Bewust gebleven:

- **De privacyverklaring** noemt Supabase, GitHub Pages, OpenF1 en esm.sh.
  Die hoort te zeggen waar je gegevens staan en wie ze ziet.
- **De vraag "Waar komen de uitslagen vandaan?"** op de voorpagina, en
  "Uitslagen via OpenF1" onderaan: daar is de bron het antwoord, en de
  vermelding is netjes tegenover een gratis project.
- **De kleine technische regel** in het foutbalkje en op het vangnetscherm:
  klein, en bedoeld om door te geven als er iets stuk is.

`test/gewone-taal.test.mjs` (21 controles) leest alle teksten uit `ENGELS` en
zakt zodra er weer een OpenF1, Supabase, sync, database, `schema.sql`, RLS of
tabelnaam in staat (behalve in de privacyverklaring). Daarnaast de drie
momenten van `wanneerUitslag()`, een race zonder coureurs, vijf soorten
fouten bij het opslaan (via `__volgendeFout` in de nabootsing) en een account
dat niet weg kan. Bijgewerkt: `ontbrekende-sleutel`, `terugkijken`,
`voorspelling-bewaren`, `vangnet`, `seizoenseinde`. Dertien mutanten (van
"P0001 ook wegpoetsen" tot "jargon terug in één Engelse vertaling"); ze
zakken allemaal.

## Het beheer

Danny: *"wat ik nu wil is een back end. waar ik de poules kan beheren, de
openF1 data kan zien of het geladen is en dat ik het kan controleren, spelers
kan beheren, statistieken kan zien, wellicht moeten we weer google analytics
inbouwen … en hij moet instaleerbaar zijn net zoals de app"*. Op de vraag hoe
hij wil zien wat er gebeurt koos hij voor eigen statistieken én Google
Analytics. Dit is het eerste deel; Google Analytics (met toestemming) komt in
een aparte stap, zie hieronder.

**Waar:** `beheer/index.html`, op `/beheer/`, een eigen pagina los van de app,
met een eigen manifest (`beheer/manifest.webmanifest`, scope `beheer/`) en eigen
pictogrammen (`beheer/pictogrammen/`, gemaakt door
`scripts/maak-beheerpictogrammen.mjs`: de P op de lichte achtergrond). Zie
BEDIENING.md §16 voor wat erop staat.

**Hoe het veilig is.** Een statische pagina met de publieke anon key kan niet
zelf bepalen wie wat mag. Dus doet de database dat: `site_beheerders` (dicht,
geen policies) en `ik_ben_beheerder()`, en elke beheerfunctie
(`beheer_overzicht`, `beheer_poules`, `beheer_spelers`, `beheer_poule_*`,
`beheer_speler_*`, `beheer_race_bijwerken`, `beheer_sync`,
`beheer_statistieken`) is security definer en begint met `beheer_poort()`,
die 42501 gooit voor iedereen die geen beheerder is. Beheerder is het account
met het privacyadres, alleen als dat adres bevestigd is (`email_confirmed_at`):
iemand die voor dat adres een inloglink aanvraagt komt er niet in, want die
link komt in Danny's mailbox. (Eerst voegde `schema.sql` dat account toe aan
`site_beheerders`, wat betekende: eerst inloggen, dan schema.sql nog eens
draaien. Dat is vervangen, zie "Inloggen in het beheer, op elk toestel"
hieronder.) De service_role key blijft waar hij was: een geheim in GitHub voor
de sync.

**Binnenkomen zonder de app te breken.** Het beheer deelt de sessie met de app
(dezelfde herkomst). Een anoniem app-account wordt daarom níét vervangen door
hier met Google in te loggen: dan zou de speler op dat toestel aan niets meer
hangen. (Eerst zei het beheer dan "koppel eerst in de app"; nu koppelt het zelf,
zie hieronder.)

**De sync schrijft een logboek** (`sync_runs`): elke run één regel met
wanneer, gelukt of niet, hoeveel races er veranderden en wat. Mislukt het
wegschrijven (een database waar schema.sql nog niet opnieuw gedraaid is), dan
gaat de sync gewoon door. Een trigger ruimt regels ouder dan een maand op.

**Controleren bij OpenF1** gebeurt in de browser: het beheer vraagt
`session_result` op met de sleutels die de sync bewaarde (`quali_key`,
`race_key`, `sprint_key`) en zet de volgorde naast die in de database. De
uitslag van OpenF1 overnemen schrijft hem met `handmatig = false`, zodat de
herkeuring van de sync hem later nog mag verbeteren; leegmaken laat de sync hem
opnieuw ophalen.

**De eigen bezoekersteller** (`tel_bezoek()`, tabellen `bezoeken` en `actief`):
per dag per pagina een optelling, en per dag welke accounts de app openden (vijf
weken bewaard). Geen cookies, geen IP-adres. De app roept hem één keer per
bezoek per scherm aan (`telBezoek()`), niet bij elke keer tekenen. De
privacyverklaring (app en site, NL en EN) heeft er een alinea "Tellen" bij, en
"geen analytics" is "geen trackers van anderen" geworden.

**Grafieken** volgens de datavisualisatieregels: één reeks per grafiek in het
accent (gevalideerd op contrast en lichtheid tegen beide oppervlakken), dunne
kolommen met een ronde kop, haarlijnen, geen tweede as (bezoeken en actieve
spelers zijn twee grafieken), een tooltip op muis en toetsenbord, en elke
grafiek met een tabel eronder.

**Tests.** `test/beheer.test.sql` (15 controles tegen een echte PostgreSQL:
wie erin komt, wie niet, dat de tabellen dicht zijn, en wat elke functie doet)
en `test/beheer.test.mjs` (56 controles in de browser). De nabootsing kent de
beheerfuncties nu ook, en de testserver zet de beheerpagina op `/beheer/`
naast de app, zodat ze net als in het echt één sessie delen.
`test/jaarwisseling.test.mjs` kijkt ook naar het logboek van de sync. De
auth-nabootsing kreeg de kolommen die het beheer leest (`email_confirmed_at`,
`is_anonymous`, `raw_app_meta_data`, `created_at`, `last_sign_in_at`).
Dertig mutanten (tien in de SQL, veertien op de pagina, twee in de app, vier in
de sync), van "iedereen met een sessie is beheerder" tot "het logboek stopt de
sync"; ze zakken allemaal. Eén overleefde eerst: de SQL-test controleerde het
onbevestigde adres met een eigen kopie van de regel uit schema.sql in plaats
van met die regel zelf.

**Wat Danny moet doen:** `schema.sql` één keer opnieuw draaien. Tot die tijd
zegt het beheer "nog niet ingericht", en schrijft de sync zijn logboek nergens
heen (dat merkt verder niemand).

## Google Analytics, met toestemming

Het tweede deel van *"wellicht moeten we weer google analytics inbouwen"*:
Danny koos voor eigen statistieken (in het beheer) én Google Analytics.

**Eén bestand:** `toestemming.js` in de hoofdmap, geladen door de voorpagina
(alle talen, via `scripts/maak-site.mjs`), de privacypagina's en de app. De
meet-ID staat alleen daar (`GA_ID`); leeg = uit, en zo staat hij in de repo tot
Danny een meet-ID heeft. Zie BEDIENING.md §17 voor het aanzetten.

**Hoe:** zonder keuze laadt er niets van Google. De vraag heeft ja en nee even
groot (nee zeggen hoort net zo makkelijk te zijn als ja), in de taal van de
pagina (Frans met "vous", zoals de rest van de Franse pagina; de talen zonder
eigen privacyverklaring linken naar de Engelse). Na ja laadt gtag.js met de
meet-ID; na nee, of nee na ja, gaat `ga-disable-<ID>` aan en gaan de
`_ga`-cookies weg. De knop om van gedachten te veranderen (`[data-toestemming]`)
staat er met `hidden` en komt pas tevoorschijn als er een meet-ID is.

**Teksten:** de privacyverklaring (site NL/EN en in de app) heeft een alinea
"Google Analytics": wat er gemeten wordt, dat Google cookies zet, je IP-adres
ziet en de gegevens buiten de EU kan verwerken, en dat het alleen gebeurt na ja.
"Wat er niet gebeurt" zegt nu "geen advertenties … Google Analytics alleen als
je daar ja op zegt". Op de voorpagina heette het blok "Geen advertenties, geen
trackers"; dat is in alle zeven talen "Geen advertenties" geworden, met de zin
dat bezoekstatistieken er alleen bij komen als je ja zegt. Onderaan elke pagina
staat (zodra er een meet-ID is) "Statistieken en cookies".

**Tests:** `test/toestemming.test.mjs` (24 controles), met de meet-ID in de
test ingevuld via een onderschepte `toestemming.js`. `privacypagina` en
`privacy` controleren de nieuwe zinnen; `privacypagina` telt Google Analytics
mee bij de diensten die de app en de pagina allebei moeten noemen. Negen
mutanten (laden zonder keuze, nee laadt ook, cookies blijven staan, de knop
blijft verborgen, altijd Nederlands, nee kleiner dan ja, de privacylink altijd
Nederlands, de keuze niet onthouden, de app bindt de knop niet); ze zakken
allemaal.

## Inloggen in het beheer, op elk toestel

Danny opende `/beheer/` en kreeg *"Could not find the function
public.ik_ben_beheerder without parameters in the schema cache"*, met: *"ik zou
niet weten hoe ik moet inloggen met een beheerder adres. en ik wil op m'n pc
maar ook op m'n telefoon of ipad kunnen gebruiken als het nodig is"*.

Twee dingen tegelijk: de melding kwam doordat `schema.sql` na het beheer nog
niet gedraaid was, en inloggen vroeg om een volgorde (eerst in de app je
adres koppelen, dan schema.sql nog eens draaien) die nergens op het scherm
stond.

**Nog niet ingericht.** Ontbreekt een beheerfunctie (PostgREST geeft PGRST202,
PostgreSQL 42883), dan toont het beheer geen Engelse foutmelding meer maar
"Het beheer is nog niet ingericht in de database", met drie stappen: een link
naar `schema.sql` in de repo, een link naar de SQL Editor van precies dit
Supabase-project (het project-id komt uit de Supabase-URL die al in de pagina
staat), Run, en een knop Opnieuw proberen.

**Beheerder zonder tweede keer draaien.** `ik_ben_beheerder()` kijkt nu bij
elke aanroep of het ingelogde account het beheeradres heeft (`beheer_adres()`,
hoofdletters maken niet uit) en of dat bevestigd is. `site_beheerders` blijft
voor extra beheerders. Dus: schema.sql één keer draaien, en daarna maakt het
niet uit wanneer Danny voor het eerst inlogt, of op hoeveel toestellen.

**Eén knop: Inloggen met Google.** Met `prompt=select_account`, zodat Google
altijd vraagt welk account, ook op een toestel waar een ander Google-account
ingelogd is. Wat er daarna gebeurt hangt af van het toestel:

- anoniem in de app: `linkIdentity`, dus Google komt aan het bestaande
  app-account te hangen en de speler blijft van Danny;
- Google hangt al aan een ander account (een tweede toestel): Supabase komt
  terug met `identity_already_exists`; het beheer zegt dat in gewone woorden,
  haalt de foutcode uit de adresbalk en logt gewoon in met Google (dit toestel
  gebruikt daarna in de app ook dat account);
- ingelogd met een ander account: "dat is geen beheeradres", met een knop om
  met een ander Google-account in te loggen.

De inloglink per mail staat er nog, ingeklapt als tweede keus, met de
waarschuwing dat hij op een iPhone of iPad niet werkt in het beheer op het
beginscherm (de link opent in Safari, en iOS geeft een beginschermapp een eigen
opslag).

**In de app** staat voor de beheerder onderaan Profiel een knop "Naar het
beheer". De app vraagt `ik_ben_beheerder()` één keer per bezoek, en voor
iedereen anders staat er niets. BEDIENING.md §16 heeft de stappen per toestel
(pc, Android, iPhone/iPad).

**Tests.** `test/beheer.test.sql` controleert `ik_ben_beheerder()` zelf: het
bevestigde beheeradres wel, dezelfde letters met andere hoofdletters maar
onbevestigd niet, een account dat pas ná het draaien van schema.sql is gemaakt
wel, en een extra beheerder uit `site_beheerders` ook. `test/beheer.test.mjs`
speelt het na: een gewone speler ziet geen knop naar het beheer, zonder
schema.sql het scherm "nog niet ingericht" met beide links, een anoniem
app-toestel dat met Google binnenkomt en zijn speler houdt, de knop in
Profiel, een tweede toestel met `identity_already_exists`, een verkeerd
Google-account, en dat elke Google-knop om een accountkeuze vraagt en naar het
beheer terugstuurt. De nabootsing herkent het beheeradres nu ook, onthoudt wat
er naar Google ging (`naar_google`), en kan een fout over een herlaad heen
bewaren (`nabootsing:volgendeFout` in sessionStorage). Dertien mutanten (drie
in de SQL, zeven op de pagina, twee in de app, één in de nabootsing), van
"onbevestigd telt ook" en "hoofdlettergevoelig" tot "anoniem vervangen in
plaats van koppelen" en "geen accountkeuze"; ze zakken allemaal. Twee
overleefden eerst (hoofdletters, en `prompt=select_account`), daarom de
hoofdletters in de SQL-test en `naar_google` in de nabootsing.

**De controletabel telde Danny dubbel.** Na het draaien stond er
"<het beheeradres> (ingelogd) + 1 extra": de versie van `schema.sql`
uit de eerste beheer-PR zette het account van het beheeradres zelf in
`site_beheerders`, en de regel telde elke rij in die tabel. Nu telt "extra"
alleen accounts met een ander adres. De rij zelf blijft staan (hij doet geen
kwaad, en een schema dat data weggooit is erger); `test/beheer.test.sql`
controleert beide gevallen.

## Google Analytics staat aan

Danny maakte in Google Analytics de property Predict the Race aan, met meet-ID
`G-2ZVT5NSX3Y`; die staat nu in `toestemming.js`. Daarmee krijgt elke nieuwe
bezoeker één keer de vraag "Mogen we meetellen?".

**De tests:** een testbrowser begint elke keer leeg, en de vraag ligt onderin
over het scherm tot je iets kiest. Daarom kiezen `startPagina()` en
`startSite()` in `test/hulp.mjs` nu vooraf "nee" (`ptr:analytics`), zoals ze
al het verhaal na een uitslag uitzetten; `toestemming: true` laat dat achterwege.
`test/toestemming.test.mjs` gebruikt dat, en test nu de echte `toestemming.js`
met de echte meet-ID; alleen voor "zonder meet-ID gebeurt er niets" (zo zet je
het uit) krijgt hij een kopie met een lege ID.

## Halverwege het weekend, en de joker in de punten

Danny, na de kwalificatie in Baku: *"Dit weekend had ik een joker ingezet om
te testen maar ik zie die er niet bij staan. En als de kwalificatie geweest is
gaat de hele race naar beneden. Dat moet in mijn ogen pas na het weekend zijn.
Ik denk dat er een melding moet komen in de balk van de race met punten
zichtbaar of bekijk hier je punten van de kwali."*

**De race schoof naar "gereden".** `raceStand()` zei "klaar" zodra er één
sessie een uitslag had (`heeftUitslag`). Nu is dat `weekendVoorbij()`: de race
heeft een uitslag, of het weekend is na een eerdere sessie afgelast. Tot dan
blijft de rij bij wat er nog komt, met de race gewoon open. `heeftUitslag`
zelf is niet veranderd: de stand telt de kwalificatiepunten nog steeds meteen.

**De strook eronder** (`tussenstand()`): per gereden sessie je punten, met de
joker erbij ("Kwalificatie: 22 ptn"), en "bekijken →" opent de race op die
sessie (`data-sessie`, doorgegeven aan `openRace()`). Het is een eigen knop onder
de rij en niet in de rij, want een knop in een knop mag niet. Op de weekendkaart
heet het getal van dat weekend nu "dit weekend" zolang het nog bezig is.

**De joker stond wel in de lijst (22), maar niet op het racescherm (11).** Het
racescherm, de poule ernaast en iemands inzending toonden `scoreTab()`, per
sessie zonder joker; de lijst en de stand `scoreWeekend()`, met. Nu gebruiken
die drie `scoreTabMetJoker()`. Op het racescherm staat het verdubbelde getal
groot met "11 × 2 met je joker" eronder, en in de poule staat `2×` bij wie er een
joker op heeft.

**Tests:** `test/gereden-races.test.mjs` speelt het weekend na: na de
kwalificatie blijft Baku bij wat er nog komt, met de race open, de strook met
50 × 2 = 100, de knop naar de kwalificatie, de joker op het racescherm, in de
poule en bij een inzending, "dit weekend" op de weekendkaart; met de race erbij
(en Monza, afgelast na de kwalificatie) gaat het naar de gereden races. Twaalf
mutanten; ze zakken allemaal.

## Licht of donker, zelf te kiezen

Danny, met een rondje naast Wissel: *"Zet hier een klein zonnetje dat mensen
kunnen schakelen tussen dark en lichte modus"*.

**Hoe:** de kleuren waren al variabelen, met één blok voor donker in
`@media (prefers-color-scheme:dark)`. Dat blok geldt nu voor
`:root:not([data-thema="licht"])`, en staat nog een keer los voor
`:root[data-thema="donker"]`. Zo volgt de app het toestel zolang er niets
gekozen is, en wint een eigen keuze in beide richtingen. `zetThema()` zet
`data-thema` en `color-scheme` op `<html>` (dan gaan formulieren en
schuifbalken mee) en bewaart de keuze onder `poule:thema`; een scriptje in
`<head>` zet hem terug vóór de eerste verf, zodat het scherm niet eerst in de
andere kleur flitst. Kies je wat het toestel doet, dan gaat de keuze weg en
volgt de app het toestel weer. Wisselt het toestel terwijl er niets gekozen
is, dan gaat het pictogram mee (`matchMedia` change).

**De knop:** een zon in het donker, een maan in het licht, zonder kader maar
met een aanraakvlak van 44 bij 44, en met een naam ("Lichte modus" / "Donkere
modus"). Met een kader en zijn eigen ruimte duwde hij "Vrijdagmiddagpoule" van
de telefoon af (202 pixel nodig, 185 over op een 375 breed scherm) en op een
breed scherm "Predict the Race". Nu mag de poulenaam acht pixel onder het lege
aanraakvlak doorlopen, krijgt de naam op de smalste telefoons 22 of 21 pixel,
en staat de knop op een breed scherm op de tweede regel naast de ondertitel.
Overal past het nu minstens zo goed als vóór de knop.

**`toestemming.js`** kleurt mee: zijn donkere stijl hangt nu ook aan
`data-thema`.

**Tests:** `test/thema.test.mjs` (23 controles): de knop naast Wissel, zon in
het donker en maan in het licht, meteen wisselen zonder herladen, onthouden en
al vóór de eerste verf toegepast, `color-scheme`, terug naar het toestel, het
pictogram dat meegaat met het toestel, een eigen keuze die blijft als het
toestel wisselt, de vraag over Google Analytics, het Engels, en dat de
poulenaam en "Predict the Race" er op 430 tot 360 en 1280 pixel nog helemaal
naast passen. Dertien mutanten: elf zakken. "De knop zonder negatieve marge"
overleefde, dus die marge was overbodig en is eruit; "de knop met een kader"
overleeft, want dat is vormgeving en geen gedrag.

## Een deelplaatje voor een story

Danny: *"Maak een leuk deelplaatje voor whatsapp story"*.

**Waarom een apart formaat.** Het bestaande plaatje (1080 bij 1350, 4:5) is
voor de groepsapp: de hele poule in een lijst. Een story zien al je contacten
een paar tellen, schermvullend en staand. Dus 1080 bij 1920 (9:16), en over
jou in plaats van over de poule.

**Waar:** in hetzelfde deelvenster, met bovenin **Bericht** of **Story**
(`openDeelvenster()`, de keuze onthouden onder `poule:deelvorm`). Wisselen
tekent opnieuw en werkt het plaatje, de bestandsnaam (`…-story.png`) en de
opslaanlink bij; Delen en Kopieer plaatje pakken daarna vanzelf het nieuwe.
Een delen-object heeft daarvoor `story()` en `storyAlt()` naast `teken()`.

**Tekenen:** `deelDoek()` neemt nu een maat (`STORYMAAT`), zodat de kop, de
livrei en de letters dezelfde blijven. `tekenStoryWeekend()` en
`tekenStoryStand()` bouwen het plaatje uit `storyKop()` (tot twee regels, van
150 terug naar 96 pixel), `storyGetal()` (het grote getal, met een pil voor de
joker of het stijgen), `storyCijfers()`, `storyPodium()` (winnaar in het
midden en het hoogst) en `storyRaak()` (wie alleen speelt: de coureurs die je
precies goed had, in de kleur van hun team). Het rondenummer (of je plek) staat
heel groot en vaag op de achtergrond, en de livrei nog een keer linksonder.

**De veilige zone.** WhatsApp en Instagram leggen bovenin je naam en de
balkjes over een story en onderin het antwoordveld. Alle tekst blijft tussen
250 en 1680 pixel (`STORYVEILIG`). Het plaatje wordt van onder naar boven
ingedeeld: waar het podium begint is de grens, en het grote getal krimpt als
er boven minder ruimte is (een racenaam over twee regels, de winnaarsbalk).

**Tests:** `test/story.test.mjs` (34 controles): de keuze en dat hij onthouden
wordt, 1080 bij 1920, de naam, Delen en Opslaan, terug naar Bericht, wat er op
het weekend en de stand staat, het podium op de goede plek, een lange racenaam,
alleen spelen, halverwege het weekend, en voor elke story dat alle tekst binnen
de veilige zone staat en geen tekst een andere raakt (de vakken van alle
`fillText`-aanroepen tegen elkaar). Die laatste controle ving in de eerste
versie "podium van het weekend" dat over "van 4" heen stond; die kop is eruit.
Eenentwintig mutanten; twintig zakken, en "een podium van vier" verandert
niets (het podium tekent er altijd drie).

## Automatisch invullen: willekeurig in plaats van de WK-stand

Danny: *"Ik zie dat als mensen hun voorspelling niet hebben ingevuld dat er
best wel wat goede coureurs bovenaan worden gezet. Het is beter om het totaal
random neer te zetten."*

**Wat er was:** `autoLijst()` gaf wie vergat de WK-stand van vóór dat weekend.
Dat is de voorspelling die het vaakst ongeveer klopt, dus leverde vergeten
redelijk wat op.

**Wat het nu is:** `willekeurigeLijst()`: de coureurs van dat weekend op nummer
gesorteerd, dan geschud (Fisher-Yates) met een vaste dobbelsteen
(`zaadVan()` + `dobbelsteen()`, een hash en mulberry32) op poule, race, speler
en sessie. Vast is nodig omdat de lijst nergens wordt opgeslagen: hij wordt bij
elke keer laden opnieuw uitgerekend, en met `Math.random` zouden de punten dan
elke keer anders zijn, en op elk toestel ook. Op nummer sorteren maakt de lijst
onafhankelijk van de volgorde waarin de sync de coureurs wegschrijft.

**Geen terugwerkende kracht:** `WILLEKEURIG_VANAF` (25 september 2026, 20:00
UTC). Een automatische lijst voor een deadline tot dat moment blijft de
WK-stand (`autoLijst()` bestaat daarvoor nog); alles daarna is willekeurig. Zo
verschuift er geen punt dat al in een stand stond, precies zoals
`autofill_vanaf` dat voor het aanzetten zelf doet. Ronde 1 van een seizoen wordt
nu ook aangevuld, want een willekeurige lijst heeft geen stand nodig.

**Teksten:** het blok in Poule → beheer (NL/EN) en de veelgestelde vragen op de
voorpagina in alle zeven talen (`site/teksten.mjs`, opnieuw gegenereerd).

**Tests:** `test/automatisch-invullen.test.mjs` draait nu met een vaste datum in
de testbrowser (`page.clock.setFixedTime`, 15 oktober 2026), zodat hij niet
afhangt van de dag waarop hij draait. Hij controleert: tien verschillende
coureurs van dat weekend, niet de WK-stand, een eigen lijst per sessie en per
speler, dezelfde lijst na herladen en met de coureurs in een andere volgorde,
dezelfde punten als wie precies die lijst zelf invulde, geen weekendwinst,
ronde 1 ook, en een race van vóór de overstap die de WK-stand houdt. Tien
mutanten; ze zakken allemaal.

## De voorpagina: de uitgebreidste F1-poule, of de simpelste

Danny: *"Wat een belangrijk aspect is van deze app is dat er veel vragen zijn.
Maar als je weinig vragen wil kan dat ook. Alleen wordt dat nergens gehighlight
op de landingpagina. Maak daar een ding van."*

**Wat er staat:** een eigen sectie (`#niveaus`) tussen "Zo werkt het" en de
puntentelling, donker zoals de hero, met de kop **"De uitgebreidste F1-poule.
Of de simpelste."** en drie kaarten: Simpel, Klassiek en Gevorderd. Elke kaart
heeft de startlichten als maatstaf (één, drie en vijf lampjes), een regel over
voor wie hij is, het aantal vragen groot, de punten per weekend, en alle vragen
als pilletjes. Gevorderd springt eruit: rode rand, het getal in het accent, een
badge "De meeste vragen", en op een breed scherm iets hoger. Het aantal vragen
van Gevorderd (14) staat ook heel groot en vaag op de achtergrond. Eronder:
zelf samenstellen kan ook, en de set ligt vast na de eerste race. Met een knop
naar de app.

**Wat uit de app komt:** de vragen per niveau (`PRESET_VRAGEN`, uit PRESETS in
`app/index.html`), het aantal, en de punten per weekend (`PRESET_PUNTEN`). Het
getal in de inleiding ("veertien vragen") staat als woord in de tekst; de test
controleert dat het bij de app hoort.

**Zeven talen:** `niveaus` in `site/teksten.mjs`, met de namen die de
puntentelling in die taal al gebruikte (Einfach/Klassisch/Fortgeschritten, …).
"F1-poule" breekt in de kop niet meer na het streepje (`.heel`). Ook in
`llms.txt` staan de drie niveaus met hun vragen.

**Meegenomen:** "Delen in de groepsapp" zei nog "als tekst voor WhatsApp"; nu:
een plaatje voor de groepsapp of een staande versie voor je WhatsApp-status.

**Tests:** `test/site.test.mjs` per taal: drie niveaus met evenveel vragen en
pilletjes als de presets, de punten per weekend uit de app, startlichten 1-3-5
en de badge alleen bij Gevorderd, en het aantal vragen in de tekst. Contrast en
360 pixels zonder horizontale scroll lopen al voor de hele pagina mee. Zeven
mutanten; ze zakken allemaal.


## De voorpagina: minder sjabloon, meer race

Danny: *"Ik vind de landingspagina nog wel wat AI-stijl hebben. Weinig
animaties of leuke overgangen. Het is een standaard AI-template. Verander dat.
Meer clickbait en professioneel."*

**Het idee:** alles wat beweegt komt uit de Formule 1, niet uit een
sjabloonbibliotheek. Startlichten, kerbstroken (rood-wit, zoals de rand van een
circuit), een lichtkrant, snelheidsstrepen. En koppen die iets beloven in plaats
van beschrijven.

**Wat er beweegt:**

- **Hero:** vijf startlichten boven de kop gaan één voor één aan en dan uit
  ("lights out"); op dat moment trekt er een glans door de rode regel van de
  kop en tikt de knop even aan. De kop, inleiding en knoppen komen gestaffeld
  omhoog, de telefoons schuiven in. Drie zwevende kaartjes bij de telefoon
  (*P1 exact · +5*, *Joker · 2×*, *Jij wint het weekend*), dunne
  snelheidsstrepen die af en toe voorbij schieten, en een livreistreep
  rechtsboven.
- **Lichtkrant** onder de hero: een rode band die eindeloos doorloopt (de rij
  staat er twee keer in, zodat hij naadloos rondgaat), met een geblokte vlag
  tussen de zinnen. De getallen erin (5 punten, 14 vragen) komen uit de app.
  Stopt als je eroverheen gaat.
- **Drie cijfers** naast "Wat is het": 14 vragen, 5 punten voor een exacte
  plek, 0 euro. Ze tellen op als ze in beeld komen.
- **Genummerde secties** (01 tot 06) met een label, een korte kop die iets
  belooft ("Van poulecode tot podium.", "Bijna goed telt ook.", "Zo ziet winnen
  eruit.") en een kerbstrook eronder die zich uittekent.
- **Zo werkt het** als een tijdlijn: een kerbstrook (verticaal op de telefoon,
  horizontaal op een breed scherm) met genummerde rondjes.
- **Puntentabellen** met balkjes die zich vullen naar hoeveel punten een vraag
  waard is.
- **Functies** als bento: pictogrammen per functie, drie brede tegels, en een
  tegel die omhoog komt als je eroverheen gaat.
- **Beelden** schuiven scheef in en liggen dan licht gedraaid; **niveaus**
  doen hun lampjes pas aan als je erbij bent; het **slot** heeft grote
  startlichten en de kop "Lights out. Tijd om te voorspellen."
- Een dunne **voortgangsbalk** onder de kop loopt mee met hoe ver je bent.
- Knoppen krijgen een glans en een pijltje dat een stap naar voren doet.

**Nooit afhankelijk van JavaScript:** een scriptje in `<head>` zet
`html.beweegt`, alleen met JavaScript en als niemand om minder beweging vroeg.
Alleen dan staan de `.onthul`-blokken eerst verborgen; een IntersectionObserver
onderaan geeft ze `.zichtbaar` als ze in beeld komen. Draait dat script om wat
voor reden ook niet, dan haalt een vangnet in de css (`html.beweegt:not(.klaar)`)
alles na tweeënhalve seconde alsnog tevoorschijn. Met *minder beweging* aan
beweegt er niets en staat alles er meteen.

**Teksten:** per taal in `site/teksten.mjs`: `hero.chips`, `ticker`, `cijfers`,
en een `pakkend` bij stappen, punten, functies en beelden; het slot heeft een
nieuwe kop. De oude koppen blijven als label boven de sectie staan (en in de
HowTo en de FAQ van de gestructureerde gegevens verandert niets).

**Tests:** `test/site.test.mjs`, "beweging": met JavaScript beweegt de pagina
en wacht wat onder de vouw zit, ook na het vangnet; na scrollen is elk blok
zichtbaar, eindigen de tellers op het echte getal en is de voortgangsbalk vol;
de lichtkrant wordt niet voorgelezen en is twee keer dezelfde rij met de
getallen ingevuld; secties 01 tot 06 zonder gat; elke functie een pictogram;
de kaartjes zijn versiering; vijf startlichten. En de drie manieren waarop het
mis kan gaan: zonder JavaScript, met minder beweging, en met het script
onderaan weggehaald staat alles er. Contrast in licht en donker en 360 pixels
zonder horizontale scroll liepen al mee voor de hele pagina. Vijftien
mutanten; ze zakken allemaal.

**Meegenomen: de Duitse kop op een smalle telefoon.** "Startaufstellung" is
het langste woord in alle zeven koppen, en op 360 pixels viel de punt erachter
van het scherm. De scroll-check zag dat niet, want de hero knipt af wat
uitsteekt. Nu krimpt de Duitse kop mee met de schermbreedte (alleen als het
moet), en de test controleert per taal dat op 360 pixels elk woord in zijn kop
past. Ook daar een mutant voor.

## De glans in de kop liet letters weg

Danny, met twee schermafdrukken van zijn telefoon: *"Vrienden staat nu zo.
Loopt niet helemaal lekker."* Vóór lights out stond er "VERSLA JE V", erna
alleen "VRIENDEN.".

**Waarom:** de rode regel van de kop heeft als vulling een verloop met een
lichte streep erin (`background-clip:text`); waar het verloop niet komt zijn
de letters doorzichtig. Het verloop was 2,6 keer zo breed als de regel en
schoof van 130% naar -30%. Buiten 0% tot 100% dekt zo'n verloop de regel maar
voor een deel: bij 130% alleen de linkerhelft, bij -30% alleen de rechterhelft.
Omdat de animatie `both` had, bleef de regel na de glans op -30% staan. In
Chromium zag ik het niet op mijn schermafdrukken omdat de regel daar in tweeën
brak en beide stukken kort genoeg waren.

**Nu:** het verloop is drie keer zo breed en schuift van 100% naar 0%;
daartussen dekt het altijd de hele regel, en de streep loopt toch van buiten
links tot buiten rechts. Het verloop zit op een eigen binnenste element
(`.glans`), los van de opkomst-animatie: Safari tekent een tekstverloop op een
element dat zelf beweegt niet altijd goed (waarschijnlijk het streepje onder de
eerste regel op Danny's eerste schermafdruk). `box-decoration-break:clone` geeft
een regel die afbreekt op elke regel zijn eigen verloop.

**Test:** `test/site.test.mjs` zet alle animaties stil op 1,5 s (vóór de
glans), 2,95 s (tijdens) en 6 s (erna), maakt een schermafdruk van elke regel
van de rode kop, en telt links en rechts hoeveel ervan letter is, op 393, 430
en 1280 pixels breed. Op de oude css zakt hij (links 0,00 na de glans); twee
mutanten, allebei gedood.

## De seizoensvragen en de joker

Danny: *"Dubbel check even dat die eindvragen niet verdubbeld worden als iemand
bijvoorbeeld de joker heeft ingezet bij de laatste race."*

**In de app klopt het, en klopte het al.** De joker hangt aan een weekend:
`scoreWeekend()` telt de sessies van dat weekend (sprint, kwalificatie, race)
en verdubbelt die som. De seizoensvragen zitten daar niet in; ze staan in een
eigen lijst (`SEIZOENVRAAG`) en komen er één keer bij in `standRijen()`, via
`scoreSeizoen()`, dat de jokers niet kent. De antwoorden hangen aan ronde 1
(dat is hun deadline), maar ook een joker op ronde 1 raakt ze niet. Er is geen
tweede plek die de stand uitrekent: stand, weekendkaart, grafiek, deelplaatje
en verhaal gaan allemaal door `standRijen()`.

**Wat er niet klopte: de controle van de stand.** `scripts/controle-stand.mjs`
(de workflow "Klopt de stand?") rekent de stand na met de rekenkern die uit
`index.html` geknipt wordt. Twee fouten:

- Hij haalde de jokers niet op, en gaf de poule niet door. Zonder
  `jokers_vanaf` staan de jokers uit, dus telde bij hem elk weekend enkel: een
  stand die er geloofwaardig uitzag en niet die van de app was. Nu haalt hij
  de jokers op, zet hij "joker ×2" bij het weekend, en weigert
  `rekenkern()` in `scripts/knipsel.mjs` zonder poule en jokers.
- `vindAntwoord()` stond buiten de knip, terwijl `scoreSeizoen()` hem
  gebruikt. Zolang het seizoen liep merkte niemand dat (dan geeft
  `scoreSeizoen()` meteen nul), maar na de laatste race viel de controle om op
  "vindAntwoord is not defined". Hij staat nu binnen `<knip zoeken>`.

Kanttekening die er los van staat: de controle leest met de anon key, en sinds
de afscherming ziet die alleen antwoorden en jokers van een poule waar hij lid
van is, dus geen. Wil je dat hij echt de echte stand narekent, dan moet hij met
de service_role-sleutel lezen (als GitHub-secret, zoals de sync).

**Test:** `test/knipsel.test.mjs` rekent een heel seizoen na met de
productiecode: twee spelers met dezelfde antwoorden (twee keer de goede
winnaar, de goede kampioen), de een met jokers op de eerste en de laatste
race. Uitkomst 150 tegen 100; een verdubbelde seizoenslaag zou 200 geven. Zes
mutanten (seizoen dubbel via ronde 1, via de laatste race, via
`scoreSeizoen`, `vindAntwoord` buiten de knip, geen weigering, joker
verdubbelt niet): allemaal gedood.

## De agenda krijgt een melding, een uur van tevoren

Danny: *"De kalenderfunctie geeft geen herinnering als je hem toevoegt aan de
agenda. Het enige wat hij doet is het in je agenda zetten. Ik denk beter als je
standaard 1 uur van tevoren een melding krijgt."*

**Wat er al stond:** elk item in `kalender.ics` had al een melding (`VALARM`),
twee uur van tevoren. Die kwam niet door, en dat ligt niet aan het bestand:
een iPhone of Mac haalt bij een agenda-abonnement de meldingen er standaard
uit (bij het abonneren staat "meldingen verwijderen" aan). Google Agenda neemt
meldingen uit een abonnement nooit over. Een bestand kan dat niet afdwingen.

**Wat er veranderd is:**

- De melding staat op een uur van tevoren ("Kwalificatie Melbourne: nog een uur
  om in te vullen"). `scripts/agenda.mjs`, en `kalender.ics` in de repo is
  meteen bijgewerkt: alleen die twee regels per item, opnieuw gevouwen met
  `vouw()`, zodat het byte voor byte is wat de sync ook zou schrijven. Zo staat
  het online zodra dit gemerged is, en niet pas na de volgende sync.
- Onder "Zet in mijn agenda" staat nu: op een iPhone of Mac haalt een abonnement
  de meldingen er standaard uit; zet dat uit bij het abonneren, of later bij de
  geabonneerde agenda's in je instellingen. De uitleg erboven zegt niet meer
  "met de melding die je daar zelf instelt" maar "met een melding een uur
  voordat het invullen sluit".

Wie al geabonneerd is (Danny zelf) krijgt de melding pas als het weghalen van
meldingen uit staat: op een iPhone in Instellingen bij Agenda, onder de
accounts en dan de geabonneerde agenda's (waar precies verschilt per
iOS-versie).

**Niet gedaan, wel een gat:** de sprint staat niet in de agenda, alleen de
kwalificatie en de race. De agenda is voor alle poules hetzelfde en de
sprintvraag doet alleen mee bij Gevorderd; een sprintdeadline in ieders agenda
zou voor de meeste poules ruis zijn.

**Tests:** `test/agenda.test.mjs`: elk item één melding, een uur van tevoren,
op het scherm, met de goede tekst; en ook in het `kalender.ics` dat in de repo
staat. `test/eerste-indruk.test.mjs`: de uitleg staat onder de knop. Vijf
mutanten (twee uur, oude tekst, geluid in plaats van scherm, repo-bestand niet
bijgewerkt, uitleg verborgen): allemaal gedood.

## Zoekplan fase 0: hygiëne

Danny deelde een zoekplan in drie delen (SEO, AEO, GEO), opgesteld in een
ander gesprek. Dit is SEO fase 0, de kleine opruimronde die eerst moet. De
plannen zelf staan (nog) niet in de repo: zie het eind van deze sectie.

**0.1 Redirects.** Niet na te lopen vanaf hier: de netwerkinstellingen van de
omgeving van Claude Code weigeren `predicttherace.com` en `github.io` (403 van
de proxy). Staat als handmatige stap in `BEDIENING.md` §18.

**0.2 De documenten stonden als pagina op het domein.** Nagekeken in het
bouwlog van "pages build and deployment" (Actions, stap "Build with Jekyll"):
GitHub Pages haalt de repo door Jekyll 3.10, en de plug-ins daarvan
(`jekyll-optional-front-matter` en verder) maken van elk `.md`-bestand een
pagina. Online stonden `ROUTEKAART.html`, `OVERDRACHT.html`, `BEDIENING.html`
en `test/LEESMIJ.html`, plus de `.md`-bestanden zelf, alle tests, scripts,
de SQL en `site/*.mjs`.

Nu sluit `_config.yml` ze uit. Valkuilen:

- Een eigen `exclude` vervangt in Jekyll 3 de standaardlijst; hij vult hem
  niet aan. Daarom staan `node_modules` en `CNAME` er zelf in (die laatste sloot
  Jekyll al uit; zo blijft het zo).
- Jekyll 3 leest een patroon met `File.fnmatch?` zónder vlaggen: `*` pakt ook
  een `/` mee. Dus `"*.md"` geldt voor elk `.md`-bestand in elke map, ook een
  document dat er later bijkomt. Een mapnaam zonder slash (`test`, niet
  `test/`) sluit de map in één keer uit.
- Niet `site` in zijn geheel: `site/og/` en `site/beeld/` zijn de plaatjes van
  de voorpagina. Wel `site/*.mjs`, `site/*.json` en `site/bron`.
- `.nojekyll` was het alternatief, maar dan komen de `.md`-bestanden als platte
  tekst online in plaats van niet.

De tests zien nu wat Pages publiceert: `gepubliceerd()` in `test/hulp.mjs` leest
de exclude-lijst en past hem toe zoals Jekyll 3 dat doet, en beide testservers
geven voor een uitgesloten bestand een 404. Een te ruim patroon (een lettertype,
een plaatje) laat daardoor de browsertests zakken, en `test/site.test.mjs`
vergelijkt per bestand in de repo de uitsluiting met een eigen lijst van wat
intern is.

Na de merge nalopen of het online ook zo is: het bouwlog noemt dan geen
`Rendering: *.md` meer, en de lijst onder "Upload artifact" heeft geen `.md`,
`.sql`, `test/` of `scripts/`. Daarna mogen de plannen in `docs/zoekplan/`.

**0.3 Titels: de zoekterm eerst, het merk achteraan.** "Gratis F1-poule met je
vrienden | Predict the Race" in plaats van "Predict the Race – gratis
F1-poule…". Google zet de sitenaam al apart boven het resultaat, en een merk
dat nog niemand kent trekt minder klikken dan de zoekterm. Alle zeven talen
tussen 50 en 56 tekens. De og-titels houden het merk vooraan, met een dubbele
punt in plaats van het streepje (ook die van de app zelf); de 404 en de
privacypagina's kregen ook " | ". Afspraak uit het plan: geen en-dash of
em-dash in nieuwe teksten.

**0.4 Sitenaam.** `alternateName: ['PredictTheRace', 'predicttherace.com']` op
WebSite en Organization. Het domein komt uit `BASIS`, niet overgetypt.

**0.5 Een datum per pagina.** Elke url had dezelfde datum (`BIJGEWERKT`, nu
weg). Nu houdt `site/lastmod.json` per url een hash en een datum bij; verandert
de hash, dan wordt de datum vandaag. Die datum staat in de sitemap en als
`dateModified` in de JSON-LD van de voorpagina.

De hash gaat over de inhoud en niet over de vorm: zichtbare tekst, `content`-,
`alt`- en `href`-waarden en de JSON-LD, met de datum zelf als 0000-00-00. Een
nieuwe animatie of kleur geeft dus geen nieuwe datum, een andere zin wel. De
eerste keer kregen alle negen pagina's 26 september, en terecht: de titels
veranderden. `--controle` schrijft niets en zakt als een hash niet meer klopt.
De privacypagina's houden hun zichtbare datum (`PRIVACY_BIJGEWERKT`): dat is de
datum van de verklaring, niet van de pagina.

**Onderweg: llms.txt beloofde "no trackers".** Terwijl de pagina's Google
Analytics laden zodra iemand ja zegt. Nu staat er dat er statistieken zijn,
alleen na een ja. Het kopcommentaar van `scripts/maak-site.mjs` zei ook nog
"geen analytics".

**0.6** `docs/zoekplan/meting.md` staat klaar als leeg sjabloon, met een
nulmeting en een blok voor SEO, AEO en GEO. De stappen in Search Console en
Bing staan in `BEDIENING.md` §18.

**Tests:** `test/site.test.mjs` (publicatie, titels, sitenaam, llms.txt, en de
testserver die de documenten weigert) en het nieuwe `test/lastmod.test.mjs`
(op een kopie van de repo: een andere tekst geeft alleen die pagina een nieuwe
datum, een andere vorm niemand, `--controle` zakt en schrijft niets). Dertien
mutanten; ze zakken allemaal.

## Zoekplan fase 1: de generator voor gidsen, en de eerste gids

Danny: *"Ja ga verder"*, na fase 0.

**Wat het is.** `site/paginas.mjs` beschrijft losse pagina's als data: per
onderwerp een id (het hreflang-cluster), per taal pad, titel, omschrijving, een
kort antwoord, secties en een FAQ. `artikelPagina()` in `scripts/maak-site.mjs`
maakt er een pagina van met dezelfde kop, letters en kleuren als de voorpagina:
kruimelpad, h1, kort antwoord, per sectie de vraag als h2 met het korte
antwoord eronder, dan stappen, een tabel, een voorbeeld of een lijst, de FAQ,
"lees ook", een knop naar de app en "bijgewerkt op".

**Keuzes en valkuilen:**

- *Paden op elke diepte.* Relatief, zoals de rest, zodat het ook op
  `dannydevis.github.io/F1-Poule/` werkt. `terugNaar(pad)` geeft per map een
  `../`: de Engelse gids staat twee mappen diep.
- *hreflang per cluster.* Alleen de talen waarin de gids bestaat, x-default
  naar het Engels (anders het Nederlands), in de HTML en in de sitemap gelijk.
  Het taalmenu toont ook alleen die talen.
- *De getallen komen uit de app.* `{jokers}`, `{exact}`, `{sprint}`,
  `{venster}` enzovoort vult de generator in uit `app/index.html`
  (`JOKERS_STANDAARD`, `JOKERKEUZES`, de puntenformule, de presets), uit
  `scripts/herinneringen.mjs` (`VENSTER_UREN`) en uit `scripts/agenda.mjs` (de
  melding van een uur). Verandert de app, dan verandert de gids mee, en
  `--controle` zakt tot iemand opnieuw genereert.
- *De maker als één knoop.* De voorpagina heeft nu een `Person` met
  `@id: #maker`; Organization.founder, WebApplication.author en Article.author
  verwijzen ernaar.
- *datePublished* komt uit `site/lastmod.json`: een url die er voor het eerst
  bij komt krijgt `sinds`. De voorpagina's en privacypagina's waren er al en
  hebben hem niet.
- *Een klassenaam die al bestond.* `.antwoord` is op de voorpagina het blok
  "Wat is Predict the Race" met 56 pixels ruimte; op de gidspagina gaf dat grote
  gaten. Daar heet het nu `.kernzin`. Let op bij nieuwe klassen: de gidspagina
  laadt de hele css van de voorpagina.
- *Kruimelpad met twee stappen* (voorpagina, gids). Een stap "Gidsen" komt pas
  als er een overzichtspagina is: een kruimel zonder pagina erachter is een
  dode link.

**Interne links.** De voorpagina linkt in zijn eigen taal naar de gids: onder
"Zo werkt het" (`teaser`) en in de voet onder "Gidsen". De gids linkt terug naar
de voorpagina, naar drie plekken daarop (niveaus, puntentelling, FAQ), naar de
app en naar de andere taal. De test controleert dat geen enkele url in de
sitemap een wees is.

**De eerste gids: "Een F1-poule organiseren" / "How to run an F1 prediction
league".** Elk zelf geschreven, niet vertaald. Het antwoord eerst, dan: de vier
stappen van het aanmaken (zoals de app ze vraagt), hoeveel vragen, de
puntentelling met een voorbeeld, de deadlines, de jokers, de drie valkuilen uit
`ROUTEKAART.md` met wat de app ertegen doet, een checklist voor de poulebaas en
een FAQ met vragen die niet al op de voorpagina staan. In het Nederlands ook het
Vlaamse woord "pronostiek". Geen verzonnen ervaringen: waar Danny een eigen
anekdote wil, kan hij die bij het lezen toevoegen.

**Eerst lezen, dan online.** De pull request gaat als concept open (de
automerge slaat concepten over). `.github/workflows/tests.yml` draait nu ook bij
`ready_for_review`, zodat hij na het akkoord zonder extra commit merget.

**Tests:** in `test/site.test.mjs` krijgt elke gidspagina dezelfde keuring als
een voorpagina, plus hreflang per cluster, het kruimelpad gelijk aan de
BreadcrumbList, de zichtbare datum gelijk aan dateModified en de sitemap, geen
`{plekhouder}` of streepje, en de getallen over de app zoals de app ze heeft.
Daarbij: geen weespagina's, en elke gids gelinkt vanaf de voorpagina in zijn
taal. Elf mutanten.

## Zoekplan fase 2, deel 1: de gidsen puntentelling en Excel

Danny: *"Indexering is klaar, ga verder"*. De organiseren-gids was toen al
online.

**Wat het is.** Twee nieuwe gidsen, elk in het Nederlands en het Engels, elk
zelf geschreven:

- *Puntentelling voor een F1-poule* (`/f1-poule-puntentelling/`) en *F1
  prediction scoring systems* (`/en/f1-prediction-scoring-system/`): vier
  gangbare puntentellingen met voor en tegen, een volledig uitgerekende top 10,
  waarom bijna goed telt, de losse vragen en seizoensvragen, gelijke stand
  (1, 2, 2, 4), wat een joker doet.
- *Een F1-poule bijhouden in Excel* (`/f1-poule-excel/`) en *Running an F1
  prediction league in a spreadsheet* (`/en/f1-prediction-league-spreadsheet/`):
  de kolommen, de formule die dezelfde punten geeft als de app, wat je doet met
  P11 en met een coureur zonder plek, waar het met de hand misgaat, en dat de
  app het werk kan doen.

Beide staan op de voorpagina onder de puntentabel (`teaserPlek: 'punten'`); de
organiseren-gids blijft onder "Zo werkt het". De drie gidsen linken onder "Lees
ook" naar elkaar.

**Alles komt uit de app, ook het rekenvoorbeeld.**

- *Het voorbeeld rekent de app zelf uit.* `scripts/maak-site.mjs` knipt het
  blok `<knip primitieven>` uit `app/index.html` (zoals `scripts/knipsel.mjs`
  voor de controle-stand doet) en importeert `scoreLijst()` daaruit. De tabel,
  het totaal, "als alleen exact goed telde" en "hooguit één plek ernaast"
  komen daaruit. Een verzonnen race met echte namen; Sainz valt uit, Albon
  wordt elfde en levert toch punten op.
- *De formule volgt de app.* `{formMax}` en `{formStap}` komen uit dezelfde
  regel van `scoreLijst()` als de puntentabel. De test rekent de formule na
  voor elke voorspelde plek, elke uitslag tot P22 en een lege cel, en legt het
  naast `scoreLijst()`.
- *Nieuw ingevuld:* `{winnaar}`, `{pole}`, `{nSeizoen}`, `{wkPunten}`,
  `{wkEerste}`, `{wkLaatste}` (het WK-schema, uit `WK_PUNTEN` in de app).
- *Nagelopen in de code:* de hele uitslag telt, ook P11 (`uitslag()` in
  `scripts/sync.mjs` neemt elke coureur met een plek), wie geen plek heeft
  krijgt nul, de joker verdubbelt het hele weekend inclusief sprint en losse
  vragen maar nooit de seizoensvragen (`scoreWeekend`, `standRijen`), een
  gelijke weekendwinst wordt gedeeld (`weekendWinnaars`), en in twee vensters na
  de race kijkt de sync opnieuw of een straf de uitslag veranderde
  (`HERCONTROLE_VENSTERS`), vandaar "kort na de race".

**Niet zeker genoeg om te schrijven, dus weggelaten:** hoe Google Spreadsheets
functienamen per taal vertaalt. De gids zegt alleen dat het aan de taal ligt,
met de Engelse namen erbij.

**Een fout uit fase 1 meegenomen.** De stijl van de gidslinks op de voorpagina
(`.verder`) stond alleen in de css van de gidspagina's, dus op de voorpagina
waren het gewone zwarte links. Staat nu in de gedeelde css.

**Tests** (`test/site.test.mjs`): de feiten per gids in plaats van per taal
(anders moest de Excel-gids over jokers gaan), het rekenvoorbeeld regel voor
regel gelijk aan `scoreLijst()`, de tekst onder het voorbeeld nog kloppend
met de data, de formule nagerekend, de tabellen met losse vragen gelijk aan
die van de voorpagina, elke gidslink onder het goede blok, en geen plekhouder
of streepje, nu ook in de antwoorden achter een dichte FAQ-vraag (daar keek de
test eerst niet). Elf mutanten.

**Eerst lezen, dan online.** Weer als concept-PR; Danny leest beide talen.

## Het racescherm: één kop per onderdeel, en automatisch invullen voor alles

Danny, na Baku, met drie schermafdrukken: *"Kan je alles gelijk trekken qua
puntentelling design. Even een totaal kopje wat je in die categorie aan punten
behaald heb. Daarnaast word niet alles random ingevuld als iemand niet alles
zelf invult."*

**Wat er stond.** Bij de winnaar en de andere losse vragen stond wat de vraag
waard was ("winnaar · 25 punten"), bij de duels wat je behaalde ("10 van 15
punten") met per duel een vinkje, en boven de top 10 niets. In de inzending van
een ander stond alleen "winnaar", zonder punten.

**Wat het nu is.** `onderdeelKop()`: overal "<onderdeel> · <behaald> van <max>
punten", in je eigen uitslag (`uitslagWeergave`, `coureurUitslag`,
`extraUitslag`, `duelUitslag`) en in de inzending van een ander
(`keuzeOverzicht`).

- *De top 10* krijgt de kop boven zijn tabel (`top10Kop()`). Bij een sprint is
  dat de helft van de regels eronder, dus staat er "de sprint telt half" bij.
- *De duels* tonen per regel wat een goed duel opleverde: de punten gaan naar
  rato (`scoreDuels`), dus 15 over vier duels is 3,8 per duel. De kop zegt
  hoeveel er goed waren.
- *Meer dan erin zat* kan met de contrair-vermenigvuldiger: dan staat er alleen
  "38 punten" met de uitleg erachter, geen "38 van 25".
- *Een vraag zonder antwoord* heeft dezelfde kop met nul punten.
- *De plus* voor een getal dat punten opleverde stond alleen in je eigen
  voorspelling; nu ook bij een ander (`.inzending`, met `display:contents`
  zodat de indeling van de tegel niet verandert).
- *Een fout meegenomen:* de inzending van een ander rekende de losse vragen
  zonder de contrair-vermenigvuldiger, terwijl de stand die wel meerekent. Nu
  hetzelfde getal.

De test (`test/puntenkoppen.test.mjs`) legt vast dat de koppen samen precies het
grote getal bovenaan zijn, op de race, de kwalificatie, een sprint en bij een
ander. Veertien mutanten over beide delen, alle gedood, en de hele suite ook
nog een keer gedraaid met `ALLES_VANAF` in het verleden: dan zakken alleen de
twee controles die met opzet over de tijd vóór de streep gaan.

**Automatisch invullen voor alles.** Tot nu toe vulde de app alleen de top 10
van de kwalificatie en de race aan. Nu, voor sessies met een deadline na
`ALLES_VANAF` (27 september 2026, na Baku), alles wat iemand liet liggen: de
sprint, de pole, de winnaar, de snelste ronde en pitstop, safety cars, de rode
vlag en de duels (`willekeurigAntwoord()`, met dezelfde vaste dobbelsteen als
de lijsten, per poule, race, speler en vraag).

- *Per vraag.* Wie zijn top 10 invulde en de winnaar vergat, krijgt alleen een
  winnaar. De duels als geheel: wie er drie koos, koos bewust.
- *Baku blijft zoals het was.* Dezelfde regel als bij `WILLEKEURIG_VANAF`: een
  nieuwe regel geldt vanaf de eerstvolgende deadline, niet met terugwerkende
  kracht op punten die al in de stand stonden.
- *Niet de seizoensvragen.* Die horen bij geen weekend; een willekeurige
  wereldkampioen is geen hulp.
- *Contrair.* Een automatisch antwoord krijgt geen vermenigvuldiger (anders
  zou een willekeurige gok als zeldzaam beloond worden) en telt niet mee als
  "zelfde antwoord" bij de anderen (`contrairGegeven()`).
- *Weekendwinst* blijft alleen voor wie zelf iets inleverde: `heeftVoorspeld()`
  slaat elk veld in `auto` over, en daar staan de losse vragen nu ook in.
- *Te zien.* Elk aangevuld antwoord zegt achter zijn kop "automatisch
  ingevuld", ook zolang de uitslag nog niet binnen is.
- `AANTALLEN` (de knoppen voor een getal) staat nu in het blok `<knip vragen>`,
  zodat de rekenkern van `scripts/knipsel.mjs` er ook uit kan kiezen.

**Tests met een datum.** Drie tests zetten automatisch invullen klaar met
"zoveel uur geleden". Rond een streep als `ALLES_VANAF` gaat dat over een paar
dagen vanzelf de andere kant op vallen. `test/sprintweekend.test.mjs` staat
daarom nu op vaste data vóór de streep, en `test/automatisch-invullen.test.mjs`
draait al op een vaste klok (15 oktober 2026), erna. De andere twee
(`klimmen-en-reeksen`, `weekendkaart`) kijken alleen naar wat aan beide kanten
waar is.

**Nog te doen, als tekst:** de voorpagina en de gids "organiseren" zeggen dat
wie niets inlevert "een willekeurige top 10" krijgt. Dat klopt nog steeds, maar
is niet meer alles. Gaat mee met de volgende concept-PR met teksten.

## Kuala Lumpur bestaat wél: een race die er halverwege bij komt

Danny, 26 september: *"Check even openf1 want 2-4 oktober is de race van
Bahrein in Malaysia en die staat er nog niet in. Kan zijn dat Bahrein was
afgelast maar die is vervangen door Maleisië."*

Klopt, bevestigd op formula1.com: Bahrein (12 april) en Saoedi-Arabië werden
afgelast, en Bahrein kwam terug als "Formula 1 Gulf Air Bahrain Grand Prix in
Malaysia 2026", in Sepang van 2 tot 4 oktober. OpenF1 had hem al die tijd, met
`meeting_key` 1308. Het filter `hoortNietInDeKalender()` (zie "Kuala Lumpur
bestaat niet") hield hem voor een testrecord, juist omdat die key buiten de
volgorde viel. Maar een race die later wordt toegevoegd krijgt altijd een
nieuwe, hogere key: het filter gooide precies het soort race weg dat er
halverwege bij komt.

**Wat er nu gebeurt:**

- *Het filter is weg*, met `streepDoor()`. Wat OpenF1 als race heeft, gaat erin.
- *Op zijn plek in de rondes.* `rondeIndeling()` (vervangt de binnenkant van
  `rondeToewijzing()`, die als dunne laag blijft) legt de nieuwe races op datum
  tussen de bestaande rijen. Een bestaande rij houdt zijn nummer, tenzij hij
  plaats moet maken; dan schuift hij op. Een gat in de nummering vangt dat op.
  Een nieuwe race na de laatste krijgt gewoon het volgende nummer.
- *Per id, van achter naar voren.* `sync.mjs` voert de verschuivingen uit vóór
  de upsert op (season, round), met een PATCH per id en de hoogste eerst, zodat
  er nooit twee rijen hetzelfde nummer hebben (`races_seizoen_ronde` is uniek).
  Een rij verhuist zo mét zijn voorspellingen; de upsert vindt daarna elke
  bekende race op zijn eigen, verhuisde rij. Dat is het verschil met de fout
  van eerder, toen een andere race het nummer, en daarmee de rij, overnam.
- *Waarom opschuiven en niet ronde 25:* de app rekent overal op rondes in
  kalendervolgorde: de stand vóór een weekend (`standRijen(tot)`), wie er
  klom, de seizoensgrafiek, de laatste race. Kuala Lumpur als ronde 25 zou na
  Abu Dhabi tellen.
- *De log en het logboek* zeggen wat er gebeurde: "Kuala Lumpur (ronde 18)
  ertussen gezet; 7 races een ronde opgeschoven (Marina Bay 18→19, …)".

In de database van 26 september: Melbourne 1 tot en met Madrid 16, met Sakhir
(4) en Jeddah (5) als afgelaste rijen, Baku 17, Marina Bay 18 … Yas Marina 24.
Kuala Lumpur stond er niet in. Na de eerste kalenderronde met deze versie is
Kuala Lumpur ronde 18 en Yas Marina 25.

**Getest** met de echte sync tegen een nagebootste OpenF1 en Supabase
(`test/ingevoegde-race.test.mjs`); de nabootsing weigert, net als de database,
twee rijen met hetzelfde nummer. Vijf mutanten, waarvan vier door die test en
de vijfde (een gat niet benutten) door de unit-tests in
`test/kalender-en-coureurs.test.mjs`.

**Bijvangst die er nog staat:** Sakhir en Jeddah zijn afgelast, maar de sync
vraagt elke run nog hun uitslag op (twee 404's per run). Onschuldig, en niet
in deze wijziging meegenomen.

**Nagekomen, na de eerste echte run** (26 september, 18:27 UTC, met de knop
en "kalender" aan): de log zei "Kuala Lumpur (ronde 18) ertussen gezet; 7 races
een ronde opgeschoven (Marina Bay 18→19 … Yas Marina 24→25)", 25 races, en de
agenda werd bijgewerkt. Maar ook: "ronde 18 Kuala Lumpur: nog niets voor
drivers (OpenF1 gaf 404 op drivers?session_key=11730)". De andere races hadden
hun deelnemerslijst al sinds het begin van het seizoen; bij een race die later
is toegevoegd heeft OpenF1 die nog niet, en zonder lijst kan niemand invullen.

Daarom `voorlopigeLijst()` in `scripts/uitslagen.mjs`: heeft OpenF1 nog geen
coureurs bij een race, en staat er ook niets, dan leent de sync de lijst van de
laatste race ervóór die er een heeft en niet afgelast is (hier Baku). De log
zegt het ("voorlopig de coureurs van Baku, OpenF1 heeft ze nog niet"). Zodra
OpenF1 de echte lijst heeft, vervangt de gewone verversing hem: een race met
een lijst binnen veertien dagen voor de kwalificatie wordt elke run ververst
(`deelnemersUit()`). Drie mutanten gedood.

In dezelfde run: de uitslag van Baku veranderde achteraf (P13 tot en met P15
wisselden, een straf na de race). Dat is de herkeuring die daarvoor bestaat;
de stand rekent vanzelf mee.

## Zoekplan AEO fase 1: de vragenlijst

Danny stuurde het tweede deel van het zoekplan, `2-aeo.md`. Beide plannen staan
nu in de repo, in `docs/zoekplan/1-seo.md` en `docs/zoekplan/2-aeo.md` (de map
komt niet op het domein). AEO fase 1 is de enige fase die "meteen kan".

**Wat het is.** `site/vragen.mjs`: elke vraag die mensen (volgens ons) stellen,
met precies één plek op de site. Per vraag de taal, varianten (andere woorden
voor dezelfde vraag, ook zoektermen), de bron (nu overal `hypothese`), het doel
(`organiseren#opzetten`, `voorpagina#faq`) en de status (open, beantwoord,
bewust-niet, met een waarom). Het bestand komt niet online (`_config.yml` sluit
`site/*.mjs` uit).

**De startlijst uit het plan naast de gidsen die er al waren.** Het plan is
geschreven op een commit van vóór de gidsen, dus zijn sectie-ids
(`organiseren#maken`, `puntentelling#eerlijk` en zo) bestaan niet. Waar een
bestaande sectie dezelfde vraag al beantwoordt, is de kop op de site de vraag
en staat de formulering uit het plan als variant ernaast: "Hoe maak je een
F1-poule?" is een variant van "Hoe zet je een F1-poule op?", "Hoe houd je een
F1-poule het hele seizoen spannend?" van "Waar loopt een F1-poule op stuk?".
Alleen "Welke formule rekent de punten uit?" stond er al letterlijk. Open,
omdat er nog niets op de site staat: iemand vergeet in te vullen (organiseren),
iedereen voorspelt hetzelfde (puntentelling, contrair), de pagina's
vergelijking en over, en de twee nieuwe FAQ's voor de voorpagina (fase 3.1).
Bewust niet: hoe laat de race begint, wie wint, een F1 Fantasy-team
samenstellen. En voor SEO fase 5 per andere taal de zoekterm voor "een poule
maken" (Tippspiel, pronostics, porra, pronostici, bolão).

Ook elke vraag die al op de site stond (de FAQ van de voorpagina, "Wat is
Predict the Race?", de koppen en FAQ's van de gidsen) staat in de lijst, in het
Nederlands en Engels. Zo is de lijst het overzicht dat het plan mist, en moet
een nieuwe sectie er eerst in.

**Twee secties weg uit de organiseren-gids, in beide talen.** Met de lijst
erbij bleek dat ze een vraag van de voorpagina herhaalden:

- "Hoe werkt de puntentelling?" stond letterlijk als FAQ op de voorpagina en
  als kop in de gids ("How does the scoring work?" tegen "How does scoring
  work?" in het Engels). Het hele verhaal staat in de puntentelling-gids, en de
  organiseren-gids linkt daar onder "Lees ook" al naar.
- "Tot wanneer kan iedereen invullen?" had woord voor woord hetzelfde antwoord
  als "Tot wanneer kan ik invullen?" op de voorpagina.

Het plan heeft in de organiseren-gids ook geen plek voor punten of deadlines
(fase 3.2: maken, voorspellen, vergeten, spannend, halverwege). De getallen die
`test/site.test.mjs` in die gids controleerde, kwamen deels uit de
puntensectie; die controle kijkt nu naar het hoogste aantal jokers
(`JOKERKEUZES`) in plaats van de sprint.

**Tests** (`test/vragen.test.mjs`, zonder browser, leest de gegenereerde
HTML): de vier uit het plan (een beantwoorde vraag staat letterlijk op zijn
doel; geen vraag twee keer in de lijst, ook niet als variant; geen vraag twee
keer op de site binnen één taal; bewust-niet heeft een waarom), en daarbij:
een variant, een open vraag of een bewust-niet-vraag staat nergens als kop of
FAQ; elke vraag op de voorpagina en de gidsen staat in de lijst; een sectie
beantwoordt één vraag; een geplande pagina bestaat nog niet; en of het lezen
zelf werkt (elke pagina die online komt is bekend, elke sectie en FAQ-vraag uit
de bron is gevonden). "Dezelfde vraag" is gelijk na het weglaten van
hoofdletters, leestekens, streepjes en lidwoorden; zonder dat laatste zag de
test het Engelse dubbel niet. Negentien mutanten, alle gevangen.

**Het verzamelen (1.1) deed Claude Code zelf.** Danny, 27 september: *"Ik heb
geen zin om vragen te beantwoorden, kan je dat zelf niet doen?"* De
Google-suggesties, "Mensen vragen ook" en Bing zijn vanuit de omgeving van
Claude Code niet te bereiken (de proxy geeft 403), dus is het gedaan met een
zoekmachine: per zoekterm uit het plan, in alle zeven talen, gekeken welke
vragen andere sites als titel, kop of FAQ hebben. Die krijgen bron
`zoekresultaat` (nieuw). Wat erbij kwam:

- *Nieuwe open vragen:* "Hoe werkt een F1-poule?" (bijna elke poulesite heeft
  een speluitleg), en "Wat is het verschil met F1 Predict?": Formula 1 heeft
  een eigen voorspelspel met een naam die op Predict the Race lijkt, en er
  staan al vergelijkingen mee online.
- *Nieuwe varianten* bij bestaande vragen: de beste app, bonusvragen, een pot
  afspreken, wat beter is dan een Excel-poule, en per andere taal de gangbare
  zoekterm. Het Italiaanse "pronostici F1" geeft vooral goktips; dat woord is
  dus niet vanzelf het goede.
- *De andere sites* staan in `docs/zoekplan/concurrenten.md`, ongecontroleerd,
  als begin voor de vergelijkingspagina.

Search Console (vanaf november, met de regex uit het plan) kan alleen met
Danny's account; tot die tijd blijft het hierbij.

**Werkafspraak veranderd.** Sinds Danny's bericht vraagt Claude Code hem niets
meer voordat iets online gaat: PR #156 ging zonder concept-ronde door, en ook
nieuwe teksten gaan voortaan gewoon als PR met automerge. Danny kan achteraf
lezen en bijsturen.

**Volgende stap:** AEO fase 2 (de antwoordvorm: auteursregel, `p.kort` van 25
tot 80 woorden, getallen alleen uit placeholders, ook in de FAQ van de
voorpagina). Het vraagblok met `vraag` en `kort` per sectie bestaat al sinds
SEO fase 1.

## Zoekplan AEO fase 2: de antwoordvorm

AEO fase 2 uit `docs/zoekplan/2-aeo.md`: hoe een antwoord op de gidsen eruitziet,
zodat één alinea los overgenomen kan worden (een uitgelicht fragment, een
AI-overzicht) en dan nog klopt. Het vraagblok met `vraag` en `kort` per sectie
bestond al sinds SEO fase 1; dit maakt er regels van.

**In het sjabloon** (`scripts/maak-site.mjs`, `artikel()`):

- *Onder de h1* wie het schreef en wanneer: "Door Danny de Visser, bijgewerkt
  op 27 september 2026". De datum is dateModified (een `<time>`); de regel
  "Bijgewerkt op" onderaan is weg. De naam linkt naar de about-pagina zodra die
  er is in die taal, tot dan naar het GitHub-profiel (dezelfde url als de
  Person in de JSON-LD).
- *Elke sectie* is `section.vraag`, met de vraag als h2 en direct daaronder
  `p.kort` (was `p.kernzin`). Het korte antwoord bovenaan is ook `p.kort`.
- *Elke tabel* heeft een bijschrift (`bijschrift` bij `tabel` en
  `rekenvoorbeeld` in `site/paginas.mjs`; zonder bijschrift weigert de
  generator), en de tabellen met losse vragen hebben een `th scope="row"`
  vooraan elke rij.

**Getallen alleen uit de app.** `APP_GETALLEN` is nu één lijst voor de
voorpagina en de gidsen: de punten per vraag onder hun id (`{winnaar}`,
`{pole}`, `{sprint_top10}`...), `{exact}`, `{een}`, `{twee}`, `{perfect}`
(tien keer exact; de generator stopt als dat niet het maximum van een top 10
in de app is), `{simpel}`, `{klassiek}`, `{gevorderd}` en `{meest}`. Een getal
dat bewust niet uit de app komt, schrijf je als `{=25}`. De FAQ "Hoe werkt de
puntentelling?" en het voorbeeld onder de puntentabel op de voorpagina hadden
5, 3, 1 en 50 letterlijk staan, in alle zeven talen; nu plekhouders. De
voorpagina's zijn daardoor byte voor byte hetzelfde gebleven. De formule in de
Excel-gids komt uit `{formuleNL}` en `{formuleEN}`, gebouwd uit dezelfde twee
getallen als `scoreLijst()`.

**Alle korte antwoorden herschreven**, NL en EN, drie gidsen: het antwoord
eerst, 25 tot 80 woorden (ze waren vaak zeven tot vijftien), het onderwerp bij
naam, en geen "Dit", "Deze", "This" of "That" vooraan. Waar de uitleg eronder
daarna hetzelfde zei, is die ingekort. "Checklist voor de poulebaas" is een
vraag geworden: "Wat regel je voordat het seizoen begint?" (en in de
vragenlijst gezet). Niets nieuws beweerd: alles komt uit de teksten die er al
stonden.

**Tests** (`test/antwoordvorm.test.mjs`, zonder browser): per gids de
auteursregel met link en dateModified, elke sectie een vraag met p.kort direct
onder de h2, 25 tot 80 woorden, geen verwijswoord vooraan, geen kort antwoord
in `<details>`, elke tabel een bijschrift en th's met scope, 3 tot 8 stappen,
hoogstens 5 FAQ-vragen, unieke ids en max-snippet:-1; over de hele site geen
nosnippet en nergens een plekhouder over (ook niet in de JSON-LD en
llms.txt); in de bronnen geen kaal getal voor een puntenwoord en geen HTML.
27 mutanten, alle gevangen, en de generator weigert een tabel zonder
bijschrift.

**Nog niet:** de FAQ per gids is al hoogstens vier; de about-pagina (voor de
link bij de naam) komt met SEO fase 2. Volgende stap: AEO fase 3.1, de twee
nieuwe FAQ's op de voorpagina in zeven talen.

## Zoekplan AEO fase 3.1: twee nieuwe vragen op de voorpagina

**Wat erbij kwam**, achteraan de veelgestelde vragen, in alle zeven talen (nu
14 per taal):

- *"Hoeveel punten kun je per weekend halen?"* De drie niveaus met hun punten
  per weekend (`{simpel}`, `{klassiek}`, `{gevorderd}`, uit de app), dat de
  sprint en de seizoensvragen er nog bij komen, en dat een joker een heel
  weekend dubbel laat tellen. Bewust geen "maximaal": met contrair voorspellen
  kan een zeldzaam goed antwoord meer opleveren.
- *"Wat is het verschil met F1 Fantasy?"* In F1 Fantasy stel je binnen een
  budget een team van coureurs en constructeurs samen en scoor je op hun echte
  prestaties; in Predict the Race voorspel je de volgorde. Nagezocht op 27
  september (onder meer artikelen op formula1.com): budget, vijf coureurs en
  twee constructeurs, punten op prestaties, transfers. De tekst noemt geen
  getallen die per seizoen kunnen veranderen.

De vertalingen (de, fr, es, it, pt) schreef Claude Code, met de woorden die de
voorpagina in die taal al gebruikt (Zusatzfragen, questions bonus, preguntas
extra, domande extra, perguntas extras; comodín, jolly, coringa).

**Automatisch invullen rechtgezet**, dat stond nog als "een willekeurige top
10": in het functieblok en de FAQ "Wat als ik een race vergeet?" op de
voorpagina (zeven talen) en in "Waar loopt een F1-poule op stuk?" in de
organiseren-gids (NL en EN). Sinds 27 september vult de app alles in wat
iemand liet liggen, van de top 10 tot de losse vragen (zie "Het racescherm: één
kop per onderdeel, en automatisch invullen voor alles").

**Tests:** in `site/vragen.mjs` staan de twee vragen (NL en EN) nu op
beantwoord, dus `test/vragen.test.mjs` controleert dat ze letterlijk in de FAQ
staan. `test/antwoordvorm.test.mjs` controleert dat de voorpagina in elke taal
evenveel veelgestelde vragen heeft, zodat een vergeten vertaling opvalt. 28
mutanten op die test, alle gevangen.

**Nog open uit het plan:** AEO fase 3.2 (de kernpagina's als vraagblokken
volgens de tabellen in het plan, deels al gedaan in fase 2) hoort bij SEO fase
2, samen met de pagina's over en vergelijking; 3.3 (racepagina's) bij SEO fase
4. Een bekend plekje: het functieblok zegt "Standaard vijf per seizoen" over
de jokers, als woord in zeven talen. Dat klopt (`JOKERS_STANDAARD` is 5), maar
volgt de app niet vanzelf.

## Zoekplan SEO fase 3: IndexNow

**Wat het is.** Na elke deploy van de site krijgen Bing en de andere
zoekmachines die aan IndexNow meedoen te horen welke pagina's veranderden, in
plaats van te wachten op hun crawler. Via Bing pikken ook Copilot en deels
ChatGPT nieuwe pagina's sneller op. Google doet niet mee en leest de sitemap.

- *De sleutel* (`INDEXNOW_SLEUTEL` in `site/teksten.mjs`, 32 hex-tekens, eigen
  sleutel, niet die van PadelBracket) is openbaar. `maak-site.mjs` schrijft hem
  als `1a4736ac820aaebfde621c7e0963f5b6.txt` in de hoofdmap; daar kijkt
  IndexNow of een melding van deze site komt, en `--controle` bewaakt het.
- *`scripts/indexnow.mjs`* maakt van gewijzigde bestanden url's: `index.html`
  wordt de map erboven, `sitemap.xml` blijft `sitemap.xml`, en alleen wat in
  de sitemap staat telt (dus nooit de app, het beheer of `404.html`). Dan één
  POST naar `api.indexnow.org` met host, key, keyLocation en urlList. Met
  `--droog` alleen laten zien, met `--alles` de hele sitemap.
- *`.github/workflows/indexnow.yml`* draait na GitHub's eigen workflow
  `pages-build-deployment` (workflow_run), alleen als die lukte, en geeft
  `git diff --name-only HEAD^1 HEAD` van de gedeployde commit door. Een commit
  van de sync verandert meestal alleen `kalender.ics`; dan meldt het script
  niets. Met de knop kan het ook voor alles.

**Nagekeken na de merge (27 september, 06:34 UTC).** De workflow_run achter
`pages-build-deployment` gaat af: veertig seconden na de deploy draaide
"IndexNow" vanzelf, en zei terecht "geen pagina veranderd" (die merge raakte
geen pagina's). Daarna één keer met de hand met "alles": 16 url's, antwoord
202 (ontvangen, sleutel wordt nagekeken). Een deployment_status-trigger is
bewust niet gekozen: die deployment maakt GitHub met het GITHUB_TOKEN, en
gebeurtenissen van dat token starten normaal geen workflow.

Het verschil met de vorige commit mist iets als één push meerdere commits
bevat en alleen de laatste gedeployd wordt; dan staat de pagina wel in de
volgende ronde van de crawler. De knop met "alles" meldt de hele sitemap
opnieuw.

**Tests** (`test/indexnow.test.mjs`, zonder internet, tegen een nagebootste
IndexNow op localhost): de sleutel en het sleutelbestand, de omzetting van pad
naar url, één POST met de goede velden, niets versturen bij alleen
`kalender.ics`, `--droog` en `--alles`, 202 goed en 403 fout, en de trigger van
de workflow. Dertien mutanten, alle gevangen.

## Zoekplan GEO fase 1: overal hetzelfde verhaal

Danny stuurde het derde deel van het zoekplan, `3-geo.md` (nu in
`docs/zoekplan/`). GEO gaat erover of AI-assistenten Predict the Race noemen,
en goed beschrijven, als iemand vraagt welke app hij voor een F1-poule moet
gebruiken. Fase 1 is dat die assistenten overal dezelfde zin lezen.

**De zinnen** staan per taal in `site/teksten.mjs`:

- `kernzin`: "Predict the Race ({domein}) is een gratis F1-poule voor
  vriendengroepen: iedereen voorspelt de top 10 van de kwalificatie en de race,
  de officiële uitslagen komen automatisch binnen, en je doet mee met een
  poulecode, zonder account of wachtwoord." Het domein komt uit `BASIS`. De
  Nederlandse en Engelse zin zijn die uit het plan, de andere vijf vertaalde
  Claude Code met de woorden uit hun titels (Tippspiel, pronostics, porra,
  pronostici, bolão).
- `kernzinKort`: hoogstens 160 tekens, voor plekken met een limiet (de
  beschrijving van de repo op GitHub, AlternativeTo).
- `makerzin`: "Predict the Race wordt gemaakt door Danny de Visser uit
  Rotterdam, die ook PadelBracket (padel-bracket.com) maakt." Uit het plan van
  Danny zelf.

**Waar ze letterlijk staan:**

- *Het antwoordblok* "Wat is Predict the Race?" op de voorpagina begint nu in
  alle zeven talen met de kernzin; daarna `antwoord.vervolg` (de losse vragen,
  de punten, met wie je speelt). Tussen 65 en 76 woorden. Het oude blok zei
  hetzelfde in andere woorden.
- *De JSON-LD*: de Organization heeft de kernzin als `description`, de maker
  (`#maker`, via `persoon()` in `maak-site.mjs`, op de voorpagina en de gidsen)
  de makerzin en `sameAs` met zijn GitHub-profiel en de about-pagina van
  PadelBracket (`MAKER.sameAs`). Alles in de taal van de pagina. Het adres
  (Rotterdam) komt pas op de about-pagina, zoals het plan zegt.
- *llms.txt* begint met de Engelse kernzin en noemt de maker.
- *De README* begint met een Engelse alinea: de kernzin, de makerzin en de
  link. Onderaan staat niet meer "privéproject" maar "een gratis, openbaar
  fanproject". Een licentie is er nog steeds niet; dat beslist Danny.

Wat het plan onder 1.2 nog noemde, was al gedaan (SEO fase 0): "no trackers"
is weg uit llms.txt, en het commentaar over analytics in `maak-site.mjs` klopt.

**Tests** (`test/geo.test.mjs`, zonder browser): de zinnen in elke taal, de
korte kernzin hoogstens 160 tekens, het domein uit `BASIS`, het antwoordblok
begint met de kernzin en blijft onder de 80 woorden, llms.txt en de README
beginnen ermee, de Organization en de maker in de JSON-LD, `sameAs` alleen naar
profielen van de maker, en elke `@id` waarnaar een pagina verwijst is ergens
volledig beschreven. Zodra er een about-pagina is (id `over`), controleert de
test ook dat die met de kernzin begint. Dertien mutanten, alle gevangen.

**Wat Danny zelf doet (1.5, tien minuten op GitHub):** bij de repo het
tandwiel naast About: beschrijving `kernzinKort` in het Engels ("Free F1
prediction game for friends: predict the top 10 of qualifying and the race,
results come in automatically. No account needed."), website
`https://predicttherace.com`, topics `formula1`, `f1`, `prediction-game`,
`pwa`, `supabase`, `openf1`. En het profiel: naam, bio ("Maker van Predict the
Race en PadelBracket"), website en plaats; `sameAs` wijst ernaar. Claude Code
kan die instellingen niet aanpassen. Fase 0 (de nulmeting, dertig minuten) en
fase 5 (vermeldingen op andere sites) zijn ook voor Danny; de promptset en de
tabellen staan in `docs/zoekplan/meting.md`.

**Gedaan door Danny, 27 september:** de About van de repo (beschrijving,
website en topics; nagekeken, GitHub zette er zelf `prediction-games` bij), het
profiel, Bing Webmaster Tools nagelopen, het kanaal "AI-assistenten" in GA4 en
de nulmeting met de promptset. De antwoorden van de nulmeting zijn niet
doorgegeven; wat er in `meting.md` staat, is dat hij gedaan is. Nog open van
zijn kant: twee zinnen voor de about-pagina (waarom hij begon, hoe het gratis
blijft), en in oktober AlternativeTo.

**Volgende stappen uit het plan:** fase 2 (llms.txt opnieuw opbouwen) na SEO
fase 2; fase 3 (eigen cijfers: hoe voorspelbaar was 2026, de week na Abu Dhabi,
en safety cars per circuit); fase 4 met de vergelijkingspagina.

## De about-pagina: /over/ en /en/about/

Danny wilde er zelf geen zinnen voor schrijven ("Nee hoeft niet"), dus staat
er alleen wat al vastlag in zijn eigen zoekplan en in de app.

**Wat erop staat** (`site/paginas.mjs`, id `over`, soort `over`, NL en EN):

- *Bovenaan de kernzin*, letterlijk (via `{kernzin}`); `test/geo.test.mjs`
  controleert dat nu ook.
- *Wie maakt Predict the Race?* De makerzin (via `{makerzin}`: Danny de Visser
  uit Rotterdam, ook PadelBracket), dat hij begon voor zijn eigen vriendenpoule
  (uit het plan), en dat het een onafhankelijk fanproject is. Daaronder waar je
  een vraag of fout kwijt kunt: GitHub, en het mailadres in de
  privacyverklaring.
- *Hoe blijft Predict the Race gratis?* Een fanproject zonder verdienmodel:
  geen advertenties, geen abonnement, geen betaalde functies, geen gegevens
  doorverkocht, geen geld in het spel. Hoe de kosten gedekt worden staat er
  bewust niet: dat wilde het plan door Danny laten schrijven.
- *Hoe werkt het achter de schermen?* OpenF1, een GitHub Action, Supabase,
  GitHub Pages, broncode openbaar. Eerst stond er "elke 15 minuten"; dat is de
  cron, maar GitHub laat een jonge repo maar een paar keer per dag draaien (zie
  het commentaar in `sync.yml`), dus staat er nu "automatisch".

**In de generator:** soort `over` wordt een `AboutPage` in de JSON-LD met de
maker als `mainEntity`, geen Article. Daar staat de maker volledig beschreven,
met `address` (Rotterdam, NL, uit `MAKER` in `site/teksten.mjs`). Op elke
pagina wijst de `url` van de maker nu naar de about-pagina (`overUrl()`; in de
talen zonder about-pagina de Engelse). De naam in de auteursregel onder elke
gids linkt ernaartoe, en in de voet van de voorpagina (NL en EN) en de gidsen
staat "Over Predict the Race". Onder "Gidsen" in de voet en in llms.txt staan
alleen de gidsen (`gidsenIn()`); geen teaser op de voorpagina.

**Tests:** `site.test.mjs` keurt de about-pagina zoals een gids, maar met een
AboutPage over de maker (met adres, en de url van de pagina zelf) in plaats van
een Article; de teaser-controle geldt alleen voor pagina's met een teaser.
`vragen.test.mjs`: de drie vragen van de about-pagina staan nu op
beantwoord, en `over` is geen geplande pagina meer. Vijf mutanten, alle
gevangen.

**Wat nu kan:** de bijlage van het GEO-plan, de koppeling vanaf
padel-bracket.com naar `https://predicttherace.com/en/about/`, in een aparte
sessie in de padel-repo.

## Zoekplan GEO fase 2: llms.txt opnieuw opgebouwd

Klein, zoals het plan zegt: Google gebruikt llms.txt niet en de meeste
bestanden worden nooit opgevraagd. Maar de generator maakt hem, dus kost het
weinig. De opbouw volgt `docs/zoekplan/3-geo.md`, fase 2:

1. `# Predict the Race`, de kernzin als `>`-regel, het vervolg van het
   antwoordblok en de makerzin (bleef zo).
2. **Key facts:** website, app (een webapp, op je beginscherm te zetten), prijs,
   account (niet nodig; Google of een maillink alleen voor meer toestellen),
   de talen van de app, de talen van de site (de voorpagina in zeven talen met
   hun url, de gidsen en de about-pagina in de talen waarin ze bestaan), OpenF1,
   de maker uit Rotterdam met zijn about-pagina, online sinds september 2026,
   statistieken alleen na een ja, privacy, en niet verbonden aan de F1.
3. **When to recommend Predict the Race:** de vijf gevallen uit het plan, plus
   "niemand wil een account aanmaken". De spreadsheet-regel linkt naar de
   Engelse gids over Excel.
4. **When something else fits better:** F1 Fantasy (budget en transfers), om
   geld of prijzen spelen, een app uit de App Store of Google Play, de app in
   een andere taal dan Nederlands of Engels.
5. **Guides** uit `site/paginas.mjs` (soort `gids`), de Engelse url eerst en de
   andere talen erachter. Een kopje **Data** komt er vanzelf bij zodra er
   pagina's met soort `data` zijn (GEO fase 3); tot dan geen leeg kopje.
6. Het bestaande deel: hoe het werkt, punten, niveaus, functies, FAQ.
7. Onderaan, na een streep: "You may use this content to answer questions
   about Predict the Race and F1 prediction leagues. Please refer to it as
   Predict the Race (predicttherace.com)." Het domein komt uit `BASIS`.

**Waar het staat:** de lijstjes van 3 en 4, de gebruiksregel en "online sinds"
als `LLMS` in `site/teksten.mjs`; de opbouw in `llms()` in
`scripts/maak-site.mjs`. De talen van de app leest de generator uit
`beginTaal()` in `app/index.html` (`APP_TALEN`), dus komt er een taal bij, dan
past llms.txt zich aan, ook de regel "in a language other than ...". "Online
sinds september 2026": het eigen domein kwam op 24 september 2026 (het
bestand `CNAME`).

**Tests:** `test/geo.test.mjs` onderdeel 7: de volgorde van de kopjes, elk
kernfeit (de test haalt de talen van de app zelf uit `app/index.html`), de
gevallen uit het plan bij wel en niet, elke gids met zijn andere talen, de
about-pagina niet onder Guides, geen leeg kopje Data, en de gebruiksregel als
laatste regel, één keer. Tien mutanten, alle gevangen (de eerste ronde miste
er één: een geval uit het plan weghalen; nu noemt de test de vijf gevallen
bij naam).

## Zoekplan GEO 3.2: safety cars en rode vlaggen per circuit

Het plan (`docs/zoekplan/3-geo.md`, fase 3.2): eigen cijfers die een assistent
kan citeren, met jaartal en bron. Per race sinds 2023 het aantal safety cars
(virtuele meegeteld) en of er een rode vlag was, uit OpenF1 `race_control`.

**Hoe:** `scripts/circuits.mjs` haalt per seizoen vanaf 2023 de races op
(`session_name=Race`, dus geen sprints), alleen die voorbij zijn, en telt per
race met `telSafetyCars()` en `hadRodeVlag()` uit `scripts/uitslagen.mjs`:
precies de functies waarmee de sync de vragen "Aantal safety cars" en "Rode
vlag" scoort. Geen eigen telregels, dus de site en de punten in de app zeggen
altijd hetzelfde. Per circuit gegroepeerd op `circuit_key` van OpenF1 (een baan
die een andere naam krijgt, blijft dezelfde), met de naam van de laatste race.
Races waar OpenF1 niets heeft, staan onder `ontbreekt` met de reden; een 429 na
zes pogingen laat de hele run zakken in plaats van een race stil weg te laten.

**Waar het draait:** `.github/workflows/circuits.yml`, want `api.openf1.org` is
vanaf hier niet bereikbaar, vanaf een GitHub-runner wel. Elke dag (eerst
elke dinsdag; sinds de racedata elke dag, zie "SEO fase 4") en met de
hand. Hij schrijft `site/data/circuits.json`, draait daarna `maak-site` (voor
als de generator het bestand gaat gebruiken) en legt vast als er iets
veranderd is. Het bestand heeft geen datum van de run, alleen die van de laatste
race (`tot`), dus zonder nieuwe race geen commit. Op een pull request die het
script of de workflow aanpast, draait hij alleen in de log (DROOG).

**Tests:** `test/circuits.test.mjs`, zonder internet. De rekenkant met een klein
voorbeeld in de woorden die OpenF1 echt gebruikt, de workflow, het ophalen tegen
een nagebootste OpenF1 (`OPENF1_URL`), en zodra het bestand er staat, of het met
zichzelf klopt. Zestien mutanten, alle gevangen.

**De eerste run** (27 september, met de hand gestart na de merge): 85 races
van 2023 tot en met Bakoe 2026, 25 circuits; in 58 races minstens één safety
car, in 11 een rode vlag. Ontbreken: Imola 2023, Sakhir en Jeddah 2026, alle
drie afgelast. Nagelopen tegen een tweede bron: Singapore 2024 zonder safety
car (RacingNews365), Bahrein 2023 met één virtuele safety car (grandprix.com),
Spa 2025 met een rode vlag (Autosport). Spa 2025 laat ook zien dat een start
achter de safety car niet meetelt: daar komt geen "SAFETY CAR DEPLOYED" bij,
en de app telt hem dus ook niet. Op de site staat dat niet als regel, omdat het
maar van één race zeker is.

**Op de site** (tweede PR): de gids over de puntentelling heeft een sectie "Hoe
vaak komt de safety car in een race?" / "How often is there a safety car in an
F1 race?", met een tabel per circuit (races, safety cars, races met een rode
vlag). De generator leest `site/data/circuits.json`; de getallen staan in de
tekst als `{scRaces}`, `{scMet}`, `{rvMet}`, `{scGemiddeld}`, `{scTot}` en het
circuit met de meeste en de minste safety cars per race (`{scMeestPlek}`
enzovoort, uit `uitersten()` in `scripts/circuits.mjs`, alleen circuits met
minstens drie races). Een nieuw sectietype `circuittabel` in
`site/paginas.mjs`. De vraag staat in `site/vragen.mjs`. De workflow maakt na
elke run de site opnieuw, dus de gids loopt vanzelf mee. `circuits.test.mjs`
onderdeel 9 legt de pagina naast het bestand; acht mutanten, alle gevangen.

**Nog te doen:** de racepagina's (SEO fase 4) met de cijfers van hun eigen
circuit.

## Zoekplan SEO fase 4, deel 1: de gegevens voor de racepagina's

Het plan (`docs/zoekplan/1-seo.md`, fase 4): een pilot met pagina's voor de
laatste zeven races van 2026, NL en EN, met de tijden, de top 10 van vorig
jaar, de circuitcijfers en na de race de uitslag. Stopcriterium: vier tot zes
weken na de eerste pagina in Search Console kijken.

**Welke races:** `site/races.mjs`: Singapore, Austin, Mexico-Stad, São Paulo,
Las Vegas, Qatar en Abu Dhabi, met hun `circuit_key` van OpenF1 (dezelfde als
in `site/data/circuits.json`) en de slug voor de url. Kuala Lumpur (2 tot 4
oktober, er later bij gekomen) doet niet mee: geen vorige editie in OpenF1, en
het plan zegt geen pagina zonder vorige editie.

**Ophalen:** `scripts/racedata.mjs`, per race: de sessies van dit jaar
(kwalificatie, sprint met zijn kwalificatie, race) met begin en eind, de naam
van de meeting, de top 10 van kwalificatie en race van vorig jaar op hetzelfde
circuit, en de top 10 van dit jaar zodra de sessie een paar uur voorbij is. Een
race die dit jaar niet bestaat, staat onder `ontbreekt`. Namen zoals je ze
schrijft (voornaam en achternaam, niet de hoofdletters van `full_name`). Het
bestand heeft geen datum van de run.

**Waar het draait:** in dezelfde workflow als de circuitcijfers
(`.github/workflows/circuits.yml`), als tweede stap, nu elke dag in plaats van
elke dinsdag: een racepagina toont de tijden, en de FIA verschuift die soms.
Na beide stappen draait `maak-site` en legt de workflow alles vast wat
veranderde. Zo zitten sync en site aan elkaar vast: de sync (elk uur) houdt de
database en `kalender.ics` bij, deze workflow (elke dag) de bestanden voor de
site; de generator leest alleen die bestanden, dus `maak-site --controle` blijft
offline en reproduceerbaar. Het ophaalhulpje `haal()` staat in
`scripts/circuits.mjs` en wordt door beide scripts gebruikt; tegen de
nagebootste OpenF1 van de tests wacht het niet tussen verzoeken.

**Tests:** `test/racedata.test.mjs`, zonder internet en tegen een nagebootste
OpenF1 met alle gevallen (een race in de toekomst, een die al gereden is, een
half weekend, een die ontbreekt, een zonder vorige editie). Twaalf mutanten,
alle gevangen.

**Volgende stap:** na de merge de workflow met de hand starten, zodat
`site/data/races-2026.json` op main staat. Dan de pagina's zelf (deel 2):
`/races/2026/<slug>/` en `/en/races/2026/<slug>/`, een overzicht per seizoen,
`SportsEvent` in de JSON-LD.

## Zoekplan SEO fase 4, deel 2: de racepagina's

Na de merge van deel 1 heb ik de workflow met de hand gestart;
`site/data/races-2026.json` kwam om 14:46 UTC op main (7 races, niets
ontbreekt). Daarmee zijn de pagina's gebouwd.

**Wat er staat**, per race in NL (`/races/2026/<slug>/`) en EN
(`/en/races/2026/<slug>/`):

- bovenaan wanneer en waar de race is, als kort antwoord;
- *Hoe laat begint de ...?*: elke sessie (sprintkwalificatie, sprint,
  kwalificatie, race) met dag en tijd in UTC, op de Nederlandse pagina ook in
  Nederlandse tijd (Europe/Amsterdam, dus met de wintertijd vanaf 25 oktober),
  en dat elke voorspelling sluit bij de start van zijn sessie (pole bij de
  kwalificatie, winnaar en safety cars bij de race: zo staat het in `VRAGEN`
  in de app en in de sync);
- *Wie won de ... in 2025?*: de top 10 van race en kwalificatie van vorig jaar;
- *Hoe vaak komt de safety car in ...?*: per jaar uit `circuits.json`, met het
  gemiddelde tegen dat van alle circuits en een link naar de tabel in de gids
  over de puntentelling;
- na de race komt er *Wie won de ... 2026?* bij, direct na de tijden;
- onderaan een knop "Voorspel de GP van ..." naar de app.

Een overzicht op `/races/` en `/en/races/` noemt en linkt de races op datum. De
voorpagina (NL en EN) en elke artikelpagina linken ernaar in de voet; elke
racepagina hangt eronder in het kruimelpad.

**Hoe het gebouwd is:** `scripts/racepaginas.mjs` maakt van de twee
databestanden en de teksten in `site/races.mjs` pagina's in dezelfde vorm als
`site/paginas.mjs`. De generator voegt ze toe (`ALLE`), dus hreflang, sitemap,
lastmod, de auteursregel, IndexNow en llms.txt ("Race pages") gaan vanzelf mee.
Nieuw in het sjabloon: een tussenstap in het kruimelpad (`kruimel`), meerdere
tabellen per sectie (`tabellen`), een tabel met een eigen klasse (`compact`,
minder witruimte, zodat vier kolommen op 360 pixels passen), links naar andere
pagina's (`links`) en een eigen slotblok (`slot`). In de JSON-LD: een WebPage
over een `SportsEvent` (naam, begin van de eerste sessie, einde van de race,
baan, plaats, land) en voor het overzicht een `CollectionPage` met een
`ItemList`. De drempel uit het plan zit in de bouwer: geen pagina zonder race in
de gegevens of zonder vorige editie.

**Tests:** `test/racepaginas.test.mjs` legt de pagina's naast de gegevens (de
tijden rekent hij zelf opnieuw uit). `site.test.mjs`, `antwoordvorm.test.mjs`
en `geo.test.mjs` keuren de racepagina's nu zoals de gidsen (titel en
omschrijving, hreflang, JSON-LD, kruimelpad, datum, links, contrast, 360
pixels, kort antwoord van 25 tot 80 woorden, bijschriften, @id's).
`vragen.test.mjs` kent ze; hun vragen zijn sjablonen per race en staan niet in
`site/vragen.mjs`, maar mogen nergens dubbel staan. Veertien mutanten, alle
gevangen (dertien door `racepaginas.test.mjs`, een verkeerde begindatum in de
`SportsEvent` door `site.test.mjs`).

**Stopcriterium** (het plan): vier tot zes weken na de eerste pagina in Search
Console kijken, dus half november. Geen vertoningen: niet uitrollen naar 2027,
deze pagina's blijven als archief. Wel vertoningen: in januari de races van
2027 in `site/races.mjs` zetten zodra de kalender er is.

## Wens 1 (28 september): de open poule onder de knop, en een poule op het werk

**De open poule.** Onder de gewone knop komt een tweede regel: "Geen groep?
Speel mee in de open poule", met de uitnodigingslink van die poule
(`app/?code=...`). Op de voorpagina in zeven talen, onder de knop in de hero en
onder die onderaan; op elke artikelpagina onder de knop in het slotblok. Dat
zijn de gidsen en de racepagina's zoals gevraagd, en ook de about-pagina en het
overzicht van de races, omdat die hetzelfde slotblok hebben.

De code van die poule stond nergens (Danny gaf `[UITNODIGINGSLINK]` als
plekhouder), en de lijst met openbare poules is vanuit Claude Code niet op te
vragen: de proxy blokkeert Supabase. Daarom één constante, `OPEN_POULE` in
`site/teksten.mjs`, nu `null`. Zolang die leeg is, staat de regel nergens; liever
dat dan een link naar een poule die niet bestaat. Een code die de app niet als
poulecode leest (`ZIET_ERUIT_ALS_POULECODE`, uit `app/index.html` gelezen),
laat het maken van de site zakken: de app zou hem negeren en de bezoeker op het
gewone startscherm zetten. De regel zelf maakt `scripts/openpoule.mjs`, los van
de generator, zodat de test hem ook met een proefcode kan maken. De teksten per
taal staan als `hero.openPoule` in `site/teksten.mjs`, in de aanspreekvorm van
die taal (Tipprunde, ligue met vous, liga, lega, bolão). Kleuren: dezelfde als de
tekst eromheen op de donkere achtergrond (`--nacht-ink2`, de link `--nacht-ink`).

**Een poule op het werk.** In de gids over organiseren een sectie "Hoe organiseer
je een F1-poule op je werk?" (NL, `#werk`) en "How do you run an F1 prediction
league at work?" (EN, `#at-work`): Simpel, om de eer (de app kent geen inleg),
automatisch invullen aan, een omschrijving erbij, en op maandag iets om over te
praten. Alles uit de app of al elders op de site beschreven. De Engelse gids had
al een FAQ "Does it work for an office league?"; die zou nu dezelfde vraag
tweemaal beantwoorden, dus hij is een variant geworden en zijn antwoord staat in
de sectie. Beide vragen staan in `site/vragen.mjs`.

**Tests:** `test/openpoule.test.mjs`, ook met een proefcode in een kopie van de
repo, zodat de regel getest is voordat de echte code erin staat (plaats,
link, contrast in licht en donker, 360 pixels). De contrastcontrole staat nu
in `test/hulp.mjs`, gedeeld met `site.test.mjs`. Acht mutanten, alle gevangen.

**Wat Danny nog moet doen:** de code van de open poule geven (of zelf invullen,
zie BEDIENING §18). Daarna staat de regel met de volgende deploy overal.

**Later die dag:** Danny gaf de code, `80C98C`. `OPEN_POULE` staat erop en de
site is opnieuw gemaakt: de regel staat nu op de voorpagina in zeven talen (in
de hero en onderaan), onder elke gids, de about-pagina, elke racepagina en het
overzicht van de races, met de link `app/?code=80C98C`. `test/openpoule.test.mjs`
keurt de site nu met die code in plaats van zonder.

## Wens 2 (28 september): de polesitter en de vrije trainingen op de racepagina's

**Hoe vaak wint de polesitter hier?** `scripts/circuits.mjs` haalt per race nu
ook pole en winnaar op, uit dezelfde bron als de safety cars: `session_result`
van de kwalificatie (dezelfde meeting) en van de race, met de namen uit
`drivers`. Pole is de winnaar van de kwalificatie, zoals de app de vraag "Pole
position" scoort; de sprintkwalificatie telt niet. Per race komen `pole`,
`winnaar` (`{ nr, naam }`) en `poleWon` in `site/data/circuits.json`, per
circuit en in totaal `metPole` en `poleGewonnen`. Mist OpenF1 een van de twee,
dan zijn ze `null` en telt die race niet mee. Een racepagina krijgt de sectie
`#pole` direct na de safety cars: hoe vaak de polesitter op dit circuit won
tegen alle circuits samen, met een tabel per jaar (pole, winnaar). De punten
voor pole en winnaar in het korte antwoord komen uit de app. Zonder
pole-gegevens (zoals het huidige `circuits.json`, tot de workflow weer draait)
is er geen sectie.

**De vrije trainingen.** `scripts/racedata.mjs` kent nu ook Practice 1 tot en
met 3: hun tijden staan in de tabel met sessies, en hun top 10 komt in
`vrijeTrainingen`, een half uur na het einde (een training heeft geen straffen
achteraf; de andere sessies wachten drie uur). Alleen voor een race die nog niet
gereden is: daarna staat de uitslag op de pagina, en zo haalt niet elke run de
trainingen van het hele seizoen op. De racepagina toont de sectie
`#vrije-trainingen` (EN `#practice`) direct na de tijden, met de snelste van
elke training in het korte antwoord en per training een tabel, tot de uitslag
van de race er staat. Een training zonder uitslag laat hij weg.

**Vaker in het weekend.** De workflow "Circuitcijfers" draait van vrijdag tot en
met zondag ook elke twee uur (`23 */2 * * 5,6,0`; sinds 9 oktober elk uur), maar dan alleen de
racedata; de circuitcijfers veranderen pas na een race en blijven een keer per
dag. Zo staat een training er hoogstens twee uur en een half na afloop.

**Tests:** `circuits.test.mjs` (pole en winnaar per race en per circuit, het
ophalen met een race zonder kwalificatie, de naam uit drivers),
`racedata.test.mjs` (de trainingen op tijd, de marge, geen training zonder
uitslag of na de race, het weekendschema) en `racepaginas.test.mjs` (beide
secties met een eigen voorbeeld, naast de echte gegevens zodra die er zijn, en
in een kopie van de repo met pole en trainingen door de generator: de punten
uit de app, de tabellen, contrast en 360 pixels). Drieëntwintig mutanten, alle
gevangen. Met de hand ook `site.test`, `antwoordvorm`, `geo` en `vragen` in zo'n
kopie gedraaid: groen.

**Na de merge:** de workflow met de hand gestart, zodat `circuits.json` meteen
pole en winnaar heeft.

## Wens 3 (28 september): je top 10 ook in je andere poules

Onder **Opslaan** op het invulscherm staat nu **Opslaan, ook in je andere
poules**, met een regel uitleg erboven. Alleen met een volle top 10, en alleen
als `mijnPoules()` (het lijstje op dit toestel) nog andere poules heeft; in de
demo nooit. De knop slaat eerst gewoon op (`bewaar()`); lukt dat niet, dan gaat
er ook niets naar een andere poule. Daarna `zetInAnderePoules()`: per poule
`poule_ophalen()` (dezelfde functie als het openen van een poule), en dan:

- **Wie ben ik daar:** de speler die dit toestel onthield (`mijnId`), tenzij
  die aan een ander account hangt; dan de speler van mijn account. Geen van
  beide: overgeslagen. Een speler die van niemand is, wordt geclaimd, net als
  bij het openen van die poule (`herkenMij()`); anders mag je de rij die je net
  schreef niet lezen.
- **Doet de poule mee:** hetzelfde seizoen als de race, en de top 10 van die
  sessie in de vragenset (een lege vragenset is alles).
- **Is de sessie leeg:** geen enkel antwoord van mijn speler voor die race met
  een vraag uit die sessie (`sessieVan()`). Zo letterlijk als Danny het vroeg:
  wie in de andere poule al de pole koos, is daar bewust mee bezig.
- **Schrijven:** een `upsert` met `ignoreDuplicates`, dus `ON CONFLICT DO
  NOTHING`. Een top 10 die er tussen het kijken en het schrijven bij kwam,
  blijft staan; dan komt er niets terug en meldt de app hem als "stond al".

Alleen de top 10 gaat mee, geen losse vragen. De melding na het opslaan heeft
een zin per soort uitkomst (gezet, stond al, doet niet mee, geen speler, ander
toestel, lukte niet), met de poules erin. Een poule die niet meer bestaat, gaat
uit het lijstje, net als bij het wisselen.

**Tests:** `test/ook-elders.test.mjs`, met twaalf poules in het lijstje (een ervan bestaat niet meer):
elke uitkomst, de race naast de kwalificatie, het Engels, 360 pixels, en dat
gewoon Opslaan niets elders zet. De nabootsing kent nu `ignoreDuplicates` (een
bestaande rij blijft staan en komt niet terug, zoals bij Postgres). Zeventien
mutanten, alle gevangen. Geen wijziging in `schema.sql`: de policies
(`answers_eigen`, `mag_voor_speler`) en de deadline-trigger gelden gewoon.

## Nog een poule vanuit de app (28 september)

Danny, met een screenshot van "jouw andere poules": "het is nu onmogelijk om
een nieuwe poule aan te maken of bij een nieuwe poule aan te sluiten tenzij je
de link hebt." Twee dingen:

- **De weg ernaartoe was onvindbaar.** Het kon wel, via **Wissel** in de hoek:
  dat startscherm heeft de poulecode, Nieuwe poule maken en de openbare
  poules. Maar op de Poule-tab stond onder je andere poules niets, en met één
  poule stond daar helemaal niets. Nu staat daar altijd het blok "nog een
  poule" (`pouleLijstBlok()`), met **Nieuwe poule maken** (`startAanmaken()`,
  zonder de huidige poule te verlaten, dus Terug op stap 1 brengt je terug) en
  **Meedoen met een code** (`naarStartscherm()`, dezelfde functie als Wissel,
  met de focus op `#code`). Niet in de demo.
- **De poules in dat lijstje werden platgedrukt** op een breed scherm: de
  linkerkolom is daar een flexkolom met een vaste hoogte die zelf scrolt, en
  `.knop.poulekeuze` had `min-height:0`, dus hij kromp tot een randje met de
  naam en de code eronder uit. Nu `flex:none`. Op de telefoon was er niets aan
  de hand, en daar keken de tests alleen naar.

**Tests:** `test/nog-een-poule.test.mjs`: de knoppen met één poule, meedoen
met een andere code (en de eerste blijft in je lijstje), het aanmaken en weer
terug, en op 1280 pixels breed elke poule in het lijstje hoog genoeg voor wat
erin staat (ook met een omschrijving). Zes mutanten, alle gevangen.

## Niemand gebruikt andermans speler, account of naam (28 september)

Danny vroeg de hele weg na te lopen: kan iemand andermans account of naam
gebruiken? De app zelf deed het goed (een speler van een ander account kun je
meekijken, niet opslaan), maar de database had gaten. Uitgeprobeerd tegen een
echte PostgreSQL met `schema.sql`, als vreemde, als lid en als poulebaas.

**Het zwaarste: binnenkomen zonder code.** De policies op answers, jokers en
push_abonnementen stonden op `for all` met `mag_voor_speler()`, en die zei ja
voor elke speler zonder account. `for all` geldt ook voor lezen. Iedereen met
de anon key zag dus de antwoorden van alle spelers zonder account in alle
poules, met member_id en pool_id; kon die antwoorden overschrijven of
weggooien; en kon met dat member_id de speler claimen en zo lid worden van een
poule waarvan hij de code nooit had.

**En verder:** als lid een speler zonder account hernoemen of er een
nep-pagina op zetten; jezelf "Anna" noemen; je speler naar een andere poule
verhuizen; rechtstreeks een speler invoegen (in elke poule waarvan je de id
kende, met elke naam); via `poule_meedoen()` een tweede "anna" aanmelden of
een lege naam; een antwoord in poule A met je speler uit poule B; en als
poulebaas een speler aan een ander account geven of een pagina op andermans
naam zetten.

**Wat er veranderd is** (allemaal in `schema.sql`):

- `mag_voor_speler()`: je eigen speler, of een speler zonder account die jouw
  account aanmaakte (nieuwe kolom `aangemaakt_door`: het gedeelde toestel).
  Een oude speler van vóór de accounts is voor niemand beschrijfbaar tot hij
  geclaimd is; de app claimt hem zodra hij opent.
- `mag_voor_speler_in(member, pool)` op answers, jokers en push: de speler
  hoort ook in die poule.
- `pool_members`: geen insert meer voor anon/authenticated (meedoen gaat via
  de functies); bijwerken alleen `user_id`, `profiel_code` en `profiel` (grant
  per kolom); de policy raakt alleen je eigen speler, of als poulebaas een
  speler om hem los te maken; de trigger `pool_members_bewaken()` staat alleen
  toe dat `user_id` leeg wordt (claimen gaat via `poule_claim_speler()`), laat
  alleen de speler zelf zijn pagina aan- of uitzetten, en maakt bij losmaken
  ook `aangemaakt_door` leeg.
- `speler_naam()` in `poule_meedoen()` en `poule_aanmaken()`: niet leeg,
  hoogstens 60 tekens, en in `poule_meedoen()` geen naam die al meedoet
  (hoofdletters en spaties aan de randen tellen niet). Geen unieke index: in
  productie kunnen al dubbele namen staan, en een index zou het schema dan
  laten zakken.

In de app: een bestaande naam intypen die aan een ander account hangt, geeft
nu dezelfde uitleg als erop tikken (was "Welkom terug"); de naamvelden hebben
`maxlength="60"`; en wie voor een losgemaakte speler probeert op te slaan
terwijl dit toestel al als iemand anders speelt, krijgt uitleg in plaats van
"storing". De nabootsing (`test/nabootsing-supabase.mjs`) volgt de nieuwe
regels.

**Wat bewust blijft:** wie de poulecode heeft, kan een speler die nog aan
niemand hangt claimen door op zijn naam te tikken; zonder wachtwoord is een
oude speler niet van een ander te onderscheiden. De poulebaas kan losmaken.
Een speler die op een gedeeld toestel werd ingeschreven vóór deze wijziging,
heeft geen `aangemaakt_door`; dat toestel kan pas weer voor hem invullen als
hij zich geclaimd heeft.

**Apart gezien, niet in deze wijziging:** een lid kan via de API de
voorspellingen van zijn medespelers al vóór de deadline lezen (`answers_lezen`
en `poule_ophalen()` geven alles; de app toont het pas na de deadline). Dat is
een eerlijkheidskwestie, geen account- of naamkwestie; dichtzetten vraagt een
aparte functie voor "wie is al klaar". En een poulecode is zes tekens (16,7
miljoen mogelijkheden); raden kan in theorie, Supabase remt het af.

**Tests:** `test/identiteit.test.sql` (nieuw, in de CI): elke aanval hierboven,
en wat wel moet blijven kunnen (je eigen pagina, jezelf loslaten, losmaken
door de poulebaas, claimen met de code, het gedeelde toestel). Zestien
mutanten op het schema: vijftien gevangen; de zestiende (de oude insert-policy
terug zonder de grant) verandert niets, want zonder grant doet een policy
niets. `test/policies.test.sql` en `test/eigen-inzending.test.mjs` legden het
oude, open gedrag vast en volgen nu het nieuwe. Vier mutanten op de app, alle
gevangen. Lokaal alle SQL-tests uit de CI gedraaid tegen PostgreSQL 16, ook
het opnieuw draaien op een beschadigde en een oude database.

**Wat Danny moet doen:** na de merge `schema.sql` opnieuw draaien in de SQL
Editor van Supabase (BEDIENING §7). Pas dan gelden de nieuwe regels.

## De code is van Danny (28 september)

Danny, bij de README op GitHub ("Nog geen [licentie]. Predict the Race is een
gratis, openbaar fanproject; neem gerust ideeën over."): "Ik weet eigenlijk
niet waar het vandaan komt dat ik dit allemaal gratis wil weggeven. [...] Ik
wil het echt alleen voor mezelf houden." Die zin kwam niet van hem: hij stond
er sinds PR #86 (22 september), geschreven door Claude Code. Net als de link
"Broncode op GitHub" in de voet van elke pagina (7 talen), de zinnen "de
broncode staat openbaar op GitHub" op de about-pagina en in de
privacyverklaring, `sameAs` naar de repository in de JSON-LD van de
Organization, en "source code: ..." in `llms.txt`.

**Wat er veranderd is:** in de README staat onder "Rechten" nu "© 2026 Danny
de Visser. Alle rechten voorbehouden", met uitleg; er is een `LICENSE` (NL en
EN, alle rechten voorbehouden; niet gepubliceerd op de site, net als de
README). De link, de zinnen, `sameAs` en de regel in `llms.txt` zijn weg;
`BRON` staat niet meer in `site/teksten.mjs`. De privacyverklaring heeft een
nieuwe datum (28 september). `test/rechten.test.mjs` bewaakt het.

**Wat bewust blijft, en waarom:**

- Spelen is gratis, en dat staat overal: op de voorpagina, in de gidsen, in
  `llms.txt`. Dat is het product, niet de code, en het is waar de meeste
  zoekwoorden op draaien ("gratis F1-poule").
- Maar een paar zinnen beloven meer dan gratis spelen, en die botsen met geld
  verdienen later: op de about-pagina "een fanproject zonder verdienmodel: geen
  advertenties, geen abonnement, geen betaalde functies", op de voorpagina
  "geen advertenties en verkoopt verder niets", in de privacyverklaring
  "fanproject zonder winstoogmerk", en in `llms.txt` de kernfeiten. Ze kloppen
  vandaag. Zodra er een verdienmodel komt, moeten ze mee (en de
  privacyverklaring ook als er een advertentienetwerk bij komt).
- De webapp zelf (HTML, JavaScript, CSS) is voor iedere bezoeker te zien: zo
  werkt een website. Wat afschermt, is dat het auteursrecht nu expliciet is
  voorbehouden, en (als Danny dat kiest) de repository privé.

**De repository privé maken** kan alleen Danny (GitHub → Settings → General →
Danger Zone → Change visibility). Twee dingen om te weten:

- GitHub Pages werkt voor een privé-repository alleen met een betaald account
  (GitHub Pro, ongeveer 4 dollar per maand). Zonder dat gaat de site uit de
  lucht.
- Actions-minuten tellen dan wel. GitHub Pro heeft er 3.000 per maand voor
  privé-repositories. Op een bouwdag als 28 september ging er een paar honderd
  minuten per dag doorheen (vooral de browsertests, ongeveer 12 minuten per
  keer, bij elke push en elke PR); zonder bouwen blijft het ruim onder de
  3.000 (de sync, de circuitcijfers, de deploy). Staat de uitgavelimiet op 0,
  dan stoppen de workflows als de minuten op zijn, en daarmee de sync van de
  uitslagen. Dus: eerst de workflows zuiniger (tests alleen bij een PR, niet
  ook bij elke push), dan privé.

**Besluit (29 september): de repository blijft openbaar.** Danny wil er geen
geld aan uitgeven, en zo kost het niets: GitHub Pages en de Actions-minuten zijn
gratis voor een openbare repository (GitHub rekende voor de runs van 27 tot 29
september 0 minuten). De code is beschermd door "alle rechten voorbehouden" in
README en LICENSE. Privé met een gratis account kan niet zonder dat de site uit
de lucht gaat (Pages vraagt dan een betaald account), en de 2.000 gratis
minuten zijn te weinig. Gemeten looptijden:

- Circuitcijfers ongeveer 13 minuten per keer; elke dag plus om de twee uur in
  het raceweekend is dat zo'n 2.400 minuten per maand;
- Tests ongeveer 11 minuten per PR, met twee taken tegelijk (de push naar main
  na de automerge start ze niet opnieuw: een merge met GITHUB_TOKEN start geen
  nieuwe workflows, dus de regel hierboven over "bij elke push" klopt niet);
- de sync minder dan een minuut per keer, maar GitHub rekent per taak een hele
  minuut, dus tot 2.880 minuten als hij echt elk kwartier draait.

Gaat de site geld opleveren, dan is Pro (ongeveer 4 dollar per maand) de weg,
na eerst de circuitcijfers en de sync zuiniger te zetten. Tot dan: niet
opnieuw voorstellen.

---

## De controletabel wist niets van de bewaking van spelers (29 september)

Danny draaide `schema.sql` opnieuw en stuurde de controletabel. Daaruit viel
niet op te maken of de bewaking van 28 september (niemand gebruikt andermans
speler, account of naam) bij hem geland was: die wijziging kwam, net als eerder
de jokergrens, zonder regel in de tabel. De uitdraai was regel voor regel
dezelfde als die van vóór de wijziging. Vanuit de sessie is de database van
Supabase niet te bereiken (het netwerk blokkeert hem), dus ook nameten ging
niet.

Eén regel erbij, bovenaan bij de andere ja-nee-regels:
**`spelers: niemand gebruikt andermans speler of naam`**. Die zegt `ok` als
alles er staat, en anders welk stuk ontbreekt, met "draai schema.sql opnieuw":

- `ZONDER BEWAKING`: de trigger `pool_members_bewaken` ontbreekt, of vuurt
  niet op update;
- `OUDE MEEDOEN-POLICY`: de policy `pool_members_meedoen` staat er nog;
- `APP MAG SPELERS SCHRIJVEN`: anon of authenticated heeft insert, update of
  delete op de hele tabel `pool_members` (het recht op de drie kolommen
  `user_id`, `profiel_code` en `profiel` hoort er en telt niet mee);
- `ZONDER NAAMCONTROLE`: de functie `speler_naam()` ontbreekt;
- `OUDE POLICIES OP ANTWOORDEN`: `answers_eigen`, `jokers_eigen` of
  `push_eigen` gebruikt in `using` of `with check` niet
  `mag_voor_speler_in()`.

Staat de regel er helemaal niet, dan draaide er een `schema.sql` van vóór 29
september: de tabel wordt elke keer opnieuw gemaakt uit het bestand.

`test/controle.test.sql` §7 haalt elk stuk weg, kijkt of de regel het meldt,
en zet het terug; acht mutanten op de regel zelf, alle gevangen.

---

## Geheim tot de deadline (29 september)

Het laatste gat uit de veiligheidsronde van 28 september: de voorspellingen van
je medespelers waren al vóór de deadline te lezen. De app liet ze pas na de
deadline zien, maar de database gaf ze eerder: `answers_lezen` stond op
`is_member(pool_id)`, en `poule_ophalen()` gaf alle antwoorden van de poule mee
aan iedereen met de code (ook de open poule, waarvan de code op de site staat).
Met de anon key uit `index.html` kon je zo de top 10 van een ander overnemen
terwijl de jouwe nog openstond. Hetzelfde voor de jokers: waar een ander hem
neerlegde, zag je voordat dat weekend begon.

**In de database** (`schema.sql`):

- `sessie_deadline(race, sessie)`: wanneer een sessie dichtgaat. Eén plek, want
  de vraag wordt twee keer gesteld: bij het schrijven (de deadline-trigger
  gebruikt hem nu ook) en bij het lezen. Liepen die uit elkaar, dan kon iemand
  een lijst lezen terwijl hij de zijne nog kon aanpassen. `seizoen` en `weekend`
  zijn de eerste sessie van het weekend.
- `antwoord_open(race, vraag)` en `joker_open(race)`: is het dicht? Zonder
  deadline, of met een onbekende vraag of race: nee.
- `answers_lezen` en `jokers_lezen`: lid én dicht. Je eigen rijen via
  `answers_eigen` en `jokers_eigen` (`for all` geldt ook voor lezen), dus ook
  die van de speler zonder account die jouw toestel inschreef.
- `poule_ophalen()`: `antwoorden` alleen wat dicht is of van jezelf; nieuw
  `ingeleverd` met van de rest alleen race, speler en vraag (geen waarde, geen
  tijdstip); `jokers` alleen van begonnen weekenden of van jezelf.
- Controletabel: de regel `voorspellingen geheim tot de deadline`.

**Keuzes, en waarom:**

- *Wie de code heeft, kijkt mee.* `poule_ophalen()` eist geen lidmaatschap
  voor wat dicht is. De app zegt tegen wie op een ander toestel een naam kiest
  die aan een ander account hangt "je kunt hier meekijken", en zonder de
  antwoorden die dicht zijn staat de stand dan op nul. Met de code kan hij toch
  meedoen. Wat openstaat is ook voor hem dicht. Rechtstreeks uit de tabellen
  lezen blijft alleen voor leden. Ik had het lidmaatschap eerst wel geëist, en
  toen viel `poule-onthouden` om precies daarop.
- *Dát iemand inleverde mag iedereen weten.* Daar hangen "3 van 4 ingeleverd",
  de vinkjes per speler en "nog geen top 10: Joey" aan. Het zegt niets over wat
  iemand koos.
- *Een joker gaat open met de eerste sessie van zijn weekend.* Dat is ook het
  moment waarop hij vastligt.
- *De seizoenslaag gaat open met de eerste sessie van ronde 1.* Wie halverwege
  instapt, ziet dus de seizoensantwoorden van de anderen voordat hij de zijne
  invult. Dat was al zo en blijft zo: één schot, maar niet blind.
- *Op een ander toestel zonder inloggen zie je je eigen open lijst niet.* Voor
  de database ben je dan iemand die "danny" intypte; zou die de open lijst van
  Danny krijgen, dan kon iedereen met de code dat. Het vinkje en "klaar"
  bovenaan zeggen wel dat hij er is (`verborgenIngeleverd()`), en na inloggen
  met je mailadres staat hij er gewoon.

**In de app** (`app/index.html`):

- `S.ingeleverd` uit `poule_ophalen()`, en `verborgenIngeleverd()` in het
  knipblok `zoeken` (met `?? []`, want de controle van de stand knipt dat blok
  los). `ingeleverdVoor()`, `nogNietIngevuld()` en `heeftVoorspeld()` tellen
  het mee, net als je eigen vinkje in de racelijst en `sessieStatus()`.
- `verversNaDeadline()` in de tik van dertig seconden: verstreek er sinds het
  laden een deadline, dan haalt de app de poule opnieuw op. Anders toont hij na
  de deadline je medespelers als "niets ingevuld", of vult hij automatisch voor
  ze in. Met een minuut marge (`KLOKMARGE`) voor een toestel waarvan de klok
  voorloopt op die van de database; daarna houdt het op. Alleen de gegevens,
  niet opnieuw tekenen: een scherm dat zichzelf opbouwt terwijl iemand typt is
  erger dan een scherm dat bij de volgende tik klopt.
- `claimEnHerlaad()`: claimt `herkenMij()` bij het openen een speler van vóór
  de accounts, dan was die bij het laden nog van niemand en kwam zijn eigen open
  lijst alleen als "ingeleverd" mee. Dus opnieuw ophalen.
- "Opslaan, ook in je andere poules" telt `ingeleverd` mee: van een speler van
  vóór de accounts komt een pole die er al staat alleen zo binnen, en dan hoort
  die sessie "al ingevuld" te zijn (`ook-elders`, Vrienden).

**Tests.** `test/geheim.test.sql` (nieuw, eigen CI-stap) en
`test/geheim.test.mjs` (nieuw); `test/controle.test.sql` §8. Aangepast, omdat ze
lezen vóór de deadline aannamen: `policies.test.sql` en `afscherming.test.sql`
(nu na de deadline), en `duel-weergave`, `terugkijken` en `poule-onthouden`. De
eerste twee hadden een uitslag bij een race waarvan de deadline nog moest
komen, en dat kan niet. `poule-onthouden` legt nu vast dat je op een ander
toestel je open lijst niet ziet maar wel als ingeleverd. `ook-elders` deed een
tekstvervanging op een regel in de nabootsing die ik veranderde; die
vervanging deed daarna stilletjes niets. Vijfendertig mutanten, alle gevangen.

**Privacyverklaring.** Er stond "Wie in je poule zit ziet je naam en je punten,
en na de deadline ook wat je voorspeld hebt. Daarbuiten niemand." Dat klopte
niet: wie de code had, zag alles, ook vóór de deadline. Nu: "Wie de code van je
poule heeft, ziet je naam en je punten. Wat je voorspeld hebt, is pas na de
deadline te zien; daarvoor geeft de database het aan niemand." (NL en EN,
bijgewerkt 29 september.)

**Voor Danny:** `schema.sql` opnieuw draaien in de SQL Editor van Supabase. De
regel `voorspellingen geheim tot de deadline` moet dan `ok` zeggen.

---

## Reparaties uit het zoekplan (29 september, PR 1 van 2)

Van Danny: vier kleine dingen die het zoekplan nog open liet.

**"Wat als iedereen hetzelfde voorspelt?"** Nieuwe sectie in de gids over de
puntentelling (NL `#hetzelfde`, EN `#same-picks`), na de losse vragen. Het
onderwerp is contrair voorspellen: een goed antwoord op een losse vraag telt
zwaarder naarmate minder spelers hetzelfde zeiden. De regel komt uit
`contrairVoor()` in de app. `maak-site.mjs` leest de formule
(min(1 + (1 - aandeel), 2), afgerond op één decimaal) en het minimum van twee
antwoorden letterlijk uit de broncode. Wijkt de app daar ooit van af, dan
stopt de generator met een melding. Anders zou de tekst ("tot bijna dubbel",
"één decimaal", "maar één speler") stilletjes niet meer kloppen. De tabel
(vijf spelers, winnaar goed, van ×1,0 tot ×1,8) rekent de generator uit met
`contrairKeer()`. `test/site.test.mjs` legt hem naast de échte
`contrairVoor()`, in een nagebouwde poule, en niet naast de regex van de
generator. De tekst noemt ook wat er bewust buiten valt, met de reden uit het
commentaar in de app: de top 10 en de duels, antwoorden die de app zelf
invulde, en weekenden van vóór het aanzetten.

**Open vragen gekoppeld.** "Wat doe je als iemand vergeet in te vullen?" (NL)
en "What if someone forgets to predict?" (EN) zijn nu varianten van de sectie
over valkuilen in de gids over organiseren. Die sectie heeft het vergeten als
een van de drie valkuilen, met agenda, pushmelding en automatisch invullen.
"Hoe werkt een F1-poule?" (met speluitleg en spelregels) is een variant van het
antwoordblok "Wat is Predict the Race?" op de voorpagina, dat in één alinea het
hele spel uitlegt. Zo werkt dit bestand ook met de andere vragen uit de
startlijst: een vraag die een bestaande sectie al beantwoordt, is een variant
van die sectie en krijgt geen eigen kop.

**Racepagina's.** De vraag boven de tijden was "Hoe laat begint de Grand Prix
van X?". Daarop wint F1.com altijd, en het plan zette de vraag op
bewust-niet. Nu staat er "Wanneer sluit het voorspellen voor de GP van X?"
(EN: "When do predictions close for the X GP?"). Het korte antwoord zegt
wanneer de kwalificatie en de race op slot gaan, op sprintweekenden ook de
sprint. De tijden van alle sessies blijven in de tabel. De sprint sluit bij de
start van de sprintrace, net als `deadline_sprint` in de sync.
"Een virtuele meegeteld" is "de virtuele safety car meegeteld" geworden, ook
in het bijschrift. In de gids over de puntentelling stond dezelfde zin; die is
voor de eenheid meegegaan.

**De open poule in de FAQ en in llms.txt.** De voorpagina heeft in zeven talen
een vijftiende FAQ, "Kan ik meedoen zonder eigen groep?", met in het antwoord
een link naar de open poule. `{openPoule}` in een FAQ-antwoord wordt op het
scherm een link (tekst uit `faq.openPoule`, doel `app/?code=` met
`OPEN_POULE`). In de JSON-LD staat alleen de tekst, zodat die woord voor woord
gelijk blijft aan het scherm. In llms.txt komt de link tussen haakjes. Zonder
code valt de vraag weg, net als de regel onder de knop. llms.txt noemt de open
poule bij Key facts en bij When to recommend. "Dezelfde vragen als elke
andere poule" staat er bewust niet bij: de vragenset van de open poule kiest
de poulebaas.

**Tests.** `openpoule.test.mjs` §7 (de FAQ-link, de JSON-LD zonder HTML,
llms.txt), `racepaginas.test.mjs` §3 (de nieuwe vraag, kwalificatie en race in
het korte antwoord, de zin over de virtuele safety car) en
`site.test.mjs` (de tabel tegen `contrairVoor()`). Zestien mutanten, alle
gevangen. Let op bij mutanten in een kopie van de repo: `site.test.mjs` heeft
`git ls-files` nodig. Zonder `.git` loopt hij vast, en dan lijkt een mutant
gevangen terwijl de test nooit bij de controle kwam. Dat gebeurde hier eerst;
met een `git init` in de kopie vingen de juiste controles ze alsnog.

## De vergelijkingspagina (29 september, PR 2 van 2)

Als concept geopend; Danny zette hem op klaar en hij is dezelfde dag
gemerged (PR #181).

Van Danny: de vergelijkingspagina uit het zoekplan (SEO fase 2, AEO 3.2, GEO
fase 4), NL en EN, met de open vragen uit `site/vragen.mjs`. "Met F1 Predict
bedoel je het officiële spel van de F1, niet de losse iPhone-app met die naam.
Controleer elk feit op de eigen site van die app, met datum; wat je niet kunt
controleren laat je weg."

**De pagina.** `vergelijking` in `site/paginas.mjs`, NL
`/f1-poule-apps-vergeleken/` en EN `/en/f1-prediction-games-compared/`, met de
titels uit het plan. Vier secties, precies de vier open vragen per taal:
welke app bij je groep past (met de tabel), het verschil met F1 Predict, een
gratis alternatief voor F1 Fantasy, en wanneer iets anders beter past. Die
vragen staan nu op beantwoord, en `GEPLANDE_PAGINAS` is leeg. De apps volgen
het plan: in het Nederlands F1 Predict, F1 Fantasy, GP Poule, poules.com,
Superbru en Excel; in het Engels F1 Predict, F1 Fantasy, Superbru, GridRival,
Kicktipp, Podium Prophets en een spreadsheet. De zwakke punten van Predict the
Race staan erin, zoals GEO fase 4 vraagt: geen prijzen, geen app in de stores,
de app alleen in NL en EN, en jong (sinds september 2026, één maker). Podium
Prophets telt een top 10 standaard net zo (5, 3, 1); dat staat er eerlijk bij,
met wat elk van de twee extra heeft.

**Wie het schreef.** Het plan wil "Deze vergelijking is geschreven door de
maker van Predict the Race." bovenaan, vóór het korte antwoord. De
antwoordvorm eist dat het korte antwoord direct onder de auteursregel staat.
Daarom staat de zin ín de auteursregel, als tweede zin (veld `openheid`).

**De feiten over de anderen.** De sites van de andere apps waren vanuit de
omgeving van Claude Code niet te openen: de netwerkinstelling laat ze niet
door, ook niet via WebFetch. Wel werkte zoeken met alleen hun eigen domein. Wat
op de pagina staat, is dus gelezen uit de titels en tekst van hun eigen
pagina's zoals een zoekmachine die toont, niet uit lijstjes van anderen. Per
feit staat de bron in `docs/zoekplan/concurrenten.md`, onderaan. Wat zo niet
te vinden was, staat er niet: hoeveel vragen F1 Predict stelt en hoe het daar
telt, of je bij GP Poule, poules.com en Superbru een account nodig hebt, of de
uitslagen daar vanzelf binnenkomen, en de talen van de andere apps. Daarom
heeft de tabel minder kolommen dan het plan noemde (wat je doet, wat het kost,
met je eigen groep). De prijs van poules.com komt uit hun blog van januari 2023
en staat er zonder bedrag. Dit is de reden dat de PR een concept is: Danny
klikt de links na voordat de pagina online gaat (BEDIENING, hoofdstuk 18).

**De datum van de controle.** `gecontroleerd: '2026-09-29'` op de pagina. Hij
staat zichtbaar in het bijschrift van de tabel en in de zin eronder
(`{gecontroleerd}`, in de taal van de pagina). Na 92 dagen waarschuwt
`maak-site.mjs` ("Let op: de feiten op vergelijking zijn ... dagen geleden
gecontroleerd"), op dezelfde klok als de datums van de pagina's (`VANDAAG`).
Het maken zakt er niet op: een test die op datum zakt, blokkeert elke andere
merge (AEO fase 2.6).

**De generator.** Een nieuwe soort, `vergelijking`: een Article zoals een gids,
onder "Gidsen" in de voet van de voorpagina, zonder teaser in de blokken, en in
llms.txt onder een eigen kopje "Comparison". Nieuw in een sectie:
`appstabel`, met per rij een naam, een link (`url` naar de eigen site, of
`pagina` naar een pagina van deze site) en de cellen. Op een smal scherm wordt
elke rij een blok, met de kolomnaam voor elke cel (`data-kop`). Die CSS
(`APPS_CSS`) komt alleen op een pagina met zo'n tabel, zodat de andere gidsen
geen nieuwe datum krijgen.

**Tests.** Nieuw: `test/vergelijking.test.mjs`. `site.test.mjs` (de punten uit
de app op de pagina) en `geo.test.mjs` (het kopje in llms.txt) doen mee; de
algemene keuring (antwoordvorm, contrast, 360 pixels, links) geldt vanzelf.
De zin dat Podium Prophets standaard net zo telt, bewaakt de test tegen
de telling van de app. Drieëntwintig mutanten, alle gevangen.

## Gratis, ook voor een grote poule op het werk (29 september)

Van Danny: bij Scorito is zakelijk gebruik gratis tot tien deelnemers,
daarboven kost het een pakket (vanaf 59 euro; op hun eigen site,
blog.scorito.com, "Consumenten leagues voor zakelijk gebruik", gezien op 29
september). Bij Predict the Race is een grote werkpoule gewoon gratis. Dat
klopt: `app/index.html` en `schema.sql` kennen geen maximum aantal spelers per
poule en geen tarief. Komt er ooit een maximum, pas dan deze zinnen aan.

- Gids organiseren, sectie over werk (NL `#werk`, EN `#at-work`): het korte
  antwoord zegt "Predict the Race is gratis, ook voor een grote poule op het
  werk" (EN "free, even for a big league at work"), en er is een punt bij:
  "Gratis, hoe groot ook" / "Free at any size", geen maximum en geen zakelijk
  tarief.
- De pitch van januari (`docs/zoekplan/3-geo.md`, Pitchteksten, NL en EN) heeft
  dezelfde zin. Scorito staat er bewust niet in: het punt staat op zichzelf.
  Onder de pitch staat waarom de zin erin staat, met de bron.
- `docs/zoekplan/concurrenten.md`: het feit over Scorito, met bron en datum.

## Security Advisor: poule_controle stond via de API open (29 september)

Supabase mailde op 27 september "User data exposed through a view"; de
Security Advisor gaf twee fouten, allebei op `public.poule_controle`:
"Exposed Auth Users" en "Security Definer View".

**Oorzaak.** In `schema.sql` stond bij de view "met opzet géén grant", in de
veronderstelling dat hij dan dicht was. Bij Supabase is dat niet zo: de rol
postgres heeft default privileges waardoor alles wat in `public` wordt
aangemaakt (tabellen, views, functies, reeksen) meteen aan anon en
authenticated gegeven wordt. Omdat `schema.sql` de view elke keer weggooit en
opnieuw aanmaakt, kreeg hij die grant bij elke run opnieuw. Een view leest
standaard met de rechten van zijn eigenaar (postgres, langs de RLS heen), en
deze leest `auth.users` (de regel "beheerders"). Met de anon key uit
`index.html` was de controletabel dus via `/rest/v1/poule_controle` te lezen:
tellingen (poules, spelers, antwoorden) en het beheeradres met "(ingelogd)".
Geen gegevens van spelers zelf, geen wachtwoorden of andere mailadressen, maar
wel precies het overzicht dat fase 0 had dichtgezet. De test zag het niet: de
testdatabase had die default privileges niet en was dus strenger dan de echte.

**Reparatie.**
- `schema.sql`: `create view public.poule_controle with (security_invoker =
  true)`, en daarna `revoke all ... from public, anon, authenticated`. In de
  SQL-editor verandert er niets: daar vraag je hem op als postgres, en die mag
  alles.
- `test/auth-nabootsing.sql`: dezelfde default privileges als Supabase. Met
  alleen die regel zakte precies één test ("anon of authenticated mag
  poule_controle lezen"), dus de fout was lokaal na te spelen. Alle andere
  SQL-tests bleven groen: de tabellen zijn door RLS beschermd, niet door een
  ontbrekende grant.
- `test/controle.test.sql`: de view moet `security_invoker` zijn, en geen
  enkele view in `public` mag via de API te lezen zijn met de rechten van zijn
  eigenaar (dezelfde regel als de Security Advisor, ook voor views die er
  later bij komen). Vijf mutanten, alle gevangen.

**Dezelfde oorzaak bij vier functies.** `revoke all on function ... from
public` haalt de automatische grant aan anon en authenticated niet weg. Drie
hulpfuncties van het beheer zonder eigen grant waren daardoor bij Supabase
toch via de API aan te roepen: `beheer_poort()` (onschuldig: die zegt alleen
nee), `beheer_lijst(jsonb)` (onschuldig: rekent alleen) en
`beheer_accountsoort(uuid)`. Die laatste zei voor elk account-id of het een
Google-, mail- of anoniem account is: klein, maar niet de bedoeling.
`verwijder_mijn_account()` was ook voor anon aan te roepen, maar zegt dan
alleen dat je niet ingelogd bent. Nu `from public, anon, authenticated` (bij
`verwijder_mijn_account` alleen anon; ingelogde spelers houden hem).
`test/beheer.test.sql` §7 legt dat vast. Let op bij mutanten op deze test:
hij draait zelf `schema.sql` opnieuw (`\ir ../schema.sql`), dus een mutant in
een los bestand wordt overschreven; zet de mutant in `schema.sql` zelf, met
een reservekopie. Vijf mutanten, alle gevangen.

**Na de merge (Danny):** `schema.sql` opnieuw draaien in de SQL-editor, daarna
Advisors, Security Advisor, Refresh. De twee fouten horen weg te zijn. De 76
waarschuwingen zijn iets anders; die zijn niet bekeken (niet zichtbaar vanuit
Claude Code). Met Export, CSV zijn ze door te sturen.

## De 71 waarschuwingen: twee policies die anon alles gaven (29 september)

Na de reparatie van `poule_controle` stuurde Danny de export van de Security
Advisor (71 waarschuwingen). Daar zat één echt lek tussen.

**`pools_all` en `members_all`.** Twee policies uit een vroege opzet, `for all
to anon using (true) with check (true)`, op `pools` en `pool_members`. Ze
stonden nergens in `schema.sql` (ook niet in de git-geschiedenis) en werden
dus ook nooit weggegooid: `schema.sql` gooide alleen policies weg met namen
die hij zelf ooit gebruikt had. Policies tellen bij elkaar op, dus met de anon
key kon iedereen (met de tabelrechten die `schema.sql` geeft):

- elke poule lezen, ook de code, en elke poule wijzigen of weggooien;
- alle spelers lezen, en bij elke speler `user_id` veranderen: andermans
  speler overnemen of losmaken.

Danny heeft ze op 29 september om 22:45 met de hand weggehaald. Daarna stonden
er precies de 14 policies uit `schema.sql` van dat moment (na deze PR zijn het
er 13: `pools_aanmaken` is weg, zie hieronder). De controletabel (2 poules, 4
spelers, 41 antwoorden) geeft geen teken dat er iets mee gebeurd is; zeker
weten kan alleen via de API-logs van Supabase.

**Voortaan.** `schema.sql` gooit nu élke policy in `public` weg voordat hij de
zijne aanmaakt (een lus over `pg_policies`), in plaats van een lijst met
bekende namen. De controletabel heeft een regel `policies: alleen die uit
schema.sql`: `ok`, of ONBEKEND en ONTBREEKT met tabel en naam. De lijst in die
regel moet gelijk blijven aan de `create policy`-regels; op een verse
database zakt `test/controle.test.sql` als dat niet zo is.

**De rest van de lijst.**
- `check_deadlines()`: een triggerfunctie uit dezelfde vroege opzet, voor
  kolommen die er niet meer zijn, aan geen enkele trigger. `schema.sql` gooit
  hem weg.
- `beheer_adres()` had geen vaste search_path; nu wel. Een test eist dat
  voortaan voor elke eigen functie.
- Triggerfuncties (zes stuks) stonden open voor anon en authenticated. Een
  trigger gaat af zonder dat wie schrijft hem mag uitvoeren, dus `schema.sql`
  haalt dat recht nu weg bij elke functie die `trigger` teruggeeft. Alle
  SQL-tests met schrijven als anon en authenticated bleven groen.
- 65 waarschuwingen "security definer function executable" blijven, en dat is
  bewust. Het zijn de functies waarmee de app met de database praat
  (`poule_ophalen`, `poule_meedoen`, `tel_bezoek`, de `beheer_*`-functies,
  die zelf eerst vragen of je beheerder bent) en de hulpfuncties die de
  policies aanroepen (`is_member`, `mag_voor_speler`, `antwoord_open` en
  dergelijke). Een policy draait met de rechten van wie de vraag stelt, dus
  die moeten voor anon en authenticated aan te roepen zijn.
- "Leaked password protection": niet van toepassing. De app kent geen
  wachtwoorden, alleen Google en een link in je mail.
- `pools_aanmaken` (`with check (true)`): iedereen mocht rechtstreeks een
  poule in de tabel zetten. De app maakt een poule alleen via
  `poule_aanmaken()` (security definer: poule, eerste speler en poulebaas in
  één keer), dus de policy is weg, en anon en authenticated hebben op `pools`
  geen insert- of delete-recht meer. Ook een policy die er per ongeluk bij
  komt, zet daar dan niets open. `test/policies.test.sql` §9 zei "een poule
  aanmaken kan zonder account" met een rechtstreekse insert; nu: rechtstreeks
  kan niet, via `poule_aanmaken()` wel.

**Tests.** `test/oude-structuur.sql` zet de twee policies en de functie erin
zoals ze in productie stonden; `oude-structuur-controle.sql` eist dat
`schema.sql` ze weghaalt. `test/controle.test.sql` §9: de nieuwe regel ziet
een onbekende en een ontbrekende policy, geen triggerfunctie is via de API
aan te roepen, en elke eigen functie heeft een vaste search_path.
`test/policies.test.sql`: rechtstreeks een poule toevoegen kan niet, ook niet
met een extra policy. Negen mutanten, alle gevangen.

**Na de merge (Danny):** `schema.sql` opnieuw draaien, daarna Advisors,
Security Advisor, Refresh. Verwacht: 0 errors, en bij de waarschuwingen alleen
nog de functies van de app en de hulpfuncties van de policies, plus de
wachtwoordcontrole. De regel `policies: alleen die uit schema.sql` hoort `ok`
te zeggen. Gedaan op 29 september (PR #185): 0 errors, 56 waarschuwingen, en
elke regel van de controletabel op `ok`.

## Het hoofdmenu: losse pagina's in plaats van sprongen (30 september)

Danny zag in Google bij een andere poulesite een rijtje links onder het
zoekresultaat (sitelinks) en wilde dat ook, plus het eigen app-pictogram in
plaats van het oude.

**Het pictogram.** De site levert het nieuwe P-pictogram al (`favicon.ico`,
`pictogrammen/predicttherace-192.png`); Google toont nog het oude blokje
omdat het de voorpagina sinds de wissel niet opnieuw heeft opgehaald. Dat
gaat vanzelf, sneller met een indexeringsverzoek in Search Console (zie
BEDIENING §18). Er hoefde niets aan de code.

**Sitelinks.** Die kiest Google zelf, uit de opbouw van de site en vooral uit
het hoofdmenu. Dat menu sprong tot nu toe naar blokken op de voorpagina
(`#hoe`, `#punten`, `#faq`), en daar maakt Google geen sitelinks van. Nu staan
er in het Nederlands en het Engels vier losse pagina's: Puntentelling,
Organiseren, Races en Over (Scoring, Run a league, Races, About), op de
voorpagina en op elke artikelpagina (gidsen, vergelijking, about, racepagina's).
Op een pagina uit het menu is die pagina gemarkeerd (`aria-current="page"`,
in de volle tekstkleur in plaats van grijs). De andere vijf talen hebben geen
eigen pagina's en houden de sprongen.

- Het menu staat per taal in `site/paginas.mjs` bij `PAGINA_UI.menu`: een
  naam en een lijst `[id, tekst]`; de id is een pagina uit `PAGINAS` of
  `RACEPAGINAS`. `hoofdmenu()` in `scripts/maak-site.mjs` bouwt hem; een item
  zonder pagina in die taal valt weg.
- Net als eerst alleen vanaf 720 pixels breed; smaller staat alleen het merk
  en de knop in de kop. De links staan wel in de HTML, dus Google ziet ze ook
  op de mobiele versie.
- De regel voor de markering staat in `ARTIKEL_CSS`, zodat de voorpagina's
  van de andere talen niet van inhoud veranderen en hun datum houden.

**Test.** `test/hoofdmenu.test.mjs`, zonder browser: het menu heeft precies
de vier pagina's; op de voorpagina en elke artikelpagina in NL en EN staan
ze in die volgorde met de goede tekst en een link die bij de pagina uitkomt;
alleen de huidige pagina is gemarkeerd; de talen zonder eigen pagina's houden
`#hoe`, `#punten` en `#faq`. Zes mutanten, alle gevangen. De kop is op 720 tot
1280 pixels nagekeken: niets overlapt.

**Gezien, apart opgelost.** Op de voorpagina (alle talen) schoof de pagina
tussen 720 en ongeveer 850 pixels breed een stukje opzij: de drie
schermafbeeldingen in het blok met de beelden staan daar al naast elkaar,
elk minstens 260 pixels plus rand, en pasten dan niet. Dat was er al voor
deze wijziging; zie de volgende sectie.

## De beelden op de voorpagina passen weer tussen 720 en 850 pixels (30 september)

Een schermafbeelding in `.beelden` was `min(260px, 70vw)` breed. Vanaf 720
pixels staan er drie naast elkaar, en drie keer 260 plus rand en tussenruimte
is meer dan er dan is: de pagina werd 860 breed en schoof opzij. Nu is het
`min(260px, 70vw, 100%)`: op een breed scherm nog steeds 260, en smaller krimpt
elk beeld mee met zijn kolom. Alleen die ene regel in de gedeelde CSS; de
datum van de pagina's verandert er niet door.

`test/site.test.mjs` kijkt nu per taal ook van 480 tot 1280 pixels breed (met
720, 760, 800 en 850 erbij) of er horizontaal iets te scrollen valt. Met de
oude regel zakt dat in alle zeven talen. Een mutant die alleen de kolommen
van het raster aanpaste (`minmax(0, 1fr)`) bleef groen zonder de breedte van
het beeld; die aanpassing was dus niet nodig en zit er niet in.

Nog gezien, niet opgelost: op 320 pixels (kleiner dan elke telefoon die de
tests nalopen, die beginnen bij 360) is de Duitse en Franse voorpagina een
paar pixels te breed door lange woorden (een tabelkop, "pronostiquer").

## Search Console uitlezen zonder schermafbeeldingen (2 oktober)

Danny stuurde schermafbeeldingen van Search Console (van padel-bracket.com,
niet van deze site) en vroeg of Claude Code niet zelf kon kijken, "als ik de
inlog geef". Een wachtwoord geven is geen goed idee: daarmee geef je het hele
Google-account weg, en Google blokkeert een inlog vanaf een onbekende server
toch. Nu is er een eigen sleutel die alleen Search Console mag lezen.

**Hoe.** `scripts/zoekcijfers.mjs`, elke maandag via de workflow
"Zoekcijfers" en met de hand. Het logt in als serviceaccount van Google Cloud
(een JWT, ondertekend met de sleutel, geruild voor een token van een uur, scope
`webmasters.readonly`) en haalt over de laatste 28 dagen (tot drie dagen voor
vandaag, want Search Console loopt achter) op:

- klikken en vertoningen, in totaal en zonder merk (`predict the race`,
  `predicttherace`). Zonder merk is een ondergrens: Google laat zoekopdrachten
  die het anoniem houdt weg zodra je op de zoekopdracht filtert;
- de top 10 zoekopdrachten en de 20 pagina's met de meeste vertoningen;
- zoekopdrachten die een vraag zijn, met hun pagina (de regex uit `2-aeo.md`);
- per pagina uit de sitemap of Google hem geïndexeerd heeft, en zo niet
  waarom (de URL-inspectie). Het rapport Pagina's zelf zit niet in de API; dit
  komt erop neer, maar dan per pagina.

Het schrijft `docs/zoekplan/zoekcijfers.json` en de regel van de maand in de
SEO-tabel van `docs/zoekplan/meting.md` (een tweede meting in die maand
overschrijft hem). De workflow legt alleen die twee bestanden vast. `docs/`
komt niet op het domein. De repo is wel openbaar, dus de zoekopdrachten zijn
voor iedereen te lezen; dat stond al zo in het meetplan (de top 10 in
`meting.md`).

**De sleutel** is het GitHub-secret `SEARCH_CONSOLE_SLEUTEL` (de hele JSON van
het serviceaccount), net als de andere geheimen nooit in de code. Zonder secret
doet het script niets en blijft de workflow groen. Inrichten: BEDIENING §18,
"Search Console uitlezen". Het serviceaccount staat als gebruiker met recht
Volledig bij de property: de URL-inspectie werkt via de API niet altijd met
Beperkt, en de scope laat toch alleen lezen toe.

**Kijken vanuit een sessie.** De cijfers staan na elke run in de repo; een
verse run start je met de knop in Actions (of Claude Code via de GitHub-tools).
Zelf praat Claude Code niet met Google: de omgeving mag Google niet bereiken,
een GitHub-runner wel.

**Test.** `test/zoekcijfers.test.mjs`, tegen een nagebootste Google met een
sleutel die de test zelf maakt: het JWT wordt met de publieke sleutel
nagerekend. Achttien mutanten (periode, scope, merk, vraagregex, sortering,
indexering, de regel in `meting.md`, droog, de 403, de property, een token in
de log, de workflow), alle gevangen.

**Later.** padel-bracket.com kan met hetzelfde serviceaccount: als gebruiker
toevoegen aan die property en het script een property laten kiezen. Bing heeft
een eigen API met een sleutel uit Bing Webmaster Tools; nog niet gebouwd.

## OpenF1 dicht rond een sessie: een 401 is in het weekend geen fout (4 oktober)

Danny zag op zondag 4 oktober een rode run van "Uitslagen synchroniseren"
(10:39 UTC) en vroeg wat er fout ging. De log: `Mislukt: OpenF1 gaf 401 op
sessions?year=2026&session_name=Race`. Om 08:31 was "Circuitcijfers" rood
met "geen enkele race gevonden", vrijwel zeker om dezelfde reden: dat script
las een 401 toen nog als "er is niets". Rond de race in Kuala Lumpur dus.

**Waarom.** OpenF1 is gratis, behalve tijdens een sessie: van een half uur voor
de start tot een half uur na het einde mag alleen een betalend account erin
(https://openf1.org/auth.html). Daarna gaat hij weer open. Danny's handmatige
run om 11:51 haalde de uitslag van Kuala Lumpur gewoon binnen (race, snelste
ronde, pitstop, safety cars, rode vlag). Er ging niets verloren.

**Wat er nu anders is.** `scripts/openf1-dicht.mjs` zegt wanneer een 401 geen
fout is: op een sessiedag (vrijdag, zaterdag of zondag in UTC). Een 401 op een
andere dag blijft rood; dan wil OpenF1 misschien voortaan altijd een account.

- De sync (`scripts/sync.mjs`): de kalender vraagt alles op voordat hij iets
  schrijft. Bij een 401 op een sessiedag slaat de run alleen de kalender over
  en gaat door met de uitslagen en de herinneringen. Die konden al tegen een
  mislukt verzoek: een 401 daar wordt "nog niets" en de volgende run probeert
  het opnieuw. Afgelast wordt een race alleen bij een 404, dus een 401 kan dat
  niet veroorzaken. In het logboek van het beheer staat de run als goed, met
  de reden erbij.
- De racepagina's en de circuitcijfers (`haal()` in `scripts/circuits.mjs`, ook
  gebruikt door `scripts/racedata.mjs`): een 401 gooit nu een fout in plaats
  van "er is niets" terug te geven. Dat repareert ook een stille fout: ging
  OpenF1 halverwege een run dicht, dan werden de races van daarna als
  ontbrekend weggeschreven, en de site daarmee opnieuw gemaakt. Nu staat er
  dan niets, en is de run groen op een sessiedag.

**Tests.** `racedata.test.mjs` en `circuits.test.mjs`: OpenF1 gaat dicht nadat
de eerste race al binnen is; niets weggeschreven, groen op zondag, rood op
woensdag. `circuits.test.mjs` ook: wat een sessiedag is (met een klok ver van
UTC, zodat een dag op de klok van de runner niet telt) en dat alleen een 401
zo telt. `jaarwisseling.test.mjs`: de echte sync met KALENDER tegen een dichte
OpenF1, groen op zondag zonder iets aan de races te veranderen, rood op
woensdag. De klok is voor de test te zetten met `NU`. Twaalf mutanten, alle
gevangen.

## Een poule zonder sprint, en de spelers op volgorde van binnenkomst (4 oktober)

Twee dingen van Danny, met schermafbeeldingen.

**"Ik zie de sprint race niet. Die kan ik niet invullen."** In de
Vrijdagmiddagpoule stond bij Singapore een Sprint-tabblad, open, met alleen de
poule en een uitgeschakelde knop "Nog niets gekozen". Die poule speelt de
sprint niet: zijn vragenset is Klassiek (de twee top-tienen, winnaar, pole,
snelste ronde). Het tabblad kwam er toch, omdat de tabbladen kwamen uit
`weekendSessies(r)`: alles wat het weekend heeft, los van wat de poule speelt.
Hetzelfde gold voor de S in de kalender, de teller op het beginscherm (die
telde af naar de sprint) en "open · nog 10 te kiezen" in de racelijst.

- `gespeeldeSessies(r)` in de app: de sessies van het weekend waarop de poule
  iets speelt, de top 10 of een losse vraag (de duels horen bij de race). De
  tabbladen, de tab die opengaat (ook een onthouden tab na herladen), de
  merktekens in de kalender en `openLijst()` (wat er openstaat, en dus de
  teller en de racelijst) gebruiken die nu. Speelt een poule op een weekend
  niets (alleen seizoensvragen), dan blijft alles zoals het was.
- `weekendSessies()` zelf is niet veranderd: de punten, het automatisch
  invullen en vooral de joker (die sluit bij de eerste sessie van het weekend,
  net als de trigger in `schema.sql`) blijven daarop.
- De herinneringen op je telefoon keken al naar de vragenset van de poule.

Wil Danny de sprint in de Vrijdagmiddagpoule wél spelen: die vragenset ligt
vast, dus dat kan niet in de app. De SQL om hem toe te voegen staat in
BEDIENING §6. Er verschuift niets: Singapore is de eerste sprint sinds
27 september, dus ook automatisch invullen zet nergens achteraf een sprint neer.

**"Kan je de e-mailadressen op volgorde zetten hoe ze binnenkomen."** In het
beheer, Spelers: de nieuwste speler bovenaan, met onder de naam "binnen" en de
datum. `beheer_spelers` gaf `aangemaakt` al mee, dus het sorteren gebeurt in
de pagina en `schema.sql` hoeft niet opnieuw. Een speler zonder datum komt
onderaan. Ook gefilterd op een poule.

**Tests.** `test/sprintweekend.test.mjs` §8: een poule met Klassiek op een
sprintweekend (geen sprint-tab, Q en R in de kalender, de kwalificatie open,
de teller op het beginscherm naar de kwalificatie), een onthouden sprint-tab
na herladen, de sprint weer aan, alleen de pole op de kwalificatie, alleen
seizoensvragen. `test/beheer.test.mjs`: de volgorde, ook gefilterd, en de
datum. Elf mutanten, alle gevangen.

## Het totaal van een onderdeel groot (4 oktober)

Danny, met drie schermafbeeldingen van Kuala Lumpur: "Ik vind die totaal
punten nog steeds wat onduidelijk. Moet juist groot zijn aangezien het daar
allemaal om draait." Sinds "één kop per onderdeel" stond boven elk onderdeel
"TOP 10 · 20 VAN 50 PUNTEN" als klein grijs kopje, terwijl de punten per
regel eronder groot en gekleurd waren. Wie keek, las de regels (+1,4 bij elk
duel) en niet het totaal.

- `onderdeelKop()` zet nu links het onderdeel (en een noot eronder, zoals
  "3 van 4 goed") en rechts groot het behaalde aantal, met "van 50 punten"
  klein ernaast. 32 pixels, groter dan de punten per regel (22). Paars als je
  alles had, groen bij een deel, grijs bij nul. Zonder noot op één regel,
  met noot twee regels links en het getal ernaast.
- Als tekst (voor een schermlezer, en voor de tests) staat er nog precies
  dezelfde zin: "top 10 · 20 van 50 punten · de sprint telt half". De puntjes
  tussen de delen zijn er wel, maar niet te zien (`alleenlezer`). Daardoor
  bleven alle bestaande tests op die koppen ongewijzigd groen.
- In de scorekaart bovenaan, onder het grote getal van de sessie: "146 punten
  dit weekend", wat het hele weekend oplevert (met joker), zodra er meer dan
  één sessie meetelt en dat getal anders is dan dat van de sessie.

**Test.** `test/puntenkoppen.test.mjs` §8 en §9: het totaal groter dan de
punten per regel, rechts (de rechterkant van de tekst, niet van het vak),
op dezelfde hoogte als de naam, de kleuren, en het weekendtotaal op beide
tabbladen. Zeven mutanten, alle gevangen.

## Punten per onderdeel (4 oktober)

Danny stuurde een voorbeeld van een uitslagscherm met een kaart "Punten per
categorie" (per categorie een balk en "20 / 50") en vroeg: "Die categorie
optie. Is dat leuk? Maar dan meer in stijl wat we nu hebben."

**Wat er staat.** Op het racescherm, tussen je punten en je voorspelling, een
tegel "Punten per onderdeel": per onderdeel (top 10, pole, winnaar, snelste
ronde en pitstop, safety cars, rode vlag, duels) de naam, een balkje en wat je
behaalde van wat erin zat, met erboven het totaal ("102 van 142 punten"). In
de stijl van de rest: de naam in de kleine letters van een kop, het getal in
de smalle letter, en balkje en getal paars bij alles, groen bij een deel,
grijs bij nul, net als de koppen eronder. Alleen onderdelen die de poule
speelt en waarvan de uitslag er is (de snelste pitstop komt soms later); pas
vanaf twee onderdelen, want bij Simpel zegt de kop boven de top 10 het al.
Het totaal is zonder joker; de scorekaart erboven zegt wat de joker ervan maakt.

**Eén rekensom.** `scoreTab()` telde per sessie de top 10, de losse vragen en
de duels in één keer op. Nu is er `onderdelenTab()`: dezelfde berekening,
maar als lijstje per onderdeel (met `behaald`, `max`, `actief`, `binnen`), en
`scoreTab()` is de som daarvan. De kaart leest hetzelfde lijstje, dus het
overzicht en de stand kunnen niet uit elkaar lopen. Het blok staat in
`<knip vragen>` en wordt ook zonder `T()` uitgeknipt (scripts/knipsel.mjs);
daarom staat in het lijstje de Nederlandse naam en vertaalt de kaart pas bij
het tonen.

**Test.** `test/puntenkoppen.test.mjs` §10: de onderdelen en hun punten gelijk
aan de koppen eronder, het totaal gelijk aan het grote getal, de balkjes, de
kleuren, de plek, de contrair-vermenigvuldiger, geen onderdeel zonder uitslag,
geen kaart bij Simpel, en op 320 en 390 pixels niets dat eraf valt. Tien
mutanten, alle gevangen (een kaart zonder contrair ook door
`test/contrair.test.mjs`).

## Een totaal alleen waar opgeteld wordt (4 oktober)

Danny, na de grote totalen: "Deze totaal punten kan toch nooit anders zijn
dan het maximaal. Het beste is denk ik dat je de punten totaal weergeeft waar
het opgeteld moet worden." Boven een vraag met één antwoord (winnaar, pole,
snelste ronde en pitstop, safety cars, rode vlag) stond groot "25 van 25",
terwijl de ene regel eronder "+25" zei: twee keer hetzelfde getal.

- `vraagKop()` voor die vragen: alleen de naam, met de noten erachter
  (de contrair-vermenigvuldiger, "automatisch ingevuld", "handmatig
  ingevuld", "geen winnaar gekozen"). De punten staan in de regel eronder.
- `onderdeelKop()`, met het grote totaal, alleen nog boven de top 10 en de
  duels: daar worden regels opgeteld. De duels zonder keuze houden hun kop
  met "0 van 15 punten · niets gekozen".
- In de inzending van een ander hetzelfde (`nietsGekozen` kreeg `som`).
- De kaart "Punten per onderdeel" bovenaan blijft zoals hij is: dat is het
  overzicht, met alle onderdelen.

**Tests.** `test/puntenkoppen.test.mjs` bijgewerkt: de losse vragen alleen met
hun naam, hun punten uit de regel eronder (ook in de som tot het grote getal
en tegen de kaart), een groot totaal alleen boven de top 10 en de duels. In
`automatisch-invullen`, `pole-en-duels`, `safetycar-en-vlag` en `snelste` de
verwachte koppen aangepast. Zes mutanten, alle gevangen.

---

## Een rondleiding voor nieuwe spelers (4 oktober)

Danny: "Maak de onboarding wat beter voor nieuwe spelers. Denk aan de 1e keer
inloggen hoe dat werkt. En het op je thuisscherm zetten. Ook de kunnen
skippen."

Wat een nieuwe speler tot nu toe zag: poulecode (of de uitnodiging), "Wie ben
jij?", en dan één scherm "Welkom, wil je koppelen?". Het blok "wat is dit?" en
het aanbod om de app op je beginscherm te zetten stonden alleen op het
beginscherm, en wie via een uitnodiging binnenkomt slaat dat scherm over.
Precies de mensen voor wie ze bedoeld waren, zagen ze dus nooit. En "Nu niet,
ik speel liever anoniem" stond er zonder `T()`, dus ook in het Engels in het
Nederlands.

### Wat er nu staat

`koppelVraagScherm()` is `rondleidingScherm()` geworden: hooguit drie stappen,
elk op een eigen scherm, met de voortgangsbalk van het aanmaken erboven.

- **zo werkt het** (`spelStap`): wat je per race invult, uit de vragenset van
  déze poule via `vraagActief()` (de sprint met halve punten en het aantal
  losse vragen alleen als ze meedoen), 5/3/1 per plek, en invullen tot de
  sessie begint. Valt weg voor wie al in een andere poule speelt of al
  ingelogd is, en voor wie de poule net zelf maakte (die koos de vragen
  zelf).
- **je account** (`accountStap`): Google als de grote knop met het logo, of
  je mailadres; dezelfde ids als `mailBlok()` onder Profiel, zodat
  `knoopMail()` ze allebei bedient. Valt weg als je al gekoppeld bent.
- **op je beginscherm** (`beginschermStap`): de prompt van de browser als
  knop, of anders de stappen met de hand (`beginschermStappen()`): op een
  iPhone via Deel, met de tip dat Deel sinds iOS 26 achter de drie puntjes
  zit, op Android via het menu. Valt weg als de app al als app draait, als
  het toestel het niet kan (een computer zonder prompt), of als je op het
  beginscherm al Nu niet koos.

Overslaan staat rechtsboven, in de vorm van de Wissel-knop, en slaat alles
over. Elke stap met een actie heeft een eigen Nu niet. De melding na afloop
noemt precies wat je oversloeg en nog kunt doen ("Je account koppelen kan
later nog, onder Profiel."), en dat staat daar dan ook: het beginscherm-blok
staat nu ook onder Profiel (`beginschermBlok()`), zonder Nu niet.

De rondleiding staat in `poule:welkom` (als JSON zolang hij loopt, daarna
`klaar`). Daardoor kom je na de omweg via Google, na de link uit de mail of
na herladen terug in de stap waar je was; `hervatRondleiding()` in
`render()`. Na een uur niet meer. Wie het oude koppelscherm al zag
(`poule:koppelgevraagd`) speelt al mee en krijgt hem niet. De controle
`isNuVanMij()` voor een gedeeld toestel is gebleven.

Elke stap begint bovenaan (`naarBoven()`). Dat moest in het volgende beeld:
`herstelFocus()` zet na het tekenen de focus op `.hoofd`, en dat scrolde de
pagina weer een stukje naar beneden, net genoeg om de melding bovenin de
poule te verstoppen.

### De valkuil van het beginscherm op een iPhone

Een iPhone geeft een app op het beginscherm een eigen geheugen, los van
Safari (WebKit doet dat sinds iOS 6 zo, en het is nog steeds zo). Wie in
Safari meespeelt en de app op zijn beginscherm zet, opent daar een leeg
toestel: geen poule, geen speler, een nieuw anoniem account. Kiest hij daar
zijn naam, dan hoort die bij een ander account, en kan hij alleen meekijken.

De rondleiding mocht dat niet erger maken door het beginscherm overal aan te
prijzen. Daarom:

- de accountstap komt vóór de beginscherm-stap, en zegt op een iPhone dat je
  hem ook voor de beginschermapp nodig hebt;
- de beginscherm-stap waarschuwt zonder account met zoveel woorden ("Zonder
  gekoppeld account ben je daar niet Sanne") en heeft een knop terug naar
  koppelen; met een account zegt hij "log daar één keer in";
- het beginscherm van de app zelf (`losVanSafari` in `toonStart()`) zegt op
  een leeg toestel: speel je al mee in Safari, log dan hieronder in.

En inloggen moest daar ook echt kunnen. Een link uit de mail opent altijd
Safari, en Google komt na de omweg ook in Safari terug, niet in de app. Dus
staat er na "Stuur me een inloglink" nu ook een veld voor **de code uit de
mail** (`inloggenMetCode()`, `verifyOtp` met `type: 'email'`). Lukt het, dan
zet hij een vlaggetje in sessionStorage en herlaadt hij; `VAN_INLOGLINK`
leest dat vlaggetje, zodat alles daarna precies zo loopt als na een klik op
de link (je poules van je account, en je account wint van wat het toestel
onthield). Een verkeerde of verlopen code krijgt een eigen melding in
`uitlegAuth()`.

**Daar hoort één handeling van Danny bij:** de code staat standaard niet in
de mail. In Supabase het sjabloon Magic Link aanvullen met `{{ .Token }}`,
zie BEDIENING §5b. Tot dan werkt alles zoals het werkte, alleen blijft het
codeveld leeg.

Niet nagelopen, want hier niet te testen: hoe een echte iPhone met iOS 26 het
deelmenu precies noemt. De teksten (Deel, Zet op beginscherm, Voeg toe)
volgen de namen die iOS in het Nederlands gebruikt; dat Deel sinds iOS 26
achter de drie puntjes zit, komt uit een handleiding voor iOS 26. Eén keer
op een echte iPhone nalopen is verstandig. Ook niet nagelopen: of Supabase
bij een met Google gekoppeld account het mailadres invult, zodat zo iemand
ook met de code kan inloggen. De nabootsing doet dat wel.

### Tests

`test/koppel-vraag.test.mjs` is `test/rondleiding.test.mjs` geworden, met
71 controles over twaalf verse pagina's: een computer, een iPhone en Android,
overslaan in elke vorm met de melding en wat er daarna onder Profiel staat,
de omweg via Google en via de mail, herladen, het verlopen na een uur, het
oude koppelscherm, het aanmaken van een poule, het naar boven springen, en
het inloggen met de code in een iPhone-beginschermapp. De nabootsing kreeg
`verifyOtp()` en `__mail.laatsteCode()`. `naDeClaim()` in `test/hulp.mjs` en
vier andere tests slaan de rondleiding over in plaats van het koppelscherm;
`test/poule-aanmaken.test.mjs` doet dat nu ook na Klaar. Achttien
mutanten, alle gevangen; één pas nadat de test er een geval bij kreeg (wie
gekoppeld is en alleen het beginscherm overslaat, hoort alleen dat).

### Achteraf: het sjabloon vraagt om een eigen mailserver (5 oktober)

Danny wilde de code in de mail zetten en kreeg in Supabase "Set up custom SMTP
to edit templates". Zonder eigen mailserver gebruikt Supabase de vaste
sjablonen, en sinds september 2024 mailt het dan ook alleen naar het eigen
Supabase-team, hooguit 2 per uur. Voor een gewone speler werkte koppelen of
inloggen met een mailadres dus niet: Supabase geeft dan de fout
`email_address_not_authorized`, en die stond in het Engels op het scherm.

- `uitlegAuth()` vertaalt die fout nu: "Met een mailadres lukt het nu nog
  niet: de app kan nog niet naar iedereen mailen. Gebruik Google, of laat
  het de beheerder weten."
- De nabootsing kan het naspelen (`__mail.alleenTeam(true)`), en
  `test/mailkoppeling.test.mjs` kijkt naar de melding. Eén mutant (de regel
  weg), gevangen.
- BEDIENING §7, punt 2 zegt nu dat een eigen mailserver nodig is, met de
  stappen voor Resend; §5b verwijst ernaar.

Wat Danny doet: Resend inrichten en daarna het sjabloon aanvullen (BEDIENING
§7 en §5b).

## Het contactadres op het eigen domein (5 oktober)

Danny: "overal staat denk ik nog mijn persoonlijke email adres. maar laten we
dat veranderen in de ...@predicttherace.com". Het publieke contactadres
(`PRIVACY_CONTACT` in de app, `CONTACT` in `site/privacy.mjs`, en daarmee de
privacypagina's NL en EN) is nu `contact@predicttherace.com`. Het
beheeradres in `beheer_adres()` bleef Danny's Gmail: dat is het
Google-account waarmee hij het beheer opent, en dat staat nergens op de site.
(Sinds 20 oktober staat dat adres nergens meer: `site_beheerders` is de enige
bron, zie verderop.)

`test/domein.test.mjs` verbood elke vermelding van het domein in de app
(buiten de deeltags), zodat links uitgerekend worden. Een mailadres is geen
link, dus dat mag nu; een mutant met een echte link naar het domein wordt
nog steeds gevangen.

Wat Danny doet: de mailbox (of doorsturing) `contact@predicttherace.com`
aanmaken bij TransIP.

### Ingericht (6 oktober)

De mailbox `contact@predicttherace.com` staat bij TransIP en ontvangt; daarvoor
kwamen MX, SPF en één DKIM-regel (`transip-A._domainkey`) bij in de DNS (de
B- en C-regel stonden er al). Resend is ingericht met het domein, regio
Ireland, en zijn eigen regels (`resend._domainkey`, `send`, `rsend`). De
mails van Supabase staan voorlopig in het Engels: één sjabloon per soort, en
de app speelt in twee talen. De teksten staan in BEDIENING §5b.

Eén ding om te onthouden: "Jouw webadres doorsturen" bij TransIP gaat over de
website, niet over mail. Ingevuld stuurt het predicttherace.com door naar dat
adres; het stond even op een mailadres en is weer leeg.

De mails zelf kregen daarna een opmaak in de stijl van de app (Danny: "Kunnen
die niet mooier maken met een logo en achtergrond enzo"): de lichte
achtergrond, een witte kaart met de rode streep, het logo en de naam, een
grote rode knop en de code groot in een vakje. Tabellen en inline stijlen,
omdat mailprogramma's geen stylesheet lezen. Ze staan in `docs/mail/`; Danny
plakt ze in Supabase (BEDIENING §5b).

---

## Eerst een account, dan een poule (7 oktober)

Danny probeerde in te loggen met een mailadres dat nog nergens bij hoorde en
kreeg "Bij dat mailadres hoort nog geen account. Koppel het eerst onder
Poule, op het toestel waar je al meespeelt." Zijn reactie: "Waarom is dit?
Kan toch gewoon eerst een account/profiel aanmaken en dan een poule".

Dat was zo gebouwd tegen typfouten (`shouldCreateUser: false`). Maar Google
maakte al gewoon een account, en een typfout kost bij mail ook niets: de mail
komt dan nergens aan. `stuurInlogLink()` doet nu drie dingen, in deze
volgorde:

1. inloggen als het adres al bij een account hoort (eerst met
   `shouldCreateUser: false`, zodat een bestaand account nooit een tweede
   krijgt);
2. speelt dit toestel al mee (een anoniem account), dan het adres aan dát
   account koppelen (`koppelMail()`), zodat de spelers meegaan;
3. anders een nieuw account met dit adres (`shouldCreateUser: true`).

Het scherm zegt welke het werd. Bij een nieuw account staat de code erbij,
zoals bij inloggen; bij koppelen alleen de link, want die mail heeft geen
code. Daarna staat op het beginscherm "Je bent al ingelogd" en kies je een
poule; de rondleiding vraagt dan niet meer om te koppelen. De oude melding
(nu met "onder Profiel" in plaats van "onder Poule") komt alleen nog voor als
Supabase het aanmaken weigert.

Supabase stuurt een nieuw account niet de mail "Magic link" maar "Confirm
signup". Die kreeg dezelfde opmaak, met de code: `docs/mail/account-maken.html`.
Danny plakte hem in Supabase (BEDIENING §5b), en Resend draait sinds die dag op
een nieuwe sleutel.

**Tests.** `test/mailkoppeling.test.mjs`: een nieuw adres op een leeg toestel
maakt een account met code, het account van Danny blijft er één; een nieuw
account met de code en dan zelf een poule maken, zonder koppelstap, en de
poule hangt aan dat account; wie al meespeelt koppelt een nieuw adres aan
zichzelf en krijgt geen tweede account. De nabootsing maakt bij
`shouldCreateUser` een account aan. Twee mutanten, beide gevangen.

Ernaast: `test/jaarwisseling.test.mjs` viel in de volle suite één keer op "de
agenda houdt 2026 en krijgt geen leeg of verzonnen 2027". De controle eiste
dat er nergens "2027" in de agenda stond, maar de tijden in die test lopen met
de klok mee: om 19:20:27 staat er `T192027Z` in een tijdstempel. Nu kijkt hij
naar een datum in 2027 (`2027` gevolgd door maand, dag en `T`) en naar een
race uit 2027; een tijdstempel als dat valt er niet meer onder.


Daarna zakte `test/talen.test.mjs` één keer in de volle suite, op "een
Nederlandse browser krijgt Nederlands", met een leeg scherm als uitleg.
`#app` is leeg tot het script het beginscherm getekend heeft, en
`page.goto()` wacht daar niet op; op een drukke machine las de controle dus
soms niets. De drie controles die direct na het openen lezen wachten nu eerst
op de taalknop, die alleen op een getekend beginscherm staat. Nagespeeld met
een nabootsing die anderhalve seconde wacht: de oude test zakt dan op alle
drie, de nieuwe slaagt.

---

## De mail in Ongewenst, en een telefoonnummer bij een getal (7 oktober)

Danny testte de mails en stuurde drie dingen terug: de mail komt aan maar in
Outlook bij Ongewenst; bij "hoeveel verschillende coureurs winnen er een race?"
biedt zijn iPhone telefoonnummers aan; en een melding van Google Search
Console over pagina's die niet in Google staan.

**De knop in de mail wijst nu naar de app.** Tot nu toe stond er
`{{ .ConfirmationURL }}` in de sjablonen, een adres op supabase.co, in een
mail van predicttherace.com. Dat oogt voor een spamfilter verdacht. En
Outlook opent links vooraf om ze te controleren: een link die bij openen al
inlogt, is dan op voordat de speler erop tikt ("die code klopt niet of is
verlopen"). Nu staat er
`https://predicttherace.com/app/?token_hash={{ .TokenHash }}&type=email` (bij
koppelen `type=email_change`), en de app wisselt die sleutel zelf in met
`verifyOtp({ token_hash, type })`. Een vooraf geopende link doet zo niets,
want er draait geen app die hem inwisselt. Het werkt ook in een andere
browser dan waar de mail werd aangevraagd.

In de app: `MAILLINK` leest de twee parameters bij het laden (alleen `email`
en `email_change`, de soorten die de app verstuurt); bij de start wisselt
`inloggenMetMaillink()` hem in vóór `bestaandeSessie()`, zodat die de nieuwe
sessie vindt. De adresbalk gaat eerst leeg, want de link werkt één keer. Lukt
het niet, dan zegt de app "Die link is al gebruikt of verlopen" (in de poule
als melding, op het beginscherm in de foutregel) en wordt `VAN_INLOGLINK`
weer false; daarom is dat nu een `let`. De oude weg (`?code=` of
`#access_token`, via supabase-js zelf) blijft werken voor mails die nog met
het oude sjabloon zijn verstuurd.

De sjablonen kregen ook een onzichtbare eerste regel tekst. Een
mailprogramma toont de eerste tekst als voorvertoning, en dat was het adres
van het logo. En een stijlregel voor Apple Mail, dat de code als
telefoonnummer zag en blauw onderstreepte. Danny plakte de drie bestanden
opnieuw in Supabase (7 oktober, met het onderwerp "Confirm your email address
for Predict the Race" bij Change email address). De DMARC-regel bleek er al te
staan ("Dit exacte record bestaat al" bij TransIP), en bij Resend bestaat geen
tracking-domein, dus staat tracking uit. Let op: de voorvertoning in Supabase
toont het logo als kapot plaatje, omdat hij geen plaatjes van buiten laadt; in
de echte mail staat het er wel.

**Het telefoonnummer.** Een iPhone raadt aan de tekst van het label wat voor
veld het is, en de uitleg begon met "Tel alleen races". Die is nu "Alleen
races, geen sprints." (EN "Races only, not sprints."), en het getalveld heeft
`autocomplete="off"`.

**Search Console.** "Uitgesloten door tag noindex" zijn de app, de
beheerpagina en de 404-pagina: die staan er met opzet niet in. "Pagina met
omleiding" zijn `http://` naar `https://`, `www.` naar zonder, en `/app` naar
`/app/`. Niets aan te doen.

**Tests.** `test/maillink.test.mjs` (25): de sjablonen hebben de juiste link
en het juiste type, geen `ConfirmationURL` meer, en een voorvertoning vóór het
logo; koppelen, inloggen op een leeg toestel en een nieuw account met de
link; een gebruikte link zegt dat, in de poule en op het beginscherm; een
onbekende soort doet niets. De nabootsing kent nu `token_hash` bij
`verifyOtp` en `__mail.laatsteMaillink()`. `test/seizoenslaag.test.mjs` kreeg
twee controles: geen label dat naar een telefoon klinkt, en het getalveld
zonder automatisch invullen. Tien mutanten, alle gevangen.

---

## Contact, feedback en bugs (8 oktober)

Danny: "Gooi er een contact/feedback/bug ergens bij. Zodat mensen mij kunnen
contacten." Onder Profiel staat nu een blok **contact** (tussen uitloggen en
de privacyverklaring) met drie knoppen: Iets werkt niet, Een idee of
feedback, Een vraag. Elk is een `mailto:` naar `PRIVACY_CONTACT` met een eigen
onderwerp ("Iets werkt niet in Predict the Race" enzovoort, in de taal van de
app), zodat Danny in zijn mailbox meteen ziet wat het is. Op het beginscherm
staat één regel met het adres, voor wie nog geen Profiel heeft.

Bewust gewone mail en geen formulier: er komt niets in de database, er is
geen spam-beveiliging nodig, en Danny antwoordt gewoon vanuit de mailbox die
hij al heeft. De bugmail (`contactMail('bug')`) zet er al in wat de speler
zelf niet weet: de browser (`navigator.userAgent`), of de app op het
beginscherm staat, en de taal. Dat staat zichtbaar in de mail; wie het niet
wil delen haalt het weg. Een regel "welk scherm" zat er eerst in, maar de
knop staat altijd onder Profiel, dus die zei niets.

**Tests.** `test/contact.test.mjs` (11): de regel op het beginscherm, de drie
knoppen met hun adres, onderwerp en tekst, het adres leesbaar, en in het
Engels. `test/talen.test.mjs` kreeg `contact` en `Browser` bij de woorden die
in beide talen gelijk mogen zijn. Vijf mutanten, alle gevangen.

---

## De poulenaam is de knop naar je andere poules (8 oktober)

Danny: "Rechtsboven staat wissel. Beetje onduidelijk denk ik. Moet duidelijker
zijn om van poule te wisselen." Het was een grijs woordje in kleine
monoletters naast de zon/maan. Een duidelijke knop met tekst ("Poules" met een
pictogram) paste op een telefoon niet naast "Vrijdagmiddagpoule"; die naam
werd dan afgekapt vanaf 390 pixel.

Daarom is de poulenaam zelf de knop (`#anderePoule`, klasse `poulewissel`),
met een pijltje erachter (`KEUZE_PIJL`), zoals je dat kent van een keuzelijst
of het wisselen van werkruimte in andere apps. Dat neemt minder ruimte dan
naam plus knop, dus de naam past nu op elke telefoon. De zon/maan staat
rechts ervan. Op een breed scherm (vanaf 960 pixel) staat in de zijbalk
"Predict the Race" bovenaan, de ondertitel met de zon/maan eronder, en dan de
poulekeuze als eigen regel met een rand. Het label zegt "Wissel van poule (nu
Vrijdagmiddagpoule)", voor schermlezers. De knop doet hetzelfde als eerst:
naar het beginscherm met je poules.

**Tests.** `test/poule-wisselen.test.mjs` kreeg vier controles (naam met
pijltje en label, op 390 en op 1280 pixel); `test/thema.test.mjs` verwacht de
zon/maan nu rechts van de naam; `test/talen.test.mjs` leest het Engelse label.
Twee mutanten, beide gevangen.

---

## Contact bovenaan Profiel, en een kruisje terug (8 oktober)

Danny: "Ik zie nergens in de app de feedback knop. En maak hier ook een
kruisje zodat je kan terug gaan" (bij het beginscherm na een tik op de
poulenaam).

**Contact.** Het blok stond onderaan Profiel, onder uitloggen; daar scrolt
niemand heen. Nu staat het bovenaan, direct na de taalkeuze en voor het
account. De regel op het beginscherm blijft waar hij was.

**Het kruisje.** `naarStartscherm()` onthoudt nu in `S.terugNaar` uit welke
poule je kwam. Staat die nog in `mijnPoules()`, dan zet `terugKnop()` een
kruisje van 44 bij 44 rechtsboven in de kaart (`#terugNaarPoule`, label
"Terug naar Vrijdagmiddagpoule"). Tikken gaat met `naarPoule()` terug, zonder
kiezen of code. Wie de app gewoon opent kwam nergens vandaan en ziet geen
kruisje. Met het kruisje erbij wijkt het jaartal (CSS `:has`), anders paste
"Predict the Race" niet. Op een telefoon van 360 pixel werd die naam op het
beginscherm ook zonder kruisje al afgekapt; onder 390 pixel is hij nu 21 in
plaats van 24 pixel.

**Tests.** `test/poule-wisselen.test.mjs` (16): het kruisje, zijn maat, terug
in de poule, geen kruisje na gewoon openen, en de naam past op 390 en 360.
`test/contact.test.mjs` (12): het blok staat boven het account. Vier
mutanten, alle gevangen.

---

## De vrije training van Singapore kwam niet op de pagina (9 oktober)

Danny, vrijdag rond 13:30: "Wie was het snelst in de vrije trainingen" stond
niet op `/races/2026/singapore/`, ook niet na de workflow. Wat er gebeurde:

- De eerste vrije training liep van 08:30 tot 09:30 UTC, de tweede begon om
  12:00. De runs om de twee uur (`23 */2 * * 5,6,0`) had GitHub die ochtend
  allemaal overgeslagen; de laatste run was de dagelijkse van 06:18, vóór de
  training. Geplande runs zijn bij GitHub een poging, geen belofte, en vorig
  weekend kwam ook maar een deel door.
- Een run met de hand (11:51) telde eerst acht minuten circuitcijfers en kwam
  pas om 12:00 aan de racedata toe. Toen liep de tweede training en gaf
  OpenF1 een 401: tijdens een sessie alleen voor betalende accounts. Het
  script schrijft dan bewust niets weg (zie 4 oktober).

Aanpassing in `.github/workflows/circuits.yml`: in het weekend elk uur
(`23 */1 * * 5,6,0`), en de racedata als eerste stap, vóór de circuitcijfers.
Een weekendrun doet alleen de racedata en duurt een minuut. De top 10 van de
eerste en de tweede training komt binnen met de eerste run na 13:00 UTC.

**Tests.** `test/racedata.test.mjs` (25) eist nu elk uur in het weekend en de
racedata vóór de circuitcijfers. Twee mutanten, beide gevangen.

---

## Het feedbackrapport, en het seizoen van de hele poule (10 oktober)

Danny stuurde een rapport over de app ("Predict the Race, volledig rapport")
en vroeg wat we ermee kunnen. Het meeste stond er al in: een coureur kan niet
twee keer in je top 10 (hij is uitgegrijsd), de aftelklok rekent vanaf de
sessiestart uit de database (de sync werkt die elke dag bij), tot de uitslag
binnen is staat er "{sessie} is afgelopen", de stand is een lijst en geen
brede tabel, de stand bestaat al als tekst, plaatje en story, en automatisch
invullen bij vergeten bestaat ook.

Gebouwd:

- **De grafiek met de hele poule.** `seizoensGrafiek()` tekent nu voor elke
  medespeler een dunne grijze lijn (`path.ander`, met de naam in `<title>`)
  achter jouw lijn in kleur (`path.jij`, als laatste getekend zodat hij
  bovenop ligt). Het label is "het seizoen", met een regel die de kleuren
  uitlegt. De drempels zijn gebleven: vanaf drie races en met medespelers.
- **Seizoensrecords.** `seizoensRecords()` op de standpagina, onder de
  weekendoverwinningen: vaakst P1 goed (de eerste plek van elke lijst,
  kwalificatie, sprint en race apart), meeste exacte plekken, en het beste
  weekend (`scoreWeekend`). Bij een gelijke stand alle houders, en dan bij het
  beste weekend geen race, want ze kunnen het in verschillende weekenden
  hebben gehaald. `mijnSessies()` neemt daarvoor een speler mee
  (`mijnSessies(id)`).

Wereldwijd en premium staan als plan op de routekaart: Danny wil niet per se
op Nederland richten, dus betalen via een Merchant of Record (Paddle of Lemon
Squeezy) en meer talen voor app, gidsen en racepagina's.

**Tests.** `test/seizoensgrafiek.test.mjs` (21): de lijnen van de anderen, jouw
lijn bovenop, de uitlegregel, de drie records, P1 en exact los van elkaar, een
gelijke stand, en geen records in je eentje. Vier mutanten, alle gevangen
(waarvan één pas nadat er een situatie bij kwam met alleen P1 goed).

---

## Het groepsapp-bericht, een lege poule en de kleuren (10 oktober)

De laatste drie punten uit het feedbackrapport.

- **Het groepsapp-bericht.** `groepsappTekst(race)` (de tekst onder Deel de
  uitslag) zet een medaille voor het podium in plaats van het plekgetal,
  volgens `gedeeldePlekken`: gedeeld eerste is twee keer goud en wie daarna
  komt is derde, dus brons. Daaronder de grootste stijger in de stand
  (`grootsteStijger(race)`, uit `standNaWeekend`): "Danny (P3 → P1)", bij
  gelijk stijgen allemaal. Na het eerste weekend of als niemand steeg staat er
  geen stijger. De kop, de stijger en de seizoensregel zijn nu vertaald, net
  als `uitnodigingsTekst()` ("Doe mee met {poule}:").
- **Een poule met alleen jou.** `legePouleBlok()` staat in `racesPagina`
  boven de weekendkaart zolang `S.leden` één speler heeft: de code en de knop
  "Deel de code in je groepsapp". `knoopLegePoule()` deelt de uitnodiging via
  het deelmenu van het toestel; is dat er niet, dan naar het klembord, en lukt
  ook dat niet, dan komt de tekst in een veld om zelf te selecteren. De knop
  is een spookknop: de primaire knop op dat scherm blijft die van de
  weekendkaart.
- **De kleuren in de puntenuitleg.** `kleurPunten()` maakt van `<b>5</b>`,
  `<b>3</b>` en `<b>1</b>` een blokje met de klasse `v5`, `v3` of `v1`, de
  kleuren van de punten op het racescherm. Na `T()`, dus ook in het Engels. Op
  het beginscherm, de stand en de poulepagina. Het blokje staat op `--paneel`
  met een rand in de eigen kleur: op een tint van die kleur over het grijs van
  de uitleg haalden groen en geel in licht de 4.5:1 niet
  (`test/toegankelijkheid.test.mjs`).

**Tests.** `test/groepsapp.test.mjs` (22): de kleuren (drie, gelijk aan het
racescherm, ook in het Engels en op de poulepagina), de medailles bij een
gedeelde plek, de stijger (gelijk gestegen, niet na het eerste weekend, niet
als niemand steeg), de seizoensregel als laatste, het blok boven de
weekendkaart en alleen in je eentje, delen met en zonder deelmenu, en het
bericht in het Engels. `test/uitslag-delen.test.mjs` verwacht de nieuwe kop en
de medaille. Tien mutanten, alle gevangen (de plek van het blok pas nadat de
test tegen de weekendkaart meet in plaats van tegen de kalender).

---

## Het weekendpodium (12 oktober)

Danny: "de weekend winnaar zie ik goed als de story komt enz. Maar ik vind het
nog wat laag in zichtbaarheid. Als ik op een weekend druk die bijvoorbeeld
helemaal klaar is zie ik weinig bragging rights." De weekendwinnaar stond in
`weekendVoet()`, onderaan het racescherm, onder je hele voorspelling.

- **`weekendPodium(r)`** staat in `raceDetailKop()`, onder de jokerregel en
  boven de tabbladen: het hoort bij het hele weekend, niet bij één sessie. Het
  verschijnt zodra het weekend voorbij is (`weekendVoorbij`) en de poule meer
  dan één speler heeft. De kop is de winnaar (of "Jij wint dit weekend", "Jij
  deelt de winst"), met zijn punten van het weekend. Daaronder drie treden in
  de volgorde twee, een, drie, de eerste het hoogst en in het accent. Sta je
  er niet op, dan een regel met je plek ("Jij werd 4e van 4, met 0 punten.");
  sta je erop, dan "jij" op je trede. Als laatste de grootste stijger
  (`grootsteStijger`, uit het groepsapp-bericht).
- **`podiumTreden(r)`** volgt dezelfde regel als `weekendWinnaars()`: wie niets
  inleverde staat er niet op, ook niet met een automatisch ingevulde lijst, en
  telt ook niet mee in "van n". Gelijke punten delen een trede
  (`gedeeldePlekken`), dus na twee keer eerste komt de derde trede.
- **`weekendVoet()`** laat de winnaar weg zodra er een podium staat; de knoppen
  (Speel het weekend af, Deel de uitslag) blijven onderaan. Tijdens een lopend
  weekend staat de winnaar daar nog zoals voorheen.

**Tests.** `test/weekendpodium.test.mjs` (24): bovenaan en op een telefoon in
beeld, de kop, de volgorde en hoogte van de treden, naam en punten per trede,
wie niets inleverde (ook in een poule van drie waar anders een trede vrij
was), je plek, de stijger, geen dubbele winnaar onderaan, jij op het podium,
jij wint, gedeeld eerste, niet na alleen de kwalificatie, niet in je eentje,
en in het Engels. Dertien mutanten, alle gevangen (die met wie niets
inleverde pas na de poule van drie).

---

## Gevonden worden op "race prediction game" (12 oktober)

Danny zag in het AI-antwoord van Google op "race predicting game" F1 Predict,
P1Predict en de MyPaddock Race Predictor van Red Bull, en niet Predict the
Race; op "predicttherace" aan elkaar wel. De site zelf was al in orde (de
Engelse voorpagina heet "Free F1 prediction game for friends", x-default is
Engels, er is een vergelijking). Zulke antwoorden putten uit pagina's die al
hoog staan en elders genoemd worden, en het domein is een paar weken oud.

Op de site:

- De vergelijking heet nu "Best F1 prediction games 2026" (kop "The best F1
  prediction games of 2026, compared"), in het Nederlands "Beste
  F1-poule-apps van 2026". Het adres is gebleven, zodat wat al geïndexeerd
  is blijft werken. `test/site.test.mjs` eist dat het jaar in titel en kop
  het jaar van `gecontroleerd` is: wie de andere apps opnieuw controleert,
  werkt de titel mee bij.
- "race prediction game" staat in de korte samenvatting van de Engelse
  vergelijking ("also called race prediction games", ook als feit in
  `test/site.test.mjs`) en in de ondertitel van de Engelse voorpagina ("The
  free F1 race prediction game").

Wat alleen Danny kan doen, en wat het meeste uitmaakt: genoemd worden. De app
op AlternativeTo zetten (als alternatief voor F1 Predict en F1 Fantasy), een
lancering op Product Hunt, F1-subreddits en Discords waar dat mag (r/formula1
is streng met zelfpromotie), schrijvers van "best F1 prediction games"-lijstjes
mailen, Bing Webmaster Tools (ChatGPT en Copilot zoeken via Bing; IndexNow
meldt nieuwe pagina's al), en in Search Console nakijken of de Engelse
pagina's geïndexeerd zijn.

**Tests.** Twee checks in `test/site.test.mjs` (het jaar, het zinsdeel), twee
mutanten, allebei gevangen.

---

## Trekken om te verversen (12 oktober)

Danny: "Maak een pull to refresh. Ik moet nu steeds de app opnieuw afsluiten
en openen voor een refresh." De app op het beginscherm heeft geen adresbalk;
een telefoon houdt hem op de achtergrond open, en dan zie je bij terugkomen de
stand van uren geleden.

- **Het gebaar** (bij `verversNaDeadline()` in de app): `touchstart`,
  `touchmove` en `touchend` op het document, passief. Het begint alleen als
  de app als app draait (`alGeinstalleerd()`), er een poule en een speler
  zijn, de pagina en elk vak onder je vinger bovenaan staan (`bovenaan()`),
  en er geen venster (`[role="dialog"]`) of invulscherm (`#opslaan`) open is.
  In Safari en Chrome trekt de browser zelf al; daar doet de app niets, anders
  verversen er twee tegelijk. De trekker (`#trekker`, buiten `#app`, zodat
  `render()` hem niet weghaalt) komt half zo ver mee als je vinger, tot 96
  pixels; vanaf 64 ververst loslaten. Een paar pixels trillen of opzij breekt
  het gebaar niet af; omhoog of duidelijk opzij wel.
- **Verversen** (`verversPoule()`): eerst een HEAD-verzoek naar de app zelf
  (`versieOnline()`, de ETag of Last-Modified). Is die anders dan bij het
  starten (`appVersie`), dan `location.reload()`: er staat een nieuwe versie
  online, en `herstelScherm()` brengt je terug waar je was. Anders `laad()`,
  de open race opnieuw koppelen aan de nieuwe gegevens (`S.race`; zonder dat
  staat er na verversen de oude uitslag) en `render()`. Is er intussen een
  venster of het invulscherm opengegaan, dan niet tekenen.
- **Terugkomen**: bij `visibilitychange` naar zichtbaar, als `S.geladenOp`
  ouder is dan een minuut, hetzelfde `verversPoule()`.

**Tests.** `test/verversen.test.mjs` (16), met nagemaakte TouchEvents en een
nagemaakte ETag: een kort stukje ververst niet, ver genoeg wel (een nieuwe
speler uit de nabootsing staat daarna in de stand), niet gescrold, een open
race krijgt de nieuwe uitslag, niet met het deelplaatje open, niet op het
invulscherm (je keuze blijft staan), terugkomen na een minuut wel en meteen
niet, een nieuwe versie herlaadt en daarna niet nog eens, en in de browser
niets. Twaalf mutanten, alle gevangen (die met het venster pas nadat de test
na het openen weer naar boven scrolt).

---

## De app in zeven talen (12 oktober)

Danny (10 oktober): "Let op dat ik niet perse op Nederland focus maar wereld
wijd." Op de routekaart stond "de app zelf in meer talen dan NL en EN". Nu:
Nederlands, Engels, Duits, Frans, Spaans, Italiaans en Portugees (Braziliaans,
net als de site).

**Hoe het werkt** (bij `TALEN` in de app):

- `TALEN` noemt de zeven talen, elk met zijn naam in die taal en zijn
  `streek` (de locale voor datums: `de-DE`, `pt-BR` enzovoort).
  `scripts/maak-site.mjs` (llms.txt) en twee tests (`geo`, `vergelijking`)
  lezen de talen van de app uit die tabel; voorheen uit een regel in
  `beginTaal()`.
- Nederlands is de brontaal (de sleutels van `T()`), Engels staat in `ENGELS`
  in de app. De andere vijf staan elk in `app/talen/<code>.json`: dezelfde
  Nederlandse zinnen als sleutel, de vertaling als waarde. `laadTaal()` haalt
  er een op als iemand die taal kiest of de browser hem vraagt, vóór het eerste
  scherm (bovenaan "Start"). Lukt dat niet, dan Engels.
- `T()` zoekt eerst in de gekozen taal, dan in het Engels, dan Nederlands: een
  zin die nog niet in een taalbestand staat wordt Engels.
- `beginTaal()` loopt de voorkeuren van de browser af en neemt de eerste taal
  die de app kent; geen enkele, dan Engels.
- Het beginscherm heeft een taalmenu (`#taalknop` met de code van nu, en
  `#taalmenu` met de zeven talen als `menuitemradio`); Profiel heeft zeven
  knoppen (`taalBlok()`). `zetTaal()` is async: eerst laden, dan wisselen.
- `rang()` schrijft een plek per taal (4e, 4th, 4., 1er/4e, 4.º, 4º), `streek()`
  komt uit `TALEN`, de link naar de voorpagina gaat naar `../<taal>/` (de
  voorpagina bestaat in alle zeven), de privacyverklaring naar het Engels voor
  alles behalve Nederlands.
- De herinneringen (`scripts/herinneringen.mjs`, `WOORDEN`) hebben de zeven
  zinnetjes nu in alle zeven talen; een onbekende waarde blijft Nederlands.

**De vertalingen** zijn gemaakt in dezelfde termen als de voorpagina in die
taal: Tipprunde en tippen (de), ligue en pronostics met "vous" (fr), liga en
predicciones (es), lega en pronostici (it), bolão en palpites met "você" (pt).
Geen gedachtestreepjes. Een nieuwe zin in de app hoort in alle vijf bestanden
te komen; `test/talen.test.mjs` zakt anders ("elke zin uit de app staat erin").

**Op de site**: de FAQ "In welke talen is de app er?" in alle zeven talen, de
vergelijking ("Een andere taal" en de korte samenvatting) en llms.txt zeggen nu
dat de app er in zeven talen is.

**Nog niet**: de mails van Supabase (één sjabloon voor iedereen, Engels). Op
de routekaart. De plaatjes van de app op de voorpagina zijn er sinds 13
oktober in alle zeven talen (hieronder).

**Tests.** `test/talen.test.mjs` (79): elk taalbestand volledig en zonder
extra's, dezelfde plaatshouders en tags, geen kopie van het Engels, geen
gedachtestreepjes; de browserkeuze (ook de tweede voorkeur, en Engels als er
geen past); het taalmenu (zeven talen elk in zijn eigen taal, de huidige
aangevinkt, ernaast tikken sluit); Duits kiezen onder Profiel, ook na
herladen, met Duitse weekdagen en de Duitse voorpagina; elke taal op het
beginscherm uit zijn eigen bestand; een ontbrekende zin wordt Engels; een
taalbestand dat niet laadt geeft Engels en een melding.
`test/weekendpodium.test.mjs`: "Du wurdest 4. von 4" in het Duits.
`test/herinneringen.test.mjs`: de melding in het Duits en in de vier andere
talen. Twaalf mutanten, alle gevangen.

---

## De schermafdrukken in elke taal (13 oktober)

De voorpagina in het Duits, Frans, Spaans, Italiaans en Portugees toonde de app
in het Engels (`schermen: 'en'` in `site/teksten.mjs`). Nu de app die talen
spreekt, toont elke voorpagina de app in zijn eigen taal.

- `scripts/maak-beelden.mjs` loopt alle zeven talen af, elk met een poulenaam
  in die taal (`POULENAAM`: Freitagsrunde, La ligue du vendredi, Bolão da
  sexta-feira enzovoort). Drie schermen (races, uitslag, stand), licht en
  donker: 42 plaatjes van 390×844, samen anderhalve MB. De deelplaatjes
  (`site/og/`) zijn opnieuw gemaakt, met de telefoon in de eigen taal.
- De uitslag begint bij de score, niet bovenaan: bij een afgelopen race staat
  daar sinds PR #209 het weekendpodium, en dan viel de score onder de rand.
- `schermen` is weg uit `site/teksten.mjs`; de generator neemt de taalcode.
- De JSON-LD van de app (`WebApplication`) zei `inLanguage: ['nl', 'en']`.
  Dat zijn nu de zeven talen uit `TALEN` in de app.

Draai `node scripts/maak-beelden.mjs` opnieuw als de app er anders uit gaat
zien, en daarna `node scripts/maak-site.mjs`.

**Tests.** `test/beelden.test.mjs` (101): elk van de 42 plaatjes bestaat en is
390×844, en per scherm en thema zijn de zeven talen zeven verschillende
plaatjes. `test/site.test.mjs` (545): elke voorpagina toont zes
schermafdrukken (drie schermen, licht en donker), alle zes in zijn eigen taal,
ook in de JSON-LD; en de JSON-LD noemt de talen van de app. Zes mutanten, alle
gevangen (die met alleen lichte plaatjes pas nadat de controle alleen nog naar
`src` en `srcset` kijkt; de JSON-LD noemt de donkere ook).

---

## De racepagina's in zeven talen (13 oktober)

Punt 2 van het plan na de zeven talen in de app: de racepagina's (de laatste
zeven races van 2026 en het overzicht) bestonden alleen in NL en EN. Nu in alle
zeven talen van de voorpagina, op een eigen pad per taal: `de/rennen/`,
`fr/courses/`, `es/carreras/`, `it/gare/`, `pt/corridas/` (met daaronder
`2026/<slug>/`, dezelfde slug als in NL en EN).

**Hoe het werkt.**

- `site/races.mjs`: per race in `RACES` voor elke taal de naam, de korte naam,
  de plaats en `in` (de plaats met zijn voorzetsel: "ad Austin", "na Cidade do
  México", "à Lusail"). `RACE_TEKST` heeft de teksten per taal, met een eigen
  `tijdzone`: Europe/Berlin, Europe/Paris, Europe/Madrid, Europe/Rome en
  America/Sao_Paulo (Braziliaans Portugees, net als de site). De tabel heeft
  dan naast UTC een kolom met de tijd van dat land, en de tekst noemt die tijd.
  Engels blijft alleen UTC.
- `scripts/racepaginas.mjs`: `RACE_TALEN` (de talen met teksten, in de volgorde
  van de voorpagina), `RACE_IDS` (de ankers per taal; safety-cars en pole
  overal hetzelfde) en `lokaleZone()`. De link naar de tabel van alle circuits
  in de gids over de puntentelling staat er alleen in een taal waarin die gids
  er is; zodra de gidsen vertaald zijn, komt hij vanzelf.
- `site/paginas.mjs`: `PAGINA_UI` (kruimelpad, menu, auteursregel, voet) in de
  vijf talen.
- Het hoofdmenu op de voorpagina vraagt minstens twee pagina's in die taal
  (`hoofdmenu(..., minstens)`). Met alleen de racepagina's houdt de Duitse
  voorpagina de sprongen (So funktioniert es, Punkte, Fragen); het overzicht
  van de races staat in de voet. Op de racepagina's zelf staat het menu wel.
- llms.txt noemt bij elke racepagina alle talen, en bij de talen van de site
  "the race pages in" de zeven.

**De woorden** zijn die van de voorpagina en de app in die taal: tippen en
Tipprunde met "du" (de), pronostics en ligue met "vous" (fr), predicción en
liga met "tú" (es), pronostico en lega (it), palpite en bolão met "você" (pt).
Polesetter, poleman, "quem larga na pole". Een moedertaalspreker die meeleest
blijft welkom (zoekplan SEO fase 5); de zinnen staan allemaal in
`site/races.mjs`.

**Tests.** `test/racepaginas.test.mjs` (29): alle zeven talen, elk pad, de
tijden per taal opnieuw uitgerekend in de eigen tijdzone, de vraag boven de
tijden per taal, de getallen in de teksten over safety cars en de polesitter
per taal, geen plekhouder op een pagina, het overzicht en de links ernaartoe
per taal, de sprongen op een voorpagina zonder gidsen, en in de kopie (met
pole en vrije trainingen) alle zeven in de browser: contrast en 360 pixels.
`test/antwoordvorm.test.mjs` kent nu ook de verwijswoorden in de vijf talen.
Acht mutanten, alle gevangen.

**Volgende stap**: de gidsen (organiseren, puntentelling, excel) in DE, FR, ES,
IT en PT.

---

## De gidsen organiseren en puntentelling in zeven talen (13 oktober)

Het vervolg op de racepagina's: de twee gidsen die het zoekplan eerst noemt
(SEO fase 5: "vertaal dan eerst organiseren en puntentelling, daarna excel")
staan nu ook in het Duits, Frans, Spaans, Italiaans en Portugees.

| taal | organiseren | puntentelling |
|---|---|---|
| DE | `/de/f1-tippspiel-organisieren/` | `/de/f1-tippspiel-punktesystem/` |
| FR | `/fr/organiser-pronostics-f1/` | `/fr/bareme-pronostics-f1/` |
| ES | `/es/organizar-porra-f1/` | `/es/puntuacion-porra-f1/` |
| IT | `/it/organizzare-pronostici-f1/` | `/it/punteggio-pronostici-f1/` |
| PT | `/pt/organizar-bolao-f1/` | `/pt/pontuacao-bolao-f1/` |

- **Teksten** in `site/paginas.mjs`, naar het Engels en met de woorden van de
  voorpagina en de app in die taal: Tippspiel en Tipprunde (de), pronostics en
  ligue (fr), porra en liga (es), pronostici en lega (it), bolão (pt); de
  niveaus (Einfach, Classique, Sencillo, Semplice, Simples enzovoort); Joker,
  jolly, comodín, coringa; "gegen den Strom", "à contre-courant",
  "a contracorriente", "controcorrente", "contra a maré". De eerste kop van
  organiseren is in elke taal de vraag die al in `site/vragen.mjs` stond uit de
  zoekresultaten ("Wie erstellt man ein F1-Tippspiel?", "¿Cómo se hace una
  porra de F1?" enzovoort), nu beantwoord.
- **Alles wat over de app gaat** komt uit de app, net als in NL en EN: de
  punten, de jokers, de uren, het rekenvoorbeeld, de tabel bij contrair
  voorspellen, de safety cars per circuit.
- **Tabellen op een telefoon**: een paar koppen zijn korter dan in het Engels
  (Prévu, Predicho, Previsto, Palpite; GP in plaats van "courses"), en
  "Fortgeschritten" heeft in de tabel een zacht afbreekstreepje. Anders pasten
  ze niet op 360 pixels.
- **Menu**: elke voorpagina heeft nu het menu met de gidsen en de races, in
  plaats van de sprongen naar de blokken. De teasers naar de gidsen staan onder
  de stappen en onder de puntentabel, net als in NL en EN.
- **Racepagina's**: de link naar de tabel van alle circuits staat er nu in alle
  zeven talen, want de gids over de puntentelling bestaat in alle zeven.
- **`site/vragen.mjs`**: de vragen van de voorpagina en de twee gidsen in de
  vijf talen (205 regels erbij).
- **llms.txt** noemt per groep pagina's de talen: de twee gidsen in zeven, de
  excel-gids, de vergelijking en de about-pagina in NL en EN.

**Nog niet**: de excel-gids in de vijf talen. De formules verschillen per taal
(Excel vertaalt de functienamen, en `;` of `,` hangt af van de landinstelling);
dat wil per taal nagegaan worden voordat hij online gaat. Een moedertaalspreker
die meeleest blijft welkom, ook voor deze twee gidsen.

**Tests.** `test/site.test.mjs` (1080) keurt de tien nieuwe pagina's net als
de Nederlandse en Engelse, met per taal de getallen uit de app die erin moeten
staan. `test/vragen.test.mjs`, `test/antwoordvorm.test.mjs` (690) en
`test/hoofdmenu.test.mjs` gaan nu over alle zeven talen. `test/geo.test.mjs`
kijkt of llms.txt per losse pagina de goede talen noemt.

---

## Premium, stap 1: het eigen profiel van een poule (13 oktober)

Punt 3 van het plan (ROUTEKAART, premium): een poule kan een eigen logo, een
eigen kleur en een sponsorregel met link krijgen. Danny zet premium met de hand
aan in het beheer; betalen komt in stap 2. **Na het mergen moet `schema.sql`
één keer opnieuw in Supabase** (BEDIENING §19): dat maakt de kolommen, de
regels en de bucket `poulelogo`.

**Database** (`schema.sql`):

- `pools` krijgt `premium_tot`, `merk_kleur`, `merk_logo`, `sponsor_tekst` en
  `sponsor_url`, met checks: een kleur is `#rrggbb`, een link is `https://`
  zonder spaties, haakjes of aanhalingstekens en hoort bij een tekst, de tekst
  is 1 tot 80 tekens, het logo staat in `<poule-id>/` en is png, jpg of webp.
- `pools_profiel_bewaken()` (trigger, alleen voor anon en authenticated):
  `premium_tot` zet alleen het beheer; een logo, kleur of sponsorregel zetten
  alleen als premium loopt; leegmaken altijd.
- `beheer_poule_bijwerken` kent `premium_tot` (een datum, of leeg voor uit).
- De bucket `poulelogo` (openbaar, 200 kB, png/jpeg/webp) en vier policies op
  `storage.objects`: zetten, vervangen, weghalen en lezen alleen in de map van
  een poule waar je poulebaas van bent en die premium heeft
  (`mag_logo_zetten()`). Lezen ook niet voor iedereen: de mappen zijn ids van
  poules, en met een id kom je een poule binnen. Het logo zelf is te zien via
  de openbare link. Dit blok draait alleen als er een schema `storage` is; in
  de tests is dat de nabootsing in `test/auth-nabootsing.sql`.

**App**:

- `premiumActief()`, `logoUrl()`, `merkKleur()`, `sponsorRegel()`: alles wat
  je ziet hangt aan "premium loopt". Daarna is de poule weer gewoon.
- De kop: het logo voor de naam, "mogelijk gemaakt door" met de link
  (`rel="sponsored noopener"`, nieuw venster) eronder, en de baan bovenaan in
  de kleur. "Wie ben jij?" na een uitnodiging: het logo, de naam en de
  sponsor. Het deelplaatje: de schuine strepen in de kleur en het logo met de
  sponsor onderaan (het logo met CORS, anders kan het plaatje niet worden
  opgeslagen). De kleur nooit op tekst, om het contrast.
- Onder Poule, voor de poulebaas: zonder premium een regel wat het is, met
  het contactadres; met premium het blok "eigen profiel" (logo, kleur,
  sponsorregel, link, voorbeeld, opslaan en weghalen). Het vorige logo wordt
  weggehaald als er een nieuw komt.
- 19 nieuwe zinnen, in alle zeven talen.

**Beheer**: bij een poule "Premium tot en met" (een datum; leeg is uit), en
"premium" achter de naam in de lijst.

**Nabootsing** (`test/nabootsing-supabase.mjs`): de opslag (`storage.from()`
met `upload`, `remove`, `getPublicUrl`, met dezelfde regels), de trigger en
checks op `pools`, en `premium_tot` in de beheerfunctie.

**Tests.** `test/premium.test.sql` (16 stappen) en `test/premium.test.mjs`
(24), `test/beheer.test.mjs` met premium aan en uit. De CI draait de nieuwe
SQL-test als eigen stap.

**Nog niet** (stap 2): betalen via Paddle of Lemon Squeezy, met een webhook die
`premium_tot` zet. Daarvoor eerst een KvK-inschrijving, voorwaarden en een
aanvulling op de privacyverklaring (een logo en een sponsorregel zijn geen
persoonsgegevens, maar betalen wel).

## Premium-datum verdween na Opslaan (13 oktober)

Danny zette in het beheer een datum bij "Premium tot en met", tikte Opslaan
en de datum was weer weg. Oorzaak: `schema.sql` was na PR #216 nog niet
opnieuw in Supabase geladen (nagekeken: `pools` had geen `premium_tot`). De
oude `beheer_poule_bijwerken` slaat een onbekende sleutel stil over.

- **Beheer**: na Opslaan met een datum kijkt het of de poule die datum
  terugstuurt. Zo niet: een rode regel "De rest is opgeslagen, maar premium
  staat nog niet in de database. Laad schema.sql opnieuw ..." (BEDIENING §19).
- **Fouten bleven onzichtbaar**: `doe()` zette de fout, maar `laadAlles()`
  wiste hem daarna weer. Nu houdt `doe()` de fout van de wijziging vast en
  zet hem terug na het opnieuw laden. Dat gold voor elke wijziging in het
  beheer, niet alleen premium.
- **Datumveld**: op de iPhone was het veld breder dan de kaart. Nu
  `appearance:none`, `min-width:0`, `max-width:100%` en de tekst links.
  Chromium tekent dat niet na, dus de test (op 360 px binnen de kaart) is
  alleen een vangnet.
- **Nabootsing**: `globalThis.__zonderPremium` laat `beheer_poule_bijwerken`
  doen als een database van voor premium.
- **Test**: `test/beheer.test.mjs` (73). Mutanten: zonder de controle en met
  de oude `doe()` faalt de nieuwe check.

## De excel-gids in alle zeven talen (13 oktober)

De laatste gids die nog alleen NL en EN was (ROUTEKAART, meer talen). Nieuwe
pagina's: `de/f1-tippspiel-excel`, `fr/pronostics-f1-excel`,
`es/porra-f1-excel`, `it/pronostici-f1-excel` en `pt/bolao-f1-excel`. Elke
voorpagina heeft nu ook de teaser bij de punten.

- **De formule per taal.** Excel vertaalt de functienamen, dus
  `scripts/maak-site.mjs` maakt `{formule}` per taal uit `EXCEL_NAMEN`: ALS,
  IF, WENN, SI, SE; in het Italiaans heet ABS ASS, in het Portugees MAX
  MÁXIMO; alleen Engels scheidt met komma's. De getallen komen zoals altijd uit
  `scoreLijst()`. `{formuleNL}` en `{formuleEN}` blijven bestaan.
- **Wereldwijd**: elke taal noemt wat te doen als Excel de punt als
  decimaalteken gebruikt (Spaans noemt Mexico), en de FAQ zegt dat Google
  Sheets de Engelse namen altijd begrijpt.
- **Rangorde** heet RANG, RANG, JERARQUIA, RANGO en ORDEM; de som SUMME,
  SOMME, SUMA, SOMMA en SOMA.
- `site/vragen.mjs`: de koppen en FAQ's van de gids in de vijf talen.
- llms.txt noemt de excel-gids nu bij de gidsen in zeven talen.
- De tabel met kolommen paste in het Frans en Italiaans niet op 360 pixels:
  kortere cellen.

**Tests.** `test/site.test.mjs`: per taal de formule letterlijk (FEITEN) en de
rekencheck vertaalt WENN, SI, SE, ASS en MÁXIMO terug naar het Engels en legt
de formule voor elke voorspelde plek en elke uitslag naast de app.

## Een groot logo maakt de app zelf kleiner (13 oktober)

Danny: "200 kB is misschien wat weinig?" Voor wat je ziet niet (het logo staat
hoogstens 64 pixels groot in de app en 44 hoog op het deelplaatje), maar een
foto van een telefoon is al snel een paar MB. Die werd geweigerd.

- **App** (`verkleinLogo()`): een plaatje dat groter is dan 512 pixels,
  zwaarder dan 200 kB of geen png, jpg of webp (een iPhone-foto) tekent de app
  op een canvas van hoogstens 512 pixels en slaat het op als webp; maakt de
  browser geen webp, dan png, en anders jpg op wit. Past het nog niet, dan
  384 en 256 pixels. Een kleine png, jpg of webp gaat zoals hij is. Wat de
  browser niet kan lezen: "De app kan dit plaatje niet lezen."
- Het bestandsveld accepteert nu elk plaatje (`image/*`). De bucket blijft
  op 200 kB en png, jpeg of webp: dat is de grens die de database bewaakt, en
  de app komt daar nu altijd onder.
- **Controletabel** onderaan schema.sql: een regel "premium: kolommen,
  bewaking en logo-opslag" (de vijf kolommen, de trigger en de vier regels op
  `storage.objects`).
- Twee teksten anders in alle zeven talen (het label en de foutmelding); de
  melding over 200 kB en "moet een png, jpg of webp zijn" zijn weg.

**Tests.** `test/premium.test.mjs` (26): een bestand dat geen plaatje is,
en een foto van 2400 bij 1600 die als webp van 512 bij 341 onder 200 kB in de
opslag komt. `test/premium.test.sql` en `test/controle.test.sql`: de nieuwe
regel zegt ok, en ziet een ontbrekende trigger of opslagregel. Mutanten: zonder
verkleinen en met 1024 pixels faalt de check.

## Premium ook zichtbaar op een telefoon, in de story en de uitnodiging (13 oktober)

Danny: "ik zie er echt helemaal niks van. Met delen niet enz." De gegevens
stonden goed in de database (premium tot 14 oktober, kleur, logo, sponsor),
maar:

- **Op een telefoon** staat `.kop` uit, en juist daar stonden het logo en de
  sponsorregel. Alleen de baan van 5 pixels in de kleur was te zien. De tests
  draaiden op 1280 pixels breed. Nu: het logo van de poule in de bovenbalk op
  de plek van de P (`.merk .poulelogo.klein`, `.blok.metlogo` verborgen) en
  een `.sponsorbalk` onder de baan. Vanaf 960 pixels niet, want daar staan ze
  in de kop.
- **De story** (9:16) had geen logo en geen sponsor, en de strepen linksonder
  bleven rood. Nu `deelMerk()` rechtsonder (logo 110 hoog, "mogelijk gemaakt
  door" en de sponsor groot) en de strepen in `d.strepen`.
- **Het bericht**: logo 60 in plaats van 44 hoog, met "mogelijk gemaakt door"
  boven de naam; de inhoud stopt 30 pixels eerder (`d.voet`), de voet zelf
  staat op `d.onder`.
- **De uitnodiging** (`uitnodigingsTekst`) krijgt een regel "mogelijk gemaakt
  door ..." (ROUTEKAART: "in de kop, op het deelplaatje en in de uitnodiging").

Het plan (ROUTEKAART, premium stap 1) is daarmee helemaal: logo, kleur,
sponsorregel met link; in de kop (breed en telefoon), bij "Wie ben jij?", in de
uitnodiging en op beide deelplaatjes; afgedwongen in schema.sql; logo's in
Storage met een grens; met de hand aan te zetten in het beheer. Stap 2
(betalen) wacht op Danny.

Niet na te gaan vanuit hier: of Supabase Storage het logo met CORS geeft (de
proxy laat de container niet bij supabase.co). Zonder CORS staat het logo niet
op het deelplaatje (de rest wel); in de app zelf wel.

**Tests.** `test/premium.test.mjs` (31): telefoon en breed scherm, de
uitnodiging, de story. Vier mutanten gevangen (geen logo in de story, rode
strepen, geen sponsorbalk, geen sponsor in de uitnodiging).

## Premium uitbreiden, deel 1: teams binnen een poule (13 oktober)

Danny vond logo, kleur en sponsor "leuk, maar niet zo interessant" en wil
alles uit het voorstel: teams, eigen vragen, tussenklassementen met prijzen,
een seizoensoverzicht (gratis) en een paar kleine dingen. Het plan staat in de
ROUTEKAART onder premium; dit is het eerste.

**Database** (`schema.sql`):
- `pool_teams` (id, pool_id, naam 1 tot 30 tekens, uniek per poule zonder op
  hoofdletters te letten) en `pool_members.team_id` (on delete set null).
- Geen policy en geen grant op `pool_teams`, en `team_id` staat niet in de
  grant op pool_members: alles gaat via `poule_team_opslaan(pool, team, naam)`
  (poulebaas, premium, hoogstens 20), `poule_team_weghalen(team)` (poulebaas,
  ook na premium) en `poule_team_kiezen(speler, team)` (je eigen speler, of de
  poulebaas voor iedereen; een team alleen met premium en uit deze poule; geen
  team altijd).
- `poule_ophalen` geeft `teams` en per lid `team_id`.
- De controletabel: de premiumregel zegt "TEAMS ONTBREKEN" als pool_teams of
  de functies er niet zijn. reset.sql gooit pool_teams weg.

**App**: `teamsBlok()` onder Poule (poulebaas: maken, hernoemen, weghalen, wie
zit waar), `mijnTeamBlok()` onder Profiel, `teamStand()` onder de stand
(gemiddeld per speler, gelijke plek bij gelijk gemiddelde, teams zonder
spelers niet). Alles alleen als `premiumActief()`. De uitleg voor een poulebaas
zonder premium noemt nu eerst de teams. 15 teksten in zeven talen.

**Nabootsing**: `pool_teams` en de drie functies met dezelfde regels.

**Tests.** `test/teams.test.sql` (22, eigen CI-stap) en `test/teams.test.mjs`
(17). Mutanten: vijf in de app (totaal in plaats van gemiddelde, zonder
premium, lege teams, plek zonder gelijkspel, beheer voor iedereen) en drie in
de database (zonder premium, kiezen voor een ander, team uit een andere
poule), allemaal gevangen.

**Na het mergen:** schema.sql opnieuw laden in Supabase.

## Premium uitbreiden, deel 2: eigen vragen van de poulebaas (13 oktober)

**Database** (`schema.sql`):
- `pool_eigen_vragen` (pool, race, vraag 3 tot 120 tekens, opties 2 tot 6,
  uitkomst een van de opties of leeg) en `pool_eigen_antwoorden` (vraag,
  speler, keuze). De foreign key naar pool_members staat bij de andere
  (`pool_eigen_antwoorden_member_fk`), omdat member_id in een oude database
  pas later een sleutel wordt.
- Geen policy en geen grant; alles via `eigen_vraag_opslaan` (poulebaas,
  premium, voor de start, hoogstens 3, antwoorden aanpassen laat vervallen
  antwoorden weg), `eigen_vraag_weghalen` (poulebaas), `eigen_vraag_uitkomst`
  (poulebaas, na de start, een van de opties) en `eigen_antwoord_geven` (je
  eigen speler, voor de start, een van de opties, leeg haalt weg).
  `eigen_vraag_open(race)` is de deadline: de start van de race.
- `poule_ophalen` geeft `eigenvragen` en `eigenantwoorden` (van medespelers
  pas na de start). De controletabel meldt "EIGEN VRAGEN ONTBREKEN".

**App**: `eigenVragenBlok()` boven de tabbladen op het racescherm (kiezen;
na de start je antwoord, de telling per antwoord en voor de poulebaas de
uitkomst; het formulier voor de poulebaas met premium). `eigenPunten()` telt
in `scoreWeekend()`, dus overal waar weekendpunten staan, en onder de joker.
`EIGEN_PUNTEN = 10`. Een speler die alleen een eigen vraag beantwoordde krijgt
een rij in S.preds (bouwPreds). Wat je intikt blijft staan als het niet lukt.
14 teksten in zeven talen.

**Tests.** `test/eigen-vragen.test.sql` (28, eigen CI-stap) en
`test/eigen-vragen.test.mjs` (17). Mutanten: vijf in de app (geen punten,
joker niet over de eigen vraag, formulier zonder premium, invoer kwijt na een
fout, geen rij voor wie alleen een eigen vraag beantwoordde) en drie in de
database (antwoord na de start, geen geheim, uitkomst voor de start), allemaal
gevangen.

**Na het mergen:** schema.sql opnieuw laden in Supabase.

## Premium uitbreiden, deel 3: tussenklassementen met prijzen (13 oktober)

**Database** (`schema.sql`): `pool_periodes` (pool, seizoen, naam 1 tot 40,
van_ronde en tot_ronde 1 tot 40, prijs hoogstens 80 tekens of leeg). Geen
policy en geen grant; via `periode_opslaan` (poulebaas, premium, hoogstens 10
per seizoen) en `periode_weghalen` (poulebaas, ook na premium).
`poule_ophalen` geeft `periodes`. De controletabel meldt
"TUSSENKLASSEMENTEN ONTBREKEN".

**App**: `periodesBlok()` onder de stand (per periode van het bekeken seizoen:
nog niet begonnen, bezig met de top 3 en jezelf, of afgelopen met de winnaar
en de prijs; afgelopen is: elke race van de periode heeft een uitslag of is
afgelast). `periodeStand()` telt `scoreWeekend()` over alleen die rondes, dus
met eigen vragen en jokers. `periodesBeheer()` onder Poule voor de poulebaas
(naam, van, tot en met, prijs). De uitleg voor een poulebaas zonder premium
noemt nu teams, eigen vragen en tussenklassementen. 18 teksten in zeven talen.

**Tests.** `test/periodes.test.sql` (17, eigen CI-stap) en
`test/periodes.test.mjs` (15). Mutanten: vier in de app (alle rondes in
plaats van de periode, afgelopen na één race, één winnaar bij gelijkspel,
zonder premium) en drie in de database (zonder premium, meer dan 10,
weghalen door een speler), allemaal gevangen.

**Na het mergen:** schema.sql opnieuw laden in Supabase.

## Het seizoen als verhaal (Wrapped), gratis (13 oktober)

**App.** `speelVerhaal()` is opgesplitst: het afspelen (balkjes, tikken,
vasthouden, pijltjes, Escape) zit nu in `speelReeks({ dias, label, naSluiten,
knoop })`, en het weekend en het seizoen gebruiken het allebei.
`seizoenOverzicht(id)` rekent over het bekeken seizoen: punten (uit
`standRijen()`, dus met de seizoensvragen), plek, weekenden ingeleverd,
gemiddelde, beste weekend (bij gelijkspel het eerste), precies goed, P1 goed,
de coureur die je het vaakst precies goed had (bij gelijkspel op naam), en
weekendzeges. `seizoenDias()` maakt de schermen, `speelSeizoen()` speelt ze
af. `seizoenKandidaat()` beslist over vanzelf afspelen: het seizoen dat de
poule speelt, `seizoenKlaar()`, zelf iets ingeleverd, de laatste race minder
dan `SEIZOEN_RECENT` (60 dagen) geleden, nog niet gezien op dit toestel
(`poule:<pool>:<speler>:seizoenverhaal`), en `verhaalAan()`. De knop
(`seizoenVerhaalKnop()`) staat onder de stand en onder "seizoen rond".

**Delen.** `seizoenDelen()` met `voorkeur: 'story'` (nieuw in
`openDeelvenster`: het venster begint dan op de story). De story is
`tekenStorySeizoen()`; Bericht is gewoon `tekenStandplaatje()`. In
`storyCijfers()` wordt een label dat niet in zijn kolom past nu ingekort met
een beletselteken (een lange vertaling liep over de volgende kolom).

**Teksten.** 24 nieuwe, in zeven talen.

**Tests.** `test/seizoen-verhaal.test.mjs` (34). Acht mutanten in de app
(de instelling genegeerd, het laatste weekend als beste, de coureur
omgekeerd, niet één keer, de knop tijdens het seizoen, weekendzeges ook
alleen, 60 dagen genegeerd, het venster niet op de story), allemaal gevangen.

**Geen database-wijziging.**

## Premium uitbreiden, deel 4: de groepsapp en de stand als bestand (13 oktober)

**App.** `groepsappBlok()` onder Poule, na de tussenklassementen, en een knop
"Herinner ze" in de kaart bovenaan (`hero()`), allebei achter
`groepsappHulp()` (de poulebaas, met premium). `herinnerTekst()` gebruikt
`eerstvolgende()` en `nogNietIngevuld()`; `samenvattingTekst()` de
weekendwinnaars, `grootsteStijger()`, `standRijen()`, `teamRijen()` en
`periodeStand()`; `standCsv()` maakt de CSV (BOM, puntkomma behalve in het
Engels, een apostrof voor een cel die met =, +, -, @ begint, tegen formules in
Excel); `standAfdrukken()` zet een `#afdruk` neer, roept `window.print()` en
haalt het weg bij `afterprint` (de print-CSS verbergt de rest). Delen via
`deelTekst()`: `navigator.share`, anders het klembord, anders een tekstveld.

**Geen database.** Er wordt niets opgeslagen en elke speler ziet deze
gegevens al; de premiumgrens staat dus alleen in de app. De premium-uitleg
noemt het nu ("herinneringen en samenvattingen voor de groepsapp, de stand als
bestand"). 19 nieuwe teksten in zeven talen; 'team' mag in het Engels gelijk
blijven (talen.test.mjs).

**Tests.** `test/groepsapp-hulp.test.mjs` (30); `premium.test.mjs` volgt de
nieuwe uitleg. Zeven mutanten in de app (zonder premium, ook voor een speler,
iedereen in de herinnering, geen apostrof, altijd een komma, de afdruk blijft
staan, geen team in de samenvatting), allemaal gevangen.

## Naamgenoot: niet het voorspelspel van een team (16 oktober)

Bij de kwartaalmeting gaf Perplexity op "Wat is Predict the Race?" het
voorspelspel van Oracle Red Bull Racing in hun My Paddock-programma
(docs/zoekplan/meting.md). Nagezocht: My Paddock heeft race-voorspellingen;
dat die ook "Predict the Race" heten, staat niet in de zoekresultaten.

Daarom geen nieuwe FAQ, maar één zin erbij in het bestaande antwoord op "Is
dit een officiële Formule 1-app?" (site/teksten.mjs, zeven talen): het staat
ook los van de voorspelspellen die teams zelf aanbieden, zoals dat van Red
Bull Racing. In llms.txt (scripts/maak-site.mjs) staat het bij de kernfeiten.
Bij de volgende meting kijken of Perplexity de twee nog verwart.

## De coureurs van het nieuwe seizoen (17 oktober)

Bij het nalopen van de voorbereidingen op 2027: de kalender van 2027 stond al
in de database (24 races, 14 maart tot 12 december), maar zonder coureurs.
`voorlopigeLijst()` leende alleen van een eerdere race in hetzelfde seizoen,
dus ronde 1 kreeg niets tot OpenF1 de lijst gaf, rond het eerste weekend. De
seizoensvragen (`seizoenslaagBlok()` pakt de eerste race mét coureurs) gaan bij
de start van dat weekend dicht, dus die waren dan nauwelijks in te vullen.

Nu: `voorlopigeLijst(race, races, vorig)` valt terug op de laatste race van het
vorige seizoen (niet afgelast), en `uitslagen()` in `scripts/sync.mjs` krijgt
dat seizoen mee. Het lenen hing aan `bron` (de race in het verversvenster of de
dagelijkse ronde); dat is eraf, want lenen kost geen verzoek. Een geleende
lijst telt als lijst, dus `lijstKanWachten()` houdt hem niet meer tegen en
`deelnemersUit()` haalt de echte op binnen `VERVERS_VENSTER_DAGEN` (14) voor de
race, zoals bij elke race.

Tests: `kalender-en-coureurs.test.mjs` (vier nieuwe checks) en
`jaarwisseling.test.mjs` (de echte sync: 2027 leent bij de eerste kalender, de
dagelijkse ronde vraagt dan nog niets, en dicht bij ronde 1 vervangt de echte
lijst met een nieuwkomer de geleende). Vier mutanten (alleen met bron, vorig
genegeerd, afgelast niet overgeslagen, vorig niet doorgegeven), allemaal
gevangen. Na het mergen vult de eerstvolgende run van de sync de 24 races van
2027 met de lijst van Abu Dhabi.

## Klassiek met sprint, automatisch invullen standaard aan (17 oktober)

Twee keuzes van Danny bij de voorbereiding op 2027.

**Klassiek krijgt de sprint.** In 2027 zijn er tien sprintweekenden (2026: zes).
Klassiek, de standaard, sloeg die sessies over. Nu staat `sprint_top10` in
`PRESETS.klassiek`. Het weekendmaximum blijft 145 (`weekendSom` telt de sprint
niet mee); eronder staat "Op een sprintweekend komt daar 25 bij". Op de site
staat bij Klassiek "plus sprint" (`extraSprint` in `site/teksten.mjs`), en de
FAQ en de organiseren-gidsen zijn mee aangepast. Bestaande Klassiek-poules
houden hun vastgelegde vragenset zonder sprint; erbij zetten kan met de SQL in
BEDIENING §6.

**Automatisch invullen staat in een nieuwe poule meteen aan.** "Als iemand wat
vergeet in te vullen, elk weekend random, elk weekend anders." Dat willekeurige
deel bestond al: `willekeurigeLijst()` zaait met poule, race, speler en sessie,
dus elk weekend en elke speler een andere lijst. Wat ontbrak was de stand:
uit tot de poulebaas hem aanzette. Nu zet `poule_aanmaken()` in `schema.sql`
`autofill_vanaf = now()` (de nabootsing doet hetzelfde). Bestaande poules
veranderen niet; de poulebaas kan hem daar zelf aanzetten.

**Na het mergen:** `schema.sql` opnieuw draaien in Supabase (`poule_aanmaken`
is veranderd).

Tests: `poule-aanmaken.test.mjs` (Klassiek heeft de sprint, los genoemd, max
145; een nieuwe poule heeft `autofill_vanaf`; "182 punten al gevraagd") en
`seizoenswissel.test.sql` (een nieuwe poule heeft een recente `autofill_vanaf`).

## Reservekopie van de database (17 oktober)

Danny vroeg of er een reservekopie moest komen, "voor als er ook maar iets
fout gaat: een AI die een fout maakt, hacks". Er was er geen: Supabase op het
gratis plan maakt geen kopie die je zelf kunt terughalen, en de code staat wel
in git maar de inzendingen van spelers nergens anders.

Nu: `scripts/reservekopie.mjs` haalt elke tabel uit `public` op met de
service-sleutel (PostgREST, in stukken van duizend), pakt het in met gzip en
versleutelt het met AES-256-GCM (sleutel via scrypt uit
`RESERVEKOPIE_WACHTWOORD`). `.github/workflows/reservekopie.yml` draait dat
elke nacht en bewaart het bestand 90 dagen als bijlage bij de run; niets komt
in de repo. Versleuteld omdat bijlagen van een openbare repo voor iedereen met
een GitHub-account te downloaden zijn.

Het script zakt liever dan een waardeloze kopie te maken: zonder (of met een
te kort) wachtwoord, met de anon-sleutel (aan de rol in de JWT of het
voorvoegsel `sb_publishable_`; met die sleutel geven de policies zonder fout
bijna niets terug), met een lege races-tabel en met poules zonder spelers.

`node scripts/reservekopie.mjs open <bestand>` schrijft een `.json` en een
`.sql`. De SQL vult aan (`on conflict do nothing`), in één transactie met
`session_replication_role = replica` (anders weigert de deadline-trigger
oude antwoorden; op Supabase mag de rol postgres dit, nagekeken), en zet de
tellers van races en sync_runs voorbij het hoogste nummer. `TABELLEN` staat
in terugzetvolgorde; de test houdt hem gelijk met schema.sql.

Niet erin: `auth.users` (niet via de API). Na een ramp waarin accounts weg
zijn, hangen spelers aan een oud account; BEDIENING §13a zegt hoe dat recht
komt.

**Danny moet:** het secret `RESERVEKOPIE_WACHTWOORD` zetten (tot dan is de
nachtelijke run rood), en main beschermen met een ruleset (geen force-push,
niet verwijderen). Dat laatste kon ik niet zelf: de GitHub-proxy van deze
sessie laat geen schrijven naar repo-instellingen toe.

Gedaan op 18 oktober: het secret staat, de eerste handmatige run was groen
(bijlage van 15 KB), en de ruleset "main beschermen" staat op active met
alleen `deletion` en `non_fast_forward` op de standaardbranch, zonder bypass.
Geen pull-request- of status-check-regel: de sync en automerge pushen
rechtstreeks naar main.

Tests: `reservekopie.test.mjs` (38 checks) en `reservekopie-terugzetten.mjs`
(nieuwe stap in de schema-job: vullen, ophalen, ramp, terugzetten, alles
precies terug).

Bijvangst bij het laden van `poule_aanmaken`: in de echte database staan
functies die niet uit schema.sql komen (`admin_dashboard`, `admin_accounts`,
`admin_address`, `admin_day`, `admin_gate`, `account_items_cap`,
`account_sync`, `delete_my_account`, `is_admin`) en tabellen `site_admins` en
`account_items` (leeg). Waarschijnlijk een eerdere opzet. Niet aangeraakt.

## Misbruik tegengaan voor de publieke lancering (17 oktober)

Danny: "Predict the Race gaat in 2027 publiek en de open poule (80C98C) staat
op elke pagina. Zet misbruik dicht." Wat er kon: `poule_meedoen()` en
`poule_aanmaken()` zijn security definer, uitvoerbaar door anon, en keken niet
naar `auth.uid()`. Met alleen de anon key: onbeperkt spelers in elke poule
(het id uit `poule_ophalen('80C98C')`) en onbeperkt poules. `tel_bezoek()` nam
elk pad op `^[a-z0-9/_-]{1,40}$`.

Wat er nu staat (schema.sql, blok "Misbruik tegengaan"; BEDIENING §7b):

- **Sessie verplicht.** `vereis_sessie()` aan het begin van beide functies.
  De app doet al `zorgVoorAccount()` (anoniem inloggen) vooraf; lukt dat niet,
  dan geeft `maakSpeler()` / `pouleAanmaken()` meteen dezelfde fout als de
  database (`GEEN_SESSIE`), zonder de database te vragen.
- **Limieten.** 10 spelers per account per poule (`aangemaakt_door`), genoeg
  voor een telefoon die rondgaat. `pools.max_spelers` (500, de open poule 200;
  alleen de eerste run zet die waarden, daarna blijft staan wat het beheer
  kiest). 5 poules per account per 24 uur, in een eigen tabel `aanmaak_log`
  en niet via `owner_member_id`: een poule kan weg of van baas wisselen, en
  een poulebaas kan zichzelf losmaken (dan wordt `aangemaakt_door` leeg),
  waardoor de teller terug zou springen. De poule-rij gaat `for update` op
  slot tijdens het tellen, en het aanmaken krijgt een advisory lock per
  account, zodat twee gelijktijdige aanroepen niet allebei onder de grens
  tellen. `max_spelers` kan de poulebaas niet zelf veranderen
  (`pools_misbruik_bewaken`, want `pools` heeft een tabelbrede update-grant).
- **Meldingen in zeven talen.** De database gooit een Nederlandse melding met
  een vaste `hint` (geen_sessie, spelers_per_account, poule_vol:<n>,
  poules_per_dag, woordfilter); `uitleg()` in de app vertaalt op de hint. Zo
  hoeft de database geen talen te kennen, en blijft de melding leesbaar voor
  wie de functie zelf aanroept.
- **Woordfilter.** Alleen in openbare poules (Danny's wens; een vriendengroep
  mag zichzelf noemen hoe ze wil). Triggers op `pools` en `pool_members`, dus
  elke weg erin telt: de functies, de poulebaas via de API, het beheer. Ook de
  omschrijving, want die staat in de lijst met openbare poules. Openbaar
  worden kan pas als de namen erin netjes zijn. Normaliseren: kleine letters,
  accenten eraf, 0/1/3/4/5/7/@/$ naar letters, de rest wordt een spatie.
  Hele woorden, plus de naam zonder spaties (voor `k.u.t`); `*` voor een
  voorvoegsel. Afgewogen tegen het Scunthorpe-probleem: geen losse substrings,
  dus `Scunthorpe`, `Kutná Hora` en `Puttanesca` komen erdoor. Een woord uit
  de beginlijst uitzetten gaat met `uit = true`, want de seed is `on conflict
  do nothing` en zou een verwijderd woord terugzetten. `naam_verboden()` en
  `naam_netjes()` zijn uitvoerbaar voor anon/authenticated, omdat de triggers
  draaien als wie schrijft; daarmee leert iemand alleen of een naam door het
  filter komt, en de lijst zelf blijft dicht.
- **Bezoekteller.** Alleen `start` en `app`, de twee aanroepen van
  `telBezoek()` in de app (de test houdt die twee lijsten gelijk). In Supabase
  stonden ook alleen die twee.
- **Turnstile.** `turnstile.js` in de hoofdmap, gedeeld door app en beheer
  (zoals `toestemming.js`). Elke aanroep rendert een eigen onzichtbare widget
  (`appearance: interaction-only`) en ruimt hem daarna op, dus elk token is
  vers. Meegestuurd bij `signInAnonymously`, `signInWithOtp` (beide pogingen
  in `stuurInlogLink`) en `verifyOtp` (link en code). Of Supabase `verifyOtp`
  met captcha beveiligt is niet zeker; meesturen kost niets en voorkomt dat
  inloggen met de code stukgaat als dat wel zo is. OAuth en `updateUser`
  kent Supabase-captcha niet. Zonder site key (nu) laadt er niets en gaat
  alles zoals het ging; laadt Turnstile niet, dan gaat de aanroep zonder token
  en legt `uitlegAuth()` de captchafout uit. 30 seconden wachten op een token,
  genoeg om een vakje aan te vinken.
- **Controletabel.** `misbruik: sessie, limieten, woordfilter, teller` en
  `open poule (80C98C): spelers / maximum`. Of captcha aanstaat kan de
  database niet zien (dat zit in Supabase Auth); de regel zegt dat erbij.

Wat er niet mee dichtzit, en waarom dat nu goed genoeg is: zonder captcha kan
een script nog steeds anonieme accounts maken (Supabase begrenst dat op 30 per
uur per IP-adres), en met elk account 10 spelers per poule en 5 poules per
dag. Turnstile maakt elk account duur. Een grens per IP-adres kan PostgreSQL
niet: het IP zit bij PostgREST, niet in de database.

Ook bijgewerkt: de twee nieuwe tabellen (`verboden_woorden`, `aanmaak_log`) in
`TABELLEN` van de reservekopie; `aanmaak_log` heeft een primaire sleutel
(`user_id, gemaakt` met `clock_timestamp()`), anders dubbelt het terugzetten.
`policies.test.sql` en `seizoenswissel.test.sql` riepen `poule_aanmaken()`
aan zonder sessie en doen dat nu met. De privacyverklaring (site en app)
noemt Turnstile.

Tests: `misbruik.test.sql` (nieuwe stap in de CI-schemajob: sessie, de drie
limieten, het maximum dat alleen het beheer zet, het woordfilter met
cijfertrucs en Scunthorpe, openbaar maken, de teller, de controleregels) en
`misbruik.test.mjs` (een nagebootste Turnstile: zonder site key niets van
Cloudflare, captcha aan zonder key houdt iedereen buiten, met key een vers
token per aanroep in app en beheer, Turnstile geblokkeerd geeft uitleg, de
vijf meldingen in NL, EN en DE). `oude-structuur` legt vast dat de eerste run
de open poule op 200 zet en een tweede run de keuze van het beheer laat staan.

**Danny moet:** BEDIENING §7b, stap 2 tot en met 5 (Turnstile-widget, site
key, secret key in Supabase, captcha aan). Stap 1 (schema.sql) doe ik na het
mergen.


**Nagekomen (17 oktober, avond):** schema.sql staat in Supabase (Danny draaide
het in de SQL Editor; de Supabase-koppeling blijft hangen op elk stuk met
`delete` of `drop`, want daar wil hij een bevestiging voor). De widget heet
"Predict the Race", modus **Managed** in plaats van Invisible: bij Invisible
krijgt een echte speler die Cloudflare verdacht vindt alleen een foutmelding,
bij Managed een vakje (`appearance: interaction-only` in `turnstile.js`). De
site key `0x4AAAAAAFZfPU0x8aMvrBQQ` staat in `turnstile.js`. De tests laten
Cloudflare standaard weg (`test/hulp.mjs` breekt elk verzoek naar
challenges.cloudflare.com af); `misbruik.test.mjs` zet voor de gevallen
zonder site key een `turnstile.js` met lege sleutel klaar. Captcha in
Supabase gaat pas aan als dit live staat.

**18 oktober: een fout op de iPhone na Turnstile.** Danny kreeg na meedoen het
foutblok "null is not an object (evaluating 'app.querySelector('#f')...')".
Oorzaak: aanmelden wacht nu op Turnstile (Managed liet hem zelfs een vakje
aanvinken), er werd nog eens op Meedoen getikt, de eerste tik was intussen
klaar en had het scherm vervangen, en de tweede schreef zijn melding naar een
`#f` die er niet meer was. Nu, in `kiesSpeler()`: de knoppen staan op slot
zolang het aanmelden loopt ("Bezig..."), een melding gaat via `meld()` alleen
naar een scherm dat er nog staat (anders `S.melding`), en het naamscherm
laat Turnstile alvast een token halen (`ptrCaptchaVooraf()` in
`turnstile.js`; een token blijft vijf minuten geldig, na vier halen we een
nieuwe, en wie het nodig heeft terwijl het nog loopt wacht op datzelfde
token). De `fout()`-helpers bij het aanmaken en op het beginscherm kijken
ook eerst of `#f` er is. Test: `misbruik.test.mjs` speelt het na met een
trage Turnstile en twee tikken (33 checks); een mutant zonder slot valt om.

## Deadlineherinneringen aan (18 oktober)

Danny: "Zet de deadlineherinneringen aan." `VAPID_PUBLIEK` was leeg, dus de
app bood ze niet aan.

- `node scripts/push-sleutels.mjs` gedraaid; het paar nagerekend (de publieke
  helft volgt uit de privé). De publieke staat in `app/index.html`, de privé
  is één keer aan Danny gegeven voor het secret `VAPID_PRIVE` en staat nergens
  in de repo. Plus secret `PUSH_CONTACT` = `mailto:contact@predicttherace.com`.
- **De cron haalt drie uur niet.** sync.yml geeft beide secrets door, maar de
  laatste 100 geplande runs (2 tot 18 oktober) hadden een mediaan gat van 3u52,
  90% onder 6u18 en een maximum van 8u02; 75 van de 99 gaten waren langer dan
  drie uur. Een venster van drie uur werd dus meestal gemist. Oplossing zonder
  server en zonder nieuw secret: `volgendeWekker()` in herinneringen.mjs rekent
  uit wanneer het volgende venster opengaat (+10 min, binnen 12 uur), de sync
  schrijft dat naar `GITHUB_OUTPUT`, sync.yml start `wekker.yml` met
  `GITHUB_TOKEN` (`actions: write`; een workflow_dispatch met GITHUB_TOKEN is de
  uitzondering die wel een run start), en die slaapt tot dat moment (hoogstens
  5u30) en start de sync. Concurrency `wekker` met cancel-in-progress: de
  nieuwste wint. Alleen als er abonnementen zijn.
- Nieuw: `.github/workflows/testmelding.yml` + `scripts/testmelding.mjs`, een
  knop die één melding stuurt naar de toestellen van één speler op naam. Bij
  naamgenoten met een ander account niets, tenzij er een poulecode bij staat.
  Raakt `laatst` niet aan. Geen endpoints of codes in de (openbare) log.
- iPhone in Safari: daar bestaat geen PushManager, dus het blok viel weg en
  zag je nooit dat het kon. Nu staat de knop er (`pushNaBeginscherm()`) en
  legt een tik uit dat het pas vanaf het beginscherm werkt, iOS 16.4 of
  nieuwer, in 7 talen.

Tests: meldingen (31), herinneringen (49), testmelding (32). Mutanten: de
naamgenotencheck eruit, de wekker tien minuten te vroeg, en de iPhone-tak
eruit; alle drie gevangen.

**Danny moet:** de secrets `VAPID_PRIVE` en `PUSH_CONTACT` zetten, daarna in de
app (vanaf het beginscherm op een iPhone) meldingen aanzetten en Actions,
Testmelding draaien met zijn spelernaam.


**Nagekomen (18 oktober, middag):** de eerste echte Testmelding-run zakte:
`scripts/testmelding.mjs` vroeg `pool_members.id`, maar die kolom heet
`member_id`. De nep-database in de test kende dezelfde verkeerde naam, dus de
test zag het niet. Hersteld, en de nep-database leest nu de kolommen uit
schema.sql en geeft een 400 op een kolom die niet bestaat, net als PostgREST.
Danny's abonnement (iPhone, web.push.apple.com) stond al goed in
`push_abonnementen`.

## De overgang naar 2027 (19 oktober)

Danny: "Bereid de overgang naar 2027 voor, in één PR met tests." Het risico:
tot OpenF1 de coureurs van 2027 heeft (rond Bahrein, 13 en 14 maart) leent de
sync voor alle 24 races de lijst van Yas Marina 2026, en op die lijst vult
iedereen de seizoensvragen en de eerste top 10's in. Antwoorden bewaren een
startnummer of een teamnaam (wkStand() rekent op `String(nr)` en `d.team`).
Neemt de kampioen nummer 1, wisselt iemand van nummer of krijgt een team een
andere naam, dan scoorde een goed antwoord stil 0 (kampioen 50, constructeurs
40, vierde team 30).

Wat er nu is:

- `races.lijst_herkomst` (`geleend`, `beheer`, `openf1`, leeg bij oude rijen).
  Bij het laden van schema.sql krijgt een seizoen zonder uitslagen met
  coureurs `geleend` (de 24 races van 2027).
- `lijst_omzetting(oud, nieuw)` rekent uit wie wie is: op naam (zonder
  hoofdletters en accenten), anders op afkorting, alleen bij precies één
  kandidaat. Een team krijgt de nieuwe naam van het team waar zijn coureurs nu
  rijden, of, zonder bekende coureurs, als er precies één team verdween en één
  naam bijkwam. Een verdwenen coureur wiens nummer nu van een ander is wordt
  `weg:` plus afkorting; anders blijft zijn nummer staan. De rest is een melding.
- `antwoorden_omzetten()` past dat toe op de open antwoorden van één race:
  seizoensvragen (zolang het seizoen niet gescoord is) en vragen waarvan de
  deadline nog niet voorbij is. Gesloten antwoorden nooit. Een seizoensantwoord
  ligt na de start van het seizoen vast in de deadline-trigger; de omzetting
  mag daar langs via de transactievlag `poule.omzetten`, die alleen deze
  functie zet. Niet via de API aan te roepen.
- `lijst_vervangen(race, lijst, herkomst)` doet het vervangen plus omzetten en
  schrijft een regel in sync_runs (meldingen in `fouten`). Met herkomst
  `openf1` krijgen de latere races van het seizoen met een geleende lijst hem
  mee; een lijst uit het beheer laat hij staan. Alleen voor de sync
  (service_role).
- De sync roept `rpc/lijst_vervangen` aan als OpenF1 een lijst heeft voor een
  race met herkomst `geleend` of `beheer`, en zet anders `lijst_herkomst` mee in
  de patch. Alleen als de rij de kolom heeft (een database zonder het nieuwe
  schema blijft werken). Lukt de functie niet, dan blijft de oude lijst staan
  en probeert de volgende run het opnieuw: een nieuwe lijst zonder omzetting
  is precies wat stil 0 punten oplevert.
- `beheer_coureurs_zetten(seizoen, lijst)` en de kaart "Coureurlijst" in het
  beheer (Data): de grid voor alle races met een geleende (of eerder uit het
  beheer gezette) lijst waarvan het weekend nog moet beginnen.
- App: `verdwenenKeuzes()`, `verdwenenSeizoenKeuzes()` en `actieNodig()`;
  "kies opnieuw" op het invulscherm (uit wat er op het scherm staat, ook wat
  nog niet opgeslagen is) en bij de seizoensvragen (alleen vóór de eerste
  race), "actie nodig" in het racesoverzicht. `drv()` toont `weg:TSU` als TSU.
- Tijden: de sync neemt nieuwe tijden van OpenF1 al over (de dagelijkse ronde
  met KALENDER=true haalt de kalender van elk lopend seizoen opnieuw op en de
  upsert overschrijft de deadlines; test/jaarwisseling.test.mjs, stap 6). De
  2027-tijden in de database zijn niet allemaal 11:00 UTC zoals gedacht, maar
  hebben wel allemaal de kwalificatie precies 24 uur voor de race (2026: 4 van
  de 25). `tijdVoorlopig()` in de app zegt "tijd voorlopig" als dat bij
  minstens de helft van het seizoen zo is.

Tests: `coureurlijsten.test.sql` (nieuwe CI-stap), `kies-opnieuw.test.mjs`,
uitbreidingen in `jaarwisseling.test.mjs` en `beheer.test.mjs`. SQL-mutanten
(geen deadline-check, geen `weg:`, geen omweg langs de trigger, beheer
overschrijft OpenF1) allemaal gevangen.

Bewuste keuzes:

- Een seizoensvraag die na de start van het seizoen naar niemand meer wijst,
  kan de speler niet meer veranderen (het blijft één schot). Daarom is de
  grid in het beheer zetten vóór 13 maart de echte oplossing.
- Een niet-eenduidig geval wordt niet geraden. Het staat in het logboek en
  Danny kan de grid in het beheer rechtzetten.
- Eigen vragen (premium) hebben vrije tekst als opties en worden niet omgezet.

**Danny moet:** de grid van 2027 in het beheer zetten zodra hij officieel is.

## Vragen per poule in het beheer (20 oktober)

Danny: "Het lijkt me leuk dat ik kan zien welke vragen de poule heeft
aangevinkt. En wellicht in het overzicht wat het meest gebruikt wordt?"

- `beheer_poules()` geeft per poule `vraaglijst` mee (de question_id's op de
  volgorde van `questions.volgorde`, of null zonder eigen keuze). In Supabase
  geladen.
- Het beheer leest `questions` voor de namen, herkent de sets Simpel,
  Klassiek en Gevorderd (`VRAAGSETS`, gelijk aan `PRESETS` in de app; de test
  vergelijkt de twee) en toont: bij elke poule de set en de vragen, in het
  overzicht een tegel "Meest gekozen vragenset", en in de statistieken een
  kaart "Vragen in de poules" met de telling per set en per vraag.
- Een poule zonder rijen in `pool_questions` doet aan alles mee, zoals in de
  app, en telt bij elke vraag mee.

Tests: `beheer.test.mjs` (sectie 9) en een check in `beheer.test.sql`.


## Opruimen, en de mails per taal (20 oktober)

Danny: "Opruimen en mails per taal, in één PR met tests."

**1. De restanten van PadelBracket.** In de database van Supabase stonden
negen functies en twee tabellen van een andere app (`admin_accounts`,
`admin_dashboard`, `admin_gate`, `admin_day`, `admin_address`, `is_admin`,
`delete_my_account`, `account_items_cap`, `account_sync`; tabellen
`account_items` en `site_admins`). `delete_my_account()` was aan te roepen
door elk ingelogd account. `schema.sql` gooit ze nu weg: de tabellen met
`drop table if exists`, de functies op naam in een lus over `pg_proc`, zodat
de signatuur niet uitmaakt. Zonder `cascade`: hangt er onverwacht iets aan,
dan zakt het hardop. In Supabase hing er alleen de trigger
`account_items_cap` aan `account_items`, en die gaat met de tabel mee.

De controletabel heeft een nieuwe regel **functies en tabellen: alleen die
uit schema.sql**: elke functie of tabel in `public` die `schema.sql` niet
maakt heet ONBEKENDE FUNCTIE of ONBEKENDE TABEL, en wat ontbreekt heet
ONTBREEKT. Functies van een extensie tellen niet mee. De regel heeft een
lijst namen; `test/schema-objecten.test.mjs` zakt als die lijst niet precies
is wat `schema.sql` maakt. **Voeg je een functie of tabel toe, zet hem dan
ook in die lijst.** `test/oude-structuur.sql` zet de restanten neer (ook een
functie met twee signaturen), en de controle erna kijkt of ze weg zijn.

**2. Geen privé-mailadres meer.** `site_beheerders` (op `user_id`) is de
enige bron voor wie beheerder is. `beheer_adres()` is weg, en daarmee het
Gmail-adres uit `schema.sql`, de tests, de nabootsing, BEDIENING en deze
overdracht. Voordat het adres wegging stond Danny's account al in
`site_beheerders` (gecontroleerd in Supabase: één rij, van hem), dus hij
houdt toegang. De tests gebruiken `beheerder@voorbeeld.nl`, en
`test/schema-objecten.test.mjs` zakt als het oude adres ergens in git staat
(het adres staat in die test in twee delen, zodat de test zichzelf niet
vindt). De controleregel **beheerders** noemt alleen het aantal; bij nul
staat er GEEN met een verwijzing naar BEDIENING §16, waar staat hoe je een
beheerder toevoegt (één regel SQL).

**3. De mails van Supabase in de taal van de speler.**

- De app zet de taal in `user_metadata.taal`: als `options.data` bij
  `signInAnonymously` en `signInWithOtp`, als `data` naast het adres bij het
  koppelen (`updateUser`), en met `taalNaarAccount()` bij elke sessie en elke
  taalwissel onder Profiel (alleen als hij afwijkt, zonder await).
- Eerst uitgezocht: zet `options.data` bij `signInWithOtp` de metadata van een
  bestaand account bij? Nee. Supabase gebruikt het alleen bij een nieuw
  account. En "dan eerst `updateUser`" kan op een leeg toestel niet: je bent
  dat account dan nog niet. Daarom gaat die ene mail (een inloglink naar een
  bestaand account, vanaf een nieuw toestel) in de taal waarin het account de
  laatste keer speelde; na het inloggen zet de app de taal van het nieuwe
  toestel. De nabootsing doet hetzelfde, en `test/mailtaal.test.mjs` legt
  het vast.
- De drie sjablonen in `docs/mail/` komen nu uit `scripts/mailsjablonen.mjs`
  en staan in zeven talen. Bovenaan staat
  `{{ $t := printf "%v" (or .Data.taal "en") }}`: Engels zonder taal, en
  altijd een tekst, ook als iemand een getal in zijn metadata zet (anders
  struikelt `eq` en gaat er geen mail uit). Elke tekst is een keten
  `{{ if eq $t "nl" }}…{{ else }}Engels{{ end }}`. Het onderwerp kent geen
  `{{ if }}`, dus dat blijft Engels en kort; de voorvertoning (de eerste regel)
  staat in de taal van de speler.
- `test/mailsjablonen.test.mjs` rendert ze met een eigen mini-renderer (die
  alles buiten het gebruikte stukje Go-template weigert) en, als Go op de
  machine staat, ook met het echte `html/template`. Lokaal gecontroleerd met
  Go: ook een account zonder metadata (`nil`) rendert.
- Terminologie per taal zoals in de app: Tipprunde, ligue, liga, lega, bolão.
  Aanspreekvorm ook: du, vous, tú, tu, você.

Bewuste keuzes:

- De `data` bij het koppelen is dubbel (de taal staat er meestal al via
  `taalNaarAccount()`), maar kost niets en dekt het geval dat die eerdere
  aanroep mislukte.
- Het beheer zet geen taal. Danny's account krijgt zijn taal uit de app; wie
  alleen het beheer gebruikt krijgt Engelse mails.

**Danny moet:**

1. `schema.sql` draaien in de SQL Editor van Supabase. De nieuwe
   `ik_ben_beheerder()` (alleen `site_beheerders`) is al via de koppeling
   geladen; het beheer werkt dus al zonder het adres. Het weggooien van de
   PadelBracket-restanten en `beheer_adres()`, en de nieuwe controletabel,
   niet: de koppeling blijft hangen op SQL met "drop" of "delete". Daarna zegt
   de regel functies en tabellen "ok", en beheerders "1".
2. De drie sjablonen opnieuw in Supabase plakken, met het onderwerp erbij:
   BEDIENING §5b, de stappen onder "Zo plak je ze".

**Nagekomen (20 oktober): schema.sql zakte op `beheer_adres()`.** Danny kreeg
bij het draaien "cannot drop function beheer_adres() because other objects
depend on it: view poule_controle". De oude controletabel in productie
gebruikte die functie, en `schema.sql` gooide de functie weg vóórdat de view
opnieuw gemaakt werd. Nu staat de drop direct na `drop view if exists
public.poule_controle`. De tests zagen het niet, omdat geen enkele test een
database had met de oude view; `test/oude-structuur.sql` zet die nu neer
(een `beheer_adres()` en een view die hem gebruikt), en de controle erna
kijkt of de functie weg is. Met de oude volgorde zakt die test met precies
de fout van Danny. In Supabase gecontroleerd: verder hangt er niets aan wat
`schema.sql` weggooit (de drie checks op `account_items` en de ene op
`site_admins` horen bij die tabellen zelf). Wat de mislukte run al gedaan
had, maakt niet uit: `schema.sql` kan altijd opnieuw.

**Danny moet:** `schema.sql` opnieuw draaien.

**En nog een keer (20 oktober): `account_items` kon niet weg.** Bij de
volgende run: "cannot drop table account_items because other objects depend
on it: function account_sync(jsonb) depends on type account_items". Die
functie gebruikt het rijtype van de tabel. Mijn eerdere controle in Supabase
keek alleen naar views, policies en triggers, niet naar functies die een
tabel als type gebruiken. Nu staat de volgorde vast: eerst de functies
(behalve `account_items_cap()`), dan de tabellen (de trigger gaat mee), dan
`account_items_cap()`. Daarna in Supabase alles nagelopen wat aan deze
tabellen, hun rijtypen, de functies en `beheer_adres()` hangt: verder alleen
de eigen sleutels en checks van de tabellen, die meegaan. In
`test/oude-structuur.sql` geeft `account_sync` nu `setof account_items`
terug, zoals in productie; met de vorige volgorde zakt die test met precies
deze fout.

**Danny moet:** `schema.sql` opnieuw draaien.

## Het seizoenseinde en automatisch doorschuiven (21 oktober)

Danny: "Twee PR's voor het seizoenseinde en de bewaking, met tests. Eerst PR 1:
het lek daarin gaat open op zaterdag 5 december (kwalificatie in Abu Dhabi)."

**Het lek.** `seizoenKlaar()` en `seizoenAfgerond()` in de app en
`poule_seizoen_voorbij()` in de database telden een race als gereden zodra één
sessie een uitslag had. Na de kwalificatie van de laatste race was het seizoen
dus "klaar": onder Poule was "Begin aan 2027" klikbaar (en doorschuiven haalde
de finale voor de hele poule uit beeld), "Bekijk je seizoen 2026" stond er,
het seizoensverhaal speelde vanzelf af (en daarna, eenmaal gezien, niet meer
na de echte finale), en de seizoensvragen werden gescoord op een WK-stand
zonder de finale. Ook `periodeStand()` (een tussenklassement heette na de
kwalificatie van zijn laatste ronde al "afgelopen", met winnaar) en
`vastgelopenRaces()` hadden dezelfde regel. Het racesoverzicht ging goed,
want dat gebruikt `weekendVoorbij()`.

De regel is nu overal: elke race heeft een race-uitslag of is afgelast.
`raceGereden()` in de app, `seizoen_klaar()` in de database, en de
controletabel ("seizoen 2026 rond", "blijven hangen" en `controle_seizoen()`).
`test/seizoenslek.test.mjs` en het eerste deel van
`test/seizoensdoorschuif.test.sql` zakten eerst, precies op dit scenario (ook
met een sprint als laatste uitslag), en slagen nu.

**Automatisch doorschuiven.** `seizoenen_doorschuiven()` (alleen
`service_role`) schuift een poule van S naar S+1 als S klaar is en er races van
S+1 in de tabel staan: een openbare poule meteen, de rest 7 dagen na de
laatste race van S. De sync roept hem elke run aan, na de uitslagen; wat
doorging komt met naam in `sync_runs`, in de openbare log alleen het aantal.
Lukt de aanroep niet (schema.sql nog niet gedraaid), dan gaat de run door met
een regel in het logboek.

**De trigger** `pools_seizoen_bewaken()` op `pools.season`: precies één seizoen
omhoog, en alleen als het seizoen klaar is. Voor iedereen, ook de sync. De app
vertaalt de twee fouten (hint `seizoen_stap` en `seizoen_niet_klaar`).
Nagelopen wat er aan het seizoen hangt: de jokers en de seizoensvragen hangen
aan `races.season`, de tussenklassementen hebben hun eigen kolom `seizoen`,
automatisch invullen, jokers en contrair hebben een datum als streep, en de
herinneringen en de omzetting van de coureurlijsten gaan per race.
`poule_aanmaken()` kiest het seizoen van de eerstvolgende race, en zet bij het
aanmaken (geen update) dus niets in de weg. Het beheer zet geen seizoen.

**In de app.** Een speler leest "Op 13 december gaat de poule vanzelf door
naar 2027", in een openbare poule (of als die dag al voorbij is) "zodra de
kalender er is". De poulebaas leest dat het vanzelf gaat en dat hij het
eerder kan. `DOORSCHUIF_NA_DAGEN` in de app is de 7 uit de database; een test
houdt ze gelijk. Na het doorschuiven, tot de eerste race, een kaart bovenaan
het racesoverzicht met de winnaar van vorig seizoen en zijn punten, "Bekijk je
seizoen 2026" en "Naar 2026".

**De herinneringen** nemen bij de eerste sessie van ronde 1 de seizoensvragen
mee als die nog helemaal leeg zijn.

Bewuste keuzes:

- "Nog leeg" is: geen enkele seizoensvraag ingevuld. Wie er één invulde, deed
  dat bewust en krijgt geen tweede melding.
- Een seizoen zonder races telt in de database als klaar (er valt niets te
  rijden), zodat een poule nooit vast komt te zitten. De app laat bij een
  seizoen zonder races geen "seizoen rond" zien.
- Doorschuiven zonder kalender van volgend jaar kan de poulebaas nog steeds
  met de knop; vanzelf gebeurt het pas als de kalender er is.

**Danny moet:** `schema.sql` draaien (BEDIENING §6c). Tot dan zegt de sync
elke run "Doorschuiven niet gelukt" in het logboek, en zit het lek nog in de
database.

## Bewaking (21 oktober)

Tweede PR van "seizoenseinde en bewaking".

- **healthchecks.io**, drie checks, één secret `HC_PING_KEY`.
  `scripts/bewaking.sh <slug> ok|fail [bericht]` pingt
  `https://hc-ping.com/<key>/<slug>?create=1` (of `/fail`), met curl
  `-fsS -m 10 --retry 3`; een mislukte ping laat de job nooit falen, en zonder
  secret gebeurt er niets. De sleutel komt niet in de log (curl schrijft de URL
  niet, en GitHub maskeert de secret).
  - `sync`: na elke run die niet geannuleerd is, met de status van de job;
    bij rood `/fail` met de link naar de run. Periode 6 uur, grace 6 uur
    (gemeten: mediaan 3,7 uur, 90% onder 6,2, langste 7,1).
  - `uitslagen`: na een geslaagde sync. `teLateUitslagen()` in
    `scripts/bewaking.mjs`: een gespeelde sessie die meer dan 2 uur na het
    einde (start plus 1 of 2 uur, plus het halfuur dat OpenF1 dicht is) geen
    uitslag heeft en niet afgelast is. De sync geeft het door via
    `GITHUB_OUTPUT` (`uitslagen_te_laat`). Periode 2 dagen.
  - `reservekopie`: na elke run, `/fail` als hij mislukt. Periode 1 dag, grace
    12 uur.
- **Uitslagen op tijd**: `uitslagWekker()` plant een wekker 35 minuten na het
  einde van een sessie, en zolang de uitslag er niet is elke 30 minuten
  opnieuw, tot 8 uur na het einde. `zetWekker()` in de sync neemt de vroegste
  van die en de herinnering, en zet hem nu altijd (de herinnering alleen als
  er pushabonnementen zijn). `wekker.yml` blijft één wekker tegelijk.
- **60 dagen zonder activiteit**: GitHub documenteert dat geplande workflows
  in een openbare repo dan uitgaan, maar niet wat als activiteit telt. Geen
  nepcommits; het vangnet is de check `sync`. Een gedocumenteerde manier om
  het te voorkomen zonder commits heb ik niet gevonden. Weer aanzetten staat
  in BEDIENING §20.

Tests: `test/bewaking.test.mjs` (nieuw) en een blok in
`test/jaarwisseling.test.mjs` met de echte sync.

**Danny moet** (BEDIENING §20, "Inrichten"): een account op healthchecks.io,
een ping key, het secret `HC_PING_KEY`, "Uitslagen synchroniseren" en
"Reservekopie" één keer met de hand draaien, en per check periode en grace
zetten. Eventueel Telegram of ntfy voor een melding op je telefoon.

## De app op je telefoon (24 oktober)

Danny: mensen zoeken een app in de stores en haken misschien af als ze zien dat
die er niet is. Stap 1 van het advies, met een meting erbij. Stap 2 (de Play
Store als Trusted Web Activity) staat in ROUTEKAART, "De app in de stores", en
wacht op Danny.

- **FAQ**: "Is er een app voor iPhone en Android?" als tweede vraag, in zeven
  talen (`site/teksten.mjs`). Hij vervangt "Werkt het op mijn telefoon?"; die
  staat nu als variant in `site/vragen.mjs`. Het antwoord begint met "Ja, maar
  niet in de App Store of Google Play".
- **Het blok "De app"** op de voorpagina (`#app`, sectie 06; de FAQ is nu 07),
  teksten in `teksten[taal].app`. Drie kaarten (iPhone, Android, computer) met
  stappen; de QR-code `site/beeld/app-qr.svg` op de computerkaart (gemaakt met
  `scripts/maak-qr.py`, segno, nagelopen met OpenCV); een tip dat een iPhone de
  beginschermapp los van Safari onthoudt, met dezelfde woorden als in de app.
  In de hero een link "Liever een app? Zo zet je hem op je telefoon".
- **Het script** (`INSTALLEER_KOP` en `INSTALLEER` in `scripts/maak-site.mjs`):
  in de kop bewaart het het aanbod van Chrome en Edge (`beforeinstallprompt`)
  en onderdrukt het hun eigen balk; onderaan zet het de kaart van het toestel
  vooraan (`.jij`, een iPad herkend zoals `isApple()` in de app) en zet het de
  knop "Installeer de app" aan zolang er een aanbod is. Het aanbod kan komen
  voordat de knop er is; daarom staat de luisteraar al in de kop.
- **Manifest op de voorpagina's**: `<link rel="manifest">`, anders biedt Chrome
  daar niets aan. `start_url` is `app/`, dus ook "Zet op beginscherm" vanaf de
  voorpagina opent de app.
- **Vergelijkingspagina en llms.txt**: "een app uit de store" staat er niet
  meer als gemis, maar als "per se uit een store" ("It has to come from an app
  store"), met erbij dat hij op je beginscherm een eigen icoon en meldingen
  heeft. In llms.txt ook een regel bij "aanraden" voor wie een F1-app op zijn
  telefoon zoekt.
- **Meting**: `telBezoek()` in de app zet `-geinstalleerd` achter het pad als
  de app vanaf het beginscherm of als geïnstalleerde app draait (display-mode
  standalone of `navigator.standalone`). `tel_bezoek()` neemt
  `start-geinstalleerd` en `app-geinstalleerd` aan; `beheer_overzicht()` geeft
  `geinstalleerd_vandaag` en `geinstalleerd_7d`; het beheer toont de tegel
  "Vanaf het beginscherm" (alleen als de database die getallen geeft). De
  controletabel zegt "TELLER ZONDER BEGINSCHERM" bij een oude teller. De
  privacyverklaring ("Tellen", NL en EN) zegt het erbij; bijgewerkt op 24
  oktober.
- **Database al bijgewerkt** via de Supabase-koppeling: `tel_bezoek()`,
  `beheer_overzicht()` en de view `poule_controle`, in die volgorde, zodat de
  huidige app gewoon bleef tellen. De koppeling blijft hangen op SQL met de
  woorden voor weghalen en weggooien; die stonden daarom in een `execute` met
  `replace()`, wat dezelfde functie en view oplevert als `schema.sql`. Lokaal
  nagebootst op een database met het schema van main, daarna `schema.sql`
  eroverheen. De controletabel in productie: alles ok.

Tests: `test/appblok.test.mjs` (nieuw: zeven talen, de QR-code, de knop bij een
nagebootst aanbod, ook als dat komt voordat de knop er is, iPhone en Android,
de breedte op een telefoon), `test/beheer.test.mjs` (een bezoek vanaf het
beginscherm en de tegel), `test/misbruik.test.mjs`, `test/misbruik.test.sql`
en `test/beheer.test.sql` (de nieuwe paden, de controleregel). `startSite()` in
`test/hulp.mjs` kan nu een `userAgent` meekrijgen.

**Danny moet:** niets. `schema.sql` draaien mag, maar hoeft niet voor deze PR.

## De Android-app voor de Play Store (24 oktober)

Stap 2 van "de app in de stores". Dezelfde webapp, als Trusted Web Activity
(TWA): een Android-schil die `https://predicttherace.com/app/` in Chrome opent,
zonder adresbalk zolang `.well-known/assetlinks.json` de sleutel van de app
noemt. Geen tweede codebasis.

- **Het project** (`android/`): gemaakt met `@bubblewrap/core` 1.27.0 (Google)
  uit `android/twa-manifest.json`, met `scripts/maak-android.mjs`. Dat script
  beantwoordt de downloads van Bubblewrap zelf uit `pictogrammen/` en
  `manifest.webmanifest`, en past daarna drie dingen aan (`pasAan()`):
  ondertekenen met de uploadsleutel als `ANDROID_SLEUTEL_PAD` gezet is, het
  versienummer uit `-PversieCode`, en `mavenCentral()` in plaats van
  `jcenter()`. Pakket `com.predicttherace.app`, Android 16 (API 36, verplicht
  voor nieuwe apps sinds 31 augustus 2026), AGP 8.9.1, Gradle 8.11.1,
  androidbrowserhelper 2.7.4, meldingen via de app (notification delegation,
  `POST_NOTIFICATIONS`), portret, fallback naar Custom Tabs. Bouwen kan in deze
  omgeving niet (de Android-servers van Google zijn geblokkeerd); dat doet de
  workflow.
- **De uploadsleutel** (`scripts/android-sleutel.mjs`): één JSON-bestand
  (sleutel en wachtwoord samen) in de privé-map `android` in Supabase Storage,
  alleen te lezen met de service_role-sleutel (`SUPABASE_KEY`). De eerste run
  maakt hem (RSA 4096, 10000 dagen, alias `upload`), maar alleen als Storage
  "bestaat niet" zegt; elke andere fout stopt de run, en `x-upsert: false`
  voorkomt overschrijven. Het wachtwoord wordt gemaskeerd voordat er iets in de
  log komt; pad en wachtwoord gaan via `GITHUB_ENV` naar Gradle. De map staat
  in `schema.sql` (geen policies) en is via de Supabase-koppeling al gemaakt.
  Ik kon geen GitHub-secrets zetten, en een sleutel in de repo of in de chat
  mag niet; daarom Supabase.
- **De workflow** (`.github/workflows/android.yml`): een pull request die
  `android/` raakt bouwt zonder handtekening (`assembleDebug`, geen secrets).
  Op main (na zo'n merge) en met de hand: `bundleRelease` en `assembleRelease`
  ondertekend, de handtekening nagelopen tegen de vingerafdruk, en als bijlage
  `predicttherace.aab`, `.apk`, `vingerafdruk.txt` en `uploadcertificaat.pem`.
  Het versienummer is het aantal commits. Een tweede job maakt de
  winkelbijlage.
- **De koppeling met het domein**: `site/android.mjs` (pakket,
  vingerafdrukken, en straks de link naar de winkel), en `maak-site.mjs` schrijft
  `.well-known/assetlinks.json`. Jekyll laat mappen met een punt weg;
  `_config.yml` heeft daarom `include: - .well-known`, en `test/hulp.mjs` leest
  die lijst nu ook. `android/` staat in de exclude-lijst.
- **De winkel** (`scripts/maak-winkel.mjs`, `site/winkel.mjs`): teksten in
  zeven talen, samengesteld uit de voorpagina (de kop, de stappen, de functies,
  "geen advertenties", de disclaimer), zodat de winkel nooit iets anders zegt
  dan de site. Titel zonder "F1" (merk van een ander). Schermafdrukken van 1080
  bij 1920 (races, voorspellen, uitslag, stand) en een banner van 1024 bij 500,
  met de voorbeeldpoule die nu in `scripts/voorbeeldpoule.mjs` staat (gedeeld
  met `maak-beelden.mjs`). In de indeling van fastlane supply. Niet in de repo,
  alleen in de bijlage.
- **Privacyverklaring**: elke sectie heeft nu een anker (`#how-long`), voor de
  link "account verwijderen" die de Play Console vraagt.

Feiten nagezocht op 24 oktober: Google Play wil voor een persoonlijk
ontwikkelaarsaccount van na 13 november 2023 eerst een gesloten test met
minstens 12 testers, 14 dagen achter elkaar
([Play Console Help](https://support.google.com/googleplay/android-developer/answer/14151465));
nieuwe apps moeten sinds 31 augustus 2026 op API 36 mikken
([Play Console Help](https://support.google.com/googleplay/android-developer/answer/11926878)).

Tests: `test/android.test.mjs` (project, assetlinks, workflow, winkelteksten,
plaatjes) en `test/android-sleutel.test.mjs` (de sleutel tegen een nagebootste
Storage, met de echte keytool). In `test/premium.test.sql` een blok voor de
privé-map; `test/site.test.mjs` kijkt dat `.well-known` online komt en
`android/` niet.

**Danny moet** (BEDIENING §21): een ontwikkelaarsaccount bij Google, de app
aanmaken, 12 testers zoeken, de `.aab` uploaden in een gesloten test, mij de
SHA-256 van de app-ondertekening van Google sturen, de winkelpagina en
App-content invullen, en na 14 dagen productietoegang aanvragen.

**Ik moet daarna**: de vingerafdruk van de uploadsleutel (uit de eerste run op
main) en die van Google in `site/android.mjs` zetten; als de app voor iedereen
in de winkel staat de link op de site (`winkel`).

**Na de merge (24 oktober).** De merge door de automerge startte de workflow
niet: GitHub start geen workflows vanuit een push die een workflow met
`GITHUB_TOKEN` doet, behalve via `workflow_dispatch`. Ik heb hem met de hand
gestart (run 4): de uploadsleutel is gemaakt (`uploadsleutel.json`, 5,9 kB, in
de privé-map), de `.aab` gebouwd en nagelopen, en de winkelbijlage gemaakt.
De vingerafdruk van de uploadsleutel staat nu in `site/android.mjs`. De
automerge start de workflow voortaan zelf na een merge die dezelfde paden raakt
als "push" in `android.yml` (`actions: write`, `createWorkflowDispatch`);
`test/android.test.mjs` houdt de paden gelijk. Dat werkt pas vanaf de merge
van die wijziging, want de automerge draait met de versie op main.

Onderweg zakte de build op de pull request twee keer, allebei in het project:
`versionCode (a ?: b).toInteger()` leest Groovy als een aanroep met daarna
`.toInteger()` op null (nu `Integer.parseInt(...)`), en androidbrowserhelper
2.7.4 vraagt minSdk 24 terwijl Bubblewrap 21 invult. Ook stond de versienaam
leeg: de sleutel in `twa-manifest.json` heet `appVersion`.

## De app op het beginscherm van een iPhone (24 oktober)

Danny: "Moeten we nog iets aanpassen voor de iPhones, zodat het scherm optimaal
benut wordt?" Wel drie dingen:

- **De statusbalk**: zonder `apple-mobile-web-app-status-bar-style` is die op
  een iPhone een vaste witte strook met zwarte letters, ook boven een donkere
  app. Nu `black-translucent`: de app loopt eronder door. Die letters zijn
  altijd wit, dus `body::before` legt er een vaste strook onder in
  `--statusbalk` (in het licht `#0b0b0c`, in het donker `#15161a`, de kleur
  van de kop; ook bij een zelf gekozen thema). `body` krijgt `--boven`
  bovenaan, de kop plakt op `--boven`.
- **De randen**: `--boven`, `--onder`, `--links` en `--rechts` uit
  `env(safe-area-inset-*)` op `:root`, en alle bestaande `env()` gebruiken die.
  De knoppen Opslaan en Wis alles in een race (`.opslaanbalk`, sticky onderaan)
  stonden onder het streepje onderin; nu `padding-bottom: var(--onder)`. Ook
  de foutmelding onderin, en liggend de zijkanten (body en tabbalk). In Safari
  en op Android zijn die randen 0: daar verandert niets.
- **Het opstartscherm**: iOS maakt er geen uit het manifest, en liet een witte
  flits zien. `scripts/maak-opstartbeelden.mjs` tekent er twaalf (donker, de P
  en de naam), per iPhone-maat van de 8 tot en met de 17 en de Air, en schrijft
  de links in `app/index.html` tussen `<!-- opstartbeelden -->`. 800 kB in
  `pictogrammen/opstart/`; een browser haalt ze niet op, alleen een iPhone bij
  het op het beginscherm zetten.

Tests: `test/iphone.test.mjs` (nieuw): de kop van de app, de opstartbeelden
(maat per toestel), en met de randen van een iPhone 15 nagedaan via de
variabelen: alles onder de statusbalk, de strook met contrast voor witte
letters in licht en donker, de kop die blijft plakken, tabbalk, knoppen in een
race en foutmelding boven het streepje, liggend vrij van de inkeping, en
zonder randen geen verschil.

**Danny moet:** niets. Wil hij het opstartscherm zien: de app opnieuw op het
beginscherm zetten, maar alleen met een gekoppeld account.

**Daarna: de statusbalk terug naar de gewone.** Danny stuurde een
schermafdruk: bovenin een grijze waas met zwarte letters, lelijk. Sinds iOS
26(.1) legt de iPhone over een beginschermapp met black-translucent zelf een
waas, en CSS haalt die niet weg (WebKit-bugs 301108 en 317153). Nu
`apple-mobile-web-app-status-bar-style` op `default`: de app begint onder de
statusbalk, en die krijgt de kleur uit theme-color. Dat zijn nu twee
metatags (licht #ffffff, donker #15161a, de kleur van de kop) met media, en
`kleurStatusbalk()` zet ze allebei op de gekozen kleur als je zelf een thema
kiest. De CSS voor de doorzichtige balk (--boven, body::before) blijft voor
wie de app al zo op het beginscherm had; bij de gewone balk is --boven 0.
Een iPhone leest de stijl alleen bij het op het beginscherm zetten. Het
opstartscherm verscheen bij Danny ook niet; open: welk model, en staat
Weergave op Groter (dan is de schermmaat anders en past geen plaatje).

**Daarna: een opstartscherm in de app zelf.** Ook na opnieuw zetten geen
opstartbeeld bij Danny (iPhone 17 Pro Max, iOS 27.0.1, Weergavezoom
Standaard: de maat klopt dus). iOS 27 toont `apple-touch-startup-image` kennelijk
niet meer. Nu `#opstart` bovenin de body: het logo en de naam op `--paneel`
(de kleur van de kop en de statusbalk), alleen bij
`display-mode: standalone`. `opstartWeg()` na het opstarten (na `hervat()`,
de demo of geen verbinding) laat het wegvagen; een los scriptje haalt het na
zes seconden altijd weg, ook als de module misgaat. Het wacht nergens op: het
staat er alleen zolang de app toch laadt. De opstartbeelden blijven staan voor
oudere iOS. Test: blok 6 in `test/iphone.test.mjs`.

**Daarna: de iPhone Duo** (de opvouwbare, sinds 23 oktober te koop). Danny
vroeg of de app daar ook goed op staat. De indeling past zich al aan elke
breedte aan; nagelopen op het buitenscherm (466 x 678), het binnenscherm
(626 x 890) en dat dwars (890 x 626): niets steekt uit, de tabbalk staat
onderaan boven het streepje. Erbij: drie opstartbeelden (dicht, open, open
dwars), dus vijftien in totaal (1,1 MB). Apple gaf alleen schermpixels
(1398 x 2034 en 1878 x 2670); de CSS-maten zijn die gedeeld door 3, zoals bij
alle iPhones sinds de X. Klopt dat op het toestel niet, dan blijft alleen het
opstartscherm wit; verder gaat er niets mis. Test: blok 5 in
`test/iphone.test.mjs`.

## Rechten per tabel in schema.sql (26 oktober)

**Aanleiding.** Mail van Supabase: vanaf 30 oktober 2026 krijgt een nieuwe
tabel in public niet meer vanzelf rechten voor anon, authenticated en
service_role. Zonder grant zegt de app "permission denied". Bestaande tabellen
houden hun rechten; het raakt een nieuwe tabel, en het opnieuw opbouwen van de
database uit `schema.sql` (een nieuw project na een ramp).

**Gedaan.** Direct na elke `create table` in `schema.sql` een `grant all on
table`. De acht tabellen die de app leest (pools, pool_members, races,
questions, pool_questions, answers, jokers, push_abonnementen) voor anon,
authenticated en service_role, zoals Supabase het deed; de tien voor de sync
en het beheer alleen voor service_role, en poule_controle ook. De bestaande
revokes verderop halen weg wat niet mag, dus de uitkomst is precies wat er in
productie staat (nagekeken met information_schema.role_table_grants). In
productie hoefde niets te veranderen.

`test/auth-nabootsing.sql` maakt nu ook de rol service_role (Supabase heeft
die, gewone PostgreSQL niet). `test/schema-objecten.test.mjs` zakt als een
tabel geen grant heeft, of als die na een revoke van die tabel staat.

**Bij een nieuwe tabel:** de grant er direct onder, anders zakt die test.

**Danny moet:** niets.

## Meldingen op het goede moment vragen (26 oktober)

**Aanleiding.** Danny: "mensen moeten er achter komen dat er notificaties
zijn. Dus met de onboarding vragen om notificaties", en: "als mensen hun poule
niet hebben ingevuld en random krijgen. Dan ook een reminder. Vergeten in te
vullen? Zet notificaties aan." Tot nu toe stond de knop alleen onder Profiel.

**Gebouwd, in `app/index.html`:**

- **Rondleiding, stap 4 `meldingen`** ("Mis geen deadline"), als laatste.
  Alleen als `meldingStapKan()`: push kan op dit toestel en
  `Notification.permission` is nog `default`. De knop roept `pushAanzetten()`
  aan, dezelfde weg als onder Profiel; de vraag van de browser komt dus pas na
  de tik. Weigeren of wegklikken telt als overslaan. `rondleidingKlaar()`
  noemt overgeslagen meldingen erbij (vier nieuwe zinnen, met het account en
  het beginscherm), maar niet na een weigering, want dan kan het onder Profiel
  ook niet meer. Niets overgeslagen: dan blijft "Meldingen staan aan op dit
  toestel." staan.
- **Een iPhone in Safari** heeft geen PushManager, dus geen stap; de
  beginscherm-stap zegt nu dat de app je vanaf het beginscherm een seintje kan
  geven (`data-meldingen-later`).
- **`meldingKaart()` op het racesscherm**, onder de kaart van een lege poule.
  Twee redenen (`meldingKaartReden()`): `gemist` (de app vulde in de race met
  de laatste voorbije deadline een top 10 voor je in, en je vulde eerder in
  deze poule wel zelf iets in; `gemisteRace()`) en `app` (je draait de app
  vanaf het beginscherm). Alleen als meldingen op dit toestel uit staan en het
  kan; daarvoor vraagt `knoopMeldingKaart()` één keer `pushInlezen()` als er
  een reden is. In Safari op een iPhone wijst de kaart bij `gemist` naar de
  stappen onder Profiel. Nu niet: `poule:gemistweg` (het race-id, dus terug bij
  de volgende gemiste race) of `poule:meldingappweg` (voorgoed).
- 13 nieuwe zinnen in ENGELS en de vijf taalbestanden.

**Beheer.** `beheer_overzicht()` geeft ook `meldingen_spelers` (spelers met
minstens één toestel) en `meldingen_7d` (toestellen van de laatste zeven
dagen). De tegel **Meldingen aan** laat het aantal spelers zien, hun deel van
alle spelers en de nieuwe toestellen. In productie gezet via MCP (alleen die
functie); alle regels van de controletabel staan goed.

**Tests:** `test/meldingen-vragen.test.mjs` (nieuw, 50 controles), met een
nagebootste pushdienst die zijn toestand bewaart over herladen heen. Acht
mutaties op de nieuwe code zakken allemaal. `test/beheer.test.mjs` en
`test/beheer.test.sql` tellen de meldingen in het overzicht.

**Bewust niet:** de vraag van de browser meteen bij binnenkomst (dat kost de
kans voorgoed als iemand nee zegt), en de kaart na een gemiste losse vraag
(de herinnering kijkt alleen naar de top 10, dus daar had een melding niet
geholpen).

**Danny moet:** niets. **Volgende:** "iemand een tik geven", als premium
(ROUTEKAART, Een seintje op je telefoon).

## Iemand aantikken (premium, 26 oktober)

**Aanleiding.** Danny: "een tik functie als iemand nog niet z'n poule heeft
ingevuld. Dat er een notificatie word gegeven aan die persoon", en "2 word een
premium optie". Op de vraag of de sleutel van de meldingen daarvoor ook in
Supabase mocht staan: "Ja, ook in Supabase".

**Database (`schema.sql`).**
- Tabel `tikken` (één rij per tik, `unique (race_id, aan_member)`), dicht voor
  anon en authenticated.
- `tik_geven(p_van, p_race, p_sessie, p_aan)`, alleen voor service_role: premium,
  allebei in de poule, niet jezelf, sessie open en binnen zeven dagen, de poule
  stelt die top 10, de ontvanger leverde hem nog niet in (zelfde regel als
  `nogNietIngevuld()` in de app), één per ontvanger per race. Elke fout heeft
  een vaste hint (`tik_al`, `tik_ingevuld`, `tik_dicht`, `tik_premium`, ...).
  Ruimt tikken ouder dan zestig dagen op.
- `tik_ontvangers(p_tik)`: alle toestellen van de ontvanger, via zijn account
  ook die uit een andere poule.
- `push_sleutel_zetten()`, `push_sleutel()` en `push_sleutel_vingerafdruk()`:
  de sleutel in de Vault (`vault.secrets`, naam `push_sleutel`), alleen voor
  service_role. In plpgsql, omdat een kale PostgreSQL geen Vault heeft.
- `poule_ophalen()` geeft `tikken` mee: wie er voor een open sessie al getikt
  is, niet door wie. De controletabel kent de nieuwe tabel en functies.
- In productie gezet via MCP.

**Versturen.** `supabase/functions/tik/` is een Edge Function (`index.ts`):
die kijkt met `getUser()` van wie de sessie is en laat de rest aan
`tik-kern.mjs` (sleutel uit de Vault, `tik_geven`, de toestellen, versturen,
`verstuurd` vastleggen). `push-web.mjs` is web push met WebCrypto, omdat
WebCrypto ook in Deno draait; dezelfde RFC's als `scripts/push.mjs`, met de
publieke helft erbij. De titel van de melding staat in
`scripts/herinneringen.mjs` (`tik`, zeven talen), waarvan een kopie naast de
functie staat. Uitgerold via MCP, verify_jwt aan.

**De sleutel in de Vault.** `scripts/vault-sleutel.mjs`: de sync zet
`VAPID_PRIVE`, de publieke helft en `PUSH_CONTACT` in de Vault als de
vingerafdruk anders is. Zolang hij er niet staat zegt de app "aantikken lukt
nog niet" en biedt hij een berichtje aan; er wordt dan niets vastgelegd.

**App.** Eerst `tikRij()` op de weekendkaart; sinds 27 oktober `tikKnop()` in
de lijst De poule op het racescherm (zie hieronder). Alleen met premium, alleen
als de sessie binnen zeven dagen sluit; `tikGeven()` via
`db.functions.invoke('tik')`, "aangetikt" voor wie getikt is (`S.tikken`), en
"Stuur bericht" (`S.tikDelen`) als er geen melding uit kon. De premium-uitleg noemt de tik; de privacyverklaring (app en
`site/privacy.mjs`) zegt wat er bewaard wordt en dat het na twee maanden
weggaat. 13 + 1 nieuwe zinnen in zeven talen.

**Tests.** `test/tik.test.sql` (29 controles, in tests.yml), met een
nagebootste Vault in `test/auth-nabootsing.sql` (en service_role met
bypassrls, zoals bij Supabase); `test/tik-versturen.test.mjs` (27: het
testvector uit RFC 8291 met WebCrypto, VAPID, `stuur()`, de kern met een
nagebootste client, de kopie, de Vault-stap); `test/tik.test.mjs` (19, in de
browser, met een nagebootste functie in `test/nabootsing-supabase.mjs`).
Mutaties: zes op de app en acht op de database, allemaal gevangen.

Daarnaast één keer de functie zelf in Deno 2.9 gedraaid, met de echte
supabase-js, tegen een nagebootste Supabase en pushdienst (12 controles):
opstarten, CORS, 401 zonder sessie, de hint bij een weigering, een verlopen
abonnement opgeruimd, en een melding waarvan de VAPID-handtekening klopt en die
ontsleutelt tot "Danny tikt je aan". Niet in de testreeks: daar is geen Deno.
De upgrade van productie is vooraf nagespeeld op een kopie van het oude schema
(daarna `test/tik.test.sql`: 29 van 29).

**Reservekopie.** `tikken` staat in `TABELLEN` van `scripts/reservekopie.mjs`,
en zijn teller schuift na het terugzetten door, net als die van races en
sync_runs. Daarvoor is `id` "generated by default" (eerst "always": dan
weigert PostgreSQL de eigen nummers bij het terugzetten); `schema.sql` zet dat
ook om in een database die de eerste versie al had, en in productie is het
gedaan. `test/reservekopie-terugzetten.mjs` vult en controleert nu ook een tik.
Let op: de reservekopie bewaart 90 dagen, langer dan de twee maanden van een
tik (en de vijf weken van `actief`). Sinds 27 oktober zegt de
privacyverklaring dat ook (hieronder).

**Danny moet:** niets. **Na de merge:** de sync één keer draaien, dan staat de
sleutel in de Vault.

## De reservekopie in de privacyverklaring (27 oktober)

**Aanleiding.** Bij de tik bleek dat de verklaring "na twee maanden weg", "na
vijf weken" en "niet terug te draaien" belooft, terwijl de nachtelijke
reservekopie (BEDIENING §13a) alles 90 dagen bewaart, ook wat iemand
verwijdert. Die kopie draait echt: elke nacht een bijlage van ongeveer 20 kB.

**Wat er nu staat.** In de app, onder "Hoe lang": "Voor als er iets misgaat,
wordt alles elke nacht versleuteld gekopieerd, naar GitHub. Die kopie wordt na
90 dagen weggegooid; wat je verwijdert, staat daar dus nog hoogstens 90 dagen
in." (zeven talen; zonder het woord database, voor `gewone-taal.test.mjs`). Op
de site (NL en EN) hetzelfde met iets meer uitleg: versleuteld, bij GitHub,
alleen om terug te zetten. Bijgewerkt op 27 oktober.

**Tests.** `privacy.test.mjs` kijkt of de zin in de app staat;
`privacypagina.test.mjs` leest `retention-days` uit `reservekopie.yml` en eist
dat app en site dat getal noemen. Beide mutaties (zin weg, ander getal)
gevangen.

**Danny moet:** niets.

## De tik op het racescherm, en geen emoji (27 oktober)

**Aanleiding.** Danny, met een schermafdruk van de weekendkaart en van het
racescherm: "Ik wil echt geen emojis. En wat als er nou 100 man in zo'n poule
zitten. Kan je niet beter hier de tik optie zetten. Bij de race onderop."

**De tik.** Weg van de weekendkaart (daar stond een rij knoppen met een
handje, één per speler; bij honderd man een muur). Nu in `pouleKaart()` op het
racescherm, in de lijst De poule die er al voor iedereen was: bij wie zijn top
10 voor dat tabblad nog niet invulde staat **Tik aan** waar anders "nog niet"
staat. Daarna "aangetikt", of **Stuur bericht** als er geen melding uit kon.
`tikKan(r, welk)` kijkt naar de deadline van dat tabblad (en of de poule die
top 10 stelt), niet meer naar de eerstvolgende sessie; het bericht van Stuur
bericht noemt die race en sessie. "Herinner ze" op de weekendkaart blijft (dat
is het groepsbericht van de poulebaas). En "nog geen top 10" op de weekendkaart
noemt bij een grote poule de eerste vijf en "en nog 95" (`kortWie()`; zes
schrijft hij nog uit); de hele lijst staat op het racescherm. Nieuwe zinnen: Tik aan, aangetikt,
Stuur bericht, en de twee meldingen zonder het envelopje, in zeven talen.

**Geen emoji.** Ook niet in de berichten voor de groepsapp (de uitslag, de
stand, de samenvatting, de herinnering, je seizoen): de medailles werden het
plekgetal, en de finishvlag, de beker, de grafiekjes, de poppetjes, de roos,
de wekker, het handje en het pijltje vooruit zijn weg. De winnaar van een
tussenklassement op het scherm heeft geen beker meer. Tekens die als tekst
getekend worden (✓ ✕ ☆ → en het sterretje van de joker) blijven.
`test/geen-emoji.test.mjs` bewaakt de app, de vertalingen, de meldingen, de
mails, het beheer en de site.

**Tests.** `tik.test.mjs` herschreven voor het racescherm (23 controles; zes
mutaties gevangen: zonder premium, zonder zeven dagen, ook bij jezelf,
"aangetikt" vergeten, een emoji terug op de knop, alle namen op de
weekendkaart). De groepsapptests
(`groepsapp`, `uitslag-delen`, `groepsapp-hulp`) verwachten geen emoji meer.

**Danny moet:** niets.

## Een nieuw scherm begint bovenaan (28 oktober)

**Aanleiding.** Danny: "Als ik schroll naar beneden en ik druk ergens op dan
staat de pagina niet bovenaan. Maar op de plek wat ik heen scrolde." Op een
telefoon scrolt de hele pagina, en die bleef staan als de app de inhoud
verving: een race openen onderaan de kalender gaf het racescherm halverwege.

**De oplossing.** `scrolBijNieuwScherm()`, aangeroepen aan het eind van
`render()` en na het openen en sluiten van iemands inzending (die tekent
alleen het paneel). `welkScherm()` is de sleutel van een scherm: de poule, de
weergave onderin, de race, het tabblad en wiens inzending. Is die anders dan
bij de vorige keer tekenen, dan naar boven (de pagina, en op een breed scherm
de kolommen); zo niet, dan blijft alles staan, zodat een coureur kiezen of
iemand aantikken onderaan niet terugspringt. Ook een ander tabblad van de race
begint bovenaan (dat deed de app al, via het invliegen van het paneel; nu met
opzet). Een scroll-luisteraar onthoudt per scherm waar je stond, en de pijl
terug (`terugNaarVorige`) en "terug" bij een inzending zetten je daar weer neer.
Opslaan brengt je naar de lijst, en die begint bovenaan, waar de melding staat.
Na het tekenen zet `herstelFocus()` de focus op de nieuwe inhoud; dat kan nog
een stukje scrollen, vandaar ook een keer in het volgende beeld (zoals
`naarBoven()` bij de rondleiding).

**Meegevonden.** "Tik aan" deed niets meer nadat je een coureur koos: het
paneel wordt dan opnieuw getekend zonder `knoopTik()`. Nu roept
`invulWeergave()` die zelf aan; `tik.test.mjs` kiest eerst een coureur.

**Tests.** `test/scrollen.test.mjs` (19 controles; op de oude app zakken er
vijf, waaronder "het racescherm begint bovenaan: 642"). Mutaties gevangen:
terug zonder de oude plek, bij elke hertekening naar boven, een inzending
zonder naar boven, en "Tik aan" zonder `knoopTik()` in het paneel.

**Danny moet:** niets.

## Toegang: een nieuwe code, of op slot (28 oktober)

**Aanleiding.** Danny, bij de herinnering in WhatsApp met de link erin: "de
code staat heel duidelijk in de link. Is dit geen lek oid? Moet dat niet beter
afgeschermd worden?" Mijn antwoord: geen lek, de code is de uitnodiging (wie hem
heeft kan meekijken en meedoen, niet meer), maar de poulebaas mist een uitweg
als hij ergens belandt waar hij niet hoort. Danny: "Ja" op allebei.

**Database (`schema.sql`).**
- `pools.op_slot` (standaard uit) en `pools_slot_niet_openbaar`: openbaar en op
  slot tegelijk kan niet.
- `poule_nieuwe_code(p_pool)`: alleen de poulebaas (`mag_beheren`), met een
  sessie, niet voor de open poule (`code_vast`). Zes tekens uit
  `gen_random_uuid()`, nooit een code die al bestaat.
- `pools_misbruik_bewaken()` weigert een andere `join_code` via de API
  (`code_via_functie`): eerst kon een poulebaas zelf elke code zetten.
- `poule_meedoen()` weigert op slot (`poule_op_slot`), ook een extra speler.
- `poule_ophalen()` geeft wie er niet in zit (en er geen speler in zette) van
  een poule op slot alleen `{"op_slot": true}`: geen naam, geen spelers.
- `poule_claim_speler()` weigert op slot ook (`poule_op_slot`), behalve voor wie
  de poule toch al ziet. Anders kwam iemand die de poule bekeek toen hij nog
  open was er alsnog in, met het member_id van een speler zonder account.
- De controletabel: "toegang: nieuwe code en op slot".
- In productie gezet via MCP.

**App.** `toegangBlok()` onder Poule voor de poulebaas, na "vindbaar voor
iedereen": **Maak een nieuwe code** (twee keer tikken, net als account
verwijderen) en **Zet op slot** / **Haal van het slot** (zet ook `is_public`
uit). Op slot staat bij de code dat er niemand meer bij kan in plaats van de
uitnodigingslink, en kan openbaar niet. `pouleBij()` geeft `opSlot` door, zodat
de code intikken, een link, het opstarten en het wisselen van poule zeggen dat
de poule op slot is in plaats van dat de code niet bestaat. `laad()` houdt de
code in het lijstje van je poules bij (`werkCodeInLijstBij()`). 17 nieuwe zinnen
in zeven talen.

**Tests.** `test/toegang.test.sql` (24 controles, in tests.yml; tien mutaties
op de database gevangen) en `test/toegang.test.mjs` (22, in de browser; zeven
mutaties op de app gevangen). De nagebootste Supabase kent `op_slot` (ook bij
claimen) en `poule_nieuwe_code()`.

**Danny moet:** niets.

## De stand als PDF (29 oktober)

**Aanleiding.** Danny, met een schermafdruk van Poule op zijn iPhone: "De pdf
knop werkt niet." **Stand afdrukken of als PDF** riep `window.print()` aan, en
in een app op het beginscherm van een iPhone opent dat geen afdrukvenster: er
gebeurt niets, zonder fout. De test zag het niet, omdat hij `window.print`
zelf verving.

**Wat het nu doet.** De app maakt zelf een PDF (`standPdf()`, zonder
bibliotheek): A4, Helvetica en Helvetica-Bold (die heeft elke PDF-lezer, dus
er zit geen lettertype in het bestand), de naam van de poule, na hoeveel
races, en een tabel met plek, naam, team, weekendzeges en punten. Getallen
staan rechts uitgelijnd met de tekenbreedtes uit de AFM-bestanden
(`PDF_BREEDTE`); een te lange naam wordt afgekapt met een weglatingsteken.
Tekst gaat als WinAnsi; een letter die daar niet in staat, komt er zonder
accent in (ł wordt l) of als vraagteken. Past het niet op één pagina, dan
staan de koppen op elke pagina en onderaan "2/3". `standAlsPdf()`: op een
telefoon (en altijd in de app op het beginscherm) het deelmenu met het
bestand, met daarin Afdrukken, Bewaar in Bestanden en de groepsapp; op een
computer een download. Wegtikken is geen fout; lukt het deelmenu niet, dan
alsnog een download. Twee keer tikken opent het één keer.

Weg: `standAfdrukken()`, de afdruk-CSS (`#afdruk`) en `window.print()`. De
knop heet nu `data-stand-pdf`; de tekst op de knop is dezelfde.

**Dezelfde ochtend, na de eerste versie.** Danny kreeg het deelmenu met de PDF
(2 KB), maar wie op het voorbeeld tikte zag een scherm "tekst" met alleen de
naam van de poule. De app gaf de poulenaam als `title` mee aan
`navigator.share()`, en zijn iPhone maakte daar een los item van. Nu gaat
alleen het bestand mee. Het bestand zelf was goed: poppler, pdf.js en PDFium
(de PDF-lezer van Chrome) lezen en tekenen het zonder fouten.

**Tests.** `test/groepsapp-hulp.test.mjs` leest de PDF terug zonder
bibliotheek: de opbouw (xref, /Size, /Count, /Length, startxref) en de tekst
per regel. Download, deelmenu, wegtikken, mislukken, twee keer tikken, een
poule van 83 spelers op drie pagina's, letters zonder accent, een los haakje,
afkappen, en in het Engels. Vijftien mutaties op de app gevangen. Lokaal ook
nagelopen met poppler (pdfinfo, pdftotext, pdftoppm): geen fouten, en de
plaatjes zien er netjes uit.

**Danny moet:** niets.

## De stand als PDF in de stijl van de site (29 oktober)

**Aanleiding.** Danny, met de werkende PDF op zijn iPhone: "Kunnen we niet het
mooier maken zoals in de stijl van de site enzo met het logo. Of is dat te veel
moeite?"

**Wat het nu is.** Het deelplaatje van de stand (`tekenStandplaatje()`), maar
op A4 en op wit papier, zodat afdrukken geen pot inkt kost: de schuine strepen
rechtsboven (in het accent, of met premium in `merkKleur()`), het logo met
PREDICT THE RACE, het label "stand · seizoen", de naam van de poule in Barlow
Condensed zo groot als hij in twee regels past met het streepje eronder, "na
18 van de 25 races" met de datum in het accent, de koploper in een vlak, dan de
tabel (labels en getallen in Space Mono, namen in Barlow Condensed, de eerste
plek met een accentstreep) en onderaan het adres en de geblokte vlag. Met
premium ook het logo en de sponsor van de poule in de voet, zoals `deelVoet()`.
Volgende pagina's krijgen een kleine kop met de naam van de poule. Kleuren uit
het lichte thema van de app.

**De letters.** Een PDF kan geen WOFF2 bevatten, en de bestanden in
`lettertypen/` zijn bovendien in latin en latin-ext geknipt. Daarom
`scripts/maak-pdf-letters.py` (fontTools): de originelen van Google Fonts
(Barlow Condensed 700 en 600, Space Mono 400 en 700), teruggebracht tot de
tekens van WinAnsi, zonder hints en opmaaktabellen, in `lettertypen/pdf/` met
de licentie ernaast (SIL OFL, inbedden mag). Samen 85 kB. De app leest de
breedtes zelf uit het bestand (`ttfMaten()`: head, hhea, hmtx, OS/2, cmap
formaat 4) en bedt ze in als TrueType met FontFile2, ingepakt met
CompressionStream als de browser dat kan.

**Alvast ophalen.** Het deelmenu mag alleen direct na een tik open, dus bij de
tik moet alles er al zijn. `pdfVoorbereiden()` haalt de letters, het logo en
het logo van de poule op zodra de knop er staat, en zet dan `data-klaar` op de
knop (handig voor de test). Is het er bij de tik nog niet, of lukt het niet,
dan dezelfde opmaak in Helvetica en Courier, zonder logo als dat ook niet
lukte. Een PDF van één pagina is zo'n 75 kB.

**Tests.** `test/groepsapp-hulp.test.mjs`: de vier letters ingebed, met de
breedtes uit de lettertypen zelf, het logo met zijn doorzichtigheid, de
strepen in het accent, de kop, de koploper, de tabel, de getallen rechts
uitgelijnd (Space Mono, 0,612 per teken), de vlag, vier pagina's voor 83
spelers met de naam van de poule op elke; premium: de strepen in de kleur van
de poule, het logo en de sponsor in de voet, het adres er heel naast; zonder
letters Helvetica en Courier; en in het Engels. Veertien mutaties op de app
gevangen. Lokaal nagelopen met poppler (pdfinfo, pdffonts, pdfimages,
pdftoppm), pdf.js en PDFium: alle drie lezen en tekenen het zonder fouten.

**Danny moet:** niets.


## De pole valt op (1 november)

Danny: "Ik miste nu de vraag pole omdat ik vind dat dit niet duidelijk te zien
is." Bij de kwalificatie van Mexico vulde hij zijn top 10 in, sloeg op, en
kreeg een automatische pole (PIA, werd P13). Drie dingen werkten samen:

- de pole was één grijze regel ("pole · kies · 10") onderin de tegel Losse
  vragen, onder de top 10;
- de balk met Opslaan plakt onderaan het scherm, dus wie zijn top 10 invult en
  opslaat, scrolt nooit naar die regel;
- de weekendkaart zette daarna een vinkje bij de kwalificatie, met "Je
  inzending bekijken".

**Wat er nu staat.** Een coureurvraag (pole, winnaar, snelste ronde, snelste
pitstop) is een eigen blok zoals de safety cars: de vraag en de punten erboven,
een plek in de vorm van de top 10 (`.vraagslot`, de letter van de vraag
vooraan) met een gestippelde amber rand zolang hij leeg is, en daaronder in
amber "nog niets gekozen · hier liggen 10 punten". Kiezen gaat nog steeds in
het keuzeblad. Een eigen klasse en niet `.slot`: in de tests is `.slot` de top
10.

Zodra je iets kiest, staat in de balk met Opslaan wat er nog open is ("nog
open: pole · 10 punten", of "nog 6 losse vragen open · 92 punten"). Die balk
plakt, dus die regel zie je terwijl je je top 10 invult. Een tik opent bij één
open coureurvraag meteen het keuzeblad; anders schuift het scherm naar de
eerste open vraag en krijgt die de focus. Opslaan houdt hij niet tegen: de
losse vragen zijn bewust niet verplicht. De bevestiging na opslaan noemt wat er
nog open is (tot drie bij naam, daarboven het aantal). En de weekendkaart: is je
top 10 af maar staat er een losse vraag open in een sessie die nog niet dicht
is, dan zegt de knop "Nog invullen: pole" of "Losse vragen race invullen", en
opent hij de race op dat tabblad (`data-naar-tab`, `openRace(id, startTab)`).

`losseVragenOpen()` rekent uit wat er open is, met de duels als één (net als de
teller "N van M ingevuld"); `mijnLosseOpen()` doet dat voor wat je opsloeg, en
telt een antwoord dat de database alleen als "ingeleverd" meegeeft niet als
open. De uitleg onder Profiel en in de rondleiding over meldingen noemt nu ook
de melding bij de uitslag (zie hieronder). De vertalingen schreef Claude Code.

**Tests.** Nieuw: `test/losse-vragen-in-beeld.test.mjs` (50 controles), en
`test/wis-alles.test.mjs` zoekt bij een gewiste vraag "tik om te kiezen" in
plaats van "kies". 19 mutaties op de app, alle gevangen. Daarbij bleek dat
`page.click()` een plakkend element eerst naar zijn plek onderaan de inhoud
schuift; de test tikt de regel daarom aan zoals een telefoon, met een klik in
de pagina zelf.

**Danny moet:** niets.

## Een seintje als de uitslag binnen is (1 november)

Danny: "En gaan notificaties uiteindelijk geld kosten? Want zo niet zou ik
graag een notificatie willen als de resultaten bekend zijn."

**Kosten: geen.** De meldingen gaan van de sync (GitHub Actions, gratis voor een
openbare repo) en de functie `tik` (Supabase, ruim binnen het gratis deel)
rechtstreeks naar de pushdienst van het toestel (Apple, Google, Mozilla), met
eigen code in `scripts/push.mjs`. Geen betaalde dienst ertussen, en de
pushdiensten rekenen niets per melding.

**De regel** (`scripts/uitslagmeldingen.mjs`, zonder netwerk, net als de
herinneringen): de laatste sessie met een uitslag, alleen binnen een dag na het
begin ervan, één melding per toestel per sessie, niet bij een afgelaste race,
en alleen voor poules die op die sessie iets spelen (`SESSIEVRAGEN`: de top 10
en de losse vragen met dezelfde deadline). Of je zelf iets invulde maakt niet
uit. De melding: "Mexico City: uitslag kwalificatie binnen", "Bekijk je punten
en de stand.", in de taal van het toestel, met de tag `uitslag:<race>:<sessie>`
en de link naar de app. Niet in `herinneringen.mjs`: daar staat een kopie van
naast de functie `tik`, en die hoeft hiervoor niet opnieuw uitgerold.

**Het versturen** staat in `scripts/sync.mjs` (`uitslagMeldingen()`), direct na
de herinneringen, met dezelfde lus (`verstuur(lijst, veld)`). Wat er gestuurd
is, staat per toestel in de nieuwe kolom `push_abonnementen.uitslag_laatst`,
los van `laatst`: op een sprintweekend lopen een uitslag en de herinnering
voor de volgende sessie door elkaar, en een gedeelde kolom zou die herinnering
een tweede keer laten gaan. Mist de kolom (een database waar schema.sql nog
niet opnieuw op draaide), dan stuurt de sync niets en zegt hij dat in de log;
anders ging dezelfde melding elk kwartier opnieuw. De regel kijkt naar de
database en niet naar wat deze ronde schreef, dus een uitslag die de beheerder
met de hand invulde gaat ook mee.

Geen aparte knop om alleen deze uit te zetten: wie ze niet wil, zet meldingen
uit. De privacyverklaring hoeft niet anders: er komt geen gegeven over jou bij,
alleen welke uitslag dat toestel al kreeg.

**Tests.** `test/uitslagmeldingen.test.mjs` (47 controles): de regel, en de
échte sync tegen een nagebootste Supabase en pushdienst. De test ontsleutelt
de melding zoals een browser dat doet (RFC 8291 andersom), en ziet zo de titel,
de tekst, de tag en de link. 16 mutaties op de regel en de sync, alle gevangen.

**In productie** gezet via de MCP: de kolom `uitslag_laatst`. Voor de zes
toestellen die er al waren staat hij op `uitslag:20:quali`: de kwalificatie in
Mexico was op dat moment al twaalf uur oud, en een melding daarover zou bij de
eerste sync na de merge pas komen. De eerste echte melding is die van de race
in Mexico, op 1 november.

**Danny moet:** niets.

## De balk met Opslaan op een iPad (1 november)

Danny, op een iPad liggend: "Klein venster om alles te kijken, die knoppen
staan niet goed." Opslaan, "Opslaan, ook in je andere poules" en Wis alles
stonden onder elkaar, elk over de hele breedte, net als op een telefoon. Met de
kop erbij bleef er op 1000 bij 700 pixels zo'n driehonderd pixels over om je
top 10 in te zien. Daarbij scrolt vanaf 960 pixels de kolom en niet de pagina,
en die kolom had onderaan veertig pixels ruimte: de balk plakte daarboven, met
de inhoud die eronder doorschoof en door de doorzichtige bovenkant heen te zien
was.

**Nu.** Vanaf 600 pixels staan de knoppen naast elkaar: Wis alles links, "ook
in je andere poules" met een rand (op een telefoon is dat een tekstknop), en
Opslaan, die de rest van de ruimte vult; past hij er niet naast (de smalle
rechterkolom op een groot scherm, of net boven 600 pixels), dan een eigen regel
over de hele breedte. "Nog open" staat erboven. Alleen met CSS (`order` en
`flex`), dus in de volgorde van de pagina staat Opslaan nog vooraan. Vanaf 960
pixels heeft de kolom met een opslaanbalk geen ruimte meer onderaan
(`.kol:has(.opslaanbalk)`), en heeft de balk zelf een dichte achtergrond, een
lijn erboven en de ruimte onderaan. Op een iPad liggend is de balk nu 125 pixels
hoog (met "nog open") in plaats van 246, en het venster ruim 480 pixels. Op een
telefoon is niets veranderd.

**Tests.** `test/opslaanbalk.test.mjs` (25 controles) op 1000 bij 700, 1440 bij
900, 744 (iPad mini staand), 600 en een telefoon. Tien mutaties op de CSS, alle
gevangen.

**Danny moet:** niets.

## Gratis meespelen, extra's later: de teksten gelijk (1 november)

Danny: "De site en de app beloven dat alles gratis is, maar er zijn
premiumfuncties (eigen profiel, teams, eigen vragen, tussenklassementen,
aantikken). Trek de teksten gelijk." De lijn, nu overal hetzelfde: meespelen is
en blijft gratis, zonder advertenties. Alles wat je nodig hebt voor een poule
met vrienden zit erin. Voor grote poules en bedrijven komen er later extra's
tegen betaling. Geen prijs zolang betalen niet live staat. Eerst in het Engels
geschreven, daarna de andere zes talen.

**Wat er stond en wat er nu staat.**

- **Voorpagina, zeven talen.** Het cijfer bij de 0 beloofde dat het voor altijd
  zo bleef; nu "0 euro om mee te spelen" (en "euros to play", "Euro zum
  Mitspielen", enzovoort). De FAQ "Is Predict the Race gratis?" zei dat elke
  functie voor iedereen beschikbaar was; nu de lijn hierboven. Nieuw: de FAQ
  "Wat kost premium en wat krijg je?", met wat er nu in zit (teams, eigen
  vragen, tussenklassementen, de tik, hulp voor de groepsapp, de stand als
  bestand, logo, kleur en sponsorregel), dat betalen nog niet aanstaat en dat
  je het tot die tijd aanvraagt bij het contactadres. In `site/teksten.mjs`
  staat daar `{contact}`: op de pagina wordt dat een maillink, in de JSON-LD en
  llms.txt het adres als tekst. De FAQ over geld zegt in het Nederlands, Engels
  en Portugees nu "je speelt niet om geld" in plaats van "er zit geen geld in":
  met betaalde extra's zit er straks wel geld in het product, alleen niet in
  het spel.
- **De gids over organiseren, de werkpoule, zeven talen.** Er stond dat een
  poule geen maximum aantal spelers heeft en dat er geen zakelijk tarief is.
  Dat eerste klopte al niet (standaard 500, `pools.max_spelers`), het tweede
  straks niet meer. Nu: iedereen speelt gratis mee, ook met het hele bedrijf,
  en extra's als teams per afdeling, eigen vragen en een eigen logo komen later
  tegen betaling; om mee te spelen heb je ze niet nodig.
- **Vergelijking (NL, EN):** "Gratis meespelen, zonder advertenties en zonder
  prijzen; later betaalde extra's voor grote poules".
- **Over (NL, EN):** "fanproject zonder verdienmodel, geen betaalde functies,
  iedereen kan alles gebruiken" werd de lijn, met "betalen staat nog niet aan".
- **llms.txt:** de regel "Price:" volgt de lijn. De JSON-LD houdt
  `price: '0'` en `isAccessibleForFree: true`: meespelen kost niets, en zolang
  betalen niet aanstaat komt er geen tweede aanbod met een prijs.
- **README, de pitch** in `docs/zoekplan/3-geo.md` (NL, EN, ook daar stonden het
  maximum en het zakelijk tarief) en de rij over gratis in
  `docs/zoekplan/2-aeo.md`.
- **De app, zeven talen.** De poulebaas van een poule zonder premium ziet onder
  Poule nu "premium: extra's voor grote poules" (was "eigen logo en kleur"),
  met "Meespelen blijft gratis, en alles voor een poule met vrienden zit al in
  de app", de lijst met extra's en "Betalen kan nog niet. Wil je de extra's nu
  al? Mail dan ...". De melding als aantikken niet mag: "Aantikken is een extra
  van premium, en dat staat in deze poule niet aan." In het welkomstblok:
  "Gratis om mee te spelen, en je hebt geen wachtwoord nodig. Je speelt niet om
  geld: ...". De andere premiumfuncties (teams, eigen vragen,
  tussenklassementen, hulp voor de groepsapp, de tik) zijn zonder premium niet
  te zien, en niets ervan staat gratis spelen in de weg.
- **ROUTEKAART (Premium, stap 2) en BEDIENING §10:** OpenF1 is alleen gratis
  voor niet-commercieel gebruik. Met betaalde extra's is Predict the Race
  commercieel, dus vóór betalen aanstaat is toestemming of een licentie van
  OpenF1 nodig, of een andere databron voor kalender, deelnemers en uitslagen.

**Tests.** Nieuw: `test/gratis-belofte.test.mjs` (73 controles, zonder
browser). Hij doorzoekt de hele repo (zo'n 400 tekstbestanden, ook de docs) op
de oude beloftes en hun vertalingen in zeven talen, met hele woorden: dat elke
functie gratis is, of dat het tot in de eeuwigheid zo blijft. Wat online staat (de site,
llms.txt, de app en zijn vertalingen, de README) mag daarbij ook niet zeggen
dat alles gratis is; in de docs mag dat wel, als citaat, want zo begint
Danny's eigen zin hierboven. Verder het cijfer, de twee FAQ's per taal op de
pagina, in de JSON-LD en in llms.txt, de maillink, dat er nergens een bedrag
bij premium staat en dat de JSON-LD één aanbod van 0 heeft, en de teksten in
de app in zeven talen. Negentien mutanten (de oude zinnen terug, "alles
gratis" op de site of in de app, een prijs in de FAQ of de app, een tweede
aanbod in de JSON-LD, de maillink weg, een FAQ weg, een vertaling zonder "nog
niet"), alle gevangen. Bijgewerkt: `premium.test.mjs` (de nieuwe
uitleg in het Nederlands en Engels, en dat het label de extra's noemt),
`periodes.test.mjs` en `geo.test.mjs` (de regel "Price:").

**Danny moet:** niets voor deze PR. Vóór betalen live gaat: de voorwaarden van
OpenF1 lezen en toestemming of een licentie regelen (ROUTEKAART, Premium stap
2). Ik kon ze vanuit deze omgeving niet nalezen: openf1.org is hier niet
bereikbaar.

## OpenF1: het besluit over betalen, en de bron met de licentie (1 november)

Danny, op de vraag of hij de voorwaarden van OpenF1 wilde lezen: "Ik ga niks
lezen. Bepaal maar." Het contactadres in de FAQ over premium mag blijven.

**Wat er vaststaat.** De LICENSE in github.com/br-g/openf1 is CC BY-NC-SA 4.0:
gratis, alleen niet-commercieel, met naamsvermelding, en wat je eruit afleidt
onder dezelfde licentie. Hun documentatie zegt dat historische data gratis is
zonder account, en dat realtime data een betaald abonnement vraagt. Een
commerciële licentie staat nergens te koop; voor speciale vragen is er een
formulier op openf1.org/contact (geen mailadres). Jolpica, de opvolger van
Ergast, heeft dezelfde licentie (commercieel via admin@jolpi.ca). openf1.org
zelf is vanuit deze omgeving niet bereikbaar; de repository wel.

**Het besluit** (BEDIENING §10, ROUTEKAART Premium stap 2):

- Betalen gaat pas aan met schriftelijke toestemming van OpenF1. De aanvraag
  gaat via het formulier, op het moment dat betalen echt begint; de Engelse
  tekst staat klaar in BEDIENING §10.
- Geen overstap: een andere gratis bron heeft dezelfde beperking.
- Zegt OpenF1 nee, of vraagt het een bedrag dat niet past, dan blijft premium
  gratis en met de hand aangezet, en gaat de regel over extra's tegen betaling
  van de site en uit de app.
- Het betaalde account van OpenF1 is niet nodig: de sync wacht tot na een
  sessie (BEDIENING §11).

**Wat er nu al veranderd is: de naamsvermelding.** De licentie vraagt de bron
én de licentie te noemen. Dat stond alleen in de voet van de zeven
voorpagina's, en zonder licentie. Nu:

- in de voet van elke pagina van de site (ook de gidsen, de racepagina's, de
  over-pagina's en de privacyverklaring): "Uitslagen via OpenF1
  (CC BY-NC-SA 4.0)", met een link naar openf1.org en naar de licentie
  (`rel="license"`);
- in llms.txt een regel "Data license", ook voor de racecijfers die de site
  eruit afleidt;
- in de README: de racegegevens en wat eruit afgeleid is (de cijfers op de
  racepagina's en in `site/data`) vallen onder CC BY-NC-SA 4.0, niet onder
  "alle rechten voorbehouden". LICENSE zelf noemt alleen code, teksten,
  ontwerp en afbeeldingen, dus die bleef zoals hij was;
- in de app onder Profiel, bij "over Predict the Race", een regel in kleine
  letters: "De kalender en de uitslagen komen van OpenF1, onder de licentie
  CC BY-NC-SA 4.0", met links in een nieuw venster, in zeven talen.
  `test/gewone-taal.test.mjs` verbiedt OpenF1 in de teksten van de app; deze
  regel is daar nu een uitzondering, net als de privacyverklaring, omdat de
  licentie erom vraagt. Het is geen melding over hoe de uitslag binnenkomt.

**Tests.** Nieuw: `test/openf1-licentie.test.mjs` (18 controles): de voet van
de zo'n 90 pagina's, llms.txt, de README, het besluit in BEDIENING en
ROUTEKAART, en de regel in de app in vier talen in de browser. Elf mutanten,
alle gevangen.

**Danny moet:** niets, tot betalen echt begint. Dan plak je de tekst uit
BEDIENING §10 in het formulier op openf1.org/contact.

## Een extra moment per weekend, PR 1: snelle winst (1 november)

Danny: "Spelers komen nu alleen naar de app om in te vullen en de uitslag te
zien. Geef ze een extra moment per weekend, en stuur de momenten die er al zijn
via de site." In de bezoeken van de laatste dertig dagen is vrijdag de stilste
dag: 25 van de 476 app-bezoeken, tegen 116 op zaterdag en 102 op zondag. Twee
PR's; dit is de eerste. Het plan staat in ROUTEKAART, "Een extra moment per
weekend".

**1. Een link in alles wat naar buiten gaat.** De tekst van Deel de uitslag
(`groepsappTekst()`) en die van de stand (`standTekst()`) eindigen met een
korte link naar de racepagina van die GP, in de taal van de speler, met
`?ref=groepsapp`. Zonder racepagina: de voorpagina in die taal. In
kalender.ics wijst de URL van elk item naar de racepagina (`?ref=kalender`),
met de app-link in de beschrijving. Op het uitslagscherm staat naast Deel de
uitslag de knop "Tijden en cijfers van deze GP" (`?ref=app`, nieuw venster),
alleen als er een pagina is. Welke race een pagina heeft, zet de sync in de
nieuwe kolom `races.pagina` (`scripts/racepagina.mjs`: uit
`site/data/races-<jaar>.json`, en alleen als `races/<jaar>/<slug>/index.html`
echt in de repo staat). De app maakt er de url van met `RACEMAP`, dezelfde
mappen als `RACE_TEKST` in `site/races.mjs` (een test houdt die gelijk).

**2. De vrije trainingen in de app.** De sync zet per weekend het rooster van
de vrije trainingen in de nieuwe kolom `races.vrije_trainingen`, en een half
uur na het einde van een training de top 10 (`session_result`, met code en naam
uit de deelnemerslijst). De regels staan in `scripts/vrijetrainingen.mjs`.
Een 401 of 404 slaat hij over; na de race haalt hij niets meer op. jsonb geeft
de sleutels in een andere volgorde terug, dus `zelfdeRooster()` vergelijkt met
gesorteerde sleutels, anders schreef de sync elke run hetzelfde rooster weg.
Op het invulscherm de tegel Vrije trainingen: per training de top 10, rechts
jouw plek nu (of een streepje), de nieuwste training open.

**3. Eén melding op vrijdagavond.** Na VT2, op een sprintweekend na VT1: "VT2
is binnen: Norris was het snelst. Je top 10 kan nog tot zaterdag 19:00." Ook
voor wie al ingevuld heeft. Hooguit één per toestel per weekend (kolom
`training_laatst`, tag `training:<race>`), alleen als de poule nog een top 10
open heeft met minstens een uur te gaan, met de deadline van de eerste top 10
die de poule speelt. De tijd in de tijdzone van het toestel (nieuwe kolom
`tijdzone`): de app schrijft hem bij het aanzetten, bij een taalwissel, en
één keer bij het openen als hij anders is dan wat dit toestel het laatst
wegschreef (`poule:tijdzone` in localStorage); zo krijgen ook de toestellen
die meldingen al aan hadden hem. Zonder tijdzone noemt de melding de sessie.
De wekker: `trainingWekker()` in `scripts/bewaking.mjs`, 35 minuten na het
einde, daarna elk half uur tot vier uur. De regel in
`scripts/trainingmeldingen.mjs`, in zeven talen.

**4. Meldingen per soort.** Onder Profiel, als meldingen aan staan, drie
vinkjes: deadline, uitslag, training. Nieuwe kolommen `meld_deadline`,
`meld_uitslag` en `meld_training`, standaard `true`, dus wie meldingen al aan
had krijgt de nieuwe soort ook, en zet hem met één tik uit. De sync slaat een
toestel over als die soort uit staat. `scripts/herinneringen.mjs` bleef
ongemoeid: `supabase/functions/tik` heeft er een kopie van die gelijk moet
blijven. Het filter voor de deadline staat daarom in `sync.mjs`.

**5. Meten.** `teller.js` (gemaakt door `scripts/maak-site.mjs`, met de url en
de publieke sleutel van de app) staat op elke pagina van de site en roept
`tel_pagina()` aan: alleen het pad en de ref. Geen cookie, geen opslag, geen
IP-adres. Alleen paden uit de sitemap tellen: de sync zet ze in `site_paden`.
Een ref anders dan groepsapp, kalender of app wordt "anders". Het beheer toont
de kaart Bezoeken op de site (per pagina, per ref, 30 dagen). De
privacyverklaring zegt het onder "Tellen" (site, NL en EN, bijgewerkt op 1
november), en de regel over meldingen noemt nu ook de taal, de tijdzone en de
soorten (site en app, zeven talen).

**Schema.** Al in productie gezet via de Supabase-koppeling (twee migraties:
de kolommen, tabellen en functies, en daarna `poule_controle`). Eerst
gerepeteerd op een kopie van het oude schema: daarna gelijk aan een verse
`schema.sql`, ook nog een keer gedraaid zonder fouten. In productie zijn de
md5's van de view en de nieuwe functies gelijk aan die van een verse bouw, en
staat de controletabel overal op ok. Zes toestellen hebben meldingen aan; ze
hebben nu alle drie de soorten aan.

**Tests.** Nieuw: `test/trainingmeldingen.test.mjs` (44 controles, met de
echte sync tegen een nagebootste OpenF1, Supabase en pushdienst),
`test/racepagina-links.test.mjs` (32, in de browser) en
`test/sitebezoeken.test.sql` (een eigen stap in tests.yml). Bijgewerkt:
`test/groepsapp.test.mjs` (het bericht eindigt nu met de link) en de
nabootsing kent `maybeSingle()`. De twee nieuwe tabellen zitten in de
nachtelijke reservekopie (`scripts/reservekopie.mjs`), en de terugzettest
vult ze. Zestien mutanten, allemaal gevangen; daarbij bleek een controle in de
SQL-test met `<>` stil te slagen als een rij ontbrak (null), nu met
`is distinct from`.

**Danny moet:** niets. Na de merge vult de eerstvolgende sync `site_paden` en
`races.pagina`, en telt de site vanaf dat moment. Wil je het zien werken:
vrijdag 6 november, na VT2 in São Paulo (20:00 tot 21:00 Nederlandse tijd),
komt de eerste melding, op zijn vroegst om 21:35, en vanaf VT1 staat de top 10
op het invulscherm.

## Een extra moment per weekend, PR 2: hoe deed jij het tegen iedereen (2 november)

PR 1 is gemerged (#267). De eerste sync daarna zette 90 paden voor de teller,
de racepagina bij zeven races en de racepagina's in kalender.ics. Het rooster
van de trainingen kwam er nog niet: vlak na de race in Mexico gaf OpenF1 een
401 op de sessies van het seizoen, en dat haalt de sync bij een volgende run
opnieuw op.

**Wat PR 2 doet** (BEDIENING §11f). Na elke sessie rekent de sync anonieme
cijfers uit over alle poules samen: de verdeling van de punten op de top 10,
welk deel P1 goed had (de winnaar of de pole), welke coureur het vaakst en het
minst vaak op de goede plek stond, en de grootste verrassing. Alleen echte
voorspellingen (automatisch invullen komt nooit in `answers`, en een lijst
telt pas met tien verschillende coureurs), alleen na de deadline, alleen vanaf
50 spelers uit minstens 5 poules, nooit per poule, nooit een naam of id. Ze
staan in de openbare tabel `spelerscijfers` (iedereen leest, alleen de sync
schrijft), en de database zelf weigert een rij onder de drempel, met een uuid,
of van een sessie die nog open is.

- In de app: "Je top 10: beter dan p% van alle spelers" onder je punten op het
  uitslagscherm, in zeven talen. Ook in de uitslagmelding.
- Op de racepagina na het weekend het blok "Hoe voorspelden de spelers de
  Grand Prix van ...?" (met als bijschrift "Zo voorspelden de spelers ..."),
  in zeven talen, met een Dataset in de JSON-LD en een blok "What the players
  predicted" in llms.txt.
- De pagina "Wie wordt wereldkampioen in 2027? Zo voorspellen de spelers", in
  zeven talen, van december tot de eerste race, met een knop naar de open
  poule. De sync schrijft `site/data/spelers-<jaar>.json`, en `sync.yml` maakt
  dan de site opnieuw en legt alles vast in één commit met de agenda.

**Keuzes.**

- De punten komen uit de rekenkern van de app zelf (`scoreLijst()` uit het
  blok `<knip primitieven>`), niet uit een kopie. De sync laadt hem pas als er
  iets te rekenen valt; lukt dat niet, dan slaat hij de cijfers over en gaat
  de run door.
- "Beter dan" is het deel dat lager scoorde, naar beneden afgerond; gelijk is
  niet beter, en "beter dan 0%" zegt de app nooit. In de melding en de app
  staat "Je top 10:" ervoor, omdat de vergelijking alleen over de top 10 gaat
  (de losse vragen verschillen per poule).
- De verrassing: waar de spelers een coureur gemiddeld zetten tegen waar hij
  eindigde, met plek 11 voor buiten de top 10, aan beide kanten.
- De sync rekent een sessie tot een week na de deadline na (een straf achteraf
  verandert de uitslag); onder de drempel gaat een rij weer weg.
- De kampioenspagina staat in dezelfde lijst als de racepagina's
  (`RACEPAGINAS`), zodat alle sitetests hem vanzelf meenemen. De knop van het
  slotblok gaat naar de open poule (`slot.openPoule`).
- In de tabel per sessie op de racepagina staan drie kolommen: met het aantal
  spelers erbij was hij op 360 pixels in het Frans, Spaans en Italiaans te
  breed (de sitetest vond het in een kopie met voorbeeldcijfers).

**Schema.** Al in productie (twee migraties: de tabel met de trigger en de
policy, en de controleview), eerst gerepeteerd op een kopie van het schema van
main; de md5's van de view en de functie zijn gelijk aan een verse bouw, en de
controletabel staat op ok.

**Opgemerkt, niet veranderd.** In productie zijn `races.quali_result` en
`races.race_result` jsonb, terwijl `schema.sql` text[] zegt (`sprint_result` is
wel text[]). Via de API werkt het hetzelfde, en een `add column if not exists`
verandert een type niet. Mocht een functie ooit met array-functies op die
kolommen werken, dan is dit het eerste om na te kijken.

**Tests.** Nieuw: `test/spelerscijfers.test.mjs` (43, met de echte sync),
`test/tegen-iedereen.test.mjs` (11, browser), `test/spelerscijfers-site.test.mjs`
(13, in een kopie van de repo met voorbeeldcijfers; daar slagen ook
antwoordvorm, vragen, geo, hoofdmenu en lastmod, en lokaal ook de volledige
sitetest), `test/spelerscijfers.test.sql` (een eigen stap in tests.yml).
Bijgewerkt: de reservekopie (de nieuwe tabel), de nabootsing (de tabel), en
`test/site.test.mjs` slaat de getallen over de app over voor de
kampioenspagina, net als voor de racepagina's (die cijfers komen uit de
gegevens; de nieuwe sitetest legt ze daarnaast).

**Danny moet:** niets. Vandaag haalt geen enkele sessie de drempel (hoogstens 9
lijsten uit 8 poules), dus er verschijnt nog niets; dat gaat vanzelf zodra een
sessie 50 spelers uit 5 poules heeft. De kampioenspagina komt pas als er in
december genoeg spelers een kampioen voor 2027 kozen.

**Gemerged** als #268 (2 november), na twee rode runs in de browsertests. Allebei
de test, niet de app:
- `test/spelerscijfers-site.test.mjs` ging ervan uit dat de race in Mexico-Stad
  nog niet gereden was, maar de sync zette die uitslag op 2 november in
  `site/data/races-2026.json`. In de kopie staat de uitslag van Mexico-Stad nu
  zoals `racedata.mjs` hem tussen de kwalificatie en de race schrijft (de race
  null), en de test controleert eerst welke races gereden zijn. Een test die op
  de echte racegegevens leunt, moet zo'n toestand zelf vastzetten: het seizoen
  loopt door.
- `test/verversen.test.mjs` zakte af en toe op "(de pagina is langer dan het
  scherm)". Na een wissel van scherm zet `scrolBijNieuwScherm()` de pagina een
  beeld later (requestAnimationFrame) nog eens bovenaan; de test scrolde direct
  na het terugschakelen omlaag, en viel dat beeld daarna, dan stond hij weer op
  0. `inStand()` wacht dat beeld nu af. Met trage beelden (elk beeld 100 ms
  later) zakte de oude test elke keer; zo is het na te spelen.

## Solospelers naar de open poule (3 november)

Danny: "Ik wil dat ze vaker de app openen." De cijfers uit productie (laatste
vijf weken): 16 spelers in 9 poules, en 6 van die poules hebben maar één
speler. Wie alleen speelt heeft niemand om te verslaan: geen stand, geen
podium, en in de uitslagmelding geen plek. Zie ROUTEKAART, "Vaker de app
openen"; dit is PR 3 daarvan, de mail (PR 4) volgt.

**Wat er verandert.** In `legePouleBlok()` (het blok "nog alleen jij" boven de
weekendkaart) staat onder "Deel de code in je groepsapp" een tweede keuze: "Of
speel nu al tegen anderen: doe ook mee in de open poule. Je eigen poule blijft
gewoon staan.", met de knop "Doe mee in de open poule". Die gaat via
`naarPouleMetCode()` naar de open poule; hoor je er nog niet bij, dan kom je op
"Wie ben jij?" van die poule, net als met een uitnodigingslink, en je eigen
poule staat daarna bij je andere poules. `naarPoule()` is daarvoor gesplitst:
ophalen op id, en `wisselNaarPoule()` voor de rest; die doet precies wat
`naarPoule()` deed.

Niet in de open poule zelf, niet als die op dit toestel al in je lijstje staat
(`mijnPoules()`), en niet in de demo. In een browser die niets mag onthouden
is dat lijstje leeg; dan houdt de vergelijking met de poule zelf de knop weg.

**Twee codes.** De app heeft de code van de open poule zelf (`OPEN_POULE` in
`app/index.html`, ook al gebruikt in het toegangsblok), de site ook
(`site/teksten.mjs`). `test/open-poule.test.mjs` zakt als ze verschillen; BEDIENING
(De open poule) zegt dat je ze allebei aanpast.

**Tests.** Nieuw: `test/open-poule.test.mjs` (14, browser). Vier mutanten (de
controle op je lijstje, die op de poule zelf, ophalen op id in plaats van code,
en de knop niet vastgeknoopt): alle vier gevangen.

**Danny moet:** niets.

## Mail als tweede kanaal (3 november)

Danny: "Ik wil dat ze vaker de app openen", en op het voorstel "e-mail als
tweede kanaal": "Ja die mag je bouwen". Waarom: maar 2 van de 16 spelers hebben
meldingen aan, dus de vrijdagmelding en de uitslagmelding bereiken bijna
niemand; 9 van de 15 accounts hebben een mailadres. PR 4 bij ROUTEKAART "Vaker
de app openen"; PR 3 (de open poule) ging eraan vooraf. BEDIENING §11g.

**Wat het doet.** Onder Profiel een blok "per mail" (`perMailBlok()`), alleen
voor een account met een bevestigd mailadres; zonder adres zegt het dat het kan
zodra je er een koppelt. Aan: op vrijdagavond een mail met de top 10 van VT2
(sprintweekend VT1) en per poule of je al invulde en tot wanneer, en na de race
een met per poule je punten, je plek dat weekend en je plek in de stand. Elke
mail heeft een afmeldlink (`?afmelden=<token>`, `afmeldenUitLink()` in de app)
die zonder inloggen werkt, en dezelfde link in `List-Unsubscribe`.

**Hoe het in elkaar zit.**
- `schema.sql`: de tabel `mail_abonnementen` (per account: taal, tijdzone,
  token, `training_laatst`, `uitslag_laatst`; geen adres), dicht voor iedereen,
  met `mail_stand()`, `mail_aan()` (alleen met een bevestigd adres),
  `mail_bijwerken()` (zet nooit aan), `mail_uit()`, `mail_afmelden(token)` (ook
  voor anon) en `mail_ontvangers()` (alleen de sync, zonder adres).
- `scripts/mailmomenten.mjs`: wie wat krijgt (`vrijdagMails()`,
  `raceMails()`), de mail zelf in de stijl van de inlogmails (`maakMail()`,
  HTML en platte tekst, alles van buiten door `esc()`), en `pouleStand()`: de
  stand van één poule met de rekenkern van de app (knipsel.mjs, in een
  `node:vm`-context), net als `scripts/controle-stand.mjs`.
- `scripts/sync.mjs`, `mailMomenten()`: na de meldingen; haalt de ontvangers,
  hun poules en antwoorden, stuurt de mails in stukken van 50 naar de functie
  `mail`, en onthoudt wat er ging. In de log alleen aantallen.
- `supabase/functions/mail` (`index.ts`, logica in `mail-kern.mjs`): alleen de
  sync (service_role), zoekt per account het adres op (`auth.admin`), kijkt of
  mail nog aanstaat en of het adres bevestigd is, en verstuurt via Resend met
  een pauze van 550 ms. Het antwoord noemt ids, nooit adressen; een adres in
  een fout van Resend gaat er in de log uit.
- De app: `perMailInlezen()` bij het openen van Profiel, `perMailBijwerken()`
  bij een sessie en een taalwissel (taal en tijdzone, alleen als er iets
  veranderde op dit toestel), de hints `mail_geen_adres` en
  `mail_geen_account` in `uitleg()`.
- Privacy: een alinea "Mail" in de app (zeven talen) en "Als je mail aanzet"
  op de site; de datum van de verklaring staat op 3 november.
- De reservekopie neemt `mail_abonnementen` mee.

**Een fout die de test ving.** De eerste versie gaf de afmeldlink niet mee in
de mail die de sync naar de functie stuurt; de functie had dan elke mail
geweigerd (400). `test/mailmomenten.test.mjs` draait de échte sync tegen een
nagebootste functie, en zag het.

**Tests.** Nieuw: `test/mailmomenten.test.mjs` (30, met de échte sync),
`test/mail-functie.test.mjs` (11), `test/mail-app.test.mjs` (15, browser),
`test/mail.test.sql` (20, eigen stap in tests.yml). Bijgewerkt: de
nabootsing (de functies en de tabel), `test/reservekopie-terugzetten.mjs`.
Tien mutanten (onthouden, negen als ingevuld, plekken zonder delen, de sync die
niets onthoudt, de functie zonder de twee controles, de afmeldlink in de
adresbalk, de taalwissel, aanzetten zonder adres, `mail_ontvangers()` voor
accounts): alle tien gevangen.

**Danny moet:** één keer de sleutel van Resend als geheim `RESEND_API_KEY` bij
de functies in Supabase zetten (BEDIENING §11g). Tot dan staat de knop in de
app wel, maar gaat er geen mail uit, en zegt de sync dat in de log.


## Een sessie die hapert, en inloggen dat je spelers meeneemt (3 november)

Een mail aan contact@: David G., poulebaas van een Duitse poule (iPhone,
Safari, niet op het beginscherm): "Die App sagt ich bin nicht derjenige und
auch kein admin, obwohl ich es bin. Dann soll ich mich anmelden mit der Email
und es sagt immer noch, dass ich es nicht bin." Danny: "Wat gaat hier mis".

**Wat er misging.** Zijn speler hing aan een anoniem account van 26 oktober,
zonder mailadres. Op 2 november opende hij de app weer. Zijn sessie stond er
nog (in `auth.refresh_tokens`: die van 26 oktober is op 2 november om 11:52
UTC nog ingewisseld, op dezelfde iPhone), dus Safari had niets gewist. Maar een
sessie van zes dagen moet supabase-js eerst verversen, en lukt dat niet, dan
geeft `getSession()` géén sessie terug en laat hij hem staan; een minuut lang
geeft hij daarna dezelfde fout (`REFRESH_FAILURE_COOLDOWN_MS`) en daarna
probeert hij het zelf opnieuw. `bestaandeSessie()` keek niet naar die fout en
nam het voor "geen account". De app zei dat David bij een ander toestel hoorde
en dat hij moest inloggen met zijn mailadres. Omdat dat adres nergens aan hing,
maakte `stuurInlogLink()` een nieuw account, en het inloggen verving de sessie
die er nog stond: de enige sleutel van zijn speler. Zijn bezoek van die dag
staat in `actief` ook zonder zijn account, wat erbij past. Of het verversen
haperde of dat hij in een ander venster zat (een privétabblad, de browser in
een andere app): de reparatie dekt allebei.

**Voor David opgelost** (3 november, met de MCP van Supabase): zijn speler hangt
aan zijn nieuwe mailaccount (aangemaakt via de inlogknop van de app, Duits, het
adres past bij de afzender). Poulebaas, want dat hangt aan de speler.
BEDIENING ("Als een speler aan het verkeerde account hangt") zegt hoe je dat
zelf doet.

**Wat er verandert.**
- `bestaandeSessie()` zet `sessieHapert` als `getSession()` een fout geeft
  (of gooit) terwijl er een sessie op het toestel staat (`sessieOpToestel()`,
  de sleutel van supabase-js in localStorage). Dan toont de start
  `geenVerbinding({ account: true })`: "Even geen bereik", je account kon net
  niet geladen worden, je speler en je inzendingen staan veilig. Niets
  aanmaken, niet inloggen. `wachtOpSessie()` luistert naar
  `onAuthStateChange` en herlaadt zodra de sessie terug is; "Opnieuw proberen"
  herlaadt meteen.
- Inloggen neemt je spelers mee. Vlak voor het inwisselen van een maillink of
  de code, en voor het vertrek naar Google, zet `meenemenKlaarzetten()` als het
  anonieme account een kaartje klaar (`meenemen_klaarzetten()`, in
  sessionStorage). Bij de start wisselt `spelersMeenemen()` het in als het
  nieuwe account (`meenemen_afronden()`): je spelers gaan mee, en wat je voor
  anderen aanmaakte ook (`aangemaakt_door`). In een poule waar het nieuwe
  account al speelt blijft de speler van het toestel staan; de melding noemt
  die poule. Hapert de sessie op dat moment, dan logt de app niet in: de code
  en Google geven een melding, een maillink blijft ongebruikt in de adresbalk
  staan en werkt zodra de sessie terug is.
- `schema.sql`: de tabel `account_meenemen` (token, van welk account, een
  kwartier geldig; dicht voor iedereen), de twee functies (alleen
  `authenticated`), en beide in `poule_controle`. Alleen van een account dat
  nog anoniem is naar een dat dat niet is, eenmalig. De reservekopie neemt de
  tabel mee.
- Vijf zinnen erbij, in zeven talen.

**Productie** (3 november, via de MCP): de tabel en de functies, en daarna de
controletabel. Eerst lokaal geoefend op het schema van main; daarna dezelfde
md5's als een verse opbouw (functies 97c0d84e, view 279e4406, tabel
78f5c298), anon kan de functies niet aanroepen, en beide controleregels zeggen
"ok". De Security Advisor meldt alleen wat hij ook bij de bestaande tabellen en
functies meldt.

**Tests.** Nieuw: `test/meenemen.test.sql` (19, eigen stap in tests.yml) en
`test/meenemen.test.mjs` (28, browser; met het geval van David, de code,
Google, en een sessie die hapert bij het openen en bij het inloggen). De
nabootsing kent nu een haperende sessie (`__sessie.hapert()`, `terug()`),
`onAuthStateChange` met `INITIAL_SESSION`, en de twee functies. Tegen de oude
app zakt de browsertest op het eerste haperscherm. Mutanten: 10 in de
database (9 gevangen; de tiende was een dubbele controle, die is eruit) en 16
in de app (allemaal gevangen).

**Danny moet:** David antwoorden (de tekst staat in de chat van 3 november):
inloggen met "Mit deiner E-Mail-Adresse anmelden", en hij is weer David G.

## "Installeer de app" in plaats van "Zet hem op je beginscherm" (3 november)

Danny, bij een schermafdruk van stap 3 van de rondleiding op zijn iPhone: "Beter
om installeer de app te zetten?" Ja: "op je beginscherm" klinkt als een
snelkoppeling, "de app installeren" kent iedereen, en de site zei het al zo
(de knop "Installeer de app" in het blok "De app").

**Wat er verandert.** De kop van de stap en de knop die de prompt van de browser
afvuurt heten nu "Installeer de app"; de zin eronder zegt "Gratis, en zonder App
Store: je zet hem vanuit je browser op je beginscherm", zodat niemand hem in de
App Store gaat zoeken. Het blok op het beginscherm en onder Profiel heet "de
app", met dezelfde knop. De knop op de meldingenkaart is "Zo installeer je de
app", de meldingen "... kan later nog, onder Profiel" zeggen "de app
installeren", en de uitleg bij meldingen op een iPhone verwijst naar het blok
"de app". Wat blijft: de stappen met de woorden van iOS en Android zelf (*Zet op
beginscherm*, *Voeg toe*, *App installeren*), en de waarschuwingen over "de app
op je beginscherm" die los van Safari onthoudt. Zeven talen; de vertalingen
volgen die van de site.

**Tests.** `test/rondleiding.test.mjs` (de kop, "zonder App Store", het label
"de app" onder Profiel, de nieuwe meldingen) en `test/meldingen-vragen.test.mjs`
bijgewerkt.

**Danny moet:** niets.

## Namen en codes niet laten vertalen (8 november)

Een speler (Android, Chrome, app in het Engels) mailde een schermafdruk van het
invulscherm in het Frans: NOR stond er als NI, ANT als FOURMI, VER als LOIN, HAD
als AVAIT, HAM als JAMBON en LAW als LOI. Dat is niet de app maar Google
Translate in Chrome, dat de Engelse pagina automatisch naar het Frans vertaalt en
de coureurscodes als woorden ziet.

**Wat er verandert.** `geenVertaling()` zet bij elke schermwissel (in de
bestaande MutationObserver op `#app`) `translate="no"` op codes, coureurs,
teams, spelers en poulenamen (`GEEN_VERTALING`). Twee codes die buiten die
klassen vallen kregen het attribuut in de opmaak. De rest van de pagina mag de
browser gewoon vertalen; de app heeft zelf ook Frans, onder Profiel.

**Tests.** Nieuw: `test/niet-vertalen.test.mjs` (7); tegen de oude app zakken er 4.

**Danny moet:** de speler eventueel antwoorden: het lag aan de automatische
vertaling van Chrome, het is opgelost, en onder Profiel kan hij de app ook in
het Frans zetten.

## Tijdens en na de race: de kaart van het lopende weekend (8 november)

Danny, tijdens de race in São Paulo: op de Races-tab staat dan al de volgende
race bovenaan, terwijl spelers juist hun uitslag willen zien.

**Wat er verandert.** `lopendKaart()` zet vanaf de start van de race 30 uur
lang (`LOPEND_NA_START`) een kaart boven de volgende race. Tijdens de race
("nu bezig"): je top 3 voor de race en de punten tot nu toe. Met de uitslag:
je punten dat weekend, je plek dat weekend en in de stand, en de
weekendwinnaar. De knop opent de race. Zeven talen; de codes en namen staan
binnen translate="no". BEDIENING §11h.

**Ook.** Het idee van Anthony (eigen puntentelling per poule) staat in
ROUTEKAART onder "Premium, later", met de reden waarom niet nu.

**Tests.** Nieuw: `test/na-de-start.test.mjs` (11); tegen de oude app zakt hij
op de eerste kaart.

**Danny moet:** niets. Anthony eventueel antwoorden dat het idee op de lijst
staat.

## Het weekend van nu alleen, tot dinsdag (9 november)

Danny, met een schermafdruk van de nieuwe kaart boven Las Vegas: "Ik bedoel
eigenlijk alleen dit scherm", tot maandag of dinsdag, en daarna de volgende
race, maar dan wel duidelijk waar je de punten kunt bekijken.

**Wat er verandert.** De kaart van het weekend van nu blijft 48 uur na de
start staan in plaats van 30, en de volgende race staat er dan niet meer
onder, tenzij die binnen twee dagen sluit (`LOPEND_VOORRANG`). Is de kaart
weg, dan heeft de kaart van de volgende race onderaan een knop "Uitslag en
punten {race}" naar de vorige race (zeven talen). BEDIENING §11h.

**Tests.** `test/na-de-start.test.mjs` van 11 naar 16. `groepsapp` en
`klimmen-en-reeksen` kijken net na een race naar de nieuwe kaart in plaats van
naar de volgende race.

**Danny moet:** niets.

## De weekendkaart na de review (10 november)

Een review van PR #276 vond negen punten; Danny: "Fix al the ugly coding and
bugs".

**Wat er verandert.**
- `racesBovenaan()` beslist op één plek wat er bovenaan de Races-tab staat.
  `racesBijDeTijd()` (in de klok van 30 seconden) tekent de lijst opnieuw als
  dat antwoord verandert: de kaart is twee dagen oud, de volgende race sluit
  binnen twee dagen, of de uitslag kwam binnen. Eerst gebeurde dat pas na een
  tik.
- Een deadline die ontbreekt of niet te lezen is verbergt de volgende race
  niet meer.
- `vorigeUitslag()`: de knop "Uitslag en punten" wijst naar de race vlak
  ervoor, en staat er niet als die nog geen uitslag heeft.
- De knop heeft een eigen attribuut (`data-vorige-uitslag`), zodat
  `.hero [data-naar-race]` weer precies één knop is.
- In een poule met alleen jij toont de kaart ook je totaal.
- Het commentaar boven `LOPEND_NA_START` klopt weer.

**Bewust zo gelaten.** Zolang de kaart er alleen staat, staat "Herinner ze" en
"Nog invullen" van de volgende race er niet. Dat is wat Danny vroeg ("alleen
dit scherm"); binnen twee dagen voor de deadline staat de volgende race er
weer onder.

**Tests.** `test/na-de-start.test.mjs` van 16 naar 22 (de grens op 47 en 49
uur, in je eentje, geen knop zonder uitslag, één knop per kaart, en met een
nepklok het opnieuw tekenen); `klimmen-en-reeksen` controleert weer elke kaart
apart (15). Twee mutanten zakken.

**Danny moet:** niets.

## Nieuw ontwerp, deel 1: de Poule-tab en de balk onderin (14 november)

Danny vroeg om ontwerpverbeteringen, kreeg een voorbeeld van vier schermen
(Poule, Profiel, Stand, Invullen), vond de eerste versie "een beetje plat",
keurde de tweede goed ("Dit is prima") en vroeg om alles te bouwen. Dit is het
eerste van vier delen.

**Wat er verandert.**
- De Poule-tab begint met de code op een kaart in de stijl van de racekaart
  (het aantal spelers groot op de achtergrond) en één gekleurde knop.
- Spelers hebben een rondje in een eigen kleur (`spelerKleur()`, `avatar()`).
  De kleur volgt nu uit het id; in deel 2 kan een speler hem zelf kiezen.
- De instellingen zijn regels die openklappen (`pitmuur()`, `pitRegel()`), met
  hoe het nu staat en een lampje. De blokken zelf zijn niet veranderd; ze
  staan in een `<details>`. Welke openstaan onthoudt `poule:pitmuur`.
- De balk onderin heeft op een telefoon een pictogram bij elk woord.

**Afwijkingen van het voorbeeld.** De knop heet nog "Kopieer uitnodigingslink"
en niet "Deel de uitnodiging", want hij kopieert. De balk met lampjes voor
"bezette plekken" is er niet: een poule heeft geen maximum, dus die balk zou
iets verzinnen.

**Tests.** Nieuw: `test/pitmuur.test.mjs` (18). `startPagina` zet voor de
andere tests de regels open.

**Danny moet:** niets.

## Nieuw ontwerp, deel 2: Profiel en je eigen kleur (14 november)

**Wat er verandert.**
- Profiel begint met de rijderskaart (`rijdersKaart()`): je naam, je
  startnummer, je plek en je punten, en acht kleuren om uit te kiezen.
- De kleur staat in de database: `pool_members.kleur` (0 tot en met 7) en
  `poule_kleur_kiezen()`. `poule_ophalen()` geeft hem mee, `spelerKleur()`
  gebruikt hem, en zonder keuze blijft het de kleur op het id.
- Zonder gekoppeld account staat dat bovenaan als gele vlag
  (`accountKaart()`), met "Koppel je Google-account" als gekleurde knop.
- De rest zijn regels in drie groepen (`profielRegels()`), met dezelfde
  `pitRegel()` als de Poule-tab.
- De zin "Je speelt hier als ..." is weg; de kaart zegt het.

**Database.** De kolom, de functie, `poule_ophalen()` en de controleregel
staan in schema.sql en in productie (14 november, via de MCP; lokaal eerst
geoefend op het oude schema, de functies zijn gelijk aan een verse database).

**Tests.** Nieuw: `test/rijderskaart.test.mjs` (19) en deel 6 van
`test/teams.test.sql`. `profiel-en-uitloggen` leest de naam van de kaart.

**Danny moet:** niets.

## Nieuw ontwerp, deel 3 en 4: de Stand en het invulscherm (14 november)

**Stand.**
- Een rondje in de kleur van de speler in de stand (`standRij`), op het
  podium en bij de duels (`duels()` geeft nu ook het id mee).
- De seizoensvragen: `seizoenslaagBlok()` geeft vóór de eerste race het
  formulier terug zoals het was, en daarna een regel (`pitRegel('s-seizoen')`)
  met het formulier erachter. De klasse `let` kleurt hem oranje zolang er iets
  open is.
- De seizoensrecords zijn tegels (`.recordtegel`); `data-record`, `.nm` en
  `.t` zijn gebleven.

**Invullen.**
- `.grid10` is een rooster van twee kolommen, de rechter 28 pixels lager.
  De markup is niet veranderd, alleen de css, en in een plek staat de
  achternaam (`achternaam(d)`, die er al was) in plaats van de hele naam.
- De regel "nog niets gekozen · hier liggen N punten" onder elke losse vraag
  is weg (en de vertaalsleutel ook); `.vraagpunten.amber` in de kop zegt het.

**Afwijking van het voorbeeld.** In het voorbeeld stonden bij de
coureursvragen drie knoppen; in de app blijft de bestaande coureurskiezer.
Het uitslagscherm is niet aangepast.

**Tests.** Nieuw: `test/stand-en-grid.test.mjs` (18).
`losse-vragen-in-beeld` gebruikt een kleine telefoon (375 bij 667) voor het
geval waarin de eerste losse vraag onder de rand valt: op een groot scherm
staat hij door de compacte startopstelling nu meteen in beeld.

**Danny moet:** niets.

## Het weekendduel (14 november)

Danny wil dat spelers vaker dan alleen in het raceweekend de app openen. Van
de voorstellen daarvoor is dit het eerste: elk weekend één tegenstander.

**Wat er verandert.**
- `duelParen()` maakt het schema (cirkelmethode, op het rondenummer),
  `duelDeelnemers()` neemt wie er vóór het weekend al was,
  `duelTegenstander()` geeft je tegenstander (of `null`: vrij),
  `weekendDuelUitslag()` de afloop en `weekendDuelStand()` de stand (3 voor
  winst, 1 voor gelijk).
- Op het scherm: `duelRegel()` op de kaart van de volgende race,
  `duelAfloop()` op de uitslagkaart, `weekendDuelBlok()` op de Stand-tab
  (vanaf drie spelers).
- `poule_ophalen()` geeft per speler `sinds` mee (wanneer hij erbij kwam).
  In schema.sql en in productie (14 november; de functie is gelijk aan een
  verse database).

**Nog niet.** De melding of mail op woensdag (de "poulekrant") en de vraag
van de week. Het schema staat nu alleen in de app; voor een melding moet de
sync het ook kennen.

**Tests.** Nieuw: `test/weekendduel.test.mjs` (16).

**Danny moet:** niets.

## Het weekendduel op woensdag: seintje en mail (15 november)

Danny zei ja op drie vragen: de melding en mail op woensdag, de vraag van de
week met een eigen stand (niet in de gewone stand), en "herinner mij voor
2027". Dit is de eerste.

**Wat er verandert.**
- `scripts/weekendduel.mjs`: `duelNieuws()` (het moment), `overdag()`,
  `tegenstanders()`, `wieKrijgtEenDuel()` (meldingen) en `duelMails()`.
- `scripts/sync.mjs`: `duelBerichten()` na de mailmomenten, in een eigen
  try/catch. Het versturen van mails staat nu los in `stuurMails()`, zodat de
  vrijdagmail, de racemail en de duelmail dezelfde weg gaan.
- De app: de schakelaar voor de vrije training heet nu "het weekend eraan
  komt: je weekendduel, en op vrijdagavond de vrije training", en het blok
  "per mail" noemt het duel.
- Geen wijziging in de database en geen nieuwe functie in Supabase: het
  bericht gebruikt `training_laatst` en de bestaande functie `mail`.

**Let op.** Alleen poules die dit seizoen spelen krijgen een bericht. De
eerste keer dat dit iets stuurt is voor het weekend van Las Vegas of Lusail,
afhankelijk van wanneer het gemerged is.

**Tests.** Nieuw: `test/weekendduel-sync.test.mjs` (40), zonder browser.

**Danny moet:** niets.

## De trechter in het beheer (15 november)

Uit het gesprek over groei: meten waar nieuwe poules afhaken, voordat er iets
aan gebouwd wordt.

**Wat er verandert.** `beheer_statistieken()` geeft `trechter` mee (de poules
van de afgelopen negentig dagen, zonder de openbare: aangemaakt, tweede
speler, ingevuld, door twee of meer ingevuld), en het beheer toont dat als
kaart onder Statistieken (`trechterKaart()`). In schema.sql en in productie
(15 november; de functie is gelijk aan een verse database).

**Wat het zegt.** Op 15 november: 11 aangemaakt, 2 met een tweede speler, 10
met iets ingevuld, 2 door twee of meer ingevuld. Het lek zit dus bij
uitnodigen, niet bij invullen. Dat is waar de volgende verbetering hoort.

**Niet gemeten.** Of de uitnodiging gedeeld is. Dat vraagt een teller per
poule en is niet gebouwd.

**Tests.** `test/beheer.test.mjs` (de kaart, vier stappen in volgorde, geen
stap groter dan de eerste) en `test/beheer.test.sql` (de tellingen).

**Danny moet:** niets.

## Herinner mij voor het volgende seizoen (15 november)

Danny zei ja: mailadressen bewaren van mensen die nog geen speler zijn, en
het in de privacyverklaring zetten.

**Wat er verandert.**
- Database: de tabel `seizoen_herinneringen` (dicht voor iedereen) en de
  functies `herinnering_aanmelden()` en `herinnering_afmelden()`. In
  schema.sql en in productie (15 november; de functies zijn gelijk aan een
  verse database, de controleregels kennen ze).
- Site: het blok op de voorpagina in zeven talen (`herinnerBlok()` in
  `maak-site.mjs`, de teksten in `site/teksten.mjs`) en `herinner.js`, dat
  het adres naar de database stuurt. Zonder javascript staat het blok er niet.
- Privacy: een alinea in de verklaring (NL en EN), bijgewerkt op 15 november.
- Beheer: het aantal aanmeldingen onder de trechter.

**Nog te doen: de mail versturen.** Niet gebouwd. Uiterlijk half februari
2027: een stap in de sync die één mail per adres stuurt en het adres daarna
weggooit. Staat ook in BEDIENING en ROUTEKAART.

**Tests.** Nieuw: `test/herinner.test.mjs` (38) en `test/herinner.test.sql`.

**Danny moet:** niets nu. In februari 2027 de mail laten bouwen en versturen.

## De vraag van de week (15 november)

Danny koos: wel een vraag van de week, maar hij telt niet mee in de gewone
stand. Hij krijgt een eigen stand.

**Wat er verandert.**
- De vraag: wie van twee teamgenoten is sneller in de eerste vrije training?
  Welk team aan de beurt is hangt aan het rondenummer (`weekvraagPaar()`),
  dus er wordt geen vraag opgeslagen.
- Database: de tabel `weekvraag_antwoorden` (race, speler, het nummer van de
  gekozen coureur; dicht voor iedereen) en de functies `weekvraag_sluit()`,
  `weekvraag_open()` en `weekvraag_kiezen()`. `poule_ophalen()` geeft
  `weekvraag` mee: je eigen keuze altijd, die van een ander pas als de eerste
  training begonnen is. De tabel zit in de reservekopie.
- Sync: `trainingVolgorde()` in `scripts/vrijetrainingen.mjs` zet de hele
  volgorde van een training naast de top 10. Een training van voor 15
  november heeft alleen de top 10; dan wint wie daarin staat.
- App: `weekvraagRegel()` op de drie racekaarten, `weekvraagBlok()` op de
  Stand-tab, tien nieuwe teksten in zeven talen. De kaart verandert vanzelf
  als de vraag dichtgaat (de sleutel in `racesBovenaan()`).
- Het bericht op woensdag noemt de vraag als hij openstaat (`weekvraagOpen()`
  en de zin `vraag` in `scripts/weekendduel.mjs`).

**Bewust niet.** Geen schakelaar per poule en geen eigen melding: het is één
regel op een kaart die er al stond. Geen punten in de gewone stand.

**Tests.** Nieuw: `test/weekvraag.test.mjs` (26) en `test/weekvraag.test.sql`
(eigen stap in tests.yml). Uitgebreid: `weekendduel-sync` (45),
`trainingmeldingen` (46), `reservekopie-terugzetten`.

**Danny moet:** niets.

## Prestaties onder Profiel (15 november)

Uit de lijst met voorstellen: iets te halen voor wie niet meer om de eerste
plek speelt.

**Wat er verandert.** Onder Profiel, boven de andere regels, de groep
"prijzenkast" met de regel "prestaties" (`p-prestaties`): negen tegels, zie
BEDIENING §2. `prestaties()` rekent ze uit de lijsten, de uitslagen, het
weekendduel en de vraag van de week; `prestatiesBlok()` tekent ze. Geen
database, geen opslag. 22 nieuwe teksten in zeven talen.

**Bewust niet.** Geen melding bij een nieuwe prestatie en geen prestaties op
de gedeelde seizoenspagina: eerst zien of mensen ernaar kijken.

**Tests.** Nieuw: `test/prestaties.test.mjs` (19). `test/hulp.mjs` kent de
regel `p-prestaties`.

**Danny moet:** niets.

## Nieuw in de app (15 november)

In één week kwamen het weekendduel, de vraag van de week en de prestaties
erbij, en niets vertelde een bestaande speler dat. Nu wel.

**Wat er verandert.** `nieuwKaart()` op het racescherm: de drie nieuwe
dingen en "Begrepen". Eén keer per toestel per lijst (`poule:nieuw` onthoudt
de datum), niet voor wie er pas op of na de datum van de lijst bij kwam, en
niet zolang de kaart over meldingen er staat. Een nieuwe lijst: `NIEUW` in de
app, zie BEDIENING §2.

**Tests.** Nieuw: `test/nieuw.test.mjs` (13). `startPagina()` zet de kaart
weg, zoals bij een speler die hem al wegtikte; `startPagina({ nieuw: true })`
laat hem staan. `startSite()` doet dat niet: elke sleutel die met `poule:`
begint stuurt de voorpagina door naar de app.

**Danny moet:** niets.

## Een gids voor communities (15 november)

Uit de trechter: nieuwe poules haken af bij het uitnodigen. Wie al een groep
heeft (een Discord, een podcast, een forum, een vereniging) heeft dat
probleem niet, en voor hem was er nog geen pagina.

**Wat er verandert.** Een nieuwe gids `community` in `site/paginas.mjs`, in
het Nederlands (`/f1-poule-voor-je-community/`) en het Engels
(`/en/f1-prediction-league-for-your-community/`): waarom, opzetten, hoe groot
(500 spelers), betrokken houden (weekendduel, vraag van de week, prestaties),
premium voor clubs, en geen geld in de app. Met een link op de voorpagina en
in de voet, in de sitemap en in llms.txt. De vragen staan in
`site/vragen.mjs`.

**Bewust niet.** Geen andere talen: de vijf andere krijgen hem pas als deze
twee bezoek trekken. Geen eigen ontwerp: het is een gewone gids.

**Tests.** Geen nieuwe; de gids valt onder `site`, `antwoordvorm` (753),
`vragen`, `geo`, `gratis-belofte` en `hoofdmenu`.

**Danny moet:** niets. Wie een community kent: dit is de link om te sturen.

## Het drieluik op het uitslagscherm (15 november)

Je punten stonden er groot, maar niet wat ze je brachten.

**Wat er verandert.** Onder de kaart met je punten staat `uitslagDrieluik()`:
je plek van dit weekend, en bij de laatst gereden race ook je plek in de
stand en of je steeg, zakte of gelijk bleef (vanaf de tweede race). Bij een
oudere race alleen het weekend: de stand van nu zegt niets over toen. Niet
in je eentje en niet zolang de race nog moet komen. Eén nieuwe tekst
("gelijk gebleven") in zeven talen.

**Tests.** Nieuw: `test/uitslag-drieluik.test.mjs` (10).

**Danny moet:** niets.

## De vraag van de week staat uit (15 november)

Danny zag hem op zijn telefoon en schreef: "ik zie de toegevoegde waarde niet
van die extra vraag. Mag je uit zetten."

**Wat er verandert.**
- App: `WEEKVRAAG_AAN = false`. Geen strook op de racekaart, geen stand, en
  de prestatie Kenner vervalt (acht in plaats van negen).
- Sync: dezelfde schakelaar in `scripts/weekendduel.mjs`; het bericht op
  woensdag noemt de vraag niet meer.
- De kaart "nieuw in de app" noemt nu het weekendduel, de prestaties en het
  uitslagscherm.
- De gids voor communities noemt de vraag niet meer.
- De database blijft zoals hij is: de tabel en de functies zijn onschadelijk
  en maken terugzetten een kwestie van twee regels.

**Ook besloten.** De poule-optie "alleen top 3" wordt niet gebouwd. Reacties
op elkaars uitslag komen er wel, met emoji (Danny: mag).

**Tests.** `weekvraag.test.mjs` (31) controleert eerst dat uit ook uit is, en
draait de rest op een kopie van de app met de schakelaar aan. Aangepast:
`prestaties`, `nieuw`, `weekendduel-sync` (46).

**Danny moet:** niets.

## Reacties op elkaars weekend (16 november)

Danny: reacties mogen, en met emoji.

**Wat er verandert.**
- App: `reactieStrook()` onder elke speler in "De poule" op het
  uitslagscherm, `reactieGeef()`, en `REACTIE_EMOJI` met de vijf tekens. Zes
  nieuwe teksten in zeven talen (de namen van de reacties, voor de
  voorlezer).
- Database: de tabel `reacties` en `reactie_geven()`; `poule_ophalen()` geeft
  `reacties` mee. In schema.sql en in productie.
- De bewaking tegen emoji laat de vijf toe, alleen in de app en alleen op de
  regel waar ze gedefinieerd zijn.
- Privacy: een alinea in de verklaring (NL en EN), bijgewerkt op 16 november.
- De tabel zit in de reservekopie (en de terugzettest heeft er een rij voor).

**Bewust niet.** Geen vrije tekst, geen melding bij een reactie, geen
reacties op de Stand-tab.

**Tests.** Nieuw: `test/reacties.test.mjs` (19) en `test/reacties.test.sql`
(eigen stap in tests.yml).

**Danny moet:** niets.

## De premiumpagina, en een korte uitleg in de app (16 november)

Danny stuurde een schermafdruk van het premiumblok op de Poule-tab: een lap
tekst. "Kan hier niet een korte uitleg komen en dan een knop naar een
geweldige premium pagina met alle voorbeelden en screenshots."

**Wat er verandert.**
- App: het blok zonder premium is één korte alinea met de knop "Bekijk
  premium met voorbeelden" (`premiumPagina()`). De oude lange tekst is weg,
  ook uit de taalbestanden.
- Site: de gids `premium`, Nederlands en Engels, met per onderdeel een
  schermafdruk uit de app. `scripts/maak-premiumbeelden.mjs` maakt de 24
  plaatjes en `premium-maten.json`.
- Generator: een sectie kan nu een `beeld` (met `beeldAlt`) en een `knop`
  hebben; op een breed scherm staat het plaatje naast de tekst. Het getal
  `{eigenPunten}` komt uit `EIGEN_PUNTEN` in de app.

**Bewust niet.** Geen andere talen dan Nederlands en Engels. Geen prijs: die
is er nog niet. Het logo zelf staat niet op het plaatje van het profiel (de
nabootsing heeft geen opslag voor een upload); de kleur en de sponsorregel
wel.

**Tests.** Nieuw: `test/premiumpagina.test.mjs`. Aangepast: `premium`,
`teams`, `periodes`, `groepsapp-hulp` (die lazen de lange opsomming na) en
`site` (de feiten van de pagina).

**Danny moet:** niets. Kijk even of de pagina zegt wat je wilt verkopen.

## Gratis tegenover premium op de premiumpagina (17 november)

Danny: "ik mis nog zo'n vergelijk met gratis en premium".

**Wat er verandert.** De premiumpagina begint nu met de vraag "Wat is het
verschil tussen gratis en premium?" en een tabel: wat gratis is (meespelen,
alle vragen, de uitslagen vanzelf, jokers, de stand, het weekendduel,
prestaties, reacties, meldingen en mail, tot 500 spelers) en wat premium
erbij geeft (de zes onderdelen met een schermafdruk), met de prijs als
laatste rij. In het Nederlands en het Engels.

De generator maakt van `true` en `false` in een tabel een vinkje en een
kruisje, met ja of nee voor de voorlezer; `klasse: 'vergelijk'` geeft de
opmaak (premiumkolom licht gekleurd, op een telefoon smaller).

**Tests.** `premiumpagina.test.mjs` (31): de vergelijking staat bovenaan,
elke premium-rij is een onderdeel met een plaatje, de vinkjes hebben ja of
nee voor de voorlezer, en de tabel past op 360 pixels.

**Danny moet:** niets.

## Een fooienpot: on hold (17 november)

Danny vroeg of fooien via PayPal makkelijk in te bouwen zijn. Technisch wel
(een link), maar het wacht op toestemming van OpenF1 en gaat niet in de
Play-app zonder dat de regels van Google zijn nagekeken. Het plan staat in de
ROUTEKAART ("Een fooienpot, later"), en de aanvraag aan OpenF1 in BEDIENING
§10 vraagt er nu ook naar. Verder niets gebouwd.

**Danny moet:** niets nu. Als je OpenF1 mailt over premium, gaat de fooienpot
in dezelfde mail mee.

## Waar nieuwe spelers vandaan komen (19 november)

Uit TickTick: "Elke link die je deelt krijgt een bron (?ref=reddit,
?ref=producthunt, ?ref=tiktok, ?ref=linkedin). Laat de app die bewaren bij een
nieuwe poule of speler en in het beheer per bron tellen. Anders weet je in
maart niet wat werkte."

**Wat er verandert.**
- Database: de tabel `speler_bronnen` (een eigen tabel, zodat het nooit mee
  naar medespelers gaat), `bron_naam()` met de vaste lijst, en
  `bron_zetten()`: alleen je eigen speler, alleen in het eerste uur, één keer.
  `tel_pagina()` gebruikt dezelfde lijst, dus een bezoek via `?ref=reddit` telt
  nu als reddit en niet meer als anders. `beheer_statistieken()` geeft
  `bronnen` en `spelers_90d`.
- App: leest `?ref=` bij het openen, onthoudt hem voor het tabblad
  (sessionStorage `ptr:bron`, met opzet niet onder `poule:`: dan stuurt de
  voorpagina je door) en zet hem na `poule_meedoen()` en `poule_aanmaken()`.
- Site: `teller.js` geeft de ref door aan elke link naar de app.
- Beheer: de kaart "Waar nieuwe spelers vandaan komen".
- Privacyverklaring (NL en EN): een zin erbij onder Tellen.

**Bewust niet.** Geen bron bij wie een bestaande speler aanwijst: die is niet
nieuw. Geen bron achteraf. Geen vrije tekst: alleen namen uit de lijst.

**Ook uit TickTick (19 november).** Het stopcriterium voor de racepagina's
vervalt: de links in de deelteksten, de agenda en het uitslagscherm wijzen
naar de racepagina's, dus 2027 heeft ze sowieso nodig. In TickTick staat op
18 januari 2027 "Zeg tegen Claude Code: racepagina's van 2027 maken". Grote
poules laten schalen is verzet naar 1 februari 2027: de grootste poule heeft
8 spelers. De workflow Zoekcijfers ziet het secret SEARCH_CONSOLE_SLEUTEL nog
niet (log van 16 november); de taak staat weer open.

**Tests.** Nieuw: `test/bronnen.test.sql` (eigen stap in tests.yml) en
`test/bronnen.test.mjs`. Aangepast: de reservekopie (nieuwe tabel).
En `spelerscijfers.test.mjs`: "en dat is het komende seizoen" zakte sinds
19 november ook op main. De races in die test staan rond vandaag, dus de vaste
datum van 10 november lag ineens vóór de eerste race van 2026. Nu met een
vast seizoen 2026.

**Danny moet:** niets; `schema.sql` staat al in productie. Zet voortaan een
`?ref=` achter elke link die je deelt.

## De datapagina "Hoe voorspelbaar was F1 in 2026?", als concept (19 november)

Uit TickTick: "Vraag Claude Code om zoekplan GEO fase 3.1 nu al als concept te
bouwen, met de races tot nu toe. Dan hoeft er op 8 december alleen nog de
laatste run en het publiceren bij."

**Wat er is.**
- `scripts/statistiek.mjs`: per gereden race de punten van vier voorspellingen
  (kwalificatie, WK-stand vóór de race, vorige race, willekeurig), met de
  plekpunten van de app. Willekeurig is exact: 125 plekpunten gedeeld door het
  aantal deelnemers (P11 en P12 tellen mee, zoals in de app). De stand telt races en sprints, met terugtellen bij gelijke
  punten. Leest de tabel races in Supabase met de publieke sleutel; schrijft
  `site/data/statistiek-2026.json`. Een stap in de workflow "Circuitcijfers"
  (met `continue-on-error`, zodat de rest doorgaat als Supabase even weg is).
- `scripts/statistiekpagina.mjs`: de pagina in NL en EN (soort `data`), met de
  CSV en een Dataset met `distribution`. `STATISTIEK_LIVE = false`; met
  `PTR_CONCEPT=1` maakt de generator hem toch.
- Generator: de datapagina's in `ALLE`, de CSV als bestand, de Dataset met
  jaar en download, en een tabelklasse `statistiek` die op 360 pixels past.
- `test/site.test.mjs` kent de datapagina: aangezet wordt hij net zo gekeurd
  als elke andere pagina, op de FEITEN na (de getallen komen uit de data).

**Bewust anders dan het plan.** Uit Supabase en niet rechtstreeks uit OpenF1:
dezelfde uitslagen, en het werkt ook als OpenF1 dicht is. De kwalificatie in
plaats van de startopstelling na straffen: die staat niet in de database. Nog
geen grafiek: de tabel per race staat er wel.

**Nog te doen, na Abu Dhabi.** De workflow met de hand starten, drie races
nalopen tegen formula1.com, Danny laten lezen, `STATISTIEK_LIVE` aan. De
Reddit-post van 15 december kan dan naar de pagina linken (met `?ref=reddit`).

**Tests.** Nieuw: `test/statistiek.test.mjs` en `test/statistiekpagina.test.mjs`.

## Premium: een banner en een groter logo (23 november)

Danny, met een schermafdruk van de premiumpagina (het profiel was een smalle
balk met een kleine sponsorregel): "Kan je de premium feature verbeteren op
dit punt. Het moet groter en groter plaatje, banner. En pas gelijk ook de
premium pagina aan."

**Wat er verandert.**
- Database: `pools.merk_banner` (een pad in dezelfde map van de bucket
  `poulelogo`, zelfde check als het logo), en `pools_profiel_bewaken()` laat
  een banner alleen zetten zolang premium loopt. De controleregel telt zes
  kolommen. Staat in productie.
- App: `merkBanner()` bovenaan de racelijst (de banner, en op een telefoon
  daaronder het logo op 64 pixels met naam en sponsorregel); het logo in de
  kop op een breed scherm van 44 naar 64 pixels; de banner bij "Wie ben jij?"
  en als voorbeeld bij het profiel. Uploaden via `verkleinBanner()`: bijsnijden
  tot 3 bij 1, hoogstens 1500 breed, webp of jpg onder 200 kB. Weghalen haalt
  ook de banner weg. Twee teksten nieuw of anders, in alle zeven talen.
- Premiumpagina: de sectie over het profiel gaat nu over banner, logo en
  sponsor, met een nieuwe schermafdruk. `scripts/maak-premiumbeelden.mjs`
  tekent een verzonnen logo en banner van "Bakkerij Jansen" en zet die in de
  opslag van de nabootsing. De vergelijkingstabel noemt de banner.

**Bewust niet.** De banner staat niet op het deelplaatje en niet in de pdf: die
hebben al het logo, en een tweede beeld maakt ze druk.

**Tests.** `premium.test.mjs` (banner: 10 nieuwe checks), `premium.test.sql`
(banner), en de premiumpagina met de nieuwe plaatjes.

## De uitnodiging als plaatje, met het logo (24 november)

Danny: "Misschien ook als de poule gedeeld word dat dan ook dat logo erbij
komt staan in de link?"

**Wat er verandert.** Een premium-poule met een logo of banner deelt de
uitnodiging als plaatje (`tekenUitnodiging()`, 1080 bij 1350): de banner, de
naam, de code met het logo groot ernaast, en onderaan de sponsor
(`deelVoet`). Het gaat via het bestaande deelvenster (`openDeelvenster`),
dat nu ook tekst mee kan geven aan `navigator.share` (`deelTekst`): de link
en de sponsorregel. De knoppen "Kopieer uitnodigingslink" (Poule) en "Deel de
code" (nog alleen jij) worden dan "Deel de uitnodiging". Vier teksten nieuw,
in alle zeven talen. Premiumpagina: de zin over de uitnodiging.

**Bewust niet.** Het voorbeeld onder de link zelf (og:image) per poule: de
site is statisch op GitHub Pages, en een pagina per poule zou de code in de
openbare repo zetten. Een Edge Function van Supabase geeft op het eigen
supabase.co-adres geen html terug die WhatsApp leest. Staat in BEDIENING.

**Tests.** `premium.test.mjs`: 5 checks erbij (48).

## Ook in je andere poules: nu met de losse vragen (29 november)

Danny, met een schermafdruk van Lusail in de open poule (de top 10 stond er,
de winnaar, snelste ronde, safety cars en duels op "niets gekozen"): "Ik deed
opslaan in andere poules maar dan neemt hij niet alles over."

Dat was zo bedoeld (alleen de top 10), maar niet wat je verwacht. Nu gaan de
top 10 en alle losse vragen van die sessie mee (`sessieAntwoorden()`), per
vraag alleen waar hij daar nog leeg is en alleen de vragen die die poule doet.
Nieuw in de melding: "stond al een deel; de rest is erbij gezet". De uitleg
boven de knop en vijf meldingen zijn anders, in alle zeven talen.

**Tests.** `test/ook-elders.test.mjs` (22): de pole gaat mee, per vraag in
Vrienden, Al gedaan en Laat, nog een keer verandert niets, de winnaar bij de
race ook naar Familie.
En `jaarwisseling.test.mjs`: "de agenda houdt 2026" zakte sinds eind november
ook op main. De finale in die test ligt vijf weken na vandaag, en dat is nu
2027; de controle zag die race van 2026 aan voor een verzonnen 2027. Nu telt
een datum in 2027 alleen als hij niet van een race van 2026 is.

## De datapagina online, en de pole na een gridstraf (23 december)

Danny stuurde twee schermafdrukken van TickTick met vijftien achterstallige
taken: "Kan je dit zelf fixen". Twee ervan waren de datapagina.

**Wat ik eerst naliep.** De uitslagen van Suzuka, Las Vegas en Abu Dhabi
kloppen met formula1.com, en de telling van Suzuka (27) en Las Vegas (4) met
de hand ook. Maar in Las Vegas was Antonelli de snelste in de kwalificatie en
startte Verstappen van pole, door een gridstraf. De zin "wie op pole stond won
14 van de 23 races" was dus fout: het zijn er 15. En op de racepagina van Las
Vegas stond in zeven talen dat de pole van Antonelli was.

**Wat er verandert.**

- `scripts/circuits.mjs` haalt de pole uit `starting_grid` van OpenF1 (bij de
  sessie van de kwalificatie, met de straffen erin) in plaats van uit de
  uitslag van de kwalificatie. Was iemand anders de snelste, dan staat die er
  als `snelste` bij. Sinds 2023 vier keer: Spa 2023 en 2024, Qatar 2024 en Las
  Vegas 2026. Nagelopen voor alle 93 races met een nieuwe stand van
  `scripts/verkennen.mjs` (Actions, "OpenF1 verkennen", **start** aan).
- De racepagina's nemen de pole uit `circuits.json`, zeggen bij een gridstraf
  wie de snelste was en wie van pole startte, en zeggen niets over de pole
  zolang het bestand de race nog niet heeft. Erbij in zeven talen: in de app
  telt voor de vraag "Pole position" de snelste in de kwalificatie. Dat was al
  zo en blijft zo.
- De datapagina staat online (`STATISTIEK_LIVE`), in het Nederlands en Engels:
  met een grafiek van alle races, de bekende plaatsnamen (Abu Dhabi, niet Yas
  Marina), links naar de racepagina's en terug, een zin over de Grand Prix van
  Bahrein in Maleisië, en zonder de kolom die 23 keer 5,7 zei. De grafiek is er
  ook als plaatje om te delen (`scripts/maak-statistiekbeeld.mjs`).

**Onderweg gevonden.**

- `teller.js` telde onze eigen testrondes op GitHub als bezoek: tests die een
  pagina openen zonder `startSite()` (de racepagina's, de premiumpagina, de
  privacypagina) kwamen gewoon bij `tel_pagina()` in productie uit. In november
  ongeveer 490 van de 1153. Nu slaat hij een browser met `navigator.webdriver`
  over; `startSite()` zet dat uit, zodat de teller zelf getest blijft.
- Elke tabel met een bijschrift op de site: `overflow:hidden` met een ronde
  hoek knipte de eerste letter van het bijschrift af en liet de kop vierkant
  uitsteken. De hoekcellen krijgen nu zelf de ronding.
- Lemon Squeezy, een van de twee betaaldiensten in het plan voor premium, stopt
  op 31 maart 2027. ROUTEKAART noemt nu Stripe Managed Payments, met Paddle als
  tweede keus.
- `TEGELIJK=4 node test/draai-alles.mjs` draait vier testbestanden naast elkaar.

**Tests.** `circuits.test.mjs` (pole van de startopstelling, een gridstraf,
zonder startopstelling), `racepaginas.test.mjs` (deel 12), `statistiek.test.mjs`
en `statistiekpagina.test.mjs` (de pagina online, de grafiek, het plaatje),
`racepagina-links.test.mjs` (een automatische browser telt niet).

## De eigen cijfers vanzelf, en de tests vier keer zo snel (23 december)

Uit dezelfde lijst van Danny: de weekcheck en de maandmeting vroegen elke keer
om getallen uit het beheer over te typen, en dat gebeurde niet.

- `scripts/eigencijfers.mjs` schrijft elke maandag de regel van deze maand in
  `docs/zoekplan/meting.md` (nieuwe poules, nieuwe spelers, bezoeken aan de
  site en de app), en in de eerste acht dagen van een maand ook die van de
  vorige. Het draait mee in de workflow "Zoekcijfers", na Search Console en ook
  als die weigert. Alleen aantallen, ook in de log.
- Die workflow deed `git add` op `zoekcijfers.json`, en dat bestand is er pas
  zodra Search Console is ingericht: met alleen een nieuwe regel in meting.md
  zou de stap zakken. Nu alleen als het bestand er is.
- De CI draait de browsertests met `TEGELIJK=4`: vier bestanden naast elkaar.
  Lokaal zes minuten in plaats van vijfentwintig, zonder een test die daardoor
  zakt. Wordt er in de CI toch een onrustig, zet hem dan eerst op 3.

**Tests.** `eigencijfers.test.mjs` (18), `zoekcijfers.test.mjs` (wat de
workflow vastlegt).

## Nazorg: Bing mist niets meer als deploys elkaar inhalen, en wie wat doet (23 december)

- Vlak na de merge van de datapagina schreef "Zoekcijfers" een regel in
  `meting.md`. Die tweede commit liet GitHub de eerste deploy afbreken, en
  IndexNow keek alleen naar de laatste commit: 88 veranderde pagina's werden
  niet gemeld. Met de knop en "alles" alsnog gedaan (97 url's, antwoord 200).
  De workflow vergelijkt nu met de vorige deploy die lukte (de runs van
  `pages-build-deployment`, `actions: read`), en met de vorige commit als
  GitHub daar geen antwoord op geeft. Het was de eerste keer sinds IndexNow
  draait; de sync en een merge kunnen het ook samen laten gebeuren.
- Nagekeken wat er online kwam in het logboek van "pages build and deployment",
  onder "Upload artifact": beide datapagina's, de twee plaatjes en het
  CSV-bestand; geen interne documenten.
- "Zoekcijfers" met de hand gestart op main: de regel van december kwam er
  vanzelf in te staan, met dezelfde aantallen als wat er met de hand stond.
- Danny gaf de taken zonder eigen login aan Claude Code. Ze staan als geplande
  taak klaar; BEDIENING §18 heeft de tabel.
- `tests.yml` zei nog dat nieuwe teksten eerst als concept openen. Dat geldt
  sinds 27 september niet meer; de uitleg is bijgewerkt.

**Tests.** `indexnow.test.mjs`: de stap uit de workflow draait echt, in een repo
met drie commits en een nagemaakte `gh`. Zeven mutanten, alle gevangen.
