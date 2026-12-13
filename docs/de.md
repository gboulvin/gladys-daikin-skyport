# Daikin Skyport

Daikin ONE+ (Skyport) Thermostate: Temperatur, Sollwert, Modus und Lüfter

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Daikin Skyport** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration**, geben Sie E-Mail und Passwort Ihres Daikin-ONE-Kontos ein und speichern Sie. Die Thermostate werden über die Daikin-Cloud erreicht (Skyport hat keine lokale API), eine Internetverbindung ist nötig. Das Aktualisierungsintervall beträgt standardmäßig 5 Minuten (mindestens 1 Minute). **Verbindung testen** prüft das Konto.

## Verwendung

Öffnen Sie den Tab **Entdeckung**: Alle Thermostate des Kontos werden aufgelistet, fügen Sie die gewünschten hinzu. Jedes Thermostat liefert Innen- und Außentemperatur, Innenluftfeuchtigkeit, den Sollwert (10 bis 32 °C, für den zum aktuellen Modus passenden Heiz- oder Kühlsollwert und über dem Zeitplan gehalten), den Modus (0 Aus, 1 Heizen, 2 Kühlen, 3 Auto), den Betriebszustand (0 Bereit, 1 Heizt, 2 Kühlt, 3 Lüfter) und den Lüfter (0 Auto, 1 Ein, 2 Zeitplan, dazu die Stufe 0 niedrig, 1 mittel, 2 hoch).

## Szenen und Dashboards

**Auslöser**: _Thermostat-Modus geändert_ und _Thermostat-Zustand geändert_ (heizt, kühlt, Lüfter, bereit), mit Filtern und Variablen. **Aktionen**: _Thermostat-Modus einstellen_, _Thermostat-Sollwert einstellen_ und _Thermostate aktualisieren_. **Widget**: _Thermostate_ zeigt Temperatur, Sollwert, Modus und Zustand mit einer Schaltfläche zum Aktualisieren.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-daikin-skyport/issues).
