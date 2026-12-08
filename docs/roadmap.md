# Roadmap – City Devourer 3D

Die [freigegebene Spezifikation S1](sdd/30-landschaften/02-spezifikation.md) führt die ursprünglich 30 Karten und ihre Abnahmekriterien. Seit D05 vom 6. Dezember 2026 umfasst der Katalog 21 Karten. Die Roadmap beschreibt die Lieferung und verweist für Tests und Einzelnachweise auf das [Umsetzungsprotokoll](sdd/30-landschaften/03-umsetzung.md).

| Meilenstein | Ergebnis und Abnahme | Abhängigkeit | Zuständig |
| --- | --- | --- | --- |
| M1 · Ausgangslage | Hafenviertel öffentlich spielbar, Baseline in A1 belegt | GitHub und Netlify | Codex |
| M2 · Analyse | 30 Karten insgesamt einschließlich Hafenviertel bestätigt | M1 | Nutzer |
| M3 · Spezifikation | Kartenliste und AC-001 bis AC-008 freigegeben | M2 | Nutzer |
| M4 · Welten spielbar | Alle Karten laden, die Wachstumskette ist erreichbar, Kartenwechsel und Rekorde funktionieren | M3 | Codex |
| M5 · Veröffentlichung | Produktionsbuild veröffentlicht, öffentlicher Start einer neuen Karte geprüft | M4, verbundener Netlify-Build | Codex |
| M6 · Geräteabnahme (vorgeschlagen) | Eine reale Android-Runde nach WP-05 ist protokolliert | M5, verfügbares Testgerät | Testperson |
| M8 · Grafik überarbeitet (in Arbeit) | WP-08 auf der Deploy Preview von PR #4 vom Nutzer abgenommen. Kein Produktions-Deploy (D06) | M7, D07 | Nutzer, Assistentin |
| M7 · Katalog konsistent (erreicht 6. Dezember 2026) | D05 entschieden, Spezifikationsbezüge und Doku nennen dieselbe Kartenzahl wie der Code, Tippfehler behoben, Tests und Build grün | D05 | Nutzer, Assistentin |

Zeitfenster richten sich nach den Prüfungen und dem Deployment. Ein externer Termin wurde bisher nicht festgelegt. M7 sollte vor M6 abgeschlossen sein, damit die Geräteabnahme gegen den gültigen Kartenkatalog läuft. Der aktuelle Meilenstein und die nächste prüfbare Aufgabe stehen im [Projektstand](project-state.md).

## Arbeitspakete für M4 und M5

- WP-01 · Kartenwahl und Generierung. Das Startmenü bietet alle Karten (S1: 30, seit D05: 21), der Generator erzeugt für jede eine unterscheidbare Anordnung und eine erreichbare Wachstumskette. Nachweis T01 und T02.
- WP-02 · Runden und Rekorde. Kartenwechsel, Neustart und lokale Rekorde respektieren Karten-ID und Modus. Nachweis T03 und T04.
- WP-03 · Browser- und Ressourcenprüfung. Alle Karten in einer Sitzung laden, Szenenfreigabe prüfen, typische Karten visuell und auf Touch prüfen. Nachweis T05 und Browserprotokoll.
- WP-04 · Auslieferung. Getesteten Stand über GitHub bereitstellen, Netlify-Commit abgleichen und ohne Anmeldung spielen. Nachweis T06.
- WP-06 · Katalog und Dokumentation angleichen (erledigt 6. Dezember 2026). Nach D05 S1-Bezüge in Roadmap und Entscheidungen nachziehen, „Polaruhütten“ korrigieren. Nachweis `npm test`, `npm run build`. Risikostufe A.
- WP-07 · Browserregression versionieren (vorgeschlagen). T01, T03, T04 als Playwright-Smoketest ins Repository aufnehmen: Kartenzahl, Start jeder Karte, Pause, Rekord nach Reload. Nachweis lokaler Lauf ohne Netzwerk. Neue Dev-Abhängigkeit, daher Freigabe nötig.
- WP-08 · Grafikqualität der Spielobjekte (aktiv). Neue Modelle und Licht für alle 21 Welten, seit D07 auf Basis von Preview #1 ohne Stufensperre, mit dichten Karten, Vierteln und Bewegung. Nachweis `npm test`, `npm run build`, Deploy Preview von PR #4.

## Zeitplan

Stand 6. Dezember 2026. M1 bis M5, die Kartenauswahl und M7 sind belegt. Dauern ab Dezember sind Schätzungen ohne vereinbarten Termin. M6 hängt von einem Testgerät ab. Kritischer Pfad ist rot markiert.

```mermaid
gantt
  title City Devourer 3D (Stand 2026-12-06, Dauern ab Dezember geschätzt)
  dateFormat YYYY-MM-DD
  section S1 · 30 Landschaften
  M1 bis M3 Ausgangslage, Analyse, Spezifikation :done, s1, 2026-11-08, 1d
  WP-01 bis WP-04 Umsetzung und Auslieferung     :done, s2, 2026-11-08, 1d
  M5 Veröffentlichung                            :milestone, m5, 2026-11-08, 0d
  Kartenauswahl auf 21 und Optik (512266b)       :done, c1, 2026-11-21, 1d
  section M7 · Katalog konsistent
  D05 Entscheidung Nutzer                        :done, d5, 2026-12-05, 2d
  WP-06 Dokumentation angleichen                 :done, w6, 2026-12-06, 1d
  M7 erreicht                                    :milestone, m7, after w6, 0d
  section M6 · Geräteabnahme
  WP-05 Android-Spielrunde                       :crit, w5, after m7, 1d
  M6 erreicht                                    :milestone, m6, after w5, 0d
  section Vorschlag
  WP-07 Browserregression versionieren           :w7, after m7, 2d
```

## Risiken

| ID | Risiko | Eintritt | Auswirkung | Gegenmaßnahme | Verantwortung | Status |
| --- | --- | --- | --- | --- | --- | --- |
| R-01 | Spezifikation und Code widersprechen sich bei der Kartenzahl, künftige Arbeit plant gegen falschen Stand | eingetreten | mittel | D05 entscheiden, WP-06 | Nutzer | gelöst 6. Dezember 2026 |
| R-02 | Browserprüfungen sind nicht versioniert, Regressionen bei Rekorden oder Rundenende bleiben unbemerkt | mittel | mittel | WP-07 | Assistentin | vorgeschlagen |
| R-03 | Touch und Leistung auf echten Smartphones ungeprüft | mittel | hoch für Mobilnutzer | WP-05 | Testperson | offen |
| R-04 | JS-Bundle über 500 kB verlängert die Ladezeit mobil | niedrig | niedrig | Bei Bedarf Code-Splitting prüfen | Assistentin | beobachten |
| R-05 | Dichtere Karten und detailliertere Objekte kosten Bildrate auf Mobilgeräten | mittel | hoch für Mobilnutzer | Low-Poly für Kleinteile, gebündelte Meshes, adaptive Pixeldichte; Handytest | Assistentin, Nutzer | offen |
