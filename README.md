# Frontend Fika 2027

En responsiv one-pager för den fiktiva konferensen **Frontend Fika 2027**: en endagskonferens i
Stockholm om tillgänglig, snabb och mänsklig webb. Sidan innehåller program, talargalleri,
biljettnivåer och praktisk information med en statisk karta.

## Kom igång

```bash
npm install        # installerar Sass, Prettier, Stylelint, html-validate och sharp
npm run build      # kompilerar src/scss/main.scss → css/main.css
npm run watch      # kompilerar om vid varje ändring
npm run lint       # Stylelint + html-validate + Prettier-kontroll
npm run format     # formaterar allt med Prettier (.prettierrc.json)
npm run images     # genererar om talarporträtt och karta (AVIF + WebP)
```

Öppna sedan `index.html` via en lokal server, till exempel `python -m http.server`.
Den kompilerade CSS:en (`css/main.css`) checkas in så att sidan fungerar direkt, till exempel på
GitHub Pages.

## Teknik

| Del         | Val                                                                    |
| ----------- | ---------------------------------------------------------------------- |
| CSS         | **Sass** (SCSS) med `@use`/`@forward`, mixins och en brytpunktsmap     |
| Formatering | Prettier med konfigurationsfil `.prettierrc.json`                      |
| Lint        | Stylelint (`stylelint-config-standard-scss`) och html-validate         |
| Bilder      | SVG-illustrationer som exporteras till AVIF/WebP med `sharp`           |
| JavaScript  | Inget. Allt (hover, fokus, mjuk scroll, tema) är löst med HTML och CSS |

### Filstruktur

```text
index.html
css/main.css               ← kompilerad, rör inte för hand
src/scss/
  main.scss                ← importerar allt i rätt ordning
  abstracts/               ← brytpunkter och mixins (genererar ingen CSS)
  base/                    ← reset, designtokens/tema, grundtypografi och fokus
  layout/                  ← site-header, site-footer, section
  components/              ← button, hero, schedule, speaker-card, ticket, practical …
img/speakers/, img/map/    ← genererade bilder i två storlekar och två format
scripts/generate-images.mjs
docs/lighthouse-mobile.png
```

## Namnkonvention: BEM

Alla egna klassnamn följer **BEM** (Block, Element, Modifier) i kebab-case:

```text
.block                 .speaker-card
.block__element        .speaker-card__image
.block--modifier       .ticket--featured
```

- Ett **block** är en fristående komponent (`.hero`, `.schedule`, `.ticket`). Varje block har en
  egen partial i `src/scss/components/` eller `src/scss/layout/`.
- **Element** skrivs alltid som `block__element`. Element nästas aldrig i flera led, så det heter
  `.hero__fact-label` och inte `.hero__fact__label`.
- **Modifierare** läggs till bredvid basklassen: `class="ticket ticket--featured"`.
- Två hjälpklasser saknar element: `.visually-hidden` och `.skip-link`. De räknas som egna block.
- Konventionen kontrolleras automatiskt med Stylelint-regeln `selector-class-pattern` i
  `.stylelintrc.json`.

## Hur kraven uppfylls

| Krav                         | Lösning                                                                                                                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Program (minst 5 punkter)    | 6 föreläsningar och 4 pauser i en `<ol>` med `<time datetime>`                                                                                                                 |
| Talargalleri (minst 5)       | 6 talarkort med `<picture>` (AVIF + WebP, `srcset`/`sizes`)                                                                                                                    |
| Biljettnivåer (minst 3)      | 4 nivåer: Student, Konferens, Konferens + After work, Utställare                                                                                                               |
| Praktisk info och karta      | `<dl>` med datum, tider, adress, resväg, tillgänglighet och mat, plus en statisk kartbild i `<figure>`                                                                         |
| Ramverk eller preprocessor   | Sass, och alla selektorer är skrivna för hand                                                                                                                                  |
| Avancerade selektorer        | Se listan nedan                                                                                                                                                                |
| CSS-animation                | `@keyframes steam-rise`: ångan från koppen i hero, förskjuten med `:nth-child()`                                                                                               |
| `prefers-reduced-motion`     | Animationen körs bara i `@media (prefers-reduced-motion: no-preference)`, och ett globalt skyddsnät stänger av transitioner och mjuk scroll vid `reduce`                       |
| Ljust/mörkt tema             | Designtokens som CSS custom properties i `base/_theme.scss`, mörka värden i `@media (prefers-color-scheme: dark)`. Även `color-scheme`, `theme-color` och favicon följer temat |
| Hover-effekt med tangentbord | Talarkort: svartvit bild blir färg och ett detaljblad glider upp vid `:is(:hover, :focus-within)`. På pekskärmar (`hover: none`) visas detaljerna alltid                       |
| Navigation                   | `<nav>` med ankarlänkar till `#program`, `#talare`, `#biljetter` och `#praktiskt`, mjuk scroll och `scroll-padding-top` för den klistriga headern                              |
| Responsivitet                | Mobile first med brytpunkter i `em`, `grid` för tvådimensionella layouter och `flex` för rader (nav, knappar, faktarutor)                                                      |
| Fokus                        | Egen `:focus-visible` med 3 px kontur, offset och halo, samt en skip-link                                                                                                      |
| Landmärken och rubriker      | `header`, `nav`, `main` och `footer`. Exakt en `h1`, sedan `h2` per sektion och `h3` för kort och programpunkter                                                               |
| Bilder                       | `alt`, `width`, `height`, `loading="lazy"` och `decoding="async"`. Moderna format, största filen är 15 kB                                                                      |

### Avancerade selektorer

| Typ                        | Exempel (fil)                                                                  |
| -------------------------- | ------------------------------------------------------------------------------ |
| Barnselektor `>`           | `.practical__facts > .practical__fact:first-child` (`_practical.scss`)         |
| Syskonselektor `+`         | `.section__title + .section__intro` (`_section.scss`)                          |
| Strukturella pseudoklasser | `.section:nth-of-type(odd)`, `.hero__steam-line:nth-child(2)`                  |
| Pseudoklasser              | `:focus-visible`, `:focus-within`, `:is()`, `:target`, `:hover`                |
| Pseudo-element             | `::before` (accentlist i programmet, bockar), `::after` (pilar), `::selection` |
| Attributselektorer         | `.ticket__cta[href^="mailto:"]::before`, `a[href^="https://"]::after`          |

Dekorativa tecken i `content` använder alt-text-syntaxen (`content: "✓" / ""`) så att
skärmläsare hoppar över dem.

### Kontrast (WCAG AA)

| Par                           | Ljust  | Mörkt  |
| ----------------------------- | ------ | ------ |
| Brödtext mot bakgrund         | 15.4:1 | 16.0:1 |
| Dämpad text mot bakgrund      | 7.6:1  | 10.2:1 |
| Accent (länkar) mot bakgrund  | 5.6:1  | 8.8:1  |
| Knapptext mot accent          | 6.0:1  | 8.8:1  |
| Sekundärfärg (tider) mot ytor | 6.0:1  | 10.7:1 |

### Testat

- **Bredder:** ingen horisontell scroll och inga klippta element vid 320, 768, 1024 och 1440 px.
  Jag testade också 720 × 450 och 480 × 300, vilket motsvarar 200 % och 300 % zoom på 1440 px.
  Kontrollen gjordes med ett skript i DevTools som letar efter element utanför viewporten.
- **Tangentbord:** tabbordningen följer den visuella ordningen. Fokus på ett talarkort visar
  samma information som hover.
- **Validering:** `npm run lint` passerar (html-validate, Stylelint och Prettier).
  [W3C:s Nu-validator](https://validator.w3.org/nu/) ger **0 fel och 0 varningar**. Den ger
  bara info-meddelanden om att void-element som `<meta />` har avslutande snedstreck. Det är
  Prettiers standardformat, och snedstrecket påverkar inte hur sidan tolkas.

## Lighthouse

Testet är kört i mobilläge med Lighthouse 12 mot en lokal server:
**Performance 99, Accessibility 100, Best Practices 100, SEO 100**.

![Lighthouse-resultat i mobilläge: Performance 99, Accessibility 100, Best Practices 100, SEO 100](docs/lighthouse-mobile.png)

## AI-logg och process

**Verktyg:** Claude Code (modellen Claude Opus 5.5) i Claude-skrivbordsappen, tillsammans med
skill-paketet [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills). AI:n
använde främst skillsen _frontend-ui-engineering_, _accessibility-engineering_,
_performance-optimization_ och _git-workflow-and-versioning_.

### Så gick jag till väga

1. **Prompt.** Jag bad AI:n bygga hela hemsidan som en one-pager för ett konferensevent, med
   program, talare, biljetter med priser och praktisk information. Nischen fick AI:n välja helt
   själv, och den valde Frontend Fika. Jag bad den också grunda besluten i fakta och säga till
   när den var osäker.
2. **Skills som kvalitetsribba.** Agent-skillsen styrde arbetssättet: mobile first, testning vid
   320/768/1024/1440 px, inga "AI-typiska" lila gradienter, små commits med conventional commits
   och mätning före optimering.
3. **Inkrementellt bygge.** Sidan byggdes sektion för sektion: skelett, tokens och tema,
   header/hero, program, talare, biljetter och praktisk info. Varje del lintades, granskades i
   webbläsaren och committades innan nästa påbörjades.
4. **Verifiering.** html-validate, Stylelint, ett kontrastskript, ett overflow-skript i
   webbläsaren vid alla bredder, manuell tabb-test och Lighthouse i mobilläge.

### Insikter

- **AI:n hittade en bugg via test, inte via kodläsning.** På 320 px blev sidan 1 248 px bred.
  Grid-spåren hade värdet `auto` och växte till bildernas inneboende bredd. Lösningen var
  `minmax(0, 1fr)`. Det hade varit lätt att missa utan det automatiska overflow-testet.
- **Fokus måste testas med riktigt tangentbord.** Att anropa `focus()` från skript triggade inte
  `:focus-visible` i testwebbläsaren. Först med riktiga Tab-tryck syntes fokusringen.
- **Prettier och validatorer kan krocka.** html-validate klagade på Prettiers `<meta />`, så
  `html-validate:prettier`-förinställningen används.

### Kritisk självreflektion och framtida förbättringar

- W3C:s Nu-validator kräver Java och gick inte att köra lokalt. Därför användes html-validate
  under bygget och W3C:s onlinetjänst som slutkontroll.
- Bilderna är illustrationer genererade med kod, inte foton. Det gav små filer och inga
  licensfrågor, men en riktig konferens skulle ha porträttfoton.
- Kartan är illustrerad och inte skalenlig. En riktig sajt borde använda en statisk karta från
  OpenStreetMap med korrekt attribution.
- Skärmläsartest (NVDA) är **inte** gjort. Det behöver göras manuellt.

### Mina egna kunskapsluckor och vad jag lärde mig

1. Färger och avstånd kan ligga som variabler. Då räcker det att byta värdena för att få ett
   mörkt tema.
2. Med BEM-klassnamn som `.ticket__price` ser man direkt vilken del en klass hör till. Att dela
   upp Sass i flera filer är nytt för mig och jag förstår inte allt än.
3. Grid med `repeat(auto-fill, minmax(...))` gör att korten bryter rad av sig själva, och
   `minmax(0, 1fr)` behövdes för att sidan inte skulle bli för bred på mobilen.
4. Man ska testa på riktigt, med tangentbordet, på olika skärmbredder och med verktyg som
   Lighthouse, och inte bara titta i sin egen webbläsare.
