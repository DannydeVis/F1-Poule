# Predict the Race: wat er nog bij kan

Overzicht van alles wat besproken is, plus nieuwe ideeën, op volgorde van
wat het oplevert gedeeld door wat het kost.

Uitgangspunt: de app werkt. Alles hieronder is optioneel.

---

## De belangrijkste les vooraf

Eerder is er een catalogus van ruim twintig extra vraagsoorten voorgesteld
(safety cars, track limits, topsnelheid, inhaalacties enzovoort). Bij nader
inzien is dat niet wat een vriendenpoule beter maakt.

Wat vriendenpoules kapot maakt:

1. Iemand staat na acht races onbereikbaar achter en haakt af
2. Mensen vergeten in te vullen
3. Er is geen reden om na de race terug te komen

Geen van die drie wordt opgelost door meer vraagsoorten. De eerste helft van
deze lijst gaat daarom over sociale mechaniek, niet over voorspellingen.

---

## ~~Op de rol: een eigen domein~~ — het is `predicttherace.com`

`racepicks.com` bleek bezet, en in plaats van uit te wijken naar een `.app` of
een `.nl` is het een andere naam geworden: **`predicttherace.com`**, gekocht.
De app heet sindsdien Predict the Race, en de hernoeming die hieronder als
checklist stond is gedaan.

Sinds 24 september 2026 staat de site er ook echt op: DNS bij TransIP,
GitHub Pages met HTTPS, Supabase, Google, Search Console en Bing zijn
gekoppeld (zie `OVERDRACHT.md`, "Het eigen domein"). De landingspagina, de
sitemap, de agenda en de meldingen wijzen naar `https://predicttherace.com`,
en `test/domein.test.mjs` houdt dat gelijk. Wat er nog moet gebeuren is niet in deze repo maar bij de diensten
eromheen, en dat staat stap voor stap in **`BEDIENING.md` §15**: DNS, GitHub
Pages, Supabase, Google Cloud, de spelers, en daarna Search Console en Bing.

Twee dingen daaruit die je niet wilt leren door ze mis te doen:

- **Eerst de DNS, dan het domein in GitHub opslaan.** Zodra het daar staat
  stuurt GitHub elke bezoeker van `dannydevis.github.io/F1-Poule/` door naar
  het domein; wijst de DNS dan nog nergens heen, dan is de site plat. Het
  `CNAME`-bestand zet GitHub bij het opslaan zelf in `main`.
- **Een nieuw adres is een nieuw toestel.** Wat de app onthoudt (welke poule,
  wie je bent, het anonieme account) staat per adres in de browser. Op het
  nieuwe domein logt iedereen één keer opnieuw in; wie geen Google of mail
  gekoppeld heeft moet door de poulebaas worden losgemaakt.

Wat er daarna nog kan:

- **Eigen SMTP met een adres op je eigen domein.** Nu staat er in elke mail (magic
  link, mailkoppeling) een afzenderadres van Supabase zelf
  (`noreply@mail.app.supabase.io`) — dat kan pas veranderen naar iets met
  je eigen domein erin zodra dat bestaat én er een mailserver aan
  gekoppeld wordt (Supabase → Authentication → Settings → SMTP). De
  zichtbare *tekst* in de mail (onderwerp, inhoud) is trouwens nu al vrij
  aan te passen via Authentication → Emails → sjablonen, zonder dat
  daarvoor het domein nodig is.

### ~~Als de naam tóch verandert~~ — gedaan

Dit was de checklist, en hij is afgelopen bij de overstap naar Predict the
Race. Hij blijft staan omdat hij nog steeds klopt: mocht de naam ooit weer
veranderen, dan is dit waar hij zit.

De merknaam zit op dertien plekken, en nergens anders. Het gewone woord
"poule" is met opzet níét meeveranderd — je speelt nog steeds in een poule,
met een poulecode en een poulebaas — dus zoeken op "poule" levert honderden
treffers op die allemaal moeten blijven staan. Zoek op de merknaam zelf.

| waar | hoeveel | wat |
|---|---|---|
| `index.html` | 9 | `<title>`, de apple-titel, vier merkbalken, de installatietekst, de `<meta name="description">` |
| `manifest.webmanifest` | 2 | `name` en `short_name` (de `description` is de positioneringszin, die verandert niet mee) |
| `scripts/maak-pictogrammen.py` | 2 | de bestandsnamen die het script wegschrijft |
| `pictogrammen/` | 3 | `-192`, `-512` en `-apple-180`, opnieuw te genereren met dat script |
| `test/eerste-indruk.test.mjs` | 1 | controleert de manifestnaam, dus die verwachting moet mee |
| de drie documenten + `README.md` | 5 | alleen de titels en een paar verwijzingen |

Wat níét meeverandert, en dat is met opzet:

- **De localStorage-sleutels blijven `poule:*`.** Hernoemen gooit iedereen die
  de app al gebruikt uit zijn poule, voor precies nul winst — niemand ziet ze
  ooit.
- **De positioneringszin** ("het F1-voorspelspel voor jou en je vrienden")
  noemt de naam niet en kan dus blijven staan.
- **Het icoon** hoeft niet per se opnieuw: één vak in het accent op een
  startgrid is "één keuze die eruit springt", en dat werkt bij elke naam die
  over voorspellen gaat.

Let op het moment: net als bij de vorige hernoeming pakt een geïnstalleerde
tegel op iemands beginscherm de naam van het moment van installeren en werkt
die niet bij. Hoe langer je wacht, hoe meer mensen de oude naam houden tot ze
hem weggooien en opnieuw zetten.

---

## ~~Publieke en private poules~~ — gebouwd

De drie open vragen zijn met opzet zo klein mogelijk beantwoord:

- **Vindbaar op wat** — alleen een naam en omschrijving in een blader-lijst,
  geen regio of categorie. Dat kan er later bij als er behoefte aan blijkt.
- **Wie mag openbaar zetten** — alleen de poulebaas, via `magBeheren()`,
  hetzelfde mechanisme als de vragenset en de omschrijving.
- **Betekent "privé" iets nieuws** — nee. `pools_lezen` stond al open (zie
  §RLS in `schema.sql`), dus "privé" betekent nog steeds precies wat het al
  betekende: je hebt de code nodig om hem te *vinden*, niet om hem te lezen.
  Geen RLS-wijziging dus, alleen een nieuwe kolom `is_public` en een nieuwe
  weg naar dezelfde, altijd al leesbare data. Zie `OVERDRACHT.md`.

---

## Groep 1: klein werk, groot effect

### ~~Weekendwinnaar naast de seizoensstand~~ — gebouwd
Toon per race wie dat weekend de meeste punten pakte, met een eigen kleine
ranglijst "weekendoverwinningen" over het seizoen.

Waarom dit het belangrijkste punt op deze lijst is: iemand die 300 punten
achterstaat kan nog steeds Monza winnen. Zonder dit is de poule voor de
helft van je deelnemers in juni al afgelopen.

Kosten: een sortering op bestaande data, geen databasewijziging.

### ~~Stand kopiëren als WhatsApp-tekst~~ — gebouwd
Een knop die dit op je klembord zet:

```
🏁 Monza, uitslag poule

1. Danny      78
2. Michael    64
3. Davy       51

Seizoen: Danny 412, Michael 388, Davy 371
```

Je poule leeft in de groepsapp, niet in de app. Zonder dit moet iemand actief
de site openen om te zien hoe het ging, en dat doen mensen na race vier niet
meer uit zichzelf.

Kosten: een template-functie en `navigator.clipboard.writeText()`.

### ~~Wie heeft nog niet ingevuld~~ — gebouwd
Op het racesoverzicht: "Davy heeft nog niks ingevuld voor Monza". Gecombineerd
met de kopieerknop hierboven heb je daarmee je herinneringssysteem, zonder
mailserver of pushmeldingen.

### ~~Uitnodigingslink met de code erin~~ — gebouwd
`https://predicttherace.com/app/?code=10D4FD` en de app vult de
poulecode automatisch in. Scheelt je vrienden een stap en een typefout.

### ~~Handmatig een uitslag invullen in de app~~ — gebouwd, en weer weggehaald
Was er, is er niet meer. Bij het klaarmaken voor publiek gebruik viel de keuze
op "niemand vult meer zelf uitslagen in": met meer dan één poule in de app is
een verkeerd ingevulde uitslag geen eigen probleem meer maar dat van iedereen
die dat weekend meedeed. De uitslagen komen nu alleen nog van de sync. Zie
`OVERDRACHT.md`, "Uitslagen komen alleen nog van de sync".

---

## Groep 2: maakt het leuker om terug te komen

### ~~Onderlinge duels~~ — gebouwd
"Jij tegen Davy dit seizoen: 8 tegen 6." Per raceweekend wie van twee spelers
meer punten pakte, opgeteld over het seizoen. Puur een berekening over data die
je al hebt.

Dit is waar mensen elkaar in de groepsapp op aanspreken, veel meer dan op de
totaalstand.

### ~~Bijna-goed terugkoppeling~~ — gebouwd
Onder de uitslag staat nu "zo dichtbij": de coureurs waar je er één of twee
plekken naast zat, in zinnen die je in de groepsapp kunt plakken, met wat het
scheelde. Wie er drie of meer naast zat komt er niet in — dat "zo dichtbij"
noemen zou spot zijn.

### ~~Je persoonlijke blinde vlek~~ — gebouwd
Op de standpagina, onder "terugblik": welke coureur je structureel te hoog of
te laag zet, en op welk stuk van de lijst je juist scherp bent.

Met twee drempels erin, want dit is het soort getal waarmee een app makkelijk
met gezag onzin verkoopt: onder zes ingeleverde lijsten zegt hij niets, een
coureur telt pas mee vanaf vier voorspellingen mét uitslag, en een afwijking
van minder dan een hele plek is geen blinde vlek maar gewoon goed spelen.

### ~~Moeilijkste race van het seizoen~~ — gebouwd
Staat in hetzelfde terugblikblok: welk weekend het zwaarst was voor de poule,
met het makkelijkste ernaast. Een race telt pas mee vanaf twee inzendingen —
het gemiddelde van één speler is geen poulegemiddelde.

---

## ~~Groep 3: extra vraagsoorten~~ — de beste vier staan er

Pas hieraan beginnen als groep 1 en 2 staan. En dan niet alles, maar hooguit
vier of vijf.

### De beste vier, wat mij betreft — alle vier gebouwd

| Vraag | Waarom deze |
|---|---|
| ~~**Winnaar apart, 25 punten**~~ — gebouwd | Meest gevraagde toevoeging, één extra kolom |
| ~~**Teamgenoot-duels**~~ — gebouwd | Bijna 50/50, dus de poule splitst zich altijd. Beste verhouding tussen spreiding en kennis van alle vraagsoorten |
| ~~**Aantal safety cars**~~ — gebouwd | Hard te tellen, geen discussie over de uitslag |
| ~~**Rode vlag ja/nee**~~ — gebouwd | Simpel, en een goed gevoel als je hem goed hebt |

Plus snelste ronde en snelste pitstop, die er onderweg bij kwamen. De negen
vragen die de app kent staan in `GEBOUWD` in `index.html`; per poule vink je
aan welke meedoen. Daarmee is deze groep wat mij betreft klaar: hier nog meer
aan toevoegen is precies waar de les bovenaan deze lijst voor waarschuwt.

### De rest van de catalogus

Uit `race_control`: VSC-periodes, tijdstraffen, track limits, stewardsonderzoeken.
Uit `position`: leiderswissels, ronden aan de leiding, leider na ronde 1.
Uit `car_data`: hoogste topsnelheid (let op: filteren met `speed>=330` in de
query, anders haal je miljoenen rijen op).
Uit `pit` en `stints`: snelste pitstop, eerste die pit, band waarop de winnaar
finisht, totaal aantal stops.
Uit `overtakes`: aantal inhaalacties (beta-endpoint, getal kan afwijken van wat
F1 zelf publiceert).
Overig: meeste plekken gewonnen of verloren, marge tussen P1 en P2, regen.

### Belangrijk bij het scoren van getallen
Gebruik voor inhaalacties en track limits een "wie zit er het dichtst bij"
regel, geen vaste marge. Monaco heeft een handvol inhaalacties, Miami tachtig.
Met een vaste tolerantie scoort daar nooit iemand.

### Structuurwijziging die hierbij hoort
Zolang je twee of drie vragen hebt zijn losse kolommen simpeler. Vanaf ongeveer
vijf loont het om over te stappen op een `questions` tabel met een rij per
vraag, plus `pool_questions` om per poule aan te vinken wat meedoet. Doe die
overstap in één keer, niet halverwege.

---

## Groep 4: seizoensmechaniek

### ~~Contrair-multiplier~~ — gebouwd
Punten schalen met hoe zeldzaam je antwoord was binnen de poule:
`min(1 + (1 - aandeel), 2.0)`, afgerond op één decimaal. Iedereen dezelfde gok
is 1×, in je eentje goed gokken 1,8× in een poule van vijf.

Lost het probleem op dat "wie wint" nul verschil maakt als iedereen dezelfde
naam invult. Corrigeert zichzelf als één team het seizoen domineert.

**Alleen de losse vragen.** Bij een top 10 zou je per plek een zeldzaamheid
moeten uitrekenen, en dan is niet meer uit te leggen waar een getal vandaan
komt — terwijl juist een puntentelling die je niet kunt navertellen het
vertrouwen sloopt. De duels vallen er om dezelfde reden buiten.

**Afgerond op één decimaal, en dat is geen slordigheid.** Het scherm toont
"×1,8", dus er hoort ook met 1,8 gerekend te zijn. Met de kale breuk stond er
×1,8 naast een getal dat uit 1,75 kwam.

Aan te zetten door de poulebaas, met dezelfde streep als de jokers en
automatisch invullen: `pools.contrair_vanaf`, en een weekend dat toen al liep
telt niet mee.

### ~~Jokers~~ — gebouwd
Vijf per seizoen, één per weekend, en dat weekend telt dubbel. Hij moet liggen
voordat de eerste sessie begint en kan daarna niet meer verzet worden, dus het
is een gok op welk weekend jou het beste ligt — precies de strategische keuze
waar dit punt voor bedoeld was. Aan te zetten door de poulebaas, en net als bij
automatisch invullen geldt dat vanaf dat moment en niet met terugwerkende
kracht.

### ~~Slechtste twee races vallen weg~~ — gebouwd
Bij 24 races tellen de beste 22. Vangt één vakantie en één ramprace op.

Staat op de standpagina als een eigen blok, nadrukkelijk náást de stand en
niet in plaats van. De officiële stand blijft alles meetellen: iemands punten
midden in een lopend seizoen afpakken is geen verbetering, ook niet als de
uitkomst eerlijker is. Wil je het later wél de officiële telling maken, dan is
dat één regel in `standRijen()`.

De regel groeit mee met het seizoen — per twaalf gereden races valt er één
weekend af. Zou je meteen vanaf race één twee weekenden wegstrepen, dan telt er
na drie races nog één mee en is de stand onzin.

### ~~Automatisch invullen bij vergeten~~ — gebouwd
Wie niks inlevert krijgt een willekeurige top 10, gemarkeerd als "automatisch"
(tot 25 september 2026 was dat de WK-stand). Houdt iemand die twee races mist
in de race, zonder dat vergeten loont.

Staat sinds 17 oktober 2026 in een nieuwe poule meteen aan; de poulebaas kan
hem uitzetten. Oudere poules hadden hem uit tot de poulebaas hem aanzette, en
dan alleen vanaf dat moment — zie
`OVERDRACHT.md` voor waarom dat een datum is en geen vinkje. Je wint er geen
weekend mee: de seizoensstand houdt je aangehaakt, een weekend winnen is iets
wat je doet.

### ~~Seizoenslaag~~ — gebouwd
Vier vragen die je vóór race 1 invult en aan het eind scoort: wereldkampioen
(50), constructeurstitel (40), aantal verschillende racewinnaars (30) en welk
team vierde wordt (30). Samen 150 punten, dus ongeveer zes races aan gewicht.
Ze staan als gewone vragen in `questions` met `sessie = 'seizoen'`, dus een
poule kiest ze bij het aanmaken — en een poule die nu loopt krijgt ze niet.

### ~~Sprintweekenden~~ — gebouwd
Zes weekenden per seizoen hebben een derde sessie. De sync haalt hem op via
`session_name = 'Sprint'`, de app zet er een derde tabblad voor neer, en de
top 10 van de sprint telt voor halve punten. Zie "Sprintweekenden" hieronder
voor waarom dit pas kon nadat `SESSIES` er was.

---

## Wat ik zou overslaan

**De gewogen top 10 (6/9/12 punten per positiegroep).** Eerder voorgesteld om
het middenveld zwaarder te laten tellen. Klopt theoretisch, maar het is lastig
uit te leggen aan je poule en de huidige formule van 5/3/1 werkt prima. Niet
doen tenzij iemand er zelf om vraagt.

**Gele vlaggen tellen.** Eén incident geeft meerdere sectorberichten en
marshalsectoren overlappen, dus het getal is niet eenduidig vast te stellen.
Gebruik safety cars en VSC in plaats daarvan.

**Team radio.** Sinds 2026 geeft F1 vrijwel geen radiodata meer vrij.

**Driver of the Day.** Fanstemming, staat niet in OpenF1, niet te resolven.

---

## Voorgestelde volgorde

1. ~~Weekendwinnaar~~ — gebouwd
2. ~~WhatsApp-kopieerknop~~ — gebouwd
3. ~~Wie heeft nog niet ingevuld~~ — gebouwd
4. ~~Handmatige uitslag-invoer~~ — gebouwd
5. ~~Onderlinge duels~~ — gebouwd
6. ~~Winnaar als aparte vraag~~ — gebouwd
7. ~~Uitnodigingslink met code~~ — gebouwd

Alle zeven staan erin; zie `OVERDRACHT.md` voor hoe ze werken. Punt 1 tot en
met 3 waren samen ongeveer een avond werk en hebben meer effect op of je poule
het seizoen haalt dan de hele rest van deze lijst bij elkaar.

## Wat er nu nog openligt

Groep 1, 2 en 3 staan er, en uit groep 4 "slechtste twee races vallen weg" en
"automatisch invullen bij vergeten" — daarmee zijn alle drie de kwalen bovenaan
deze lijst aangepakt. (Het eerste is op 24 september 2026 weer weggehaald: in
een kleine poule herhaalde het blok de stand erboven. Zie `OVERDRACHT.md`.)

Wat hieronder staat is een nieuw plan, in fases. Het komt uit een doorlichting
van de app van buitenaf, naast wat er in groep 4 nog lag. De volgorde is niet
die van dat advies; waar ik ervan afwijk staat erbij waarom.

---

## ~~Fase 0: het lek dichten vóór het publiek live gaat~~ — gebouwd

**Dit is het enige echte blokkade-punt op deze hele lijst, en het staat daarom
bovenaan en niet onderaan.**

`pools_lezen`, `pool_members_lezen` en `answers_lezen` staan alle drie op
`using (true)`. Met de anon key — die met opzet publiek in `index.html` staat —
kan iedereen élke poule, élke spelersnaam en élk antwoord in de hele database
uitlezen. Niet alleen van zijn eigen poule.

Dat is een bewuste keuze geweest en het staat eerlijk in BEDIENING.md §7: zolang
de app onder vrienden draait is het "wie de code heeft, ziet alles", en dat is
niet erger dan de groepsapp waar die code ook in staat. Maar het schaalt niet
naar een publiek domein met onbekenden erop. "Privé" gaat dan betekenen wat
mensen dénken dat het betekent.

Waarom het open stond, en dus wat een oplossing moet kunnen:

- je moet een poule op zijn code kunnen vínden vóórdat je lid bent;
- het "Wie ben jij?"-scherm toont de bestaande spelers, ook vóórdat je lid bent.

De uitweg is allebei die stappen door een `security definer`-functie laten
lopen die een join_code aanneemt en alleen díé poule met díé spelers
teruggeeft, in plaats van `select` open te zetten op de tabellen. Daarna kunnen
de drie policies dicht naar "alleen wat bij een poule hoort waar je lid van
bent".

Kosten: één functie, drie policies, en een ronde door de app waar die twee
schermen data ophalen. Plus flink wat testwerk, want `test/policies.test.sql`
en `test/lidmaatschap.test.sql` leggen het huidige gedrag juist vast.

**Doe dit vóór het domein live gaat, niet erna.** Een lek dichten terwijl er
nog niemand vreemd op zit is onderhoud; erna is het een incident.

---

## ~~Fase 1: een eigen naam~~ — gebouwd, en inmiddels Predict the Race

**Gedaan:** de naam, de positioneringszin, het icoon en het manifest. **Nog
open, en dat is jouw kant:** een domein kiezen en live zetten — zie bovenaan
dit bestand voor de instellingen bij Google Cloud, Supabase en GitHub Pages
die daarbij horen. `racepicks.com` bleek bezet, en het is uiteindelijk een
andere naam geworden: Predict the Race, op `predicttherace.com`.

De app heette overal "Poule". Een eigen domein staat al langer op de rol (zie bovenaan dit bestand voor de instellingen die daarbij horen).

- de naam overal: `<title>`, `manifest.webmanifest` (`name` én `short_name`),
  het merk in de zijbalk, de "wat is dit?"-tekst, de mailsjablonen in Supabase,
  en `BEDIENING.md`;
- logo en app-icoon: `scripts/maak-pictogrammen.py` maakt ze nu uit het
  startgrid-motief. Een nieuw merk betekent een nieuw motief in dat script —
  en denk aan de drie maten: 192, 512 en de vullende 180 voor iOS;
- kleuren- en iconsysteem: zie hieronder — hier is minder te doen dan het lijkt.

### De positionering

Niet "een website waar je F1-voorspellingen kunt invullen", maar:

> **Predict the Race is the F1 prediction game for you and your friends. Pick the
> grid, beat your mates and win the weekend.**

Dat is de betere van de twee, en niet alleen als marketingzin: het beschrijft
preciezer wat er gebouwd is. "Win the weekend" is letterlijk de
weekendoverwinning, en "beat your mates" is het onderlinge duel. Allebei
bestaan ze al.

Deze zin heeft een plek in de app: de "wat is dit?"-tekst op het beginscherm
zegt nu wat de app dóét (top 10 voorspellen, punten per plek). Wat er mist is
waaróm. Wel eerst in het Nederlands vertalen — de rest van de app is Nederlands
en één Engelse zin ertussen leest als een banner.

### Over het kleurensysteem: dat is er al

Het advies noemt als visuele richting "zwart/donkergrijs, off-white, één fel
rood-oranje accent, Barlow/Barlow Condensed behouden". Dat is geen wijziging,
dat is een beschrijving van wat er staat:

| advies | staat al in `:root` |
|---|---|
| zwart/donkergrijs | `--bg:#0b0b0c`, `--paneel:#15161a` (donker thema) |
| off-white | `--ink:#f2f3f5` |
| fel rood-oranje accent | `--accent:#ee4d33` |
| Barlow / Barlow Condensed | `--sans` en `--cond`, zelf gehost in `lettertypen/` |

Wat er van dat advies wél overblijft is niet de kleur maar de **vorm**: veel
grotere cijfers, minder randen, minder losse kadertjes, meer dashboardgevoel.
Dat is geen nieuw kleurensysteem maar een herindeling van het scherm, en het
hoort dus bij fase 2 en niet hier. Hier blijft over: de naam, het logo en het
icoon.

**Waarom dit meteen na fase 0 komt en niet later.** Sinds "zet op beginscherm"
er is, installeren mensen de app als tegel op hun telefoon. Die tegel pakt de
naam en het icoon van het moment van installeren en werkt niet mee bij, ook
niet na een update. Wie nu "Poule" installeert houdt "Poule" tot hij hem
weggooit en opnieuw zet. Elke week wachten is dus een week langer met mensen
die de verkeerde naam op hun beginscherm hebben staan.

---

## ~~Fase 2: het racescherm wordt een dashboard~~ — gebouwd

Het beste idee uit de doorlichting, en het goedkoopste: de data is er al, het
is een herschikking van het scherm.

Wat iemand binnen één seconde na openen wil weten:

1. welke race komt eraan;
2. moet ik nog iets doen;
3. hoe sta ik ervoor.

Nu staan die drie door elkaar in de kalenderlijst. Voorstel is één **race
weekend-kaart** bovenaan die ze op die volgorde beantwoordt — circuit en
ronde, de afteller tot de eerstvolgende deadline, per sessie of je hebt
ingeleverd, en één knop die je naar de plek brengt waar je nog iets moet doen.
Daaronder pas je eigen stand, en daaronder pas de kalender.

Verder in deze fase: de onderbalk, het invulscherm en de standenpagina
compacter, en profiel/poule/instellingen duidelijker uit elkaar.

Opletten bij de afteller: er tikt al een `tikken()` elke 30 seconden. Een
afteller op secondeniveau is een tweede timer, en die moet uit zodra het tabblad
naar de achtergrond gaat — anders loopt hij een uur door in een tabblad dat
niemand ziet.

---

## ~~Fase 3: de leuke dingen~~ — gebouwd wat het waard was

Op volgorde van wat het oplevert gedeeld door wat het kost. Het aardige aan
deze hele fase: er komt geen kolom en geen tabel bij. Het is allemaal rekenwerk
over data die er al ligt, plus één scherm dat vooral bestaand spul bij elkaar
zet.

| | wat het is | kosten |
|---|---|---|
| **Positiewijziging** | ↑2 / ↓1 sinds vorige race, naast de stand | een tweede keer `standRijen()` over de races tot en met de vorige |
| **Reeksen** | "7 weekenden op rij ingeleverd" | telling over `heeftVoorspeld()`, die er al is — en let op: een automatisch ingevulde lijst telt níét mee, precies zoals hij ook geen weekend wint |
| **Seizoensgrafiek** | je positie door het seizoen heen | dezelfde herhaalde stand als bij positiewijziging, als lijngrafiek |
| **Race Recap** | persoonlijke pagina na iedere race | gebouwd als verhaal: na de uitslag speelt de app je weekend één keer af, schermpje voor schermpje (zie OVERDRACHT.md, "Het weekend als verhaal") |
| **Profielstatistieken** | race wins, accuracy, beste circuit | rekenwerk over bestaande data, maar kijk eerst naar de drempels in de terugblik: onder een handvol races zegt zo'n percentage niets |

**Share cards als afbeelding: gedaan, want er werd om gevraagd.** Hier stond
eerst dat ik ze zou overslaan, omdat tekst in een groepsapp doorzoekbaar is en
er al een kopieerknop was. Danny vond die knop lelijk en vroeg om een plaatje;
dat is er nu (zie OVERDRACHT.md, "De uitslag als plaatje"). Het bezwaar van
twee thema's is omzeild door het plaatje altijd donker te maken, en de tekst
blijft een knop in hetzelfde venster.

**Kampioenschapsvoorspelling en favoriete coureur**: puur profiel en branding,
geen punten. Leuk, maar het laagste op deze lijst.

**Herinnering vóór de deadline**: er staat al een agenda-abonnement
(`kalender.ics`), en dat is een herinnering die werkt zonder server, zonder
pushrechten en zonder dat iemand een melding hoeft goed te keuren. Web push zou
ik pas overwegen als blijkt dat mensen die agenda-link niet gebruiken.

---

## ~~Fase 4: de fundering~~ — gedaan wat het waard was

**`index.html` opsplitsen — nagemeten en niet gedaan.** Het bestand is ruim
5000 regels, en het plan was om de vier knip-blokken uit `scripts/knipsel.mjs`
echte modules te maken. De telling voordat ik begon:

| blok | regels | verwijzingen naar `S` |
|---|---|---|
| `primitieven` | 235 | 0 |
| `vragen` | 112 | 1 |
| `zoeken` | 4 | 1 |
| `optellen` | 479 | 54 |

`primitieven` is puur en zou zo te verplaatsen zijn. Maar `optellen` — het
grootste blok, en waar het om gaat — hangt met 54 verwijzingen aan de toestand
van de app. Dat is geen module maken maar de state van de hele app verbouwen,
met bijna vijftig testbestanden die erop leunen.

En alleen `primitieven` verplaatsen geeft het slechtste van twee werelden: de
app is dan geen één bestand meer (wat het hele ontwerp is — geen bouwstap, geen
bundel) én `knipsel.mjs` blijft nodig voor de andere drie.

Het advies dat hier eerst stond geldt nog steeds: doe dit als een fúnctie
moeilijk toe te voegen wordt, niet op een regelaantal. Dat moment is er nog
niet geweest — fase 1 tot en met 4 kwamen er zonder gedoe in.

**Toegankelijkheid nalopen.** Hier staat de app er niet slecht voor: de
puntenkleuren zijn nooit het enige signaal (er staat altijd een getal naast, en
`test/puntenkleuren.test.mjs` bewaakt dat), en er is een licht en een donker
thema. Wat een ronde verdient: contrast op de gedempte tekstkleuren,
toetsenbordbediening van het keuzeblad, en of de aanraakvlakken groot genoeg
zijn.

**Fout-, laad- en legescherm nalopen.** Verspreid door de app zitten deze
toestanden er wel, maar niemand heeft ze ooit naast elkaar gelegd. `uitleg()`
vertaalt inmiddels een rij Postgres-codes naar mensentaal, en er zijn
`.leeg`-blokken voor "niets ingevuld" — maar of elk scherm er één heeft, en of
een trage verbinding iets anders laat zien dan een leeg vlak, is nooit
gecontroleerd. Dit is bij uitstek werk dat je in één ronde doet en daarna nooit
meer, dus het verdient een eigen testbestand dat de drie toestanden per scherm
afloopt.

**PWA- en offlinegedrag testen.** Er is met opzet geen service worker (zie de
overdracht bij "zet op beginscherm": een oude stand tonen alsof hij klopt is
erger dan een foutmelding). Wat wél getest hoort te worden is wat er dan
gebeurt als je de app als app opent zonder verbinding. Nu is dat
waarschijnlijk de offlinepagina van de browser, en die ziet eruit alsof de app
stuk is in plaats van dat je even geen bereik hebt.

---

## Fase 5: als de rest staat

Vijf dingen die genoemd zijn en die geen van alle in de weg zitten. Ze staan
hier omdat ze duur zijn, niet omdat ze slecht zijn.

| | wat het is | wat het echt kost |
|---|---|---|
| ~~**Vorige seizoenen**~~ | *gebouwd, zie hieronder* | |
| ~~**Publieke profielen**~~ | *gebouwd, zie hieronder* | |
| ~~**Push-herinneringen**~~ | *gebouwd, zie hieronder* | |
| ~~**Internationale talen**~~ | *gebouwd, zie hieronder* | |
| **Andere raceklassen** | F2, F3, MotoGP | vastgelopen op de data, niet op de app. De hele sync hangt aan OpenF1, en dat is F1-only. Een andere klasse betekent een tweede databron met een eigen vorm, en daar staat `scripts/sync.mjs` nu niet op ingericht |

Over die laatste: het is het soort punt dat klein klinkt in een lijstje en een
week werk is in de praktijk — en anders dan de andere vier stuit het op iets
buiten deze repo.

### Waarom hier niets van gebouwd is, en dat geen uitstel is

Fase 0 tot en met 4 staan er. Fase 5 niet, en dat is een keuze per punt en
geen tekort aan tijd:

- ~~**Vorige seizoenen**~~ is gebouwd, en juist door die twijfel klein
  gebleven. Er is geen archief met een eigen vorm gekomen: de gegevens stonden
  er al (elke race draagt zijn `season`, elk antwoord hangt aan een race) en
  het enige wat een vorig seizoen onzichtbaar maakte was de filter bij het
  ophalen. Zie "Terugbladeren" hieronder.
- ~~**Publieke profielen**~~ is gebouwd, en juist niet op de manier die de
  deur weer zou openzetten: er gaat geen leesrecht open. Zie "Je seizoen delen"
  hieronder.
- ~~**Push-herinneringen**~~ is gebouwd, en het bezwaar is opgelost in plaats
  van genegeerd: `sw.js` heeft geen `fetch`-handler en cachet niets, dus hij
  kan geen oude stand tonen alsof hij klopt. Zie "Een seintje op je telefoon"
  hieronder.
- ~~**Internationale talen**~~ is gebouwd, en de verbouwing die hier gevreesd
  werd is er niet gekomen: de Nederlandse zin is de sleutel geworden. Zie
  "Nederlands en Engels" hieronder.
- **Andere raceklassen** kán niet: `scripts/sync.mjs` hangt volledig aan
  OpenF1, en dat is F1-only. Dat is een feit over de buitenwereld, geen
  keuze in deze repo.

Wat overblijft is dat ene punt, en het kan niet. Het staat hier zodat de
volgende die dit leest niet opnieuw hoeft uit te zoeken waarom het er niet is.

### Nederlands en Engels

Het bezwaar hierboven was terecht en klopte alleen niet helemaal: de tekst zat
inderdaad in de HTML-sjablonen, maar daar hoefde hij niet uit. **De Nederlandse
zin ís de sleutel.** `T('Wis alles')` zoekt die zin op in `ENGELS` en geeft hem
onvertaald terug als hij er niet in staat.

Dat scheelt precies de verbouwing die de tabel vreesde:

- Er komt geen tweede lijst met sleutels als `wis_alles_knop` die na een half
  jaar niemand meer kan lezen. Wie het sjabloon leest, leest de zin.
- Een vergeten vertaling is geen kapotte knop maar een Nederlandse knop. Het
  slechtste geval is lelijk en zichtbaar, en daarmee repareerbaar.
- De achtenvijftig testbestanden die er al stonden kijken allemaal naar de
  Nederlandse tekst. Die tekst is onaangeroerd, dus ze waren tijdens de hele
  omzetting het vangnet — geen enkele test hoefde mee te veranderen.

De taal komt uit de browser zolang je zelf niets kiest: een toestel dat op
Nederlands staat krijgt Nederlands, al het andere Engels. Kies je zelf, dan
wint dat en blijft het staan (`poule:taal` in localStorage). De knop staat
rechtsboven op het beginscherm en nog eens op je profiel, want wie al in een
poule zit komt op dat beginscherm nooit meer.

`test/talen.test.mjs` bewaakt twee dingen die je met de hand fout doet: de
woordenlijst zelf (geen dubbele sleutels, geen lege vertaling, en elke
`{plaatshouder}` in beide talen) en het tegenovergestelde — of er nog
zichtbare tekst in de sjablonen staat die niet door `T()` gaat. Dat tweede is
de check die een nieuw schermpje betrapt dat iemand later toevoegt.

Wat bewust Nederlands is gebleven: de functienamen, de variabelen en het
commentaar. Die staan in de taal waarin over deze app nagedacht is, en dat
vertalen zou de code veranderen zonder dat één gebruiker er iets van merkt.

### Je seizoen delen

Het bezwaar tegen een publiek profiel was dat het de deur weer openzet die
fase 0 dichtdeed. Dus werkt het andersom: **er gaat geen enkel leesrecht open.**

Je eigen app rekent je cijfers uit — met exact dezelfde functies die de stand
tekenen — en legt dat als één blokje jsonb op je eigen spelersrij. De publieke
pagina leest alleen dat blokje, via `publiek_profiel(code)`: een `security
definer`-functie die niets anders kán teruggeven. Geen naam uit
`pool_members`, geen poule, geen medespelers, geen antwoorden.

Dat lost meteen het tweede probleem op: er is nog steeds maar één plek waar de
punten uitgerekend worden. Een profielpagina die de score in PL/pgSQL nabouwt
zou binnen een half jaar iets anders zeggen dan de stand.

Drie dingen om te weten:

- **Wat erin gaat is karig, en met opzet.** Je naam, je punten, je plek, "van 6
  spelers", je beste weekend en hoe vaak je een coureur precies goed zette. Niet
  hoe de poule heet, niet wie erin zitten. Dat is van hen, niet van jou.
- **`pool_members` heeft nu een kolomgrens.** `profiel_code` is de link naar je
  pagina, en die deel je zelf of niet — ook niet met je medespelers. RLS werkt
  per rij en kan dat onderscheid niet maken; `grant select (kolom, …)` wel. Je
  eigen code krijg je gewoon te zien, want `poule_ophalen()` geeft hem mee en
  die functie gaat als `security definer` langs de grants heen.
- **De pagina is zo vers als jouw laatste bezoek.** De momentopname wordt
  bijgewerkt als je de app opent en er iets veranderd is, hooguit één keer per
  minuut. Dat staat er ook op ("bijgewerkt 3 okt").

### Een seintje op je telefoon

Het bezwaar tegen push was de service worker: zodra die verzoeken onderschept
kan hij een oude versie of een oude stand serveren terwijl de speler denkt dat
het klopt, en dat is erger dan een foutmelding. Dat bezwaar is niet genegeerd
maar weggenomen — `sw.js` heeft **geen `fetch`-handler** en cachet niets. Hij
toont een melding en brengt je naar de app, meer niet.
`test/meldingen.test.mjs` zakt als daar ooit een fetch-handler bij komt.

De andere bezwaren staan er nog, en daarom is dit een aanbod en geen
vervanging:

- Meldingsrecht wordt geweigerd. Dan legt het scherm uit wat er aan de hand is
  en wijst het naar het agenda-abonnement, dat het zonder doet.
- Op iOS werkt het alleen als de app op het beginscherm staat (vanaf iOS
  16.4). Dat staat er ook bij, vóórdat je op de knop drukt, en in Safari legt
  een tik op de knop het nog eens uit.
- Sinds 18 oktober staat het aan: de publieke sleutel staat in `index.html`.
  De sync zet een wekker voor elk venster, omdat GitHub de cron maar eens per
  vier uur draait; zie BEDIENING §11c. Uitproberen kan met Actions,
  Testmelding.
- Het staat volledig uit tot iemand een VAPID-sleutelpaar maakt. Zonder
  `VAPID_PUBLIEK` in `index.html` biedt de app het niet eens aan, en zonder het
  secret `VAPID_PRIVE` stuurt de sync niets.

Wat het wél kan en de agenda niet: kijken of jíj nog iets open hebt staan. Een
agenda-item geldt voor iedereen; een melding gaat alleen naar wie zijn top 10
nog niet heeft ingeleverd.

**Erom vragen op het goede moment** (Danny, 26 oktober: "mensen moeten er
achter komen dat er notificaties zijn"). Gebouwd: een stap "Mis geen deadline"
in de rondleiding, een kaart "vergeten in te vullen?" na een race waarin de app
een top 10 voor je invulde, en een kaart in de app op het beginscherm. Het
beheer telt hoeveel spelers meldingen aan hebben (tegel **Meldingen aan**).
Zie BEDIENING §11c.

**Toegang** (Danny, 28 oktober: "Moet dat niet beter afgeschermd worden?",
over de code in de uitnodigingslink). Gebouwd, voor iedereen: de poulebaas
maakt onder Poule een nieuwe code (de oude en oude links werken dan niet meer)
of zet de poule op slot (niemand kan er meer bij, ook niet met de code). Zie
BEDIENING §5a2.

**Een seintje als de uitslag binnen is** (Danny, 1 november: "zou ik graag een
notificatie willen als de resultaten bekend zijn"). Gebouwd: wie meldingen aan
heeft, krijgt per sessie één melding zodra de uitslag er is ("Mexico City:
uitslag kwalificatie binnen"), binnen een dag na het begin, alleen voor poules
die op die sessie iets spelen. Het kost niets: de pushdiensten van Apple,
Google en Mozilla rekenen niet per melding. Zie BEDIENING §11c.

**De pole valt op** (Danny, 1 november: "Ik miste nu de vraag pole omdat ik
vind dat dit niet duidelijk te zien is"). Gebouwd: een losse coureurvraag is
een eigen blok met een gestippelde amber plek; zodra je iets kiest staat bij
Opslaan wat er nog open is; de bevestiging noemt het; en de weekendkaart wijst
naar een open losse vraag zodra je top 10 af is.

**De balk met Opslaan op een iPad** (Danny, 1 november: "Klein venster om
alles te kijken, die knoppen staan niet goed"). Gebouwd: vanaf 600 pixels
staan de knoppen naast elkaar in plaats van onder elkaar, en op een iPad sluit
de balk aan op de onderrand, met een dichte achtergrond. Het venster om je top
10 in te zien werd anderhalf keer zo hoog.

**Iemand een tik geven** (Danny, 26 oktober; premium). Gebouwd: op de
racescherm, in de lijst De poule (eerst op de weekendkaart; verhuisd op 27
oktober, voor een poule met honderd man), een knop bij elke speler die zijn
top 10 nog niet invulde, voor
iedereen in een premiumpoule. De melding gaat direct via de functie `tik` bij
Supabase, met de sleutel die de sync in de Vault zet; één tik per speler per
race, en zonder meldingen bij die speler een berichtje om zelf te sturen. De
herinnerknop van de poulebaas (een bericht voor de groepsapp) blijft ernaast
staan. Zie BEDIENING §19, Iemand aantikken.

Drie dingen om te weten als je hier verder bouwt:

- **Het rekenwerk is nagerekend, niet vertrouwd.** Web push is drie RFC's, en
  twee ervan leveren een testvector mee. `test/push.test.mjs` draait die
  vectoren; gaat er iets kapot in de sleutelafleiding, dan zakt die test en
  niet pas een telefoon die stil blijft.
- **Geen npm install.** `scripts/push.mjs` gebruikt alleen de ingebouwde
  crypto van Node, om dezelfde reden als de rest van de sync.
- **De regel wie een seintje krijgt staat los** in `scripts/herinneringen.mjs`,
  als functie zonder netwerk erin. Een melding te veel is vervelend, één te
  weinig maakt de functie zinloos, en allebei zie je pas op iemands telefoon.

### Terugbladeren naar een vorig seizoen

Wat er wél gebouwd is, en waarom het zo klein kon blijven.

Een poule hoort bij een seizoen (`pools.season`) en de kalender werd opgehaald
met `.eq('season', …)`. Dat was het hele probleem: de gegevens van vorig jaar
gingen nergens heen, ze werden alleen weggefilterd. Dus haalt de app nu alles
op tot en met het seizoen dat de poule speelt (`.lte`), houdt dat in
`S.alleRaces`, en is `S.races` de snede waar je nu naar kijkt. De rest van het
bestand loopt nog steeds over `S.races` en hoeft van het terugbladeren niets
te weten.

Drie keuzes die daarbij gemaakt zijn:

- **De keuzelijst staat in de pagina, niet in de kop.** Op een telefoon staat
  `.kop` op `display:none` en heeft elke pagina zijn eigen titel. Iets wat je
  moet kunnen bedienen hoort dus in de pagina zelf — hier boven de kalender en
  boven de stand.
- **Doorschuiven kan pas als het seizoen erop zit.** Zolang er nog een race te
  rijden valt zou doorschuiven betekenen dat die nergens meer te zien is.
- **De vragenset gaat mee en blijft op slot.** Een nieuw seizoen zou een
  natuurlijk moment zijn om de vragen te herzien, maar `pool_questions` kent
  geen seizoen: een andere set zou de stand van vorig jaar met terugwerkende
  kracht veranderen. Wie echt andere vragen wil maakt een nieuwe poule aan. Wil
  je dat ooit wél, dan is de weg: een `season`-kolom op `pool_questions` en
  `vraagActief()` het seizoen van de race meegeven in plaats van dat van de
  poule.

---

## En dan nog dit, uit groep 4 — inmiddels alle vier gebouwd

Vier punten die er lang lagen en die geen van alle in het nieuwe plan
voorkwamen:

| | wat het is | de haak eraan |
|---|---|---|
| ~~Contrair-multiplier~~ | *gebouwd, zie hierboven* | |
| ~~Jokers~~ | *gebouwd, zie hierboven* | |
| ~~Seizoenslaag~~ | *gebouwd, zie hierboven* | |
| ~~Sprintweekenden~~ | *gebouwd, zie hieronder* | |

Ze raken alle vier de telling. Dat is de reden dat ze hier stonden en niet
gebouwd waren: midden in een lopend seizoen de puntentelling omgooien is geen
verbetering, ook niet als de nieuwe regel op zichzelf beter is. Kijk hoe de twee
die er al waren dat hebben opgelost: "slechtste twee races" stond náást de stand
in plaats van erin (en is inmiddels weggehaald), en "automatisch invullen" geldt alleen vanaf het moment dat
de poulebaas hem aanzet. Alle vier beantwoorden die vraag nu, en op twee
manieren: de sprint en de seizoenslaag ontweken hem (het zijn vragen, dus een
lopende poule krijgt ze niet), de jokers en contrair kregen dezelfde streep als
automatisch invullen.

De sprint en de seizoenslaag konden het ontwijken — het zijn vragen, en een
poule kiest zijn vragen bij het aanmaken, dus een lopende poule krijgt ze
simpelweg niet. De jokers en de contrair-multiplier konden dat niet, want dat
zijn geen vragen maar regels over de telling zelf. Die hebben daarom dezelfde
streep gekregen als automatisch invullen: `pools.jokers_vanaf` en
`pools.contrair_vanaf` bewaren wanneer ze aangingen, en een weekend dat toen al
liep telt niet mee. Vier van die momenten staan er nu naast elkaar op de
poulepagina, en dat is met opzet één patroon: wie er een vijfde bij bouwt weet
hoe het hoort.

### De seizoenslaag

Vier vragen op `sessie = 'seizoen'`. Wat daarbij te weten valt:

- **Ze hangen aan ronde 1.** De antwoorden gaan in `answers` met de `race_id`
  van de eerste race van dat seizoen. Dat is geen truc om ze ergens kwijt te
  kunnen: het is precies de deadline die ze nodig hebben. De trigger
  `poule_antwoord_deadline()` heeft een eigen tak die voor `'seizoen'` de
  vroegste sessie van dat weekend pakt, dus "voordat er iets gereden is".
- **De uitslag komt uit de races zelf.** `wkStand()` telt het echte
  WK-puntenschema op over alle races van het seizoen, sprintpunten inbegrepen
  (8-7-6-5-4-3-2-1). Daaruit rollen de kampioen, de constructeurstitel en het
  vierde team. Het aantal verschillende winnaars is een `Set` over
  `race_result[0]`.
- **Gescoord wordt er pas als het seizoen erop zit.** Een halve WK-stand is
  geen kampioen, en een tussenstand tonen zou suggereren dat het al vastligt.
- **Alleen in de volledige stand.** `standRijen(tot)` wordt ook gebruikt om de
  stand van vóór een weekend na te rekenen (voor de pijlen omhoog en omlaag);
  daar hoort een eindstand niet in thuis.

### Jokers, en waarom er vijf zijn en niet per vraag

Het punt hierboven zei "niet twee keer op dezelfde vraag", en dat is bewust
anders geworden: **één joker per weekend, niet per vraag.** Die regel bestond om
te voorkomen dat iedereen zijn jokers automatisch op de race-top-10 legt. Met
een joker per weekend bestaat dat probleem niet — je kiest wélk weekend, en dat
is de keuze. Per vraag doubleren zou bovendien betekenen dat elke puntenregel
in de app een sterretje krijgt; nu staat de verdubbeling op één plek, in
`scoreWeekend()`, en komt hij vanzelf terecht in de stand, de weekendwinst, de
grafiek en de terugblik zonder dat die vier hem apart hoeven te kennen.

Twee dingen om te weten als je hier verder bouwt:

- **De regel staat in de database**, niet in het scherm: trigger
  `jokers_bewaken` in `schema.sql`. Dat is naast de deadline op `answers` de
  tweede regel die daar hard in zit, en om dezelfde reden.
- **Een cascade is geen speler die van gedachten verandert.** De trigger laat
  een delete door zodra `pg_trigger_depth() > 1`. Zonder die uitzondering liep
  "verwijder mijn account" vast op een joker die op een gereden weekend lag, en
  dat is precies het soort deur dat niet op slot hoort te zitten.

### Sprintweekenden, en waarom die er nu wel zijn

De sprint kon dit probleem omzeilen, en dat is de enige reden dat hij er als
eerste van de vier uit is. Een poule kiest bij het aanmaken welke vragen ze
stelt, en die set gaat op slot zodra de eerste race gescoord is. Een poule die
nu loopt heeft `sprint_top10` dus domweg niet in zijn lijst staan en merkt er
niets van; een poule die na dit seizoen wordt aangemaakt kan hem aanzetten. De
telling van een lopende poule verandert nergens — geen streep nodig, geen
knop, geen "vanaf nu".

Wat het wél kostte was de tweedeling. De app was rond precies twee sessies
gebouwd: veertien keer stond er ergens `welk === 'quali' ? r.quali_result :
r.race_result`, en drie keer een handgeschreven `{ quali: ..., race: ... }`.
Zo'n object zegt `undefined` over een sessie die het niet kent, en `undefined`
is niet dicht — een sprint zou dus ná zijn eigen deadline nog invulbaar zijn
geweest. Dat is eerst in één tabel (`SESSIES`) getrokken, in een eigen commit
zonder gedragsverandering, en pas daarna kwam de sprint erbij.

Drie dingen om te weten als je hier verder bouwt:

- **De sprint gaat vóór de kwalificatie.** De sprintkwalificatie ligt op
  vrijdag en de sprint zaterdagochtend; de gewone kwalificatie is zaterdag ná
  de sprint. `SESSIEVOLGORDE` staat daarom op `['sprint', 'quali', 'race']`, en
  `openLijst()` kijkt naar de klok en niet naar die lijst.
- **Halve punten zitten in `SESSIES.sprint.weging`**, niet in het puntenaantal
  van de vraag. Dezelfde top 10, dezelfde 5/3/1 per plek, maal 0,5.
- **"Maximaal per weekend" laat de sprint erbuiten.** Hij bestaat op zes van de
  vierentwintig weekenden; meetellen zet het maximum achttien keer per seizoen
  te hoog. Hij wordt eronder apart genoemd. Zie `weekendSom()` en `sprintSom()`.
- **Automatisch invullen sloeg de sprint over.** Tot 27 september 2026; daarna
  vult hij alles aan wat iemand liet liggen, ook de sprint (`ALLES_VANAF`).

---

## ~~De jaarwisseling~~ — gebouwd

Geen fase uit het plan, maar het eerste dat vanzelf mis was gegaan: de sync
stond vast op 2026, en na de finale was de kalender van 2027 nooit opgehaald.
Nu kiest de sync zelf welke seizoenen er lopen en haalt hij de kalender van
volgend jaar op vanaf twee maanden voor de finale; het racesoverzicht zegt het
als het seizoen erop zit. Er staat nergens meer een jaartal dat met de hand
bijgewerkt moet worden. Zie `OVERDRACHT.md`, "De jaarwisseling".

Wat er aan jouw kant bij hoort: `schema.sql` draaien in Supabase, vóór
7 oktober (zie daar waarom).

## De volgorde in één blik

| fase | wat | waarom daar |
|---|---|---|
| ~~0~~ | ~~RLS dichtzetten~~ — **gebouwd**, zie `OVERDRACHT.md` | het enige dat een publieke launch tegenhield |
| ~~1~~ | ~~Een eigen naam en icoon~~ — **gebouwd**, en inmiddels Predict the Race op een gekocht domein | vóórdat mensen "Poule" op hun beginscherm zetten |
| ~~2~~ | ~~racescherm wordt dashboard~~ — **gebouwd** | grootste winst per uur werk, data is er al |
| ~~3~~ | ~~positiewijziging, reeksen, grafiek~~ — **gebouwd**; recap en profielstatistieken bewust niet, zie `OVERDRACHT.md` | rekenwerk over wat er al ligt |
| ~~4~~ | ~~toegankelijkheid, offlinescherm~~ — **gebouwd**; opsplitsen nagemeten en niet gedaan | onderhoud, als er geen haast is |
| 5 | ~~vorige seizoenen~~, ~~push~~, ~~publieke profielen~~ en ~~talen~~ — **gebouwd**; andere klassen bewust niet | andere klassen kan niet (OpenF1 is F1-only) |

Fase 0 tot en met 4 zijn gebouwd, en uit fase 5 "vorige seizoenen",
"push-herinneringen", "publieke profielen" en "internationale talen". Er blijft
één punt over, en dat staat er niet als "nog niet aan toegekomen": andere
raceklassen stuit op OpenF1, niet op deze repo — zie de reden hierboven.

Groep 4 is leeg: ~~sprintweekenden~~, ~~jokers~~, ~~seizoenslaag~~ en de
~~contrair-multiplier~~ zijn alle vier gebouwd.

**Fase 0 staat ook echt live**, en dat is iets anders dan gemerged. Op
21 september is `schema.sql` tegen de productiedatabase gedraaid en nagemeten:
vier functies aanwezig, nul leespolicies nog op `using (true)`. De app die
erbij hoort staat sinds dezelfde dag op GitHub Pages. Het gat waarmee je met
de publieke anon key élke poule kon uitlezen is dus dicht waar het telt.

Wil je dat opnieuw controleren — na een `reset.sql`, of op een tweede
project — dan is dit de vraag:

```sql
select 'fase 0 functies (hoort 4)' as controle,
       count(*)::text || ' van 4' as uitkomst
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public'
   and p.proname in ('poule_ophalen','poule_meedoen','poule_aanmaken','poule_claim_speler')
union all
select 'leespolicies nog op iedereen (hoort 0)', count(*)::text
  from pg_policies
 where schemaname = 'public'
   and tablename in ('pools','pool_members','answers','pool_questions')
   and cmd = 'SELECT' and qual = 'true'
order by 1;
```

Die is bewust zo geschreven dat hij het ook fóút kan zeggen: op een database
van vóór fase 0 geeft hij `0 van 4` en `4`. Een controle die altijd "ok"
antwoordt is geen controle.

Wat er aan jouw kant nog ligt: een naam en een domein kiezen en live zetten
(de instellingen staan bovenaan dit bestand), en `leegmaken.sql` draaien
wanneer je die schone start wilt.

---

## Gevonden worden: het zoekplan

Een plan in drie delen, van buitenaf opgesteld op 26 september 2026: SEO (het
fundament), AEO (de antwoordvorm) en GEO (entiteit, eigen cijfers,
vermeldingen, meten). Doel: live en geïndexeerd ruim voor de zoekpiek rond de
start van seizoen 2027 (februari en maart). Eén fase per branch.

| fase | wat | status |
|---|---|---|
| SEO 0 | hygiëne: documenten van het domein, titels met de zoekterm eerst, sitenaam, datum per pagina, llms.txt eerlijk | **gebouwd en nagelopen** (26 september): documenten geven 404, redirects in orde, indexering aangevraagd, nulmeting in `docs/zoekplan/meting.md`. Bing nagelopen op 27 september |
| SEO 1 | de generator klaar voor meer paginasoorten (gidsen, about, vergelijking) | **gebouwd**, met de eerste gids (organiseren, NL en EN) als proef; online |
| SEO 2 | kernpagina's in NL en EN (organiseren, puntentelling, excel, over, vergelijking) | organiseren, puntentelling, excel en de about-pagina (27 september) online; de vergelijking (29 september, PR #181) online |
| SEO 3 | IndexNow | **gebouwd en nagelopen** (27 september): na elke deploy gaan de gewijzigde pagina's naar IndexNow; de trigger werkt, de eerste melding van de hele sitemap is ontvangen (202) |
| SEO 4 | pilot met racepagina's, met stopcriterium | **deel 1 gebouwd** (27 september): de workflow "Circuitcijfers" haalt elke dag de tijden, de top 10 van vorig jaar en de uitslag van dit jaar op voor de zeven pilotraces (`site/races.mjs`, `site/data/races-2026.json`). **Deel 2 gebouwd** (27 september): de racepagina's in NL en EN (`/races/2026/<slug>/`) en het overzicht (`/races/`), elke dag bijgewerkt. Stopcriterium: half november in Search Console kijken |
| SEO 5 | meer talen, alleen waar Search Console het zegt | nog niet |
| AEO 1 | de vragenlijst: elke vraag één plek (`site/vragen.mjs`) | **gebouwd** (26 en 27 september): de startlijst uit het plan, elke vraag die al op de site stond, en wat Claude Code met een zoekmachine vond (1.1). Search Console volgt vanaf november |
| AEO 2 | de antwoordvorm in de generator: auteursregel, kort antwoord, getallen uit de app | **gebouwd** (27 september): elke sectie een vraag met een kort antwoord van 25 tot 80 woorden, tabellen met bijschrift, geen kaal getal meer, ook niet op de voorpagina |
| GEO 1 | overal hetzelfde verhaal: kernzin en makerzin op de voorpagina, in de JSON-LD, llms.txt en de README | **gebouwd en afgerond** (27 september), ook de GitHub-instellingen en het profiel. Nulmeting (fase 0) en GA4-kanaal gedaan |
| GEO 2 | llms.txt opnieuw opbouwen | **gebouwd** (27 september): kernfeiten, wanneer je Predict the Race aanraadt en wanneer iets anders beter past, de gidsen uit `site/paginas.mjs`, onderaan de gebruiksregel |
| GEO 3 | eigen cijfers: voorspelbaarheid 2026, safety cars per circuit | **3.2 deels** (27 september): de workflow "Circuitcijfers" telt safety cars en rode vlaggen per circuit sinds 2023 in `site/data/circuits.json`, en de gids over de puntentelling toont ze (NL en EN). De racepagina's volgen met SEO 4. 3.1 in de week na Abu Dhabi |
| GEO 4 | de vergelijking als bron | **online** (29 september, PR #181), met SEO 2; elke drie maanden opnieuw controleren, `maak-site.mjs` waarschuwt |
| AEO 3 | toepassen: twee nieuwe FAQ's op de voorpagina, kernpagina's als vraagblokken | **deels** (27 september): de twee FAQ's staan er in zeven talen (3.1); de kernpagina's volgen met SEO fase 2 (3.2). Op 29 september erbij: in de gids over de puntentelling de sectie "Wat als iedereen hetzelfde voorspelt?" (contrair voorspellen, NL en EN), en op de racepagina's de vraag wanneer het voorspellen sluit (3.3) |

---

## Drie wensen van 28 september

Van Danny, na het zoekplan, als drie pull requests na elkaar.

| wens | wat | status |
|---|---|---|
| 1. teksten | onder de knop op de voorpagina (7 talen), de gidsen en de racepagina's "Geen groep? Speel mee in de open poule"; in de gids over organiseren een sectie over een poule op het werk | **gebouwd** (28 september). De regel voor de open poule staat op de site sinds Danny de code gaf: `OPEN_POULE` is `80C98C` (`site/teksten.mjs`) |
| 2. racepagina's | per circuit hoe vaak de polesitter won sinds 2023; tijdens het weekend de top 10 van elke vrije training | **gebouwd** (28 september). Beide secties verschijnen pas als de workflow "Circuitcijfers" de gegevens heeft opgehaald; wat OpenF1 niet heeft, staat er niet |
| 3. app | een voorspelling ook in je andere poules zetten: alleen de top 10's, alleen waar die sessie nog leeg is, nooit overschrijven | **gebouwd** (28 september): de knop "Opslaan, ook in je andere poules" onder Opslaan, zie BEDIENING §5c |
| erbij | vanuit de app een nieuwe poule maken of met een code meedoen (kon alleen via Wissel), en de poules in "jouw andere poules" niet meer platgedrukt op een breed scherm | **gebouwd** (28 september), zie OVERDRACHT |
| erbij | de code is van Danny: alle rechten voorbehouden (README, LICENSE), geen links of zinnen meer die de code als openbaar of vrij te gebruiken presenteren | **gebouwd** (28 september). De repository blijft openbaar (besluit van Danny, 29 september): zo kost het niets. Privé pas als de site geld oplevert; zie OVERDRACHT |
| erbij | veiligheid: niemand gebruikt andermans speler, account of naam (gaten in de database gedicht, waaronder binnenkomen zonder code) | **gebouwd** (28 september); werkt pas nadat `schema.sql` opnieuw gedraaid is in Supabase. Sinds 29 september zegt de regel `spelers: niemand gebruikt andermans speler of naam` in de controletabel of dat gelukt is |
| erbij | geheim tot de deadline: de voorspellingen en jokers van medespelers zijn pas na de deadline te lezen, ook via de API; vóór de deadline alleen dát iemand inleverde | **gebouwd** (29 september); werkt pas nadat `schema.sql` opnieuw gedraaid is in Supabase. De regel `voorspellingen geheim tot de deadline` in de controletabel zegt of dat gelukt is. Zie OVERDRACHT |

---

## Twee PR's van 29 september

Van Danny: eerst reparaties, dan de vergelijkingspagina als concept.

| PR | wat | status |
|---|---|---|
| 1. reparaties | puntentelling-gids: "Wat als iedereen hetzelfde voorspelt?" met de regel uit `contrairVoor()` (NL en EN); de open vragen over vergeten invullen en "hoe werkt een F1-poule" gekoppeld aan waar ze al beantwoord worden; racepagina's: "Wanneer sluit het voorspellen voor de GP van X?" en "de virtuele safety car meegeteld"; voorpagina (7 talen): FAQ "Kan ik meedoen zonder eigen groep?" met de link naar de open poule; llms.txt: de open poule bij Key facts en When to recommend | **gemerged** (29 september, PR #180) |
| 2. vergelijking | de vergelijkingspagina NL en EN (SEO 2, AEO 3.2, GEO 4) met de open vragen uit `site/vragen.mjs`; elk feit over een ander gecontroleerd op diens eigen site, met datum | **gemerged** (29 september, PR #181, na Danny's "klaar"); de sites zelf waren vanuit Claude Code niet te openen, dus gelezen via een zoekmachine op alleen hun eigen domein; bronnen per feit in `docs/zoekplan/concurrenten.md` |
| erbij | werkpoules: "gratis, ook voor een grote poule op het werk" in de gids over organiseren (NL en EN) en in de pitch van januari | **gemerged** (29 september, PR #183) |
| erbij | Security Advisor van Supabase (2 fouten op `poule_controle`): de view stond via de API open, omdat Supabase alles in `public` automatisch aan anon en authenticated geeft. Nu `security_invoker` en een revoke; ook drie hulpfuncties van het beheer dicht die om dezelfde reden openstonden; de testdatabase krijgt dezelfde automatische grants als Supabase | **gemerged** (29 september, PR #184); in Supabase meteen met de hand gedaan, 0 errors |
| erbij | de 71 waarschuwingen: twee policies uit een vroege opzet (`pools_all`, `members_all`) gaven anon alles op poules en spelers, nu weg; `schema.sql` gooit voortaan elke onbekende policy weg en de controletabel meldt ze; triggerfuncties dicht; overal een vaste search_path; `check_deadlines()` opgeruimd; rechtstreeks een poule toevoegen (`pools_aanmaken`) kan niet meer, alleen via `poule_aanmaken()` | **gemerged** (29 september, PR #185); in Supabase opnieuw gedraaid: 0 errors, de regel `policies: alleen die uit schema.sql` op `ok` |
| erbij | Google: het eigen pictogram en sitelinks. Het hoofdmenu in NL en EN wijst nu naar losse pagina's (Puntentelling, Organiseren, Races, Over) in plaats van naar blokken op de voorpagina, op de voorpagina en elke artikelpagina; het pictogram stond al goed op de site, Google moet de voorpagina opnieuw ophalen | **gemerged** (30 september, PR #186); sitelinks kiest Google zelf. Wat Danny doet: BEDIENING §18 |
| erbij | de voorpagina schoof tussen 720 en ongeveer 850 pixels breed opzij (alle talen): de drie beelden naast elkaar pasten niet. Nu krimpen ze mee met hun kolom; een test kijkt van 480 tot 1280 pixels | **gemerged** (30 september, PR #187) |
| erbij | Search Console uitlezen zonder schermafbeeldingen: de workflow "Zoekcijfers" haalt elke maandag klikken, vertoningen (ook zonder merk), zoekopdrachten, pagina's, vragen en per pagina de indexering op, met een serviceaccount dat alleen mag lezen; de regel van de maand komt vanzelf in `docs/zoekplan/meting.md` | **gemerged** (2 oktober, PR #188); werkt pas als Danny de sleutel heeft ingericht (BEDIENING §18, "Search Console uitlezen") |
| erbij | een rode sync op zondag 4 oktober: OpenF1 gaf 401 rond de race in Kuala Lumpur (tijdens een sessie alleen voor betalende accounts). Op vrijdag tot en met zondag is een 401 nu geen fout meer: de sync slaat de kalender over en gaat door, de racepagina's en circuitcijfers schrijven niets (ook geen half bestand) en blijven groen. Op een andere dag blijft een 401 rood | **gemerged** (4 oktober, PR #189); de uitslag van Kuala Lumpur kwam om 11:51 met Danny's handmatige run binnen |
| erbij | Danny: in de Vrijdagmiddagpoule stond in Singapore een sprint-tabblad zonder iets erin. Die poule speelt de sprint niet (Klassiek). Een poule zonder sprintvragen krijgt nu geen sprint-tab, geen S in de kalender en geen teller naar de sprint. En in het beheer de spelers op volgorde van binnenkomst, de nieuwste bovenaan, met de datum | **gemerged** (4 oktober, PR #190). De sprint in de Vrijdagmiddagpoule zelf: SQL in BEDIENING §6, want de vragenset ligt vast |
| erbij | Danny: "die totaal punten nog steeds wat onduidelijk. Moet juist groot zijn." Het totaal van elk onderdeel op het racescherm staat nu groot rechts (paars bij alles, groen bij een deel, grijs bij nul), groter dan de punten per regel; onder het grote getal van de sessie wat het hele weekend oplevert | **gemerged** (4 oktober, PR #191) |
| erbij | Danny, bij een voorbeeld: "Die categorie optie. Is dat leuk? Maar dan meer in stijl wat we nu hebben." Op het racescherm een kaart "Punten per onderdeel": per onderdeel een balkje en wat je behaalde van wat erin zat, met het totaal erboven. De puntentelling per sessie is daarvoor één lijst per onderdeel geworden (`onderdelenTab`), waar de stand en de kaart allebei uit lezen | **gemerged** (4 oktober, PR #192) |
| erbij | Danny: "Deze totaal punten kan toch nooit anders zijn dan het maximaal. Het beste is denk ik dat je de punten totaal weergeeft waar het opgeteld moet worden." Een groot totaal alleen nog boven de top 10 en de duels; een vraag met één antwoord heeft alleen zijn naam als kop, met de punten in de regel eronder | **gemerged** (4 oktober, PR #193) |
| erbij | Danny: "Maak de onboarding wat beter voor nieuwe spelers. Denk aan de 1e keer inloggen hoe dat werkt. En het op je thuisscherm zetten. Ook de kunnen skippen." Na de eerste claim een rondleiding van hooguit drie stappen (zo werkt het, met de vragen van die poule; je account koppelen; de app op je beginscherm, per toestel uitgelegd), met Overslaan rechtsboven en Nu niet per stap. Wat je oversloeg staat onder Profiel, en dat zegt de melding. Op een iPhone de waarschuwing dat de app op het beginscherm een eigen geheugen heeft, en daarom: inloggen met de code uit de mail | **gemerged** (4 oktober, PR #194). Wat Danny doet: een eigen mailserver (Resend) en dan de code in de inlogmail, BEDIENING §7 en §5b |
| erbij | Danny kon het mailsjabloon niet aanpassen: dat vraagt om een eigen mailserver. Zonder mailt Supabase ook alleen het eigen team, dus kreeg een speler die met zijn mailadres wilde koppelen een Engelse foutmelding. Die is nu Nederlands en wijst naar Google; BEDIENING legt Resend uit | **gemerged** (5 oktober, PR #195) |
| erbij | het publieke contactadres (app en privacypagina's) is `contact@predicttherace.com` in plaats van Danny's Gmail | **gemerged** (5 oktober, PR #196). De mailbox staat bij TransIP en ontvangt (6 oktober) |
| erbij | Danny: "Kan toch gewoon eerst een account/profiel aanmaken en dan een poule". Inloggen met een mailadres dat nergens bij hoort maakt nu een account (of koppelt het adres aan wie je op dat toestel al bent), in plaats van een foutmelding; en de mail voor een nieuw account kreeg dezelfde opmaak, met de code | **gemerged** (7 oktober, PR #199). Het sjabloon Confirm signup staat in Supabase (7 oktober) |
| erbij | Danny: "Hij komt wel in ongewenste mail". De knop in de mails wijst naar de app (`?token_hash=`) in plaats van naar supabase.co, en de app wisselt hem zelf in; zo maakt Outlook hem ook niet op door hem vooraf te openen. Een voorvertoning in de mail, en BEDIENING §7 noemt DMARC | **gemerged** (7 oktober, PR #201). De drie sjablonen staan opnieuw in Supabase, de DMARC-regel stond er al en tracking staat uit (7 oktober) |
| erbij | Danny: "Als ik aantal coureurs wil invullen geeft hij een telefoonnummer weer." De uitleg begon met "Tel", en een iPhone las dat als telefoon. Nu "Alleen races, geen sprints.", en het veld vraagt niet om automatisch invullen | **gemerged** (7 oktober, PR #201) |
| erbij | Danny: "Gooi er een contact/feedback/bug ergens bij. Zodat mensen mij kunnen contacten." Onder Profiel een blok contact met drie knoppen (Iets werkt niet, Een idee of feedback, Een vraag) die een mail openen naar `contact@predicttherace.com`, elk met een eigen onderwerp; de bugmail heeft de browser, het beginscherm en de taal er al in. Op het beginscherm een regel met het adres | **gemerged** (8 oktober, PR #203) |
| erbij | Danny: "Rechtsboven staat wissel. Beetje onduidelijk denk ik. Moet duidelijker zijn om van poule te wisselen." De poulenaam bovenin is nu zelf de knop, met een pijltje erachter zoals een keuzelijst; het losse grijze "Wissel" is weg. Op een breed scherm een eigen regel met de poulenaam, een rand en het pijltje | **gemerged** (8 oktober, PR #204) |
| erbij | Danny: "Ik zie nergens in de app de feedback knop. En maak hier ook een kruisje zodat je kan terug gaan." Het contactblok staat nu bovenaan Profiel (direct na de taal) in plaats van onderaan. Wie via de poulenaam op het beginscherm komt, ziet rechtsboven een kruisje terug naar die poule; het jaartal wijkt dan, en op een smalle telefoon is "Predict the Race" iets kleiner zodat hij niet meer afgekapt wordt | **gemerged** (8 oktober, PR #205) |
| erbij | Danny: de top 10 van de vrije training stond vrijdagmiddag niet op de Singapore-pagina. GitHub had tussen de eerste en de tweede training geen enkele run van om de twee uur uitgevoerd, en een run met de hand liep na acht minuten circuitcijfers de tweede training in, waarin OpenF1 een gratis account niets geeft. Nu in het weekend elk uur, en de racedata vóór de circuitcijfers | **gemerged** (9 oktober, PR #206) |
| erbij | Uit het feedbackrapport (10 oktober): de seizoensgrafiek met de hele poule (iedereen een grijze lijn, jij in kleur) en seizoensrecords (vaakst P1 goed, meeste exacte plekken, beste weekend; bij gelijke stand alle houders) | **gemerged** (10 oktober, PR #207) |
| erbij | Uit het feedbackrapport (10 oktober): de tekst van Deel de uitslag met medailles voor het podium en de grootste stijger in de stand (van welke naar welke plek); een poule met alleen jou krijgt boven de weekendkaart de code en een knop om hem in je groepsapp te delen; de 5, 3 en 1 in de puntenuitleg in de kleuren van het racescherm | **gemerged** (10 oktober, PR #208) |
| erbij | Danny: "de weekend winnaar ... vind ik nog wat laag in zichtbaarheid. Als ik op een weekend druk die helemaal klaar is zie ik weinig bragging rights." Een afgelopen weekend krijgt bovenaan, boven de tabbladen, een podium: de winnaar groot (of "Jij wint dit weekend"), de eerste drie als treden in de volgorde twee, een, drie, jouw plek als je er niet op staat, en de grootste stijger. Onderaan staat de winnaar dan niet nog een keer | **gemerged** (12 oktober, PR #209) |
| erbij | Danny: in het AI-antwoord van Google op "race predicting game" staan F1 Predict, P1Predict en de Red Bull-predictor, wij niet. De vergelijkingspagina heet nu "Best F1 prediction games 2026" (NL "Beste F1-poule-apps van 2026"), en "race prediction game" staat op de Engelse voorpagina en in de vergelijking. De rest moet van buiten komen: genoemd worden in lijstjes, op Reddit en forums, AlternativeTo, Product Hunt, Bing Webmaster Tools (zie OVERDRACHT) | **gemerged** (12 oktober, PR #210) |
| erbij | Danny: "Maak een pull to refresh. Ik moet nu steeds de app opnieuw afsluiten en openen voor een refresh." In de app op het beginscherm bovenaan naar beneden trekken haalt de poule opnieuw op, op het scherm waar je was; met een nieuwe versie online herlaadt de pagina. Terug in de app na meer dan een minuut gebeurt het vanzelf. Niet op het invulscherm en niet met een venster open | **gemerged** (12 oktober, PR #211) |
| erbij | De app in zeven talen (Danny, 10 oktober: "niet per se op Nederland focussen maar wereldwijd"): Duits, Frans, Spaans, Italiaans en Portugees, elk in een eigen bestand in `app/talen/` dat de app pas ophaalt als iemand die taal kiest. Een taalmenu op het beginscherm, zeven knoppen onder Profiel, datums en plekken per taal, de herinneringen ook vertaald. De site zegt nu overal dat de app er in zeven talen is | **gemerged** (12 oktober, PR #212) |
| erbij | De schermafdrukken van de app op de voorpagina in elke taal: de Duitse voorpagina toont de app in het Duits, enzovoort (eerst stond daar de Engelse app). `scripts/maak-beelden.mjs` maakt ze voor alle zeven, elk met een poulenaam in die taal, en de uitslag begint bij de score, want bovenaan een afgelopen race staat nu het podium. De JSON-LD van de app noemt ook de zeven talen in plaats van alleen NL en EN | **gemerged** (13 oktober, PR #213) |

## Uit het feedbackrapport van 10 oktober

Danny kreeg een rapport over de app. Het meeste stond er al in (geen dubbele
coureur, deadlines uit de database, een statusregel tot de uitslag binnen is,
de stand als lijst, de stand als tekst, plaatje en story, automatisch invullen
bij vergeten). Gebouwd: de grafiek met de hele poule en de seizoensrecords.

| wat | stand |
|---|---|
| het groepsapp-bericht na een weekend: het podium en de grootste stijger | **gemerged** (10 oktober, PR #208) |
| een lege poule (alleen jij): een duidelijke knop om de code te delen | **gemerged** (10 oktober, PR #208) |
| de korte puntenuitleg op het beginscherm in de kleuren van de app (paars, groen, geel) | **gemerged** (10 oktober, PR #208), ook op de stand en de poulepagina |

## Wereldwijd (Danny, 10 oktober)

"Let op dat ik niet per se op Nederland focus maar wereldwijd. De betaling moet
wereldwijd gedaan kunnen worden. Net als de vindbaarheid." Dat geldt voor alles
hieronder en voor wat er verder bijkomt.

| wat | stand |
|---|---|
| nieuwe content eerst in het Engels, Nederlands ernaast | afspraak |
| de app zelf in meer talen dan NL en EN (de vertaaltabel `T()` is er al op ingericht; de voorpagina heeft er al zeven) | **gebouwd** (12 oktober): Duits, Frans, Spaans, Italiaans en Portugees, elk in `app/talen/`; ook de herinneringen |
| de plaatjes van de app op de voorpagina in DE, FR, ES, IT en PT | **gemerged** (13 oktober, PR #213): elke voorpagina toont de app in zijn eigen taal |
| de mails van Supabase per taal (nu één Engels sjabloon voor iedereen) | **klaar** (20 oktober): de app zet de taal in het account (`user_metadata.taal`), de drie sjablonen in `docs/mail/` staan in zeven talen en kiezen op `{{ .Data.taal }}`, Engels als er geen taal is. Danny plakt ze opnieuw in Supabase (BEDIENING §5b) |
| de racepagina's ook in DE, FR, ES, IT en PT | **gemerged** (13 oktober, PR #214): alle zeven racepagina's en het overzicht in alle zeven talen, met de tijden ook in de tijd van dat land (Duitsland, Frankrijk, Spanje, Italië, Brazilië) |
| de gidsen organiseren en puntentelling ook in DE, FR, ES, IT en PT | **gemerged** (13 oktober, PR #215): elke voorpagina heeft nu het menu met de gidsen en de races |
| de gids excel ook in DE, FR, ES, IT en PT | **gemerged** (13 oktober, PR #218): de formule per taal met de functienamen van Excel in die taal (WENN, SI, SE; in het Italiaans ASS voor ABS, in het Portugees MÁXIMO voor MAX) en puntkomma's |

## De app in de stores (24 oktober)

Danny: "Op dit moment heb ik nog geen IOS of Android app. Ik denk namelijk dat
mensen daar wel echt naar zoeken en misschien skippen als ze zien dat er geen
app is."

- **Stap 1, gebouwd** (24 oktober): de vraag "Is er een app voor iPhone en
  Android?" als tweede in de FAQ (zeven talen), het blok "De app" op de
  voorpagina (stappen per toestel, een knop Installeer waar de browser dat
  aanbiedt, een QR-code op de computer), de vergelijkingspagina en llms.txt
  zeggen het niet meer als een gemis, en het beheer telt bezoeken vanaf het
  beginscherm apart. BEDIENING §18, "De app op je telefoon".
- **Stap 2, gebouwd** (24 oktober): dezelfde app voor de Google Play Store,
  als Trusted Web Activity (de webapp in een Android-schil, zonder tweede
  codebasis). Het project in `android/`, de workflow "Android-app" maakt een
  ondertekende `.aab` en de winkelteksten en -plaatjes in zeven talen,
  `.well-known/assetlinks.json` staat op het domein. Open bij Danny: het
  ontwikkelaarsaccount, 12 testers voor 14 dagen, uploaden en invullen
  (BEDIENING §21). De eerste ondertekende `.aab` staat klaar (run 4 op
  main, 24 oktober) en de vingerafdruk van de uploadsleutel staat in
  `site/android.mjs`. Daarna bij mij: de vingerafdruk van Google erbij, en de
  link naar de winkel op de site.
- **De App Store**: niet als schil om de website. Apple wijst apps af die
  vooral een website in een venster zijn; dat vraagt een echte iPhone-app. Op
  een iPhone blijft het beginscherm de weg.

## Een extra moment per weekend (1 november)

Danny: "Spelers komen nu alleen naar de app om in te vullen en de uitslag te
zien. Geef ze een extra moment per weekend, en stuur de momenten die er al
zijn via de site." In de bezoeken van de laatste dertig dagen is vrijdag de
stilste dag: 25 van de 476 app-bezoeken, tegen 116 op zaterdag en 102 op
zondag. Twee PR's.

| Stap | Wat | Stand |
|---|---|---|
| PR 1, snelle winst | een link naar de racepagina in de deelteksten (`?ref=groepsapp`), in kalender.ics (`?ref=kalender`) en een knop op het uitslagscherm (`?ref=app`); de top 10 van de vrije trainingen op het invulscherm, met jouw plek ernaast; een melding op vrijdagavond na VT2 (sprint: VT1), ook voor wie al invulde; de meldingen per soort aan of uit onder Profiel; de pagina's van de site tellen zonder cookie, per pagina en per ref in het beheer | **gemerged** (1 november, PR #267), BEDIENING §2, §11, §11b, §11c en §16 |
| PR 2, hoe deed jij het tegen iedereen | anonieme cijfers over alle poules na elke sessie (de verdeling van de scores op de top 10, wie de winnaar en de pole goed had, de best en slechtst voorspelde coureur, de grootste verrassing), alleen na de deadline en vanaf 50 spelers uit 5 poules; "Beter dan p% van alle spelers" in de app en de uitslagmelding; een blok op de racepagina, in de JSON-LD en in llms.txt; een pagina met de voorspelde wereldkampioen van december tot de eerste race | **gemerged** (2 november, PR #268), BEDIENING §11f. In productie haalt nog geen sessie de drempel (hoogstens 9 lijsten uit 8 poules): het verschijnt vanzelf zodra een sessie 50 spelers uit 5 poules heeft |

Meten: in het beheer staat per pagina van de site hoeveel bezoeken er via de
groepsapp, de agenda of de app binnenkwamen. Over een paar weekenden is te
zien of vrijdag drukker wordt (de grafiek bezoeken per dag) en of de links
iets doen (de kaart Bezoeken op de site).

## Vaker de app openen (3 november)

Danny: "Ik wil dat ze vaker de app openen." Na de twee PR's hierboven de
cijfers uit productie, over de laatste vijf weken: 16 spelers in 9 poules,
waarvan 6 poules met maar één speler; per dag openen gemiddeld 2 à 3 mensen de
app (zondag 3,2, vrijdag 1,6); maar 2 van de 16 spelers hebben meldingen aan,
en 9 van de 15 accounts hebben een mailadres. De momenten die er zijn bereiken
dus bijna niemand: wie alleen speelt heeft niemand om te verslaan, en wie geen
meldingen aan heeft hoort niets. Twee PR's die dat bereik vergroten.

| Stap | Wat | Stand |
|---|---|---|
| PR 3, solospelers naar de open poule | in het blok "nog alleen jij" naast "Deel de code in je groepsapp" ook "Doe mee in de open poule"; je eigen poule blijft staan. Niet in de open poule zelf en niet als je er op dit toestel al in zit | **gemerged** (3 november, PR #270), BEDIENING (De open poule) |
| PR 4, mail als tweede kanaal | wie het aanzet onder Profiel krijgt op vrijdagavond de vrije trainingen (en of hij al invulde) en na de race zijn punten en zijn plek, met een afmeldlink in elke mail. Via Resend, met de sleutel als geheim in Supabase | **gemerged** (3 november, PR #271), BEDIENING §11g. `RESEND_API_KEY` staat sinds 3 november bij de functies in Supabase |

Meten: in het beheer de spelers per dag (de grafiek bezoeken per dag) en het
aantal poules met één speler.

## Spelers niet kwijtraken (3 november)

Uit een supportmail van David G., poulebaas van een Duitse poule: "Die App
sagt ich bin nicht derjenige und auch kein admin." Wie anoniem speelt, heeft
één sleutel tot zijn speler: de sessie op dat ene toestel. Twee gaten waardoor
die sleutel weg kon (OVERDRACHT, 3 november):

| Stap | Wat | Stand |
|---|---|---|
| Een sessie die hapert | staat de sessie op het toestel maar lukt het verversen niet, dan zegt de app "even geen bereik, je speler staat veilig", maakt niets aan, logt niet in, en gaat vanzelf door zodra de sessie terug is | **gebouwd** (3 november), BEDIENING §7 (Als een speler aan het verkeerde account hangt) |
| Inloggen neemt je spelers mee | wie anoniem speelt en inlogt met een mailadres, de code uit de mail of Google, neemt zijn spelers mee naar dat account (een eenmalig kaartje, een kwartier geldig) | **gebouwd** (3 november); de database staat al in productie |

Nog een idee, niet gebouwd: de mail onder "Er klopt iets niet" kan de poulecode
en een kort stukje van het account meesturen. Dan vind je zo'n geval met één
query, in plaats van het te reconstrueren uit tijdstippen.

## Voor het seizoen van 2027 (15 november)

- **De herinneringsmail versturen.** Op de voorpagina laten bezoekers hun
  mailadres achter voor één mail als 2027 opengaat (BEDIENING §16). Het
  versturen is niet gebouwd. Uiterlijk half februari 2027: een stap in de sync
  die één mail per adres stuurt, met de afmeldlink, en het adres daarna
  weggooit. Zonder dat is de belofte op de voorpagina niet waargemaakt.
- **Het blok weghalen.** Gaat vanzelf op 1 maart 2027 (`HERINNER` in
  `site/teksten.mjs`); verzet die datum als de eerste race anders valt.

## Premium, later

Eerst de gratis app goed; daarna premium in twee stappen.

1. **Een eigen profiel voor de poule** (bedrijven of grote groepen): eigen logo,
   eigen kleur, een sponsorregel met link, in de kop, op het deelplaatje en in
   de uitnodiging. Eerst door Danny met de hand aan te zetten in het beheer,
   zonder betaling. Afdwingen in de database (regels in `schema.sql`), niet
   alleen in de app: de code is openbaar. Logo's in Supabase Storage, met een
   maximale grootte. **Gemerged** (13 oktober, PR #216): zie BEDIENING §19.
   Daarna (13 oktober, PR erna) ook op een telefoon zichtbaar (logo in de
   bovenbalk, sponsor eronder), in de story, in de uitnodigingstekst, en
   een groot logo maakt de app zelf kleiner (PR #219).
   `schema.sql` moet één keer opnieuw in Supabase; zolang dat niet is gebeurd
   zegt het beheer dat bij Opslaan (PR #217, gemerged).
2. **Betalen, wereldwijd**: via een Merchant of Record, die de btw, sales tax
   en GST per land en de facturen regelt. Na betaling zet een webhook
   (Supabase Edge Function) `premium tot <datum>` op de poule. Wat Danny eerst
   regelt: een KvK-inschrijving (eenmalig 85,15 euro in 2026), voorwaarden en
   een aanvulling op de privacyverklaring. Prijsidee: € 2,99 per poule per
   seizoen.
   **Welke** (nagekeken op 23 december, via een zoekmachine): Lemon Squeezy
   valt af. Het neemt sinds 16 november 2026 geen nieuwe verkopers meer aan en
   stopt op 31 maart 2027. De opvolger is **Stripe Managed Payments** (Stripe
   is de eigenaar): de kosten van Stripe plus 3,5 procent, en Stripe doet de
   btw in ruim tachtig landen; verkopers uit Nederland kunnen erbij. **Paddle**
   blijft de tweede keus: 5 procent plus 50 dollarcent per verkoop. Het vaste
   bedrag weegt bij een kleine prijs zwaar: op € 2,99 gaat grofweg 13 tot 20
   procent naar de betaaldienst, op € 9,95 nog 7 tot 10 procent. Vlak voor het
   bouwen de tarieven op hun eigen site nakijken.
   **En vóór er betaald kan worden: OpenF1.** De data van OpenF1 valt onder
   CC BY-NC-SA 4.0: gratis, maar alleen voor niet-commercieel gebruik (de
   LICENSE in github.com/br-g/openf1; een commerciële licentie staat nergens
   te koop). Met betaalde extra's is Predict the Race commercieel.
   **Besluit** (1 november; Danny: "bepaal maar"): betalen gaat pas aan met
   schriftelijke toestemming van OpenF1. De aanvraag gaat via het formulier
   op openf1.org/contact zodra deze stap echt begint; de tekst staat klaar in
   BEDIENING §10. Overstappen helpt niet: Jolpica, de opvolger van Ergast,
   heeft dezelfde licentie, en de officiële F1-data is alleen met een dure
   licentie te krijgen. Zegt OpenF1 nee, of vraagt het een bedrag dat niet
   past, dan blijft premium gratis en met de hand aangezet, en gaat de regel
   over extra's tegen betaling van de site en uit de app
   (`test/gratis-belofte.test.mjs` gaat dan mee). Het betaalde account van
   OpenF1 (realtime data) is niet nodig: de sync wacht tot na een sessie
   (BEDIENING §11).
   Tot betalen live staat noemen de site en de app geen prijs: meespelen is
   en blijft gratis, zonder advertenties, en voor grote poules en bedrijven
   komen er later extra's tegen betaling (Danny, 1 november;
   `test/gratis-belofte.test.mjs`).

**Premium uitbreiden** (Danny, 13 oktober: "Ja ik wil alles"). Logo, kleur en
sponsor alleen is voor een vriendengroep niet genoeg; premium moet het spel
zelf leuker maken. Elk in een eigen PR, alles afgedwongen in schema.sql:

| wat | stand |
|---|---|
| teams binnen een poule: de poulebaas maakt teams, iedereen kiest zijn team, een teamstand op gemiddelde per speler | **gemerged** (13 oktober, PR #221), BEDIENING §19 |
| eigen vragen van de poulebaas: per weekend een eigen bonusvraag met vaste punten; de poulebaas vult de uitkomst in | **gemerged** (13 oktober, PR #222): hoogstens 3 per weekend, 2 tot 6 antwoorden om uit te kiezen, 10 punten, telt mee in het weekend (ook onder een joker), geheim tot de start; BEDIENING §19 |
| tussenklassementen en prijzen: een winnaar per periode naast de seizoenswinnaar, prijzen als tekst (geen geld) | **gemerged** (13 oktober, PR #223): periodes op rondes, hoogstens 10 per seizoen, de stand per periode onder de stand (bezig, of de winnaar met de prijs); BEDIENING §19 |
| seizoensoverzicht à la Wrapped: deelbare plaatjes aan het eind van het seizoen, gratis voor iedereen (het is reclame) | **gemerged** (13 oktober, PR #224): het seizoen als verhaal (je punten, de eindstand, je beste weekend, je coureur, de cijfers) en een staand deelplaatje "jouw seizoen"; speelt één keer vanzelf af als het seizoen erop zit, daarna via een knop onder de stand; BEDIENING "Het seizoen als verhaal" |
| klein: de stand als PDF/CSV, een kant-en-klare samenvatting per race, een herinnerknop voor wie nog niet invulde | **gemerged** (13 oktober, PR #225): onder Poule "voor de groepsapp" (herinneren, samenvatting, CSV, afdrukken of PDF; sinds 29 oktober maakt de app zelf de PDF, omdat het afdrukvenster in de app op het beginscherm van een iPhone niet opent, en in de stijl van het deelplaatje met de letters van de site en het logo) en "Herinner ze" in de kaart bovenaan; alleen de poulebaas met premium; geen database (het is opmaak van wat spelers al zien); BEDIENING §19 |

**Idee van een speler** (Anthony, 8 november): een eigen puntentelling per
poule (de poulebaas kiest zelf hoeveel punten een goede voorspelling oplevert).
Niet nu: de punten zitten in de app, de database, de stand van alle poules, de
deelplaatjes, de mails en de site (de gids over de puntentelling), en een
poule met eigen punten is niet meer te vergelijken met "hoe deed jij het tegen
iedereen". Kan later als premium, afgedwongen in `schema.sql`, met een paar
vaste varianten in plaats van vrije getallen.

Laat liggen: white-label op eigen domein, een survival-modus en een
knock-outtoernooi (veel werk voor weinig spelers). Een vrijwillige "Buy me a
coffee"-link kan altijd; dat is aan Danny.

**Reservekopie** (Danny, 17 oktober: "voor als er ook maar iets fout gaat").
Gebouwd: elke nacht een versleutelde kopie van alle tabellen, 90 dagen bewaard
als bijlage bij de run, met een script om terug te zetten; BEDIENING §13a.
Open bij Danny: het secret `RESERVEKOPIE_WACHTWOORD` en een ruleset op main.
Later te overwegen: Supabase Pro (dagelijkse kopie van de hele database, ook
de accounts, en terugzetten met één knop) zodra er betalende poules zijn.

**Misbruik tegengaan** (17 oktober, voor de publieke lancering in 2027).
Gebouwd: meedoen en aanmaken alleen met een sessie, 10 spelers per account per
poule, 5 poules per account per dag, een maximum per poule (500, de open poule
200, in het beheer), een woordfilter in openbare poules, de bezoekteller alleen
voor de echte schermen, en Turnstile bij elke inlogaanroep; BEDIENING §7b.
Open bij Danny: de Turnstile-widget, de site key en captcha aan in Supabase.


**De overgang naar 2027** (19 oktober). Gebouwd: een geleende coureurlijst
gaat niet meer zomaar overboord. Komt de echte lijst (van OpenF1, of eerder uit
het beheer), dan zet de database de open antwoorden om naar de nieuwe nummers
en teamnamen; wat niet eenduidig is wordt gemeld in het logboek en in de app
staat "kies opnieuw" en "actie nodig". In het beheer kan de grid van 2027
gezet worden zodra hij officieel is. De voorlopige tijden van OpenF1 (de
kwalificatie precies 24 uur voor de race) heten in de app "tijd voorlopig" en
worden vanzelf vervangen; BEDIENING §6c.
Open bij Danny: de grid van 2027 in het beheer zetten zodra hij bekend is
(voor de eerste deadline op 13 maart).

**Het seizoenseinde** (21 oktober, vóór 5 december: de kwalificatie in Abu
Dhabi). Gebouwd: een seizoen is pas klaar als elke race een race-uitslag heeft
of afgelast is (eerst telde één sessie al, en was 2026 na de kwalificatie van
de finale "klaar"). Een poule schuift vanzelf door naar het volgende seizoen:
een openbare poule meteen, de rest 7 dagen na de finale, zodra de kalender van
volgend jaar er is. Een trigger laat een poule alleen één seizoen vooruit gaan
en alleen als het klaar is. Na het doorschuiven staat de winnaar van vorig
seizoen bovenaan tot de eerste race, en de herinnering bij het eerste weekend
noemt de seizoensvragen; BEDIENING §6c.
Open bij Danny: `schema.sql` draaien.

**Bewaking** (21 oktober). Gebouwd: healthchecks.io meldt het als de sync, de
uitslagen of de reservekopie stilvallen (drie checks, één secret
`HC_PING_KEY`), en de sync zet een wekker om een uitslag 35 minuten na het
einde van een sessie op te halen, daarna elke 30 minuten tot hij er is;
BEDIENING §20.
Open bij Danny: account, ping key, secret, de workflows één keer draaien,
periode en grace per check.

**De app op je telefoon** (24 oktober). Gebouwd: in de FAQ als tweede vraag
"Is er een app voor iPhone en Android?", op de voorpagina het blok "De app" met
de stappen per toestel, een knop Installeer en een QR-code, en in het beheer een
telling van bezoeken vanaf het beginscherm; BEDIENING §18. De database is al
bijgewerkt via de Supabase-koppeling.
Open bij Danny: niets. De Play Store (stap 2) pas als hij dat wil; zie "De app
in de stores" hierboven.

**De Android-app** (24 oktober). Gebouwd: het project voor de Play Store
(`android/`), de workflow "Android-app" met een ondertekende `.aab` en de
winkelbijlage in zeven talen, de uploadsleutel in een privé-map in Supabase en
`.well-known/assetlinks.json` op het domein; BEDIENING §21.
Open bij Danny: ontwikkelaarsaccount, gesloten test met 12 testers (14 dagen),
uploaden, winkelpagina en App-content, productietoegang.

**De iPhone-beginschermapp** (24 oktober). Gebouwd: de app loopt door tot de
bovenrand (eerst met een doorzichtige statusbalk; sinds iOS 26 geeft dat een
waas, dus nu de gewone in de kleur van de kop), niets meer onder
het streepje onderin of de inkeping, en een donker opstartscherm per
iPhone-maat, ook voor de opvouwbare iPhone Duo (dicht, open en open dwars;
de maten zijn afgeleid uit Apples schermpixels); BEDIENING §18, "De app op je telefoon".
Open bij Danny: niets.

## Een fooienpot, later (17 november)

Danny zag in de App Store dat PayPal fooien mogelijk maakt en vroeg of dat
makkelijk in te bouwen is. **On hold** (Danny: "zet on hold voor nu maar denk
wel voor de toekomst").

- **Wat het zou zijn.** Een link "Steun Predict the Race" naar een
  PayPal.Me- of Ko-fi-pagina van Danny. De app verwerkt geen betaling en
  slaat niets op. Bouwen kost een uur.
- **Waar.** Op de site (onderaan de voorpagina en de premiumpagina), niet in
  de app: de Android-app staat in de Play Store, en Google heeft regels over
  betalen buiten Google om. Eerst nakijken of een fooienlink daar mag,
  voordat hij ooit in de app komt.
- **Wat eerst moet.** Toestemming van OpenF1: ook vrijwillig geld kan onder
  "commercieel" vallen, en hun data is alleen gratis voor niet-commercieel
  gebruik. De aanvraag in BEDIENING §10 vraagt er sinds 17 november naar,
  samen met premium; één mail voor allebei.
- **Wat het niet is.** Geen inleg of pot: een fooi aan de maker is geen inzet
  op een uitslag, dus de Wet op de kansspelen (BEDIENING §10) speelt hier
  niet. Wel zijn fooien inkomsten (belasting, KvK), net als premium.
- **Wanneer.** Als OpenF1 ja zegt, tegelijk met betalen voor premium.

## Bewust niet (15 november)

- **Een poule-optie "alleen top 3".** Danny: niet bouwen. Nieuwe poules haken
  af bij het uitnodigen, niet bij het invullen, en het zou de puntentelling
  en bijna elk scherm raken.
- **De vraag van de week.** Gebouwd en dezelfde dag uitgezet; zie BEDIENING
  §11j. Terugzetten is twee regels.
