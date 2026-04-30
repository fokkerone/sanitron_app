# Alerts Specification

## Overview

Benachrichtigungszentrale für Echtzeit-Warnungen, Fehlermeldungen und Systemereignisse. Alerts werden als chronologischer Feed dargestellt, mit Inline-Expand für Details und umfangreichen Filtermöglichkeiten. Neue Alerts erscheinen live im Feed.

## User Flows

- Alert-Feed durchscrollen und nach Schweregrad, Status, Turbine, Zeitraum oder Alert-Typ filtern
- Alert bestätigen (acknowledge) — markiert den Alert als "gesehen"
- Alert lösen (resolve) — markiert den Alert als erledigt
- Alert stummschalten (mute) — unterdrückt zukünftige Alerts dieses Typs
- Alert inline aufklappen, um Details zu sehen (betroffene Turbine, Zeitstempel, Beschreibung, Kontext)
- Direkt aus einem Alert einen Workorder erstellen
- Summary-Header mit KPIs einsehen (Gesamtzahl, offene, kritische, heute gelöst)
- Neue Alerts erscheinen live oben im Feed mit Animation

## UI Requirements

- Chronologischer Feed (neueste oben) als Hauptansicht
- Summary-Header oben mit KPI-Karten: Gesamt-Alerts, offene, kritische, heute gelöst
- Jeder Alert-Eintrag zeigt: Schweregrad-Indikator (critical/warning/info), Titel, betroffene Turbine, Zeitstempel, Status
- Inline-Expand bei Klick auf einen Alert: zeigt Beschreibung, Turbinen-Link, Zeitverlauf und Aktionsbuttons
- Aktionsbuttons im Expand: Bestätigen, Lösen, Stummschalten, Workorder erstellen
- Filter-Leiste mit: Schweregrad (critical, warning, info), Status (offen, bestätigt, gelöst, stummgeschaltet), Turbine/Anlage, Zeitraum (24h, 7 Tage, 30 Tage), Alert-Typ
- Live-Update-Indikator: neue Alerts schieben sich oben in den Feed mit subtiler Einblende-Animation
- Schweregrad-Farbcodierung: critical = rot, warning = amber/orange, info = blau
- Leerer Zustand wenn keine Alerts den Filtern entsprechen

## Configuration

- shell: true
