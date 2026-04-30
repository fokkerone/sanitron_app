# Application Shell Specification

## Overview

Sanitron nutzt eine Icon-Sidebar mit kleinen Labels (72px breit) auf der linken Seite — inspiriert von modernen Dashboard-UIs. Die Sidebar hat ein branded Logo oben in einem subtil leuchtenden Container, darunter die Hauptnavigation mit Icons + Label-Text. Ein Top-Header-Bar im Content-Bereich enthält Breadcrumb links und Search-Trigger + User-Info rechts.

## Navigation Structure

**Logo (oben):**

- Animiertes Sanitron Webhook-Logo in branded Circle (`rgba(94,106,210,0.12)`)
- Klick navigiert zum Dashboard
- Subtiler Glow-Effekt auf Hover

**Haupt-Navigation (mittig):**

- Dashboard (LayoutDashboard) → `/dashboard`
- Turbines (Zap) → `/turbines`
- Workorders (ClipboardList) → `/workorders`
- Alerts (Bell) → `/alerts`
- Jeder Nav-Item zeigt Icon + kleines Label darunter

**Unterer Bereich:**

- User Avatar + "Profile" Label → Dropdown-Popover

## Top Header Bar

- **Links:** Breadcrumb-Navigation (Sanitron > Sektionsname)
- **Rechts:** Command-Palette Search-Trigger (⌘K Shortcut angezeigt), Username + Avatar
- **Stil:** Subtle bottom-border `rgba(255,255,255,0.04)`, gleicher Hintergrund wie Content

## User Menu

- **Position:** Unten in der Sidebar als Avatar + "Profile" Label
- **Verhalten:** Klick öffnet ein Dropdown-Popover nach rechts mit:
  - User-Info-Header mit Avatar, Name, Rolle und subtle gradient
  - "View Profile" und "Settings" Links
  - Divider + "Log out" (rot auf Hover)
- **Avatar:** Initialen auf Indigo-Hintergrund mit Border-Ring und Glow
- **Escape-Taste:** Schließt das Menü

## Layout Pattern

- **Sidebar:** 72px breit, fixiert links, `#0C1824` Hintergrund (Panel Dark)
- **Top Header:** 56px hoch, enthält Breadcrumb + Search + User
- **Content:** Scrollbar, `#0A1219` Hintergrund (App Dark)
- **Trennung:** `1px solid rgba(255,255,255,0.05)` Border rechts an der Sidebar

## Responsive Behavior

- **Desktop (>1024px):** Volle Icon+Label-Sidebar, Top-Header mit Search + User
- **Tablet (768–1024px):** Sidebar bleibt, Content passt sich an
- **Mobile (<768px):** Sidebar verschwindet, Hamburger-Header mit Logo. Fullscreen-Overlay mit Search + Nav-Items (Icons in Container + Labels) + User-Section unten

## Design Notes

- **Active State:** Indigo-Tint `rgba(94,106,210,0.1)` + subtiler Glow-Shadow + linker Indicator-Bar (2.5px, Indigo mit Glow)
- **Hover State:** `rgba(255,255,255,0.04)` Hintergrund, Icons wechseln zu `#d0d6e0`
- **Icons:** lucide-react, 19px, mit 10px Labels darunter (Font-Weight 510)
- **Settings-Icon:** Dreht sich 30° auf Hover
- **Logo-Container:** Rounded-xl mit Indigo-Border und Background-Glow
- **Search Trigger:** Ghost-Button mit Search-Icon + "Search..." Placeholder + ⌘K Keyboard-Shortcut
- **Luminance-Stacking:** Alle Hover/Active-States nutzen semi-transparente rgba-Werte
- **KPI-Karten im Preview:** Mit Mini-SVG-Sparklines und Trend-Indikatoren
- **Tabelle im Preview:** Status-Dots mit Glow (Online/Warning/Error)
