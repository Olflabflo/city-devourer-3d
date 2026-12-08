# Verlauf von Preview #1 – City Devourer 3D

Dieser Verlauf stammt aus dem Branch `preview/30-landschaften` (PR #1, [Deploy Preview 1](https://deploy-preview-1--city-devourer-3d.netlify.app/)). Dort hießen die Etappen WP-06 bis WP-14. Weil diese Nummern im Projektplan schon vergeben sind (WP-06 Katalog, WP-07 Browserregression, WP-08 Grafik), heißen sie hier **Etappe E1 bis E9**. Seit dem 8. Dezember 2026 ist dieser Spielstand Teil von WP-08 (PR #4, Entscheidung D07). Zahlen und Kartenangaben gelten für den jeweiligen Zeitpunkt.

| Etappe | Früher | Thema |
| --- | --- | --- |
| E1 | WP-06 | Spielstart und Deploy Preview |
| E2 | WP-07 | Belebtere Landschaften |
| E3 | WP-08 | Kompaktere Karten, keine Stufensperre |
| E4 | WP-09 | Stilisierte Arcade-Grafik |
| E5 | WP-10 | Stadtstruktur, Ufer und historischer Verkehr |
| E6 | WP-11 | Themenprüfung und Wachstum |
| E7 | WP-12 | Endspiel und Kartenbezirke |
| E8 | WP-13 | 21 Welten, steile Kamera, Materialien |
| E9 | WP-14 | Spieltempo und Sammelrückmeldung |

### Etappe E1 · Spielstart und Deploy Preview

- Gemeldet: Das Menü erscheint, der Klick auf „Spielen“ bleibt ohne Reaktion. Der genaue Ladefehler auf dem betroffenen Gerät ist offen.
- Reproduktion: Wird das Spielmodul im Browser absichtlich blockiert, ließ der bisherige Stand einen aktiven, aber funktionslosen Button stehen. Die Produktions-URL lieferte HTML, JavaScript und CSS im Test jeweils mit HTTP 200.
- Änderung: „Spielen“ ist bis zur Initialisierung deaktiviert. Fehler beim Laden des Spielcodes oder beim Aufbau der WebGL-Szene erhalten eine eigene Meldung.
- Prüfung: Sieben Logiktests und der Build bestanden. Der Browsercheck mit blockiertem Modul sowie der normale Rundenstart mit echter Browserzeit bestanden lokal.
- Freigabe: Der Nutzer hat GitHub-PR und Netlify Deploy Preview beauftragt. Zuerst die Vorschau im betroffenen Browser prüfen. Für die Übernahme nach main und Produktion ist eine separate Freigabe erforderlich.

### Etappe E2 · Belebtere Landschaften

- Rückmeldung nach erfolgreichem Preview-Start: Die Karten wirken leer und leblos. Gewünscht sind mehr Sammelobjekte und sichtbare Bewegung.
- Überarbeitung: Pro Karte mindestens 180 sammelbare Objekte, davon mindestens 25 im Umkreis von 24 Einheiten um den Startpunkt. Fußgänger im Hafenviertel sowie zur Welt passende bewegliche Personen, Karren, Schiffe, Insekten, Fische, Züge, Rover und Drohnen. Bewegliche Objekte bleiben sammelbar und kehren beim Neustart an ihre Startposition zurück.
- Prüfung: Der neue Test scheiterte zuerst an der Objektdichte im Alpental. Nach der Änderung prüft er alle 30 Karten auf Dichte, Bewegung in Startnähe, Stillstand während des Verschluckens und Reset. Acht Logiktests und der Build sind erfolgreich.
- Bereitstellung: [PR #1](https://github.com/Olflabflo/city-devourer-3d/pull/1) und [Netlify Deploy Preview](https://deploy-preview-1--city-devourer-3d.netlify.app/). Nächste Abnahme: Spielgefühl im Hafenviertel, Ameisenbau und einer Wasserkarte in der Vorschau vergleichen.

### Etappe E3 · Kompaktere Karten und ruhigeres Spielgefühl

- 7 × 7 Bereiche mit kürzeren Wegen. Die Kantenlänge des Spielfelds sinkt von 210 auf 168 Einheiten. Auf allen Karten gibt es mindestens 240 sammelbare Objekte.
- Das Loch hat einen dunklen Ereignishorizont mit animierter, leuchtender Akkretionsscheibe. Bodenstruktur, Fassadendetails und wärmeres Licht geben der Szene mehr Tiefe.
- Verschlucken richtet sich nach Grundfläche und Position. Ein passendes Objekt wird eingezogen, sobald sein Mittelpunkt den Horizont erreicht. Wachstumsstufen geben keine separate Sperre vor.
- Sanftere Beschleunigung, geringere Höchstgeschwindigkeit und eine feinere Joystick-Kennlinie erleichtern kleine Korrekturen.
- Abnahme im bestehenden [Deploy Preview](https://deploy-preview-1--city-devourer-3d.netlify.app/).

### Etappe E4 · Stilisierte Arcade-Grafik

- Die Anomalie sammelt Figuren und Gegenstände mit einem sanften Schweben, Verkleinern und Funken.
- Frauen, Männer, römische Figuren und Roboter haben unterschiedliche Silhouetten und schwingende Gliedmaßen. Schiffe haben spitze Rümpfe, Relings, Brückenfenster und drehende Radare. Drohnen haben drehende Rotoren. Shuttles schweben. Häuser erhielten Vordächer und Schaufenster, Türme bewegliche Dachantennen.
- Alle Landschaften haben mindestens 300 sammelbare Objekte. In einer laufenden Runde führt „Menü“ zurück zur Kartenauswahl. Ein Mausklick auf den Boden setzt ein Fahrziel. Tastatur und Joystick übernehmen bei Eingabe wieder die Steuerung.
- Abnahme über den [Netlify Deploy Preview](https://deploy-preview-1--city-devourer-3d.netlify.app/) zu [PR #1](https://github.com/Olflabflo/city-devourer-3d/pull/1).
- Stilkorrektur: Ruhigere Materialien, weniger Fassaden- und Deckdetails sowie schwächere Sogspuren für eine minimalistische Arcade-Grafik mit gedeckteren Farben und erwachsenen Figurenproportionen.


### Etappe E5 · Stadtstruktur, Ufer und historischer Verkehr

- Mindestens 1.880 sammelbare Objekte pro Karte auf der kompakten Spielfläche. Die Verteilung folgt Straßen, Ufern und seitlichen Reihen mit passender Ausstattung. Im Hafenviertel ergänzen Fahrräder, Haltestellen und Hydranten die Straßenzüge.
- Burg mit Mauerring, Toröffnung, Ecktürmen und Innenhof. In der Antike bilden Säulenreihen und Marktstände eine Hauptachse. Hafenanlagen erhalten Liegeplätze mit Pollern und Frachtreihen.
- Routen werden an der Geländefläche geprüft. Landfiguren und Gespanne bleiben an Land, Schiffe bleiben auf dem Wasser. Antike und Mittelalter verwenden Handkarren, Pferdegespanne und zeitgemäße Boote.
- Gebäude fallen vor dem Einsammeln sichtbar in sich zusammen. Der Rundenneustart setzt die Bauteile zurück.
- Zehn automatisierte Tests prüfen unter anderem Dichte, Wahrzeichen, historische Fahrzeugtypen, Routen und den Gebäude-Reset. Bereitstellung über [PR #1](https://github.com/Olflabflo/city-devourer-3d/pull/1) im [Netlify Deploy Preview](https://deploy-preview-1--city-devourer-3d.netlify.app/).

### Etappe E6 · Themenprüfung und Wachstum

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

### Etappe E7 · Endspiel und geplante Kartenbezirke

[Projektanalyse A1 mit Ergänzungen](sdd/preview-1/e7-endspiel-und-kartenbezirke/01-projektanalyse.md) und [Spezifikation S1](sdd/preview-1/e7-endspiel-und-kartenbezirke/02-spezifikation.md). A1 ist freigegeben. Design aktiv. S1 umfasst langsameres Wachstum, Zerfall, 30 Kartenprofile, Pflanzflächen und stimmige Objektgrößen. Baseline mit 16 Tests und erfolgreichem Build geprüft. S1 ist mit „go“ freigegeben. Die Umsetzung ist im Preview zur Abnahme vorgesehen. Die Nachweise und die Abweichung vom Balanceziel stehen im [Prüfprotokoll](sdd/preview-1/e7-endspiel-und-kartenbezirke/03-pruefprotokoll.md).





### Etappe E8 · 21 Welten mit steiler Kamera und realistischeren Materialien

Der Nutzer beauftragte die Umsetzung nach dem Hafen-Mockup. Die Weltwahl enthält 21 Karten. Die Darstellung verwendet eine steilere Kamera, eigene Oberflächen für die Karten und klarere Sammelgruppen. Die vorhandene Dichte, der Menü-Rückweg, thematischer Verkehr und das Endspiel sind Teil des Standes. 21 automatisierte Tests, Build und Browserstart aller 21 Karten sind lokal geprüft. In vier Referenzkarten wurde zusätzlich die emulierte Touch-Ansicht getestet. [Umsetzung und Prüfnachweise](sdd/preview-1/e8-grafik-und-kartenauswahl/04-umsetzung.md) · [Netlify Deploy Preview von PR #1](https://deploy-preview-1--city-devourer-3d.netlify.app/).

### Etappe E9 · Spieltempo und Sammelrückmeldung

Der Nutzer beauftragte eine Überarbeitung des Spielgefühls mit Hole.io als Vergleich für die Schleife aus Bewegung, Einsammeln und Wachstum. In Etappe E8 verlangte Stufe 2 bei typischen Kleinteilen 40 Treffer. Passende Ziele wurden erst innerhalb von 94 % des Radius erfasst, und ein kleines Ziel brauchte 600 ms bis zur Punktegutschrift.

Die neue Balance schaltet Stufe 2 bei 72 statt 240 Punkten frei. Die Sieben-Stufen-Progression endet weiterhin bei 15.500 Punkten. Passende Objekte können am sichtbaren Rand erfasst werden, auch zwischen zwei berechneten Positionen. Kamera, Eingabe und Einzug reagieren schneller. Punkteanzeige, Lichteffekt und Ton geben Rückmeldung über einzelne und dicht aufeinanderfolgende Sammelaktionen.

Ein automatisierter Vergleich in Chromium steuerte in beiden Versionen nach demselben Verfahren zu erreichbaren Objekten. Er maß Spielzeit bei 60 Simulationsschritten pro Sekunde. Die Werte beschreiben einen kontrollierten Vergleich und sind keine menschlichen Spielzeiten.

| Szene | Erstes Sammelobjekt vorher → nachher | Stufe 2 vorher → nachher |
| --- | --- | --- |
| Hafenviertel | 0,70 s → 0,32 s | 5,35 s → 0,98 s |
| Korallenriff | 0,70 s → 0,32 s | 5,77 s → 0,70 s |
| Neon-Megacity | 0,70 s → 0,32 s | 8,77 s → 1,55 s |

Im Hafenviertel fiel das erste Fahrzeug nach 2,13 s statt 7,45 s ins Loch. Die Tests decken Randkontakt, Größenbeschränkung, kontinuierliches Wachstum und Endgröße ab. `npm test` und `npm run build` bestehen. Auslieferung über den [Netlify Deploy Preview von PR #1](https://deploy-preview-1--city-devourer-3d.netlify.app/).
