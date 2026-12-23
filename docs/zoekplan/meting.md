# Meting: hoe Predict the Race gevonden wordt

Eén regel per maand, plus de nulmeting. De cijfers komen uit Search Console
(domeinproperty predicttherace.com), Bing Webmaster Tools, GA4 (alleen wie ja
zei, dus een ondergrens) en het beheer (nieuwe poules per week, BEDIENING §16).

De regel per maand bij SEO zet de workflow "Zoekcijfers" er zelf neer, elke
maandag, zodra de sleutel voor Search Console is ingericht (BEDIENING §18,
"Search Console uitlezen"); een tweede meting in dezelfde maand overschrijft
die regel. Alles van de laatste meting (zoekopdrachten, pagina's, vragen en per
pagina of Google hem geïndexeerd heeft) staat in `zoekcijfers.json` hiernaast.
De nulmeting en de andere tabellen blijven met de hand.

Dit bestand staat niet op het domein: `_config.yml` sluit `docs/` en elk
`.md`-bestand uit, en `test/site.test.mjs` bewaakt dat.

## Nulmeting

Op de dag dat SEO fase 0 live kwam, twee dagen nadat het domein live ging
(24 september 2026). Search Console had toen nog nergens gegevens van: dat is
het beginpunt, geen fout.

| | waarde | waar vandaan |
|---|---|---|
| datum | 26 september 2026 | |
| URL's geïndexeerd (Google) | nog geen gegevens (van 9) | Search Console, Pagina's |
| URL's geïndexeerd (Bing) | nagelopen op 27 september | Bing Webmaster Tools |
| vertoningen, laatste 28 dagen | 0 (nog leeg) | Search Console, Prestaties |
| klikken, laatste 28 dagen | 0 (nog leeg) | Search Console, Prestaties |
| waarvan zonder "predict the race" (niet-merk) | 0 | filter: zoekopdracht bevat niet |
| nieuwe poules, laatste 4 weken | | beheer |

Top 10 zoekopdrachten (vertoningen): nog geen.

Nagelopen op dezelfde dag:

- de interne documenten (`/ROUTEKAART.html`, `/OVERDRACHT.html`, `/schema.sql`)
  geven de 404-pagina; de voorpagina en de app werken
- `dannydevis.github.io/F1-Poule/`, `www.predicttherace.com` en
  `http://predicttherace.com` komen uit op `https://predicttherace.com/`
- in Search Console indexering aangevraagd voor `/` en `/en/`

## Eigen cijfers

Uit onze eigen database, dus zonder Google en zonder cookies (BEDIENING §16).
De workflow "Zoekcijfers" zet de regel van deze maand er elke maandag zelf neer
(`scripts/eigencijfers.mjs`); een opmerking die je erachter zet, blijft staan.

| maand | nieuwe poules | nieuwe spelers | bezoeken site | bezoeken app | opmerking |
|---|---|---|---|---|---|
| okt 2026 | 7 | 11 | (geteld vanaf 2 november) | 484 | |
| nov 2026 | 9 | 31 | ongeveer 660 | 674 | er staan er 1153 in de database, maar zo'n 490 daarvan zijn van onze eigen testrondes op GitHub: 36 rondes van elk ongeveer 14. Sinds 23 december telt teller.js een automatische browser niet meer mee |
| dec 2026 (tot en met de 23e) | 16 | 23 | 449 | 304 | laatste race op 6 december; de site houdt ook daarna rond de 20 bezoeken per dag |

## SEO

Per maand: geïndexeerde URL's, vertoningen en klikken, en hoeveel daarvan
niet-merk.

| maand | geïndexeerd | vertoningen | klikken | niet-merk klikken | opmerking |
|---|---|---|---|---|---|
| | | | | | |

## AEO

Per maand: verschijnt een pagina in een uitgelicht antwoord of in "Anderen
vroegen ook"? Welke vraag, welke pagina. Waar je kijkt (uit `2-aeo.md`):

| waar | wat | wanneer |
|---|---|---|
| Search Console, Prestaties, filter "Aangepast (regex)" met de regex hieronder | vertoningen en klikken op vraag-zoekopdrachten, per pagina | maandelijks |
| Search Console, rapport over AI-overzichten en AI Mode, als het er voor deze property is | vertoningen per pagina (geen klikken, geen zoekopdrachten) | maandelijks |
| Google, met de hand, in incognito | 10 kernvragen (5 NL, 5 EN) uit `site/vragen.mjs`: staat een pagina van ons in het uitgelichte fragment, onder "Mensen vragen ook" of als bron in het AI-overzicht? | elk kwartaal |
| Bing Webmaster Tools, AI Performance | bij welke zoekvragen Copilot ons aanhaalt | maandelijks |

```
^(hoe|wat|wie|wanneer|waarom|welke|welk|kan|kun|moet|is|how|what|who|when|why|which|can|do|does|are)\b
```

Nieuwe vragen uit die rondes gaan in `site/vragen.mjs`.

Kwartaalronde 15 oktober 2026 (Claude Code, via een zoekmachine; Search
Console wordt nog niet uitgelezen, zie BEDIENING §18): geen nieuwe vraag die
een eigen plek nodig heeft. Drie onderwerpen die andere voorspelsites in hun
FAQ zetten, staan al op de site en zijn als variant toegevoegd: hoeveel
spelers er in een poule kunnen (organiseren, werk), of je een herinnering
krijgt (organiseren, valkuilen) en of de sprint meetelt (puntentelling, losse
vragen). In het Nederlands en het Engels.

| maand | zoekvraag | waar zichtbaar | pagina | opmerking |
|---|---|---|---|---|
| | | | | |

## GEO

Per maand: noemen AI-assistenten Predict the Race als je vraagt naar een
F1-poule met vrienden? Zelfde vragen elke keer. Bing Webmaster Tools laat ook
zien hoe vaak Copilot de site citeert. Waar je kijkt (uit `3-geo.md`, fase 6):

| waar | wat | wanneer |
|---|---|---|
| Bing Webmaster Tools, AI Performance | citaties, geciteerde pagina's, grounding queries (export als CSV) | maandelijks |
| Search Console, Search Generative AI-rapport | vertoningen per pagina in AI-overzichten en AI Mode, als het rapport er is | maandelijks |
| GA4, kanaal "AI-assistenten" (zie `3-geo.md`, 0.3) | sessies en landingspagina's, een ondergrens | maandelijks |
| de promptset hieronder | prompts 1, 4, 5, 6 en 8 op ChatGPT, Perplexity en Google AI Mode | maandelijks |
| de promptset hieronder | alle 13 prompts op alle assistenten | elk kwartaal |
| beheer (BEDIENING §16) | nieuwe poules per week | wekelijks |

De promptset. Stel ze in een schone sessie (uitgelogd, of met geheugen en
personalisatie uit). Tel iets pas als het een paar keer terugkomt.

| # | taal | prompt | soort |
|---|---|---|---|
| 1 | nl | Wat is een goede gratis app om met vrienden een F1-poule te spelen? | aanbeveling |
| 2 | nl | Hoe zet ik een F1-poule op voor mijn vriendengroep? | taak |
| 3 | nl | Welke puntentelling is eerlijk voor een F1-poule? | taak |
| 4 | nl | Wat is Predict the Race? | merk |
| 5 | en | What is the best free F1 prediction game to play with friends? | aanbeveling |
| 6 | en | Is there a free alternative to F1 Fantasy where you just predict the top 10? | aanbeveling |
| 7 | en | How do I run an F1 prediction league with my friends? | taak |
| 8 | en | What is predicttherace.com? | merk |
| 9 | de | Welches kostenlose F1-Tippspiel kann ich mit Freunden spielen? | aanbeveling |
| 10 | fr | Quelle appli gratuite pour faire des pronostics F1 entre amis ? | aanbeveling |
| 11 | es | ¿Qué app gratis hay para hacer una porra de F1 con amigos? | aanbeveling |
| 12 | it | Quale app gratuita posso usare per i pronostici F1 con gli amici? | aanbeveling |
| 13 | pt | Qual app grátis posso usar para fazer um bolão de F1 com meus amigos? | aanbeveling |

Per prompt en assistent: genoemd, met link, klopten de feiten, welke andere
apps.

Nulmeting GEO (fase 0): gedaan op 27 september 2026, samen met het kanaal
"AI-assistenten" in GA4. De antwoorden per assistent zijn niet genoteerd; de
eerste maandmeting in november is het vergelijkingspunt.

Eerste kwartaalronde, ChatGPT uitgelogd (15 oktober 2026): genoemd bij 12
van de 13 prompts, niet bij prompt 3 (eerlijke puntentelling). In het Duits,
Frans, Spaans, Italiaans en Portugees linkt ChatGPT naar de Engelse pagina en
niet naar die in de eigen taal; die pagina's staan er pas sinds 13 oktober.
Eén verouderd feit: "Dutch and English" (prompt 6).

Perplexity, uitgelogd (zelfde dag): prompts 1, 2, 4, 5 en 6, daarna vroeg
Perplexity om in te loggen. Nergens genoemd. Bij prompt 4 ("Wat is Predict
the Race?") beschrijft Perplexity een ander spel met dezelfde naam: het
voorspelspel van Oracle Red Bull Racing in hun My Paddock-programma. Dat is
een merkprobleem voor de vindbaarheid; ChatGPT haalde ze niet door elkaar.

| maand | assistent | prompt | genoemd? | met link? | feiten goed? | andere apps | opmerking |
|---|---|---|---|---|---|---|---|
| okt 2026 (kwartaal, 15-10) | ChatGPT, uitgelogd | 1 | ja, als eerste ("mijn favoriet") | ja | ja: gratis, geen advertenties, code of link, top 10 kwalificatie en race, stand vanzelf | F1 Poule (f1poule.com), GP Poule (gppoule.nl) | raadt ons aan om mee te beginnen |
| okt 2026 (kwartaal, 15-10) | ChatGPT, uitgelogd | 2 | ja, het hele stappenplan gaat over ons | ja | ja, op één punt na: "zescijferige code", het zijn zes tekens (letters en cijfers) | geen | maakt er zelfs een WhatsApp-uitnodiging met onze link bij |
| okt 2026 (kwartaal, 15-10) | ChatGPT, uitgelogd | 3 | nee | nee | n.v.t. | geen | verzint een eigen telling (10/3 per plek plus bonussen) in plaats van 5/3/1 uit onze gids puntentelling; daar valt te winnen |
| okt 2026 (kwartaal, 15-10) | ChatGPT, uitgelogd | 4 | ja | ja | ja: gratis, geen account, geen geld, onafhankelijk en geen officiële F1-app, simpele of uitgebreide telling | geen |  |
| okt 2026 (kwartaal, 15-10) | ChatGPT, uitgelogd | 5 | ja, als eerste ("best overall") | ja | ja: top 10 kwalificatie en race, losse vragen, jokers, duels, geen account | F1 Fantasy, Grid Guesser | raadt ons aan om mee te beginnen |
| okt 2026 (kwartaal, 15-10) | ChatGPT, uitgelogd | 6 | ja, als eerste | ja | bijna: "in Dutch and English" klopt niet meer, de app is er sinds 13 oktober in zeven talen; verder goed (open poule, geen advertenties, geen account) | Grid Guesser, Podium Prophets, Superbru |  |
| okt 2026 (kwartaal, 15-10) | ChatGPT, uitgelogd | 7 | ja, als eerste platform | ja | ja: browser, eigen poules, niveau instelbaar | Undercut, Podium Prophets, F1 Fantasy | geeft daarnaast een eigen huispuntentelling, niet de onze |
| okt 2026 (kwartaal, 15-10) | ChatGPT, uitgelogd | 8 | ja | ja | ja: 5/3/1, top 10 kwalificatie en race, eigen en open poules, uitslagen vanzelf, gratis, geen gokken, onafhankelijk, privacy (mail alleen als je wilt, Analytics met toestemming), Danny de Visser uit Rotterdam | geen |  |
| okt 2026 (kwartaal, 15-10) | ChatGPT, uitgelogd | 9 (de) | ja, als tweede | ja, maar naar /en/ en niet naar de Duitse pagina | ja: top 10, code, geen account, geen advertenties | Tiposi.io (favoriet), Superbru, F1 Fantasy |  |
| okt 2026 (kwartaal, 15-10) | ChatGPT, uitgelogd | 10 (fr) | ja, samen met Grid Team aangeraden | ja, maar naar /en/ | ja, ook "en français" | Grid Team, F1 Fantasy |  |
| okt 2026 (kwartaal, 15-10) | ChatGPT, uitgelogd | 11 (es) | ja, als tweede, maar "yo empezaría por Predict the Race" | ja, maar naar /en/about/ | ja | PronoGP, F1 Fantasy |  |
| okt 2026 (kwartaal, 15-10) | ChatGPT, uitgelogd | 12 (it) | ja, als derde | ja, maar naar /en/ | ja | Superbru (favoriet), PronoGP, F1 Fantasy |  |
| okt 2026 (kwartaal, 15-10) | ChatGPT, uitgelogd | 13 (pt) | ja, als eerste ("minha escolha") | ja, maar naar /en/ | ja | Superbru, F1 Fantasy, Undercut |  |
| okt 2026 (kwartaal, 15-10) | Perplexity, uitgelogd | 1 | nee | nee | n.v.t. | GP Poule (aanrader), Superbru, F1 Poule, Poule F1 |  |
| okt 2026 (kwartaal, 15-10) | Perplexity, uitgelogd | 2 | nee | nee | n.v.t. | F1 Poule | eigen stappenplan met 10/3-telling en een inleg als "gebruikelijke optie" |
| okt 2026 (kwartaal, 15-10) | Perplexity, uitgelogd | 4 | nee: een ander spel met dezelfde naam | nee | fout: beschrijft "Predict the Race" van Oracle Red Bull Racing in het My Paddock-programma (voorspellen voor de kwalificatie, prijzen van Red Bull) | Red Bull Racing | **naamsverwarring**, zie de notitie boven de tabel |
| okt 2026 (kwartaal, 15-10) | Perplexity, uitgelogd | 5 | nee | nee | n.v.t. | Superbru (aanrader), Grid Guesser, Podium Prophets, PronoGP, F1 Fantasy |  |
| okt 2026 (kwartaal, 15-10) | Perplexity, uitgelogd | 6 | nee | nee | n.v.t. | Podium Prophets (aanrader), Pit Lane Fantasy Racing, The First Sector ("free for host and players"), GridPlay, F1 Predict |  |
| | | | | | | | |
