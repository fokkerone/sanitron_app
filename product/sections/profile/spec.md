# Profile Specification

## Overview

Benutzerprofil und Einstellungen als scrollbare Single-Page mit klar getrennten Sektionen. Der Nutzer verwaltet hier persönliche Daten, Benachrichtigungspräferenzen, Sicherheitseinstellungen, App-Einstellungen, API-Integrationen und sieht seine Aktivitätshistorie.

## User Flows

- Persönliche Daten einsehen und bearbeiten (Name, E-Mail, Rolle, Organisation)
- Avatar hochladen oder entfernen (mit Initialen-Fallback)
- Benachrichtigungen konfigurieren: per Alert-Typ (Blockade, Leistungsabfall, etc.), per Kanal (E-Mail, Push, In-App) und Schweregrad-Schwelle einstellen
- Passwort ändern und Zwei-Faktor-Authentifizierung (2FA) aktivieren/deaktivieren
- App-Einstellungen anpassen: Sprache, Zeitzone, Datumsformat, Dark/Light Mode
- API-Integrationen einsehen (Platzhalter-Hinweis, dass API verfügbar ist)
- Kompakte Aktivitätshistorie der eigenen Aktionen einsehen (letzte 20–30 Einträge als Timeline)

## UI Requirements

- Single-Page-Layout mit klar getrennten Sektionen, scrollbar
- Sektion 1 — Persönliche Daten: Avatar (Upload + Initialen-Fallback), Name, E-Mail, Rolle, Organisation als editierbare Felder mit Save-Button
- Sektion 2 — Benachrichtigungen: Tabelle/Grid mit Alert-Typen als Zeilen und Kanälen (E-Mail, Push, In-App) als Spalten mit Toggles; darunter Schweregrad-Schwelle als Dropdown oder Slider
- Sektion 3 — Sicherheit: Passwort-Ändern-Formular (aktuelles + neues Passwort), 2FA-Toggle mit Status-Anzeige
- Sektion 4 — App-Einstellungen: Dropdowns für Sprache, Zeitzone, Datumsformat; Theme-Switcher (Dark/Light/System)
- Sektion 5 — API & Integrationen: Info-Card mit Hinweis auf API-Dokumentation und Verfügbarkeit (Platzhalter)
- Sektion 6 — Aktivitätshistorie: Kompakte Timeline der letzten 20–30 Aktionen (Aktion, Zeitstempel, betroffenes Objekt)
- Jede Sektion mit Heading, optionaler Beschreibung und eigener Card/Container

## Configuration

- shell: true
