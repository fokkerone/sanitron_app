# Workorders Specification

## Overview

Zentrale Verwaltung aller Wartungs- und Reparaturaufträge im Sanitron-Netzwerk. Die Section bietet fünf Views: eine filterbare Workorder-Liste (DataGrid), eine klassische Gantt-Ansicht zur Zeitplanung, ein Kanban-Board zur Status-Übersicht, eine Workorder-Detailansicht und ein Formular zum Erstellen/Bearbeiten von Workorders. Alle Views sind vollständig verlinkt und navigierbar.

## User Flows

- Nutzer öffnet die Workorder-Liste und filtert nach Status, Priorität, Techniker, Turbine/Standort oder Zeitraum (reui Filters wie im Dashboard)
- Nutzer klickt auf eine Workorder-Zeile → navigiert zur Workorder-Detailseite
- Nutzer wechselt zwischen Listen-, Gantt- und Kanban-Ansicht über Tab-Navigation
- Im Gantt-Chart sieht der Nutzer alle Workorders als horizontale Balken auf einer Zeitachse, gruppiert nach Techniker oder Turbine
- Im Kanban-Board sieht der Nutzer Workorders in Spalten: Offen → Geplant → In Arbeit → Erledigt → Abgebrochen
- Nutzer erstellt eine neue Workorder über einen „Neue Workorder"-Button → Formular öffnet sich
- Nutzer bearbeitet eine bestehende Workorder über einen „Bearbeiten"-Button auf der Detailseite → Formular mit vorausgefüllten Daten
- Auf der Detailseite sieht der Nutzer: zugewiesene Techniker (mit Avatar), Materialliste, verknüpfte Turbine mit Status, verknüpfter Incident, Zeiterfassung (geplant vs. tatsächlich), Kommentar-/Notiz-Verlauf
- Nutzer navigiert von der Detailseite zurück zur Liste oder zur verknüpften Turbine/Incident

## UI Requirements

- Workorder-Liste als DataGrid mit @tanstack/react-table, Sortierung, Pagination (25 pro Seite) und reui Filters (Status, Priorität, Techniker, Turbine/Standort, Zeitraum)
- Tab-Navigation (Liste | Gantt | Kanban) im Kopfbereich der Section
- Gantt-Chart: klassische horizontale Balken auf Zeitachse, Zeilen = Workorders, farbcodiert nach Status/Priorität, scrollbare Zeitachse (Tage/Wochen/Monate)
- Kanban-Board: 5 Spalten (Offen, Geplant, In Arbeit, Erledigt, Abgebrochen), Workorder-Karten mit Titel, Priorität-Badge, Turbine, Techniker-Avatar und Fälligkeitsdatum
- Workorder-Detail: Header mit Titel und Status-Badge, Metadaten-Grid (Priorität, erstellt am, fällig am, Turbine, Incident), Techniker-Sektion mit Avataren, Materialliste als Tabelle, Zeiterfassung (geplante vs. tatsächliche Stunden als Balkenvergleich), Kommentar-Verlauf mit Eingabefeld
- Formular (Erstellen/Bearbeiten): Titel, Beschreibung, Priorität-Dropdown, Status-Dropdown, Techniker-Auswahl (Multi-Select), Turbine-Auswahl, geplantes Start-/Enddatum (Date-Picker), Materialliste (dynamisch erweiterbar), Speichern/Abbrechen-Buttons
- Alle Views folgen dem DESIGN.md Dark-Mode-First Design mit den definierten Tokens
- Farbcodierung: Priorität (Kritisch = rot, Hoch = orange, Mittel = gelb, Niedrig = grau), Status (Offen = blau, Geplant = indigo, In Arbeit = grün, Erledigt = smaragd, Abgebrochen = grau)

## Configuration

- shell: true
