# Fjordkraft / Fortum Norge

Strom-Spotpreise plus die Marge Ihres Lieferanten, für „Spot + Marge“-Verträge von Fjordkraft / Fortum Norge.

## Installation

Suchen Sie **Fjordkraft / Fortum Norge** im Store für externe Integrationen und klicken Sie auf **Installieren**.

## Konfiguration

Die Preise stammen vom kostenlosen Dienst [hvakosterstrommen.no](https://www.hvakosterstrommen.no/strompris-api) (Nord-Pool-Spotpreise): kein Konto, kein Passwort. Die Integration meldet sich **nicht** bei Ihrem Fjordkraft-Konto an.

- **Preiszone** (NO1 bis NO5): die Zone Ihres Zuhauses.
- **Marge (øre/kWh)**: der Påslag Ihres Vertrags, ohne MwSt.
- **MwSt.**: inklusive (25 %) oder exklusive. Zone NO4 ist befreit.
- **Aktualisierungsintervall**: 60 bis 3600 Sekunden.

Die Schaltfläche **Preisdienst testen** prüft die Verbindung. Nur Norwegen, Cloud-Zugriff (Internet erforderlich).

## Nutzung

Das Gerät _Fjordkraft / Fortum Norge (spot + margin)_ liefert den aktuellen Preis, den aktuellen Spotpreis, den nächsten Preis und den Tagesdurchschnitt in NOK/kWh mit Verlauf. Fügen Sie es wie jedes Gerät zu Ihrem Dashboard hinzu.

## Szenen und Dashboards

- **Auslöser** _Preisniveau geändert_: wird ausgelöst, wenn der Preis im Vergleich zum Tagesdurchschnitt niedrig, normal oder hoch wird (unter 80 %, über 120 %). Variablen: `level`, `previous_level`, `price`, `average`, `area`.
- **Auslöser** _Preise für morgen veröffentlicht_: einmal täglich, gegen 13 Uhr. Variablen: `date`, `average`, `min`, `max`, `area`.
- **Aktion** _Preise aktualisieren_: liest die Preise jetzt; Ausgaben `price`, `level`, `area`.
- **Widget** _Strompreis_: aktueller Preis, Niveau, Tageskurve und Aktualisieren-Schaltfläche.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-fjordkraft-fortum-norge/issues).
