# Data Shape

## Entities

### Customer

Eine Organisation (Betreiber, Versorgungsunternehmen oder Facility-Management-Firma), die eine oder mehrere Standorte mit Mikro-Wasserkraftanlagen betreibt. Kunden haben eigene Nutzer, die auf die Plattform zugreifen.

### User

Eine Person, die die Sanitron-Plattform nutzt — z. B. Betreiber, Techniker oder Administrator. Gehört zu einem Customer und kann Workorders zugewiesen bekommen.

### Site

Ein physischer Standort, an dem eine oder mehrere Turbinen installiert sind. Enthält Informationen zu Land, Region und Adresse. Gehört zu einem Customer.

### Turbine

Eine einzelne Mikro-Wasserkraftanlage (Toiletten-Turbine), die Energie aus Abwasser erzeugt. Befindet sich an einem Site und liefert Echtzeitdaten zu Produktion, Status und Betriebskennzahlen.

### Incident

Eine Störung, ein Fehler oder eine Anomalie an einer Turbine — z. B. Blockade, Geruchsproblem, Leistungsabfall oder Systemausfall. Kann einen Workorder auslösen.

### Workorder

Ein Wartungs- oder Reparaturauftrag, der aus einem Incident erstellt wird. Enthält Zeitplanung, zugewiesene Techniker, Materialbeschreibung und Status. Wird in der Gantt-Ansicht visualisiert.

### Alert

Eine Echtzeit-Benachrichtigung über ein Systemereignis — z. B. Fehler, Warnung oder Statusänderung. Ist mit einer Turbine verknüpft und hat einen Schweregrad und Bearbeitungsstatus.

## Relationships

- Customer has many Site
- Customer has many User
- Site has many Turbine
- Site belongs to Customer
- Turbine belongs to Site
- Turbine has many Incident
- Turbine has many Alert
- Incident belongs to Turbine
- Incident has one Workorder
- Workorder belongs to Incident
- Workorder has many User (zugewiesene Techniker)
- User belongs to Customer
- Alert belongs to Turbine
