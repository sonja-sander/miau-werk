# MIAU WERK – Analyse & Implementierungsplan (Astro)

## Status

| Phase                    | Status                     |
| ------------------------ | -------------------------- |
| A – Fundament            | abgeschlossen (2026-11-29) |
| B – Layout & Komponenten | abgeschlossen (2026-11-29) |
| C – Seiten               | abgeschlossen (2026-11-29) |
| C.1 – UI Polish          | abgeschlossen (2026-11-29) |
| D – Motion & Showroom    | abgeschlossen (2026-11-29) |
| E – Qualität             | abgeschlossen (2026-11-29) |
| F – Review & PR          | PR offen, Merge ausstehend |

### Phase A – Checkliste

- [x] A1 Implementierungsplan im Repository – `d231503`
- [x] A2 Astro-Projekt mit striktem TypeScript und Node 24 – `de19682`
- [x] A3 ESLint und Prettier – `3916360`
- [x] A4 GitHub-Actions-CI – `3c27add`
- [x] A5 Design-Tokens, Basis-Styles, selbst gehostete Schriften – `1eb3485`
- [x] A6 Bilder und Panorama übernehmen – `bb9d5d9`

### Technische Entscheidungen (Phase A)

- **Astro 7.4.13**, statischer Output, TS-Preset `astro/tsconfigs/strictest`.
- **TypeScript 6.0.3** statt 7.x: `typescript-eslint@8.74.0` setzt `typescript >=4.8.4 <6.1.0` voraus, `@astrojs/check@0.9.12` `^5 || ^6`.
- **Node 24** in `.nvmrc` und `engines` (`>=24 <25`); Astro 7 verlangt `>=22.23.4`.
- **Schriften** über die Astro-Fonts-API (`fontProviders.fontsource()`): Die WOFF2-Dateien werden beim Build geladen und unter `/_astro/fonts/` ausgeliefert. Der Build braucht deshalb Netzwerkzugriff auf die Fontsource-API; im Browser gibt es keine externen Anfragen. Preloads folgen erst in Phase E gezielt.
- **`.gitattributes`** mit `eol=lf`, damit `format:check` auf Windows (`core.autocrlf=true`) und in CI übereinstimmt.
- `docs/design/**` ist von ESLint (`globalIgnores`), Prettier (`.prettierignore`) und TypeScript (`exclude`) ausgenommen; `CLAUDE.md` wird ebenfalls nicht von Prettier formatiert.

### Validierungsprotokoll

Hier werden nur tatsächlich ausgeführte Prüfungen mit ihrem Ergebnis eingetragen.

| Schritt | Befehl                                              | Ergebnis                                                                          |
| ------- | --------------------------------------------------- | --------------------------------------------------------------------------------- |
| A2      | `npm run check`                                     | 0 errors, 0 warnings, 0 hints (lokal, Node 24.18.0)                               |
| A2      | `npm run build`                                     | 1 Seite gebaut, erfolgreich                                                       |
| A3      | `npm run lint`                                      | keine Befunde                                                                     |
| A3      | `npm run format:check`                              | zuerst 1 Befund (`docs/implementation-plan.md`), nach `prettier --write` sauber   |
| A3      | `npx eslint docs/design/_runtime/support.js`        | „File ignored because of a matching ignore pattern“ → Ignore greift               |
| A3      | `npx prettier --check docs/design/Main.dc.html`     | Datei ignoriert, kein Befund                                                      |
| A4–A6   | `check`, `lint`, `format:check`, `build`            | jeweils fehlerfrei                                                                |
| A5      | Build-Output prüfen                                 | 5 WOFF2-Dateien in `dist/_astro/fonts/`, keine externen URLs in `dist/index.html` |
| A6      | SHA-256-Vergleich Original ↔ Kopie                  | 19/19 identisch; `docs/design/assets` weiterhin 25 Dateien                        |
| A6      | `git diff --stat 4ce935a HEAD -- docs/design`       | leer → Design-Export unverändert                                                  |
| A       | GitHub Actions Run `46289631498` (Commit `bb9d5d9`) | erfolgreich: Checkout, Node 24.22.3, `npm ci`, check, lint, format:check, build   |

`npm run test` existiert in Phase A noch nicht (Playwright folgt in Schritt 18) und wurde daher nicht ausgeführt.

### Phase B – Checkliste

- [x] B1 BaseLayout mit SEO-Head und Skip-Link – `6d50357`
- [x] B2 Button-Komponente – `2e77fcd`
- [x] B3 Header mit Desktop- und Mobile-Navigation – `362de18`
- [x] B4 Footer – `9c10a68`

### Technische Entscheidungen und Abweichungen (Phase B)

- **Reihenfolge:** Der Button (ursprünglich Schritt 9) kam vor Header und Footer, weil beide ihn benötigen.
- **UI-Bausteine verschoben:** `TextLink`, `Eyebrow`, `SpecList` und `Photo` entstehen erst in Phase C bei ihrer ersten Verwendung (YAGNI, und nur so sind sie sichtbar prüfbar). In Phase B wurde nur der `Button` gebaut.
- **Mobilmenü als `<details>`/`<summary>`** statt Checkbox-Hack oder reinem JS-Button: Es funktioniert ohne JavaScript, der Browser liefert den Status `expanded` selbst, und es ist wie im Design absolut unter dem Header positioniert. `src/scripts/navigation.ts` ergänzt nur Escape (mit Rückgabe des Fokus), Klick außerhalb und Schließen ab 1024 px.
- **`aria-current="page"`** ersetzt die Klasse `.on` des Designs; das Styling ist identisch. Das Logo bekommt auf der Startseite ebenfalls `aria-current`.
- **Footer-Semantik:** Spaltentitel sind `<h2>` im Stil des Design-`<b>`, die Linkspalten stehen in `<nav aria-label>` mit Listen, der Kontakt in `<address>`.
- **Logo-Zeilenhöhe:** Das Design-CSS lässt sie auf 1.75 erben (tokens.json nennt 1). Übernommen wurde das CSS, weil das gerenderte Design die Referenz ist.
- **Canonical/`og:url`** werden nur gerendert, wenn `site` gesetzt ist; `og:image` folgt mit der Domain (dafür ist eine absolute URL nötig).

### Validierungsprotokoll Phase B

| Schritt | Prüfung                                                                                           | Ergebnis                                                                                                                                                                                                 |
| ------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B1–B4   | `npm run check`                                                                                   | jeweils 0 errors, 0 warnings, 0 hints                                                                                                                                                                    |
| B1–B4   | `npm run lint`                                                                                    | jeweils keine Befunde                                                                                                                                                                                    |
| B1–B4   | `npm run format:check`                                                                            | B1 zunächst 2 Befunde (Seo, BaseLayout), B3 nach Änderungen; nach `prettier --write` sauber                                                                                                              |
| B1–B4   | `npm run build`                                                                                   | jeweils erfolgreich                                                                                                                                                                                      |
| B3      | Screenshot-Vergleich Header `Main.dc.html` ↔ `/` (Edge über playwright-core, außerhalb des Repos) | 1. Lauf: Nav-Links 2 px tiefer (Inline-Links in `<li>`), Logo 1 px tiefer (line-height) → korrigiert. 2. Lauf, Pixeldifferenz: 1440 = 0,001 %, 834 = 0,000 %, 390 = 0,000 %                              |
| B3      | Screenshot-Vergleich offenes Mobilmenü (obere 500 px)                                             | 834 = 0,007 %, 390 = 0,000 %                                                                                                                                                                             |
| B3      | Verhaltenstest Navigation (24 Prüfungen, mit und ohne JS)                                         | 24/24 bestanden: Öffnen/Schließen per Klick und Enter, Tab zum ersten Link, Escape + Rückgabe des Fokus, Klick außerhalb, Schließen beim Resize, Skip-Link sichtbar und verschiebt den Fokus nach `main` |
| B4      | Screenshot-Vergleich Footer                                                                       | Höhe identisch (441,5 / 590 / 969,25 px); Pixeldifferenz 1440 = 0,000 %, 834 = 2,3 %, 390 = 2,1 % (Subpixel-Versatz durch unterschiedliche Y-Position, optisch identisch)                                |
| B       | `git diff --stat 4ce935a HEAD -- docs/design`                                                     | leer → Design-Export unverändert                                                                                                                                                                         |

Noch nicht prüfbar: der aktive Navigationszustand auf Unterseiten (die Seiten folgen in Phase C) und automatisierte axe-Prüfungen (Playwright folgt in Schritt 18).

### Phase C – Checkliste

- [x] C1 Startseite: Hero, `Photo`-Komponente, globale Utilities – `a447c27`
- [x] C2 Startseite: Philosophie (Komponente `Overlap`) – `32c4e4a`
- [x] C3 Startseite: Kollektionen, Marken-Teaser, vier Schritte (`NumberedGrid`, Daten) – `ed17605`
- [x] C4 Startseite: Kundenstimmen (Demo-Hinweis), Abschluss-CTA (`ImageCta`) – `ff0006e`
- [x] C5 Küchenausstellung (`PageHero`) – `264208d`
- [x] C6a Korrektur Bildauflösung (`sizes`) – `3681bce`
- [x] C6 Marken – `cbb9c00`
- [x] C7 Über uns – `804ab8c`
- [x] C8 Terminvereinbarung (Demo-Formular, FAQ) – `e1516f7`
- [x] C9 Impressum, Datenschutz, 404 (`LegalPage`) – `5d1f862`

### Technische Entscheidungen (Phase C)

- **`Photo`-Komponente:** Das Design arbeitet mit `background-image` plus `background-size`/`-position`, teils gezoomt (`auto 110%`, `auto 150%`, `175% auto`, `220%`, `auto 120%`). `Photo` rendert ein `<Picture>` (AVIF/WebP, srcset, Fallback JPG) in einer Box mit `container-type: size` und platziert das `<img>` mit Container-Query-Einheiten exakt wie ein CSS-Hintergrund. Pro Breakpoint (`md` ≤1023, `sm` ≤767) lassen sich Ausschnitt und Zoom ändern. Echte `alt`-Texte (aus den `aria-label` des Designs) ersetzen `role="img"`.
- **Bildgrößen:** Lazy-Bilder nutzen `sizes="auto, …"`, damit der Browser die tatsächlich gerenderte (beschnittene) Breite wählt. Hero-Bilder (eager) berechnen `sizes` aus Boxhöhe × Seitenverhältnis. Geprüft: Die natürliche Bildbreite entspricht der gerenderten Breite.
- **Komponenten nur bei Wiederverwendung:** `Overlap` (3×), `ImageCta` (4×), `PageHero` (4×), `NumberedGrid` (2×), `LegalPage` (2×). Formular, FAQ, Kundenstimmen und Karten stehen direkt in ihrer Seite. `TextLink`, `Eyebrow` und `SpecList` wurden nicht als Komponenten gebaut; dafür gibt es globale Klassen (`.lnk`, `.lbl`) bzw. seitenlokales Markup (`.dl` nur auf der Küchenausstellung).
- **Globale Utilities** (`src/styles/utilities.css`): `.wrap`, `.sec` inkl. der Regel „folgende Section ohne Top-Padding“, `.lbl`, `.lead`, `.h2xl`, `.h2s`, `.lnk`, `.lnk--soon`, `.btns`, `.note`, `.dk`.
- **Inhalte in `src/data/`:** `collections`, `brands`, `steps` (Schritte + Werte), `reviews`, `team`, `faq`, `site`.
- **Kaskade des Designs aufgelöst:** Wo sich Regeln im Design-CSS gegenseitig überschreiben, wurden die tatsächlich gerenderten Werte übernommen (z. B. 2 Spalten für Steps bei 768–1023 px, Hero-Padding mobil, `.note`-Abstand 18 px, Listen- und Checkbox-Standardabstände).
- **Horizontaler Overflow:** `body { overflow-x: clip }`, entsprechend `.pg { overflow: hidden }` im Design.
- **Demo-Kennzeichnung:** Hinweiszeile unter „Lieblingsplätze unserer Kunden“, Hinweisbox auf Impressum und Datenschutz, Demo-Hinweis im Formular (wie im Design), Footer-Hinweis und „(Platzhalter)“ bei Kontaktdaten (wie im Design).
- **Datenschutz:** Die Abschnitte zu Schriftarten und 360°-Rundgang beschreiben jetzt die selbst gehostete Umsetzung, beim Formular steht, dass in der Demo nichts übertragen wird. Alle anderen Rechtstexte bleiben Platzhalter.
- **Ohne JavaScript:** Alle Seiten sind statisches HTML. Mobilmenü und FAQ sind native `<details>`, das Demo-Formular sendet nichts (kein Submit-Button).
- **Kollektionskarten** verlinken auf `/kuechenausstellung#sage|ivory|oak` statt nur auf die Seite.

### Visuelle Abweichungen (Phase C, bewusst)

| Seite       | Abweichung                               | Grund                                                                           |
| ----------- | ---------------------------------------- | ------------------------------------------------------------------------------- |
| Startseite  | Kundenstimmen +24,5 bis +37 px           | Demo-Hinweiszeile unter der Überschrift                                         |
| Impressum   | +140,8 px (1440) / +196 px (390)         | Platzhalter-Hinweisbox; restliches Layout deckungsgleich                        |
| Datenschutz | +222 px (1440) / +374 px (390)           | Hinweisbox und längere, angepasste Texte zu Formular, Schriften und 360°-Viewer |
| alle        | 0,1–4 % Pixelabweichung in Fotobereichen | Neu skalierte AVIF/WebP-Varianten statt Originaldateien                         |

### Validierungsprotokoll Phase C

| Prüfung                                                                  | Ergebnis                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check` vor jedem Commit                                         | 0 errors – **Ausnahme:** Commit `32c4e4a` (C2) enthielt 1 Typfehler (`exactOptionalPropertyTypes` bei `Photo`), weil mein Filter nur „errors“ statt „error“ erfasste. Behoben in `ed17605` (C3), vor dem Push.                                     |
| `npm run lint`, `npm run format:check`, `npm run build` vor jedem Commit | jeweils fehlerfrei; final 8 Seiten gebaut                                                                                                                                                                                                          |
| Blockhöhen Design ↔ Seite (1440/834/390)                                 | Startseite, Küchenausstellung, Marken, Über uns, Termin: alle Blöcke Δ 0,0 px (außer der Demo-Zeile). Unterwegs korrigiert: Hero-Unterzeile mobil (line-height), Marken-Fokusliste (Standardabstand 1em), Termin (Hinweisabstand, Checkbox-Ränder) |
| Pixelvergleich je Abschnitt                                              | Layout deckungsgleich; Restabweichungen aus Bildkompression (siehe Tabelle)                                                                                                                                                                        |
| Bildauflösung (`naturalWidth` = gerenderte Breite)                       | nach `3681bce` erfüllt, vorher zu kleine Quellen bei beschnittenen Bildern                                                                                                                                                                         |
| Interne Links (alle Seiten)                                              | alle erreichbar inkl. Anker `#sage/#ivory/#oak` – **außer `/rundgang` (404, folgt in Phase D)**                                                                                                                                                    |
| Navigationszustand `aria-current`                                        | korrekt auf allen 7 Seiten (Impressum/Datenschutz ohne Hauptnavigationseintrag)                                                                                                                                                                    |
| Überschriften                                                            | je Seite genau ein `h1`, keine übersprungenen Ebenen                                                                                                                                                                                               |
| Bilder ohne `alt`                                                        | keine                                                                                                                                                                                                                                              |
| Horizontaler Overflow (320/390/834/1024/1280/1440, mit und ohne JS)      | auf allen 7 Seiten kein horizontales Scrollen                                                                                                                                                                                                      |
| Ohne JavaScript                                                          | alle Seiten mit sichtbarem Inhalt; Menü-Verhaltenstest 24/24 auch auf `/marken`                                                                                                                                                                    |
| `git diff --stat 4ce935a HEAD -- docs/design`                            | leer                                                                                                                                                                                                                                               |

### Phase C.1 – UI Polish & Design Refinement

Zusätzliche Phase nach manueller Prüfung. Die Vorgaben der Nutzerin haben Vorrang vor dem Design-Export; das Design bleibt erhalten, erkennbare Inkonsistenzen wurden korrigiert.

| Commit    | Inhalt                                                                         |
| --------- | ------------------------------------------------------------------------------ |
| `cd5f96f` | Hover-, Focus-, Active- und Disabled-Zustände, Motion-Tokens                   |
| `6efa53b` | Mobile Navigation = Desktop-Navigation (ohne „360°-Rundgang“)                  |
| `ed8e2da` | Randlose Foto- und CTA-Layouts auf Mobilgeräten                                |
| `7e76db7` | Konsolidierte typografische Skala                                              |
| `f8122a3` | Nummerierte Raster, Buttons, Spec-Listen, Touch-Ziele                          |
| `cda5433` | Gezoomte Bildausschnitte mindestens `cover` (keine Ränder auf breiten Screens) |

**Interaktion.** Motion-Tokens `--duration-fast/-default/-slow` (150/250/350 ms) und `--ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`), Farben `--forest-hover`, `--forest-active`, `--disabled-bg`, `--disabled-text`. Nur native CSS-Transitions für Farbe, Hintergrund, Unterstreichung und `transform`, keine Skalierung, kein Schatten und kein Layout-Shift (geprüft: Boxgrößen vor und nach Hover identisch). Reine Maus-Hovers stehen in `@media (hover: hover) and (pointer: fine)`, `:active` gilt immer. `prefers-reduced-motion` verkürzt Transitions und Animationen.

| Element                      | Hover / Active                                                                          |
| ---------------------------- | --------------------------------------------------------------------------------------- |
| Primary (solid)              | forest → `--forest-hover` → `--forest-active`                                           |
| Light (auf Dunkel/Foto)      | paper → sand → champagne                                                                |
| Outline                      | Tönung `color-mix(currentColor 12 % / 20 %)`, funktioniert auf hellem und dunklem Grund |
| Disabled                     | zentrale Tokens, `cursor: not-allowed`, keine Hover-Änderung                            |
| Textlink `.lnk`              | Unterstreichung läuft nach rechts aus und von links wieder ein (700 ms), Active: forest |
| Desktop-Navigation           | Unterstreichung wächst von links (`scaleX`), aktive Seite dauerhaft unterstrichen       |
| Footer-Links                 | sand → weiß, Unterstreichung blendet ein                                                |
| Mobilmenü, Burger, Logo      | Farbwechsel zu forest                                                                   |
| Kollektionskarten            | ganze Karte klickbar (gestreckter Link), Titel forest, Link-Unterstreichung             |
| FAQ, Fließtext-Links, Felder | Farbwechsel; Felder mit forest-Unterlinie bei Hover/Fokus                               |
| Focus-visible                | 2 px forest (auf Dunkel weiß), Offset 3 px                                              |

**Mobile Navigation.** `mobileNav` entfällt; Header nutzt `mainNav` für beide Menüs. `/rundgang` bleibt verlinkt: Footer (alle Seiten), Hero und Sage Collection der Küchenausstellung.

**Bildsystematik.**

| Kategorie                                                        | Bilder                                                                                                               | Smartphone (≤767) | Tablet (768–1023)                                                      |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------- | ---------------------------------------------------------------------- |
| Full-bleed (Foto als Hintergrund oder mit überlappender Textbox) | Hero, Seiten-Hero, Overlap-Bilder (Philosophie, Marken-Teaser, Materialien), Kundenstimmen, Markenkarten, CTA-Bänder | randlos           | randlos im einspaltigen Stapel, im Seitenrand in mehrspaltigen Rastern |
| Contained (Karte oder Listeneintrag mit Text darunter)           | Kollektionskarten, Kollektionszeilen, Team-Porträts, Studio-Fassade                                                  | im Seitenrand     | im Seitenrand                                                          |

Ursache der fehlenden Mobilfotos: Die Grundregel `.ph { position: relative }` und die Layoutregel der Eltern-Komponente waren gleich spezifisch; je nach CSS-Reihenfolge fiel die CTA-Bildbox auf Höhe 0. Die Basisregeln von `Photo` haben jetzt per `:where()` die Spezifität (0,1,0). Gezoomte Größen (`auto 110%` …) sind nie kleiner als `cover`; der Hero zeigte zuvor ab ca. 1600 px Sandstreifen (auch im Original-Design).

**Typografie.** Eine Skala in `tokens.css` (Kommentar dort), fluide Werte zwischen 390 und 1440 px, Desktopwerte = Design:

| Stufe                     | Token                                        | 390 → 1440 px         | Verwendung                                                          |
| ------------------------- | -------------------------------------------- | --------------------- | ------------------------------------------------------------------- |
| H1                        | `--fs-h1` / `--fs-hero`                      | 42 → 72 / 68          | Seiten-H1, Startseiten-Hero                                         |
| H2                        | `--fs-h2`, `--fs-h2xl`, `--fs-h2s`           | 34 → 50 / 56, 28 → 40 | Abschnitte                                                          |
| H3 Feature                | `--fs-h3-feature`                            | 30 → 46               | Kollektionsnamen (jetzt `h3`)                                       |
| H3                        | `--fs-h3`                                    | 24 → 30               | Karten-, Gruppen-, Team- und Panel-Titel, Rechtstext-H2             |
| H4                        | `--fs-h4`                                    | 19 → 22               | Schritt- und Werte-Titel, FAQ, Materialien, Rechtstext-H3, Signatur |
| Subtitle / Tagline        | `--fs-subtitle`, `--fs-tagline`              | 18 → 24, 18 → 20      | Hero-Unterzeile; Kollektionsstil, Marken-Claim                      |
| Zitat                     | `--fs-quote`, `--fs-quote-lg`                | 19 → 21, 22 → 28      | Kundenstimmen                                                       |
| Lead                      | `--fs-lead`                                  | 17 → 19               | Intro-Absätze, CTA-Text                                             |
| Body                      | `--fs-body`                                  | 16 → 17               | Fließtext (inkl. Hero, Marken, Rechtstexte)                         |
| Body small                | `--fs-body-sm`                               | 15                    | Nebentexte, Listen, Specs, Footer                                   |
| Caption / Small / Eyebrow | `--fs-caption`, `--fs-small`, `--fs-eyebrow` | 14 / 13 / 12          | Hinweise, Labels, Navigation; Chips, Kleingedrucktes; Eyebrows      |
| Button / Nav / Menü       | `--fs-button`, `--fs-nav`, `--fs-menu`       | 13 / 14 / 22          |                                                                     |

Zeilenhöhen: `--lh-display` 1.08, `--lh-heading` 1.14, `--lh-heading-3` 1.25, `--lh-snug` 1.3, `--lh-quote` 1.45, `--lh-body` 1.75 (für alle Texte, vorher teils 1.6/1.7). Überschriften `text-wrap: balance`, Absätze `text-wrap: pretty`. Entfernt: Sondergrößen wie 36 px Hero-H1, 15/1.6 Hero-Text, 46 px fixer Kollektionsname, 24 px Wortmarke nur auf Tablets. Einzige feste Pixelgröße: das FAQ-Symbol „+/–“ (Icon).

**Weitere UI-Korrekturen.** Schritte und Werte nutzen die Haarlinien-Variante des Designs statt unsichtbarer Boxen (vorher 36 px eingerückt). Einheitliche Button-Größe (Ausnahme: kompakter Header-CTA), auf Smartphones volle Breite und zentrierte Beschriftung. Spec-Listen stapeln mobil. Touch-Ziele ≥ 44 px (Footer-Links 44,5 px; Textlinks 44 px per Hit-Test).

**Bewusste Abweichungen vom Design (Desktop 1440 px).** Startseite Schritte −71 px, Über uns Werte −33 px (Haarlinien-Variante), Marken +12 px (Markenbeschreibung in Fließtextgröße), Über uns Team +7,5 px (Namen in H3-Größe), Kundenstimmen +36,5 px (Demo-Hinweis, seit Phase C).

### Validierungsprotokoll Phase C.1

| Prüfung                                                                       | Ergebnis                                                                                                                                   |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `check`, `lint`, `format:check`, `build` vor jedem Commit, Exit-Codes geprüft | alle 0                                                                                                                                     |
| Interaktionstest (12 Elemente, 1440 px)                                       | jeder Zustand ändert sich sichtbar, kein Layout-Shift, Disabled unverändert mit `not-allowed`, Tastaturfokus 2 px forest                   |
| Navigationstest mit/ohne JS (`/`, nach der Menüänderung)                      | 24/24 bestanden                                                                                                                            |
| Bild-Bleed (320/390/834, 5 Seiten)                                            | alle Boxen voll oder im Seitenrand gemäß Systematik, keine mit Höhe 0                                                                      |
| Bildabdeckung (10 Breiten, 290 Boxen)                                         | 0 nicht vollständig gefüllt                                                                                                                |
| Overflow (10 Breiten 320–1920, 7 Seiten, mit/ohne JS)                         | kein horizontales Scrollen; 186 Prüfungen bestanden, 1 erwarteter Fehler: `/rundgang` (Phase D)                                            |
| Typografie-Audit (390 px, alle Seiten)                                        | gleiche Funktion = gleiche Größe und Zeilenhöhe; Ergebnis siehe Tabelle                                                                    |
| Touch-Ziele (320/390 px)                                                      | ≥ 44 px; Ausnahme: Inline-Link „Datenschutzerklärung“ im Satz (WCAG 2.5.8 nimmt Inline-Links aus)                                          |
| Zweizeilige Buttons                                                           | „BERATUNGSTERMIN VEREINBAREN“ ab ≤ 390 px, „JETZT BERATUNGSTERMIN VEREINBAREN“ bei 320 px dreizeilig; zentriert und ausgeglichen umbrochen |
| Screenshots vorher/nachher                                                    | 320/390/834/1440 vorher, alle 10 Breiten nachher (außerhalb des Repos)                                                                     |
| `git diff --stat 4ce935a HEAD -- docs/design`                                 | leer                                                                                                                                       |

Prozesshinweis: Beim Entfernen einer Prop hat ein PowerShell-Ersetzen (`Get-Content`/`Set-Content` ohne UTF-8) `index.astro` vor dem Commit mit BOM und beschädigten Umlauten gespeichert. Die Datei wurde per `git checkout` wiederhergestellt und die Änderung mit dem Edit-Werkzeug erneut vorgenommen. Committet wurde nur der korrekte Stand (geprüft: keine `Ã`-Sequenzen in `src/pages`).

### Phase D – Playwright, GSAP und 360°-Showroom

| Commit    | Inhalt                                                                         |
| --------- | ------------------------------------------------------------------------------ |
| `b383213` | Kürzere CTA-Beschriftungen, einzeilig bis 320 px                               |
| `60d596a` | Playwright + axe, Test-Suites, CI-Integration                                  |
| `cf19ccf` | GSAP Hero-Entrance und Scroll-Reveals                                          |
| `bf1bb7d` | Panorama-Konfiguration und Rundgang-Seitengerüst                               |
| `1d39b87` | Photo-Sphere-Viewer-Integration (Zustände, Tastatur, bfcache)                  |
| `25e4149` | Eigene Bedienelemente (Reset, Zoom)                                            |
| `2219c18` | Material-Hotspots und Detail-Dialog                                            |
| `329e59f` | Korrekturen aus den Tests (animierte Tastaturbewegung, Mobile-Labels, Hotspot) |
| `bf60520` | Showroom-Tests                                                                 |

**CTA-Beschriftungen.** Sekundäre Hero-Buttons „TERMIN VEREINBAREN“, alle CTA-Bänder „JETZT TERMIN BUCHEN“, „RUNDGANG STARTEN“, „KÜCHEN ENTDECKEN“. Vollbreite Buttons auf Smartphones haben 18 px Seitenabstand; alle Buttons sind bei 320 und 390 px einzeilig (52,8 px), Schriftgröße unverändert.

**Tests.** `playwright.config.ts` mit Projekten `desktop` (1440 × 900) und `mobile` (390 × 844, Touch), Ziel ist der Produktions-Build über `astro preview`. Suites in `tests/e2e/`: Routen und interne Links, Navigation (Desktop, Mobil, ohne JS, Tastatur, Skip-Link), Layout (Overflow und Bildabdeckung in 10 Breiten, Bildsystematik, einzeilige Buttons), Interaktionszustände, axe (WCAG 2.2 A/AA, Endzustand mit reduzierter Bewegung), Motion, Showroom. CI: Build → `npx playwright install --with-deps chromium` → `npm run test`, Report-Upload bei Fehlern. Lokal: 132 bestanden, 36 projektspezifisch übersprungen.

**GSAP-Motion (`src/scripts/motion.ts`).** Hero-Timeline: Eyebrow, H1, Unterzeile, Text und Buttons 20 px / 0,7 s / `power3.out` / Stagger 0,08 s; das Hero-Foto bleibt sichtbar (LCP) und setzt sich von Skalierung 1.025 auf 1. Einmalige Scroll-Reveals (`ScrollTrigger.batch`, `once`) für Abschnittsköpfe, Overlap-Boxen, Kollektionszeilen, Karten-, Schritt-, Werte- und Teamraster, Kundenstimmen und CTA-Boxen; Fotos blenden ein und setzen sich von 1.025. Keine Parallaxe, kein Scroll-Hijacking, kein Text-Splitting, Hover bleibt CSS. Elemente oberhalb des Viewports beim Laden werden sofort gezeigt, sichtbare animiert, der Rest per Trigger, damit Neuladen, Deep Links und schnelles Scrollen nichts verborgen lassen. Versteckte Startzustände gelten nur unter `html.motion`, das ein Inline-Skript ohne reduzierte Bewegung setzt und nach 3 s wieder entfernt, falls das Modul nicht lädt. Impressum, Datenschutz und 404 laden kein GSAP (`motion={false}`); Bundle 112 KB unkomprimiert.

**Panorama.** Auf Wunsch der Nutzerin ersetzt `public/panoramas/kueche-photosphere.webp` (7096 × 3548, 2:1, 1,7 MB; dieselbe Szene in höherer Auflösung) das 4096er JPEG als Viewer-Quelle. Das JPEG liegt jetzt in `src/assets/panoramas/` und dient als optimiertes Standbild für Lade-, Fehler- und No-JS-Zustand (astro:assets verarbeitet keine Dateien aus `public/`). Photo Sphere Viewer verkleinert Panoramen, die breiter als die maximale WebGL-Textur sind, selbst per Canvas.

**Panorama-Qualitätsprüfung im Viewer** (Screenshots außerhalb des Repos): Projektion korrekt, Senkrechte bleiben gerade; Naht bei yaw ±180° nicht sichtbar (mittlere Kantendifferenz 14/255); Zenit mit sichtbarem radialem Wirbel und unnatürlich schrägem Pendelkabel; Nadir mit kleinem Wirbel, geknickter Teppichkante und stark verzerrtem Stuhl (Standpunkt direkt am Tisch); vereinzelt leicht gebogene Wandkanten. Startperspektive yaw −62°, pitch −10°, Zoom 25 zeigt Insel, Fronten und Leuchten.

**Viewer (`src/scripts/showroom.ts`, `src/pages/rundgang.astro`).** PSV 5.15.1 + Markers Plugin, Three.js 0.185.1 (Abhängigkeit von PSV), per dynamischem `import()` nur auf `/rundgang` (614 KB unkomprimiert, Build-Warnung zur Chunk-Größe). Die Viewer-CSS ist statisch in die Rundgang-Seite importiert, weil dynamische CSS-Imports aus den Paketen eine fehlende CSS-Datei im Build erzeugten. Eigene Zustände `data-state` (idle/loading/ready/error/unsupported) statt PSV-Overlays; WebGL-2-Prüfung vor dem Laden; Fehler mit Retry. Bedienung: Ziehen, Mausrad, Pinch; Reset, Zoom ±15 mit Grenzen; Tastatur bei fokussiertem Viewer (Pfeile 15°/10°, +/−, Home); reduzierte Bewegung ohne Kamera-Animation. bfcache: `pagehide` → `destroy()`, `pageshow.persisted` → Neustart. Kollektions-Umschalter: Sage aktiv, Ivory/Oak deaktiviert mit „folgt bald“; Übersichtskarte ab 1024 px.

**Hotspots** (yaw/pitch im Viewer kalibriert): Fronten Lack salbeigrün (−78°, 2°), Kochinsel Marmor (−50°, −24°; höher gesetzt, damit die Mobil-Bedienleiste ihn nicht verdeckt), Pendelleuchten Messing (−52°, 14°), Esstisch Eiche (64°, −31°). Echte `<button>` in einem Wrapper (PSV setzt `display:block` auf das Marker-Element), 44-px-Touchfläche, Label mobil nur visuell versteckt. Detail-Dialog: natives `<dialog>` (`showModal`), Escape/Schließen/Backdrop, Fokus-Rückgabe zum Hotspot (explizit, da PSV den Fokus beim Klick verhindert). Materialtexte sind Demo-Inhalte, abgeleitet aus den Spec-Listen.

### Validierungsprotokoll Phase D

| Prüfung                                                                       | Ergebnis                                                                                                                                                               |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check`, `lint`, `format:check`, `build` vor jedem Commit, Exit-Codes geprüft | alle 0 (einmal `check` = 1 wegen fehlender Node-Typen in `playwright.config.ts` → `@types/node@24` ergänzt, dann 0)                                                    |
| `npm run test` vor jedem Commit ab D1                                         | jeweils alle bestanden; final 132 bestanden, 36 projektspezifisch übersprungen, 4,2 min lokal                                                                          |
| axe auf allen 8 Seiten und im offenen Dialog/Menü                             | keine Verstöße (zwischenzeitlich `target-size` am verdeckten Hotspot → behoben)                                                                                        |
| Von Tests gefundene Fehler                                                    | Tastatur-Rotation mit Animation wirkungslos, Mobile-Label mit Restbreite, verdeckter Hotspot → `329e59f`                                                               |
| Zusätzlich manuell im Browser                                                 | Zoom-Grenze (99,9 statt 100) → Toleranz; Fokus-Rückgabe nach Escape → explizit; Marker-Layout durch PSV-Inline-Style → Wrapper; fehlende CSS-Datei → statischer Import |
| GitHub Actions                                                                | Run `46303550671` (D1) erfolgreich; Run `46308661929` (Commit `bf60520`, inkl. Showroom-Tests) erfolgreich: 132 bestanden, 36 übersprungen, 1,4 min                    |

Bekannte Einschränkungen: Pol-Artefakte des KI-Panoramas; 7096er Panorama braucht beim Dekodieren rund 100 MB Arbeitsspeicher und wird auf Geräten mit kleinerem Texturlimit herunterskaliert; Viewer-Chunk 614 KB; Browser-Anfrage nach `/favicon.ico` liefert 404 bis Phase E; Playwright kann `<noscript>` nicht rendern, daher Prüfung des ausgelieferten Markups.

### Phase E – Performance, SEO, QA und Dokumentation

| Commit    | Inhalt                                                                 |
| --------- | ---------------------------------------------------------------------- |
| `7051694` | Panorama-Varianten (1024/4096/Original) mit gerätebasierter Auswahl    |
| `e8b920e` | Vertikaler Sichtbereich −60° bis +70° (Visible Range Plugin)           |
| `4cb1000` | Schriften lokal aus `@fontsource` (reproduzierbarer Build ohne Netz)   |
| `ae1b5e6` | Favicons aus dem bereitgestellten Logo                                 |
| `03bdd28` | SEO-Schalter `SITE_URL`: Canonical, `og:image`, Sitemap, robots.txt    |
| `857eb12` | Firefox- und WebKit-Smoke-Tests, CI mit drei Browsern                  |
| `de130fc` | CSS in die Seiten eingebettet (keine render-blockierenden Stylesheets) |
| `5a59711` | Bundle-Test wartet auf den bereiten Viewer (CI-Fehler behoben)         |
| `4476dda` | Zoom-Button-Test mit sofortigen Zoomschritten (CI-Flaky behoben)       |
| `7c41d5b` | README                                                                 |

**Panorama-Varianten.** `scripts/generate-panoramas.mjs` (sharp) erzeugt aus dem unveränderten Original (7096 × 3548, 1736 KB) `-4096.webp` (q82, 586 KB) und `-1024.webp` (q72, 37 KB). `src/scripts/panorama-source.ts` wählt: Vorschau bei Save-Data, 2G oder Texturlimit < 4096; Original bei feinem Zeiger, Texturlimit ≥ 8192, ≥ 8 GB Speicher (oder unbekannt), ≥ 1400 Gerätepixeln Breite und ohne 3G; sonst 4096. Bei Ladefehler die nächstkleinere Variante. Gemessen (lokal, Chromium/SwiftShader): Desktop → Original, bereit nach 1,4–3,4 s; Smartphone-Emulation → 4096, 0,5 s, mit Fast-3G-Drosselung 6,9 s; Save-Data → 1024, 1,4 s.

**Sichtbereich.** Visible Range Plugin mit `verticalRange: [-60, 70]` blendet die Pol-Artefakte aus; horizontal volle 360°. Gemessene Mittelpunkt-Grenzen: Zoom 0 −15°…25°, Zoom 25 −22,5°…32,5°, Zoom 100 −45°…55°.

**Bundle (KB roh / gzip / brotli), unverändert gegenüber vor Phase E:** GSAP + Motion 112,6 / 43,6 / 39,4 (Inhaltsseiten); Rundgang-Seite 7,9 / 3,3 / 2,9; PSV-Core + Three.js 615,6 / 157,4 / 129,7; Markers 41,5 / 11,4 / 10,2; Visible Range 4,4 / 1,4 / 1,2. JS gesamt 782,0 / 217,0 / 183,5. Die Chunk-Größen-Warnung bleibt bewusst sichtbar; Three.js ist bereits auf die von PSV genutzten Teile reduziert, ein weiteres Aufteilen brächte keine geringere Gesamtmenge. HTML inklusive eingebettetem CSS: 35–57 KB roh, 8,7–11,9 KB gzip.

**Bilder und Schriften.** Bildaudit: alle Bilder mit intrinsischen Maßen, Hero `eager` + `fetchpriority="high"`, Rest `lazy`; ausgeliefert werden die größten verfügbaren Quellen (Bildbytes 5 Inhaltsseiten: 889 KB Desktop, 1077 KB bei DPR 2, 1059 KB Smartphone). Schärfe bei DPR 2–3 ist durch die Quellauflösungen begrenzt (fehlende Assets, nicht hochskaliert). Schriften: 5 WOFF2 (104.108 Byte), byte-identisch mit den vorherigen Dateien, SIL OFL 1.1.

**Favicons.** `public/favicon.svg` (3,9 KB) aus `src/assets/brand/miau-werk-logo.png` vektorisiert; `scripts/generate-favicons.mjs` erzeugt `favicon.ico` (16/32/48), PNG 16/32 und `apple-touch-icon.png` (180, Hintergrund forest). Bei 16 px ist nur die grobe Silhouette erkennbar. Kein neues Logo entworfen.

**SEO.** Ohne `SITE_URL`: `noindex, nofollow`, `robots.txt` mit `Disallow: /`, keine Canonicals, kein `og:image`, keine Sitemap. Mit `SITE_URL` (geprüft mit Test-Domain in separatem Ausgabeordner): Canonical und `og:url` pro Seite, `og:image` 1200 × 630, `sitemap-index.xml` ohne 404, `robots.txt` mit Sitemap. Kein JSON-LD.

**Lighthouse 13.6.0** (Labordaten, Edge headless, lokaler `astro preview` ohne Kompression; keine Felddaten vorhanden, da nicht veröffentlicht). Endstand nach `de130fc`:

| Seite                 | Mobil P / A / BP / SEO | LCP mobil | CLS | TBT mobil | Desktop P / A / BP / SEO | LCP Desktop |
| --------------------- | ---------------------- | --------- | --- | --------- | ------------------------ | ----------- |
| `/`                   | 94 / 100 / 100 / 66    | 3,01 s    | 0   | 16 ms     | 100 / 100 / 100 / 66     | 0,59 s      |
| `/kuechenausstellung` | 98 / 100 / 100 / 66    | 2,49 s    | 0   | 54 ms     | 100 / 100 / 100 / 66     | 0,53 s      |
| `/marken`             | 97 / 100 / 100 / 66    | 2,57 s    | 0   | 36 ms     | 100 / 100 / 100 / 66     | 0,58 s      |
| `/ueber-uns`          | 98 / 100 / 100 / 66    | 2,42 s    | 0   | 32 ms     | 100 / 100 / 100 / 66     | 0,54 s      |
| `/termin`             | 98 / 100 / 100 / 66    | 2,33 s    | 0   | 21 ms     | 100 / 100 / 100 / 66     | 0,53 s      |
| `/rundgang` (WebGL)   | 95 / 100 / 100 / 66    | 2,12 s    | 0   | 161 ms    | 100 / 100 / 100 / 66     | 0,49 s      |

SEO 66 ist der beabsichtigte `noindex`-Demo-Modus (`is-crawlable`); mit `SITE_URL` gebaut: SEO 100 auf allen sechs Seiten. Vor `de130fc` lag der mobile LCP 0,07–0,16 s höher (z. B. `/` 3,11 s). LCP-Element der Startseite ist das Hero-Foto (mobil 200 % vergrößert); Hauptanteil laut Lighthouse ist die simulierte Drosselung, nicht Ladeverzögerung. Für `/rundgang` misst Lighthouse nur das Standbild; Viewer-Initialisierung und Panorama-Laden sind separat oben gemessen. Best Practices meldet für `/rundgang` fehlende Source Maps (informativ, nicht gewichtet). Keine Designänderung für Scores.

### Validierungsprotokoll Phase E

| Prüfung                                                                       | Ergebnis                                                                                                                                                     |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `check`, `lint`, `format:check`, `build` vor jedem Commit, Exit-Codes geprüft | alle 0                                                                                                                                                       |
| `npm run test` (lokal, final)                                                 | 183 bestanden, 37 übersprungen, 0 fehlgeschlagen, 0 flaky (desktop 93/6, mobile 68/31, firefox 11, webkit 11)                                                |
| Übersprungene Tests                                                           | alle projektbedingt: Mobil-Menü nur `mobile`; Hover nur feiner Zeiger; Breiten-Sweep, Skip-Link, `aria-current` nur `desktop`; Original-Fallback nur Desktop |
| Firefox 159 / WebKit 27.2                                                     | alle Seiten ohne Skriptfehler und Overflow; Rundgang startet in beiden (`ready`, Variante Original)                                                          |
| GitHub Actions                                                                | Run `46318198099` (`857eb12`) fehlgeschlagen (Bundle-Test, 2 Tests) → `5a59711`; Run `46319149793` erfolgreich, 1 flaky (Zoom-Test) → `4476dda`              |
| `docs/design` unverändert                                                     | `git diff --stat 4ce935a HEAD -- docs/design` leer                                                                                                           |

Bekannte Einschränkungen: Pol-Artefakte des KI-Panoramas (durch den Sichtbereich ausgeblendet); Viewer-Chunk 616 KB roh; einige Fotoquellen zu klein für DPR 3; mobiler Labor-LCP der Startseite 3,0 s; Favicon bei 16 px nur Silhouette; Rechtstexte und Inhalte sind Platzhalter. Voraussetzungen für eine Veröffentlichung: Domain/Hosting, `SITE_URL`, Trailing-Slash-Verhalten, Kompression am Host, echte Rechtstexte, Freigabe der Demo-Inhalte.

### Phase F – Finales Code-Review und Pull Request

Geprüft: alle selbst entwickelten Dateien unter `src/`, `tests/`, `scripts/`, Konfiguration, CI, README und dieser Plan auf Komplexität, Duplikate, ungenutzten Code und Abhängigkeiten, Typsicherheit, APIs, Listener-/Ressourcen-Cleanup, GSAP- und Photo-Sphere-Viewer-Lebenszyklus, Barrierefreiheit, Performance, Sicherheit (keine Zugangsdaten, kein `set:html`/`innerHTML`, Formular ohne `action` und ohne Submit-Button), Debug-Ausgaben (nur bewusste Ausgaben der Generator-Skripte) und interne Links.

| Commit    | Inhalt                                                                         |
| --------- | ------------------------------------------------------------------------------ |
| `54b6c0e` | Kontaktdaten der Terminseite aus `src/data/site.ts` statt doppelter Textkopien |

Ergebnis: ausgegebenes Markup aller Seiten unverändert (Kontaktblock, Footer und Ausstellung byte-identisch verglichen). Keine weiteren Korrekturen nötig. Offen: Merge nach `main` nach ausdrücklicher Freigabe (Merge-Commit, kein Squash/Rebase).

### Asset-Zuordnung (A6)

Die Dateien sind aus `docs/design/assets/` **kopiert** (SHA-256 identisch, das Original bleibt unverändert).

| Neue Datei                                                                   | Original (`docs/design/assets/`)       | Verwendung im Design                                                                                     |
| ---------------------------------------------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `src/assets/images/home-hero-sage.jpg`                                       | `d066315fa3f908c07ed29ffe4c0558e1.jpg` | Startseiten-Hero (`i-hero`)                                                                              |
| `src/assets/images/collection-sage.jpg`                                      | `a71eea0ce28f673634fa9731927b2d1e.jpg` | Sage Collection (`i-sage`)                                                                               |
| `src/assets/images/collection-ivory.png`                                     | `f5a55ddae859a0914b4ef176db5d40cd.png` | Ivory Collection (`i-luna`)                                                                              |
| `src/assets/images/collection-oak.jpg`                                       | `4605ecaf4800a3de45b91bf2dc2a995c.jpg` | Oak Collection (`i-oakc`, `i-oakr`, `i-ctak`)                                                            |
| `src/assets/images/kitchen-dark-green-siamese.jpg`                           | `9e5612f8de854258dcb2429bd755071e.jpg` | Marken-Teaser, Siamens (`mk`, `i-siam`)                                                                  |
| `src/assets/images/material-samples.jpg`                                     | `c9d0d30a533d6084ca26af247a444995.jpg` | Intro, Materialien, Marken-CTA (`i-intro`, `i-mat`, `i-ctam`)                                            |
| `src/assets/images/review-dark-green-country.jpg`                            | `60a14ed3f0cda3a45dbd0fc73d21cf40.jpg` | Kundenstimme 2 (`i-rv2`)                                                                                 |
| `src/assets/images/cta-dark-green-window.jpg`                                | `d477104546e006d0680d85ed602b8ed1.jpg` | Abschluss-CTA Startseite (`i-fin`)                                                                       |
| `src/assets/images/brand-miaubilia.jpg`                                      | `f0de93fa984448cb4d58532a43c6d9bf.jpg` | Marke Miaubilia (`i-miau`)                                                                               |
| `src/assets/images/brand-haeckater.jpg`                                      | `8e50f2e32a2c0cb0e771ca32d630c59d.jpg` | Marke Häckater (`i-haeck`)                                                                               |
| `src/assets/images/brand-mielze.png`                                         | `699fc83935a22bef3f8524cbd0ddbe3d.png` | Marke Mielze (`i-dark`)                                                                                  |
| `src/assets/images/about-hero-atelier.jpg`                                   | `be3462251ec89f1bae93b606265f1937.jpg` | Über-uns-Hero (`i-uhero`)                                                                                |
| `src/assets/images/team-herr-miez.jpg`                                       | `061d446ece68a14d5d55e26b72edf1f8.jpg` | Team: Herr Miez (`i-pm`)                                                                                 |
| `src/assets/images/team-luna.jpg`                                            | `07eb96045e00857f79ccad69595e0285.jpg` | Team: Luna (`i-pl`)                                                                                      |
| `src/assets/images/team-herr-kruemel.jpg`                                    | `bfc063cafce2059e9c6e607346641621.jpg` | Team: Herr Krümel (`i-pk`)                                                                               |
| `src/assets/images/about-cta-showroom.jpg`                                   | `7382405b22cb540b8c2fa6d31b24958a.jpg` | Über-uns-CTA (`i-uct`)                                                                                   |
| `src/assets/images/appointment-hero.jpg`                                     | `201c623a0b2f0631f5345a126443df52.jpg` | Termin-Hero (`i-thero`)                                                                                  |
| `src/assets/images/studio-facade.jpg`                                        | `bc35583b2584c9002450e366c52aa835.jpg` | Studio-Fassade Termin (`i-tside`)                                                                        |
| `src/assets/panoramas/sage-kitchen.jpg` (seit D3; zuvor `public/panoramas/`) | `06bce5ebc6a8c28a2e3f48d8f6eb7368.jpg` | Standbild des Rundgangs (`i-pano`); Viewer-Quelle ist seit D3 `public/panoramas/kueche-photosphere.webp` |

Nicht übernommen: `fe37506e…jpg` (byte-identisches Duplikat von `c9d0d30a…jpg`), `a14cde80…png` (Oak-Foto aus dem Rundgang-Prototyp, kein Panorama), `e88c9db0…png`, `9a4dc346…png`, `fea07781…png`, `ea459897…png` (im Design nicht verwendet).

## Kontext

Das Repository enthält bisher nur `CLAUDE.md`, `.gitignore` und den originalen Claude-Design-Export unter `docs/design/`. Ziel ist eine produktionsreife Astro-Website, die das Design 1:1 übernimmt. Dazu kommen dezente GSAP-Animationen und ein virtueller 360°-Showroom (Photo Sphere Viewer + Markers Plugin) für eine Küche. Die Umsetzung erfolgt in kleinen, atomaren Commits auf `feature/initial-website`.

**Entscheidungen der Nutzerin:**

- Der Rundgang behält den Küchen-Umschalter. Sage ist aktiv, Ivory und Oak sind deaktiviert und zeigen „folgt bald“.
- Die Schriften werden selbst gehostet (DSGVO).
- Das Hosting ist noch offen. Vorerst gibt es nur CI ohne Deployment.

**Verbindliche Anpassungen nach dem Review (Runde 2):**

1. GitHub Actions wird schon in Phase A eingerichtet, direkt nach Astro und ESLint. Die Playwright-Tests kommen später in die Pipeline.
2. Dieselbe Node-Version lokal und in CI: **Node 24 (LTS)**, lokal installiert ist 24.18.0. Sie steht in `.nvmrc` (`24`) und in `package.json` unter `"engines": { "node": ">=24 <25" }`. Die CI liest `node-version-file: .nvmrc`.
3. `docs/design/**` wird von ESLint (`ignores`), Prettier (`.prettierignore`), TypeScript (`tsconfig` `exclude`) und Astro nicht geprüft und nicht verändert.
4. GSAP bleibt minimalistisch. **Parallaxe wird zunächst nicht umgesetzt** und erst nach einem visuellen Review optional ergänzt.
5. Photo Sphere Viewer muss mit dem Back-Forward-Cache funktionieren: Bei `pagehide` wird der Viewer zerstört, bei `pageshow` mit `event.persisted` neu initialisiert (idempotente `init()`/`destroy()`). Ein Playwright-Test prüft Hin- und Rücknavigation.
6. Das KI-generierte Panorama wird **im echten Viewer** geprüft: Naht bei yaw ±180°, Zenit und Nadir, gerade Linien, Verzerrungen. Die Befunde werden mit Screenshots dokumentiert. Fehler werden gemeldet und nicht kaschiert.
7. **Kein JSON-LD mit erfundenen Unternehmensdaten.** Sitemap und Canonical-URLs werden erst aktiv, wenn die echte Domain feststeht (gesteuert über `site` in `astro.config.mjs`; ohne `site` keine Sitemap und keine Canonicals).
8. Der Design-Export bleibt vollständig unverändert. Assets werden nur **kopiert**, nie verschoben, umbenannt oder bearbeitet.
9. Weiterhin gilt: atomare Conventional Commits nach jedem logischen Schritt.
10. Jede Phase wird auf `feature/initial-website` gepusht. Kein Merge nach `main`.
11. Es werden nur tatsächlich ausgeführte Prüfungen mit ihren echten Ergebnissen berichtet.
12. Dieser Plan kommt in einem eigenen Commit nach `docs/implementation-plan.md`.

**Umfang dieser Freigabe: nur Phase A.** Danach folgen ein Stopp, ein Bericht (Commit-Hashes, installierte Abhängigkeiten, Testergebnisse, Push-Status) und das Warten auf die Freigabe für Phase B.

---

## 1. Repository-Analyse (Ist-Zustand)

| Punkt                               | Befund                                                                                                               |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Branch                              | `feature/initial-website`, synchron mit `origin/feature/initial-website`, Working Tree sauber                        |
| Commits                             | `c2bed41` chore: initialize repository…, `4ce935a` chore(design): import original Claude Design…                     |
| Remote                              | `origin` → `https://github.com/sonja-sander/miau-werk.git` (main + Feature-Branch vorhanden)                         |
| Design-Export                       | vollständig committet (`git ls-files docs`): 23 `.dc.html`, README, canvas.json, tokens.json, 25 Assets, `_runtime/` |
| `public/images`, `public/panoramas` | lokal vorhanden, aber leer (Git versioniert keine leeren Ordner)                                                     |
| Tooling                             | Node v24.18.0, npm 11.16.0 – keine `package.json`, keine Scripts, kein CI                                            |
| `.gitignore`                        | deckt node_modules, dist, .astro, .env, Playwright-Reports ab ✔                                                      |

**Fehlende Voraussetzungen:** Astro-Projekt, Abhängigkeiten, die npm-Scripts `check`, `lint`, `build` und `test`, ESLint-Konfiguration, Playwright-Setup, CI-Workflow, `docs/implementation-plan.md`, selbst gehostete Schriftdateien und optimierte Bilder.

## 2. Design-Analyse

### Seiten (canvas.json)

| Design-Datei            | Route                        | Höhe Desktop   |
| ----------------------- | ---------------------------- | -------------- |
| Main                    | `/`                          | 7748           |
| Kuechenausstellung      | `/kuechenausstellung`        | 5609           |
| Rundgang (interaktiv)   | `/rundgang`                  | 900 (Vollbild) |
| Marken                  | `/marken`                    | 4477           |
| UeberUns                | `/ueber-uns`                 | 3841           |
| Termin                  | `/termin`                    | 3025           |
| Impressum / Datenschutz | `/impressum`, `/datenschutz` | 2221 / 2479    |

**Wichtig:** Die Dateien `*Tablet.dc.html` und `*Mobil.dc.html` (sowie `Mobile.dc.html`) sind nur Hüllen. Sie binden die Desktop-Komponente per `<dc-import>` in 834 bzw. 390 px Breite ein. **Das responsive Verhalten steckt vollständig in den Media Queries der Desktop-Dateien** und ist damit die Referenz. Für den Rundgang gibt es keine Tablet-Variante.

### Design-System (tokens.json + Inline-CSS)

- **Farben:** paper `#fafaf8`, ink `#171717`, forest `#314e44`, sage `#8c9b85`, sand `#efece2`, champagne `#d7c89d`, brass `#b79b56`, umber `#302e25`, on-dark `#fff`, footer-line `#4a4a44`, photo-scrim `rgba(23,23,23,.38)`, dazu das Overlay `.ov2` mit `.5`. Kontrastregeln stehen in tokens.json (brass und champagne sind nur Dekoration).
- **Typografie:** Raleway 300/400/500 für Display und UI, Open Sans 400/600 für Fließtext. Die Größen sind fluid, z. B. `--fs-h1: clamp(42px, 2.9vw + 30px, 72px)`, `--fs-hero`, `--fs-h2xl`, `--fs-h2`, `--fs-h2s`, `--fs-h3`. Eyebrow 12px/.14em in Versalien, Button 13px/.14em, Logo 22px/.32em.
- **Abstände:** `--gutter clamp(20px,4.5vw,56px)`, `--sec-default/-spacious/-compact`, `--head-gap`, `--box-pad`, `--overlap`, Container 1240px, Header 88px.
- **Form:** Keine Rundungen außer Kreisen, Hairlines von 1px, brass-Linie 100×4.
- **Breakpoints:** 1199 (lg), 1099 (Steps 2×2), 1023 (Burger-Menü, gestapelte Editorial-Layouts mit −60px Pull-up), 767 (eine Spalte).

### Wiederkehrende Komponenten

Header (Logo, Nav mit `aria-current`, CTA, CSS-Checkbox-Burger + Mobile-Menü mit zusätzlichem Eintrag „360°-Rundgang“), Footer (forest, 4 Spalten), Button-Varianten (`btn`, `solid`, `light`), Textlink `lnk` (mit `lnk-soon`), Eyebrow `lbl`, Page-Hero `phero` mit Overlay, Editorial-Überlappung (`edi`, `mk`, `mat`), Kollektionskarten (`cards/card`), Kollektionszeilen (`col`, `col.rev`), Spec-Liste `dl`, Steps/Values-Raster, Reviews (`rv.big`, `rv.sm`), Bild-CTA (`fin`, `ctaimg`), Markenkarten (`br`, `foc`-Chips, `grp`-Header), Team (`pp`), Formular (`f`, `fx`), FAQ (`details`), Legal-Layout, Notice-Bar (`note`).

### Asset-Inventar (25 Dateien, Inhalt-Hash-Namen)

| Asset                                                                       | Maße                        | Verwendung                                                                              |
| --------------------------------------------------------------------------- | --------------------------- | --------------------------------------------------------------------------------------- |
| `06bce5eb….jpg`                                                             | **4096×2048 (2:1), 1.1 MB** | **Equirektangulares Sage-Panorama** → Showroom (visuell geprüft: echte 360°-Projektion) |
| `d066315f….jpg`                                                             | 2576×1438                   | Startseiten-Hero                                                                        |
| `a71eea0c….jpg`                                                             | 1739×904                    | Sage (Karten, Hero der Ausstellung)                                                     |
| `f5a55dda….png`                                                             | 1200×896, 1.4 MB            | Ivory / „luna“                                                                          |
| `4605ecaf….jpg`                                                             | 1190×1322                   | Oak (oakc, oakr, ctak)                                                                  |
| `9e5612f8….jpg`                                                             | 1671×941                    | Marken-Teaser, Siamens                                                                  |
| `c9d0d30a….jpg` = `fe37506e….jpg`                                           | 1083×1452                   | **identische Duplikate** (intro, mat, ctam) → nur eine Datei übernehmen                 |
| `60a14ed3….jpg`, `d4771045….jpg`                                            | –                           | Review 2, Abschluss-CTA                                                                 |
| `f0de93fa….jpg`, `8e50f2e3….jpg`, `699fc839….png`                           | –                           | Miaubilia, Häckater, Mielze                                                             |
| `be346225….jpg`, `061d446e…`, `07eb9604…`, `bfc063ca….jpg`, `7382405b….jpg` | –                           | Über-uns-Hero, Team (450×600, klein), CTA                                               |
| `201c623a….jpg`, `bc35583b….jpg`                                            | –                           | Termin-Hero, Studio-Fassade                                                             |
| `a14cde80….png`                                                             | 896×1200                    | nur Oak-Hintergrund im Rundgang-Prototyp → entfällt (kein Panorama)                     |
| `e88c9db0…`, `9a4dc346…`, `fea07781…`, `ea459897….png`                      | je ~1.4 MB                  | **nirgends verwendet** → nicht übernehmen                                               |

---

## 3. Identifizierte Probleme, fehlende Assets & Annahmen

1. **Showroom:** Es gibt nur ein Panorama (Sage). Ivory und Oak bekommen im Umschalter „folgt bald“ (entschieden).
2. **Hotspot-Positionen** sind im Design als Bildschirm-Prozent angegeben. Sie werden in sphärische Koordinaten (yaw/pitch) umgerechnet, mit folgenden Startwerten aus dem Panorama: Kochinsel · Marmor ≈ yaw −49°, pitch −32°; Fronten · Lack salbeigrün ≈ −110°, −18°; Pendelleuchten · Messing ≈ −53°, +18°. Optional kommt ein vierter Hotspot dazu (Esstisch Eiche ≈ +70°, −27°). Die Werte werden im Browser nachjustiert.
3. **Material-Detailtexte für Hotspots fehlen** im Design. Sie werden aus den Spec-Listen der Küchenausstellung abgeleitet (Fronten: Lack salbeigrün, matt · Arbeitsplatte: Marmor · Akzente: Messing). Die Texte sollte die Nutzerin prüfen.
4. **Zoom-Bedienelemente fehlen** im Design, dort steht nur „Scrollen zum Zoomen“. Gefordert sind Zoom und Reset. Daher kommen +/−-Buttons im Stil von `.reset` hinzu (eigene Gestaltung im Design-System).
5. Das Rundgang-Design enthält noch Texte zu einem „World-Labs-Viewer“, und die Datenschutzseite nennt einen „Anbieter des 3D-Viewers“. Beides wird auf den selbst gehosteten Photo Sphere Viewer angepasst (ohne externen Anbieter).
6. **Inkonsistenzen im Design:** Der Rundgang-Footer ist ink, alle anderen forest (wird nicht gerendert, irrelevant). In `Main.dc.html` gibt es tote CSS-Klassen (`.tour`, `.tz`, `.band` …), die nicht übernommen werden. Die Desktop-Navigation enthält keinen Eintrag „360°-Rundgang“, die mobile schon. Das Design wird so übernommen.
7. **Rechtstexte** (Impressum/Datenschutz) sind Platzhalter in eckigen Klammern. Sie werden 1:1 übernommen und als „nicht produktionsreif“ dokumentiert.
8. **Terminformular** ist im Design bewusst deaktiviert (Portfolio-Demo mit Hinweis). Es wird ebenso deaktiviert umgesetzt, ohne Backend (YAGNI).
9. **Bildgewichte:** PNGs mit ~1.4 MB werden über `astro:assets` (`<Picture>`, AVIF/WebP, `srcset`) optimiert. Das Design arbeitet mit `background-image` und individuellen `background-position`/`background-size`-Werten; diese werden als `object-fit: cover` + `object-position` auf `<img>` nachgebaut. Sonderfälle wie `background-size: auto 150%/200%/220%` werden als Crop über `object-position` + `scale` angenähert und visuell verglichen.
10. **Panorama-Größe:** 4096 px Breite gilt als sicheres Maximum für WebGL-Texturen auf Mobilgeräten. Die Datei bleibt JPEG und wird nicht von astro:assets umgewandelt (sie liegt in `public/panoramas/`); ggf. wird die Qualität verlustarm reduziert.
11. **API-Annahme:** Photo Sphere Viewer v5 (`@photo-sphere-viewer/core`, `@photo-sphere-viewer/markers-plugin`, Peer-Dependency `three`). Konkret genutzt werden `Viewer`, `navbar: false`, `defaultYaw/defaultPitch/defaultZoomLvl`, `animate()`, `zoomIn()/zoomOut()`, `destroy()`, die Events `ready`/`panorama-error` und das MarkersPlugin-Event `select-marker`. **Alle Signaturen werden vor Schritt 20 in der offiziellen Doku geprüft**, ebenso die Astro-Hauptversion (Fonts-API vs. `@fontsource`) und GSAP-Lizenz/Import (`gsap/ScrollTrigger`).
12. Sitemap und Canonical brauchen die echte Domain. Bis zur Hosting-Entscheidung bleibt `site` ungesetzt; beides ist dann inaktiv, und es gibt keine Platzhalter-URL im Output.
13. Das Panorama ist KI-generiert. Ein Verhältnis von 2:1 garantiert keine korrekte Projektion. Die Prüfung im Viewer erfolgt in Schritt 21.

---

## 4. Architektur

### Routing (statisch, `output: 'static'`)

`src/pages/index.astro`, `kuechenausstellung.astro`, `rundgang.astro`, `marken.astro`, `ueber-uns.astro`, `termin.astro`, `impressum.astro`, `datenschutz.astro`, `404.astro`.

### Projektstruktur

```
src/
  assets/images/            # optimierbare Fotos (umbenannt: hero-sage.jpg, collection-ivory.png …)
  components/
    layout/                 # Header.astro, Footer.astro, MobileMenu (im Header), SkipLink
    ui/                     # Button.astro, TextLink.astro, Eyebrow.astro, Rule.astro, SpecList.astro, Photo.astro
    sections/               # PageHero, EditorialOverlap, CollectionCards, CollectionRow, Steps,
                            # Reviews, ImageCta, BrandCard, TeamMember, Faq, LegalLayout …
    showroom/               # ShowroomViewer.astro (Markup + Controls), ShowroomFallback
  data/
    site.ts                 # Name, Kontakt, Navigation, Footer-Spalten, site-URL
    collections.ts          # Sage/Ivory/Oak (Texte, Specs, Bilder)
    brands.ts, team.ts, steps.ts, reviews.ts, faq.ts
    showroom.ts             # Panorama-Konfiguration + Hotspots (yaw/pitch, Label, Material)
  layouts/BaseLayout.astro  # <head>, SEO, Fonts, Header/Footer-Slot
  scripts/
    motion.ts               # GSAP-Setup, Reduced Motion, Lifecycle
    showroom.ts             # PSV-Initialisierung, Controls, Cleanup
  styles/
    tokens.css              # Custom Properties aus tokens.json + fluide Werte
    fonts.css, base.css     # Reset, Typo, Fokus-Stile
    utilities.css           # .wrap, .sec, .lbl, .btn … (globale Bausteine)
public/
  fonts/                    # Raleway 300/400/500, Open Sans 400/600 (woff2, latin)
  panoramas/sage-kitchen.jpg
  favicon.svg, robots.txt
tests/e2e/                  # Playwright-Specs
docs/implementation-plan.md
.github/workflows/ci.yml
```

Komponentenspezifisches CSS kommt als scoped `<style>` in die jeweilige `.astro`-Datei. Global bleiben nur Tokens, Basis-Styles und die wirklich geteilten Bausteine.

---

## 5. Umsetzungsstrategien (Kurzfassung)

**Design-System:** `tokens.css` übernimmt die Namen aus tokens.json 1:1 (`--paper`, `--forest`, `--space-*`, `--gutter` …) und ergänzt die fluiden Werte aus dem Main-CSS (`--fs-*`, `--sec-*`, `--box-pad`, `--overlap`). Breakpoints werden als feste Media Queries 1199/1099/1023/767 geschrieben (Custom Properties funktionieren in Media Queries nicht). Die Hex-Werte im Design-CSS werden konsequent durch Tokens ersetzt.

**Responsive:** Mobile-first neu geschrieben, mit identischem Ergebnis bei 390/834/1440. Die gestapelten Overlaps unter 1024 (Bild randlos per `calc(-1 * var(--gutter))`, Box mit −60px) sowie die Varianten 768–1023 (2er/3er-Raster) werden aus den Desktop-Dateien übernommen. Das Burger-Menü wird als `<button aria-expanded aria-controls>` umgesetzt statt als Checkbox-Hack (bessere Barrierefreiheit), inklusive Escape-Taste, Fokus-Rückgabe und Schließen bei Resize über 1023. Ohne JavaScript bleibt die Navigation per Footer erreichbar.

**GSAP:** Es wird nur auf Seiten mit Animationen geladen (Modul-Import über ein `<script>` in den Sektionen bzw. im Layout).

- Hero: Die Inhalte des Panels (Eyebrow, H1, Text, Buttons) blenden gestaffelt ein (opacity + y 16–24px, ca. 0.8s, `power2.out`).
- Scroll: `[data-reveal]`-Elemente (Section-Header, Karten, Steps, Overlap-Boxen) per `ScrollTrigger.batch` mit `once: true`.
- Parallaxe: zunächst keine. Sie wird nur optional nach einem visuellen Review ergänzt (Schritt 27).
- `prefers-reduced-motion: reduce` deaktiviert alles über `matchMedia`, die Inhalte sind sofort sichtbar. Ohne JavaScript ist der Zustand ebenfalls sichtbar: Die Ausgangszustände setzt erst JS über eine Klasse `html.js-motion`.
- Lifecycle: Ein `gsap.context()`/`matchMedia` pro Seite, `revert()` bei `astro:before-swap`, falls später View Transitions eingeführt werden. Vorerst gibt es keine View Transitions (YAGNI).

**Virtueller Showroom (`/rundgang`):**

- Das Layout entspricht dem Design: Vollbild `100svh`, Verlaufsschatten, Top-Bar (Logo, „Zurück zur Ausstellung“, aktuelle Kollektion, CTA), Bottom-Bar (Reset + Zoom, Hinweistext, Kollektions-Umschalter, Übersichtskarte nur auf Desktop). Das ist die einzige Seite ohne regulären Header und Footer.
- `src/data/showroom.ts` enthält typisierte Daten: `panorama` (src, Name, Start-Yaw/Pitch/Zoom), `hotspots[]` (`id`, `yaw`, `pitch`, `label`, `material`, `description`) und `collections[]` (Sage aktiv, Ivory/Oak `available: false`).
- `src/scripts/showroom.ts` übernimmt die Rendering-Logik. Die PSV-Module werden per dynamischem `import()` erst geladen, wenn der Viewer-Container sichtbar ist (die Seite ist ohnehin der Viewer). Dazu kommen `navbar: false` und eigene Buttons: Reset → `animate()` auf die Startansicht, Zoom → `zoomIn()/zoomOut()`.
- Marker sind HTML-Elemente im Design-Stil (Kreis mit Punkt, Label ab 820px). Ein Klick oder Enter öffnet ein Material-Panel (sand/paper, Titel + Spec + Schließen), das als Dialog mit Fokusverwaltung gebaut ist. Auf Mobilgeräten werden die Labels ausgeblendet, wie im Design.
- Tastatur: Pfeiltasten und +/− über die PSV-Tastaturunterstützung (in der Doku prüfen), Tab erreicht alle Steuerelemente. Touch: Drag und Pinch kommen nativ von PSV.
- Zustände: Ein Ladeindikator wird angezeigt, bis `ready` feuert. Fehler-Overlay bei `panorama-error` oder fehlendem WebGL, mit Text und Link zurück. Unter `prefers-reduced-motion` laufen Kamera-Animationen sofort statt animiert.
- Cleanup: `viewer.destroy()` bei `pagehide`/`astro:before-swap`, Listener werden entfernt.
- Bis das Bild geladen ist, dient eine statische Vorschau des Panoramas als Hintergrund (wie im Design `i-pano`).

**Barrierefreiheit:** Skip-Link, Landmarks, `aria-current`, sichtbare Fokus-Stile (2px forest, weiß auf dunkel), Touch-Ziele ≥ 44px, echte `<img alt>` mit den Alt-Texten aus dem Design, `details/summary` für die FAQ, Formular-Labels und das deaktivierte Formular mit `aria-describedby` (wie im Design), Kontraste gemäß Token-Regeln. Geprüft wird mit axe in Playwright.

**SEO:** Titel und Beschreibung je Seite (Titel aus dem Design), `lang="de"`, Open Graph, `robots.txt`, eigene 404-Seite. Canonical und `@astrojs/sitemap` werden erst aktiv, wenn `site` mit der echten Domain gesetzt ist. Es gibt kein JSON-LD mit erfundenen Unternehmensdaten.

**Performance:** Statischer Output, selbst gehostete woff2-Schriften mit `font-display: swap` und Preload für Raleway 300 und Open Sans 400. `astro:assets` mit responsiven Größen, Lazy Loading unterhalb des Hero-Bereichs, `fetchpriority="high"` für das Hero-Bild. PSV/three werden nur auf `/rundgang` geladen, GSAP gebündelt und nur auf animierten Seiten. Ziel: Lighthouse Performance ≥ 90 mobil auf allen Seiten außer `/rundgang`.

**Tests (Playwright):** Smoke-Tests aller Routen (Status, H1, Titel), Navigation mit Burger-Menü in 390px, Kontrolle von Fokus und Escape, Reduced Motion (Inhalte sichtbar), Showroom (Canvas erscheint, Hotspot öffnet das Panel, Reset/Zoom-Buttons sind bedienbar, „folgt bald“-Buttons sind deaktiviert, Fehlerzustand bei blockiertem Panorama über `page.route`), axe-Checks pro Seite. Projekte: Chromium Desktop 1440 und Mobile 390 (WebGL über SwiftShader in CI).

**CI:** `.github/workflows/ci.yml` (ab Schritt A4) läuft bei Push und PR mit der Node-Version aus `.nvmrc` (24): `npm ci` → `check` → `lint` → `format:check` → `build`. Ab Schritt 18 kommen `npx playwright install --with-deps chromium` → `npm run test` dazu, und bei Fehlschlag wird der Playwright-Report als Artefakt hochgeladen.

**Abhängigkeiten (minimal):** astro, typescript, @astrojs/check, @astrojs/sitemap, gsap, @photo-sphere-viewer/core, @photo-sphere-viewer/markers-plugin, three, @playwright/test, @axe-core/playwright, eslint, typescript-eslint, eslint-plugin-astro, prettier + prettier-plugin-astro. Für die Schriften kommt @fontsource/raleway + @fontsource/open-sans dazu, falls die Astro-Fonts-API nicht stabil ist (oder manuell abgelegte woff2-Dateien, siehe Schritt 3).

---

## 6. Entwicklungsschritte (je ein atomarer Commit)

Validierung nach jedem Schritt, sobald verfügbar: `npm run check && npm run lint && npm run build` (+ `npm run test` ab Schritt 18). Vor jedem Commit: `git status`, `git diff`, gezieltes `git add`, `git diff --staged`. Gepusht wird nach jeder abgeschlossenen Phase (A–E).

### Phase A – Fundament (einzige freigegebene Phase)

| #   | Ziel / Umfang                                                                                                                                                          | Erwartete Dateien                                                                                                                                                                           | Akzeptanzkriterien                                                                                                                     | Validierung                                                                     | Commit                                                            |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| A1  | Aktualisierten Plan im Repo ablegen                                                                                                                                    | `docs/implementation-plan.md`                                                                                                                                                               | Phasen, Kriterien, Entscheidungen, Review-Anpassungen, Status-Checkliste                                                               | `git diff --staged`                                                             | `docs: add implementation plan`                                   |
| A2  | Astro-Projekt (aktuelle stabile Version, vorher in der Doku geprüft) mit `strictest`-TS, Node 24 festgelegt; ohne `site` (Domain offen); Platzhalter-Startseite        | `package.json` (Scripts `dev`, `build`, `preview`, `check`, `engines`), `package-lock.json`, `.nvmrc`, `astro.config.mjs`, `tsconfig.json` (exclude `docs/design`), `src/pages/index.astro` | `npm run check` und `npm run build` grün; `docs/design` unverändert                                                                    | `npm run check`, `npm run build`                                                | `chore: initialize Astro project with strict TypeScript`          |
| A3  | ESLint (flat config: typescript-eslint, eslint-plugin-astro) + Prettier (prettier-plugin-astro); Scripts `lint`, `format`, `format:check`                              | `eslint.config.js`, `.prettierrc.json`, `.prettierignore`                                                                                                                                   | `docs/design/**`, `dist`, `.astro` ignoriert; `lint` und `format:check` grün; `git status` zeigt keine Änderungen in `docs/design`     | `npm run lint`, `npm run format:check`                                          | `chore: configure ESLint and Prettier`                            |
| A4  | GitHub-Actions-CI: Push/PR → `npm ci`, `check`, `lint`, `format:check`, `build` (Node aus `.nvmrc`, npm-Cache)                                                         | `.github/workflows/ci.yml`                                                                                                                                                                  | Lauf auf GitHub nach dem Push grün (Ergebnis per `gh run list/view` geprüft, falls `gh` verfügbar)                                     | lokal dieselben Befehle                                                         | `ci: add GitHub Actions validation workflow`                      |
| A5  | Design-Tokens, Basis-Styles, selbst gehostete Schriften (Raleway 300/400/500, Open Sans 400/600, woff2 latin; Weg: Astro-Fonts-API, falls stabil, sonst `@fontsource`) | `src/styles/{tokens,fonts,base}.css`, ggf. `public/fonts/*`                                                                                                                                 | Alle Tokens aus tokens.json als Custom Properties + fluide Werte; Platzhalter-Seite nutzt sie; keine Anfrage an Google im Build-Output | `check`, `lint`, `format:check`, `build`, grep auf `fonts.googleapis` in `dist` | `feat(design-system): define design tokens and self-hosted fonts` |
| A6  | Bilder **kopieren** (nicht verschieben), semantisch benennen, Duplikat und ungenutzte PNGs weglassen; Panorama nach `public/panoramas/sage-kitchen.jpg`                | `src/assets/images/*`, `public/panoramas/sage-kitchen.jpg`, Zuordnungstabelle im Plan                                                                                                       | 18 Bilder + 1 Panorama; Hash-Vergleich zeigt identische Kopien; `docs/design` unverändert                                              | `build`, `git status docs/design`                                               | `chore(assets): add kitchen photography and panorama`             |

**Abschluss Phase A:** `git push origin feature/initial-website`, CI-Status prüfen und den Bericht liefern: Commits und Hashes, installierte Abhängigkeiten mit Versionen aus `package.json`, wörtliche Ergebnisse aller ausgeführten Prüfungen, Push- und CI-Status sowie Einschränkungen. **Dann stoppen.**

### Phase B – Layout & Komponenten

| #   | Ziel / Umfang                                                   | Dateien                                                                               | Akzeptanz                                                    | Commit                                                     |
| --- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------- |
| 6   | BaseLayout mit SEO-Head, Skip-Link                              | `src/layouts/BaseLayout.astro`, `src/components/layout/Seo.astro`, `src/data/site.ts` | Titel/Beschreibung/Canonical/OG pro Seite setzbar            | `feat(layout): implement base layout with SEO metadata`    |
| 7   | Header + responsive Navigation (Burger als zugänglicher Button) | `Header.astro`, `src/scripts/navigation.ts`                                           | 1440: Nav + CTA; ≤1023: Burger, aria-expanded, Escape, Fokus | `feat(navigation): implement responsive header navigation` |
| 8   | Footer                                                          | `Footer.astro`                                                                        | Entspricht Design auf 1440/834/390 (4/2/1 Spalten)           | `feat(layout): implement site footer`                      |
| 9   | UI-Grundbausteine (umgesetzt: nur `Button`; Rest in Phase C)    | `ui/Button`                                                                           | Varianten outline/solid/light                                | `feat(ui): add button component`                           |

### Phase C – Seiten

| #   | Ziel                                                | Dateien                                                                      | Akzeptanz                               | Commit                                                           |
| --- | --------------------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------- | ---------------------------------------------------------------- |
| 10  | Startseite: Hero + Philosophie-Overlap              | `index.astro`, `sections/HomeHero`, `EditorialOverlap`                       | Vergleich mit Main.dc.html in 3 Breiten | `feat(home): implement hero and philosophy section`              |
| 11  | Startseite: Kollektionen, Marken-Teaser, Steps      | `CollectionCards`, `BrandTeaser`, `Steps`, `data/collections.ts`, `steps.ts` | dto.                                    | `feat(home): implement collections, brands and process sections` |
| 12  | Startseite: Reviews + Abschluss-CTA                 | `Reviews`, `ImageCta`, `data/reviews.ts`                                     | dto.                                    | `feat(home): implement testimonials and closing CTA`             |
| 13  | Küchenausstellung                                   | `kuechenausstellung.astro`, `PageHero`, `CollectionRow`, `MaterialsOverlap`  | inkl. „360°-Rundgang folgt bald“        | `feat(showroom-page): implement kitchen exhibition page`         |
| 14  | Marken                                              | `marken.astro`, `BrandCard`, `data/brands.ts`                                |                                         | `feat(brands): implement brands page`                            |
| 15  | Über uns                                            | `ueber-uns.astro`, `TeamMember`, `data/team.ts`                              |                                         | `feat(about): implement about page`                              |
| 16  | Termin (deaktiviertes Formular, FAQ)                | `termin.astro`, `AppointmentForm`, `Faq`, `data/faq.ts`                      | Formular zugänglich, Hinweis verknüpft  | `feat(appointment): implement appointment page`                  |
| 17  | Impressum, Datenschutz (Viewer-Text angepasst), 404 | `impressum.astro`, `datenschutz.astro`, `404.astro`, `LegalLayout`           |                                         | `feat(legal): implement legal pages and 404`                     |

### Phase D – Motion & Showroom

| #   | Ziel                                                                                                                                                                                    | Dateien                                                                                      | Akzeptanz                                                                                                                             | Commit                                                        |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 18  | Playwright-Setup + Smoke-Tests + axe; **CI um Playwright erweitern**                                                                                                                    | `playwright.config.ts`, `tests/e2e/{pages,navigation,a11y}.spec.ts`, `test`-Script, `ci.yml` | `npm run test` lokal und in CI grün                                                                                                   | `test: set up Playwright with smoke and accessibility tests`  |
| 19  | GSAP-Animationen, minimal: Hero-Einblendung + Scroll-Reveals, **keine Parallaxe**                                                                                                       | `src/scripts/motion.ts`, `data-reveal`-Attribute                                             | Reduced Motion → keine Animation; ohne JS alles sichtbar                                                                              | `feat(motion): implement GSAP entrance and scroll animations` |
| 20  | Showroom-Daten + Seitengerüst (statisch, mit Vorschaubild)                                                                                                                              | `data/showroom.ts`, `rundgang.astro`, `showroom/ShowroomViewer.astro`                        | Layout = Rundgang.dc.html                                                                                                             | `feat(showroom): add panorama configuration and page layout`  |
| 21  | PSV-Integration, Lade-/Fehlerzustand, Cleanup, bfcache (`pagehide` → destroy, `pageshow.persisted` → re-init); **Panorama-Prüfung im Viewer** (Naht ±180°, Zenit/Nadir) mit Screenshots | `scripts/showroom.ts`                                                                        | Panorama dreht per Maus/Touch/Tastatur; Fehler-Overlay; funktioniert nach Zurück-Navigation; Befund der Panorama-Prüfung dokumentiert | `feat(showroom): integrate Photo Sphere Viewer`               |
| 22  | Eigene Controls: Reset, Zoom, Kollektions-Umschalter (folgt bald), Übersichtskarte                                                                                                      | dto.                                                                                         | Reset animiert zur Startansicht                                                                                                       | `feat(showroom): implement custom viewer controls`            |
| 23  | Material-Hotspots + Detail-Panel                                                                                                                                                        | `scripts/showroom.ts`, Panel-Markup                                                          | Hotspots sitzen auf Insel/Fronten/Leuchten; per Tastatur erreichbar                                                                   | `feat(showroom): implement material hotspots`                 |
| 24  | Showroom-Tests                                                                                                                                                                          | `tests/e2e/showroom.spec.ts`                                                                 | Interaktion, Fehlerzustand, Zurück-Navigation (bfcache) getestet                                                                      | `test(showroom): add interaction tests`                       |

### Phase E – Qualität

| #   | Ziel                                                                                                                                                                 | Dateien                                                       | Commit                                                   |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------- |
| 25  | SEO-Grundlage: robots.txt, Favicon, OG-Tags; Sitemap/Canonical nur bei gesetztem `site` (bis zur Domain-Entscheidung inaktiv); **kein JSON-LD mit erfundenen Daten** | `astro.config.mjs`, `public/robots.txt`, `public/favicon.svg` | `feat(seo): add robots, favicon and conditional sitemap` |
| 26  | Performance-Feinschliff (Preloads, Bildgrößen, Panorama-Kompression)                                                                                                 | diverse                                                       | `perf(images): optimize image delivery and font loading` |
| 27  | Optional nach visuellem Review: dezente Parallaxe                                                                                                                    | `motion.ts`                                                   | `feat(motion): add subtle parallax to editorial images`  |
| 28  | README + Plan-Abschluss                                                                                                                                              | `README.md`, `docs/implementation-plan.md`                    | `docs: document project setup and architecture`          |

Nach jeder Phase folgt ein Push auf `origin/feature/initial-website` und ein Abschlussbericht (Features, Branch, Commits mit Hashes, Validierungsergebnisse, Push-Status, Einschränkungen, offene Aufgaben). Es gibt keinen Merge nach `main` ohne Freigabe.

---

## 7. Verifikation (End-to-End)

1. Nach jedem Schritt ausführen: `npm run check`, `npm run lint`, `npm run build`, ab Schritt 18 zusätzlich `npm run test`.
2. Visueller Abgleich: `npm run dev` neben dem Design-Export (`python -m http.server` in `docs/design/`) bei 1440, 834 und 390 px; ergänzend Playwright-Screenshots zum manuellen Vergleich.
3. Showroom manuell testen: Maus-Drag, Mausrad-Zoom, Touch (DevTools-Emulation), Tastatur (Tab, Pfeile, Enter auf Hotspot, Escape schließt das Panel), Reset, Fehlerzustand (Panorama-URL blockieren), Seitenwechsel ohne Konsolenfehler oder WebGL-Leaks.
4. Reduced Motion in den DevTools emulieren: keine Animationen, alle Inhalte sichtbar.
5. Lighthouse lokal auf `npm run preview` (Performance, A11y, SEO).
6. Die CI auf GitHub muss nach dem Push grün sein.
