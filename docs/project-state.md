# Projektstand – City Devourer 3D

Stand: 5. Dezember 2026 · Branch `claude/lies-city-game-nvluy2` · Revision `512266b` · Arbeitsbaum mit Dokumentationsänderungen

City Devourer 3D ist ein statisch ausgeliefertes WebGL-Arcadespiel für Desktop und Smartphone. Eine Version ist auf [Netlify](https://city-devourer-3d.netlify.app/) öffentlich spielbar. Quellcode und Produktionsbranch liegen im [Spielrepository](https://github.com/Olflabflo/city-devourer-3d).

- [Roadmap, Zeitplan und Risiken](roadmap.md)
- [Anforderungen und Testabdeckung](requirements.md)
- [Entscheidungen](decisions.md)
- [Freigegebene Analyse A1](sdd/30-landschaften/01-projektanalyse.md)
- [Freigegebene Spezifikation S1](sdd/30-landschaften/02-spezifikation.md)
- [Umsetzungs- und Prüfprotokoll](sdd/30-landschaften/03-umsetzung.md)

**Übersichtsseite.** Das private Claude-Artefakt „City Devourer Projektplan“ zeigt Zeitplan, To-dos, Pakete und Risiken. Es liest seine Daten live aus seinem Datenspeicher. Nach jeder Etappe und jeder Änderung an diesen Dateien wird der Datenspeicher aktualisiert. Knöpfe auf der Seite schicken Aufträge als Kommentar an Claude.

```text
Requirements ! → Design ✓ → Development ✓ → Testing ● → Deployment ? → Maintenance ●
```

Legende: ✓ belegt abgeschlossen, ● aktiv, ○ geplant, ! blockiert, ? ungeklärt.

**Kurzfassung.** S1 mit 30 Karten wurde am 8. November 2026 veröffentlicht ([Commit 20ef8d7](https://github.com/Olflabflo/city-devourer-3d/commit/20ef8d7a769d14949254c67eec99ff20fbd520f3)). Am 21. November hat [Commit 512266b](https://github.com/Olflabflo/city-devourer-3d/commit/512266b09ed0975c5f9ef379ddb1c14acda9a01f) die Auswahl auf 21 Karten verkleinert und die Optik überarbeitet. Code, Tests, README und Seitenbeschreibung nennen 21 Karten. Spezifikation S1, D01, D02 und AC-001 verlangen weiterhin 30. Die Kürzung ist nicht als Entscheidung dokumentiert. Vorschlag D05 liegt zur Bestätigung vor.

## To-dos

- [ ] Kürzung auf 21 Karten bestätigen und begründen, damit D05 entschieden ist · D05, REQ-001 · Nutzer
- [ ] Freigeben, ob die öffentliche Netlify-Seite auf Stand 512266b geprüft werden darf · AC-008 · Nutzer
- [ ] Android-Spielrunde nach WP-05 durchführen · M6 · Testperson mit Android-Gerät
- [ ] Nach D05: S1-Bezüge in Roadmap und Entscheidungen auf 21 Karten nachziehen · WP-06 · Assistentin
- [ ] Tippfehler „Polaruhütten“ in `src/landscapes.ts` beheben · WP-06 · Assistentin
- [ ] Browserprüfung als wiederholbaren Test ins Repository aufnehmen · WP-07, Vorschlag · Assistentin nach Freigabe

## Nächste Schritte

1. **D05 entscheiden.** Ohne Entscheidung gilt AC-001 formal als nicht erfüllt.
2. **WP-06 · Dokumentation angleichen.** Kleine, reine Dokumentationsänderung plus Tippfehler, sobald D05 entschieden ist.
3. **M6 · Geräteabnahme.** Android-Runde nach WP-05, sobald ein Gerät verfügbar ist.

## Blockaden und offene Freigaben

- **D05 ausstehend.** Blockiert WP-06 und die Abnahme von REQ-001. Fortsetzung, sobald der Nutzer die Kürzung bestätigt oder verwirft.
- **Produktionsstand unbekannt.** Ob Netlify 512266b ausliefert, wurde nicht geprüft. Der Abruf ist eine externe Aktion und braucht eine Freigabe.
- **Android-Gerät.** WP-05 wartet auf ein verfügbares Testgerät.

## Zurückgestellte Hinweise

Keine.

## Letzte Prüfungen

| Paket | Revision / Arbeitsbaum | Prüfung | Ergebnis |
| --- | --- | --- | --- |
| Projekt-Check | 512266b, 5. Dezember 2026 | `npm test` | 7 von 7 bestanden |
| Projekt-Check | 512266b, 5. Dezember 2026 | `npm run build` | Erfolgreich. Bekannte Warnung: JS-Chunk über 500 kB |
| Projekt-Check | 512266b, 5. Dezember 2026 | Lokaler Produktionsbuild in Chromium headless mit WebGL 2 (SwiftShader). Alle Karten nacheinander wählen, starten, kurz bewegen, pausieren und zurück ins Menü | 21 eindeutige Karten in fünf Gruppen, Hafenviertel vorausgewählt, jede Karte startet mit passendem HUD-Ziel, 0 Konsolen- und Seitenfehler |
| S1 | 20ef8d7, 8. November 2026 | Browser, Touch-Emulation, Endlosrunde Ameisenbau, Produktionscheck | Für 30 Karten bestanden. Durch 512266b für den Kartenkatalog veraltet |

Nicht geprüft: echte Touch-Bedienung auf einem Smartphone, Bildrate auf Mobilgeräten, öffentlicher Netlify-Stand nach 512266b.
