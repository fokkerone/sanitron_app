# Design System: Sanitron

> Generated on 2026-04-30

## Colors

### Brand: Indigo `#5e6ad2`

Die einzige chromatische Farbe im System — alles andere ist Graustufe.

| Token        | Hex       | Usage                                         |
| ------------ | --------- | --------------------------------------------- |
| Primary      | `#5e6ad2` | CTA-Buttons, Brandmarken, interaktive Flächen |
| Accent       | `#E76E80` | Links, aktive Zustände, selektierte Elemente  |
| Accent Hover | `#828fff` | Hover-Zustände auf Akzent-Elementen           |
| Security     | `#7a7fad` | Security-bezogene UI-Elemente                 |

### Background Surfaces (Dark Mode)

| Token             | Hex       | Usage                                              |
| ----------------- | --------- | -------------------------------------------------- |
| Marketing Dark    | `#030F1C` | Tiefster Canvas — Hero-Sektionen, Marketing-Seiten |
| App Dark          | `#0A1219` | Standard-App-Hintergrund                           |
| Panel Dark        | `#0C1824` | Sidebar, Panel-Hintergründe                        |
| Level 3 Surface   | `#152738` | Erhöhte Flächen, Karten, Dropdowns                 |
| Secondary Surface | `#1F2F3F` | Hover-States, leicht erhöhte Komponenten           |

### Text

| Token      | Hex       | Usage                             |
| ---------- | --------- | --------------------------------- |
| Primary    | `#f7f8f8` | Standardtext — kein reines Weiß   |
| Secondary  | `#d0d6e0` | Fließtext, Beschreibungen         |
| Tertiary   | `#8a8f98` | Platzhalter, Metadaten            |
| Quaternary | `#62666d` | Timestamps, deaktivierte Zustände |

### Borders & Dividers

| Token         | Value                    | Usage                                          |
| ------------- | ------------------------ | ---------------------------------------------- |
| Primary       | `#152738`                | Prominente Trennungen (solid)                  |
| Secondary     | `#1F2F3F`                | Leichtere Trennungen (solid)                   |
| Subtle        | `rgba(255,255,255,0.05)` | Standard-Border (semi-transparent)             |
| Standard      | `rgba(255,255,255,0.08)` | Karten, Inputs, Code-Blöcke (semi-transparent) |
| Line Tint     | `#233649`                | Feinste sichtbare Trennlinie                   |
| Line Tertiary | `#324659`                | Etwas sichtbarere Trennlinie                   |

### Light Mode Neutrals

| Token      | Hex                   | Usage                             |
| ---------- | --------------------- | --------------------------------- |
| Background | `#f7f8f8`             | Seitenhintergrund im Light Mode   |
| Surface    | `#f3f4f5` / `#f5f6f7` | Leichte Flächen-Tönung            |
| Border     | `#d0d6e0`             | Sichtbare Border im Light-Kontext |
| Border Alt | `#e6e6e6`             | Alternative hellere Border        |
| White      | `#ffffff`             | Kartenflächen, Highlights         |

### Overlay

`rgba(0,0,0,0.85)` — Modal/Dialog-Backdrop, extrem dunkel für Fokus-Isolation.

### Status

Verwendet shadcn-Standardfarben für Warning und Error. Success: `#27a644`, Emerald: `#10b981`.

---

## Typography

### Headings: Quicksand

Für alle Headlines und Display-Texte. Weight 580 als Signature-Weight. Aggressive negative Laufweite bei großen Größen (-1.584px bei 80px, -1.056px bei 48px).

| Rolle         | Größe | Weight | Letter-Spacing |
| ------------- | ----- | ------ | -------------- |
| Display XL    | 80px  | 510    | -1.584px       |
| Display Large | 64px  | 510    | -1.408px       |
| Display       | 48px  | 510    | -1.056px       |
| Heading 1     | 32px  | 400    | -0.704px       |
| Heading 2     | 24px  | 400    | -0.288px       |
| Heading 3     | 20px  | 590    | -0.24px        |

### Body: Inter Variable

Für Fließtext, UI-Text und Navigation. OpenType-Features `"cv01", "ss03"` global aktiviert. Signature-Weight 510 (zwischen Regular und Medium).

| Rolle       | Größe | Weight  | Letter-Spacing |
| ----------- | ----- | ------- | -------------- |
| Body Large  | 18px  | 400     | -0.165px       |
| Body        | 16px  | 400     | normal         |
| Body Medium | 16px  | 510     | normal         |
| Small       | 15px  | 400     | -0.165px       |
| Caption     | 13px  | 400–510 | -0.13px        |
| Label       | 12px  | 400–590 | normal         |

### Monospace: Berkeley Mono

Für Code-Blöcke, technische Labels und Messwerte. Fallbacks: ui-monospace, SF Mono, Menlo.

---

## Brand Personality

**Adjectives:** precise, engineered, sustainable, modern, robust, reliable, technical

**Mood:** Dark-mode-native Precision Engineering meets Clean Energy — eine kontrollierte, professionelle Atmosphäre, in der Information aus der Dunkelheit auftaucht wie Instrumentenanzeigen in einem Kontrollraum.

---

## Brand Voice

**Tone:** Technisch-sachlich und präzise

**Key Characteristics:**

- Klar und direkt — keine Umwege
- Datengetrieben — Zahlen und Messwerte im Vordergrund
- Fachlich kompetent — technische Begriffe werden selbstverständlich verwendet
- Keine unnötigen Worte — jede Information zählt

---

## UI Style Preferences

| Property      | Value                                         | Notes                                                        |
| ------------- | --------------------------------------------- | ------------------------------------------------------------ |
| Border Radius | 8px (Standard), 12px (Panels), 9999px (Pills) | Vollständige Skala von 2px bis 50%                           |
| Shadows       | Luminance-Stacking                            | Elevation über Background-Opacity, nicht klassische Schatten |
| Density       | Comfortable                                   | Großzügiges Padding, genügend Whitespace                     |

### Elevation Model

Tiefe wird nicht durch Schatten-Dunkelheit kommuniziert, sondern durch Luminance-Stufen — jede Ebene erhöht die weiße Opacity des Hintergrunds leicht (0.02 → 0.04 → 0.05).

---

## Iconography

**Libraries:** lucide-animated + animate-ui

**Style:** Flüssige/Wasser-Bildsprache — Motion-First, um das Turbinen-Energie-Thema zu verstärken. Keine statischen Icons — alles ist in Bewegung, Motion ist die Kraft von Sanitrons Mikro-Turbinen-Systemen.

---

## Logo

**Component:** `SanitronLogo` — animiertes SVG (3-Pfad Webhook-Icon via motion/react)

**Verhalten:** Animation auf Hover, Stroke-basiert mit `currentColor`. Imperativ steuerbar via `startAnimation()` / `stopAnimation()`.

---

_Dieses Design-System informiert alle Screen Designs und die Application Shell. Die `@04-design-shell` und `@07-design-screen` Agents referenzieren diese Tokens und Präferenzen._
