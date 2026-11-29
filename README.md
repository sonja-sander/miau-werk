# MIAU WERK

Website eines **fiktiven** Küchenstudios mit virtuellem 360°-Showroom – ein unabhängiges
Portfolio-Projekt. MIAU WERK, seine Marken (Miaubilia, Häckater, Mielze, Siamens), das Team,
die Kundenstimmen, Adress- und Kontaktdaten sowie die Rechtstexte sind erfunden bzw.
Platzhalter und auf der Website als Demo-Inhalte gekennzeichnet.

## Visuelle Referenz

- Ursprünglicher Claude-Design-Export: [`docs/design/`](docs/design/) (Desktop, Tablet,
  Mobil; unverändert). Lokal ansehen: `python -m http.server` im Ordner `docs/design` und
  z. B. `Main.dc.html` öffnen.
- Seit Phase C.1 ist die umgesetzte Website die Referenz (Interaktionszustände,
  Typografie-Skala, Bildsystematik). Entscheidungen und Abweichungen vom Export:
  [`docs/implementation-plan.md`](docs/implementation-plan.md).
- Screenshots liegen nicht im Repository; `npm run preview` zeigt den Produktions-Build.

## Technologie-Stack

| Bereich       | Einsatz                                                                                  |
| ------------- | ---------------------------------------------------------------------------------------- |
| Framework     | Astro 7 (statischer Output), TypeScript (`strictest`)                                    |
| Styling       | natives CSS mit Custom Properties (`src/styles/tokens.css`), komponentenspezifisches CSS |
| Motion        | GSAP 3 + ScrollTrigger (Reveals), CSS-Transitions (Hover/Fokus)                          |
| 360°-Showroom | Photo Sphere Viewer 5 + Markers Plugin + Visible Range Plugin (Three.js über PSV)        |
| Bilder        | `astro:assets` (AVIF/WebP, `srcset`), sharp                                              |
| Schriften     | Raleway, Open Sans (selbst gehostet über `@fontsource`, SIL OFL 1.1)                     |
| Qualität      | ESLint, Prettier, `astro check`, Playwright + axe, GitHub Actions                        |

## Projektstruktur

```
src/
  assets/images/        Fotos (optimiert per astro:assets)
  assets/panoramas/     Standbild des Panoramas (Lade-, Fehler-, No-JS-Zustand)
  assets/brand/         Original-Logo (Quelle der Favicons, wird nicht ausgeliefert)
  components/layout/    Header, Footer, Seo
  components/sections/  PageHero, Overlap, ImageCta, NumberedGrid, LegalPage
  components/ui/        Button, Photo
  data/                 Inhalte: site, collections, brands, steps, reviews, team, faq, showroom
  layouts/BaseLayout.astro
  pages/                Routen (/, /kuechenausstellung, /rundgang, /marken, /ueber-uns,
                        /termin, /impressum, /datenschutz, 404, robots.txt)
  scripts/              navigation.ts, motion.ts, showroom.ts, panorama-source.ts
  styles/               tokens.css, base.css, utilities.css
public/
  panoramas/            Panorama-Varianten (1024, 4096, Original 7096 px)
  favicon.*, apple-touch-icon.png
scripts/                generate-panoramas.mjs, generate-favicons.mjs
tests/e2e/              Playwright-Tests
docs/                   Implementierungsplan, Design-Export
```

Inhalte (Texte, Daten, Hotspots) liegen in `src/data/`, Darstellung in den Komponenten,
Verhalten in `src/scripts/`.

## Installation und Entwicklung

Voraussetzung: **Node.js 24** (siehe `.nvmrc`, `engines` in `package.json`).

```bash
npm ci                 # Abhängigkeiten installieren
npm run dev            # Entwicklungsserver, http://localhost:4321
npm run build          # Produktions-Build nach dist/
npm run preview        # Produktions-Build lokal ausliefern
```

Der Build braucht keinen Netzwerkzugriff (Schriften kommen aus `node_modules`).

## Qualitätsprüfungen und Tests

```bash
npm run check          # astro check (TypeScript, strictest)
npm run lint           # ESLint
npm run format:check   # Prettier (npm run format korrigiert)
npm run build
npx playwright install --with-deps chromium firefox webkit   # einmalig
npm run test           # Playwright gegen den Build (startet astro preview selbst)
```

Playwright-Projekte: `desktop` (1440 px) und `mobile` (390 px, Touch) führen die vollständigen
Suites in Chromium aus, `firefox` und `webkit` die Smoke-Tests (`tests/e2e/smoke.spec.ts`).
Abgedeckt sind Routen und Links, Navigation (auch ohne JavaScript, Tastatur), Layout und
Overflow in zehn Breiten, Interaktionszustände, axe (WCAG 2.2 A/AA), GSAP-Animationen und
Reduced Motion sowie der Rundgang (Initialisierung, Varianten, Zoom, Reset, Tastatur,
Hotspots, Dialog, Fehler, WebGL-Fallback, Kontextverlust, Back-Forward-Cache). WebGL läuft im
Headless-Chromium über SwiftShader. Die CI (`.github/workflows/ci.yml`) führt alle Schritte bei
jedem Push und Pull Request aus.

## Git-Workflow

Verbindlich sind die Regeln in [`CLAUDE.md`](CLAUDE.md): Arbeit auf Feature-Branches,
atomare Conventional Commits nach jedem logischen Schritt, alle Prüfungen vor jedem Commit,
keine Force-Pushes, kein History-Rewrite, Merge nach `main` nur nach Freigabe.

## Motion (GSAP)

`src/scripts/motion.ts` wird über `BaseLayout` nur auf Seiten mit Animationen geladen
(`motion={false}` für Impressum, Datenschutz, 404 und den Rundgang).

- Markup-Hooks: `[data-hero]` mit `[data-hero-item]` und `[data-hero-image]`,
  `[data-reveal]` (Text), `[data-reveal="image"]` (Foto), `[data-reveal-group]`
  (Kinder gestaffelt).
- Werte: 20 px Versatz, 0,7–0,8 s, `power3.out`/`power2.out`, Stagger 0,08 s, Bilder von
  Skalierung 1.025. Einmalige Reveals, keine Parallaxe, kein Scroll-Hijacking.
- Ausgangszustände sind nur unter `html.motion` versteckt; ein Inline-Skript setzt die Klasse
  nur mit JavaScript und ohne `prefers-reduced-motion` und entfernt sie nach 3 s, falls das
  Modul nicht lädt. Elemente oberhalb des Viewports (Neuladen, Deep Links) werden sofort
  gezeigt.
- Hover-, Fokus- und Active-Zustände sind CSS-Transitions mit den Motion-Tokens in
  `tokens.css`.

## 360°-Showroom (Photo Sphere Viewer)

- Seite: `src/pages/rundgang.astro`, Logik: `src/scripts/showroom.ts`, Konfiguration:
  `src/data/showroom.ts`.
- Viewer, Plugins und Three.js werden per dynamischem `import()` nur auf `/rundgang` geladen.
- Zustände an `#viewer[data-state]`: `idle`, `loading`, `ready`, `error` (mit
  „Erneut versuchen“), `unsupported` (kein WebGL 2). Ohne JavaScript: Standbild und
  Materialliste.
- Bedienung: Ziehen, Mausrad, Pinch; eigene Buttons für Reset und Zoom; Tastatur bei
  fokussiertem Viewer (Pfeiltasten, +/−, Pos1). Vertikaler Sichtbereich −60° bis +70°
  (`verticalRange`), horizontal volle 360°.
- Lebenszyklus: `pagehide` gibt den WebGL-Kontext frei, `pageshow` (Back-Forward-Cache)
  baut den Viewer neu auf; ein verlorener WebGL-Kontext zeigt einen Fehler mit Neustart.

### Material-Hotspots ergänzen oder verschieben

Hotspots stehen in `src/data/showroom.ts` im Array `hotspots`:

```ts
{
  id: 'spuele',                    // eindeutig, auch für Tests (data-hotspot)
  label: 'Spüle · Edelstahl',      // Beschriftung am Punkt (mobil nur für Screenreader)
  category: 'Spüle',               // Eyebrow im Dialog
  material: 'Edelstahl gebürstet', // Überschrift im Dialog
  description: '…',
  specs: [{ term: 'Material', value: 'Edelstahl' }],
  yaw: -95,                        // Grad, 0 = Bildmitte des Panoramas, positiv = rechts
  pitch: -20,                      // Grad, positiv = nach oben
},
```

Position bestimmen: Pixelposition im 2:1-Panorama (`x`, `y`, Bildbreite `w`, -höhe `h`)
umrechnen mit `yaw = (x / w − 0,5) · 360` und `pitch = (0,5 − y / h) · 180`, dann im
Browser feinjustieren. Der Viewer schreibt die aktuelle Blickrichtung in
`#viewer[data-yaw]`/`[data-pitch]` (DevTools). Punkte müssen innerhalb des sichtbaren
Bereichs liegen und dürfen auf Smartphones nicht unter der Bedienleiste liegen
(der axe-Test `target-size` meldet verdeckte Punkte). Die Winkel gelten für alle
Auflösungsvarianten.

### Panorama austauschen

1. Neues equirektangulares Panorama (exakt 2:1) als
   `public/panoramas/kueche-photosphere.webp` ablegen (höchste Auflösung, z. B. 7096 × 3548).
2. Varianten erzeugen: `node scripts/generate-panoramas.mjs` (4096 × 2048 und 1024 × 512).
3. Standbild für Lade-/Fehler-/No-JS-Zustand ersetzen: `src/assets/panoramas/sage-kitchen.jpg`.
4. Startansicht (`start`), `verticalRange` und Hotspot-Winkel in `src/data/showroom.ts`
   prüfen; im Viewer Naht (yaw ±180°) und Pole kontrollieren.

Variantenwahl (`src/scripts/panorama-source.ts`): Original nur bei feinem Zeiger,
≥ 8192 px Texturgröße, ≥ 1400 Gerätepixeln Breite und ohne langsame Verbindung; 1024er
Vorschau bei Save-Data, 2G oder kleinem Texturlimit; sonst 4096 px. Pro Besuch wird genau eine
Datei geladen, bei Fehlern die nächstkleinere.

## Bilder, Schriften und Favicons

- Fotos über die Komponente `Photo` (`src/components/ui/Photo.astro`): AVIF/WebP mit
  `srcset`, Hero-Bilder `eager` + `fetchpriority="high"`, alle anderen `lazy` mit
  `sizes="auto"`. Bildausschnitte wie CSS-`background-size/-position`, pro Breakpoint
  anpassbar.
- Schriften: Raleway 300/400/500 und Open Sans 400/600 (latin) aus `@fontsource/*`, über die
  Astro-Fonts-API selbst gehostet, mit metrisch angepassten Fallbacks.
  Lizenz: [SIL Open Font License 1.1](https://openfontlicense.org).
- CSS wird in die Seiten eingebettet (`build.inlineStylesheets: 'always'`).
- Favicons: `public/favicon.svg` ist aus dem bereitgestellten Logo
  (`src/assets/brand/miau-werk-logo.png`) vektorisiert; `node scripts/generate-favicons.mjs`
  erzeugt `favicon.ico`, 16/32-px-PNGs und `apple-touch-icon.png`.

## SEO und Veröffentlichung

- Ohne Domain (aktueller Stand) sind alle Seiten `noindex, nofollow`, `robots.txt` sperrt
  das Crawlen, Canonical-URLs, `og:image` und Sitemap fehlen.
- Mit `SITE_URL=https://… npm run build` werden Canonical-URLs, `og:url`, ein 1200 × 630
  Social-Image, `sitemap-index.xml` und eine freigebende `robots.txt` erzeugt.
- Keine strukturierten Daten mit erfundenen Unternehmensangaben.

### Voraussetzungen vor einer Veröffentlichung

- Domain und Hosting festlegen; `SITE_URL` im Build setzen; Trailing-Slash-Verhalten des
  Hosts prüfen (Canonicals enden auf `/`).
- Gzip/Brotli am Host aktivieren (lokale Messungen ohne Kompression).
- Echte Rechtstexte (Impressum, Datenschutz) – die vorhandenen sind Platzhalter.
- Freigabe der Demo-Inhalte und Materialtexte.

## Bekannte Einschränkungen

- Das Panorama ist **KI-generiert**: Wirbel-Artefakte an Zenit und Nadir (durch den
  begrenzten vertikalen Sichtbereich ausgeblendet), vereinzelt gebogene Kanten.
- Der Viewer-Chunk (Photo Sphere Viewer + Three.js) ist 616 KB roh / 157 KB gzip; der Build
  meldet dazu eine Chunk-Größen-Warnung (bewusst nicht unterdrückt).
- Einige Fotos liegen nur in Auflösungen vor, die auf Displays mit 2–3× Pixeldichte nicht
  ganz ausreichen (z. B. Team-Porträts 450 px).
- Mobiler Lighthouse-LCP der Startseite ≈ 3 s (Labor, simuliertes langsames 4G): das Hero-Foto
  wird mobil 200 % vergrößert und braucht 1920 px Breite.
- Das Terminformular ist eine deaktivierte Demo und sendet nichts.
