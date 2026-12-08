# Projektstand – City Devourer 3D

Stand: 8. November 2026 · Lieferung S1 · Ausgangsrevision `1354abd9f31b0ec86b8752f097981ae26453c997`

City Devourer 3D ist ein statisch ausgeliefertes WebGL-Arcadespiel für Desktop und Smartphone. Die Version mit 30 Landschaften ist auf [Netlify](https://city-devourer-3d.netlify.app/) öffentlich spielbar. Quellcode und Produktionsbranch liegen im [Spielrepository](https://github.com/Olflabflo/city-devourer-3d). Bei der Übernahme waren dort keine offenen Issues oder Pull Requests sichtbar.

- [Roadmap und Arbeitspakete](roadmap.md)
- [Entscheidungen](decisions.md)
- [Freigegebene Analyse A1](sdd/30-landschaften/01-projektanalyse.md)
- [Freigegebene Spezifikation S1](sdd/30-landschaften/02-spezifikation.md)
- [Umsetzungs- und Prüfprotokoll](sdd/30-landschaften/03-umsetzung.md)

```text
✓ Ausgangslage  →  ✓ Analyse  →  ✓ Spezifikation  →  ✓ Umsetzung  →  ✓ Veröffentlichung
```

**Stand:** 5 von 5 Meilensteinen erreicht. S1 ist veröffentlicht. [Commit 20ef8d7](https://github.com/Olflabflo/city-devourer-3d/commit/20ef8d7a769d14949254c67eec99ff20fbd520f3) · [Netlify-Deploy](https://app.netlify.com/projects/city-devourer-3d/deploys/6af0721b427fe11c0c25500a).

## Letzte Nachweise

- `npm test`: sieben erfolgreiche Tests zu Grundregeln, Layouts, Wachstum, Ressourcenfreigabe und Flusskarten.
- `npm run build`: TypeScript und Vite erfolgreich. Vite meldet einen JS-Chunk über 500 kB.
- Chromium: 30 Karten in einer Sitzung geladen und gestartet. Kartenwechsel, Wachstum, Pause, Timer, Neustart, Rekorde und emulierte Touch-Steuerung geprüft. Eine komplette Endlosrunde im Ameisenbau erfasst 100 von 100 Objekten.
- Produktion: Netlify hat den GitHub-Commit für S1 veröffentlicht. Der öffentliche Browsercheck zeigte 30 Karten und startete den Ameisenbau ohne Anmeldung.

## Nächster Meilenstein und Arbeitspaket

**M6 · Geräteabnahme (vorgeschlagen).** Die Desktop- und Mobilprüfung lief in Chromium. Die tatsächliche Touch-Bedienung und Darstellung auf einem Android-Gerät bleiben offen.

**WP-05 · Android-Spielrunde.** Auf einem Android-Smartphone mit Chrome die öffentliche URL öffnen. Im Hochformat den Ameisenbau auswählen, im Zeitmodus per Joystick Stufe 2 erreichen, pausieren und fortsetzen. Nach Ablauf der Runde prüfen, dass der Rekord einen Reload übersteht. Erfolg heißt, dass die Karte lädt, der Joystick ohne Seitenscrollen reagiert und Timer, Pause und Rekord wie beschrieben funktionieren. Gerät, Browser-Version und Auffälligkeiten im Prüfprotokoll festhalten. Voraussetzung ist ein verfügbares Android-Gerät.

## Prüfpaket WP-06 · Spielstart und Deploy Preview

- Gemeldet: Das Menü erscheint, der Klick auf „Spielen“ bleibt ohne Reaktion. Der genaue Ladefehler auf dem betroffenen Gerät ist offen.
- Reproduktion: Wird das Spielmodul im Browser absichtlich blockiert, ließ der bisherige Stand einen aktiven, aber funktionslosen Button stehen. Die Produktions-URL lieferte HTML, JavaScript und CSS im Test jeweils mit HTTP 200.
- Änderung: „Spielen“ ist bis zur Initialisierung deaktiviert. Fehler beim Laden des Spielcodes oder beim Aufbau der WebGL-Szene erhalten eine eigene Meldung.
- Prüfung: Sieben Logiktests und der Build bestanden. Der Browsercheck mit blockiertem Modul sowie der normale Rundenstart mit echter Browserzeit bestanden lokal.
- Freigabe: Der Nutzer hat GitHub-PR und Netlify Deploy Preview beauftragt. Zuerst die Vorschau im betroffenen Browser prüfen. Für die Übernahme nach main und Produktion ist eine separate Freigabe erforderlich.

## WP-07 · Belebtere Landschaften

- Rückmeldung nach erfolgreichem Preview-Start: Die Karten wirken leer und leblos. Gewünscht sind mehr Sammelobjekte und sichtbare Bewegung.
- Überarbeitung: Pro Karte mindestens 180 sammelbare Objekte, davon mindestens 25 im Umkreis von 24 Einheiten um den Startpunkt. Fußgänger im Hafenviertel sowie zur Welt passende bewegliche Personen, Karren, Schiffe, Insekten, Fische, Züge, Rover und Drohnen. Bewegliche Objekte bleiben sammelbar und kehren beim Neustart an ihre Startposition zurück.
- Prüfung: Der neue Test scheiterte zuerst an der Objektdichte im Alpental. Nach der Änderung prüft er alle 30 Karten auf Dichte, Bewegung in Startnähe, Stillstand während des Verschluckens und Reset. Acht Logiktests und der Build sind erfolgreich.
- Bereitstellung: [PR #1](https://github.com/Olflabflo/city-devourer-3d/pull/1) und [Netlify Deploy Preview](https://deploy-preview-1--city-devourer-3d.netlify.app/). Nächste Abnahme: Spielgefühl im Hafenviertel, Ameisenbau und einer Wasserkarte in der Vorschau vergleichen.

## WP-08 · Kompaktere Karten und ruhigeres Spielgefühl

- 7 × 7 Bereiche mit kürzeren Wegen. Die Kantenlänge des Spielfelds sinkt von 210 auf 168 Einheiten. Auf allen Karten gibt es mindestens 240 sammelbare Objekte.
- Das Loch hat einen dunklen Ereignishorizont mit animierter, leuchtender Akkretionsscheibe. Bodenstruktur, Fassadendetails und wärmeres Licht geben der Szene mehr Tiefe.
- Verschlucken richtet sich nach Grundfläche und Position. Ein passendes Objekt wird eingezogen, sobald sein Mittelpunkt den Horizont erreicht. Wachstumsstufen geben keine separate Sperre vor.
- Sanftere Beschleunigung, geringere Höchstgeschwindigkeit und eine feinere Joystick-Kennlinie erleichtern kleine Korrekturen.
- Abnahme im bestehenden [Deploy Preview](https://deploy-preview-1--city-devourer-3d.netlify.app/).

## WP-09 · Stilisierte Arcade-Grafik

- Die Anomalie sammelt Figuren und Gegenstände mit einem sanften Schweben, Verkleinern und Funken.
- Frauen, Männer, römische Figuren und Roboter haben unterschiedliche Silhouetten und schwingende Gliedmaßen. Schiffe haben spitze Rümpfe, Relings, Brückenfenster und drehende Radare. Drohnen haben drehende Rotoren. Shuttles schweben. Häuser erhielten Vordächer und Schaufenster, Türme bewegliche Dachantennen.
- Alle Landschaften haben mindestens 300 sammelbare Objekte. In einer laufenden Runde führt „Menü“ zurück zur Kartenauswahl. Ein Mausklick auf den Boden setzt ein Fahrziel. Tastatur und Joystick übernehmen bei Eingabe wieder die Steuerung.
- Abnahme über den [Netlify Deploy Preview](https://deploy-preview-1--city-devourer-3d.netlify.app/) zu [PR #1](https://github.com/Olflabflo/city-devourer-3d/pull/1).
- Stilkorrektur: Ruhigere Materialien, weniger Fassaden- und Deckdetails sowie schwächere Sogspuren für eine minimalistische Arcade-Grafik mit gedeckteren Farben und erwachsenen Figurenproportionen.


## WP-10 · Stadtstruktur, Ufer und historischer Verkehr

- Mindestens 1.880 sammelbare Objekte pro Karte auf der kompakten Spielfläche. Die Verteilung folgt Straßen, Ufern und seitlichen Reihen mit passender Ausstattung. Im Hafenviertel ergänzen Fahrräder, Haltestellen und Hydranten die Straßenzüge.
- Burg mit Mauerring, Toröffnung, Ecktürmen und Innenhof. In der Antike bilden Säulenreihen und Marktstände eine Hauptachse. Hafenanlagen erhalten Liegeplätze mit Pollern und Frachtreihen.
- Routen werden an der Geländefläche geprüft. Landfiguren und Gespanne bleiben an Land, Schiffe bleiben auf dem Wasser. Antike und Mittelalter verwenden Handkarren, Pferdegespanne und zeitgemäße Boote.
- Gebäude fallen vor dem Einsammeln sichtbar in sich zusammen. Der Rundenneustart setzt die Bauteile zurück.
- Zehn automatisierte Tests prüfen unter anderem Dichte, Wahrzeichen, historische Fahrzeugtypen, Routen und den Gebäude-Reset. Bereitstellung über [PR #1](https://github.com/Olflabflo/city-devourer-3d/pull/1) im [Netlify Deploy Preview](https://deploy-preview-1--city-devourer-3d.netlify.app/).

## WP-11 · Themenprüfung und Wachstum

Jede Karte hat einen eigenen Gegenstands- und Verkehrspool. Ersatzobjekte am Ufer stammen ebenfalls aus der Karte. So bleiben etwa Containerfrachter im Containerhafen und in der Eisbrecher-Passage, römische Figuren im Forum und Roboter in der Marskolonie. Die bestehenden Routen-, Dichte- und Resetregeln gelten für die neuen Pools.

Die Wachstumsstufen beginnen bei 0, 120, 350, 850, 1.700 und 3.000 Punkten. Zwischen den Stufen wächst der Radius kontinuierlich mit anfangs flacherer Kurve. Nach Stufe 6 braucht weiterer Zuwachs ebenfalls mehr Punkte.

| Prüffall | RED | GREEN und Wiederholung |
| --- | --- | --- |
| WP11-T01 · Piratenbucht | Exit 1. Containerfrachter und moderne Poller im erzeugten Inventar. | Segelschiffe, Schatztruhen und zeitgemäße Ladung geprüft. Zwei erfolgreiche Läufe. |
| WP11-T02 · Mars | Exit 1. Das straßenfahrzeugähnliche Rover-Modell erschien im Inventar. | Kolonieausrüstung und fahrende Roboter geprüft. Zwei erfolgreiche Läufe. |
| WP11-T03 · Kartenübergreifende Themenprüfung | Exit 1. Mehrere Modelle erschienen in unpassenden Welten, darunter Korallen in Venedig und Römer in Griechenland. | Geprüfte Modellgruppen bleiben in ihren vorgesehenen Welten. Zwei erfolgreiche Läufe. |
| WP11-T04 · Wachstum | Exit 1. Nach 19 typischen Kleinteilen war Stufe 2 bereits erreicht. | Erste Schwelle bei 20 typischen Kleinteilen, weitere Schwellen und kontinuierlicher Radius geprüft. Zwei erfolgreiche Läufe. |
| WP11-T05 · Polare Landobjekte | Exit 1. Ein Ladenmodell diente als Ersatz für ein Wasserobjekt. | Expedition und Unterkünfte an Land geprüft. Zwei erfolgreiche Läufe. |
| WP11-T06 · Wikingerfjord | Bestandsprüfung bereits grün. | Langhäuser an Land und Langboote auf dem Wasser als Regression erfasst. |

Befehle: gezielt `node --test --test-name-pattern ... src/worlds.test.ts` bzw. `src/rules.test.ts`, vollständig `npm test` und `npm run build`. Bereitstellung im [Netlify Deploy Preview](https://deploy-preview-1--city-devourer-3d.netlify.app/) zu [PR #1](https://github.com/Olflabflo/city-devourer-3d/pull/1).

## WP-12 · Endspiel und geplante Kartenbezirke

[Projektanalyse A1 mit Ergänzungen](sdd/wp-12-endspiel-und-kartenbezirke/01-projektanalyse.md) und [Spezifikation S1](sdd/wp-12-endspiel-und-kartenbezirke/02-spezifikation.md). A1 ist freigegeben. Design aktiv. S1 umfasst langsameres Wachstum, Zerfall, 30 Kartenprofile, Pflanzflächen und stimmige Objektgrößen. Baseline mit 16 Tests und erfolgreichem Build geprüft. S1 ist mit „go“ freigegeben. Die Umsetzung ist im Preview zur Abnahme vorgesehen. Die Nachweise und die Abweichung vom Balanceziel stehen im [Prüfprotokoll](sdd/wp-12-endspiel-und-kartenbezirke/03-pruefprotokoll.md).





## WP-13 · 21 Welten mit steiler Kamera und realistischeren Materialien

Der Nutzer beauftragte die Umsetzung nach dem Hafen-Mockup. Die Weltwahl enthält 21 Karten. Die Darstellung verwendet eine steilere Kamera, eigene Oberflächen für die Karten und klarere Sammelgruppen. Die vorhandene Dichte, der Menü-Rückweg, thematischer Verkehr und das Endspiel sind Teil des Standes. 21 automatisierte Tests, Build und Browserstart aller 21 Karten sind lokal geprüft. In vier Referenzkarten wurde zusätzlich die emulierte Touch-Ansicht getestet. [Umsetzung und Prüfnachweise](sdd/wp-13-preview-grafik-und-kartenauswahl/04-umsetzung.md) · [Netlify Deploy Preview von PR #1](https://deploy-preview-1--city-devourer-3d.netlify.app/).

## WP-14 · Spieltempo und Sammelrückmeldung

Der Nutzer beauftragte eine Überarbeitung des Spielgefühls mit Hole.io als Vergleich für die Schleife aus Bewegung, Einsammeln und Wachstum. In WP-13 verlangte Stufe 2 bei typischen Kleinteilen 40 Treffer. Passende Ziele wurden erst innerhalb von 94 % des Radius erfasst, und ein kleines Ziel brauchte 600 ms bis zur Punktegutschrift.

Die neue Balance schaltet Stufe 2 bei 72 statt 240 Punkten frei. Die Sieben-Stufen-Progression endet weiterhin bei 15.500 Punkten. Passende Objekte können am sichtbaren Rand erfasst werden, auch zwischen zwei berechneten Positionen. Kamera, Eingabe und Einzug reagieren schneller. Punkteanzeige, Lichteffekt und Ton geben Rückmeldung über einzelne und dicht aufeinanderfolgende Sammelaktionen.

Ein automatisierter Vergleich in Chromium steuerte in beiden Versionen nach demselben Verfahren zu erreichbaren Objekten. Er maß Spielzeit bei 60 Simulationsschritten pro Sekunde. Die Werte beschreiben einen kontrollierten Vergleich und sind keine menschlichen Spielzeiten.

| Szene | Erstes Sammelobjekt vorher → nachher | Stufe 2 vorher → nachher |
| --- | --- | --- |
| Hafenviertel | 0,70 s → 0,32 s | 5,35 s → 0,98 s |
| Korallenriff | 0,70 s → 0,32 s | 5,77 s → 0,70 s |
| Neon-Megacity | 0,70 s → 0,32 s | 8,77 s → 1,55 s |

Im Hafenviertel fiel das erste Fahrzeug nach 2,13 s statt 7,45 s ins Loch. Die Tests decken Randkontakt, Größenbeschränkung, kontinuierliches Wachstum und Endgröße ab. `npm test` und `npm run build` bestehen. Auslieferung über den [Netlify Deploy Preview von PR #1](https://deploy-preview-1--city-devourer-3d.netlify.app/).
