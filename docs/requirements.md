# Anforderungen und Testabdeckung – City Devourer 3D

Stand: 8. Dezember 2026 · PR #4 mit WP-08 und dem Spielstand aus Preview #1 (D07). Maßgeblich bleibt die [Spezifikation S1](sdd/30-landschaften/02-spezifikation.md#anforderungen-und-abnahme). Diese Übersicht ordnet ihre Anforderungen Tests und Nachweisen zu und kopiert sie nicht.

Priorität · Muss, Soll, Kann, Nicht. Status · offen, in Arbeit, umgesetzt, technisch geprüft, fachlich abgenommen, verworfen.

## Anforderungen

| ID | Kurzfassung | Priorität | Status | Bemerkung |
| --- | --- | --- | --- | --- |
| REQ-001 | Kartenwahl, alle Karten direkt wählbar, Hafenviertel vorausgewählt | Muss | technisch geprüft | Seit D05 gilt AC-001 mit 21 Karten |
| REQ-002 | Eigenständige Welten mit Layout und Wahrzeichen | Muss | technisch geprüft | Seit WP-08 mit eigenen Modellen je Welt und Vierteln (Dorf, Feld, Park, Burg). Abnahme durch den Nutzer offen |
| REQ-003 | Verschlucken und Wachstum auf allen Karten | Muss | technisch geprüft | Seit D07 ohne Stufensperre: Ein Objekt fällt hinein, sobald es nach Grundfläche und Position in das Loch passt. Stufen steuern nur noch die Größe des Lochs |
| REQ-004 | Runden, Neustart und Kartenwechsel | Muss | technisch geprüft | Browsernachweis vom 8. November, Kartenwechsel am 5. Dezember erneut |
| REQ-005 | Rekorde pro Karte und Modus | Muss | technisch geprüft | Browsernachweis vom 8. November. Kein automatisierter Test im Repository |
| REQ-006 | Bedienung und Bestand inklusive Touch | Muss | technisch geprüft | Echte Touch-Bedienung offen, siehe M6 |
| REQ-007 | Laufzeit und Ressourcenfreigabe | Muss | technisch geprüft | |
| REQ-008 | Bereitstellung über GitHub und Netlify | Muss | ? ungeklärt | Bestätigt für 20ef8d7. Für 512266b nicht geprüft |

## Rückverfolgbarkeit

| Anforderung | Abnahmekriterium | Test oder manuelle Abnahme | Letzter Nachweis |
| --- | --- | --- | --- |
| REQ-001 | AC-001 | T01 Browserauswahl (nicht im Repository) · `worlds.test.ts` prüft 21 eindeutige IDs | 6. Dezember 2026: 21 Karten, Hafen vorausgewählt, 0 Fehler. Erfüllt AC-001 in der Fassung von D05 |
| REQ-002 | AC-002 | `worlds.test.ts` eindeutige Layouts, Flussprofil · Sichtprüfung aller Karten | Automatisiert 5. Dezember bestanden. Vollständige Sichtprüfung zuletzt 8. November für 30 Karten |
| REQ-003 | AC-003 (Fassung D07) | `rules.test.ts` Verschluckregel nach Grundfläche · `worlds.test.ts` Wachstum und erreichbare Objekte | 8. Dezember 2026, PR #4: bestanden |
| REQ-004 | AC-004 | T03 Browserrunde (nicht im Repository) · `rules.test.ts` Zeitlimit | Zeitlimit 5. Dezember bestanden. Pause und Kartenwechsel 5. Dezember im Browser bestanden. Endlosabschluss zuletzt 8. November |
| REQ-005 | AC-005 | T04 Speicherung und Reload (nicht im Repository) | 8. November 2026, 20ef8d7 |
| REQ-006 | AC-006 | Logiktests, Desktop- und emulierte Touch-Prüfung · manuelle Android-Abnahme WP-05 | Logiktests 5. Dezember bestanden. Touch-Emulation 8. November. Android offen |
| REQ-007 | AC-007 | `worlds.test.ts` Szenenfreigabe · `npm run build` · Browserdurchlauf | 8. Dezember 2026, PR #4: Tests und Build bestanden, Stichproben im Browser ohne Fehler. Bildrate auf Mobilgeräten offen (R-05) |
| REQ-008 | AC-008 | T06 öffentlicher Produktionscheck | 8. November 2026, 20ef8d7. Nach 512266b offen |

## Lücken und offene Fragen

- **Browsertests nicht versioniert.** T01, T03, T04 und T06 wurden mit Skripten außerhalb des Repositorys ausgeführt. Rekorde und Endlosabschluss sind dadurch nach Änderungen nicht automatisch nachprüfbar. Vorschlag WP-07.
- **Abnahme WP-08.** Modelle sind als Vorher/Nachher-Galerie geprüft, die dichten Karten in Stichproben. Die Abnahme durch den Nutzer und ein echter Handytest fehlen.
