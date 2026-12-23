# Predict the Race: bediening en schermindeling

Ontwerp voor de navigatie en het aanmaakproces. Hoort bij `ROUTEKAART.md`.

> **Sinds 24 september 2026 staat de app in `app/index.html`.** In de hoofdmap
> staat nu de landingspagina (zie `OVERDRACHT.md`, "Een landingspagina in zeven
> talen"). Waar hieronder `index.html` staat, is de app bedoeld.

---

## 1. Wat er eerst moet gebeuren

Vinkjes bij het aanmaken vragen om een `questions`-tabel met een rij per
vraag, in plaats van vaste kolommen `quali_top10` en `race_top10`.

**Doe die migratie nu.** Er is nog geen seizoen aan echte voorspellingen om
over te zetten. Over tien races is dezelfde wijziging een stuk vervelender.

Bundel het met minstens vier extra vragen, anders toont het keuzescherm twee
vinkjes en heeft het geen zin:

- Winnaar (25 punten)
- Pole (10 punten)
- Aantal safety cars (12 punten, tolerantie)
- Rode vlag ja/nee (20 als het gebeurt, 3 als het niet gebeurt)

---

## 2. Navigatie: vaste balk onderin

De huidige opzet stapelt schermen met een Terug-knop. Dat houdt op zodra
weekendwinnaars, duels en handmatige invoer erbij komen.

Vier tabs, vast onderin beeld:

```
┌─────────────────────────────────────┐
│                                     │
│           schermruimte              │
│                                     │
├─────────────────────────────────────┤
│ Races    Stand    Poule   Profiel   │
└─────────────────────────────────────┘
```

Sinds 14 november staat op een telefoon bij elk woord een pictogram (op een
breed scherm stond het er al).

**Licht of donker.** De app volgt het toestel. Bovenin, naast **Wissel**, staat
een klein zonnetje (in het donker) of maantje (in het licht): daarmee kies je
zelf. De app onthoudt dat op dat toestel (`poule:thema` in localStorage) en
zet het bij de volgende keer al vóór de eerste verf. Kies je wat het toestel
toch al doet, dan vergeet hij de keuze en volgt hij het toestel weer. Op een
breed scherm staat het knopje op de tweede regel, naast "voor jou en je
vrienden". De vraag over Google Analytics kleurt mee; het deelplaatje blijft
altijd donker.

### Races

**Bovenaan: de weekendkaart.** Die beantwoordt in deze volgorde de drie vragen
waarmee iemand de app opent:

1. **welke race komt eraan** — het rondenummer klein, het circuit groot, met de
   afteller tot de eerstvolgende deadline en de vijf startlampjes;
2. **moet ik nog iets doen** — per sessie van dít weekend een vinkje:
   `✓ klaar`, `· deels`, `! open`, of `~ automatisch` voor een lijst die de app
   zelf invulde. Op een sprintweekend staan er drie in plaats van twee. Daarna
   één knop, en die wijst naar de sessie die nog ópen is en nog niet af — niet
   naar de eerstvolgende deadline. Wie de kwalificatie al deed terwijl de race
   nog open staat kreeg anders "bekijken" te lezen terwijl er juist werk lag;
3. **hoe sta ik ervoor** — je plek, je punten en wat het vorige weekend
   opleverde, als drie grote getallen onder een streep. Speel je in je eentje,
   dan valt die regel weg: "1e van 1" is geen informatie.

Daaronder de kalender, in twee lijsten: eerst wat er nog komt, daarna wat er
gereden is (nieuwste eerst), met per gereden race je punten en wie dat weekend
won.

**Je uitslag op het racescherm.** Bovenaan groot wat de sessie van dat tabblad
je opleverde, met eronder wat het hele weekend oplevert ("146 punten dit
weekend"): dat is wat in de stand komt. Sinds 1 november staat daar ook hoe
je top 10 het deed tegen alle spelers samen: "Je top 10: beter dan 73% van
alle spelers" (§11f). Daaronder **Punten per onderdeel**:
per onderdeel een balkje en wat je behaalde van wat erin zat, met erboven het
totaal (alleen onderdelen waarvan de uitslag er is, en pas vanaf twee
onderdelen). Daaronder je voorspelling. Boven de
top 10 en de duels, waar regels opgeteld worden, links de naam en rechts groot
wat je ervan behaalde, van wat erin zat: paars als je alles had, groen bij een
deel, grijs bij nul. Een vraag met één antwoord (pole, winnaar, snelste ronde
en pitstop, safety cars, rode vlag) heeft alleen zijn naam als kop; de punten
staan in de regel eronder, want een totaal zou daar hetzelfde getal zijn.
Sinds 4 oktober; daarvoor stond boven elk onderdeel een klein grijs kopje met
het totaal.

Een weekend is pas gereden als de race er is geweest (of als het weekend na
de kwalificatie is afgelast). Is alleen de kwalificatie (of de sprint) al
geweest, dan blijft de race bij wat er nog komt, want die kun je dan meestal
nog invullen. Onder die rij staat dan wat je al pakte, bijvoorbeeld
"Kwalificatie: 22 ptn", met de joker erbij, en **bekijken →** opent meteen die
uitslag. In de weekendkaart heet dat getal dan "dit weekend" in plaats van
"vorig weekend".

Een race opent over het hele scherm, ook op een computer: de lijst gaat
opzij, de race staat in het midden (hooguit 880 pixels breed) en linksboven
staat de pijl terug. Escape doet hetzelfde. In de kop de vlag van het land
en wat je er ziet (jouw uitslag, voorspellen, gesloten).

Een race bestaat uit tegels. Bij een uitslag: je punten groot bovenaan (met
hoeveel je er exact had), je voorspelling als tabel met achternamen, waar
iedereen werd en wat het opleverde (exact goed met een pilletje), en de losse
vragen onderin die kaart. Daarnaast de poule op punten, met jou gemarkeerd;
tik op een ander om zijn inzending te zien, of op **Bekijk poulestand**.
Daaronder "zo dichtbij" in één zin en de weekendwinnaar. Bij het invullen:
je top 10 met een teller en een balkje dat volloopt, de losse vragen met
hoeveel je er al hebt, en wie van de poule al iets heeft ingeleverd voor dat
tabblad (niet wát: dat blijft geheim tot de deadline).

**De vrije trainingen** (sinds 1 november). Is er dit weekend een vrije
training gereden, dan staat bij het invullen van een top 10 de tegel **Vrije
trainingen**: per training de top 10, en rechts bij elke coureur waar jij hem
nu hebt staan (P3), of een streepje als hij niet in jouw top 10 staat. De
laatste training staat open, de eerdere klap je open. Schuif je een coureur,
dan schuift het getal mee. Wie al ingevuld heeft, ziet zo of hij nog wil
schuiven. Op een sprintweekend is er alleen VT1. De top 10 komt van OpenF1,
via de sync (§11, "De vrije trainingen").

Vanaf 1280 pixels breed staan de tegels in twee kolommen, tot 1240 pixels:
bij een uitslag je voorspelling links en de poule rechts; bij het invullen de
top 10 links en de vragen, de poule en Opslaan rechts.

In de zijbalk (vanaf 960 pixels) staat naast de poulecode een knop om hem te
kopiëren, en je eigen naam onderin brengt je naar Profiel.

Onder een uitslag staat **Deel de uitslag**. Dat maakt een plaatje van 1080
bij 1350 met de weekenduitslag van de hele poule, de weekendwinnaar en de top
3 van het seizoen, in de letters en kleuren van de app en altijd donker. Je
ziet het eerst in een venster, met daaronder:

- **Delen** op een telefoon: het deelmenu van het toestel, dus rechtstreeks
  naar WhatsApp, Instagram of Berichten. Op een computer die geen bestanden
  kan delen heet die knop **Opslaan** en wordt het een download.
- **Kopieer plaatje**, om het in WhatsApp Web te plakken.
- **Kopieer als tekst**: de oude tekstversie, voor wie die liever heeft.

Past niet iedereen op het plaatje, dan staat er "en nog 4", en sta jij er
toch op, onderaan. Het adres onderaan komt uit de adresbalk, niet uit de code.

**Een link in alles wat naar buiten gaat** (sinds 1 november). De tekst van
Kopieer als tekst, en die van de stand (onder Stand), eindigt met een korte
link naar de racepagina van die GP op de site, in de taal van de speler, met
`?ref=groepsapp` erachter. Heeft die GP (nog) geen racepagina, dan de
voorpagina in die taal. Naast Deel de uitslag staat de knop **Tijden en
cijfers van deze GP** naar dezelfde pagina (met `?ref=app`), alleen als de
pagina er is. Daar staan de sessietijden, de top 10 van de vrije trainingen
en de cijfers van het circuit. Welke race een pagina heeft, zet de sync in
`races.pagina` (§11). Wat die links opleveren zie je in het beheer (§16, "De
eigen bezoekersteller").

Bovenin dat venster kies je **Bericht** (het plaatje hierboven, voor de
groepsapp) of **Story**: een staand plaatje van 1080 bij 1920 voor je
WhatsApp-status of Instagram-story. Dat gaat over jou: je punten van het
weekend heel groot (met de joker erbij), "jij wint het weekend" als dat zo is,
je plek in de poule, hoeveel je precies goed had, je plek in het seizoen, en
een podium met de eerste drie. Speel je alleen, dan staan er in plaats van het
podium de coureurs die je precies goed had. Alle tekst blijft uit de randen
waar WhatsApp je naam en het antwoordveld overheen legt. De app onthoudt wat
je de vorige keer koos; de story heet `…-story.png`.

**Het weekend als verhaal.** Is de uitslag van de race binnen, dan speelt de
app het weekend één keer af, zoals een story op Instagram: de startlichten en
de race, je punten per sessie (je top 10 als tijdenbord: paars exact, groen
één ernaast, amber twee), je weekend bij elkaar, wie er won, en wat het met
de stand deed. Rechts tikken is verder, links terug, vasthouden pauzeert, en na
een paar seconden gaat hij vanzelf door. **Overslaan** (of Escape) gaat meteen
naar de uitslag; aan het eind staan **Bekijk de uitslag** en **Deel de
uitslag**.

Wanneer hij vanzelf komt:

- alleen voor de laatste race met een uitslag, tot tien dagen na de start;
- alleen als je dat weekend zelf iets had ingeleverd;
- één keer per toestel;
- alleen op het overzicht. Wie een race aan het invullen is of in de stand
  zit, krijgt hem pas als hij terug is op het overzicht.

Onder elke uitslag staat **Speel het weekend af** om hem opnieuw te zien. In
Profiel zet je het vanzelf afspelen uit.

**Het seizoen als verhaal.** Gratis, voor iedereen die meespeelde. Zit het
seizoen erop (elke race een uitslag of afgelast), dan speelt de app het
seizoen één keer af, zoals Spotify Wrapped: het jaar, je punten (met het
gemiddelde per weekend), de eindstand, je beste weekend, je coureur (die je
het vaakst precies op de goede plek zette), en de cijfers: weekendzeges,
precies goed, P1 goed en hoeveel weekenden je inleverde. Wie alleen speelt
krijgt geen eindstand en geen weekendzeges. Aan het eind staat **Deel je
seizoen**: het deelvenster opent op de story (staand, over jou: je punten, je
plek, je beste weekend en je coureur); onder Bericht staat de eindstand van de
poule voor de groepsapp.

Wanneer hij vanzelf komt: alleen bij het seizoen dat de poule speelt, tot 60
dagen na de laatste race, één keer per toestel, alleen op het overzicht, en
niet als je in Profiel het vanzelf afspelen uitzette (dezelfde instelling als
het weekend). Daarna staat **Bekijk je seizoen** onder de stand en onder
"seizoen rond" op het overzicht, ook voor een afgelopen jaar dat je via de
keuzelijst bekijkt.

### Stand
Op één scherm, gescheiden door koppen:
- **Seizoensstand.** Per speler de plek, de punten, en het verschil met de
  volgende. Bij gelijke punten gelijke plek (1, 1, 3): wie op alfabet boven
  de ander staat, staat daarmee niet hoger. Daarbij `↑1` / `↓2` sinds de
  vorige race, ook in gedeelde plekken — geen pijltje als er niets
  veranderde, en geen pijltjes na één race, want dan is iedereen nieuw.
  En een reeks (`5×`) vanaf drie weekenden op rij ingeleverd; automatisch
  aangevulde weekenden tellen daar niet voor mee.
- **Jouw seizoen.** Je positie per race als lijn, met eronder waar je begon,
  je beste en slechtste plek, en waar je nu staat. Vanaf drie gereden races en
  alleen in een poule van twee of meer. Met de hand getekende SVG, geen
  bibliotheek.
- **Weekendoverwinningen** (wie won de meeste losse weekenden)
- **Onderlinge duels** (jij tegen elke andere speler)

Onder de stand staat **Deel de stand**: hetzelfde venster als bij een
uitslag, met een plaatje van de hele seizoensstand. Daarop staan de naam van
de poule, na hoeveel races, de koploper, en iedereen met zijn punten en wie er
sinds de vorige race geklommen of gezakt is. Ook hier kan de stand als tekst,
en ook hier is er een **Story**: jouw plek groot, hoeveel plekken je steeg, je
punten, en het podium van het seizoen.

### Poule
Leden, poulecode, uitnodiglink met deelknop, en de instellingen. Voor de
poulebaas staat hier ook het beheergedeelte: welke vragen meedoen, de
omschrijving van de poule. Onderaan je andere poules om naar over te stappen.

### Profiel
Alles wat over jou gaat, niet over de poule: als wie je hier speelt, je
account koppelen aan een mailadres of Google (zie §7), je eigen link om
jezelf naar een ander toestel mee te nemen (zie §4), wat de app van je weet
en hoe je dat weghaalt (zie §12), en — alleen als er een weg terug is —
uitloggen. Ook: of de app het weekend vanzelf afspeelt als de uitslag binnen
is (zie Races).

Helemaal onderaan: **Naar de voorpagina**. Wie een poule op zijn toestel heeft,
gaat vanaf predicttherace.com meteen de app in. Deze knop is de weg terug naar
de voorpagina, in de taal van de app, en daar blijf je dan ook, ook in een app
op het beginscherm van een iPhone.

**Verversen.** In de app op het beginscherm trek je bovenaan het scherm naar
beneden ("Trek om bij te werken", dan "Laat los om bij te werken"): de poule
wordt opnieuw opgehaald en je blijft op het scherm waar je was. Staat er
intussen een nieuwe versie van de app online, dan laadt hij die meteen. Kom je
na meer dan een minuut terug in de app, dan gebeurt het vanzelf. Afsluiten en
opnieuw openen hoeft dus niet meer. Niet op het invulscherm, zolang je keuzes
nog niet opgeslagen zijn. In Safari of Chrome zelf trek je zoals altijd: dan
herlaadt de browser de pagina.

---

### De Poule-tab: de code, de spelers en de pitmuur (sinds 14 november)

Bovenaan staat de poulecode op een kaart, met het aantal spelers en één
gekleurde knop **Kopieer uitnodigingslink**. Daaronder de spelers, elk met een
rondje in een eigen kleur (een vaste keuze uit acht, op de speler zelf, dus op
elk toestel dezelfde).

Alle instellingen staan daaronder als regels: de **pitmuur**. Elke regel noemt
de instelling, hoe het nu staat ("staat uit", "5 per speler", "open met de
code") en heeft een groen lampje als het aan staat. Tik op een regel en de
uitleg en de knoppen klappen open; nog een tik en hij is weer dicht. Het
toestel onthoudt welke regels openstaan (`poule:pitmuur` in localStorage).
Iedereen ziet de regel voor de agenda; de rest ziet alleen de poulebaas. Wat
er in een regel staat is niet veranderd: het zijn de blokken die er al waren.

**Test.** `test/pitmuur.test.mjs`. De andere tests krijgen de regels open
(`pitmuur` in `startPagina`), zodat ze de knoppen kunnen bedienen.

### Profiel: de rijderskaart, je kleur en de regels (sinds 14 november)

Bovenaan Profiel staat de **rijderskaart**: je naam groot, je startnummer (de
hoeveelste je in de poule kwam), je plek en je punten. Daar kies je ook je
**helmkleur**: een van acht. Zonder keuze heb je de kleur die uit je speler
volgt. De keuze staat in de database (`pool_members.kleur`, 0 tot en met 7,
via `poule_kleur_kiezen()`), dus je medespelers zien hem ook. Alleen jijzelf
kiest hem, ook de poulebaas niet. Weigert de database, dan springt de kleur
terug en staat erbij waarom.

Heb je nog geen account gekoppeld, dan staat dat direct onder de kaart als
**gele vlag**, met één gekleurde knop. Is het geregeld, dan is het een gewone
regel.

De rest staat in drie groepen regels, net als de pitmuur: **teamradio**
(meldingen en mail), **afstelling** (taal, team, het weekend afspelen, de app,
je seizoen delen, jezelf meenemen) en **pitstop** (contact, wat de app van je
weet, over de site, uitloggen). Een regel zegt hoe het staat als er iets te
zeggen valt.

**Test.** `test/rijderskaart.test.mjs`; de database in `test/teams.test.sql`
(deel 6).

**Prestaties** (sinds 15 november). Boven de drie groepen staat de
**prijzenkast**: één regel "prestaties" met hoeveel je er hebt, en daaronder
acht tegels. Behaald brandt het lampje; de rest is gedimd, met wat je ervoor
moet doen. Het is er voor wie onderaan staat: de pole goed hebben of een
weekend winnen kan iedereen.

| Prestatie | Wanneer |
|---|---|
| Van start | je eerste weekend ingeleverd |
| Pole | de snelste van een kwalificatie op 1 |
| Winnaar | de winnaar van een race op 1 |
| Podium | de top 3 van een race precies goed |
| Scherp | vijf coureurs op precies de goede plek in één lijst |
| Weekendwinst | een weekend gewonnen in je poule (niet in je eentje) |
| Trouw | vijf weekenden op rij ingeleverd (de langste reeks telt) |
| Duellist | drie weekendduels gewonnen |
| Kenner | drie keer de vraag van de week goed (alleen als die aan staat, zie §11j) |

Bij Scherp, Trouw en Duellist staat hoe ver je bent ("2/5"). Alles
wordt uitgerekend uit wat er al is (`prestaties()` in de app); er wordt niets
opgeslagen, dus een prestatie geldt per poule en per seizoen. Een lijst die
de app automatisch voor je invulde telt niet.

**Test.** `test/prestaties.test.mjs`.

### Nieuw in de app (sinds 15 november)

Komt er iets bij dat spelers moeten weten, dan staat het één keer bovenaan het
racescherm: de kaart "nieuw in de app", met een paar regels en de knop
"Begrepen". Het toestel onthoudt de datum van de laatste lijst die het zag
(`poule:nieuw`). Wie er pas op of na die datum bij kwam krijgt de kaart niet:
voor hem is alles nieuw. Staat de kaart over meldingen er al, dan wacht deze
tot die weg is.

**Een nieuwe lijst maken:** in `app/index.html` bij `NIEUW` de datum (`id`)
op vandaag zetten en de regels vervangen (hoogstens drie, in gewone taal), met
de vertalingen erbij. De oude regels gaan weg; ook uit de taalbestanden,
anders zakt de talentest.

**Test.** `test/nieuw.test.mjs`.

### De Stand en het invulscherm in het nieuwe ontwerp (sinds 14 november)

**Stand.** Iedereen heeft zijn kleur: in de stand, op het podium en bij de
duels. De **seizoensvragen** staan vóór de eerste race als formulier op de
Stand-tab, zoals altijd. Loopt het seizoen, dan is het één regel die zegt wat
er nog open is ("nog 4 in te vullen"), in oranje zolang er iets te halen
valt; een tik opent het formulier. De **seizoensrecords** zijn tegels met het
getal groot.

**Invullen.** De top 10 is een startopstelling in twee rijen: P1 en P2 naast
elkaar, P2 een halve plek naar achteren, zoals op de grid. Dat is half zo
hoog als tien plekken onder elkaar. In een plek staat de code en de
achternaam. Bij een losse vraag staat geen regel "nog niets gekozen" meer:
de punten in de kop zijn oranje zolang de vraag open is.

**Test.** `test/stand-en-grid.test.mjs`.

## 3. Poule aanmaken: vier stappen

Eén vraag per scherm. Werkt beter op een telefoon dan een lang formulier.

### Stap 1: Hoe heet de poule
Twee velden: de naam, met "Vrijdagmiddagpoule" als voorbeeld eronder, en een
omschrijving die leeg mag blijven ("Met de collega's, om de eer"). Die
omschrijving is er voor wie in meer dan één poule zit: twee poules die allebei
"Poule 2026" heten zijn uit elkaar te houden aan waar ze over gaan. Hij staat
onder de naam en in het lijstje waarmee je tussen poules wisselt, en de
poulebaas kan hem later aanpassen onder Poule.

### Stap 2: Hoe heet jij
Je wordt meteen het eerste lid, en de eigenaar van de poule.

### Stap 3: Wat gaan jullie voorspellen

Drie knoppen, groot en tikbaar:

| Preset | Bevat | Punten per weekend |
|---|---|---|
| **Simpel** | Top 10 kwalificatie, top 10 race | 100 |
| **Klassiek** | + winnaar, pole, snelste ronde, top 10 sprint | 145 (+25 op een sprintweekend) |
| **Gevorderd** | + safety cars, rode vlag, snelste pitstop, teamgenoot-duels, top 10 sprint, de vier seizoensvragen | 202 |

Daaronder een regel **Zelf samenstellen**, die pas een lijst met vinkjes
openklapt als je erop tikt. Bij elk vinkje staat het aantal punten, en
onderaan telt hij live op: "Maximaal 178 punten per weekend."

Die 202 is **per weekend**. De top 10 van de sprint (25) en de vier
seizoensvragen (samen 150) staan er los van, want die komen niet elk weekend
langs — zie hieronder. Draai je `schema.sql` en zie je onderaan de regel
"punten per weekend", dan horen daar dezelfde drie getallen te staan.

**De sprint telt niet mee in dat maximum.** Hij bestaat op zes van de
vierentwintig weekenden; hem meetellen zou het maximum achttien keer per
seizoen te hoog zetten. Staat de vraag aan, dan komt er een regel onder:
"Op een sprintweekend komt daar 25 bij, voor de top 10 van de sprint."

Klassiek heeft sinds 17 oktober 2026 ook de top 10 van de sprint. In 2027 zijn
er tien sprintweekenden, en zonder sprint sloeg Klassiek die sessies over.
Bestaande poules houden hun vragenset; die ligt vast zodra er gereden is.

Standaard staat **Klassiek** geselecteerd. Wie doorklikt zonder na te denken
krijgt daarmee iets dat leuker is dan alleen twee top-tienen, zonder overweldigd
te worden.

### Stap 4: Klaar, nodig je vrienden uit

Toont de poulecode groot, plus een deelknop met de uitnodiglink erin:

```
https://predicttherace.com/app/?code=10D4FD
```

Wie die link opent slaat het codescherm over en komt direct bij "hoe heet jij".

---

## 4. Meedoen met een poule

Drie routes:

**Via de uitnodiglink** (`?code=...`): direct naar "hoe heet jij", geen code
intypen. Dit wordt de standaardroute, want zo deel je hem in de groepsapp.

**Via de code**: invoerveld op het startscherm voor wie de link kwijt is.

**Via de lijst met openbare poules**: voor wie geen code én geen link heeft.
Alleen poules die de poulebaas bewust openbaar heeft gezet staan hierin; zie
§5a. Een klik werkt verder identiek aan de code invullen.

Daarna in alle gevallen: kies jezelf uit de lijst als je er al in staat, of
maak jezelf aan als nieuwe speler.

**De rondleiding.** Wie voor het eerst een speler claimt, krijgt daarna één
keer een korte rondleiding, elke stap op een eigen scherm:

| stap | wat er staat | valt weg als |
|---|---|---|
| zo werkt het | wat je per race invult, met de vragen van déze poule (de sprint en het aantal losse vragen alleen als die meedoen); 5, 3 of 1 punt per plek; invullen tot de sessie begint, daarna zie je wat de anderen kozen | je al in een andere poule speelt, of al ingelogd bent; en altijd bij een poule die je net zelf maakte |
| je account | Google (de grote knop met het logo) of je mailadres koppelen | je account al gekoppeld is |
| op je beginscherm | op Android de knop van de browser, of de weg via het menu; op een iPhone of iPad de drie stappen via Deel, en dat de app je vanaf daar een seintje kan geven | de app al als app draait, het toestel het niet kan (een computer zonder prompt), of je op het beginscherm al Nu niet koos |
| meldingen (sinds 26 oktober) | "Mis geen deadline": een knop die meldingen aanzet, en Nu niet; de vraag van de browser komt pas na de tik, en wie die wegklikt of weigert gaat gewoon door | het toestel het nu niet kan vragen: een iPhone in Safari, of een browser die al ja of nee zei (zie §11c) |

Rechtsboven staat altijd **Overslaan** (alles), en elke stap met een actie
heeft een eigen **Nu niet**. Wat je oversloeg vind je onder Profiel, en de
melding na afloop zegt dat ook. Blijft er van de vier niets over, dan is er
geen rondleiding.

Een paar dingen die vastliggen:

- **Eén keer per toestel** (`poule:welkom` in localStorage). Wie het oude
  koppelscherm al zag (`poule:koppelgevraagd`) speelt al mee en krijgt hem
  niet.
- **Account vóór beginscherm.** Een iPhone geeft de app op het beginscherm
  een eigen geheugen, los van Safari: wie hem daar opent is een leeg
  toestel. Zonder gekoppeld account is er dan geen weg terug naar je speler.
  De beginscherm-stap zegt dat op een iPhone met zoveel woorden, met een knop
  terug naar koppelen.
- **Na de omweg via Google** (of de link uit de mail, of herladen) sta je
  terug in de stap waar je was. Na een uur niet meer: dan is het geen
  rondleiding meer.
- **Niet op een gedeeld toestel** waar de nieuwe speler niet aan dit account
  komt te hangen; anders zou "koppel je account" Google aan de verkeerde
  persoon hangen.

**Via je eigen link** (`?code=...&speler=...`): voor jezelf, niet om te delen.
De app weet alleen per toestel wie je bent, dus wie op zijn telefoon én op zijn
laptop meedoet maakt zichzelf twee keer aan en ziet zijn punten over twee
spelers verdeeld. Deze link zet je op het tweede toestel meteen als dezelfde
speler neer. Hij staat onder Profiel, met de waarschuwing erbij: wie hem heeft
speelt onder jouw naam.

Staat de speler uit de link niet (meer) in de poule, dan gedraagt hij zich als
een gewone uitnodiging en kom je op "wie ben jij?" uit. Een foutmelding over
een id dat niemand herkent helpt niemand.

---

## 5. Startscherm bij binnenkomst

De app onthoudt in `localStorage` in welke poules je zit. Bij binnenkomst:

- **Nul poules bekend**: keuze tussen meedoen en aanmaken, met meedoen bovenaan
  (dat is verreweg het vaakste geval)
- **Eén of meer poules bekend**: direct terug naar precies het scherm waar je
  was — de kwalificatie of race die je open had staan, met het juiste
  tabblad, of de Stand- of Poule-tab. Een verdwenen race (bijvoorbeeld eentje
  die inmiddels is doorgestreept) wordt overgeslagen; dan land je op de
  Races-tab

Dat laatste wijkt af van het oorspronkelijke plan, waarin je bij meer dan één
poule eerst een lijstje kreeg. In de praktijk speel je vrijwel altijd in
dezelfde poule verder, en dan is een keuzescherm ertussen een extra tik. Het
lijstje staat er wel, op de twee plekken waar je het nodig hebt: onderaan de
Poule-tab ("jouw andere poules"), en op het startscherm zodra je op **Wissel**
hebt gedrukt — die knop staat in de zijbalk, naast de poulenaam, en is dus op
elk tabblad en in elk racescherm bereikbaar in plaats van ergens onderaan een
tabblad.

Onder dat lijstje op de Poule-tab staat **nog een poule**, met twee knoppen:
**Nieuwe poule maken** (het aanmaken in vier stappen; **Terug** op de eerste
stap brengt je weer in je poule) en **Meedoen met een code** (het startscherm,
met de cursor in het veld voor de code). Dat blok staat er altijd, ook als je
maar in één poule zit; alleen in de demo niet. Eerder kon het alleen via
**Wissel**, en dat was niet te vinden: "het is nu onmogelijk om een nieuwe
poule aan te maken, tenzij je de link hebt" (28 september).

Wisselen haalt de poule opnieuw uit de database op in plaats van uit het
lijstje: de naam of de omschrijving kan veranderd zijn, en een poule die
verwijderd is hoort uit het lijstje te verdwijnen in plaats van je op een leeg
scherm te zetten.

### 5a. Openbare poules

Standaard blijft een poule alleen bereikbaar met de code — dat is en blijft
de snelste weg voor verreweg de meeste mensen, en verandert hier niet.
Openbaar voegt alleen een tweede weg toe: onder **Poule** kan de poulebaas
(`magBeheren()`) de poule "openbaar" zetten, en dan verschijnt hij op het
beginscherm in een dichtgeklapte lijst "Blader door openbare poules" —
bewust achter een knop, niet meteen zichtbaar, want dit is de uitzondering,
niet de voordeur.

Dit is geen nieuwe blootstelling: `pools_lezen` in `schema.sql` stond al open
voor iedereen met de anon key, dus wie de poule kon *raden* kon hem al lezen.
`is_public` verandert alleen of hij in een lijst staat, niet wie hem mag
lezen — "privé" betekent nog steeds precies wat het al betekende.

Let op wat dit lijstje **niet** is: het staat in `localStorage`, dus het is per
toestel. Wie op zijn telefoon én op zijn laptop speelt heeft twee lijstjes. Eén
lijst over al je toestellen vraagt om een login; zie OVERDRACHT.md.

### 5a2. Toegang: een nieuwe code, of op slot (sinds 28 oktober)

De code (en de link met `?code=`) is de uitnodiging: wie hem heeft, kan
meekijken en meedoen. Belandt hij waar hij niet hoort, dan heeft de poulebaas
onder **Poule**, bij **toegang**, twee knoppen:

- **Maak een nieuwe code.** Twee keer tikken. De oude code en elke link met de
  oude code werken daarna niet meer; wie al meedoet merkt er niets van (de app
  haalt een poule op met zijn id). De database kiest de code
  (`poule_nieuwe_code()`, zes tekens); rechtstreeks via de API een code zetten
  kan niet meer. De open poule (80C98C) houdt zijn code, want die staat op de
  site.
- **Zet op slot.** Dan kan niemand meer meedoen, ook niet met de code en ook
  niet als extra speler vanaf een toestel dat al meedoet, en ziet wie er niet
  in zit er niets meer van (`poule_ophalen()` geeft dan alleen `op_slot`). Een
  speler zonder account overnemen kan dan ook alleen nog vanaf een toestel dat
  de poule ziet (`poule_claim_speler()`). Wie met de code of een link komt,
  krijgt te horen dat de poule op slot is. Een
  openbare poule op slot zetten maakt hem meteen ook privé: allebei kan niet
  (`pools_slot_niet_openbaar`). **Haal van het slot** zet de deur weer open.

Voor iedereen gratis. De controletabel heeft er een regel voor: "toegang:
nieuwe code en op slot".

Moet het voor een poule zonder dat de poulebaas iets doet (bijvoorbeeld als
hij niet reageert): in de SQL-editor van Supabase
`update pools set op_slot = true, is_public = false where join_code = 'XXXXXX';`
of een nieuwe code met
`update pools set join_code = upper(substr(md5(gen_random_uuid()::text), 1, 6)) where join_code = 'XXXXXX';`
(de SQL-editor mag dat wel; de app en de API niet).

### 5b. De inlog op het beginscherm

Onder het codeveld staat een blok **inloggen**: een Google-knop met het
officiële logo en gewone schrijfwijze, en daaronder "Inloggen met je
mailadres" (een inloglink en een code, geen wachtwoord). Hoort het adres al
bij een account, dan log je daarmee in. Hoort het nergens bij, dan maakt het
een account (sinds 7 oktober; Danny: "Kan toch gewoon eerst een
account/profiel aanmaken en dan een poule"), en daarna doe je mee met een
poule of maak je er een. Speel je op dat toestel al mee, dan komt een nieuw
adres aan dát account, zodat je spelers meegaan. Google maakte al een account
als dat er nog niet was.

Twee dingen liggen hier vast, en ze werken tegen elkaar in:

- **De poulecode blijft de voordeur.** Hij staat erboven en houdt als enige
  de primaire (rode) knop. De inlog is de tweede optie, niet de eerste.
- **Maar hij moet er wel uitzien als een inlog.** Hij stond eerst helemaal
  onderaan — ónder het aanmaken, de openbare poules én de uitleg — in de
  lichtste knopstijl die de app kent, met een voorwaardelijke zin ervoor.
  Daardoor herkende niemand het als inloggen. `test/eerste-indruk.test.mjs`
  bewaakt nu allebei: de inlog staat boven "Nieuwe poule maken", en de
  Google-knop draagt het echte logo.

Het logo zit **inline als SVG** in `index.html`, niet als `<img>` van een
vreemde host: de privacyverklaring belooft dat deze pagina niets elders
ophaalt, en `test/privacy.test.mjs` rekent daarop af.

Geen wachtwoord, met opzet — zie §12. De inloglink bewijst hetzelfde (dat het
adres van jou is) zonder dat iemand iets kan vergeten, en Google doet het in
één tik.

**De code uit de mail.** Na "Stuur me een inloglink" staat er ook een veld
voor de code uit diezelfde mail. Dat is er voor waar de link niet werkt, en
dat is vooral de app op het beginscherm van een iPhone: een link uit de mail
opent altijd Safari, en dan log je in Safari in en niet in de app waar je
zat. Een code tik je in waar je bent.

Daarvoor moet de code wel in de mail staan, en dat doet hij standaard niet.
En het sjabloon aanpassen kan pas met een **eigen mailserver (SMTP)**: zonder
staat er in Supabase "Set up custom SMTP to edit templates", en mailt
Supabase bovendien alleen naar het eigen team (zie §7). Dus eerst §7, punt 2.
Daarna **één keer in Supabase**, onder Authentication → Emails, telkens bij
Body op **Source**. Drie sjablonen doen ertoe.

**De mails staan in de taal van de speler** (sinds 20 oktober). Supabase heeft
één sjabloon per soort mail, dus staan alle zeven talen in hetzelfde sjabloon,
en kiest het sjabloon er één op `{{ .Data.taal }}`: de taal die de app in het
account zet (`user_metadata.taal`). Geen taal, of een taal die de app niet
kent: Engels. Het onderwerp kan dat niet kiezen, dus dat is Engels en kort;
de eerste regel van de mail (wat een mailprogramma als voorvertoning laat
zien) staat wel in de taal van de speler.

De opgemaakte versies (logo, rode streep, rode knop, de code in een vakje, in
de kleuren van de app) staan in de repo. **Zo plak je ze**, per sjabloon:

1. Open in Supabase **Authentication → Emails** en kies het sjabloon uit de
   tabel hieronder.
2. Zet bij **Subject** precies het onderwerp uit de tabel.
3. Klik bij **Body** op **Source**, selecteer alles wat er staat en gooi het
   weg.
4. Open het bestand uit de tabel in de repo (op GitHub: het bestand openen,
   dan de knop **Copy raw file** rechtsboven), en plak het. De eerste regel
   moet `{{ $t := printf "%v" (or .Data.taal "en") }}` zijn; zonder die regel
   gaat er geen mail meer uit.
5. Klik op **Save changes**.

| Sjabloon | Subject | Bestand |
|---|---|---|
| **Magic link or OTP** (inloggen met je mailadres) | `Sign in to Predict the Race` | `docs/mail/inloggen.html` |
| **Change email address** (een mailadres koppelen) | `Confirm your email address for Predict the Race` | `docs/mail/mailadres-koppelen.html` |
| **Confirm signup** (een nieuw account met je mailadres) | `Welcome to Predict the Race` | `docs/mail/account-maken.html` |

De voorvertoning in Supabase toont de Engelse versie (daar is geen account met
een taal). Wil je een andere taal zien: zet onder **Profiel** in de app een
andere taal en vraag een inlogmail aan.

**Wanneer welke taal.** De app zet de taal in het account bij het aanmaken
(anoniem, of een nieuw account via de inlogmail), bij elke taalwissel onder
Profiel, en bij elke keer dat de app opent met een account waarin een andere
taal staat. Eén uitzondering: vraag je op een leeg toestel een inlogmail aan
voor een account dat al bestaat, dan kan de app de taal nog niet zetten (je
bent dat account op dat moment nog niet; Supabase negeert dan wat de app
meestuurt). Die mail gaat in de taal waarin het account de laatste keer
speelde, en na het inloggen zet de app de taal van dat toestel.

**Een tekst aanpassen** doe je in `scripts/mailsjablonen.mjs`, niet in de
bestanden zelf: `node scripts/mailsjablonen.mjs` schrijft ze opnieuw, en
`test/mailsjablonen.test.mjs` zakt als de bestanden er niet precies uit komen,
of als een sjabloon in een van de talen niet rendert.

**De knop gaat naar de app, niet naar Supabase** (sinds 7 oktober). In alle
drie staat `https://predicttherace.com/app/?token_hash={{ .TokenHash }}&type=…`
in plaats van `{{ .ConfirmationURL }}`, en de app wisselt die sleutel zelf in.
Twee redenen: een knop naar supabase.co in een mail van predicttherace.com
oogt voor een spamfilter verdacht (Danny's mail kwam in Outlook bij
Ongewenst), en Outlook opent links vooraf om ze te controleren, waarmee een
gewone inloglink al op was voordat iemand erop tikte. Deze link doet pas iets
als de app hem opent. Het type is `email` bij inloggen en een nieuw account,
`email_change` bij koppelen; `test/maillink.test.mjs` controleert dat de
bestanden en de app het daarover eens zijn. Bovenaan elk bestand staat ook
een onzichtbare regel tekst: dat is wat een mailprogramma als voorvertoning
toont, en zonder die regel was dat het adres van het logo. **Na een wijziging
in `docs/mail/` plak je het bestand opnieuw in Supabase**; de app zelf
verandert vanzelf mee, de sjablonen niet.

Opgebouwd met tabellen en inline stijlen, want zo leest elk mailprogramma het;
het logo komt van `predicttherace.com/pictogrammen/`. De voorvertoning in
Supabase laat `{{ .Token }}` letterlijk staan; in de echte mail staan daar de
cijfers. `docs/` staat niet op de site (`_config.yml`).

Confirm signup is wat Supabase stuurt als iemand met een nieuw adres inlogt;
daar staat dus ook de code in. De andere sjablonen (Invite user, Reset
password, Reauthentication) gebruikt de app niet.

Tot dat gebeurd is werkt alles verder gewoon (de link doet het), alleen
blijft het codeveld leeg voor wie in een iPhone-beginschermapp inlogt. Een
code is net als de link één keer te gebruiken en verloopt na een uur (de
instelling *Email OTP Expiration* onder Authentication → Providers → Email).

---


### Wie hier voor het eerst komt

Onder het codeveld staat een blok **wat is dit?**: kort wat je voorspelt, hoe
het scoren werkt, dat de uitslagen vanzelf binnenkomen, en dat het gratis is,
zonder wachtwoord en zonder geld erin.

Twee regels die tegen elkaar in werken, en allebei gelden:

- **Alleen voor een leeg toestel.** Staan er al poules in `mijnPoules()`, dan
  verdwijnt het blok. Wie het spel kent wil doorklikken, niet opnieuw uitgelegd
  krijgen wat hij al weet.
- **Onder het codeveld, nooit erboven.** Wie een uitnodiging heeft moet zijn
  code meteen kunnen intikken zonder eerst langs een uitleg te scrollen.

`test/eerste-indruk.test.mjs` houdt allebei vast, inclusief de volgorde op het
scherm.

### Op het beginscherm zetten

Er is een `manifest.webmanifest`, dus "zet op beginscherm" geeft een echte
app-tegel in een eigen venster in plaats van een browsersnelkoppeling. Een
poule-app leeft op een telefoon, dus dat is geen franje.

De pictogrammen staan in `pictogrammen/` en zijn `maskable`: Android snijdt ze
in de vorm van het toestel, en alles wat telt blijft binnen de veilige zone.
Het motief is het startgrid met één vak in het accent — de pole. Dat ene vak
ís waar de app over gaat: één keuze die eruit springt op een grid. Eerder
wisselden alle vakken om en om van kleur, en dan is het een streepjespatroon;
op een tegel van 48 pixels leest dat als ruis in plaats van als één ding.
Ze worden gemaakt door `scripts/maak-pictogrammen.py` — met de hand, want er is
geen beeldbibliotheek en er hoeft er ook geen te komen: het motief is het
startgrid uit het ontwerp, en dat bestaat uit rechthoeken.

iOS krijgt een eigen pictogram, `predicttherace-apple-180.png`. Apple snijdt namelijk
niet, het legt er alleen ronde hoeken omheen — de veilige zone van een maskable
icoon is daar dus verspilde ruimte en het motief zou klein uitkomen met een
brede rand. Vandaar een vullende variant, uit hetzelfde script.

**Het blok "de app".** Installeerbaar zijn is niet hetzelfde als
gevonden worden: onderaan het beginscherm staat sinds kort een blok dat het
aanbiedt. Sinds 3 november heet het aanbod overal **Installeer de app**, net als
op de site: Danny zag "Zet hem op je beginscherm" in de rondleiding en vond
"installeer de app" duidelijker, en dat is het. "Op je beginscherm" klinkt als
een snelkoppeling; "de app installeren" kent iedereen. De zin eronder zegt
erbij dat het gratis is en zonder App Store gaat, anders zoekt iemand met een
iPhone hem daar. De stappen houden de woorden van iOS en Android zelf
(*Zet op beginscherm*, *Voeg toe*), want die ziet de speler op zijn scherm. Er
zijn twee wegen, want de browsers zijn het oneens:

| | wat de speler ziet |
|---|---|
| Android / Chrome | een echte knop **Installeer de app** die de installatie start |
| Android zonder prompt | twee stappen: *⋮ rechtsboven*, dan *Toevoegen aan startscherm* of *App installeren* |
| iPhone / iPad | drie stappen: *Tik op ⤴ Deel* (sinds iOS 26 eerst op *•••* naast de adresbalk), *Zet op beginscherm*, *Voeg toe* |

Op Android vangen we `beforeinstallprompt` op, roepen `preventDefault()` (anders
zet Chrome zijn eigen balk onderin) en bewaren het event, zodat onze eigen knop
hem later kan afvuren. Zo'n event is eenmalig: na één keer prompten is hij op en
verdwijnt de knop, tot de browser hem opnieuw aanbiedt.

Safari kent die API niet, dus daar hangt alles aan de user agent. Let op dat een
iPad zich sinds iPadOS 13 als een Mac meldt — het aanraakscherm
(`navigator.maxTouchPoints`) is wat hem verraadt.

Het blok verdwijnt in drie gevallen: de app draait al als app
(`display-mode: standalone` of `navigator.standalone`), de speler tikte op
**Nu niet** (`poule:installweg` in localStorage, definitief), of de browser kan
het niet en het is geen Apple- of Android-toestel — dan beloven we niets.

Hetzelfde aanbod staat op nog twee plekken: als laatste stap van de
rondleiding (zie §4), want wie via een uitnodiging binnenkomt ziet het
beginscherm nooit; en onder **Profiel**, voor wie hem in de rondleiding
oversloeg. Onder Profiel zonder Nu niet: dat is een instellingenscherm, geen
aanbieding die in de weg staat.

**Let op bij een iPhone.** De app op het beginscherm onthoudt je los van
Safari. Wie daar zonder gekoppeld account begint, is een leeg toestel; wie
wél gekoppeld heeft, logt er één keer in. Inloggen met Google of met de link
uit de mail werkt daar niet goed (allebei komen ze terug in Safari, niet in
de app), dus is daar de code uit de mail voor, zie §5b. Op een leeg toestel
zegt het beginscherm van de app dat ook: *Speel je al mee in Safari? Log
hieronder in.*

`test/beginscherm.test.mjs` legt allebei de wegen vast, plus het wegklikken en
het manifest zelf.

### 5c. Je voorspelling ook in je andere poules

Wie met het werk en met vrienden in twee poules zit, vult elk weekend twee keer
hetzelfde in. Onder **Opslaan** staat daarom een tweede knop: **Opslaan, ook
in je andere poules**. Hij staat er alleen met een volle top 10 en als er op
dit toestel nog andere poules in je lijstje staan. Eén tik slaat de
voorspelling op in deze poule, en zet hem ook in je andere poules:

- **De top 10 en de losse vragen van die sessie** (sinds 29 november; Danny:
  "dan neemt hij niet alles over"): de pole bij de kwalificatie, bij de race
  ook de winnaar, de snelste ronde, de snelste pitstop, de safety cars, de
  rode vlag en de duels. Alleen de vragen die die poule doet. Eigen vragen van
  een poule (premium) gaan niet mee: die bestaan alleen daar.
- **Per vraag alleen wat daar nog leeg is.** Had je in een andere poule de pole
  al, dan komt de top 10 erbij en blijft jouw pole daar staan.
- **Nooit overschrijven.** Ook de database overschrijft niets: komt er net een
  antwoord bij terwijl je op de knop drukt, dan blijft dat staan.

Een poule die geen van die vragen doet, een ander seizoen speelt, of waar je
op dit toestel geen speler hebt, slaat hij over. Weet dit
toestel niet wie je in een poule bent, dan kijkt hij naar de speler van je
account. De melding na het opslaan zegt per poule wat er gebeurde.
`test/ook-elders.test.mjs` legt het vast.

## 6. De vragenset op slot

Zodra de eerste race van het seizoen gescoord is, worden de vinkjes in
Poule → beheer alleen-lezen, met een regel eronder:

> De vragenset ligt vast sinds Melbourne. Zo blijven alle races vergelijkbaar.

Technisch: een veld `questions_locked` op de poule, gezet door de scoringslogica
zodra de eerste race een uitslag krijgt.

**Een poule zonder sprint.** Simpel speelt de sprint niet mee, en Klassiek tot
17 oktober 2026 ook niet. Zo'n
poule krijgt op een sprintweekend geen sprint-tab, geen S in de kalender en
geen teller naar de sprint: wat openstaat is de kwalificatie (sinds 4 oktober;
daarvoor stond er een leeg sprint-tabblad). Een sessie met alleen een losse
vraag, zoals de pole bij de kwalificatie, telt wel als gespeeld.

**De sprint er later toch bij.** Ligt de vragenset vast, dan kan dat niet meer
in de app. Als beheerder kan het in Supabase, SQL Editor (vervang de naam):

```sql
insert into public.pool_questions (pool_id, question_id)
select id, 'sprint_top10' from public.pools where name = 'Vrijdagmiddagpoule'
on conflict do nothing;
```

Wie in een eerdere sprint niets voorspelde, houdt daar nul. Eén uitzondering:
staat automatisch invullen aan, dan krijgt iedereen voor een gemiste sprint van
na 27 september (`ALLES_VANAF`) alsnog een willekeurige top 10. In 2026 speelt
dat niet: Singapore is de eerste sprint sinds die datum.

### 6a. Automatisch invullen bij vergeten

Staat in een nieuwe poule meteen aan (sinds 17 oktober 2026: `poule_aanmaken()`
zet `autofill_vanaf` op het moment van aanmaken). De poulebaas kan hem uitzetten
in Poule → beheer. Poules van daarvoor houden hun stand: daar stond hij uit tot
de poulebaas hem aanzette. Zolang hij aanstaat
krijgt wie een top 10 vergeet een **willekeurige top 10** uit de coureurs van
dat weekend, zichtbaar gemarkeerd als automatisch. Dat levert een paar punten
op: genoeg om niet op nul te staan, nooit genoeg om vergeten lonend te maken.

Sinds 27 september 2026 (`ALLES_VANAF` in de app) geldt dat voor **alles** wat
iemand liet liggen: ook de sprint, de pole, de winnaar, de snelste ronde en
pitstop, het aantal safety cars, de rode vlag en de duels. Per vraag: wie de
top 10 wel invulde en de winnaar vergat, krijgt alleen een winnaar. Bij de
duels telt de vraag als geheel: wie er drie koos, koos er bewust drie. Elk
aangevuld antwoord zegt achter zijn kop "automatisch ingevuld". Weekenden van
vóór die datum houden wat ze hadden (alleen de twee top 10's), en de
seizoensvragen blijven erbuiten. Een automatisch antwoord krijgt nooit de
contrair-vermenigvuldiger, en telt niet mee als "zelfde antwoord" voor de
anderen.

Willekeurig, maar vast: dezelfde speler, race en sessie geven altijd dezelfde
lijst, op elk toestel en bij elke keer laden, ook als de sync de coureurs in
een andere volgorde wegschrijft. Elke speler die vergat krijgt een eigen
lijst, en de kwalificatie en de race elk een eigen.

Tot 25 september 2026 was dit de WK-stand van dat moment. Dat zette de beste
coureurs bovenaan en leverde meer op dan de bedoeling was. Races met een
deadline van vóór die overstap (`WILLEKEURIG_VANAF` in de app) houden de
WK-stand die ze toen kregen, zodat er geen punten achteraf verschuiven.

Vier dingen die daarbij vastliggen:

- **Geen terugwerkende kracht.** `pools.autofill_vanaf` bewaart *wanneer* het
  aanging, niet dát het aanstaat. Alleen deadlines na dat moment tellen mee, dus
  aanzetten verandert nooit een stand die er al was. Uitzetten wist het moment;
  opnieuw aanzetten begint dus ook opnieuw en vult de tussenliggende races niet
  alsnog in.
- **Er wordt niets weggeschreven.** De lijst bestaat alleen in het geheugen van
  de app en wordt bij elke keer laden opnieuw uitgerekend. Uitzetten haalt hem
  daarmee ook echt weg, en niemands inzending raakt vervuild met een keuze die
  hij niet zelf maakte.
- **Je wint er geen weekend mee.** De seizoensstand telt de punten gewoon mee —
  dat is het hele doel — maar `weekendWinnaars()` slaat automatisch ingevulde
  inzendingen over. Ook het Q/R-vinkje op de racelijst blijft leeg, en het
  onderlinge duel telt het weekend niet als gespeeld.
- **Per lijst, niet per weekend.** Wie de kwalificatie invulde en de race vergat
  krijgt alleen die tweede aangevuld.

Een willekeurige lijst heeft geen eerdere uitslag nodig, dus ook de eerste race
van een seizoen wordt aangevuld. (Bij de oude WK-stand kon dat niet; die werd
berekend uit de races *vóór* dat weekend.)

### 6b. Jokers

Staat ook uit. De poulebaas zet hem aan in Poule → beheer, en kiest daar ook
**hoeveel jokers iedereen krijgt: één tot vijf** (standaard vijf). Je legt er een op een weekend en dat
hele weekend telt dubbel: de kwalificatie, de race, de sprint en alle losse
vragen erbij.

De joker staat op het racescherm, boven de tabbladen — hij geldt voor het hele
weekend en niet voor één sessie. In de kalender zie je er een `2×` bij staan.
Ook de punten per sessie tellen hem mee: op het racescherm staat het
verdubbelde getal groot, met eronder hoe het zo komt ("11 × 2 met je joker"),
en in de poule ernaast en bij iemands inzending staan de punten ook
verdubbeld, met een `2×` bij wie er een joker op heeft.

Het paneel zegt in één oogopslag waar je aan toe bent: een gevulde groene
schijf met een ster op een groen vlak als er een joker ligt, een lege grijze
schijf op een gewoon paneel als er nog een te vergeven is. Daaronder staat één
zin die zegt wat het doet. (Tot het derde ontwerp had het lege paneel een
stippelrand; die is weg, want een stippelrand leest als een vak dat je nog
moet invullen, en geen enkele andere banner heeft er nog een.)

In de kalender is het `2×` een gevuld groen pilletje. Dat is met opzet anders
dan de Q/R/S-vinkjes ernaast, die ook groen worden zodra je die sessie hebt
ingevuld: gevuld betekent "hier ligt je joker", omlijnd betekent "dit heb je
ingevuld".

Vijf dingen die daarbij vastliggen:

- **Je moet hem neerleggen voordat er iets gereden is.** Zodra de eerste sessie
  van dat weekend begint ligt hij vast. Dat is dus een gok op welk weekend jou
  het beste ligt, en niet een knop om achteraf je beste weekend te verdubbelen.
- **Weghalen kan ook niet meer** zodra dat weekend begonnen is. Anders zou je
  na de kwalificatie nog kunnen besluiten dat het toch geen goed weekend was.
- **Geen terugwerkende kracht.** Net als bij het punt hierboven bewaart
  `pools.jokers_vanaf` *wanneer* het aanging. Een weekend dat toen al liep kan
  geen joker meer krijgen.
- **Het aantal kun je bijstellen**, ook terwijl de jokers al aanstaan. Omhoog
  mag altijd — iedereen krijgt er evenveel bij. Omlaag mag niet ónder wat
  iemand al heeft liggen; anders zou je iemand jokers afpakken die hij al
  ingezet heeft. De database weigert dat, en het scherm zegt waarom.
- **Uitzetten laat de gezette jokers staan**, ze tellen alleen niet meer mee.
  Per ongeluk uitzetten en weer aanzetten kost dus niemand zijn keuzes.
- **De regels staan in de database**, niet alleen in het scherm — trigger
  `jokers_bewaken` in `schema.sql`. Een joker die je achteraf mag verzetten is
  geen keuze maar een knop om de uitslag mee te herschrijven, en dat is te
  belangrijk om aan de knoppen in de app over te laten. Zie ook §7.

### 6c. Een nieuw seizoen, en terug naar het vorige

Een poule hoort bij een seizoen. **Een seizoen is klaar als elke race een
race-uitslag heeft of afgelast is.** Een kwalificatie of een sprint is niet
genoeg: tot 21 oktober was het seizoen na de kwalificatie van de laatste race
al "klaar", met doorschuiven, "Bekijk je seizoen", het seizoensverhaal en de
seizoensvragen gescoord op een WK-stand zonder de finale. Dezelfde regel staat
in de app (`raceGereden()`), in de database (`seizoen_klaar()`) en in de
controletabel ("seizoen 2026 rond").

**Doorschuiven gaat vanzelf** (sinds 21 oktober). Elke run van de sync roept
`seizoenen_doorschuiven()` aan. Een poule gaat naar het volgende seizoen als
het seizoen klaar is en de races van het volgende jaar al in de tabel staan:

- een **openbare poule** (ook de open poule): meteen, bij de eerstvolgende run;
- **elke andere poule**: 7 dagen na de laatste race, zodat iedereen een week
  de eindstand heeft. Die 7 staat één keer in `schema.sql`; de app rekent er de
  datum mee uit.

Wat er doorging staat in het logboek van de sync (beheer, Data): "Poule
Kantoorpoule gaat door van 2026 naar 2027 (7 dagen na de finale)". In de
openbare log van Actions staat alleen het aantal.

De poulebaas kan het ook eerder: zodra het seizoen klaar is verschijnt de knop
**Begin aan 2027** (of welk jaar er volgt) op het racesoverzicht, op de plek
waar anders de volgende race staat, en onder Poule → beheer, met de zin "Op 13
december gaat de poule vanzelf door naar 2027. Wil je eerder, schuif dan nu
door." De rest leest op het racesoverzicht "Op 13 december gaat de poule vanzelf
door naar 2027", of in een openbare poule "zodra de kalender er is". Zolang er
nog iets te rijden valt is er geen knop.

**De database bewaakt het.** Een trigger op `pools.season` laat een poule
alleen precies één seizoen vooruit gaan, en alleen als het seizoen klaar is.
Dat geldt voor de knop, de sync, het beheer en de API: met de anon key terug
naar 2024 of vooruit naar 2030 kan niet meer. Wat er verder aan het seizoen
hangt gaat vanzelf mee: de jokers en de seizoensvragen hangen aan de races,
de tussenklassementen hebben hun eigen seizoen, automatisch invullen, jokers
en contrair voorspellen hebben een datum als streep, en de herinneringen en de
coureurlijsten gaan per race.

**Na het doorschuiven**, tot de eerste race van het nieuwe seizoen, staat
bovenaan het racesoverzicht een kaart met de winnaar van vorig seizoen en zijn
punten, de knop **Bekijk je seizoen 2026** en **Naar 2026**. Anders stond de
eindstand meteen achter de keuzelijst.

**Wat jij moet doen:** één keer `schema.sql` draaien in de SQL Editor van
Supabase (de nieuwe regel, de trigger en `seizoenen_doorschuiven()`). Daarna
gaat alles vanzelf; de controletabel zegt bij "seizoen 2026 rond" pas "ok" als
de finale een race-uitslag heeft.

**Herinneringen bij het eerste weekend.** Bij de eerste sessie van ronde 1
noemt de herinnering ook de seizoensvragen, als die nog helemaal leeg zijn. Wie
zijn top 10 al had maar de seizoensvragen niet, krijgt dan toch een seintje:
"Je seizoensvragen staan nog open."

**De kalender van het volgende jaar komt vanzelf.** De sync gaat hem vanaf twee
maanden voor de finale zoeken bij OpenF1 en zet hem erin zodra hij er is; tot
de eerste race wordt hij elke dag opnieuw nagekeken. Er hoeft niemand iets
voor te doen, en er staat nergens meer een jaartal dat met de hand bijgewerkt
moet worden. Schuif je door vóórdat OpenF1 hem heeft, dan staat er "nog geen
races — de kalender wordt automatisch opgehaald", en dat klopt dan ook.

**De coureurs van het nieuwe jaar.** OpenF1 heeft de races van volgend jaar
al in het najaar, maar de coureurs pas rond het eerste weekend. Tot die tijd
krijgen de races van het nieuwe jaar voorlopig de coureurs van de laatste race
van het vorige seizoen, zodat iedereen de seizoensvragen (wereldkampioen,
constructeurs) en de eerste top 10 al kan invullen. Binnen veertien dagen voor
elke race haalt de sync de echte lijst op; een nieuwe coureur of een nieuw team
staat er dan vanzelf in. Wie bij de seizoensvragen een coureur koos die niet
meer rijdt, kan dat aanpassen tot de start van het eerste weekend.

**Als de echte lijst anders is dan de geleende.** Een antwoord bewaart een
startnummer of een teamnaam. Neemt de kampioen nummer 1, wisselt iemand van
nummer of krijgt een team een andere naam, dan wees een goed antwoord vroeger
stil naar niemand en scoorde het 0. Nu houdt de database per race bij waar de
lijst vandaan komt (`races.lijst_herkomst`: `geleend`, `beheer` of `openf1`),
en gaat een geleende lijst nooit zomaar overboord:

- Komt de echte lijst van OpenF1, dan zet de database de **open** antwoorden
  om: het oude nummer naar het nieuwe (gezocht op naam, en anders op
  afkorting), de oude teamnaam naar de nieuwe als dat eenduidig is. Dat geldt
  voor de seizoensvragen en voor elke vraag waarvan de deadline nog niet
  voorbij is. Een gesloten antwoord wordt nooit aangeraakt. De latere races
  van dat seizoen die nog een geleende lijst hebben, krijgen de echte meteen
  mee, met dezelfde omzetting.
- Wat niet eenduidig is (twee coureurs met dezelfde naam, twee teams die
  verdwijnen voor twee nieuwe namen) wordt niet omgezet. Een coureur die er
  niet meer in staat ook niet: wie hem koos moet opnieuw kiezen. Is zijn
  nummer nu van een ander, dan komt er `weg:` plus zijn afkorting te staan
  (`weg:TSU`), zodat het antwoord niet stil naar die ander wijst.
- Elke omzetting en elke melding staat in het **logboek van de sync** (beheer,
  Data): "Coureurlijst 2027 ronde 1 Bahrain (openf1): 5 open antwoord(en)
  omgezet, nummers {"4": "1"}", met in rood wat niet eenduidig was.
- In de app staat bij zo'n keuze **"kies opnieuw"**, bij de seizoensvragen en
  op het invulscherm, en in het racesoverzicht **"actie nodig"**, zolang de
  deadline niet voorbij is. Een seizoensvraag kan alleen vóór de eerste race
  nog anders; daarna ligt hij vast, ook als hij naar niemand meer wijst.

**De grid zetten voordat OpenF1 hem heeft.** In het beheer, Data, kies het
nieuwe seizoen: zolang er races zijn met een geleende lijst waarvan het weekend
nog moet beginnen, staat daar de kaart **Coureurlijst 2027**. Zet erin de
officiële grid, één coureur per regel: nummer, afkorting, naam, team (komma,
puntkomma of tab ertussen; plakken uit een spreadsheet gaat dus ook). Het
tekstvak begint met de lijst die er nu staat, dus meestal hoef je alleen te
veranderen wat anders is. "Zet deze lijst bij 24 races" zet hem bij al die
races (herkomst `beheer`) en zet de open antwoorden om, op dezelfde manier als
hierboven. Een team houdt zijn kleur; een nieuwe teamnaam neemt de kleur van
zijn coureurs mee. De echte lijst van OpenF1 vervangt deze later per race, met
dezelfde omzetting; een lijst uit het beheer wordt niet door de lijst van een
andere race overschreven.

**De tijden van het nieuwe jaar.** OpenF1 zet de races van volgend jaar eerst
neer met voorlopige tijden: de kwalificatie precies 24 uur voor de race, bij
elke race. De dagelijkse ronde van de sync (`KALENDER=true`) haalt de kalender
van het nieuwe jaar elke dag opnieuw op en neemt nieuwe tijden over zodra
OpenF1 ze aanpast; de deadlines en de herinneringen schuiven vanzelf mee. Zolang
minstens de helft van het seizoen zo staat, zegt de app bij die races **"tijd
voorlopig"** (in het racesoverzicht en bij "sluit ..." op het invulscherm). In
een echte kalender komt precies 24 uur ook voor (in 2026 bij 4 van de 25
races), vandaar die drempel.

Een poule die in november begint, speelt de laatste races van dit jaar mee; een
poule die na de finale begint, begint in het nieuwe jaar (als die kalender er
al is).

Doorschuiven gooit niets weg. Boven de kalender en boven de stand komt een
keuzelijst te staan waarmee je terug kunt naar het vorige seizoen: dezelfde
kalender, dezelfde stand, dezelfde grafiek, precies zoals ze waren. De
spelers en de vragenset gaan mee naar het nieuwe jaar.

Die keuzelijst is er alleen als er iets te kiezen valt. Een poule die één
seizoen speelt ziet hem niet.

**De vragenset blijft op slot.** Een nieuw seizoen lijkt een logisch moment om
de vragen te herzien, maar de gekozen vragen hangen aan de poule en niet aan
het seizoen — een andere set zou de stand van vorig jaar met terugwerkende
kracht veranderen. Wie echt andere vragen wil, maakt een nieuwe poule aan.

### 6d. De seizoenslaag

Vier vragen die je één keer per jaar invult, vóórdat er iets gereden is, en die
pas aan het eind van het seizoen gescoord worden:

| Vraag | Punten |
|---|---|
| Wereldkampioen | 50 |
| Constructeurstitel | 40 |
| Aantal verschillende racewinnaars | 30 |
| Welk team wordt vierde | 30 |

Samen 150 punten, ongeveer zes races aan gewicht. Ze staan als gewone vragen in
de lijst bij het aanmaken, dus een poule kiest zelf of ze meedoen — ze zitten in
**Gevorderd** en zijn los aan te vinken.

Het blok staat op de standpagina. Zolang de eerste race nog niet begonnen is is
het een formulier; daarna zie je wat je hebt ingevuld, met een streepje in
plaats van punten. Zodra alle races gereden zijn komt erbij te staan wat het
werkelijk werd en wat het opleverde, en tellen die punten mee in de stand.

#### Wanneer ze vastliggen

De streep geldt **per antwoord** en niet per seizoen:

- **Vóór de eerste race** mag alles: invullen, veranderen, weghalen. Wie op
  tijd is kan zich nog bedenken.
- **Daarna** mag je nog invullen wat je nog niet had, maar niet meer
  veranderen wat er al staat. Eén schot, wanneer je ook binnenkomt.
- **Als het seizoen erop zit** komt er niets meer bij; dan is het antwoord
  bekend.

Dat tweede punt is er voor wie halverwege instapt. Die heeft de gemiste races
al als achterstand, en honderdvijftig punten die hij onmogelijk kon halen is
een tweede straf voor hetzelfde. Staat er iets open, dan zegt het blok "nog 2
in te vullen · het seizoen loopt al" en waarschuwt het erbij dat wat je nu
kiest meteen vastligt.

**Wat dit niet oplost:** wie in ronde 20 de kampioen aanwijst weet meer dan wie
dat in ronde 1 deed. Dat is een echte scheefheid en geen bijwerking — voor een
vriendenpoule weegt "mag ik wel meedoen" zwaarder. Wil je dat anders, dan is de
plek `seizoenVraagOpen()` in `index.html` en de tak voor `'seizoen'` in
`poule_antwoord_deadline()` in `schema.sql`; die twee horen hetzelfde te zeggen.

De database bewaakt dit zelf, en ook tegen weghalen — anders zou je een
antwoord kunnen wissen en opnieuw invoeren om er omheen te werken.

Twee dingen om te weten:

- **Ze tellen niet mee in "maximaal per weekend".** Dat getal gaat over één
  weekend en deze vragen komen één keer per jaar langs. Het aanmaakscherm noemt
  ze er apart bij.
- **De uitslag komt uit de races zelf.** De app telt het echte WK-puntenschema
  op over alle races van het seizoen, inclusief de sprintpunten, en leest
  daaruit de kampioen, de constructeurstitel en het vierde team af. Het aantal
  verschillende winnaars is het aantal verschillende namen dat een race won.
  Niemand hoeft iets in te voeren.

### 6e. Contrair voorspellen

Ook uit. Als iedereen bij "wie wint" dezelfde naam invult maakt die vraag geen
verschil in de stand: iedereen krijgt hetzelfde, of iedereen krijgt niets. Zet
de poulebaas dit aan, dan tellen de losse vragen zwaarder naarmate minder
mensen hetzelfde zeiden.

De formule: `1 + (1 − aandeel)`, afgerond op één decimaal en nooit hoger dan 2.
In een poule van vier betekent dat:

| Wie zei hetzelfde als jij | Vermenigvuldiger | Een winnaar van 25 wordt |
|---|---|---|
| iedereen (4 van de 4) | ×1,0 | 25 |
| de helft (2 van de 4) | ×1,5 | 38 |
| alleen jij (1 van de 4) | ×1,8 | 45 |

Vier dingen die daarbij vastliggen:

- **Alleen de losse vragen.** De top 10 en de teamgenoot-duels blijven zoals ze
  zijn. Bij een top 10 zou je per plek moeten uitrekenen hoe zeldzaam je was,
  en dan is niet meer na te vertellen waar een getal vandaan komt.
- **Het staat er altijd bij.** Op het uitslagscherm zie je "×1,5 (2 van de 4
  zeiden dit)" naast de vraag. Een vraag die ineens 38 punten oplevert in
  plaats van 25 zonder uitleg is gewoon een fout.
- **Afgerond op één decimaal**, zodat het getal op het scherm hetzelfde is als
  het getal waarmee gerekend is.
- **Geen terugwerkende kracht**, net als bij de twee punten hierboven.

---

## 7. Wie mag wat

De poulebaas staat als `owner_member_id` bij de poule, en het beheergedeelte
staat alleen bij die speler op het scherm. Dat geldt voor de vragenset én voor
de omschrijving.

Heeft een poule nog geen `owner_member_id` — poules van vóór dit scherm
bestond, zoals de echte Vrijdagmiddagpoule — dan mag voorlopig iedereen erbij,
en staat er onder Poule een knop "Ik word poulebaas" om dat op te lossen. Wie
'm als eerste indrukt, is 'm; de update gebeurt met `.is('owner_member_id',
null)` erbij zodat een gelijktijdige tweede poging nul rijen raakt in plaats
van de eerste te overschrijven.

Dit staat ook in de database (`mag_beheren()` in `schema.sql`), dus met de
anon key uit de broncode kom je er niet omheen. Alleen een poule zonder
poulebaas staat nog open voor elk lid, tot iemand "Ik word poulebaas" indrukt.

### Elke speler hoort bij een account

Sinds kort krijgt iedereen die meedoet een **anoniem account** bij Supabase.
Geen inlogscherm, geen wachtwoord, geen mailadres: je merkt er niets van. Het
staat er zodat de database straks iets heeft om op te controleren — nu is de
anon key uit `index.html` het enige wat er nodig is om andermans voorspelling
te overschrijven.

Drie regels die daarbij horen:

- **Rondkijken maakt geen account aan.** Dat gebeurt pas op het moment dat er
  echt iets aan jou gehangen moet worden. Anders staat er straks een account
  in de database voor elke bot die de pagina opvraagt.
- **Een speler die al van iemand is wordt nooit overgenomen.** Claimen kan
  alleen als `user_id` nog leeg is.
- **Eén account is één speler per poule.** Die sleutel staat in `schema.sql`.
  Op een gedeeld toestel — één telefoon die rondgaat bij het inschrijven —
  betekent dat: de tweede speler wordt zonder account aangemaakt. Hij doet
  gewoon mee en wordt geclaimd zodra hij de app op zijn eigen toestel opent.
  Tot die tijd mag alleen het toestel dat hem inschreef voor hem invullen
  (`aangemaakt_door` in `schema.sql`); ieder ander toestel niet.
  Een foutmelding zou daar veel erger zijn. Deze terugval zit nog gewoon in
  `maakSpeler()`, maar is sinds het verwijderen van "Speler wisselen" niet
  meer via de UI te bereiken — wie zich al heeft aangewezen op dit toestel
  komt niet meer terug bij "Wie ben jij?" om een tweede naam te typen. In de
  praktijk opent iedereen de app nu op zijn eigen toestel, en daar speelt dit
  toch al niet. Zie `OVERDRACHT.md`.

**Eenmalig aanzetten in Supabase.** Anoniem inloggen staat standaard uit.
Dashboard → Authentication → Sign In / Providers → **Anonymous sign-ins** aan.
Doe je dat niet, dan blijft de app gewoon werken — elke aanmeldpoging faalt
stilletjes en er wordt niets geclaimd — maar dan staat het fundament er ook
niet als de policies dichtgaan.

### Je account meenemen (optioneel)

Onder **Profiel** staat "je account meenemen". Daar koppel je **Google** of een
**mailadres** aan je anonieme account. Een nieuwe speler krijgt dezelfde keuze
één keer als tweede stap van de rondleiding (§4). Op een tweede toestel kies je op het
beginscherm de bijbehorende inlogknop en ben je daar meteen dezelfde speler,
zonder de poulecode.

Google staat als eerste keuze, want dat is één tik tegen "open je mail, zoek
het bericht, klik de link". De mailweg blijft er gewoon naast: wie geen Google
wil of heeft mag niet buiten de boot vallen. Onder water is het hetzelfde —
`linkIdentity()` hangt Google aan het anonieme account dat je al had, precies
zoals `updateUser({ email })` dat met een mailadres doet, dus je spelers en
punten gaan mee.

Het is met opzet optioneel en het staat met opzet onderaan. Verreweg de meeste
mensen typen gewoon hun poulecode; dit is er voor wie ook op zijn laptop
meespeelt of zijn browser weleens leegt.

Drie dingen die daarbij horen:

- **"Gestuurd" is niet "gekoppeld".** Tot iemand op de link in de mail klikt
  staat het adres in `new_email` en is er niets veranderd. Het scherm zegt dat
  ook zo.
- **Eerst inloggen, dan pas een account maken.** De app vraagt eerst met
  `shouldCreateUser: false`, zodat een bekend adres altijd bij zijn eigen
  account uitkomt en nooit een tweede krijgt. Pas als het adres nergens bij
  hoort, maakt hij een account (of koppelt hij het adres aan wie je op dit
  toestel al bent). Een typfout kost niets: de mail komt dan nergens aan.
- **Na het inloggen wint je account** van de speler die dit toestel toevallig
  onthield. Inloggen is een uitspraak: je bedoelt jezelf.

**Google aanzetten** (Authentication → Sign In / Providers → Google): je hebt
een client-ID en -secret nodig uit een Google Cloud-project. Zolang je alleen
het basisprofiel en het mailadres opvraagt blijf je in de categorie waar Google
geen verificatiereview voor eist. Zet daarnaast **Manual linking** aan
(Authentication → Settings), anders werkt het koppelen aan een bestaand
anoniem account niet — alleen het inloggen op een leeg toestel.

**Sign in with Apple** is bewust níét ingebouwd: dat vereist een Apple
Developer-account van ongeveer €99 per jaar. Voor een App Store-app zou je het
moeten aanbieden zodra je Google aanbiedt, maar dit is een webapp, dus die
regel geldt hier niet. iPhone-gebruikers kunnen prima Google of hun mailadres
gebruiken.

**Nog twee dingen in het Supabase-dashboard** voor de mailweg, en deze twee
vergeet je zeker één keer:

1. **Redirect-url toestaan.** Authentication → URL Configuration → *Redirect
   URLs*: zet daar de url van de app in (nu
   `https://predicttherace.com/**`, zie §15). Staat hij er niet, dan negeert
   Supabase de terugkeerlink en komt iedereen op de Site URL uit.
2. **Eigen SMTP instellen. Dit is nodig.** Zonder eigen mailserver stuurt
   Supabase alleen mail naar mensen in je eigen Supabase-team, en hooguit 2
   per uur. Een gewone speler die een mailadres wil koppelen of met zijn
   mailadres wil inloggen krijgt dan geen mail maar een foutmelding; de app
   vertaalt die naar "Met een mailadres lukt het nu nog niet ... Gebruik
   Google". Ook het sjabloon aanpassen (de code erin, §5b, en Nederlandse
   teksten) kan pas met een eigen mailserver. Resend is gratis tot 100 mails
   per dag en 3.000 per maand:
   1. Maak een account op resend.com. Domains → Add domain →
      `predicttherace.com`. Zet de DNS-records die Resend laat zien bij de
      partij waar je het domein kocht, en wacht tot er *Verified* staat.
   2. API Keys → Create, met alleen *Sending access*. Die sleutel is geheim:
      alleen in Supabase plakken, nooit in de code of in een chat.
   3. Supabase: Authentication → Emails → **Set up SMTP** (of SMTP Settings).
      Custom SMTP aan; afzender `noreply@predicttherace.com`, naam
      `Predict the Race`; host `smtp.resend.com`, poort `465`, gebruikersnaam
      `resend`, wachtwoord de sleutel uit stap 2. Opslaan.
   4. Daarna de drie sjablonen, zie §5b.
   5. **Niet in Ongewenst.** Bij TransIP onder DNS een regel erbij: naam
      `_dmarc`, type `TXT`, waarde `v=DMARC1; p=none;`. Daarmee zegt het
      domein dat ongetekende mail niet van hem is, en Outlook en Gmail
      wegen dat mee. En bij Resend, onder Domains → predicttherace.com, staan
      *Click tracking* en *Open tracking* uit: tracking herschrijft de links
      in de mail, en dat vinden spamfilters verdacht.
   De afzender is `noreply@predicttherace.com`. Resend staat in de regio
   Ireland (eu-west-1); de DNS-regels van Resend (`resend._domainkey`,
   `send`, `rsend`) staan bij TransIP naast die voor TransIP-mail (MX en SPF
   op `@`) en die voor de site. Daar niets van weghalen.

Komt een mail toch bij Ongewenst, dan helpt "Geen ongewenste e-mail" in dat
mailprogramma voor die ene mailbox. Voor de rest groeit het vertrouwen in een
nieuw domein met elke mail die goed aankomt.

### Wat de database nu wél afdwingt

De policies staan dicht. Wat dat concreet betekent:

- **Wat je voorspelt, is geheim tot de deadline.** Je medespelers zien je
  top 10, je losse vragen en je joker pas als de sessie waar ze bij horen dicht
  is (een joker: als het weekend begint). Tot dan zien ze alleen dát je iets
  inleverde: "3 van 4 ingeleverd" en een vinkje. Dat geldt ook voor wie de
  database rechtstreeks aanspreekt met de anon key; tot 29 september kon dat
  wel. Wie de poulecode heeft maar niet meedoet, kijkt mee: hij ziet de stand
  en wat dicht is, net als een speler. Speel je op een ander toestel zonder in
  te loggen onder een naam die aan een ander account hangt, dan zie je je eigen
  open lijst daar niet; na inloggen met je mailadres wel. De regel
  `voorspellingen geheim tot de deadline` in de controletabel onderaan
  `schema.sql` zegt of dit in je database staat.
- **De controletabel is alleen voor jou.** De view `poule_controle` is via de
  API voor niemand te lezen, en hij leest met de rechten van wie hem opvraagt
  (`security_invoker`). In de SQL-editor werkt `select * from poule_controle;`
  gewoon. Tot 29 september stond hij via de API open, omdat Supabase alles wat
  je in `public` aanmaakt automatisch aan anon en authenticated geeft; de
  Security Advisor meldde dat als "Exposed Auth Users" en "Security Definer
  View". Na het opnieuw draaien van `schema.sql`: Advisors, Security Advisor,
  Refresh. Die twee fouten horen dan weg te zijn.
- **Alleen de regels uit `schema.sql`.** `schema.sql` gooit bij elke run
  élke beveiligingsregel (policy) in `public` weg en zet daarna alleen de
  zijne terug. Tot 29 september stonden er nog `pools_all` en `members_all` uit
  een vroege opzet, die iedereen met de anon key alles gaven op poules en
  spelers; ze zijn die avond met de hand weggehaald. De regel `policies: alleen
  die uit schema.sql` in de controletabel zegt `ok`, of noemt wat er te veel
  (ONBEKEND) of te weinig (ONTBREEKT) staat. Staat er iets onbekends, draai
  `schema.sql` dan opnieuw. Zet nooit met de hand een policy in Supabase: die
  gaat bij de volgende run weg, en tot dan zet hij misschien een tabel open.
- **Je eigen inzending is van jou.** Zodra je speler aan je account hangt kan
  niemand anders hem nog overschrijven of weggooien — ook niet met de anon key
  uit `index.html`, en die staat daar publiek.
- **Een speler die nog aan geen enkel account hangt, is niet vrij wild.**
  Alleen het toestel dat hem inschreef mag voor hem invullen; iedereen anders
  pas nadat hij zichzelf claimt (door op zijn naam te tikken, of vanzelf als hij
  de app opent). Tot 28 september was zo'n speler voor iedereen beschrijfbaar,
  en dat bleek ook voor lezen te gelden. Een vreemde kon daarmee zonder code
  een poule binnenkomen; zie OVERDRACHT, "Niemand gebruikt andermans speler".
  Het getal `spelers zonder account` onderaan de uitvoer van `schema.sql` laat
  zien hoeveel er nog aan niemand hangen. De regel `spelers: niemand gebruikt
  andermans speler of naam` in diezelfde tabel zegt of deze bewaking in je
  database staat: `ok`, of welk stuk ontbreekt en dat je `schema.sql` opnieuw
  moet draaien.
- **Een naam is van één speler per poule.** `poule_meedoen()` weigert een naam
  die al meedoet (hoofdletters en spaties aan de randen tellen niet), een lege
  naam en een naam van meer dan 60 tekens. Een naam veranderen kan niet via de
  app of de API (het beheer kan het wel). Wie een bestaande naam intypt, is
  voor de app die speler: hangt die aan een ander account, dan kun je meekijken
  maar niets opslaan.
- **Je speler blijft in zijn poule, en je pagina is van jou.** Rechtstreeks een
  speler invoegen, hem naar een andere poule verhuizen, of een pagina op
  andermans naam zetten kan niet. De poulebaas kan een speler alleen losmaken,
  niet aan een ander account geven.
- **Wat blijft, en bewust:** wie de poulecode heeft, kan een speler die nog aan
  niemand hangt claimen door op zijn naam te tikken. Zonder wachtwoord is een
  oude speler niet van een ander te onderscheiden. Ging het mis, dan maakt de
  poulebaas hem los en tikt de echte speler daarna op zijn naam.
- **De vragenset en de omschrijving zijn van de poulebaas**, nu ook in de
  database en niet alleen op het scherm.
- **Lezen kan alleen binnen je eigen poule.** Dit stond lang open, en dat was
  het grootste gat in de app: met de anon key uit `index.html` — die staat daar
  met opzet publiek — was élke poule, élke spelersnaam en élk antwoord in de
  hele database uit te lezen. Zie hieronder hoe dat nu werkt.

**Na een wijziging aan deze regels: draai `schema.sql` opnieuw** in de SQL
Editor van Supabase (alles kopiëren, plakken, Run), net als bij het inrichten
van het beheer (§16). De app zelf wacht daar niet op; de regels in de database
gelden pas als het schema gedraaid is.

### Binnenkomen zonder de deur open te laten staan

Dichtzetten naar "alleen leden" kan niet zomaar, en dát is de reden dat het zo
lang open stond: om een poule binnen te komen moet je hem kunnen lezen vóórdat
je lid bent. Je typt een code in, krijgt de spelerslijst te zien, en wijst
jezelf aan. Op dat moment kent de database je nog niet.

Een policy kan niet eisen dát je filtert. "Een poule zoeken op zijn code" en
"de hele tabel leegvissen" waren daardoor dezelfde rechten. Een functie met een
verplichte parameter kan dat verschil wél maken, en daar draait de oplossing
dus om. Vier stuks, allemaal `security definer` in `schema.sql`:

| functie | waarvoor |
|---|---|
| `poule_ophalen(code, id)` | de poule met zijn spelers, inzendingen en vragenset, in één keer |
| `poule_meedoen(pool, naam)` | jezelf inschrijven als nieuwe speler |
| `poule_claim_speler(member)` | jezelf aanwijzen op het "Wie ben jij?"-scherm |
| `poule_aanmaken(...)` | een nieuwe poule, jezelf, het baasschap en de vragenset in één transactie |

Wat je moet weten om binnen te komen is de poulecode of het poule-id, en
allebei zijn ze een geheim op zich: een code is zes tekens uit md5, een id is
een uuid. Dat is dezelfde grens als voorheen — wie de code heeft ziet de poule.
Wat niet meer kan is de tabel leegvissen zónder zo'n sleutel.

De policies eronder staan nu op:

| tabel | wie mag lezen |
|---|---|
| `pools` | leden, plus iedereen voor poules die op openbaar staan |
| `pool_members` | je eigen spelers, plus de medespelers in je eigen poules |
| `answers`, `pool_questions` | leden van die poule |
| `races`, `questions` | iedereen — dit is gedeelde naslag, geen poulegegevens |

Let op bij het aanpassen hiervan: in Postgres heeft `returning` net zo goed
leesrecht nodig. Een `insert(...).select()` of `update(...).select()` op een rij
die je op dat moment nog niet mag zien raakt nul rijen, zónder foutmelding. Dat
is precies waarom meedoen, claimen en aanmaken functies moesten worden en geen
gewone schrijfacties konden blijven.

`test/afscherming.test.sql` en `test/afscherming.test.mjs` leggen allebei de
kanten vast: dat een vreemde niets ziet, en dat binnenkomen met een code nog
gewoon werkt.

### Als een speler aan het verkeerde account hangt

Klikt iemand op het "Wie ben jij?"-scherm op de verkeerde naam, dan claimt hij
die speler. De database laat dat daarna niet meer terugdraaien — precies wat je
wilt tegen een vreemde, precies wat je niet wilt tegen een vergissing.

Daarom staat er onder **Poule** bij zo'n speler een klein knopje **losmaken**,
alleen zichtbaar voor de poulebaas. Twee tikken, en de volgende die zich als
die speler aanmeldt claimt hem opnieuw.

Eén ding kan de poulebaas níét: zichzelf redden. Wie zijn eigen browser
leegmaakt zonder een mailadres gekoppeld te hebben, krijgt een nieuw account en
kan daarna niets meer voor zijn eigen speler opslaan. Het mailadres is de
reservesleutel, en dat is de reden dat het scherm er nadrukkelijk om vraagt.

**Wat er sinds 3 november bij komt.** David G., poulebaas van een Duitse
poule, mailde: "Die App sagt ich bin nicht derjenige und auch kein admin."
Hij speelde anoniem op zijn iPhone. Na zes dagen kon supabase-js zijn sessie
bij het openen niet verversen; dan geeft hij "geen sessie" terug, maar laat
hij hem wel staan. De app nam dat voor "geen account", zei dat David bij een
ander toestel hoorde en dat hij moest inloggen met zijn mailadres. Dat deed
hij: dat gaf een nieuw, leeg account, en het inloggen verving de sessie die
er nog stond. Twee dingen zijn daarom anders:

- **Een sessie die even niet laadt, is geen "geen account".** Staat de sessie
  op het toestel maar lukt het verversen niet, dan toont de app "Even geen
  bereik: je account op dit toestel kon net niet geladen worden, je speler
  staat veilig". Hij maakt dan niets aan en logt niet in, en gaat vanzelf door
  zodra supabase-js de sessie terug heeft (of na "Opnieuw proberen").
- **Inloggen neemt je spelers mee.** Speel je op een toestel anoniem en log je
  in met een mailadres, de code uit de mail of Google, dan zet de app vlak
  ervoor een kaartje klaar (`meenemen_klaarzetten()`), en na het inloggen gaan
  je spelers mee naar dat account (`meenemen_afronden()`). Een poulebaas blijft
  poulebaas, want dat hangt aan de speler. Alleen van een anoniem account,
  eenmalig en een kwartier geldig. In een poule waar het andere account al
  speelt, blijft de speler van het toestel apart staan; de melding noemt die
  poule.

**Mailt iemand toch dat de app zegt dat hij het niet is,** dan in de SQL
editor van Supabase, met de poulecode en het mailadres van de afzender:

```sql
-- 1. Welke spelers, aan welk account, en kan dat account ergens inloggen?
select m.member_id, m.display_name, m.user_id, u.is_anonymous,
       u.email is not null as heeft_adres, u.last_sign_in_at
  from public.pool_members m
  join public.pools p on p.id = m.pool_id
  left join auth.users u on u.id = m.user_id
 where p.join_code = 'ABC123';

-- 2. Het account dat hij nu met zijn mailadres heeft.
select id, created_at from auth.users where lower(email) = lower('adres@voorbeeld.nl');

-- 3. De speler aan dat account hangen (vul de twee id's in).
update public.pool_members set user_id = '<id uit stap 2>', aangemaakt_door = null
 where member_id = '<member_id uit stap 1>';
```

Daarna logt hij in met "Inloggen met je mailadres", en is hij weer zichzelf,
poulebaas inbegrepen. Hangt de speler aan een anoniem account (stap 1:
`is_anonymous` true, geen adres), dan is dat account toch onbereikbaar; met
een gekoppeld adres kan hij gewoon daarmee inloggen en hoeft er niets te
veranderen. Plak het mailadres van een speler nergens anders dan in de SQL
editor.

---

## 7b. Misbruik tegengaan: sessie, limieten, woordfilter en Turnstile

In 2027 gaat Predict the Race publiek, en de open poule (80C98C) staat op elke
pagina. Tot 17 oktober kon een script met alleen de anon key uit de broncode,
zonder sessie, onbeperkt spelers in elke poule zetten en onbeperkt poules
aanmaken. Dat zit nu dicht, in de database ("Misbruik tegengaan" in
`schema.sql`) en met Turnstile bij het inloggen.

**Wat de database nu afdwingt**

| regel | grens | wat de speler ziet |
|---|---|---|
| meedoen of een poule maken zonder sessie | kan niet | "De app kon je niet aanmelden. Herlaad de pagina en probeer het opnieuw." |
| spelers per account per poule | 10 | "Vanaf dit toestel staan er al 10 spelers in deze poule..." |
| spelers per poule | `max_spelers`: 500, de open poule 200 | "Deze poule is vol: er mogen hoogstens 200 spelers in." |
| nieuwe poules per account | 5 in 24 uur | "Je hebt vandaag al 5 poules aangemaakt. Morgen kan het weer." |
| namen in een openbare poule | woordfilter | "Die naam kan niet in een openbare poule. Kies een andere." |
| de bezoekteller | alleen `start` en `app` | niets: een ander pad wordt genegeerd |

De meldingen staan in alle zeven talen. Spelers merken van de sessie niets:
de app logt al anoniem in voordat hij meedoet of een poule maakt.

**Het maximum van een poule aanpassen:** in het beheer, onder Poules, bij de
poule: "Hoogstens zoveel spelers". De poulebaas kan het zelf niet.

**Het woordfilter aanvullen:** in Supabase, Table Editor, tabel
`verboden_woorden`, of in de SQL Editor:

```sql
insert into public.verboden_woorden (woord, taal) values ('nieuwwoord', 'nl');
```

Kleine letters, alleen a tot z, eventueel woorden met een spatie ertussen. Een
`*` aan het eind pakt alles wat zo begint (`kanker*` pakt ook `kankerlijer`);
zonder `*` telt alleen het hele woord, zodat `kut` niet `Kutná Hora` raakt.
Accenten, cijfertrucs (`k4nk3r`) en puntjes of spaties ertussen (`k.u.t`)
vangt het filter zelf. Raakt een woord uit de beginlijst te veel: zet `uit` op
`true` in plaats van het weg te halen, anders zet de volgende run van
`schema.sql` het terug. Het filter geldt alleen in openbare poules: spelers en
de naam en omschrijving van de poule. Een poule wordt pas openbaar als de
namen erin door het filter komen.

**Wat jij moet doen, in deze volgorde**

De volgorde is belangrijk: zet je captcha aan in Supabase voordat de app een
token meestuurt, dan kan niemand meer een account maken of inloggen met een
mailadres. Wie al een sessie heeft, merkt niets.

1. **schema.sql opnieuw draaien.** Dat doe ik na het mergen zelf in Supabase
   (zoals bij `poule_aanmaken` op 17 oktober). Onderaan de controletabel staat
   dan `misbruik: sessie, limieten, woordfilter, teller` op `ok (53 woorden;
   ...)` en `open poule (80C98C): spelers / maximum` op `.. / 200`.
2. **Een Turnstile-widget maken.** Log in bij Cloudflare (een gratis account
   is genoeg; je domein hoeft niet bij Cloudflare te staan), kies Turnstile,
   "Add widget". Naam: Predict the Race. Hostnames: `predicttherace.com` en
   `www.predicttherace.com`. Widget mode: **Managed** (bijna niemand ziet iets;
   alleen bij twijfel een vakje om aan te vinken, en daar is de app op
   gebouwd). "Skip future security rule challenges" uit: dat werkt alleen
   als de site via Cloudflare loopt. Opslaan. Je krijgt een
   **site key** (begint met `0x`, openbaar) en een **secret key** (geheim).
3. **De site key in de app.** Gedaan op 17 oktober: `0x4AAAAAAFZfPU0x8aMvrBQQ`
   staat in `turnstile.js`. Voor een nieuwe widget: geef mij de site key, of zet hem zelf in
   `turnstile.js` op GitHub, bovenaan: `const SITE_KEY = '0x...';`. Wacht tot
   de site bijgewerkt is (Actions, een paar minuten). Controle: open de app in
   een privévenster, doe mee met een poule; dat moet gewoon lukken. Vanaf nu
   stuurt de app bij elke inlogaanroep een vers token mee.
4. **De secret key in Supabase.** Supabase, Authentication, Attack Protection
   (heet soms "Bot and Abuse Protection"): "Enable Captcha protection" aan,
   provider **Turnstile by Cloudflare**, plak de secret key, Save. Dit is stap
   4 en niet eerder: vanaf dit moment weigert Supabase elke aanmelding zonder
   geldig token.
5. **Nakijken.** In een privévenster: meedoen met een poule, en inloggen met
   je mailadres (de code uit de mail). Allebei moet het lukken. Lukt het niet
   en zegt de app "De beveiligingscontrole lukte niet", zet dan in Supabase
   captcha weer uit en laat het mij weten.

De secret key staat alleen in Supabase, nergens anders, en hoort nooit in de
chat of in GitHub. De site key is openbaar, net als de anon key.

Wat de database niet kan zien: of captcha aanstaat. Dat staat in de
instellingen van Supabase Auth. De controletabel zegt dat er ook bij.

## 8. Waar je op moet letten bij de vrije selectie

Als spelers zelf mogen samenstellen, kiest iemand vroeg of laat alleen de
gokvragen (rode vlag, regen, safety cars) omdat die het hoogst scoren per stuk.
Dan wint de gelukkigste in plaats van degene die de sport volgt.

Ingebouwde rem: toon onder de lijst een waarschuwing zodra de gokvragen samen
boven de 30% van het maximum uitkomen.

> Let op: meer dan een derde van de punten hangt nu van geluk af. Overweeg er
> een paar uit te zetten.

Blokkeer het niet, alleen een melding. Het is hun poule.

---

## 9. Volgorde van bouwen

1. Migratie naar de `questions`-tabel, met de vier extra vragen erbij
2. Tabbalk onderin, bestaande schermen erin hangen
3. Aanmaakproces in vier stappen, met de presets
4. Uitnodiglink met `?code=`
5. Beheergedeelte onder Poule

Stap 1 en 2 zijn los van elkaar te doen en raken elkaar nauwelijks. Stap 3 heeft
stap 1 nodig.

---

## 10. Geen geld in de app

Er zat een inleg met een betaalverzoek in: een bedrag per poule, een
Tikkie-link, en een lijstje van wie betaald had. Dat is er allemaal uit.

Zodra er geld in een poule zit — inleg, pot, prijs — kom je in Nederland in de
buurt van de Wet op de kansspelen. Zolang het je eigen vrienden zijn is dat een
theoretisch verhaal; zodra vreemden meedoen is het dat niet meer. Dit is geen
juridisch advies, en ik ben geen jurist: het is de goedkoopste voorzorg die er
is, want de functie kost niets om weg te laten.

Dus: geen inleg, geen pot, geen betaallink, geen "wie wint krijgt". Wie met
zijn vrienden geld afspreekt doet dat in de groepsapp, buiten deze app om.

Hier hangt nog iets aan vast: **OpenF1 is alleen gratis voor
niet-commercieel gebruik**. Hun data valt onder CC BY-NC-SA 4.0 (de LICENSE
in github.com/br-g/openf1). Advertenties of een betaalde variant breken die
voorwaarde. Premium (§19) is nu nog gratis en met de hand aangezet; zodra er
voor de extra's betaald kan worden (ROUTEKAART, Premium stap 2) is Predict
the Race commercieel.

**Het besluit** (1 november; Danny: "bepaal maar"):

- Betalen gaat pas aan met schriftelijke toestemming van OpenF1. Een
  commerciële licentie staat nergens te koop. Het betaalde account op hun
  site is voor realtime data, en dat hebben we niet nodig: de sync wacht tot
  na een sessie (§11).
- De aanvraag gaat via het formulier op openf1.org/contact (een mailadres
  noemen ze niet), op het moment dat betalen echt begint. Plak er deze tekst
  in:

  > Hello, I make Predict the Race (predicttherace.com), a free F1 prediction
  > game for groups of friends. It uses the historical OpenF1 endpoints
  > (sessions, drivers, session_result, starting_grid, laps, pit and
  > race_control), credited on the site and in the app as "Results via OpenF1
  > (CC BY-NC-SA 4.0)". Playing is and will stay free.
  >
  > I have two questions. First, I would like to offer optional paid extras
  > for big leagues and companies, such as team standings, custom questions
  > and a league logo, and to put a voluntary tip link on the website. Since
  > that would be commercial use, I would like to ask for your permission, or
  > for a commercial license. Is that possible, and on what terms? Second,
  > could the app use your real-time data to show a live league table during a
  > race ("if the race ended now, you would be second"), and what would that
  > cost?
  >
  > Kind regards, Danny de Visser

  De zin over de fooienpot staat erin sinds 17 november (ROUTEKAART,
  "Een fooienpot, later"), de vraag over live data sinds 23 december.

- Overstappen helpt niet: Jolpica (de opvolger van Ergast) heeft dezelfde
  licentie, en de officiële F1-data is alleen met een dure licentie te
  krijgen.
- Zegt OpenF1 nee, of vraagt het een bedrag dat niet past, dan blijft premium
  gratis en met de hand aangezet, en gaat de regel over extra's tegen betaling
  van de site en uit de app (`test/gratis-belofte.test.mjs` gaat dan mee).
  Zegt het ja: bewaar de mail en zet de datum hier.
- Nu al, bij gratis gebruik, vraagt de licentie om naamsvermelding met de
  licentie erbij: op elke pagina van de site die OpenF1 noemt, in llms.txt, in
  de README en in de app onder Profiel (`test/openf1-licentie.test.mjs`). Wat we
  zelf uit hun data maken (de racecijfers op de racepagina's en in
  `site/data`) valt onder dezelfde licentie; de README zegt dat erbij.

Zie §11.

Wat de site en de app over geld zeggen, staat sinds 1 november overal
hetzelfde: meespelen is en blijft gratis, zonder advertenties; alles voor een
poule met vrienden zit erin; voor grote poules en bedrijven komen er later
extra's tegen betaling. Geen prijs zolang betalen niet live staat, en geen
belofte dat elke functie voor iedereen gratis is of dat het dat altijd blijft;
`test/gratis-belofte.test.mjs` zakt als zo'n zin ergens terugkomt.

De kolommen `pools.inleg`, `pools.betaallink` en `pool_members.betaald` worden
door `schema.sql` actief verwijderd. Dat is onomkeerbaar en met opzet: je wilt
die gegevens niet laten staan.

---

## 11. Waar de uitslagen vandaan komen

Alles komt uit OpenF1, opgehaald door `scripts/sync.mjs` op een GitHub-runner,
elk uur. Niemand hoeft iets in te voeren.

| Wat | Waar het vandaan komt |
|---|---|
| Kalender en deadlines | `sessions` |
| Deelnemerslijst met teamkleuren | `drivers` |
| Top 10 kwalificatie, sprint en race | `session_result` |
| Snelste ronde | `laps`, de kortste `lap_duration` |
| Snelste pitstop | `pit`, de kortste `pit_duration` |
| Safety cars | `race_control` |
| Rode vlag | `race_control` |
| Top 10 van de vrije trainingen (sinds 1 november) | `session_result` |

**Sprintweekenden.** Zes weekenden per seizoen hebben een derde sessie. De
sync herkent hem aan `session_name = 'Sprint'` en vult `deadline_sprint` en
`sprint_result`; een weekend zonder sprint houdt die kolommen leeg en krijgt
in de app geen sprint-tab. De sprint gaat vóór de kwalificatie: de
sprintkwalificatie ligt op vrijdag en de sprint zaterdagochtend, de gewone
kwalificatie is zaterdag daarná. In de kalender zie je dat aan de merktekens:
`S Q R` in plaats van `Q R`.

**De sprint telt voor halve punten.** Dezelfde top 10, dezelfde 5/3/1 per
plek, maal 0,5 — een perfecte sprint is dus 25 punten en een perfecte race 50.
Een sprint is een derde van een race lang en hoort niet net zo zwaar te wegen
als het weekend zelf. Automatisch invullen sloeg de sprint tot 27 september
2026 over; sindsdien vult hij ook de sprint aan (§6a).

**Wat telt als safety car.** Een virtual safety car telt mee, en dat staat er
in de app bij de vraag ook bij. Dat is een keuze: acht van de veertien races
van 2026 hadden geen énkele echte safety car, en dan is "0" bijna altijd goed
en valt er niets te voorspellen. Een vraag waarvan de spelers de telregel niet
kennen is geen eerlijke vraag, dus die regel hoort op het scherm te staan en
niet alleen hier.

**Wat telt als rode vlag.** Alleen een race die echt stilgelegd wordt. Een
straf voor een "red flag infringement" is er geen — dat gaat over een
overtreding ná afloop.

**Afgelaste races.** Sakhir en Jeddah 2026 zijn niet doorgegaan. Ze staan wel
in de kalender van OpenF1, maar er bestaat geen enkele rij van, dus er komt
nooit een uitslag. Zonder iets te doen bleven ze eeuwig op "wacht op uitslag"
staan, en dat is voor iemand in de poule niet te onderscheiden van een app die
stuk is.

OpenF1 heeft geen veld dat zegt dat een race is afgelast, dus de sync leidt het
af: een race die zeven dagen na de geplande tijd nog steeds een 404 geeft, is
niet doorgegaan. Alleen een 404 telt als bewijs — een 429 betekent dat wíj te
snel vroegen. Zeven dagen is ruim: een echte uitslag staat er binnen een uur.

Zo'n race blijft in de kalender staan, want er kunnen voorspellingen aan
hangen. Hij is alleen niet meer in te vullen, telt niet mee als iets wat je nog
moet doen, en zegt "niet doorgegaan" in plaats van "de uitslag volgt".

**Handmatig invoeren bestaat niet meer.** Dat was een knop onder Poule waarmee
je een ontbrekende uitslag zelf kon invullen. Hij is eruit, en de reden staat
in de tabel zelf: `races` heeft geen `pool_id`. Er is één rij per race per
seizoen, gedeeld door élke poule in de app. Wie daar iets in typte, veranderde
de uitslag voor iedereen die dat seizoen volgde. De app waarschuwde daar ook
voor — *"geldt voor iedereen die dit seizoen volgt"* — maar een waarschuwing is
onder vrienden genoeg en publiek niet: één iemand kan er elke poule mee slopen.

De tabel staat nu op **alleen-lezen** voor `anon` en `authenticated`, met twee
sloten: een RLS-policy die alleen `select` toestaat, én een `revoke` van
`insert, update, delete` op tabelniveau. Schrijven doet alleen de sync, en die
draait op een GitHub-runner met de `service_role` key — die gaat langs allebei.

Wat er al met de hand ingevoerd was blijft staan en blijft gemarkeerd als
handmatig; de sync corrigeert dat niet, want die vult alleen wat leeg is.

Een uitslag wint nog steeds van de vlag: staat er een uitslag, dan telt een
race die als afgelast gemarkeerd stond gewoon weer mee. Alleen komt die uitslag
nu altijd van de sync.

**Als een uitslag niet binnenkomt**: draai de verkenner (Actions → *OpenF1
verkennen*), eventueel met een `session_key`. Die laat zien of OpenF1 de race
niet heeft (404) of dat we te snel vroegen (429). Dat verschil is belangrijk —
een 429 lost zichzelf op, een 404 niet. Met **start** aan zet hij voor elke race
sinds 2023 de snelste in de kwalificatie naast wie er van pole startte.

**Een 401 rond een sessie.** Tijdens een sessie, van een half uur voor de
start tot een half uur na het einde, is OpenF1 alleen open voor betalende
accounts; de rest krijgt 401. Dat gaat vanzelf over, en de volgende run haalt
alles op. Op vrijdag, zaterdag en zondag (UTC) blijven de sync en de
racepagina's (workflow "Circuitcijfers") daarom groen bij een 401, met een
regel in de log. De sync slaat dan alleen de kalender over, de racepagina's
en de circuitcijfers schrijven niets weg. Een 401 op een andere dag laat de
run wel zakken: dan is er iets anders aan de hand, bijvoorbeeld dat OpenF1
voortaan altijd een account wil. Zie je dat, zeg het tegen Claude Code.

**De app zegt het zelf.** Staat er een race een week na zijn deadline nog
zonder uitslag en zonder streep, dan verschijnt er onder de seizoensvragen op
de standpagina een amberen regel met zijn naam erin:

> Kuala Lumpur heeft geen uitslag en is niet afgelast. Zolang dat zo blijft kan
> het seizoen niet afgerond worden en blijven deze vragen ongescoord.

Iedereen in de poule ziet die, want het gaat om ieders punten. De poulebaas is
degene die hem oplost — zie hieronder.

**Blijft het seizoen ergens op hangen?** De seizoensvragen worden pas gescoord
als élke race een race-uitslag heeft of afgelast is. Blijft er één race hangen
(wel gereden volgens de kalender, geen race-uitslag, niet afgelast), dan
leveren die 150 punten nooit iets op, blijft "Begin aan het volgende seizoen"
grijs en schuift de poule ook niet vanzelf door.

Onderaan `schema.sql` staan daarom drie regels die dat nu al laten zien. Ze
gaan over het seizoen dat nu speelt: tot de finale dit jaar, daarna het
volgende. Een race die blijft hangen houdt de tabel bij het oude jaar, zodat
hij niet uit beeld verdwijnt zodra de nieuwe kalender er is.

```
afgelaste races                                        | 2
seizoen 2026 rond                                      | nog 8 te gaan
blijven hangen (deadline > week geleden, geen race-uitslag) | 0
```

Die laatste hoort **nul** te zijn. Staat er iets anders, dan noemt hij de races
bij naam:

```
blijven hangen (deadline > week geleden, geen race-uitslag) | 1: Kuala Lumpur (ronde 19)
```

De sync zet een race die OpenF1 een week na de deadline nog steeds niet heeft
zelf op afgelast — maar alleen als OpenF1 er een harde **404** op geeft. Krijgt
hij een lege uitslag terug (dus wél een record, geen resultaten), dan telt dat
niet als bewijs en blijft de race staan. Dat is precies het geval waarin je zelf
moet ingrijpen: draai `scripts/verkennen.mjs` op die race om te zien wat OpenF1
zegt, en zet hem daarna met de hand op afgelast:

```sql
update public.races set afgelast = true where season = 2026 and round = 19;
```

**Een race die er halverwege bij komt.** In 2026 werd Bahrein in april
afgelast en in oktober verplaatst naar Sepang: "FORMULA 1 GULF AIR BAHRAIN
GRAND PRIX IN MALAYSIA 2026", Kuala Lumpur, 4 oktober, tussen Baku en Marina
Bay. Tot 26 september hield de sync die race voor een testrecord (zijn
`meeting_key` 1308 viel buiten de volgorde van het seizoen, zoals bij elke race
die later wordt toegevoegd) en liet hem weg. Dat filter is weg: wat OpenF1 als
race heeft, gaat erin.

Zo'n race komt op zijn plek in de rondes, niet als laatste: de rijen erachter
schuiven eerst per id een ronde op, van achter naar voren, en pas dan schrijft
de sync de kalender weg. Een rij verhuist zo mét zijn voorspellingen. De log
van de sync en het logboek in het beheer zeggen het, bijvoorbeeld "Kuala Lumpur
(ronde 18) ertussen gezet; 7 races een ronde opgeschoven (Marina Bay 18→19,
…)". Zie `rondeIndeling()` in `scripts/uitslagen.mjs`.

De rondenummers in de app lopen daardoor niet gelijk met de officiële
nummering van de FIA: de afgelaste races blijven als doorgestreepte ronde
staan. Voor de stand maakt dat niets uit, die rekent alleen op de volgorde.

Heeft OpenF1 bij zo'n race nog geen coureurs (bij Kuala Lumpur een week van
tevoren nog een 404), dan krijgt hij voorlopig de deelnemerslijst van de race
ervoor, anders kan niemand invullen. Zodra OpenF1 de echte lijst heeft,
vervangt de gewone verversing hem (`voorlopigeLijst()`).

De kalender wordt één keer per dag opnieuw opgehaald (de run van 04:23 UTC, als
GitHub hem aflevert). Wil je niet wachten: Actions → Uitslagen synchroniseren →
Run workflow, met "Ook de kalender opnieuw ophalen" aangevinkt.

Er zit een rem op: wijst die regel meer dan een kwart van de kalender aan, dan
gebeurt er niets. Dan is niet de kalender raar maar de regel niet van
toepassing, en dan is niets doen beter dan een seizoen weggooien.

Nakijken kan met Actions → *OpenF1 verkennen* → *De kalender nakijken op races
die er niet in horen*.

**De deelnemerslijst wordt bijgewerkt.** Die werd vroeger één keer opgehaald,
bij de kwalificatie, en daarna nooit meer. Viel er daarna een coureur uit en
kwam er een reserve, dan zag je dat nergens — en de teamgenoot-duels werden dan
ook nog op de verkeerde paren gescoord. Nu geldt: zolang het weekend nog niet
gereden is wordt de lijst ververst, en op het moment dat de race-uitslag
binnenkomt wordt hij één keer uit de rácesessie gehaald. Dat is de enige lijst
die zegt wie er echt gereden heeft.

En er zit een reparatie in: staat er in een race-uitslag een coureur die niet
in onze deelnemerslijst voorkomt, dan is die lijst aantoonbaar verouderd —
niemand finisht een race zonder aan de start te staan — en wordt hij alsnog
opgehaald. Zo herstelde Monza zich: daar stond Hadjar in de lijst terwijl hij
dit seizoen bij OpenF1 nergens voorkomt, Lawson bij het verkeerde team, en
Tsunoda helemaal niet, terwijl die de race uitreed. Van alle 25 races was dat
de enige met een afwijking.

Let op wat dit niet kan: **een wissel die OpenF1 zelf niet registreert, kan de
app ook niet laten zien.** Voor Monza 2026 geeft OpenF1 voor de kwalificatie en
de race exact dezelfde 22 coureurs met dezelfde teams — daar zat het probleem
dus niet, de opgeslagen lijst was al verouderd voordat het weekend begon. Of dat klopt is met
Actions → *Klopt de stand?* na te kijken; die draait ook
`scripts/controle-coureurs.mjs`, dat per race naast elkaar zet wat er in de
database staat en wat OpenF1 er nu over zegt.

**De vrije trainingen** (sinds 1 november). De sync zet per weekend het
rooster van de vrije trainingen in `races.vrije_trainingen` (naam, sessie,
begin en einde), en een half uur na het einde van een training de top 10 zoals
OpenF1 hem geeft: plek, nummer, code en naam. Alleen de sync schrijft die
kolom, met de service_role key; de app leest hem, voor de tegel op het
invulscherm (§2, Races) en de melding op vrijdagavond (§11c). Een 401 tijdens
een sessie of een 404 omdat de uitslag er nog niet is, slaat hij over: de
volgende run probeert het opnieuw. Is de race gereden, dan haalt hij de
trainingen niet meer op. De regels staan in `scripts/vrijetrainingen.mjs`. De
site haalt dezelfde top 10 apart op voor de racepagina's
(`scripts/racedata.mjs`), maar alleen voor de races met een pagina.

**De racepagina** (sinds 1 november). Welke race een pagina op de site heeft,
zet de sync in `races.pagina`: het laatste stuk van de url, zoals
`sao-paulo`. Hij leest daarvoor `site/data/races-<jaar>.json` en kijkt of
`races/<jaar>/<pagina>/index.html` echt in de repo staat
(`scripts/racepagina.mjs`). De app maakt er per taal de link van, met de map
uit `site/races.mjs` (`/en/races/`, `/de/rennen/` enzovoort). Leeg is geen
pagina: dan wijst een link naar de voorpagina in de taal van de speler.

---

## 11b. De deadlines in je agenda

Onder **Poule** staat "deadlines in je agenda": één keer abonneren, en elke
kwalificatie en race staat in je eigen agenda met de melding die je daar zelf
instelt.

Het bestand is `kalender.ics` naast `index.html`, en de sync schrijft het bij
elke run — maar alleen als er echt iets veranderd is. Verschuift een sessie,
dan past de sync het aan en volgt de agenda van iedere abonnee vanzelf.

Waarom dit en geen mail: een mailleverancier met een sleutel is er niet, en er
komt van alles bij kijken dat niets met een poule te maken heeft — afmelden,
bounces, niet in de spammap belanden. Dit vraagt om niets, en het bestand is
voor iedereen hetzelfde — er gaat dus ook geen enkel gegeven van een speler
naartoe.

Sinds §11c kan het ook met een pushmelding, en die kan wél zeggen "jij hebt nog
niets ingevuld". Dit blijft ernaast staan: het werkt zonder meldingsrecht,
zonder sleutels en zonder dat er ergens een lijst met toestellen ligt.

Wees eerlijk over wat het niet kan: een agenda-item geldt voor iedereen en kan
dus niet zeggen "jij hebt nog niets ingevuld". Het bereikt je wél, en dat is
precies wat de app tot nu toe niet deed.

Sinds 1 november wijst de url van elk item naar de racepagina van die GP op
de site (met `?ref=kalender`), want daar staan de sessietijden en de vrije
trainingen. De link naar de app staat in de beschrijving. Heeft een GP geen
racepagina, dan wijst de url naar de app, zoals eerst.

Twee dingen om te weten:

- **Elk item heeft een melding een uur van tevoren** (`VALARM`, stond op twee
  uur). Een iPhone of Mac haalt meldingen standaard uit een abonnement: zet bij
  het abonneren het weghalen van meldingen uit, of later in de instellingen bij
  de geabonneerde agenda's. De app zegt dat onder de knop. Google Agenda neemt
  de melding nooit over. Daarom leunt niets erop; de pushmelding van §11c is er
  ook nog.
- **Het bestand in de repo is leeg tot de eerste sync draait.** Dat is een
  geldige agenda; hij vult zichzelf binnen het uur.

---

## 11c. Een seintje op je telefoon

Onder **Profiel** staat "herinneringen": zet je dat aan, dan krijgt dat toestel
een melding als een deadline nadert en jij nog niets hebt ingevuld. Sinds 1
november ook een als de uitslag binnen is, en een op vrijdagavond na de vrije
training (zie hieronder). Elke soort zet je daar apart aan of uit. Anders dan
de agenda hierboven kan dit wél naar jou persoonlijk kijken.

De regel, en vooral wat hij niet doet:

- Hooguit **één melding per toestel per ronde**, over de sessie die het eerst
  dichtgaat.
- Alleen binnen **drie uur** voor de deadline.
- Alleen als jouw poule die vraag stelt en jij er **nog niets** op hebt
  ingevuld. Wie invult krijgt niets.
- Dezelfde melding komt **niet twee keer**: de sync onthoudt per toestel wat er
  het laatst gestuurd is.
- Op een **iPhone** werkt het alleen als Predict the Race op je beginscherm staat,
  vanaf iOS 16.4. Dat is een regel van iOS, niet van de app. In Safari staat de
  knop er wel; een tik legt uit dat hij eerst op het beginscherm moet.
- De melding komt **in de taal van dat toestel**: dezelfde taal waarin je de
  app gebruikte toen je hem aanzette. Wissel je later van taal, dan gaat de
  melding mee. Zie §11e.

### Een seintje als de uitslag binnen is (sinds 1 november)

Danny: "zou ik graag een notificatie willen als de resultaten bekend zijn".
Wie meldingen aan heeft, krijgt zodra de uitslag van een sessie er is
"Mexico City: uitslag kwalificatie binnen", met "Bekijk je punten en de stand."
Een tik opent de app. Zijn de cijfers over alle spelers er (§11f), dan staat
er eerst "Je top 10: beter dan 73% van alle spelers." bij, voor wie zelf een
top 10 invulde.

- **Eén per toestel per sessie**: de sync onthoudt het in de kolom
  `uitslag_laatst` van `push_abonnementen`, los van `laatst` (de
  herinneringen).
- Over de **laatste** sessie met een uitslag, en alleen binnen **een dag** na
  het begin ervan. Komen er twee tegelijk binnen (de sprint en de
  kwalificatie), dan één melding, over de laatste.
- Ook een uitslag die je in het beheer met de hand invult, gaat zo mee bij de
  volgende sync.
- Alleen voor poules die op die sessie iets spelen (de top 10 of een losse
  vraag die eraan hangt). Of je zelf iets invulde maakt niet uit.
- Niet bij een afgelaste race. In de taal van het toestel, net als de
  herinneringen.

De regel staat in `scripts/uitslagmeldingen.mjs`, het versturen in
`scripts/sync.mjs`, direct na de herinneringen. Zonder de kolom (een database
waar `schema.sql` nog niet opnieuw op draaide) stuurt de sync niets en zegt
hij dat in de log. Wie ze niet wil, haalt onder Profiel het vinkje "de uitslag
binnen is" weg (zie "Per soort aan of uit" hieronder).

**Wat het kost: niets.** Een melding gaat van de sync (GitHub Actions, gratis
voor een openbare repo) of de functie `tik` (Supabase, ruim binnen het gratis
deel) naar de pushdienst van het toestel: Apple, Google of Mozilla. Die
rekenen niets per melding. Er zit geen betaalde dienst tussen.

### Een seintje op vrijdagavond, na de vrije training (sinds 1 november)

Danny: spelers komen alleen naar de app om in te vullen en de uitslag te zien.
Vrijdag is de stilste dag (25 van de 476 app-bezoeken in de laatste dertig
dagen, tegen 116 op zaterdag en 102 op zondag). Daarom één melding op
vrijdagavond: "VT2 is binnen: Norris was het snelst", met "Je top 10 kan nog
tot zaterdag 16:00." Een tik opent de app, en op het invulscherm staat dan de
top 10 van die training naast die van jou (§2, Races).

- Na **VT2**; op een sprintweekend na **VT1**, want daar is er maar één en
  sluit de sprint al op zaterdag.
- **Ook voor wie al ingevuld heeft**: juist die kan nog schuiven.
- **Hooguit één per toestel per weekend**: de sync onthoudt het in de kolom
  `training_laatst` van `push_abonnementen`.
- Alleen als jouw poule dat weekend nog een top 10 open heeft, met **minstens
  een uur** te gaan. De deadline in de melding is die van de eerste top 10
  die jouw poule speelt (sprint, kwalificatie of race). Korter dan een uur en
  de gewone herinnering neemt het over.
- De tijd staat er **in de tijdzone van het toestel**: de app zet die erbij als
  je meldingen aanzet (kolom `tijdzone`). Zonder tijdzone (een toestel dat
  meldingen aanzette voor 1 november en de app sindsdien niet opende) noemt
  hij de sessie: "Je top 10 kan nog tot de start van de kwalificatie."
- Wanneer hij komt: een half uur na het einde van de training staat de top 10
  bij OpenF1. De wekker (zie "Op tijd" hieronder) start de sync dan, en daarna
  elk half uur nog eens, tot vier uur na het einde. Niet bij een afgelaste
  race. In de taal van het toestel.

De regel staat in `scripts/trainingmeldingen.mjs`, het ophalen van de top 10 in
`scripts/vrijetrainingen.mjs` (zie §11, "De vrije trainingen"), het versturen
in `scripts/sync.mjs`, na de uitslagmeldingen. Zonder de kolom
`training_laatst` (een database waar `schema.sql` nog niet opnieuw op draaide)
stuurt de sync niets en zegt hij dat in de log.

### Per soort aan of uit (sinds 1 november)

Staan meldingen aan, dan staan onder Profiel, onder "een seintje als", drie
vinkjes: "een deadline nadert en je nog niets hebt ingevuld", "de uitslag
binnen is" en "de vrije training binnen is, op vrijdagavond". Ze staan
standaard aan, ook voor wie meldingen al aan had voor deze soorten bestonden:
de kolommen `meld_deadline`, `meld_uitslag` en `meld_training` van
`push_abonnementen` beginnen op `true`. Uitzetten is één tik, en geldt voor
dat toestel. **Zet meldingen uit** eronder blijft alles in één keer uitzetten.

De sync slaat een toestel over als de kolom van die soort op `false` staat
(de herinneringen in `scripts/sync.mjs`, de uitslag in
`scripts/uitslagmeldingen.mjs`, de training in `scripts/trainingmeldingen.mjs`).
De Testmelding (hieronder) kijkt er niet naar: die stuur je zelf.

### Waar de app erom vraagt (sinds 26 oktober)

Alleen onder Profiel was te stil: bijna niemand wist dat het kon. Nu vraagt de
app het op drie momenten, en nooit met de vraag van de browser zelf voordat
iemand op een knop tikt (een browser onthoudt een weigering voorgoed).

- **In de rondleiding** voor een nieuwe speler, als laatste stap: "Mis geen
  deadline", met een knop om ze aan te zetten en Nu niet. Alleen als dit
  toestel het nu kan vragen. Een iPhone in Safari kan dat niet; daar zegt de
  beginscherm-stap dat het in de app op het beginscherm wel kan.
- **Na een gemiste race** een kaart bovenaan de races: "vergeten in te vullen?
  Bij Austin koos de app willekeurig voor je". Alleen als de app in de laatste
  race een top 10 voor je invulde, alleen als je eerder in die poule wel zelf
  iets invulde (wie net meedoet is niets vergeten), en alleen als meldingen op
  dat toestel uit staan en het kan. Nu niet houdt de kaart weg tot de volgende
  gemiste race. In Safari op een iPhone wijst de kaart naar de stappen voor het
  beginscherm.
- **In de app op het beginscherm**, zolang meldingen daar uit staan: "Nu
  Predict the Race op je beginscherm staat, kan hij je een seintje geven". Nu
  niet haalt hem daar voorgoed weg.

Hoeveel spelers meldingen aan hebben staat in het beheer, op de tegel
**Meldingen aan**: het aantal spelers, hun deel van alle spelers, en hoeveel
toestellen er de laatste zeven dagen bij kwamen. Zo zie je of het vragen iets
doet.

### Inrichten (gedaan op 18 oktober 2026)

De publieke sleutel staat sinds 18 oktober in `app/index.html`, dus de app
biedt het aan. De sync stuurt pas iets als de privésleutel als secret
klaarstaat. Ontbreekt die, dan klaagt er niets, maar komt er ook niets.

Wat er nodig is:

1. Secret `VAPID_PRIVE`: de privéhelft van het paar. Die staat nergens in de
   repo; Danny heeft hem. Sinds 26 oktober zet de sync hem ook versleuteld in
   de Vault van Supabase, voor de tik (§19, Iemand aantikken).
2. Secret `PUSH_CONTACT`: `mailto:contact@predicttherace.com`.

Hoe dat paar ooit gemaakt is, en hoe je een nieuw maakt:

```
node scripts/push-sleutels.mjs
```

Dat script drukt een vers paar af en zegt waar de twee helften heen moeten:

1. De **publieke** helft in `index.html`, bij `VAPID_PUBLIEK` bovenaan. Die is
   met opzet openbaar, net als de anon key.
2. De **privé**-helft als repository-secret `VAPID_PRIVE` in GitHub →
   Settings → Secrets and variables → Actions. Nergens anders: wie hem heeft
   kan meldingen namens deze app sturen.
3. En een secret `PUSH_CONTACT` met een mailadres dat je leest, hier
   `mailto:contact@predicttherace.com`. Pushdiensten willen weten wie de
   afzender is, en gebruiken dat adres als er iets mis is met je verkeer.

### Uitproberen zonder op een deadline te wachten

Actions, **Testmelding**, Run workflow. Vul de naam van een speler in zoals
hij in de poule staat (hoofdletters maken niet uit). Alle toestellen waar die
speler meldingen aan heeft, krijgen binnen een minuut "Testmelding van
Predict the Race", in de taal van dat toestel. Een echte herinnering komt
daarna gewoon nog; de testmelding telt niet mee.

- Heten twee spelers met meldingen aan zo (in verschillende poules, met een
  ander account), dan stuurt hij niets en vraagt hij om de **poulecode** erbij.
- Rood met "Geen enkel toestel bereikt": de privésleutel past niet bij de
  publieke in `index.html`, of het abonnement is verlopen (dan is het meteen
  opgeruimd; zet meldingen opnieuw aan).
- De log is openbaar, net als de repo. De naam die je invult staat erin; het
  script zet er geen endpoints, poulecodes of poulenamen bij.

### Op tijd, ook al slaat GitHub runs over

De cron van de sync staat op elk kwartier, maar GitHub draait hem bij deze
repo ongeveer eens per vier uur, met gaten tot acht uur (nageteld over de
eerste helft van oktober 2026). Een venster van drie uur valt daar vaker
tussendoor dan niet. Daarom zet de sync een **wekker**: gaat er binnen twaalf
uur een herinneringsvenster open, dan start hij `wekker.yml`, die slaapt tot
tien minuten nadat het venster opengaat en dan de sync start. Een run die zo
gestart wordt, wacht niet in de trage rij van geplande runs.

Er loopt hoogstens één wekker tegelijk; een nieuwere vervangt de oude, en de
sync kiest steeds het vroegste moment. In het Actions-tabblad zie je hem als
"Wekker voor herinneringen en uitslagen", soms uren "bezig": dat is slapen, en
dat kost niets in een openbare repo. Voor de herinneringen gaat de wekker
alleen als er minstens één toestel meldingen aan heeft; sinds 21 oktober zet
de sync hem ook altijd voor een uitslag die op te halen is (§20, Bewaking), en
sinds 1 november voor een vrije training die net gereden is (35 minuten na
het einde, daarna elk half uur, tot vier uur na het einde).

Sleutel kwijt? Maak een nieuw paar. Alle bestaande abonnementen vervallen dan —
iedereen moet opnieuw op "Zet meldingen aan" tikken — maar er gaat niets anders
verloren.

### Wat er van je opgeslagen wordt

Eén rij per toestel in `push_abonnementen`: het adres dat de pushdienst uitdeelt
en twee sleutels van dat toestel, plus in welke taal de melding moet, welke
soorten je wilt, en (sinds 1 november) de tijdzone van het toestel, zoals
"Europe/Amsterdam", voor de tijd in de melding op vrijdagavond. Geen
mailadres, geen naam. Die rij is alleen voor jou leesbaar (en voor de sync), en
verdwijnt zodra je meldingen uitzet, je speler weggaat of de pushdienst zegt
dat het abonnement niet meer bestaat.

Die taal staat er omdat een melding niet uit je browser komt maar uit de sync,
en die draait in een GitHub-runner zonder browser. Hij kan dus nergens anders
kijken. Per toestel en niet per speler: je telefoon op Engels en je laptop op
Nederlands is een gewoon geval.

### De service worker

Meldingen ontvangen kan alleen met een service worker, en dat is precies de
reden dat de app er lang geen had: een worker die verzoeken onderschept kan een
oude versie of een oude stand tonen terwijl je denkt dat het klopt. `sw.js`
heeft daarom **geen `fetch`-handler en cachet niets**. Hij toont een melding en
brengt je naar de app als je erop tikt, meer niet. `test/meldingen.test.mjs`
controleert dat ook echt: staat er ooit een fetch-handler in, dan zakt de test.

---

## 11d. Je seizoen delen buiten de poule

Onder **Profiel** staat "je seizoen delen". Zet je dat aan, dan krijg je een
link naar een pagina met jouw cijfers: je punten, je plek, hoeveel races er
gereden zijn, je beste weekend, en hoe vaak je een coureur precies goed zette.

**Wat er níét op staat:** de naam van je poule, wie er meedoen, wat iemand
heeft ingevuld, of de poulecode. Er staat "1e van 6" — niet wie die vijf
anderen zijn. Wie de link opent kan van daaruit ook nergens je poule in; de
enige knop is "Zelf een poule beginnen".

Drie dingen om te weten:

- **De link is van jou.** Ook je medespelers kunnen hem niet opzoeken; de
  database geeft die kolom niet vrij. Deel je hem, dan kan iedereen met die
  link de pagina zien, dus deel hem zoals je een foto deelt.
- **De pagina is zo vers als jouw laatste bezoek.** Hij wordt bijgewerkt als jij
  de app opent en er iets veranderd is. De datum staat er onderaan bij.
- **Weghalen is echt weghalen.** "Haal de pagina weg" wist de code en de
  cijfers; de link geeft daarna "deze pagina bestaat niet". Een nieuwe pagina
  krijgt een nieuwe code, dus de oude link komt nooit meer ergens uit.

---

## 11e. De taal van de app

De app spreekt zeven talen: Nederlands, Engels, Duits, Frans, Spaans,
Italiaans en Portugees (het Braziliaanse, net als de site). Welke je krijgt
bepaalt de app zelf zolang jij niets kiest: de eerste taal uit de instellingen
van je telefoon of browser die de app kent. Kent hij er geen, dan Engels.

Wil je iets anders, dan zijn er twee plekken:

- **Op het beginscherm** staat rechtsboven een klein knopje met de taal van nu
  (`NL`, `EN`, `DE`...). Tik erop en er klapt een lijstje open met alle zeven,
  elk in zijn eigen taal.
- **In de app** staat het onder **Profiel**, bij "taal", als zeven knoppen. Dat
  is de plek die je nodig hebt zodra je eenmaal in een poule zit, want dat
  beginscherm zie je dan niet meer.

Nederlands en Engels zitten in de app zelf. De andere vijf staan elk in een
eigen bestand (`app/talen/`) dat de app pas ophaalt als iemand die taal kiest.
Lukt dat ophalen niet, dan blijft alles in de vorige taal (bij het openen:
Engels) met een regel waarom.

Je keuze staat op dít toestel. Op je telefoon en je laptop kies je dus apart,
net als bij het lijstje met je andere poules.

Wat wél meeverandert naast de tekst: de datums ("za 14:00" wordt "Sat 14:00"
of "Sa., 14:00"), de aftelklok ("3d 4u" wordt "3d 4h"), het decimaalteken
(×1,8 wordt in het Engels ×1.8) en hoe een plek geschreven wordt (4e, 4th, 4.,
4e, 4.º, 4º). De Engelse notatie is de Britse, dus de klok blijft op 24 uur.
Ook de herinneringen komen in de taal van het toestel. De mails van Supabase
niet: die hebben één sjabloon voor iedereen (zie §5b).

Wat niet meevertaalt: de namen die uit de database komen. De poulenaam die
iemand zelf heeft ingetypt blijft staan zoals hij is, en de racenamen komen van
OpenF1 ("Las Vegas" heet in het Nederlands ook Las Vegas).

Wat wél meegaat: de herinneringen op je telefoon. Die worden verstuurd door de
sync en niet door je browser, dus de taal staat bij je abonnement in de
database. Wissel je van taal terwijl de meldingen aanstaan, dan wordt dat
meteen bijgewerkt.

Mist er een vertaling, dan staat die ene zin in het Nederlands tussen het
Engels. Dat is met opzet: de Nederlandse zin is in de code de sleutel waarmee
de Engelse opgezocht wordt, dus een gat levert nooit een lege knop op. Meld het
of vul het aan in `ENGELS` bovenin `index.html`; het is één regel met de
Nederlandse zin en de Engelse ernaast.

---

## 11f. Hoe deed jij het tegen iedereen (sinds 1 november)

Danny: "De sync rekent na elke sessie anonieme cijfers uit over alle poules
... Alleen na de deadline, en pas vanaf 50 spelers uit minstens 5 poules per
sessie; daaronder niets tonen. Nooit per poule, nooit namen of id's."

**Wat er uitgerekend wordt.** Na elke sessie (sprint, kwalificatie, race),
over alle poules samen, alleen op de top 10 (die speelt elke poule):

- de verdeling van de punten: per aantal punten hoeveel spelers, met de
  punten zoals de app ze geeft (de sprint half);
- welk deel van de spelers P1 goed had: de winnaar, of bij de kwalificatie de
  pole;
- welke coureur het vaakst en welke het minst vaak precies op de goede plek
  stond;
- de grootste verrassing: de coureur die het verst onder- of overschat werd
  (waar de spelers hem gemiddeld zetten tegen waar hij eindigde; buiten de
  top 10 telt als plek 11).

En per seizoen de seizoensvragen (kampioen en constructeurs) van het komende
seizoen, voor de pagina hieronder.

**De regels.** Alleen echte voorspellingen: automatisch invullen gebeurt in
de app als hij een poule toont en komt nooit in de database, en een lijst telt
pas met tien verschillende coureurs. Alleen na de deadline. Pas vanaf 50
spelers uit minstens 5 poules; daaronder staat er niets, en een rij die eronder
zakt gaat weg. Nooit per poule, nooit een naam of een id. Dat staat niet alleen
in de sync: de tabel `spelerscijfers` heeft geen kolom voor een poule, een
speler of een account, en de database weigert zelf een rij onder de drempel,
een rij met een uuid erin, en een sessie waarvan de deadline nog niet voorbij
is. Iedereen mag de tabel lezen (net als `races`), alleen de sync schrijft.

**Wanneer.** De sync rekent een sessie na tot een week na de deadline (een
straf achteraf kan de uitslag nog veranderen); daarna ligt alles vast. De
seizoensvragen van 1 december tot de eerste sessie van het seizoen; daarna
blijft de pagina staan zoals de spelers het voor het seizoen voorspelden.

**Waar het staat.**

- In de app, op het uitslagscherm onder je punten: "Je top 10: beter dan 73%
  van alle spelers". Het deel dat lager scoorde, naar beneden afgerond. Niet
  als de app je lijst automatisch invulde, niet als je niemand voorbij was,
  en niet zonder cijfers.
- In de uitslagmelding (§11c), op dezelfde manier.
- Op de racepagina, na het weekend: "Hoe voorspelden de spelers de Grand Prix
  van ...?", met de aantallen, een tabel per sessie ("Zo voorspelden de
  spelers ...") en de verdeling in vijf banden, in zeven talen. De cijfers
  staan ook in de JSON-LD (een Dataset) en in llms.txt, onder "What the players
  predicted": eigen gegevens die nergens anders staan.
- Op de pagina "Wie wordt wereldkampioen in 2027? Zo voorspellen de spelers"
  (`/wie-wordt-wereldkampioen-2027/`, en per taal, zie `KAMPIOEN_TEKST` in
  `site/races.mjs`): per coureur en per team welk deel van de spelers hem
  kiest, met een knop naar de open poule. Eén pagina per seizoen, alleen als
  de kampioensvraag de drempel haalt.

**Hoe het van de database op de site komt.** De sync schrijft na het
uitrekenen `site/data/spelers-<jaar>.json` (alleen als er iets veranderde, met
de namen van de coureurs erbij). Dan maakt `sync.yml` de site opnieuw
(`maak-site.mjs`, met de datum in de sitemap) en legt hij alles vast in één
commit met de agenda. Zo is de kampioenspagina bij elke sync bij.

**Vandaag.** In productie haalt nog geen sessie de drempel: hoogstens 9
lijsten uit 8 poules (ronde 21, Mexico City). Er staat dus nog niets, en dat is
precies de bedoeling. Zodra een sessie 50 spelers uit 5 poules heeft, verschijnt
het vanzelf: in de app, in de melding en op de racepagina.

Nakijken in Supabase: Table Editor, `spelerscijfers`. De code:
`scripts/spelerscijfers.mjs` (de regels, met de puntentelling uit de app
zelf), `spelersCijfers()` en `jouwPlek()` in `scripts/sync.mjs`,
`tegenIedereen()` in de app, `spelersSectie()` en `kampioenPagina()` in
`scripts/racepaginas.mjs`.

---

## 11g. Mail op vrijdagavond en na de race (sinds 3 november)

Danny: "Ik wil dat ze vaker de app openen." Maar 2 van de 16 spelers hebben
meldingen aan, en 9 van de 15 accounts hebben een mailadres. Daarom kan elke
speler met een bevestigd mailadres aan zijn account onder Profiel ("per mail")
mail aanzetten. Hij krijgt dan twee mails per raceweekend:

- **op vrijdagavond**, zodra de top 10 van VT2 (op een sprintweekend VT1)
  binnen is, op hetzelfde moment als de trainingsmelding: die top 10, en per
  poule of hij de eerstvolgende sessie al invulde en tot wanneer het kan (in
  zijn eigen tijdzone);
- **na de race**, zodra de uitslag binnen is: per poule zijn punten van het
  weekend, zijn plek dat weekend en zijn plek in de stand, uitgerekend met de
  rekenkern van de app zelf (met de joker en de eigen vragen). En "beter dan
  p% van alle spelers" als die cijfers er zijn (§11f).

Elke mail heeft onderaan een afmeldlink (die werkt zonder in te loggen, op elk
toestel) en dezelfde link in de kop `List-Unsubscribe`. Uitzetten kan ook
onder Profiel. In zeven talen, in de taal van het toestel waarop de speler het
laatst speelde.

**Wat jij één keer doet: de sleutel van Resend bij de functies zetten.** Tot dan
stuurt de sync niets, en zegt hij in de log: "Mail: nog geen RESEND_API_KEY bij
de functies in Supabase, dus niets verstuurd". De mails gaan via hetzelfde
Resend als de inlogmails (§5b), van `noreply@predicttherace.com`, met
`contact@predicttherace.com` als antwoordadres.

1. Resend: API Keys → Create API key. Naam bijvoorbeeld `functie mail`,
   Permission *Sending access*, Domain `predicttherace.com`. Kopieer de sleutel
   (hij begint met `re_`). Hij is geheim: alleen in Supabase plakken, nooit in
   de code, in GitHub of in een chat.
2. Supabase: Edge Functions → Secrets (of Project Settings → Edge Functions)
   → Add new secret. Naam `RESEND_API_KEY`, waarde de sleutel. Opslaan.
3. Klaar. Wil je het zelf zien: zet onder Profiel mail aan; op vrijdagavond
   na VT2 komt de eerste.

Click tracking en open tracking staan bij Resend uit voor het domein (§5b);
dat beloven we ook in de privacyverklaring. Zet ze dus niet aan.

**Hoe het werkt.** De sync (`scripts/sync.mjs`, `mailMomenten()`) haalt na de
meldingen op wie mail wil (`mail_ontvangers()` in `schema.sql`: alleen accounts
met een bevestigd adres, en zonder dat adres), stelt de mails samen
(`scripts/mailmomenten.mjs`) en stuurt ze in stukken van 50 naar de functie
`mail` (`supabase/functions/mail`). Die zoekt per account het adres op, kijkt
of mail nog aanstaat, en verstuurt via Resend, twee per seconde. Wat er ging,
onthoudt de sync in `training_laatst` en `uitslag_laatst`, zodat niemand een
mail twee keer krijgt. In de log staan alleen aantallen: geen adres, geen
token, geen poulenaam.

**De functie uitrollen** (na een wijziging in `supabase/functions/mail`): via
de MCP van Supabase (`deploy_edge_function`, naam `mail`, verify_jwt aan, met
`index.ts` en `mail-kern.mjs`), of `supabase functions deploy mail`.

Nakijken in Supabase: Table Editor, `mail_abonnementen` (wie, welke taal en
tijdzone, wat hij al kreeg). De mails zelf: Resend → Emails.

---

## 11h. Tijdens en na de race: de kaart van het lopende weekend (sinds 8 november)

Vanaf de start van de race staat bovenaan de Races-tab, boven de volgende race,
een kaart over het weekend dat bezig is. Tijdens de race: "nu bezig", je top 3
voor de race (of dat je niets invulde), en de punten van de kwalificatie tot nu
toe. Zodra de uitslag binnen is: je punten dat weekend, je plek dat weekend en
in de stand, en wie het weekend won. De knop opent de race. De kaart blijft 48
uur na de start staan (`LOPEND_NA_START`), dus tot ongeveer dinsdag, en
staat er dan alleen: de volgende race komt er pas onder als die binnen twee
dagen sluit (`LOPEND_VOORRANG`; Danny, 9 november: "alleen dit scherm").
Daarna is de volgende race weer het eerste wat je ziet, met onderaan de knop
**Uitslag en punten** van de vorige race, zodat je je punten blijft vinden.

Wie de app open laat staan hoeft niets te doen: de klok van de app (elke 30
seconden) tekent de Races-tab opnieuw zodra de kaart weg moet, de volgende
race erbij komt of de uitslag binnen is. De knop naar de vorige uitslag staat
er alleen als de race vlak ervoor een uitslag heeft; blijft die uit, dan wijst
hij niet naar een ouder weekend. In een poule met alleen jij staan op de kaart
je punten van het weekend en je totaal. Een afgelaste race
zonder uitslag geeft geen kaart. Zeven talen.

**Test.** `test/na-de-start.test.mjs`. Gewoon onder deze kaart staat de
weekendkaart van de volgende race (§2), zoals altijd.

**Op het uitslagscherm** (sinds 15 november) staat onder je punten een
drieluik: je plek van dit weekend, en bij de laatst gereden race ook je plek
in de stand en of je steeg, zakte of gelijk bleef. Bij een oudere race alleen
het weekend. Niet in je eentje, en pas als de race gereden is.
`test/uitslag-drieluik.test.mjs`.

## 11i. Het weekendduel (sinds 14 november)

Elk weekend speelt iedereen in de poule tegen één poulegenoot. Wie dat weekend
de meeste punten haalt wint het duel: drie punten in de duelstand, één bij
gelijk. Aan de gewone punten en de gewone stand verandert het niets. Het is
er om doordeweeks iets te hebben om naar te kijken, en omdat ook wie onderaan
staat elk weekend opnieuw begint.

- **Tegen wie.** Geen loting maar een vast schema, iedereen tegen iedereen, op
  het rondenummer. Daardoor is het op elk toestel hetzelfde en hoeft er niets
  opgeslagen te worden. Bij een oneven aantal is er elk weekend één speler
  vrij. Wie er later bij komt, doet mee vanaf het eerstvolgende weekend; een
  gereden weekend verandert niet meer (`poule_ophalen()` geeft daarvoor mee
  sinds wanneer een speler meedoet).
- **Waar je het ziet.** Op de kaart van de volgende race ("weekendduel: jij
  tegen Sanne"), na de race op de uitslagkaart (de punten van allebei en of
  je won), en op de Stand-tab de duelstand met winst, gelijk en verlies.
- **Wanneer niet.** In je eentje is er geen duel. Met z'n tweeën speel je
  elk weekend tegen elkaar en staat er geen aparte duelstand: dat is hetzelfde
  als de onderlinge duels. Leverde geen van beiden iets in, dan is er niet
  gespeeld.

**Het bericht op woensdag** (sinds 15 november; Danny: ja). Een paar dagen
voor het weekend stuurt de sync een seintje en een mail: "Weekendduel: jij
tegen Sanne". Tussen drieënhalve dag en één dag voor de eerste deadline van
het weekend, dus woensdag tot en met vrijdag voor een gewoon weekend, en
alleen overdag (9 tot 21 uur) in de tijdzone van de ontvanger. Eén keer per
weekend. Wie vrij is of alleen in zijn poule zit krijgt niets.

- **Wie het krijgt.** Het seintje: wie meldingen aan heeft en de soort "het
  weekend eraan komt" niet uitzette (dat is dezelfde schakelaar als de vrije
  training). De mail: wie mail aan heeft staan onder Profiel.
- **Geen nieuwe kolom.** Het bericht gebruikt het geheugen van de vrije
  training (`training_laatst`, met de waarde `duel:<race>`). Daardoor gaat
  het duelbericht ook niet meer uit nadat de melding van vrijdag over
  hetzelfde weekend al ging.
- **Hetzelfde schema.** `scripts/weekendduel.mjs` heeft een kopie van
  `duelParen()` uit de app; de test vergelijkt de twee.

**Test.** `test/weekendduel.test.mjs` (de app) en
`test/weekendduel-sync.test.mjs` (de sync).

## 11k. Reacties op elkaars weekend (sinds 16 november)

Op het uitslagscherm, in "De poule", staat onder elke medespeler een plusje.
Een tik laat vijf reacties zien: applaus, in vorm, lachen, verrast en
pijnlijk. Dit is de enige plek in de app met emoji (Danny, 15 november:
"emojis mag"); `test/geen-emoji.test.mjs` laat ze alleen toe op de regel
`REACTIE_EMOJI`.

- **Eén per speler per weekend.** Een andere kiezen wisselt, nog een keer
  tikken op je eigen reactie haalt hem weg. Op jezelf reageren kan niet;
  onder je eigen regel staat wat je kreeg.
- **Geen vrije tekst**, dus niets om te modereren en geen woordfilter nodig.
- **Iedereen in de poule ziet ze**, met een teller. Wie reageerde staat in
  het label (voor de voorlezer en als je de muis erop houdt).
- **Pas na een uitslag.** De reactie hangt aan het weekend, niet aan de
  kwalificatie of de race apart.
- **Database.** De tabel `reacties` (dicht) bewaart de naam van de reactie
  (`klap`, `vuur`, `lach`, `schrik`, `schedel`), niet het teken. Schrijven
  via `reactie_geven()`, lezen via `poule_ophalen()`. Gaat een speler weg,
  dan gaan zijn reacties en de reacties op hem mee. De tabel zit in de
  reservekopie en staat in de privacyverklaring.
- **Geen melding** als iemand op je reageert. Dat kan later, als blijkt dat
  mensen het gebruiken.

**Test.** `test/reacties.test.mjs` (de app) en `test/reacties.test.sql` (de
database).

## 11j. De vraag van de week (gebouwd op 15 november, staat uit)

**Staat uit.** Danny, op de dag dat hij live ging: "ik zie de toegevoegde
waarde niet van die extra vraag". Sindsdien staat er geen strook op de
racekaart, geen stand op de Stand-tab, geen prestatie "Kenner", en noemt het
bericht op woensdag hem niet. De code, de tabel en de functies staan er nog;
een keuze die iemand in die paar uur maakte blijft in de database staan en
doet niets. Weer aanzetten: `WEEKVRAAG_AAN` op `true` in `app/index.html` en
in `scripts/weekendduel.mjs`. De tests draaien de vraag op een kopie van de
app met de schakelaar aan, zodat hij blijft werken. Wat hieronder staat
beschrijft hoe hij werkt als hij aan staat.

Elk weekend één vraag: wie van twee teamgenoten is sneller in de eerste vrije
training? Net als het weekendduel is hij er om doordeweeks iets te doen te
hebben. Hij telt **niet** mee in de gewone stand (Danny: nee); er is een
eigen stand.

- **Welke twee.** De teams met twee coureurs, op naam, en elke ronde het
  volgende team (`weekvraagPaar()` in de app). Zo is de vraag op elk toestel
  dezelfde en hoeft hij nergens opgeslagen te worden.
- **Tot wanneer.** Tot de eerste vrije training begint. Dat moment komt uit
  het trainingsrooster dat de sync in `races.vrije_trainingen` zet
  (`weekvraag_sluit()` in schema.sql). Zonder rooster is er geen vraag.
- **Waar je hem ziet.** Op de kaart van de volgende race, met twee knoppen.
  Nog een keer tikken haalt je keuze weg. Na de start staat er wat je koos;
  is de training binnen, dan staat er wie sneller was en of je gelijk had.
  Dat staat ook op de kaart van het lopende weekend en op de uitslagkaart.
- **De uitkomst.** De sync zet sinds 15 november de hele volgorde van elke
  training erbij (`volgorde`, naast de top 10). Wie eerder in die rij staat
  was sneller. Reed een van de twee niet, dan wint de ander; reden ze geen
  van beiden, dan is er geen uitkomst en telt het weekend niet.
- **De eigen stand.** Op de Stand-tab: hoe vaak iemand gelijk had, van de
  keren dat hij meedeed.
- **Geheim tot de start.** Wat een ander koos krijg je pas te zien als de
  training begonnen is; je eigen keuze altijd (`poule_ophalen()`). De tabel
  `weekvraag_antwoorden` is dicht; kiezen gaat via `weekvraag_kiezen()`, en
  alleen voor je eigen speler.
- **In het bericht op woensdag.** Staat de vraag open, dan noemen het seintje
  en de mail van het weekendduel hem ook.

**Test.** `test/weekvraag.test.mjs` (de app), `test/weekvraag.test.sql` (de
database), en een paar regels in `test/weekendduel-sync.test.mjs` en
`test/trainingmeldingen.test.mjs` (de sync).

## 12. Wat de app van je weet

Onder **Profiel** staat een dichtgeklapt blok "wat de app van je weet". Daarin
staat kort wat er bewaard wordt en hoe je het weer weg krijgt. Sinds er
mailadressen aan accounts kunnen hangen slaat de app een persoonsgegeven op, en
dan hoort dat er te staan.

Wat de verklaring zegt, en waarom het waar is:

- **De naam die je kiest, je voorspellingen en je punten.** Plus een anoniem
  account: een willekeurig nummer.
- **Je mailadres alleen als je het zelf koppelt.** Zonder koppeling staat er
  geen mailadres.
- **Een momentopname van je cijfers als je je seizoen deelt** (§11d): je naam,
  je punten, je plek en je beste weekend. Alleen als je het zelf aanzet, en weg
  zodra je het weer uitzet.
- **Eén regel per toestel als je meldingen aanzet** (§11c): het adres waar de
  pushdienst een melding naartoe kan sturen plus twee sleutels van dat toestel,
  en sinds 1 november ook de taal en de tijdzone van het toestel en welke
  soorten meldingen je wilt. Geen naam, geen mailadres, en weg zodra je ze
  weer uitzet. Die regel staat alleen in de verklaring als de app meldingen ook
  echt kan aanbieden.
- **Cijfers over alle spelers samen** (sinds 1 november, §11f): anoniem, pas
  vanaf 50 spelers uit 5 poules, nooit per poule en zonder namen. Op de site
  onder "Cijfers over alle spelers samen", in de app als eigen alinea.
- **Eén regel per account als je mail aanzet** (sinds 3 november, §11g): dat
  je het wilt, de taal en de tijdzone van je toestel, een willekeurige code
  voor de afmeldlink, en welke mail je al kreeg. Het adres blijft bij je
  account en gaat alleen naar Resend, voor deze twee mails per raceweekend,
  zonder open- of klikmetingen. Weg zodra je afmeldt of mail uitzet. Op de site
  onder "Als je mail aanzet", in de app als eigen alinea ("Mail").
- **De pagina's van de site tellen, zonder cookie** (sinds 1 november, §16):
  per dag per pagina een aantal, en de ref uit de link. Geen IP-adres, geen
  account. Dat staat op de site onder "Tellen"; in de app niet, want de app
  zelf telt zo niets.
- **Geen advertenties, analytics of trackers.** Er zit niets van dien aard in
  `index.html`; dat is te controleren.
- **De lettertypen komen uit de app zelf.** Die stonden eerst bij Google Fonts;
  nu in `lettertypen/` in de repo. Een browsertest controleert dat er geen
  `<link>`, `<script src>` of `<img>` naar een vreemde host in `index.html`
  terugsluipt.
- **Eén ding komt nog van buiten**, en dat staat er ook zo: de supabase-client
  wordt van `esm.sh` geladen, en die ziet daarbij het IP-adres van de bezoeker.
  Ook dat zelf hosten is de laatste stap; zie `OVERDRACHT.md`.
- **En Google, maar alleen als je ervoor kiest.** Log je met Google in, dan weet
  Google dat je deze app gebruikt en krijgt de app je naam en mailadres. Dat
  staat zo in de verklaring. Koppel je niets, of gebruik je een mailadres, dan
  komt Google er niet aan te pas — anders dan bij de lettertypen van vroeger,
  waar het IP van elke bezoeker lekte zonder dat iemand iets koos.

### Twee manieren om weg te gaan

Het verschil is niet cosmetisch, dus het staat ook zo op het scherm:

| | Wat er gebeurt |
| --- | --- |
| **Mijn account verwijderen** | Het account en het mailadres gaan weg. Je spelers blijven in de poule staan met hun naam en punten — ze horen alleen bij niemand meer. De stand van je medespelers blijft kloppen. |
| **Alles verwijderen** | Ook je spelers en al je voorspellingen, in elke poule. Je verdwijnt daarmee uit de stand van anderen. Niet terug te draaien. |

Allebei via `verwijder_mijn_account()` in `schema.sql`: een `security definer`
functie die `auth.uid()` gebruikt, zodat je alleen jezelf kunt verwijderen. Dat
is nodig omdat alleen de `service_role` in `auth.users` mag schrijven, en die
sleutel hoort nooit in de frontend.

Was je poulebaas en kies je "alles", dan raakt de poule zijn eigenaar kwijt in
plaats van te blijven wijzen naar een speler die niet meer bestaat. Daarna mag
elk lid hem beheren, net als de poules van vóór het aanmaakscherm.

### Uitloggen: alleen als er een weg terug is

Onder **Profiel** staat, naast de twee manieren om weg te gaan, ook gewoon
**Uitloggen** — maar alleen als `kanTerugkomen()` waar is, dus als er een
mailadres of Google-account aan hangt. Zonder dat zou uitloggen een val zijn:
je speler blijft aan het oude account hangen (anders dan bij "Mijn account
verwijderen", dat `user_id` expliciet leegmaakt), en zonder gekoppeld account
is er geen inloglink die je daar ooit nog bij terugbrengt. Staat de knop er
niet, dan legt de tekst ernaast uit waarom, en wat je eerst moet doen.

Uitloggen zelf is niet-destructief: `auth.signOut()` maakt alleen de sessie in
deze browser ongeldig, en dit toestel vergeet met welke speler het je
associeerde (dezelfde opruiming als bij accountverwijdering, zie
`vergeetMijOpDitToestel()`). De speler, zijn punten en zijn `user_id` in de
database blijven precies zoals ze waren — de weg terug is "Inloggen met
Google" of "Inloggen met je mailadres" op het beginscherm, niet je naam
opnieuw aanklikken in de spelerslijst (dat geeft nu netjes "hoort bij een
ander toestel", precies zoals bij elk ander toestel dat al bij iemand hoort).

### De verklaring op de site

Sinds 24 september 2026 staat dezelfde verklaring ook als losse pagina op de
site: `predicttherace.com/privacy/` en `/en/privacy/`, gemaakt door
`scripts/maak-site.mjs` uit `site/privacy.mjs`. Voor wie de app nog niet
heeft, voor Google (het inlogscherm vraagt om een privacylink), en elke
landingspagina linkt ernaar. De app linkt er ook naar, onderaan de
verklaring, in de taal van de app.

Verander je iets aan wat de app bewaart of naar wie het gaat, pas dan beide
aan: `privacyBlok()` in de app en `site/privacy.mjs`, en draai
`node scripts/maak-site.mjs`. `test/privacypagina.test.mjs` zakt als de twee
een verschillende dienst noemen.

### Nog één ding om in te vullen

1. ~~**Een contactadres.**~~ Ingevuld: `PRIVACY_CONTACT` in `app/index.html`
   en `CONTACT` in `site/privacy.mjs`, en de test houdt die twee gelijk. Het
   adres is publiek: het staat op de site en in deze openbare repo, dus
   spamfilters krijgen er werk aan. Sinds 5 oktober is het
   `contact@predicttherace.com` in plaats van je eigen Gmail. **Die
   mailbox moet bestaan** (of doorsturen naar je eigen mail): aanmaken bij
   TransIP, onder E-mail beheren. `test/domein.test.mjs` laat een mailadres
   op het domein in de app toe; een link met het domein erin blijft verboden.
   Sinds 8 oktober komen daar ook bugs, ideeën en vragen binnen: bovenaan
   Profiel (direct na de taal) staat een blok **contact** met drie knoppen (Iets werkt niet, Een
   idee of feedback, Een vraag), en op het beginscherm een regel met het
   adres. Elke knop opent een mail met een eigen onderwerp, dus in je
   mailbox zie je meteen wat het is. Een bugmail heeft er al de browser, of
   de app op het beginscherm staat, en de taal in. Het is gewoon mail: geen
   formulier, niets in de database, en je antwoordt vanuit je mailbox.
2. **Waar de database staat.** De verklaring zegt "in een database bij
   Supabase". In welke regio dat is, staat in je Supabase-dashboard
   (Settings → General). Voor Nederlandse gebruikers is dat het vermelden
   waard.

### Als het verwijderen niet werkt

`verwijder_mijn_account()` draait met de rechten van wie hem heeft aangemaakt —
de `postgres`-rol in de SQL editor. De speler krijgt dan "Verwijderen lukt nu
niet. Mail naar …" met het privacyadres; de echte melding staat in de console.
Zegt die "permission denied", dan komt die rol niet aan `auth.users` in jouw
project. De uitweg is dan een Supabase Edge Function met de `service_role` key,
en die sleutel blijft daar — nooit in `index.html`. Zegt hij `PGRST202`, dan
is `schema.sql` nog niet gedraaid.

### Als opslaan een foutcode geeft

Een speler ziet bij een fout in de database alleen: *"Dat lukte niet door een
storing aan onze kant. Probeer het later nog eens; blijft het misgaan, laat het
de beheerder weten. (42703)"*. Geen tabelnamen, geen `schema.sql`: daar kan
een speler niets mee. De code tussen haakjes is voor jou, en de volledige
Engelse melding staat in de console (`database: …`).

| Code | Wat er mis is | Wat je doet |
| --- | --- | --- |
| `42P10` | `answers` mist de unieke sleutel op (pool_id, race_id, member_id, question_id) | `schema.sql` opnieuw draaien |
| `23505` | dubbele voorspellingen | `schema.sql` opnieuw draaien; die ruimt ze op en zet de sleutel goed |
| `42501` | een policy (RLS) weigert het schrijven | `schema.sql` opnieuw draaien. Hoort de speler bij een ander toestel, dan zegt de app dat zelf, in gewone woorden |
| `42P01` | een tabel ontbreekt | `schema.sql` draaien |
| `42703` | een kolom ontbreekt | `schema.sql` draaien |
| `PGRST204` | een kolom ontbreekt volgens PostgREST | `schema.sql` draaien; staat hij er al, dan Settings → API → Reload schema, of een minuut wachten |
| andere | iets anders uit de database | de melding in de console lezen |

Twee soorten meldingen komen wél gewoon op het scherm: een melding die
`schema.sql` zelf voor spelers schrijft (`raise exception 'De race is
gesloten'`, code `P0001`), en geen verbinding ("Geen verbinding. Probeer het
zo nog eens.").

---

## 13. De vier SQL-bestanden, en wanneer je welke pakt

Ze lijken op elkaar en doen heel verschillende dingen. Van onschuldig naar
onomkeerbaar:

| bestand | wat het doet | wanneer |
|---|---|---|
| `diagnose.sql` | leest alleen, wijzigt niets | als je wilt weten hoe de database ervoor staat |
| `schema.sql` | maakt en repareert de structuur | na elke wijziging aan het schema; twee keer draaien mag |
| `leegmaken.sql` | gooit poules, spelers en inzendingen weg, laat de rest staan | een schone start met dezelfde kalender |
| `reset.sql` | sloopt alle tabellen | alleen als `schema.sql` de boel niet meer recht krijgt |

`schema.sql` geeft elke tabel zelf zijn rechten (grant). Sinds 30 oktober
2026 doet Supabase dat niet meer vanzelf voor een nieuwe tabel; zonder grant
zegt de app "permission denied". Daardoor werkt `schema.sql` ook op een nieuw,
leeg project. Komt er een tabel bij, dan hoort de grant er direct onder (een
test bewaakt dat).

### leegmaken.sql: schone start, kalender blijft

Voor "ik wil opnieuw beginnen met de poules". Weg gaan de poules, de spelers,
de antwoorden en de vragenkeuze per poule. Blijven
staan de 24 races met hun deelnemerslijsten en uitslagen, de vragenlijst zelf,
en alle accounts.

Dat laatste is met opzet: een account is niet hetzelfde als een speler. Wie
straks opnieuw inlogt is gewoon weer zichzelf en maakt een nieuwe speler aan.
Wil je ook de accounts weg, dan staat daar onderin het bestand een blok voor
dat je uit het commentaar haalt — inclusief je eigen inlog.

Na afloop hoeft er niets meer: de app werkt meteen, er is niets opnieuw op te
halen, en de eerste die een poule aanmaakt begint met een lege lei. Het bestand
draait in één transactie en eindigt met een controlelijstje waarin links alles
nul hoort te zijn en rechts alles moet staan zoals het stond. Twee keer draaien
is net zo veilig als één keer.

### Waarom dit niet `reset.sql` is

`reset.sql` doet `drop table`. Daarna staat er geen structuur meer, moet
`schema.sql` opnieuw en moet de kalender via de sync opnieuw opgehaald worden —
inclusief alle uitslagen van het seizoen tot nu toe. Dat is een hersteloperatie
voor als er iets stuk is, geen opschoning.


### 13a. Reservekopie

Supabase op het gratis plan maakt geen reservekopie die je zelf kunt
terughalen. Daarom maakt GitHub er elke nacht een (`.github/workflows/reservekopie.yml`,
om 02:41 UTC): alle tabellen uit `public`, ingepakt en versleuteld, bewaard
als bijlage bij de run, 90 dagen lang. Je hebt er dus altijd drie maanden
aan nachten om naar terug te gaan. De code zelf staat in git; dit gaat om
wat spelers invulden.

Niet erin: de accounts zelf (`auth.users`, die zijn via de API niet te lezen).
Wie na een ramp opnieuw inlogt met hetzelfde adres, krijgt een nieuw account;
de speler hangt dan nog aan het oude. Met de SQL uit §7 ("Als een speler aan
het verkeerde account hangt") of door de koppeling leeg te maken en de speler
opnieuw te laten claimen, is dat recht te zetten.

**Eenmalig instellen (anders wordt de run elke nacht rood):**

1. Verzin een wachtwoord van minstens 16 tekens en zet het in je
   wachtwoordmanager. Zonder dit wachtwoord is geen enkele kopie meer open te
   krijgen, ook niet door mij.
2. GitHub, de repo, Settings, Secrets and variables, Actions, New repository
   secret. Naam `RESERVEKOPIE_WACHTWOORD`, waarde: dat wachtwoord.
3. Actions, Reservekopie, Run workflow. Na een minuut staat er onder de run
   een bijlage `reservekopie-...`.

Waarom versleuteld: de repo is openbaar, en een bijlage bij een run kan
iedereen met een GitHub-account downloaden. Zonder het wachtwoord is het
ruis; met een verkeerd wachtwoord, of als er met het bestand geknoeid is,
weigert het script het.

De privacyverklaring (app en site) zegt het ook: alles staat nog hoogstens 90
dagen in zo'n kopie, ook wat iemand verwijdert. Verander je `retention-days`
in de workflow, pas dan die zin aan; `test/privacypagina.test.mjs` zakt tot hij
hetzelfde getal noemt.

**Terugzetten:**

1. Download de bijlage van de nacht vóór het misging en pak de zip uit.
2. `RESERVEKOPIE_WACHTWOORD=... node scripts/reservekopie.mjs open reservekopie-JJJJ-MM-DD.ptrk`.
   Er komen twee bestanden naast: `.json` (alles, leesbaar) en `.sql`.
3. Plak de `.sql` in de SQL Editor van Supabase en draai hem. Hij vult aan:
   wat weg was komt terug, wat er nog staat blijft staan. Moet een tabel
   helemaal terug naar dat moment (er is iets in veranderd dat niet klopt),
   haal hem dan eerst leeg met `delete from public.<tabel>;`. Onderaan zie je
   per tabel hoeveel rijen er nu staan.

Het geopende bestand bevat namen en antwoorden: niet in de repo zetten (de
map `reservekopie/` en `*.ptrk` staan in `.gitignore`) en weggooien als je
klaar bent.

Een tweede kopie buiten GitHub is verstandig voor het geval je GitHub-account
zelf kwijt is: download eens per maand de nieuwste bijlage naar je eigen
schijf. Het bestand is versleuteld, dus een gewone cloudmap mag.

**Main beschermen.** Zet in GitHub onder Settings, Rules, Rulesets een regel
op de standaardbranch met "Restrict deletions" en "Block force pushes".
Dan kan niemand (ook geen AI met schrijfrechten) de geschiedenis van main
overschrijven of de branch weggooien. Gewone pushes, de sync en automerge
blijven werken.

---

## 14. Toegankelijkheid en wat er zonder verbinding gebeurt

**Contrast.** Alle tekstkleuren halen 4.5:1 tegen de achtergrond waar ze echt
op liggen, in allebei de thema's. `test/toegankelijkheid.test.mjs` rekent dat
per element uit en niet per variabele — een kleur kan prima zijn op het paneel
en zakken op een getinte badge. De vlakken en randen (`--groen-vlak`,
`--amber-rand`) zijn achtergronden en hoeven niets te halen.

Let op bij het bijstellen van een kleur: kies de lichtste waarde die de grens
haalt. Donkerder mag, maar dan verdwijnt het verschil tussen `--ink`, `--ink2`
en `--ink3`, en dat verschil is wat de kleine labels laat terugtreden.

**Aanraakvlakken** zijn minstens 44 pixels hoog, de maat die Apple en Google
allebei aanhouden. Het zichtbare vlak mag kleiner zijn dan het aanraakgebied —
zie `.merk .wisselknop`.

**Toetsenbord.** `:focus-visible` geeft een rand van 2 pixels in de
accentkleur. Die slaat aan bij toetsenbordbediening. Eerder stond hier dat een
`.focus()` vanuit script niet meetelt; nagemeten in Chromium klopt dat niet —
een kale `.focus()` geeft de ring wel degelijk. Dat is maar goed ook, want het
focusherstel hieronder leunt erop.

**Niet alles kan even hard schreeuwen.** Groot, condensed en in hoofdletters
is voorbehouden aan wat eruit hoort te springen: de racenaam op de
weekendkaart, de afteller, de puntentotalen, een paginatitel, en de namen op
het podium. Een navigatie-item, een naam in een lijst of een racenaam in de
kalender is géén kop — die staan klein en in gewone schrijfwijze. Zet je iets
nieuws groot, vraag je dan af wat er daardoor stiller moet worden.

**Een afgekapte naam krijgt zijn volledige tekst als tooltip**, en een naam
die past juist niet. Dat wordt gemeten na het tekenen en na een
maatverandering, want of er afgekapt wordt hangt van de breedte af. Geef een
element dat een naam toont dus de klasse `nm` (of `ptitel`), dan gaat dat
vanzelf; een title in het sjabloon zetten werkt niet, want die klopt na het
verslepen van een vensterrand niet meer.

**Labels horen aan hun veld te hangen.** Een `<span class="label">` boven een
invoerveld ziet eruit als een label maar is het niet: gebruik
`<label class="label" for="...">`. Dat kost niets aan opmaak en maakt het woord
ook aanklikbaar. `test/toegankelijk.test.mjs` keurt dit per scherm, dus een
nieuw veld zonder label laat de testen zakken.

**Elk scherm begint bij een h1** en slaat geen koppenniveau over. Dezelfde test
let daarop.

**De focus overleeft een hertekening.** De app vervangt bij elke tik het hele
scherm, dus het element dat de focus had bestaat daarna niet meer. Zonder
ingrijpen valt de focus terug op de body en begint de volgende Tab weer
bovenaan de pagina — na élke handeling. Er wordt daarom een *handvat* onthouden
(het `id` of het eerste gevulde `data-*`-attribuut) en na de hertekening
teruggezocht. Is de knop echt verdwenen, dan gaat de focus naar `.hoofd`, die
daarvoor `tabindex="-1"` heeft. Geef een knop die na een hertekening terug moet
komen dus altijd een `id` of een `data-`attribuut; zonder allebei is hij niet
terug te vinden.

**Schermlezers.** De app vervangt bij elke tik het hele scherm, en daar leest
een schermlezer niets van voor. Meldingen en foutregels gaan daarom óók naar
een onzichtbaar vak buiten `#app` (`#omroep`, `aria-live="polite"`), dat er de
hele tijd staat en alleen van inhoud verandert. Zet dat vak nooit in `#app` en
verberg het nooit met `display:none` of `visibility:hidden` — in beide gevallen
zegt het niets meer. Er is niets aan te roepen vanuit nieuwe code: een
`MutationObserver` kijkt mee met wat er getekend wordt, langs welk pad dan ook.

**Zonder verbinding** krijg je een eigen scherm ("Even geen bereik") en geen
leeg vlak. Dat laatste was wat er gebeurde: de app haalt supabase-js op met een
`await import` op modulenniveau, en als die mislukt stopt het hele script
voordat er ook maar iets getekend is. Er is met opzet geen service worker — een
oude stand tonen alsof hij klopt is erger dan een foutmelding.

**Als een scherm vastloopt** ("Dit scherm liep vast") krijg je te zien wat er
misging, plus twee uitwegen. *Opnieuw proberen* vergeet eerst welk scherm je
open had staan en herlaadt dan — anders komt de app terug op precies het scherm
dat net klapte en gebeurt hetzelfde nog eens. Helpt dat niet, dan vergeet
*Begin op dit toestel opnieuw* alles wat dit toestel van je weet: welke poule,
wie je bent, welke poules je kent. Twee tikken, net als bij "alles wissen".
Je inzendingen staan in de database en niet in dat scherm, dus die raak je niet
kwijt — je wijst na afloop opnieuw je naam aan in de poule. Je taalkeuze blijft
staan.

Gaat er iets mis búíten het tekenen om, dan verschijnt er alleen een balkje
onderaan. Een losse mislukte handeling is geen reden om je uit de app te
gooien; het balkje zegt alleen dat het scherm misschien niet meer klopt, en is
weg te klikken.

---

## 15. Het eigen domein: predicttherace.com

De repo is er klaar voor: de landingspagina, de sitemap en `robots.txt` wijzen
al naar `https://predicttherace.com`, de agenda en de meldingen ook
(`APP_URL` in `scripts/sync.mjs`), en de app zelf noemt geen adres — die leest
het uit de adresbalk. `test/domein.test.mjs` houdt dat zo.

Wat overblijft gebeurt buiten de repo, en **de volgorde telt**: eerst de DNS,
dan GitHub. Zodra je het domein in GitHub opslaat stuurt GitHub elke bezoeker
van `dannydevis.github.io/F1-Poule/` door naar het domein. Wijst de DNS dan nog
nergens heen, dan is de site plat.

### Stap 0: wie straks opnieuw moet inloggen

Voor de browser is een nieuw adres een nieuw toestel. Alles wat de app onthoudt
— welke poule, wie je bent, het anonieme account — staat per adres. Op
`predicttherace.com` begint dus iedereen één keer opnieuw:

- **Wie Google of een mailadres gekoppeld heeft** logt in met dezelfde knop en
  is meteen weer zichzelf.
- **Wie dat niet heeft** kiest zijn naam, maar die hangt nog aan zijn oude,
  anonieme account. Dan moet de poulebaas hem **losmaken** (§7, "Als een
  speler aan het verkeerde account hangt").
- **De poulebaas zelf** moet zeker gekoppeld zijn. Die kan zichzelf niet
  losmaken.

Wie het betreft, in de SQL Editor van Supabase:

```sql
select p.name as poule, m.display_name as speler
from public.pool_members m
join public.pools p on p.id = m.pool_id
join auth.users u on u.id = m.user_id
where u.is_anonymous
order by 1, 2;
```

Vraag die mensen vóór de overstap hun account te koppelen (Profiel → "je
account meenemen"), of spreek af dat de poulebaas ze erna losmaakt.

### Stap 1: de DNS, bij de partij waar je het domein gekocht hebt

Haal eerst weg wat er voor `@` (het kale domein) en `www` al staat aan A-,
AAAA- en CNAME-records: meestal is dat een parkeerpagina van de registrar.
MX- en TXT-records laat je staan. Zet er dan dit neer:

| Type  | Naam  | Waarde                 |
|-------|-------|------------------------|
| A     | `@`   | `185.199.108.153`      |
| A     | `@`   | `185.199.109.153`      |
| A     | `@`   | `185.199.110.153`      |
| A     | `@`   | `185.199.111.153`      |
| AAAA  | `@`   | `2606:50c0:8000::153`  |
| AAAA  | `@`   | `2606:50c0:8001::153`  |
| AAAA  | `@`   | `2606:50c0:8002::153`  |
| AAAA  | `@`   | `2606:50c0:8003::153`  |
| CNAME | `www` | `dannydevis.github.io` |

De vier AAAA-regels (IPv6) mogen ook weg als je registrar moeilijk doet; de A-
regels zijn wat telt. De CNAME is zonder `/F1-Poule` erachter. Zit je domein
bij **Cloudflare**, zet de oranje wolk dan op grijs ("DNS only"), anders kan
GitHub geen certificaat aanvragen.

Of het doorgekomen is zie je op dnschecker.org (zoek `predicttherace.com`, type
A): overal `185.199.108–111.153`. Meestal binnen een uur, soms langer.

### Stap 2: het domein op je naam zetten bij GitHub (aanrader)

github.com → je profielfoto → **Settings** → **Pages** (onder "Code, planning,
and automation") → **Add a domain** → `predicttherace.com`. GitHub geeft je een
TXT-record (naam `_github-pages-challenge-…`, met een code als waarde). Zet dat
bij je registrar neer en klik **Verify**.

Het hoeft niet, maar zonder dit kan iemand anders jouw domein aan zijn eigen
GitHub-site hangen op een moment dat het bij jou even niet gekoppeld is.

### Stap 3: het domein aan de repo koppelen

De repo → **Settings** → **Pages** → **Custom domain**: `predicttherace.com` →
**Save**. Daarna gebeuren er drie dingen:

1. GitHub controleert de DNS. Wacht op het groene "DNS check successful".
2. GitHub zet zelf een bestand `CNAME` in `main`, met het domein erin. Dat is
   het bestand dat `test/domein.test.mjs` naloopt.
3. Vanaf nu gaat `dannydevis.github.io/F1-Poule/…` door naar
   `predicttherace.com/…`, met alles wat erachter stond. Oude uitnodigingen,
   inloglinks en agenda-abonnementen blijven dus werken.

Vink daarna **Enforce HTTPS** aan. Dat vakje blijft grijs tot het certificaat
er is: een paar minuten, uiterlijk een dag.

Komt die `CNAME` niet in `main` (GitHub meldt een fout, of er verschijnt geen
commit), zet hem er dan zelf in via een PR: één regel, `predicttherace.com`.

### Stap 4: Supabase

Authentication → **URL Configuration**:

- **Site URL**: `https://predicttherace.com/app/`
- **Redirect URLs** → Add URL: `https://predicttherace.com/**`

De regels met `dannydevis.github.io` mogen blijven staan tot niemand ze nog
gebruikt; weghalen kan over een paar weken. Zonder de nieuwe regel negeert
Supabase de terugkeerlink die de app meestuurt, en komt iedereen die inlogt
met Google of de mail op de Site URL uit in plaats van in de app.

### Stap 5: Google Cloud

console.cloud.google.com → **Google Auth Platform** → **Clients** → je
webclient:

- **Authorized JavaScript origins**: voeg `https://predicttherace.com` toe.
- **Authorized redirect URIs**: niets aan veranderen. Daar staat
  `https://etifamdwqxjfaeaordlr.supabase.co/auth/v1/callback`, en dat is het
  adres van Supabase, niet van de app.

Onder **Branding**: staat daar een "App home page", zet die op
`https://predicttherace.com` en voeg `predicttherace.com` toe bij
**Authorized domains**.

### Stap 6: nalopen

- `https://predicttherace.com` → de landingspagina, met een slotje.
- `https://www.predicttherace.com` en `http://predicttherace.com` → gaan door
  naar `https://predicttherace.com`.
- `https://dannydevis.github.io/F1-Poule/?code=<poulecode>` → komt uit op
  `https://predicttherace.com/app/?code=<poulecode>` en vraagt wie je bent.
- In de app inloggen met Google → je komt terug in de app, op het nieuwe adres.
- Een inlogmail aanvragen → de link in de mail opent de app op het nieuwe adres.

### Stap 7: de spelers

Eén bericht in de groep is genoeg: de poule staat op predicttherace.com, oude
links werken nog, log één keer opnieuw in met Google of je mail. **Wie de app
op zijn beginscherm heeft** haalt dat pictogram weg en zet hem opnieuw vanaf
`predicttherace.com/app/`: het oude pictogram hoort bij het oude adres en
opent de app voortaan in een browservenster.

### Stap 8: zoekmachines

- **Google Search Console** (search.google.com/search-console) → Add
  property → het linkervak, **Domain** → `predicttherace.com`. Google geeft een
  regel `google-site-verification=…`; die komt bij de registrar als TXT-record
  op `@`, en dan **Verify** (lukt het niet meteen, een kwartier wachten). Daarna
  onder **Sitemaps**: `sitemap.xml`. "Couldn't fetch" in de eerste dagen is
  normaal bij een nieuw domein.
- **Bing Webmaster Tools** (bing.com/webmasters). "Import from Google Search
  Console" vindt een Domain-property **niet** ("we didn't find any sites from
  GSC"): Bing neemt alleen URL-prefix-properties over. Dus handmatig: Add your
  site manually → `https://predicttherace.com/` → **CNAME record**. Bing geeft
  een naam (een code van 32 tekens) met als waarde `verify.bing.com`; die
  CNAME bij de registrar, en dan Verify. Daarna onder **Sitemaps**:
  `https://predicttherace.com/sitemap.xml`. Op Bing leunen ook Copilot en voor
  een deel de zoekfunctie van ChatGPT; onder **AI Performance** zie je
  wanneer de site daar geciteerd wordt.
- **Google Cloud → Branding**: de links naar de privacyverklaring en de
  voorwaarden wezen naar `dannydevis.github.io/F1-Poule/`. Privacy hoort op
  `https://predicttherace.com/privacy/` (de losse pagina, zie §12); het vakje
  voor de voorwaarden is niet verplicht en mag leeg.
- Klein, maar handig: de repo → het tandwieltje bij **About** → Website:
  `https://predicttherace.com`.

### Wat vanzelf gaat

- **De agenda.** `kalender.ics` noemt het adres van de app in elk item. De
  sync schrijft hem bij elke run opnieuw als er iets verschilt, dus de eerste
  run na de koppeling zet het nieuwe adres erin (Actions → Uitslagen
  synchroniseren → Run workflow, als je niet wilt wachten). Wie er al op
  geabonneerd is hoeft niets te doen.
- **Meldingen** (§11c) wijzen naar het adres in `APP_URL` van de sync, dus
  naar predicttherace.com.

---

## 16. Het beheer

Op **predicttherace.com/beheer/** staat een beheerpagina voor wie de hele site
onderhoudt. Hij is los te installeren, net als de app: in Chrome of Edge via het
installeerpictogram in de adresbalk, op een iPhone via Deel → Zet op beginscherm.
Hij heeft een eigen pictogram (de P op licht in plaats van op zwart) en staat dus
niet als tweede app-tegel naast de speler-app.

### Eén keer: het beheer inrichten in de database

Het beheer bestaat pas als `schema.sql` na deze wijziging gedraaid is. Zolang
dat niet zo is, zegt de beheerpagina "Het beheer is nog niet ingericht in de
database" met deze drie stappen erbij (en links):

1. Open `schema.sql` (in de repo, of via de link op die pagina), selecteer
   alles en kopieer het.
2. Open in Supabase de **SQL Editor** (links in het menu, of de link op die
   pagina), plak het en klik op **Run**.
3. Ga terug naar het beheer en tik op **Opnieuw proberen**.

Daarna hoeft dat niet meer, ook niet als je later pas voor het eerst inlogt:
het beheer kijkt bij elke keer inloggen of het account in `site_beheerders`
staat.

### Binnenkomen, op elk toestel

Beheerder ben je als je account in de tabel `site_beheerders` staat. Dat is
de enige bron: er staat geen mailadres in `schema.sql` of in de repo. Jouw
eigen Google-account staat er al in (niet hetzelfde als het publieke
contactadres `contact@predicttherace.com`). Inloggen is op elk toestel
hetzelfde:

1. Ga naar **predicttherace.com/beheer/**.
2. Tik op **Inloggen met Google** en kies je beheerdersaccount.
   (Google vraagt altijd welk account, ook als je op dat toestel met een ander
   account bent ingelogd.)
3. Je bent binnen.

Wat er op de achtergrond gebeurt, en waarom je daar niets voor hoeft te doen:

- **Speel je op dat toestel al in de app**, dan hangt het beheer je
  Google-account aan het account van de app. Je speler blijft van jou, en in de
  app staat daarna onder **Profiel** een knop **Naar het beheer**.
- **Hangt je Google-account al aan een ander toestel** (bijvoorbeeld je
  telefoon, en nu log je in op je pc), dan zegt het beheer dat en log je
  opnieuw met Google in. Dit toestel gebruikt daarna ook in de app dat account,
  met dezelfde poules als op je andere toestel.
- **Log je in met een ander Google-account**, dan zegt het beheer "dat account
  is geen beheerder" met een knop om een ander account te kiezen.
- Onder **Liever met een inloglink per mail** kan het ook met een link naar je
  mail, maar alleen voor een adres dat al een account heeft (het beheer maakt
  zelf geen accounts aan). Op een iPhone of iPad werkt dat niet in het
  geïnstalleerde beheer (de link opent in Safari, en dat is voor iOS een andere
  plek); gebruik daar Google.

**Op je pc of laptop:** open de pagina in Chrome of Edge, log in, en klik
eventueel op het installeerpictogram rechts in de adresbalk. Dan staat het
beheer als eigen venster in je startmenu of dock.

**Op een Android-telefoon of -tablet:** open de pagina in Chrome, log in, en
kies in het menu (⋮) **App installeren** of **Toevoegen aan startscherm**.

**Op een iPhone of iPad:** open de pagina in Safari, tik op Deel (het vierkantje
met het pijltje) → **Zet op beginscherm**, open het beheer vanaf het
beginscherm en log daar in met Google. Log je eerst in Safari in en installeer
je daarna, dan vraagt het geïnstalleerde beheer nog één keer om in te loggen:
iOS geeft een app op het beginscherm een eigen opslag.

De controletabel onderaan `schema.sql` zegt bij **beheerders** hoeveel
accounts beheerder zijn (alleen het aantal, geen adressen). Staat er "GEEN",
dan kan niemand het beheer in: voeg jezelf dan toe met de regel hieronder.

**Een extra beheerder toevoegen.** Die persoon moet eerst een keer ingelogd
zijn (in de app of het beheer, met Google of een mailadres), zodat er een
account is. Daarna één regel in de SQL Editor van Supabase, met het adres van
dat account:

```sql
insert into public.site_beheerders (user_id)
select id from auth.users where lower(email) = lower('iemand@voorbeeld.nl');
```

Weghalen gaat met dezelfde `select` achter
`delete from public.site_beheerders where user_id in (...)`. Het adres staat
zo alleen in de SQL Editor, niet in de repo.

### Wat erop staat

- **Overzicht** — spelers, poules, wie er vandaag en deze week actief was,
  bezoeken, inzendingen, hoeveel accounts gekoppeld zijn; de status van de sync
  (draait / lang niet gedraaid / mislukt, met de fout); en wat aandacht nodig
  heeft: een sessie die al zes uur voorbij is zonder uitslag, of een race die
  binnen vier dagen begint zonder coureurs. Sinds 20 oktober ook de **meest
  gekozen vragenset** (Simpel, Klassiek, Gevorderd of eigen keuze).
- **Poules** — zoeken op naam, code of poulebaas; de naam, omschrijving,
  openbaar en de poulebaas aanpassen; een poule verwijderen (je tikt eerst de
  naam over; spelers, inzendingen en jokers gaan mee). Bij elke poule staat
  welke vragen hij heeft aangevinkt en welke set dat is. Een poule zonder eigen
  keuze (van vóór de vragensets) doet aan alles mee en heet "alle vragen".
- **Spelers** — alle spelers met hun poule, het soort account (Google,
  mailadres, alleen dit toestel, geen) en het mailadres als dat er is. Op
  volgorde van binnenkomst, de nieuwste bovenaan, met onder de naam wanneer
  iemand binnenkwam (sinds 4 oktober; daarvoor op poule en naam). Hernoemen,
  losmaken van het account (voor iemand op een nieuw toestel die niet had
  gekoppeld) en verwijderen, die laatste twee met twee tikken.
- **Data** — het logboek van de sync (elke run: wanneer, gelukt of niet, wat er
  veranderde) en per race welke uitslagen er zijn. **Controleer bij OpenF1**
  vraagt OpenF1 zelf om de uitslag en zet hem naast wat er in de database staat:
  gelijk, of de plekken die verschillen. Dan kun je **de uitslag van OpenF1
  overnemen** (de sync mag hem daarna nog verbeteren) of **leegmaken** (de sync
  haalt hem de volgende ronde opnieuw op), en een race **afgelast** zetten.
  **Sync nu draaien** brengt je naar de knop in GitHub Actions.
- **Statistieken** — bezoeken en actieve spelers per dag (dertig dagen), nieuwe
  spelers per week, hoeveel procent van de spelers per race iets inleverde, en
  wat voor accounts er achter de spelers zitten. Elke grafiek heeft een tabel
  eronder. En **Vragen in de poules**: hoe vaak elke vragenset gekozen is, en
  per vraag in hoeveel poules hij meedoet. De drie sets staan in het beheer
  (`VRAAGSETS`) en in de app (`PRESETS`); `test/beheer.test.mjs` houdt ze gelijk.

### Hoe het veilig blijft

De beheerpagina gebruikt dezelfde publieke anon key als de app. Alles gaat via
functies in `schema.sql` (`beheer_*`) die eerst vragen of je beheerder bent;
wie dat niet is krijgt een fout, ook als hij die functies zelf aanroept. De
tabellen erachter (`site_beheerders`, `sync_runs`, `bezoeken`, `actief`) zijn
voor de app dicht. De `service_role` key blijft een geheim in GitHub, voor de
sync, en komt nergens in de beheerpagina. `test/beheer.test.sql` bewijst dat.

### De eigen bezoekersteller

De app telt per dag hoe vaak hij geopend wordt (het beginscherm en een poule
apart), en welke accounts dat deden (`tel_bezoek()`). Zonder cookies en zonder
IP-adres; wie actief was blijft vijf weken staan. De privacyverklaring zegt het
erbij ("Tellen"). Dit is wat de grafieken bezoeken en actieve spelers vult.

Sinds 24 oktober telt hij ook apart hoe vaak de app vanaf het beginscherm van
een telefoon geopend wordt (of als geïnstalleerde app op een computer). Dat
staat in de tegel **Vanaf het beginscherm**, met het deel van alle bezoeken in
7 dagen. Zo zie je of het blok "De app" op de voorpagina helpt (§18, "De app op
je telefoon"). Die bezoeken tellen ook gewoon mee bij "Bezoeken vandaag".

**De pagina's van de site** (sinds 1 november). Elke pagina van de site laadt
`teller.js` (de generator maakt hem, met de url en de publieke sleutel van de
app), en die telt één bezoek met `tel_pagina()`: alleen het pad, zoals
`/races/2026/sao-paulo/`, en de ref uit de link (`?ref=groepsapp`,
`?ref=reddit`; de vaste lijst staat hieronder bij "Waar nieuwe spelers vandaan
komen", een andere ref wordt "anders", geen ref is leeg). Geen cookie, geen opslag in de browser, geen IP-adres, geen account.
Alleen paden uit de sitemap tellen: de sync zet die bij elke run in
`site_paden`, en een pad dat daar niet in staat, telt niet. Zo kan niemand de
tabel volschrijven met verzonnen paden.

Een browser die door een programma wordt bestuurd telt niet mee (sinds 23
december). Daarvoor telde elke testronde op GitHub zo'n veertien bezoeken: in
november waren dat er samen ongeveer 490 van de 1153. De oude cijfers staan er
nog zo in; vooral de zeven pagina's over Singapore zijn te hoog.

In het beheer staat het onder Statistieken, in de kaart **Bezoeken op de
site**: per pagina het aantal bezoeken in de laatste dertig dagen (met per
pagina hoeveel er via een link kwamen), en bovenaan per ref het totaal, dus
hoeveel er via de groepsapp, de agenda of de app binnenkwamen. Zo zie je of de links uit §2 ("Een link in
alles wat naar buiten gaat") iets doen. De tabellen `site_paden` en
`site_bezoeken` zijn alleen voor de service_role key en het beheer leesbaar.

**Waar nieuwe spelers vandaan komen** (sinds 19 november). Deel je een link
naar de site of de app, zet er dan een bron achter: `?ref=reddit`,
`?ref=producthunt`, `?ref=tiktok`, `?ref=linkedin`. Kwam iemand zo binnen en
doet hij mee of begint hij een poule, dan bewaart de app die bron één keer bij
zijn nieuwe speler (`bron_zetten()`, tabel `speler_bronnen`). Op de site geeft
`teller.js` de ref door aan elke link naar de app, zodat hij ook meegaat als
iemand eerst een paar pagina's leest. De app onthoudt hem voor dat tabblad
(sessionStorage), niet langer.

- **De vaste lijst** staat in `bron_naam()` in `schema.sql`: groepsapp,
  kalender, app, reddit, producthunt, tiktok, linkedin, instagram, facebook,
  x, alternativeto en nieuwsbrief. Een andere naam telt als "anders". Een nieuw
  kanaal? Vraag Claude Code het erbij te zetten, en draai daarna `schema.sql`.
- **In het beheer** staat het onder Statistieken, in de kaart **Waar nieuwe
  spelers vandaan komen**: per bron de nieuwe spelers van de laatste negentig
  dagen en hoeveel daarvan een poule begonnen, met het totaal en hoeveel er
  zonder bron binnenkwamen (een uitnodiging, een zoekmachine).
- **Medespelers zien het niet**: het komt niet mee in `poule_ophalen()`. Het
  gaat weg met de speler. De privacyverklaring zegt het erbij.
- **Test.** `test/bronnen.test.sql` en `test/bronnen.test.mjs`.

### Als opslaan in het beheer een fout geeft

Dan staat de melding uit de database bovenaan. Ontbreekt een beheerfunctie
helemaal, dan toont het beheer in plaats daarvan het scherm "nog niet
ingericht" met de stappen hierboven: `schema.sql` is dan na een wijziging nog
niet opnieuw gedraaid.

---

### De trechter: waar haken nieuwe poules af (sinds 15 november)

Onder **Statistieken** staat de kaart "Trechter: nieuwe poules". Van de
poules die de afgelopen negentig dagen zijn aangemaakt (zonder de openbare)
zie je vier stappen, elk als aantal en als deel van de eerste:

1. poule aangemaakt;
2. tweede speler erbij;
3. iets ingevuld;
4. door twee of meer spelers ingevuld.

Zo zie je waar het misgaat. Op 15 november: 11 aangemaakt, 2 met een tweede
speler, 10 met iets ingevuld, 2 door twee of meer ingevuld. Mensen maken dus
een poule en vullen in, maar krijgen niemand mee. Of iemand de uitnodiging
heeft gedeeld meet de app niet: dat zou een teller per poule vragen.

De cijfers komen uit `beheer_statistieken()` (`trechter`). Een database
zonder die cijfers geeft geen kaart.

### Herinner mij voor het volgende seizoen (sinds 15 november)

Op de voorpagina, in alle zeven talen, staat een blok "Seizoen 2027: krijg een
seintje". Een bezoeker laat zijn mailadres achter en krijgt één mail als het
voorspellen voor 2027 opengaat. Danny zei ja op het bewaren van die adressen.

- **Wat er bewaard wordt.** Het adres (in kleine letters), de taal van de
  pagina en een token voor de afmeldlink, in `seizoen_herinneringen`. Het
  hangt niet aan een speler of een poule. De privacyverklaring noemt het (NL
  en EN).
- **Dicht.** Niemand leest of schrijft de tabel via de API. Aanmelden gaat via
  `herinnering_aanmelden()`, afmelden via `herinnering_afmelden()` met het
  token. De functie zegt nooit of een adres er al stond en neemt hoogstens
  200 nieuwe adressen per dag aan.
- **Hoeveel.** Onder Statistieken in het beheer, onder de trechter.
- **Tot wanneer.** Het blok staat er tot 1 maart 2027 (`HERINNER` in
  `site/teksten.mjs`). Daarna maakt `maak-site.mjs` het niet meer, en
  `herinner.js` verbergt het op een pagina die nog in een cache staat.

**Nog te doen vóór het seizoen van 2027: de mail zelf versturen.** Dat is niet
gebouwd. Het vraagt een stap in de sync die de adressen ophaalt, één mail per
adres stuurt via Resend (met de afmeldlink) en het adres daarna weggooit,
zoals de privacyverklaring belooft. Uiterlijk half februari 2027.

**Test.** `test/herinner.test.mjs` (de site) en `test/herinner.test.sql` (de
database, eigen stap in tests.yml).

## 17. Google Analytics, alleen met toestemming

Naast de eigen statistieken in het beheer (§16) kan de site Google Analytics
gebruiken, zoals padel-bracket. In Nederland mag dat alleen als de bezoeker
daar eerst ja op zegt, en dat regelt `toestemming.js` in de hoofdmap. Dat
bestand staat op de voorpagina (alle zeven talen), op de privacypagina's en in
de app.

**Staat aan** sinds september 2026, met de property **Predict the Race** en
meet-ID `G-2ZVT5NSX3Y` (Beheer → Gegevensstromen → Predict the Race). Die staat
bovenin `toestemming.js`:

```js
const GA_ID = 'G-2ZVT5NSX3Y';
```

Een andere property: maak in Google Analytics een webgegevensstroom voor
`predicttherace.com` en zet de nieuwe meet-ID daar.

Meer hoeft niet: geen generator draaien, geen tweede plek. Stel in Google
Analytics de bewaartermijn in op twee maanden (Beheer → Gegevensverzameling
en -bewaring → Gegevensbewaring); dat is wat de privacyverklaring impliciet
belooft, en korter is beter.

**Wat een bezoeker ziet:** één keer een vraag onderin, in de taal van de
pagina: *"Mogen we meetellen?"* met **Ja, prima** en **Nee** even groot naast
elkaar, en een link naar de privacyverklaring. Zolang er niets gekozen is laadt
er niets van Google. De keuze geldt voor de site en de app samen (dezelfde
herkomst, `localStorage` onder `ptr:analytics`). Van gedachten veranderen kan
onderaan elke pagina (**Statistieken en cookies**) en in de app onder Profiel,
bij de privacyverklaring. Nee na ja zet Google Analytics op die pagina stil en
haalt zijn cookies (`_ga…`) weg.

**Zolang `GA_ID` leeg is** gebeurt er niets: geen vraag, geen knop, en niets
van Google. De privacyverklaring zegt al wel dat Google Analytics er alleen met
toestemming bij komt; dat klopt ook zolang het uit staat.

**Uitzetten:** `GA_ID` weer leeg maken. Wie ooit ja zei krijgt dan niets meer
van Google, want zonder meet-ID laadt er niets.

---

## 18. Gevonden worden: het zoekplan

Het plan staat in `docs/zoekplan/`: `1-seo.md`, `2-aeo.md` en `3-geo.md`. Die
map komt niet op het domein. Wat er per fase gebouwd is, staat in
`OVERDRACHT.md` ("Zoekplan fase ...", "Zoekplan AEO fase ..." en "Zoekplan GEO
fase ...").

**Wat Claude Code zelf doet (afgesproken op 23 december).** De taken waar geen
login van jou voor nodig is, staan als geplande taak in Claude Code, in het
gesprek waarin aan deze app gebouwd wordt. In TickTick heten ze "Claude Code
doet dit: ...", zonder herinnering; hij vinkt ze zelf af.

| wanneer | wat |
|---|---|
| elke maandag om 08:36 | de weekcheck: nieuwe poules en spelers, `poule_controle`, of de workflows goed gingen, en of "Zoekcijfers" de regel van de maand bijwerkte. Eén zin als alles goed is |
| 5 januari 2027 | de gidsen en de vergelijkingspagina naar 2027, met een ronde langs de feiten over de andere apps |
| 15 januari 2027 | de kwartaalronde van de vragenlijst |
| 18 januari 2027 | de racepagina's van 2027 |
| 1 februari 2027 | meten of grote poules moeten schalen, en de herinneringsmail voor 2027 bouwen (versturen pas als jij het zegt) |

Stoppen of verzetten: zeg het in dat gesprek. Archiveer je het, dan gaan ze
niet meer af; vraag een nieuw gesprek dan om deze tabel over te nemen.

Wat jij zelf doet:

**Na de eerste deploy met `_config.yml`: nalopen dat de documenten weg zijn.**
In de browser (de omgeving van Claude Code mag het domein niet bereiken):

- `https://predicttherace.com/ROUTEKAART.html`, `/OVERDRACHT.html`,
  `/BEDIENING.html`, `/test/LEESMIJ.html` en `/schema.sql` geven de 404-pagina
  ("Red flag").
- De voorpagina, `/en/`, `/app/`, `/beheer/`, `/kalender.ics`,
  `/sitemap.xml` en `/site/og/og-nl.jpg` werken zoals eerst.

Het kan ook zonder browser: in het Actions-tabblad staat bij "pages build and
deployment" in de stap "Build with Jekyll" welke pagina's Jekyll maakte, en
onder "Upload artifact" de lijst met alles wat online kwam.

**Redirects (0.1).** Ook in de browser:

- `https://dannydevis.github.io/F1-Poule/` komt uit op `https://predicttherace.com/`
- `http://predicttherace.com/` en `https://www.predicttherace.com/` ook

**Search Console en Bing (0.6).**

- Search Console → URL-inspectie op `https://predicttherace.com/` en
  `https://predicttherace.com/en/` → "Indexering aanvragen". Daarna in het
  rapport Pagina's noteren hoeveel URL's geïndexeerd zijn.
- Bing Webmaster Tools: de status van de sitemap, en URL-inspectie op
  dezelfde twee.
- De nulmeting (geïndexeerd, vertoningen, klikken, top 10 zoekopdrachten)
  gaat in `docs/zoekplan/meting.md`. Dat bestand staat er al, leeg; daarna
  één regel per maand.

**De eigen cijfers van de maand** (sinds 23 december). Dezelfde workflow,
"Zoekcijfers", zet elke maandag ook onze eigen cijfers in
`docs/zoekplan/meting.md`: nieuwe poules, nieuwe spelers, bezoeken aan de site
en de app (`scripts/eigencijfers.mjs`). Daar hoef je niets voor te doen of in
te richten; het gaat met de sleutel die de sync ook gebruikt, en er staan
alleen aantallen in, ook in de log.

**Search Console uitlezen (zonder schermafbeeldingen).** De workflow
"Zoekcijfers" haalt elke maandag de cijfers zelf uit Search Console en zet ze
in `docs/zoekplan/meting.md` en `docs/zoekplan/zoekcijfers.json`. Claude Code
kan ze daar lezen, of de workflow met de hand starten. Je wachtwoord is
daarvoor niet nodig en geef je nooit: de workflow logt in met een eigen sleutel
die alleen mag lezen. Tot die sleutel er is, doet de workflow niets en blijft
hij groen. Eenmalig inrichten, het makkelijkst op een laptop:

1. Ga naar `console.cloud.google.com` en log in met het Google-account van
   Search Console. Maak een project (bovenaan het projectmenu, dan "New
   project"), bijvoorbeeld `predict-the-race`.
2. Zoek bovenin naar "Google Search Console API" en klik op "Enable".
3. Zoek bovenin naar "Service accounts", dan "Create service account". Naam:
   `zoekcijfers`. Rollen sla je over; klik op "Done".
4. Klik op het nieuwe account, tabblad "Keys", dan "Add key", "Create new
   key", JSON. Er komt een bestand binnen. Zegt Google dat sleutels maken uit
   staat, meld het dan aan Claude Code.
5. Op GitHub: de repo, Settings, Secrets and variables, Actions, "New
   repository secret". Naam `SEARCH_CONSOLE_SLEUTEL`, waarde de hele inhoud van
   dat JSON-bestand. Gooi het bestand daarna weg.
6. In Search Console: property predicttherace.com, Instellingen, Gebruikers en
   rechten, Gebruiker toevoegen. Het e-mailadres is dat van het serviceaccount
   (eindigt op `.iam.gserviceaccount.com`; het staat in Google Cloud en in het
   bestand bij `client_email`). Recht: Volledig. De URL-inspectie werkt via
   een sleutel niet altijd met Beperkt, en de sleutel zelf mag toch alleen
   lezen, dus ook met Volledig verandert hij niets.
7. Actions, Zoekcijfers, Run workflow. Groen en een commit "Zoekcijfers
   bijgewerkt" betekent dat het werkt. Rood met 403: het adres staat nog niet
   als gebruiker bij de property (stap 6).

**Het pictogram en de links onder het zoekresultaat.** Toont Google bij
predicttherace.com nog het oude pictogram, doe dan de URL-inspectie hierboven
opnieuw op `https://predicttherace.com/` en `https://predicttherace.com/en/`,
met "Indexering aanvragen". Google haalt het pictogram op als het de
voorpagina opnieuw leest; dat kan een paar dagen tot een paar weken duren. De
links onder het resultaat (sitelinks) kiest Google zelf en ze zijn niet aan te
vragen. Ze komen vooral uit het hoofdmenu bovenaan: in het Nederlands en het
Engels Puntentelling, Organiseren, Races en Over, elk een eigen pagina. Dat
menu staat in `site/paginas.mjs` bij `PAGINA_UI.menu`; een ander item kan,
zolang het een pagina uit dat bestand of een racepagina is.
`test/hoofdmenu.test.mjs` zakt als het menu iets anders heeft dan die vier;
pas die test dan mee aan.

**De datum per pagina.** De sitemap en de voorpagina's geven per pagina aan
wanneer die voor het laatst veranderde. Dat houdt `site/lastmod.json` bij, en
`node scripts/maak-site.mjs` zet de datum vanzelf op vandaag als de inhoud van
een pagina verandert (een andere vorm telt niet). Niet met de hand aanpassen.

**Een gids toevoegen of aanpassen.** De gidsen staan als data in
`site/paginas.mjs`: per onderwerp een item, per taal een pad, titel,
omschrijving, kort antwoord, secties en FAQ. Getallen over de app schrijf je
als `{jokers}`, `{exact}` enzovoort; die komen bij het maken uit de app zelf.
Een getal voor "punten" mag nooit letterlijk in een tekst staan, ook niet op de
voorpagina (`test/antwoordvorm.test.mjs`); een getal dat bewust niet uit de app
komt, schrijf je als `{=25}`. Elke sectie is een vraag met een kort antwoord
van 25 tot 80 woorden dat los te lezen is, en elke tabel heeft een
`bijschrift`.
Daarna `node scripts/maak-site.mjs`. De sitemap, llms.txt, de links vanaf de
voorpagina en de datum volgen vanzelf. Een rekenvoorbeeld (`rekenvoorbeeld`:
een voorspelde top 10 en een uitslag) rekent de generator uit met de code van
de app zelf; onder welk blok van de voorpagina de link staat, kies je met
`teaserPlek`. Alle velden staan bovenaan `site/paginas.mjs` uitgelegd.

**De about-pagina** (`/over/`, `/en/about/`) staat in `site/paginas.mjs`
onder id `over`. De eerste zin is de kernzin en de zin over de maker komt uit
`site/teksten.mjs`; pas je die aan, dan verandert de pagina mee. Iets
persoonlijks (waarom je begon, hoe het gratis blijft) wilde je er op 27
september niet bij; verandert dat, zeg het dan.

**De vergelijking** (`/f1-poule-apps-vergeleken/`, `/en/f1-prediction-games-compared/`)
staat in `site/paginas.mjs` onder id `vergelijking`. Bovenaan staat dat jij hem
schreef. Wat er over de andere apps staat, komt van hun eigen site; per feit
staat de bron in `docs/zoekplan/concurrenten.md`, onderaan. Twee dingen doe je
zelf:

- **Voordat hij online gaat:** klik de links in die tabel na en kijk of elk feit
  er nog staat. Claude Code kon de sites zelf niet openen (de netwerkinstelling
  van zijn omgeving) en las ze via een zoekmachine, alleen van hun eigen
  domein. Klopt iets niet, haal het dan weg of laat het Claude Code aanpassen.
- **Elke drie maanden:** opnieuw controleren. `node scripts/maak-site.mjs`
  waarschuwt vanzelf als de controle meer dan 92 dagen geleden is ("Let op: de
  feiten op vergelijking ..."). Daarna zet je `gecontroleerd` in
  `site/paginas.mjs` op de datum van de nieuwe controle; die staat zichtbaar op
  de pagina. De waarschuwing laat het maken niet zakken.

Wil je de sites zelf door Claude Code laten openen, zet dan in de instellingen
van de omgeving (het menu van de cloudomgeving bovenin de sessie, dan Edit)
bij Network access deze domeinen erbij: f1predict.formula1.com,
fantasy.formula1.com, formula1.com, gppoule.nl, poules.com, superbru.com,
gridrival.com, kicktipp.de en podiumprophets.com.

**Overal hetzelfde verhaal (GEO).** De kernzin ("Predict the Race is een
gratis F1-poule voor vriendengroepen: ...") staat per taal in
`site/teksten.mjs`, met een korte versie en een zin over de maker. Hij staat
letterlijk op de voorpagina, in de gestructureerde gegevens, in llms.txt en
bovenaan de README; `test/geo.test.mjs` bewaakt dat. Verander je iets aan wat
de app doet (bijvoorbeeld inloggen verplicht), pas dan de kernzin aan, niet
alleen de FAQ. Gebruik de korte versie op plekken met een limiet: de
beschrijving van de repo op GitHub, AlternativeTo, een pitch. De promptset om
te meten of AI-assistenten Predict the Race noemen, staat in
`docs/zoekplan/meting.md`.

**llms.txt.** Een samenvatting van de site voor AI-assistenten, in het
Engels, helemaal uit de generator. Bovenaan de kernzin, dan de kernfeiten
(prijs, account, talen, bron, maker, online sinds), wanneer een assistent
Predict the Race kan aanraden en eerlijk wanneer iets anders beter past (F1
Fantasy, om geld spelen, een app uit de store, een andere taal). Die twee
lijstjes staan als `LLMS` in `site/teksten.mjs`. Verandert er iets aan de app
waardoor een punt niet meer klopt, pas het daar aan. De gidsen komen er
vanzelf bij zodra ze in `site/paginas.mjs` staan.

**Circuitcijfers.** De workflow "Circuitcijfers" telt elke dag per
circuit hoe vaak de safety car eruit kwam en of er een rode vlag was, over
alle races sinds 2023, met dezelfde regels als de app (een virtuele safety car
telt mee). Hij schrijft `site/data/circuits.json` en legt dat vast als er een
race bij kwam. Je hoeft niets te doen; met de hand kan ook: Actions →
Circuitcijfers → Run workflow. De gids over de puntentelling toont de cijfers
("Hoe vaak komt de safety car in een race?"), en na elke run van de workflow
staan de nieuwe cijfers er vanzelf op. Dezelfde workflow haalt ook de tijden en
uitslagen op voor de racepagina's (`site/data/races-2026.json`); welke races
dat zijn, staat in `site/races.mjs`. In het raceweekend (vrijdag tot en met
zondag) draait hij ook elk uur, maar dan alleen voor de racepagina's: zo
staat de top 10 van een vrije training er kort na afloop. Tijdens een sessie
geeft OpenF1 een gratis account niets (401); een run die dan valt schrijft
niets weg en de volgende haalt het op. Staat een training er een paar uur na
afloop nog niet, start dan onder Actions, Circuitcijfers, **Run workflow**, maar
niet terwijl er een sessie bezig is.

**De racepagina's.** Een pilot met de laatste zeven races van 2026, in het
Nederlands (`/races/2026/singapore/` enzovoort) en het Engels
(`/en/races/2026/...`), met een overzicht op `/races/` en `/en/races/`. Per
race: de tijden van elke sessie (UTC, en op de Nederlandse pagina ook
Nederlandse tijd), de top 10 van vorig jaar, hoe vaak de safety car er kwam, hoe
vaak de polesitter er won, tijdens het weekend de top 10 van elke vrije
training, en na de race de uitslag. Alles komt uit de workflow "Circuitcijfers" en staat er
de dag erna vanzelf op; je hoeft niets te doen. **Wat jij doet (half november):**
in Search Console bij Prestaties filteren op pagina's die `/races/` bevatten.
Geen vertoningen? Dan komen er in 2027 geen racepagina's bij en blijven deze
als archief staan. Wel vertoningen? Dan in januari de races van 2027 klaarzetten
(zeg het tegen Claude Code).

**De open poule.** Onder de knop op de voorpagina, de gidsen en de
racepagina's hoort de regel "Geen groep? Speel mee in de open poule", met de
uitnodigingslink van die poule. En in de app krijgt wie nog alleen in zijn
eigen poule zit, naast "Deel de code in je groepsapp" ook de knop "Doe mee in
de open poule" (sinds 3 november); zijn eigen poule blijft gewoon staan. De
code staat in `site/teksten.mjs` bij `OPEN_POULE`: nu `80C98C` (sinds 28
september), en dezelfde in `app/index.html` bij `OPEN_POULE`. Een andere open
poule? Zet op allebei de plekken de nieuwe code van zes tekens (dezelfde als in
de uitnodigingslink, `app/?code=...`) tussen aanhalingstekens, of geef hem aan
Claude Code; `null` haalt de regel en de knop overal weg. Zorg dat de poule
openbaar is en blijft. Een code die de app niet als poulecode herkent, laat het
maken van de site zakken, en twee verschillende codes laten
`test/open-poule.test.mjs` zakken.

**IndexNow.** Na elke deploy meldt de workflow "IndexNow" de pagina's die
sinds de vorige geslaagde deploy veranderden bij Bing en de andere zoekmachines
die meedoen (Google niet; die leest de sitemap). Er is niets voor nodig: de sleutel is openbaar en staat als
`1a4736ac820aaebfde621c7e0963f5b6.txt` op de site. Wil je alles in één keer
melden, bijvoorbeeld na een grote verbouwing: Actions → IndexNow → Run
workflow → "Alle pagina's uit de sitemap doorgeven". In Bing Webmaster Tools
zie je onder IndexNow of de meldingen binnenkomen; hoeft niet, maar kan.

**De vragenlijst (AEO).** `site/vragen.mjs` houdt bij welke vraag op welke
plek van de site beantwoord wordt: elke vraag precies één keer. Andere woorden
voor dezelfde vraag zijn varianten en krijgen nooit een eigen kop. Claude Code
houdt hem zelf bij met een zoekmachine; de andere sites die het daarbij vond,
staan in `docs/zoekplan/concurrenten.md`. Wat alleen jij kunt: vanaf november
Search Console met de regex uit `2-aeo.md`. Vragen die je daar of ergens anders
tegenkomt, stuur je ongesorteerd door. Een kop of FAQ-vraag die niet in de
lijst staat, of die een andere pagina al beantwoordt, laat
`test/vragen.test.mjs` zakken. Elk kwartaal (januari, april, juli, oktober)
een nieuwe ronde; vraag Claude Code erom.

**Nieuwe teksten.** Tot 27 september opende Claude Code een pull request met
nieuwe teksten als *concept*, zodat er niets online ging voordat jij het
gelezen had. Op jouw verzoek ("kan je dat zelf niet doen?") niet meer: teksten
gaan als gewone PR en de automerge zet ze online zodra de tests groen zijn.
Wil je iets toch eerst lezen, zeg het, of zet de PR op GitHub zelf terug op
concept ("Convert to draft"); de automerge slaat een concept over.

### De datapagina "Hoe voorspelbaar was F1 in 2026?" (online sinds 23 december)

Zoekplan GEO 3.1: per race hoeveel punten een simpele voorspelling van de top
10 had opgeleverd, met de puntentelling van de app. Vier voorspellingen: de
uitslag van de kwalificatie, de WK-stand vóór de race, de uitslag van de
vorige race, en een willekeurige top 10 (exact uitgerekend, niet nagespeeld).

- **De cijfers** rekent `scripts/statistiek.mjs` uit de uitslagen in Supabase
  (de tabel races, met de publieke sleutel). Het draait elke dag in de
  workflow "Circuitcijfers" en schrijft `site/data/statistiek-2026.json`.
  Supabase en OpenF1 zijn niet vanaf elke plek bereikbaar, vanaf een
  GitHub-runner wel.
- **De pagina** maakt `scripts/statistiekpagina.mjs`: `/f1-2026-voorspelbaarheid/`
  en `/en/how-predictable-was-f1-2026/`, met een tabel per race, de
  voorspelbaarste races, hoe vaak wie van pole startte won, de methode, de
  beperkingen en de data als CSV (`data/voorspelbaarheid-2026.csv`), plus een
  `Dataset` in de JSON-LD. Elk getal komt uit het bestand. De gids over de
  puntentelling en elke racepagina van 2026 linken ernaartoe.
- **Wie van pole startte** is niet altijd de snelste in de kwalificatie: na een
  gridstraf schuift de rest op. Dat komt uit `starting_grid` van OpenF1, via
  `site/data/circuits.json`. Sinds 2023 gebeurde het vier keer (Spa 2023 en
  2024, Qatar 2024, Las Vegas 2026); de pagina's noemen dan allebei de
  coureurs. In de app telt voor de vraag "Pole position" de snelste in de
  kwalificatie, en dat staat bij "Hoe vaak wint de polesitter" op elke
  racepagina.

**Nagelopen voor publicatie (23 december):** de uitslagen van Suzuka, Las Vegas
en Abu Dhabi tegen formula1.com, de telling van twee races met de hand, en wie
er van pole startte bij alle 93 races sinds 2023 (Actions, "OpenF1 verkennen",
met **start** aan).

**Volgend seizoen.** Zet `STATISTIEK_JAAR` in `scripts/statistiek.mjs` op het
nieuwe jaar en `STATISTIEK_LIVE` in `scripts/statistiekpagina.mjs` op `false`
tot na de finale: dan is er geen pagina, geen CSV en geen link. Bekijken zonder
te publiceren kan met `PTR_CONCEPT=1 node scripts/maak-site.mjs` in een kopie
van de repo. De pagina van 2026 moet dan wel blijven bestaan; vraag dat erbij.

**Test.** `test/statistiek.test.mjs` (het rekenen) en
`test/statistiekpagina.test.mjs` (de pagina, online en in een kopie).

### De app op je telefoon

Predict the Race staat niet in de App Store of Google Play. Op de voorpagina
staat daarom in zeven talen het blok **De app** (06): per toestel hoe je hem op
je beginscherm zet, een QR-code voor wie op een computer kijkt, en op Android
en in Chrome of Edge op een computer een knop **Installeer de app**. De kaart
van het toestel waarop je kijkt staat vooraan. In de FAQ staat als tweede vraag
"Is er een app voor iPhone en Android?", en de hero linkt naar het blok.

Wat je zelf kunt doen:

- **Nalopen op je telefoon**: open de voorpagina, tik op "Liever een app? Zo
  zet je hem op je telefoon" en kijk of je eigen toestel bovenaan staat. Op
  Android in Chrome hoort de knop "Installeer de app" te verschijnen (niet als
  de app al geïnstalleerd is).
- **Meten**: de tegel "Vanaf het beginscherm" in het beheer (§16). Kijk over
  een paar weken of dat deel groeit.
- **De QR-code** wijst naar `https://predicttherace.com/app/`. Alleen bij een
  ander domein opnieuw maken, met `scripts/maak-qr.py` (de uitleg staat
  bovenin dat bestand).
- **In de Play Store**: zie §21.

**Op het beginscherm van een iPhone** (sinds 24 oktober) loopt de app door
met de statusbalk (klok en batterij) in de kleur van de kop: wit in het
licht, donker in het donker, ook als je zelf een thema kiest. Niets meer onder
het streepje onderin of, liggend, onder de inkeping. (Eerst liep de app onder
de statusbalk door; sinds iOS 26 legt de iPhone daar een grijze waas over, dus
weer de gewone balk. Wie de app toen op het beginscherm zette, moet hem
opnieuw zetten om dat kwijt te raken.) Bij het openen het logo en de naam tot
je poule er staat: iOS 27 toont de opstartbeelden niet meer, dus doet de app
het zelf, alleen in de beginschermapp. Bij het opstarten een donker
scherm met het logo in plaats van een witte flits
(`scripts/maak-opstartbeelden.mjs`, alle iPhone-maten van de 8 tot de 17,
de Air en de opvouwbare Duo: dicht, open, en open ook dwars). Van de Duo heeft
Apple alleen de schermpixels gegeven; de maten in het script zijn die gedeeld
door 3. Blijft het opstartscherm op een Duo toch wit, dan klopt die maat niet:
pas hem daar aan. De statusbalk zie je
bij de volgende keer openen. Het opstartscherm haalt een iPhone pas op als je
de app opnieuw op je beginscherm zet; doe dat alleen als je account
gekoppeld is (Profiel), want een iPhone gooit bij het weghalen alles van die
app weg, ook wie je bent.

## 19. Premium: een eigen profiel voor een poule

Voor bedrijven, clubs en grote groepen: een eigen logo, een eigen kleur en een
regel over de sponsor met een link ("mogelijk gemaakt door Bakkerij Jansen").
Ze staan in de kop van de app, op het scherm waar je met een uitnodiging
binnenkomt ("Wie ben jij?") en op het deelplaatje. Betalen kan nog niet; jij
zet het met de hand aan (ROUTEKAART, premium stap 2 is betalen).

### Eén keer: schema.sql opnieuw laden

Na het mergen van de PR met premium: Supabase → SQL Editor → de inhoud van
`schema.sql` plakken → Run. Dat maakt de nieuwe kolommen op `pools`, de regels
(alleen het beheer zet premium aan; logo, kleur en sponsorregel alleen de
poulebaas zolang premium loopt) en de bucket `poulelogo` in Storage met zijn
regels (openbaar, hoogstens 200 kB, png, jpeg of webp). Niets met de hand in
Storage of bij Policies aanmaken: dat doet schema.sql, en een tweede keer
draaien kan altijd.

Nalopen: Storage → Buckets → `poulelogo` staat er, met "Public" aan. Of kijk
in de controletabel onderaan: "premium: kolommen, bewaking en logo-opslag"
zegt ok.

Vergeten? Dan verdwijnt de datum na Opslaan, en zegt het beheer in een rode
regel "premium staat nog niet in de database". Naam, beschrijving en de rest
zijn dan wel opgeslagen. Laad schema.sql en sla de datum opnieuw op.

### Een poule premium maken

1. Iemand mailt naar contact@predicttherace.com (de poulebaas ziet onder Poule
   een regel met dat adres).
2. Open het beheer → Poules → zoek de poule op naam of code → klik erop.
3. Vul bij "Premium tot en met" een datum in, bijvoorbeeld het einde van het
   seizoen → Opslaan. In de lijst staat er "premium" achter de naam.
4. De poulebaas ziet nu onder Poule (niet onder Profiel: dat is je eigen
   speler) het blok "eigen profiel": banner en logo kiezen, kleur kiezen,
   sponsorregel en link invullen, Profiel opslaan.

**De banner** (sinds 23 november; Danny: "het moet groter, een groter plaatje,
een banner"). Een breed plaatje, groot bovenaan de racelijst: op een telefoon
over de hele breedte met daaronder het logo op 64 pixels, de naam en de
sponsorregel; op een breed scherm alleen de banner, want logo (ook 64 pixels)
en naam staan daar al in de kop. Op de andere tabs blijft het bij de smalle
sponsorbalk. Ook bij "Wie ben jij?" voor wie met de code binnenkomt. De app
snijdt elk plaatje bij tot 3 bij 1 vanuit het midden en maakt het hoogstens
1500 pixels breed, onder 200 kB, in dezelfde map van de bucket `poulelogo`
(kolom `pools.merk_banner`). Advies voor de sponsor: 1500 bij 500 pixels,
met de tekst niet te dicht bij de randen.

**De uitnodiging als plaatje** (sinds 24 november; Danny: "als de poule
gedeeld wordt dat dan ook dat logo erbij komt"). Heeft een premium-poule een
logo of banner, dan heet de knop onder Poule "Deel de uitnodiging": er gaat
een plaatje mee met de banner, de naam van de poule, de code met het logo
ernaast en onderaan de sponsor, en de link en de sponsorregel als tekst
erbij. Zonder logo en banner blijft het de link om te kopiëren.

Het voorbeeld onder een link in WhatsApp (het plaatje dat de app zelf bij een
link laat zien) kan niet per poule. De site is een vaste site op GitHub Pages:
elke link naar de app krijgt hetzelfde voorbeeld. Een eigen pagina per poule
zou in de openbare repo staan, met de code erin, en met de code kom je een
poule binnen. Vandaar het plaatje in het bericht zelf.

### Teams

Met premium kan de poulebaas teams maken: afdelingen, clubs of families tegen
elkaar.

1. Onder Poule, in het blok "teams": een naam intikken → Team toevoegen
   (hoogstens 20, elk een andere naam). Hernoemen: de naam aanpassen →
   Opslaan. Weghalen: het kruisje; de spelers zijn dan zonder team.
2. Daaronder, bij "wie zit waar", zet je iedereen in een team. Of laat het aan
   de spelers: die kiezen zelf onder Profiel, bij "jouw team".
3. Onder Stand staat dan de teamstand: het gemiddelde per speler, zodat een
   groot team niet vanzelf wint. Teams zonder spelers staan er niet in.

Is premium voorbij, dan zijn de teams nergens meer te zien (ze blijven wel
bewaard, en zijn terug zodra premium weer loopt).

### Eigen vragen

Met premium zet de poulebaas per weekend hoogstens drie eigen vragen, zoals
"Regent het tijdens de race?" of "Wie wint het duel Hamilton of Russell?".

1. Open de race (Races → de race). Boven de tabbladen staat het blok "vragen
   van de poulebaas".
2. Tik de vraag in, en daaronder de antwoorden met komma's ertussen
   (bijvoorbeeld `Ja, Nee`; 2 tot 6 antwoorden) → Vraag toevoegen.
3. Iedereen kiest tot de start van de race een antwoord. Elkaars antwoord zie
   je pas na de start, net als bij de rest.
4. Na de start kiest de poulebaas bij de vraag de uitkomst. Een goed antwoord
   is 10 punten en telt mee in dat weekend (een joker verdubbelt het). De
   punten staan in de stand zodra de uitslag van de race binnen is.

Een vraag weghalen kan met het kruisje; dan vervallen ook de punten ervan. Een
vraag die er staat blijft tellen, ook als premium daarna afloopt.

### Tussenklassementen en prijzen

Met premium deelt de poulebaas het seizoen op in periodes met een eigen
winnaar, zodat ook wie in het seizoen achterstaat iets te winnen heeft.

1. Onder Poule, in het blok "tussenklassementen": een naam (bijvoorbeeld
   Voorjaar), de eerste en de laatste race, en eventueel een prijs als tekst
   ("Kratje bier", "Vrije middag") → Tussenklassement toevoegen. Hoogstens 10
   per seizoen. Een prijs voor de seizoenswinnaar: een periode over alle races.
2. Onder Stand staat per periode wie er leidt, met alleen de punten van die
   races. Zodra alle races van de periode een uitslag hebben (of afgelast
   zijn), staat er wie er won, met de prijs. Gelijk aan de top is samen
   winnen.

De app regelt geen geld: geen inleg, geen uitbetaling. De prijs is alleen een
regel tekst.

### Voor de groepsapp

Met premium staat onder Poule een blok "voor de groepsapp", alleen voor de
poulebaas:

- **Herinner wie nog niets invulde (2).** Een bericht met de race, welke top
  10 sluit en wanneer, wie nog niets invulde, en de link naar de poule. Staat
  er ook als **Herinner ze** in de kaart bovenaan, naast "nog geen top 10".
  Heeft iedereen ingevuld, dan staat er alleen een regel.
- **Samenvatting van (race).** De weekendwinnaar, de grootste stijger, de top
  5 van de stand, het beste team, wie een tussenklassement leidt of won,
  wanneer de volgende race sluit, en de link.

Geen emoji in deze berichten, en nergens anders in de app (Danny, 27 oktober:
"Ik wil echt geen emojis"). `test/geen-emoji.test.mjs` zakt als er een
terugkomt; het sterretje van de joker (★) is een teken en mag.
- **Stand als CSV (Excel, Sheets).** Plek, naam, team, totaal en een kolom per
  gereden race (en de seizoensvragen als die gescoord zijn). In het Engels met
  komma's, in de andere talen met puntkomma's, zodat Excel het meteen in
  kolommen zet.
- **Stand afdrukken of als PDF.** Een PDF met de stand in de stijl van het
  deelplaatje, op wit papier: het logo met PREDICT THE RACE, de schuine
  strepen rechtsboven, de naam van de poule groot, de koploper, en een regel
  per speler met plek, naam, team, weekendzeges en punten; bij een grote
  poule op meer pagina's. In de letters van de site (Barlow Condensed en
  Space Mono, die in het bestand zitten). Met premium de strepen in de kleur
  van de poule, en het logo en de sponsor onderaan. Op een telefoon opent het
  deelmenu, met daarin Afdrukken, Bewaar in Bestanden en de groepsapp; op een
  computer wordt het een download. Tot 29 oktober ging dit via het
  afdrukvenster, en dat opent niet in de app op het beginscherm van een
  iPhone.

Delen gaat met de deelknop van de telefoon (WhatsApp, Telegram, Signal, wat
de groep gebruikt); op een computer gaat de tekst naar het klembord.

Er wordt niets opgeslagen: het is alleen opmaak van wat elke speler in de app
al ziet. Daarom staat de premiumgrens hier alleen in de app.

### Iemand aantikken (sinds 26 oktober)

Met premium staat op het racescherm, onderaan in **De poule**, een knop
**Tik aan** bij elke speler die zijn top 10 voor dat tabblad nog niet
invulde, op de plek waar anders "nog niet" staat. Voor iedereen in de poule,
niet alleen de poulebaas. Een tik stuurt die speler meteen een melding: "Danny
tikt je aan", met de sessie, de race en wanneer hij sluit, op al zijn
toestellen en in hun taal. Eerst (26 oktober) stond de rij op de weekendkaart;
Danny, 27 oktober: "wat als er nou 100 man in zo'n poule zitten", dus staat
hij nu in de lijst die er al voor iedereen is. Om dezelfde reden noemt "nog
geen top 10" op de weekendkaart bij een grote poule de eerste vijf namen en
"en nog 95".

- **Eén tik per speler per race**, van wie dan ook. Daarna staat er
  "aangetikt" bij zijn naam, voor iedereen.
- **Geen meldingen aan** bij die speler (of nog niet ingericht, zie hieronder):
  dan wordt de knop **Stuur bericht**, een berichtje om hem zelf te sturen,
  met de link.
- Alleen voor een sessie die **binnen zeven dagen** sluit, en niet bij jezelf.

Hoe het werkt: de app vraagt de functie `tik` bij Supabase
(`supabase/functions/tik`, een Edge Function) om de melding. Die kijkt wie je
bent, legt de tik vast met `tik_geven()` in de database (daar staan de regels:
premium, dezelfde poule, open sessie, nog niets ingevuld, één per race) en
verstuurt de melding met de sleutel uit de Vault. Wie wie aantikte staat in de
tabel `tikken` en gaat na twee maanden weg (privacyverklaring). Het beheer
hoeft er niets voor te doen.

**De sleutel.** Een melding versturen kan alleen met de privésleutel van de
meldingen (`VAPID_PRIVE`). Die staat als GitHub-secret; de sync zet hem sinds
26 oktober ook versleuteld in de **Vault** van Supabase, met de publieke helft
en het contact (Danny: "Ja, ook in Supabase"). Alleen de server kan hem daar
lezen. Na een nieuwe sleutel zet de volgende sync de nieuwe erin. Staat hij er
nog niet, dan zegt de app "aantikken lukt nog niet" en biedt hij het berichtje
aan; er wordt dan niets vastgelegd.

**De functie uitrollen** (na een wijziging in `supabase/functions/tik`): via de
MCP van Supabase (`deploy_edge_function`, naam `tik`, verify_jwt aan, met
`index.ts`, `tik-kern.mjs`, `push-web.mjs` en `herinneringen.mjs`), of met de
Supabase CLI: `supabase functions deploy tik`. `herinneringen.mjs` is een kopie
van `scripts/herinneringen.mjs`; `test/tik-versturen.test.mjs` zakt als ze
uit elkaar lopen.

### Waar je het ziet

- Op een telefoon: het logo in de bovenbalk, op de plek van de P; de sponsor
  ("mogelijk gemaakt door ...") in een balk eronder; de streep bovenaan in de
  kleur. Op een breed scherm staan logo en sponsor in de kop.
- Bij "Wie ben jij?", als iemand met de uitnodigingslink binnenkomt.
- In de uitnodiging die je kopieert of deelt: een regel met de sponsor.
- Op beide deelplaatjes (Bericht en Story): de schuine strepen in de kleur, en
  onderaan het logo met "mogelijk gemaakt door" en de sponsor.

Zie je niets? Ververs de app (op de iPhone: de app helemaal sluiten en weer
openen), en kijk of de datum in het beheer nog in de toekomst ligt.

Uitzetten: het datumveld leegmaken en opslaan. Na de datum gaat het vanzelf
uit: het profiel is dan nergens meer te zien, en de poulebaas kan geen nieuw
logo of nieuwe kleur meer zetten (weghalen kan wel).

### Wat de regels zijn

- Elk plaatje kan, ook een foto van een paar MB of een iPhone-foto: de app
  maakt hem zelf kleiner, hoogstens 512 pixels, als webp (of png of jpg).
  Groter hoeft niet: in de app staat het logo hoogstens 64 pixels groot, op
  het deelplaatje 44 hoog. Wat in de opslag komt is png, jpg of webp en
  hoogstens 200 kB; dat bewaakt de bucket zelf. Svg niet: daar kan script
  in. Logo's staan in Storage in een map per poule, en alleen de poulebaas van
  die poule kan er iets in zetten of weghalen, zolang premium loopt.
- Een sponsorlink begint met `https://`; een link zonder tekst kan niet.
- De kleur staat alleen op de baan bovenaan, het vlakje naast de naam en de
  schuine strepen van het deelplaatje, nooit op tekst: een kleur die een bedrijf
  kiest haalt niet vanzelf het contrast.


### De premiumpagina en de knop in de app (sinds 16 november)

Zonder premium zag de poulebaas op de Poule-tab een lange opsomming. Danny:
"kan hier niet een korte uitleg komen en dan een knop naar een geweldige
premium pagina met alle voorbeelden en screenshots". Nu staat er één alinea
(gratis blijft gratis, voor wie de extra's zijn, drie voorbeelden, betalen
kan nog niet, het mailadres) en de knop **Bekijk premium met voorbeelden**.

- **De pagina** staat op `/premium/` en `/en/premium/` (de gids `premium` in
  `site/paginas.mjs`). De app in het Nederlands linkt naar de Nederlandse,
  elke andere taal naar de Engelse (`premiumPagina()`).
- **Per onderdeel een sectie met een schermafdruk uit de app zelf:** de eigen
  kleur en sponsor, teams, eigen vragen, tussenklassementen, de tik en de hulp
  voor de groepsapp. Daaronder hoe je het aanvraagt, met een knop die een
  mail opent.
- **De plaatjes** maakt `node scripts/maak-premiumbeelden.mjs`, uit de
  nabootsing met de voorbeeldpoule en premium aan: `site/beeld/premium-*`,
  in twee talen, licht en donker, met de maten in `site/premium-maten.json` (dat bestand komt niet online).
  Draai het opnieuw als een premium-onderdeel er anders uit is gaan zien, en
  daarna `node scripts/maak-site.mjs`.
- **Bovenaan de vergelijking** (sinds 17 november; Danny: "ik mis nog zo'n
  vergelijk met gratis en premium"): een tabel met wat gratis is en wat
  premium erbij geeft, met een vinkje of een kruisje, en de prijs als laatste
  rij. Komt er een premium-onderdeel bij, zet het dan ook in die tabel; de
  test telt of er net zoveel premium-rijen zijn als onderdelen met een
  plaatje.
- **Een sectie met een plaatje** kan elke gids krijgen: `beeld` en `beeldAlt`
  in de sectie, en `knop: { tekst, href }` voor een knop eronder. In een tabel
  worden `true` en `false` een vinkje en een kruisje (met `klasse: 'vergelijk'`
  voor de opmaak van de vergelijking).
- **Verandert er iets aan premium**, pas dan de pagina aan en niet de alinea
  in de app: die noemt met opzet alleen drie voorbeelden.

**Test.** `test/premiumpagina.test.mjs`; de app-kant in `test/premium.test.mjs`.

## 20. Bewaking

Sinds 21 oktober meldt healthchecks.io (gratis plan, 20 checks) het als er iets
stilvalt, in plaats van dat je het zelf in de app moet zien. Elke workflow pingt
na afloop een check; blijft een ping te lang weg, of komt er een `/fail`, dan
krijg je een mail.

### De drie checks

| check | wie pingt | betekent | periode | grace |
|---|---|---|---|---|
| `sync` | `sync.yml`, na elke run | de sync draaide; bij een rode run `/fail` met de link naar de run | 6 uur | 6 uur |
| `uitslagen` | `sync.yml`, na een geslaagde run | `/fail` als een gespeelde sessie meer dan 2 uur na het einde nog geen uitslag heeft en niet afgelast is, met de sessie erin; anders een gewone ping | 2 dagen | 1 uur |
| `reservekopie` | `reservekopie.yml` | de kopie van vannacht is gelukt; `/fail` als hij mislukte | 1 dag | 12 uur |

Waarom die tijden:

- **sync**: gemeten in `sync_runs` over 14 dagen (91 runs): mediaan 3,7 uur
  tussen twee runs, 90% onder 6,2 uur, langste 7,1 uur. Met 6 uur plus 6 uur
  grace komt er geen vals alarm, en een sync die een halve dag stil ligt meldt
  zich wel. Rood was 1 op de 162 runs in 30 dagen, dus `/fail` mag meteen
  melden.
- **uitslagen**: het einde van een sessie is de start plus 1 uur (kwalificatie,
  sprint) of 2 uur (race), plus het halfuur waarin OpenF1 een gratis account
  niets geeft. Twee uur daarna is een uitslag te laat (`scripts/bewaking.mjs`).
  De periode is 2 dagen, zodat een stilgevallen sync alleen via `sync` meldt en
  niet twee keer.
- **reservekopie**: draait elke nacht om 02:41 UTC; 12 uur grace vangt een run
  die GitHub laat liggen.

Een ping die mislukt laat een run nooit falen (`scripts/bewaking.sh`, curl met
time-out en drie pogingen). Zonder secret `HC_PING_KEY` pingen de workflows
niets en draait alles gewoon.

### Uitslagen op tijd

De sync zet nu ook een **wekker voor een uitslag** (`wekker.yml`, dezelfde als
voor de herinneringen): 35 minuten na het einde van een sessie, en zolang de
uitslag er niet is elke keer 30 minuten later, tot 8 uur na het einde. Dat
gebeurt altijd, ook zonder pushabonnementen. Hoogstens één wekker tegelijk; de
vroegste wint. Aanleiding: in de laatste drie raceweekenden kwam de eerste sync
0,1 tot 2,3 uur nadat de uitslag op te halen was, en in Kuala Lumpur pas met
een run met de hand.

### Wat je doet als er een mail komt

- **sync is down of `/fail`**: open de link in de mail (bij `/fail`) of
  GitHub → Actions → "Uitslagen synchroniseren" en kijk naar de laatste run.
  Draai hem met de hand: **Run workflow**. Staat er bovenaan "This scheduled
  workflow is disabled because there hasn't been activity in this repository
  for at least 60 days", zie hieronder.
- **uitslagen `/fail`**: de mail noemt de sessie. Meestal heeft OpenF1 hem nog
  niet; draai de sync met de hand. Blijft het leeg, vul de uitslag in in het
  beheer (Data, de race, "overnemen" of met de hand), of zet de race op
  afgelast als hij niet gereden is.
- **reservekopie down of `/fail`**: Actions → "Reservekopie" → de laatste run.
  Meestal een verlopen of ontbrekend secret (`RESERVEKOPIE_WACHTWOORD`); draai
  hem daarna met de hand.

### 60 dagen zonder activiteit

GitHub zet geplande workflows in een openbare repo uit als er 60 dagen niets
in de repo gebeurt ([GitHub Docs: Disabling and enabling a
workflow](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)).
Wat als activiteit telt staat er niet, en een waarschuwing vooraf ook niet.
Het vangnet is de check `sync`: draait hij niet meer, dan meldt healthchecks
dat binnen een halve dag. Er komen geen nepcommits om dat te voorkomen; een
gedocumenteerde manier zonder commits heb ik niet gevonden (de API kan een
uitgezette workflow weer aanzetten, maar zegt niets over het voorkomen ervan).

Weer aanzetten: GitHub → Actions → de workflow links in de lijst → **Enable
workflow**. Of met de GitHub CLI: `gh workflow enable sync.yml` (en
`wekker.yml`, `reservekopie.yml` en de andere geplande). Draai daarna de sync
één keer met de hand.

### Inrichten (wat jij moet doen)

1. Maak een account op **healthchecks.io** (gratis plan).
2. Open het project (**My First Project** mag) → **Settings** → **Ping key**
   → **Create ping key**. Kopieer hem.
3. GitHub → de repo → **Settings** → **Secrets and variables** → **Actions**
   → **New repository secret**: naam `HC_PING_KEY`, waarde de ping key. Plak
   hem nergens anders (niet in de repo, niet in een chat).
4. Draai elke workflow één keer met de hand (Actions → **Run workflow**):
   "Uitslagen synchroniseren" en "Reservekopie". De eerste ping maakt de checks
   `sync`, `uitslagen` en `reservekopie` vanzelf aan (`?create=1`).
5. Zet in healthchecks per check **Period** en **Grace** zoals in de tabel
   hierboven (de check aanklikken → **Change Schedule**).
6. Eventueel een melding op je telefoon: **Integrations** → **Telegram** of
   **ntfy**, en koppel die aan de drie checks. Mail staat standaard aan.

## 21. De Android-app in de Play Store

Dezelfde app, in een Android-schil (een *Trusted Web Activity*): de schil
opent `https://predicttherace.com/app/` in Chrome, zonder adresbalk. Alles wat
er op de site verandert, staat dus meteen ook in de Android-app. Een nieuwe
versie in de Play Store is alleen nodig als de schil zelf verandert (icoon,
naam, of een nieuwe eis van Google).

### Wat er al klaar staat

- Het project in `android/` (gemaakt met Bubblewrap van Google,
  `scripts/maak-android.mjs`), pakketnaam `com.predicttherace.app`.
- De workflow **Android-app** (`.github/workflows/android.yml`). Na elke merge
  die `android/` raakt (de automerge start hem dan), en met de hand via
  Actions → Android-app → **Run workflow**, maakt hij twee bijlagen bij de
  run:
  - `predicttherace-android-<nr>`: `predicttherace.aab` (voor de Play
    Console), `predicttherace.apk` (om zelf op een telefoon te zetten),
    `vingerafdruk.txt` en `uploadcertificaat.pem`;
  - `predicttherace-winkel-<nr>`: per taal de teksten en plaatjes voor de
    winkelpagina (`scripts/maak-winkel.mjs`).
- De uploadsleutel. De eerste run (24 oktober) heeft hem gemaakt en bewaard
  in de privé-map `android` in Supabase Storage (`scripts/android-sleutel.mjs`).
  Daar kan alleen de sleutel bij die de workflows al gebruiken. Je hoeft er
  niets mee. Zijn vingerafdruk staat al in `site/android.mjs`.
- `.well-known/assetlinks.json` op het domein, uit `site/android.mjs`.

### Stap 1. Een ontwikkelaarsaccount bij Google (één keer)

1. Ga naar **play.google.com/console** en log in met het Google-account
   waarmee je de app wilt beheren.
2. Kies een **persoonlijk** account (of **organisatie**, alleen met een bedrijf
   met een D-U-N-S-nummer).
3. Betaal de eenmalige registratiekosten en doe de identiteitscontrole (een
   foto van je ID en soms je telefoonnummer). Dat kan een paar dagen duren.

Let op bij een persoonlijk account: Google wil eerst een **gesloten test met
minstens 12 testers die 14 dagen achter elkaar meedoen**. Pas daarna kun je
de app voor iedereen uitbrengen. Vraag dus 12 of meer mensen met een
Android-telefoon (bijvoorbeeld uit je poule) om hun Gmail-adres. Een
organisatie-account heeft die regel niet.

### Stap 2. De app aanmaken

Play Console → **App maken** (*Create app*):

- Naam: **Predict the Race**
- Standaardtaal: **Engels (Verenigde Staten)**; Nederlands en de andere talen
  komen erbij als vertaling.
- App of game: **App**. Gratis.
- De verklaringen aanvinken.

### Stap 3. De bestanden ophalen

GitHub → **Actions** → **Android-app** → de bovenste groene run op main →
onderaan bij **Artifacts** de twee bijlagen downloaden en uitpakken. Een
bijlage blijft 30 dagen staan; daarna een nieuwe run starten met **Run
workflow**.

### Stap 4. De gesloten test

1. **Testen en releasen** (*Test and release*) → **Testen** → **Gesloten
   testen** (*Closed testing*) → een track maken.
2. **Testers**: een e-maillijst met de adressen van je testers. Kopieer de
   aanmeldlink en stuur die naar ze: via die link installeren ze de app.
3. **Nieuwe release** → upload `predicttherace.aab`. Google vraagt of het de
   sleutel voor app-ondertekening mag beheren: **ja** (Play App Signing).
4. Bij de releaseopmerkingen: de tekst uit `changelogs/default.txt` per taal
   (in de winkel-bijlage).
5. Opslaan → Beoordelen → Uitrollen.
6. **Stuur mij daarna de vingerafdruk van Google**: **Testen en releasen** →
   **App-integriteit** (*App integrity*) → **App-ondertekening** (*App
   signing*) → bij "Certificaat van sleutel
   voor app-ondertekening" de regel **SHA-256**. Die is openbaar, geen geheim.
   Ik zet hem in `site/android.mjs`; tot dan opent de app met een adresbalk.

### Stap 5. De winkelpagina

**Store-aanwezigheid** (*Store presence*) → **Hoofdvermelding in de Store**
(*Main store listing*). Per taal (via
**Vertalingen beheren**: nl-NL, de-DE, fr-FR, es-ES, it-IT, pt-BR) uit de map
van die taal in de winkel-bijlage:

| veld | bestand |
|---|---|
| App-naam | `title.txt` |
| Korte beschrijving | `short_description.txt` |
| Volledige beschrijving | `full_description.txt` |
| App-icoon | `images/icon.png` |
| Feature graphic | `images/featureGraphic.jpg` |
| Screenshots telefoon | `images/phoneScreenshots/` (alle vier) |

Bij **Store-instellingen**: categorie **Sport**, e-mail
`contact@predicttherace.com`, website `https://predicttherace.com`.

### Stap 6. App-content

**Beleid** → **App-content** (*Policy* → *App content*), alles langs:

- **Privacybeleid**: `https://predicttherace.com/en/privacy/`
- **Advertenties**: nee.
- **App-toegang**: alle functionaliteit is beschikbaar zonder speciale
  toegang (de app maakt zelf een anoniem account; een poule maken of meedoen
  met de open poule `80C98C` kan meteen).
- **Contentclassificatie**: de vragenlijst. Geen geweld, geen gokken (er is
  geen inleg en er zijn geen prijzen). Spelers zien elkaars naam in een poule;
  er is geen chat.
- **Doelgroep**: de leeftijden 16-17 en 18+.
- **Account verwijderen**: in de app onder Profiel, en op het web:
  `https://predicttherace.com/en/privacy/#how-long`.
- **Gegevensveiligheid**, zoals de privacyverklaring het zegt:
  - De app verzamelt gegevens, versleuteld onderweg, en je kunt ze laten
    verwijderen.
  - **Naam** (de naam in je poule): verplicht, voor de app zelf.
  - **E-mailadres**: optioneel, alleen als je je account koppelt.
  - **Gebruikers-ID's** (het anonieme account): verplicht, voor de app zelf.
  - **App-activiteit** (je voorspellingen): verplicht, voor de app zelf.
  - **App-interacties** (Google Analytics): optioneel, alleen met je ja, voor
    analyse.
  - **Apparaat-ID's** (het adres voor meldingen): optioneel, alleen als je
    meldingen aanzet.
  - Niets wordt gedeeld met anderen of verkocht.

### Stap 7. Voor iedereen uitbrengen

Na 14 dagen testen met 12 testers: **Dashboard** → **Productietoegang
aanvragen** (*Apply for production*), de vragen beantwoorden en wachten op de beoordeling (meestal een
paar dagen). Daarna **Productie** → **Nieuwe release** → dezelfde of een
nieuwere `.aab` → uitrollen. **Zeg het mij als hij erin staat**: dan zet ik de
link naar de Play Store op de site (`winkel` in `site/android.mjs`).

### Een nieuwe versie

Alleen bij een ander icoon of een andere naam, of als Google een nieuwe
Android-versie verplicht (dat gebeurt elk jaar eind augustus). Ik werk
`android/` bij; na de merge maakt de workflow een nieuwe `.aab` met een hoger
versienummer, en die upload je bij een nieuwe release.

### Als de uploadsleutel kwijt is

Hij staat in Supabase → **Storage** → map `android` →
`uploadsleutel.json`. Haal hem daar nooit weg. Is hij toch weg: in de Play
Console → **App-integriteit** → **Reset van uploadsleutel aanvragen**. Start
de workflow; die maakt een nieuwe sleutel en zet `uploadcertificaat.pem` in de
bijlage. Dat bestand upload je bij de aanvraag. Google zet de nieuwe sleutel
binnen een paar dagen aan.
