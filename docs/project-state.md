# Projektstand – City Devourer 3D

Stand: 6. Dezember 2026 · Branch `claude/lies-city-game-nvluy2` · Spielcode auf Basis `512266b` plus WP-06

City Devourer 3D ist ein statisch ausgeliefertes WebGL-Arcadespiel für Desktop und Smartphone. Eine Version ist auf [Netlify](https://city-devourer-3d.netlify.app/) öffentlich spielbar. Quellcode und Produktionsbranch liegen im [Spielrepository](https://github.com/Olflabflo/city-devourer-3d).

- [Roadmap, Zeitplan und Risiken](roadmap.md)
- [Anforderungen und Testabdeckung](requirements.md)
- [Entscheidungen](decisions.md)
- [Freigegebene Analyse A1](sdd/30-landschaften/01-projektanalyse.md)
- [Freigegebene Spezifikation S1](sdd/30-landschaften/02-spezifikation.md)
- [Umsetzungs- und Prüfprotokoll](sdd/30-landschaften/03-umsetzung.md)

**Projektplan.** Das private Claude-Artefakt „City Devourer 3D Projektplan“ (angeheftet, Ordner „Projekte“) ist das agile Projektwerkzeug mit sechs Ansichten: Übersicht, Scrum-Board für Sprint 1 „Auslieferung und Absicherung“ (8.–19. Dezember), Anforderungen, Architekturkarte (14 Komponenten in 5 Schichten, aus `src/` abgeleitet), Arbeitspakete und Zeitplan. Es liest seine Daten live aus seinem Datenspeicher. Nach jeder Etappe und jeder Änderung an diesen Dateien wird der Datenspeicher aktualisiert; Kartenbewegungen auf dem Board werden vorher übernommen. Knöpfe auf der Seite schicken Aufträge als Kommentar an Claude.

```text
Requirements ✓ → Design ✓ → Development ✓ → Testing ● → Deployment ? → Maintenance ●
```

Legende: ✓ belegt abgeschlossen, ● aktiv, ○ geplant, ! blockiert, ? ungeklärt.

**Kurzfassung.** S1 mit 30 Karten wurde am 8. November 2026 veröffentlicht ([Commit 20ef8d7](https://github.com/Olflabflo/city-devourer-3d/commit/20ef8d7a769d14949254c67eec99ff20fbd520f3)). Am 21. November hat [Commit 512266b](https://github.com/Olflabflo/city-devourer-3d/commit/512266b09ed0975c5f9ef379ddb1c14acda9a01f) die Auswahl auf 21 Karten verkleinert. Am 6. Dezember hat der Nutzer das als D05 bestätigt. WP-06 hat Dokumentation und Spezifikationsbezüge angeglichen und den Tippfehler „Polarhütten“ behoben. Damit ist M7 erreicht. Offen sind die Bereitstellung auf `main` und Netlify sowie die Android-Abnahme.

## To-dos

- [ ] Freigeben, ob die öffentliche Netlify-Seite geprüft werden darf · AC-008 · Nutzer
- [ ] Playwright als Dev-Abhängigkeit für WP-07 freigeben · WP-07 · Nutzer
- [ ] Entscheiden, ob Pull Requests nach `main` angelegt werden · beide Repositories · Nutzer
- [ ] Android-Spielrunde nach WP-05 durchführen · M6 · Testperson mit Android-Gerät
- [ ] Android-Checkliste vorbereiten · WP-05 · Assistentin
- [ ] Drei Verbesserungen aus dem Skill-Test in beide Skill-Fassungen einbauen · my-codex-skills · Assistentin
- [x] D05 entschieden: 21 Karten · 6. Dezember 2026
- [x] WP-06 Dokumentation angeglichen und Tippfehler behoben · 6. Dezember 2026

## Nächste Schritte

1. **Auslieferung klären.** Die Änderungen liegen auf dem Arbeitsbranch. Ein Pull Request nach `main` würde sie über Netlify veröffentlichen.
2. **M6 · Geräteabnahme.** Android-Runde nach WP-05, sobald ein Gerät verfügbar ist. Checkliste folgt.
3. **WP-07 · Browserregression.** Nach Freigabe als SDD-Feature beginnen.

## Blockaden und offene Freigaben

- **Produktionsstand unbekannt.** Ob Netlify 512266b ausliefert, wurde nicht geprüft. Der Abruf ist eine externe Aktion und braucht eine Freigabe.
- **Android-Gerät.** WP-05 wartet auf ein verfügbares Testgerät.
- **WP-07.** Wartet auf die Freigabe der neuen Dev-Abhängigkeit.

## Zurückgestellte Hinweise

Keine.

## Letzte Prüfungen

| Paket | Revision / Arbeitsbaum | Prüfung | Ergebnis |
| --- | --- | --- | --- |
| WP-06 | Arbeitsbaum, 6. Dezember 2026 | `npm test`, `npm run build`, Chromium mit WebGL 2 über alle Karten | 7 von 7 bestanden, Build erfolgreich, 21 Karten ohne Fehler, Build enthält „Polarhütten“ |
| Projekt-Check | 512266b, 5. Dezember 2026 | `npm test` | 7 von 7 bestanden |
| Projekt-Check | 512266b, 5. Dezember 2026 | `npm run build` | Erfolgreich. Bekannte Warnung: JS-Chunk über 500 kB |
| Projekt-Check | 512266b, 5. Dezember 2026 | Lokaler Produktionsbuild in Chromium headless mit WebGL 2 (SwiftShader). Alle Karten nacheinander wählen, starten, kurz bewegen, pausieren und zurück ins Menü | 21 eindeutige Karten in fünf Gruppen, Hafenviertel vorausgewählt, jede Karte startet mit passendem HUD-Ziel, 0 Konsolen- und Seitenfehler |
| S1 | 20ef8d7, 8. November 2026 | Browser, Touch-Emulation, Endlosrunde Ameisenbau, Produktionscheck | Für 30 Karten bestanden. Durch 512266b für den Kartenkatalog veraltet |

Nicht geprüft: echte Touch-Bedienung auf einem Smartphone, Bildrate auf Mobilgeräten, öffentlicher Netlify-Stand nach 512266b.
