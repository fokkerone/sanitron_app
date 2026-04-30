# Login & Registration Specification

## Overview
Standalone Login-Seite im Split-Screen-Layout (inspiriert von shadcn login-04). Links eine abstrakte Grafik/Gradient-Fläche mit Sanitron-Branding, rechts das Login-Formular mit Social Login (Google, Microsoft) und E-Mail/Passwort. Es gibt keinen Registration-Screen — neue Nutzer werden per Einladung von Admins angelegt und erhalten einen separaten Setup-Link.

## User Flows
- Nutzer öffnet die Login-Seite und sieht den Split-Screen mit Branding links und Formular rechts
- Nutzer kann sich via Google-Button einloggen (OAuth)
- Nutzer kann sich via Microsoft-Button einloggen (OAuth)
- Nutzer gibt E-Mail und Passwort ein und klickt "Anmelden"
- Bei falschen Credentials wird eine Fehlermeldung inline angezeigt
- "Passwort vergessen?"-Link ist sichtbar (verweist auf externen Flow, kein eigener Screen)
- Nach erfolgreichem Login wird der Nutzer zum Dashboard weitergeleitet

## UI Requirements
- Split-Screen-Layout: linke Hälfte abstrakte Grafik/Gradient mit Sanitron-Logo und Tagline, rechte Hälfte Login-Formular
- Responsive: Auf mobilen Geräten verschwindet die Bildseite, nur das Formular wird angezeigt
- Social-Login-Buttons für Google und Microsoft mit erkennbaren Icons, getrennt durch "ODER"-Divider
- E-Mail-Feld und Passwort-Feld mit Labels
- Primärer "Anmelden"-Button
- "Passwort vergessen?"-Link unter dem Passwort-Feld
- Hinweistext: "Kein Konto? Kontaktieren Sie Ihren Administrator" (statt Registration-Link)
- Fehlermeldung bei ungültigen Credentials (inline, rot)
- Gradient-Seite zeigt abstraktes Muster mit Brand-Farben (#5e6ad2, #E76E80) und Sanitron-Logo-Overlay

## Configuration
- shell: false
