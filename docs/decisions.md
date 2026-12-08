# Entscheidungen – City Devourer 3D

| ID | Datum und Status | Entscheidung und Begründung | Nachweis |
| --- | --- | --- | --- |
| D01 | 8. November 2026 · entschieden, Kartenzahl ersetzt durch D05 | 30 Karten insgesamt. Das bestehende Hafenviertel zählt mit und bleibt der Rückfall bei unbekannter Karten-ID. Eine getrennte Sammlung von 30 zusätzlichen Karten war die alternative Zählweise. | [A1 und Freigabe](sdd/30-landschaften/01-projektanalyse.md) |
| D02 | 8. November 2026 · entschieden, Kartenzahl ersetzt durch D05 | Alle 30 Karten direkt verfügbar. Eine Kampagne mit Freischaltungen würde einen zusätzlichen Fortschrittszustand erfordern. Zeit- und Endlosmodus stehen für jede Karte bereit. | [S1 und Freigabe](sdd/30-landschaften/02-spezifikation.md) |
| D03 | 8. November 2026 · entschieden | Rekorde sind pro Karten-ID und Modus getrennt. Das Hafenviertel behält die bisherigen Schlüssel, damit vorhandene lokale Daten weiterhin gelesen werden. | [REQ-005](sdd/30-landschaften/02-spezifikation.md#anforderungen-und-abnahme) |
| D04 | 8. November 2026 · entschieden | Gemeinsame Regeln und wiederverwendbare Modellbausteine für clientseitige Welten. Nur die aktive Kartenszene bleibt geladen. Dadurch kann die bestehende statische Auslieferung weiter genutzt werden. | [REQ-002 und REQ-007](sdd/30-landschaften/02-spezifikation.md#anforderungen-und-abnahme) |
| D05 | 6. Dezember 2026 · entschieden | Der Kartenkatalog umfasst 21 Karten. Commit 512266b vom 21. November hat Segelflotte, Eisbrecher-Passage, Griechische Akropolis, Wikingerfjord, Picknickdecke, Werkbank, Schreibtisch, Mondbasis und Orbitaler Schrottplatz entfernt. D05 ersetzt die Kartenzahl in D01 und D02; alle übrigen Inhalte gelten weiter. Freigabe über die Übersichtsseite: „Entscheidung D05: Ich bestätige die Auswahl von 21 Karten. Begründung: keine angegeben.“ | [Commit 512266b](https://github.com/Olflabflo/city-devourer-3d/commit/512266b09ed0975c5f9ef379ddb1c14acda9a01f) |

Die Produktentscheidungen A1 und S1 wurden vom Nutzer freigegeben. Technische Ausführung und Nachweise liegen bei Codex.

