# Dashboard Specification

## Overview

Das Dashboard ist die zentrale Übersichtsseite von Sanitron. Es zeigt die Gesamtperformance aller ~400 Mikro-Wasserkraftwerke in einem dominanten, rahmenlosen Line Chart (~60vh, volle Breite), darunter KPI-Cards mit Sparklines und eine filterbare Datentabelle aller Turbinen. Alle Filter wirken gleichzeitig auf Chart, KPIs und Tabelle.

## User Flows

- Nutzer öffnet das Dashboard und sieht sofort die Gesamtproduktionskurve aller Turbinen im großen Line Chart mit Crosshair-Cursor und Tooltip-Interaktion
- Nutzer wählt einen Zeitraum über Tab-Buttons (7d / 30d / 90d / 12m / All Time) — Chart, KPIs und Tabelle aktualisieren sich
- Nutzer filtert über die horizontale Filter-Bar (Land, Region, Kunde, Site, Status) — alle Elemente reagieren auf die Filter
- Nutzer sieht auf einen Blick die zentralen KPIs als Cards mit Mini-Sparkline und Prozent-Delta zum Vorperiod
- Nutzer scrollt zur Turbinen-Datentabelle und sucht/filtert/sortiert nach bestimmten Anlagen
- Nutzer klickt auf eine Tabellenzeile und navigiert direkt zur Turbine-Detailseite

## UI Requirements

### Hero Line Chart (~60vh, volle Breite, KEIN Box-Wrapper)

- Großer interaktiver Multi-Line Chart ohne umgebende Card/Box — der Chart schwebt direkt auf dem Page-Background
- Zeigt mehrere überlagerte Metriken als separate Lines mit Toggle: Energieproduktion, CO2-Einsparung, Revenue
- Zeitraum-Tabs: 7d / 30d / 90d / 12m / All Time als Pill-Buttons über dem Chart
- Interaktion: Crosshair-Cursor (vertikale Linie über alle Lines) + Hover-Tooltip mit Datum und allen Datenpunkten
- Animierter Aufbau beim Laden (Line Drawing Animation)
- Responsive: Auf Mobile mindestens 50vh Höhe
- Recharts als Chart-Library

### Horizontale Filter-Bar (reui.io Filters)

- Basiert auf https://reui.io/docs/components/base/filters
- Positioniert zwischen Page-Header und Chart
- Filter-Dropdowns: Land (Country), Region, Kunde (Customer), Site/Standort, Status (Online/Offline/Error/Warning)
- Date Range Picker für custom Zeiträume
- Alle Filter wirken gleichzeitig auf Chart, KPIs und Tabelle
- Filter-Pills zeigen aktive Filter mit X-Button zum Entfernen
- Kompaktes, immer sichtbares Layout als Toolbar-Style

### KPI-Cards (7 Stück, horizontal scrollbar auf Mobile)

- Gesamtproduktion (GWh) — mit Mini-Sparkline + ▲/▼ Prozent-Delta
- CO2-Einsparung (Tonnen) — mit Mini-Sparkline + Prozent-Delta
- ROI (%) — mit Mini-Sparkline + Prozent-Delta
- Aktive Fehler / Incidents — mit Mini-Sparkline + Prozent-Delta
- Einnahmen / Revenue (€) — mit Mini-Sparkline + Prozent-Delta
- Aktive Turbinen / Gesamt — mit Mini-Sparkline + Prozent-Delta
- Durchschnittliche Effizienz (%) — mit Mini-Sparkline + Prozent-Delta
- Jede Card zeigt: großer Wert, Label, Sparkline-Trend, farbiges Delta (grün ▲ / rot ▼)
- Layout: Horizontale Reihe, auf Mobile horizontal scrollbar

### Turbinen-Datentabelle (TanStack Table)

- ~400 Turbinen-Einträge mit Pagination oder Virtual Scrolling
- Spalten: Turbine Name/ID, Site/Standort, Region/Land, Status (Badge), Aktuelle Leistung (kW), Tagesproduktion (kWh), Offene Incidents (Anzahl), Letzte Wartung (Datum), Effizienz (%)
- Jede Zeile ist klickbar und navigiert zur Turbine-Detailseite
- Sortierbar nach allen Spalten
- Suchfeld für Freitext-Suche über Turbine Name/ID und Site
- Status als farbige Badges: Online (grün), Offline (grau), Error (rot), Warning (gelb)
- Responsive: Auf Mobile horizontales Scrollen mit fixierter erster Spalte

## Configuration

- shell: true
