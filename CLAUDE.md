# CLAUDE.md — BidWolf Website

Persönliche Website von Leon-Vincent Gamradt, Amazon PPC Spezialist Berlin.
Statische HTML/CSS/JS-Website, kein Framework, kein Build-Schritt.
Live auf [bidwolf.de](https://bidwolf.de) via GitHub Pages (Branch `main`).

**Design-Sprache (Dezember 2026):** Hell als Standard (Creme), Dunkelmodus optional. Petrol als Markenfarbe, Wiedererkennung über das Streifenband mit diagonalem Bruch. Space Grotesk + Inter. Kein Shader, kein Gitter, keine Verläufe als Hintergrund.

## Projektstruktur

```
website-main/
├── index.html                      ← Startseite (Vorlage für alle Seiten)
├── ueber-mich.html · faq.html · kontakt.html
├── leistungen/ · amazon-ppc-audit/ · amazon-ppc-strategie/ · amazon-ppc-management/
├── amazon-seo/ · amazon-ppc-freelancer/ · preise/
├── rechner/ · blog/ · glossar/     ← Hubs mit Unterseiten
├── impressum.html · datenschutz.html · 404.html
├── sitemap.xml · robots.txt · llms.txt · CNAME · site.webmanifest
├── favicon.ico · apple-touch-icon.png · android-chrome-*.png
├── assets/
│   ├── styles.css                  ← zentrale Styles (alle Seiten)
│   ├── app.js                      ← Hell/Dunkel-Schalter, Nav, Cookie-Banner, Reveal, Rechner
│   ├── logo-primary.svg            ← Lockup für dunklen Grund (Dunkelmodus, Footer)
│   ├── logo-primary-ink.svg        ← Lockup für hellen Grund (Standard)
│   ├── logo-icon.svg · logo-favicon.svg
│   ├── og-image.png                ← Social-Vorschau 1200x630
│   └── _generate-logos.py          ← erzeugt alle Logo- und Icon-Dateien
├── _partials/footer-nav.html       ← Footer-Link-Raster (lokal)
├── scripts/sync-footer-nav.js      ← schreibt das Footer-Raster in alle Seiten (lokal)
├── _inject-components.js           ← schreibt die Nav in alle Seiten (lokal)
└── fonts/                          ← Space Grotesk, Inter, Space Mono (lokal, woff2)
```

„lokal" heißt: per `.gitignore` nicht im öffentlichen Repo.

## Farben und Tokens

Quelle der Wahrheit ist der Token-Block am Anfang von `assets/styles.css`. Hell steht auf `:root`, dunkel auf `:root[data-theme="dark"]` (derselbe Satz gilt für `.footer` und `.seo-footer`).

| Rolle | Hell | Dunkel |
|---|---|---|
| `--bg` | `#F0EBE1` Creme | `#141310` |
| `--bg-card` / `--bg-elevated` | `#F8F5EE` / `#FFFDF8` | `#1C1A16` / `#24211C` |
| `--heading` / `--text` | `#1B1A17` / `#2B2925` | `#ffffff` / `#F0EDE6` |
| `--accent` (Petrol, Marke, Positiv-Signal) | `#1D6A65` | `#3FA79D` |
| `--btn-bg` / `--btn-fg` | Petrol / Creme | Creme / Dunkel |

Streifenpalette (in beiden Modi gleich): `--stripe-1` Rostrot `#CC4422` · `--stripe-2` Orange `#EB7722` · `--stripe-3` Senf `#EEAA2E` · `--stripe-4` Petrol `#1D6A65` · `--stripe-5` Blau `#1E5185`.

- **Petrol** ist die Markenfarbe: Wolf, Buttons, Links, Eyebrow-Pfeil.
- **Warme Töne** sind Streifen und Akzentflächen. **Senf nie als Textfarbe.**
- **Akzent-Palette** für Farbrhythmus (Kennzahlen, Leistungen, Prozess-Schritte in der Folge Petrol, Orange, Blau, Rost; im Glossar steht jede Farbe für eine Kategorie, die Filter-Knöpfe sind die Legende): `--accent-blue`, `--accent-purple` (Name historisch, Wert Rostrot), `--accent-orange`, `--accent-amber`, je mit `-dim`/`-border`. Hell sind die Werte auf Creme als Text lesbar (WCAG AA).
- **Signalfarben:** `--signal-warning` (Achtung, Geld in Gefahr), `--signal-danger` (kritisch), `--signal-caution` (Optimierungsbedarf). Petrol ist positiv.
- Keine Hex-Werte in Seiten oder Komponenten, immer Tokens. Neue Farbe = beide Modi definieren.

## Hell und Dunkel

- Standard ist hell. Dunkel setzt `data-theme="dark"` auf `<html>`, die Wahl liegt in `localStorage` unter `bidwolf-theme`.
- Jede Seite hat im `<head>` als erstes das Kopfskript, das den Dunkelmodus vor dem ersten Paint setzt (kein heller Blitz). `_inject-components.js` ergänzt es, falls es fehlt.
- Den Schalter baut `assets/app.js` (`initThemeToggle`) zur Laufzeit: Mond/Sonne in `.nav-right`, mobil als Eintrag „Dunkelmodus/Hellmodus" im Ausklappmenü. Nicht ins HTML schreiben.
- Der **Footer bleibt immer dunkel**, auch im hellen Modus.
- Jede Änderung in beiden Modi prüfen, Desktop und 375 px.

## Logo

- Hell: `.nav-brand` zeigt `logo-primary-ink.svg` als Hintergrund, das `<img>` (`logo-primary.svg`) bleibt unsichtbar im DOM für den Alt-Text. Dunkel: das `<img>` ist sichtbar.
- Alle Logo-Dateien kommen aus `py assets/_generate-logos.py`: SVGs, `favicon.ico`, Apple- und Android-Icons (Petrol-Wolf auf Creme), `og-image.png` (Lockup über dem Streifenband). Farben stehen oben im Skript. Nach dem Lauf die `?v=`-Nummern der Icons bzw. des OG-Bilds in allen Seiten hochzählen.

## Streifenband

Wiederkehrendes Motiv, gleiche Form wie der LinkedIn-Header: drei Reihen Rost, Orange, Senf, die oberen zwei brechen im 45°-Winkel auf Petrol und Blau. Die Bruchkante steigt nach rechts wie das ↗ (seit 03.12.2026, unten bricht die Reihe zuerst). Gilt auch für OG-Bild und LinkedIn-Header.

```html
<div class="stripes" aria-hidden="true"><span></span><span></span><span></span></div>
```

- Höhe je Reihe `--sh` (18 px, mobil 12 px), Bruchstelle `--brk` (62 %, mobil 56 %).
- **Hero und Unterseiten-Hero:** als letztes Kind von `.hero` / `.sub-hero`, liegt absolut 40 px über der Unterkante und läuft über die volle Breite.
- **Abschluss-CTA (`.final-cta`):** als erstes Kind, bildet die Oberkante.
- Nicht als Deko in Karten oder Fließtext einsetzen.

## Layout

- **Hero der Startseite:** füllt den ersten Bildschirm, Inhalt vertikal mittig zwischen Nav und Band, Satzspiegel bis 1040 px. Unterzeile der Headline eine Stufe kleiner.
- **Kanten:** Logo, Headlines und Sektionsinhalt stehen auf einer Linie (`.wrap` mit `--pad-x`, Nav innen mit demselben Abstand).
- **Nav:** volle Leiste ab 1101 px, darunter Burger-Menü. Bis 1600 px enger gesetzt, damit alles in eine Zeile passt.
- `--maxw: clamp(1100px, 80vw, 1440px)`, `--pad-x: 64px` (mobil 24 px).

## Was es nicht gibt

- **Keine Kapsel/Pille mit Punkt über einer Überschrift.** Kontext über einer Headline als schlichte Eyebrow-Zeile (Versalien, Petrol-Pfeil davor) oder gar nicht.
- Kein Shader, kein WebGL, kein Gitter, keine Fade-Ebenen. Die frühere `whatamesh.js` ist gelöscht.
- Keine Hintergrund-Hover. Hover-Muster: `translateY(-1px/-2px)` + stärkere Randfarbe.

## Technische Bausteine

- **Nav:** kommt aus `node _inject-components.js` (findet alle Seiten mit dem NAV-Kommentar). `href="#"` nur für die aktuelle Seite, der Bereich bekommt `class="active"`.
- **Footer-Raster:** aus `_partials/footer-nav.html` via `node scripts/sync-footer-nav.js`.
- **Cookie-Banner + Consent Mode:** Akzeptieren/Ablehnen vor GA-Aktivierung.
- **Reveal-Animationen:** `class="reveal"` + optional `--reveal-delay` Inline-Style.
- **JSON-LD-Schema:** inline pro Seite (Person, ProfessionalService, WebSite auf der Startseite; FAQPage, Service, BlogPosting auf Unterseiten).
- **Selbst gehostete Fonts** aus `/fonts/`, kein Google-CDN (DSGVO + Performance).

## Stilregeln für sichtbare Texte (HART)

- **Keine Gedankenstriche (— oder –)** in Website-Texten, auch nicht bei Bereichen (`20 bis 30%` statt `20–30`). Punkt oder Komma stattdessen. Ausnahme nur als gestalterisches Mittel in Überschriften.
- **Euro und Prozent als Zeichen:** `21,55 €`, `10%` (ohne Leerzeichen vor %).
- **Keine KI-Floskeln** (sauber, vollständig, nachhaltig, datengetrieben, ganzheitlich, strategisch).
- Korrekte Umlaute (ä, ö, ü, ß) überall.
- Du-Anrede konsequent.

## Workflow-Regeln

- **Eine Arbeitskopie (hart, seit 03.12.2026):** Die Website wird nur in `projects/website-main` auf Branch `main` bearbeitet. Keine Feature-Branches, keine Worktrees, keine Kopien in anderen Ordnern. `main` ist live. Alte Stände gibt es nur als Tags (`live-alt-2026-12`, `v1-final`, `archiv/*`), nie als Arbeitsgrundlage.
- **Vorschau:** immer `localhost:3000`.
- **Commits:** Jede inhaltliche Änderung bekommt einen eigenen Commit mit sprechender Message.
- **Push-Zeitpunkt:** Erst am Ende eines logischen Themenblocks pushen, nicht nach jeder Einzeldatei. Ausnahme: explizites „push" oder Sessionende.
