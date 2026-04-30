# Turbine Detail Specification

## Overview

Die Turbine-Detail-Section umfasst zwei Hauptansichten: eine filterbare Datentabelle aller Turbinen (Turbine List) und eine Detailseite pro Turbine mit Statusanzeige, KPIs, Produktionsgraphen und tabellarischen Übersichten zu Incidents, Alerts und Workorders. Nutzer können Turbinen-Stammdaten bearbeiten, Workorders aus Incidents erstellen, Incidents auf eigenen Unterseiten einsehen und Turbinen aktivieren/deaktivieren.

## User Flows

- Nutzer öffnet die Turbinen-Übersicht und sieht alle Turbinen in einer filterbaren, sortierbaren Datentabelle (Name, Site, Status, Produktion, letzte Warnung)
- Nutzer klickt auf eine Turbine in der Liste und gelangt zur Detailseite
- Auf der Detailseite sieht der Nutzer Header mit Status-Badge und Standort-Info, KPI-Karten, einen interaktiven Produktionsgraphen und darunter Tabs für Incidents, Alerts und Workorders
- Nutzer wechselt den Zeitraum des Produktionsgraphen (Tag, Woche, Monat, Jahr)
- Nutzer klickt auf einen Incident im Tab und navigiert zu einer eigenen Incident-Detailseite mit vollständigen Informationen
- Nutzer erstellt direkt aus einem Incident heraus einen neuen Workorder
- Nutzer aktiviert oder deaktiviert eine Turbine über eine Aktion auf der Detailseite
- Nutzer fügt eine Freitextnotiz/Kommentar zur Turbine hinzu
- Nutzer navigiert zur Stammdaten-Bearbeitungsseite, um Turbinen-Daten (Name, Standort etc.) zu ändern

## UI Requirements

- **Turbinen-Liste:** Datentabelle (DataGrid) mit Spalten für Name, Site, Status, Produktion und letzte Warnung — mit Sortierung und Filterung
- **Detail-Header:** Turbinen-Name, Status-Badge (online/offline/warning/error), Site- und Regions-Info, letzte Aktualisierung
- **KPI-Karten:** Horizontale Reihe mit Kennzahlen — Produktion (kWh), Laufzeit, Effizienz, CO2-Einsparung
- **Produktionsgraph:** Interaktiver Linien-/Balkenchart für Energieproduktion über Zeit mit Zeitraum-Umschalter (Tag/Woche/Monat/Jahr)
- **Tabs-Bereich:** Unterhalb des Graphen drei Tabs:
  - **Incidents:** Tabelle mit Schweregrad, Beschreibung, Datum und Status — Klick navigiert zur Incident-Detailseite
  - **Alerts:** Chronologische Liste aller Warnungen und Fehlermeldungen mit Schweregrad und Zeitstempel
  - **Workorders:** Verknüpfte Workorders mit Status, zugewiesenem Techniker und Zeitraum
- **Layout:** Vertikal gestapelt — Header → KPIs → Graph → Tabs
- **Incident-Detailseite:** Eigene Unterseite mit vollständigen Incident-Informationen und Möglichkeit, einen Workorder zu erstellen
- **Stammdaten-Bearbeitung:** Eigene Bearbeitungsseite für Turbinen-Stammdaten (Name, Standort, etc.)
- **Aktionen:** Turbine aktivieren/deaktivieren, Notiz/Kommentar hinzufügen, Workorder aus Incident erstellen

## Configuration

- shell: true
