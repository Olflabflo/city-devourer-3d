# Projektstand – City Devourer 3D

Stand: 22. Dezember 2026 · Branch `claude/project-thread-8jb1nt` (PR #4) · Spielcode aus Preview #1 plus WP-08-Grafik

City Devourer 3D ist ein statisch ausgeliefertes WebGL-Arcadespiel für Desktop und Smartphone. Eine Version ist auf [Netlify](https://city-devourer-3d.netlify.app/) öffentlich spielbar. Quellcode und Produktionsbranch liegen im [Spielrepository](https://github.com/Olflabflo/city-devourer-3d).

- [Roadmap, Zeitplan und Risiken](roadmap.md)
- [Anforderungen und Testabdeckung](requirements.md)
- [Entscheidungen](decisions.md)
- [Freigegebene Analyse A1](sdd/30-landschaften/01-projektanalyse.md)
- [Freigegebene Spezifikation S1](sdd/30-landschaften/02-spezifikation.md)
- [Umsetzungs- und Prüfprotokoll](sdd/30-landschaften/03-umsetzung.md)
- [Verlauf von Preview #1, Etappen E1 bis E9](preview-1-verlauf.md)

**Projektplan.** Das private Claude-Artefakt „City Devourer 3D Projektplan“ (angeheftet, Ordner „Projekte“) ist das agile Projektwerkzeug mit sechs Ansichten: Übersicht, Scrum-Board für Sprint 1 „Auslieferung und Absicherung“ (8.–19. Dezember), Anforderungen, Architekturkarte (14 Komponenten in 5 Schichten, aus `src/` abgeleitet), Arbeitspakete und Zeitplan. Es liest seine Daten live aus seinem Datenspeicher. Nach jeder Etappe und jeder Änderung an diesen Dateien wird der Datenspeicher aktualisiert; Kartenbewegungen auf dem Board werden vorher übernommen. Knöpfe auf der Seite schicken Aufträge als Kommentar an Claude.

```text
Requirements ✓ → Design ✓ → Development ✓ → Testing ● → Deployment ? → Maintenance ●
```

Legende: ✓ belegt abgeschlossen, ● aktiv, ○ geplant, ! blockiert, ? ungeklärt.

**Kurzfassung.** S1 mit 30 Karten wurde am 8. November 2026 veröffentlicht ([Commit 20ef8d7](https://github.com/Olflabflo/city-devourer-3d/commit/20ef8d7a769d14949254c67eec99ff20fbd520f3)). Am 21. November hat [Commit 512266b](https://github.com/Olflabflo/city-devourer-3d/commit/512266b09ed0975c5f9ef379ddb1c14acda9a01f) die Auswahl auf 21 Karten verkleinert. Am 6. Dezember hat der Nutzer das als D05 bestätigt. WP-06 hat Dokumentation und Spezifikationsbezüge angeglichen und den Tippfehler „Polarhütten“ behoben. Damit ist M7 erreicht. Offen sind die Bereitstellung auf `main` und Netlify sowie die Android-Abnahme.

## WP-08 · Grafikqualität der Spielobjekte (aktiv, M8)

- **Stufe 1 und 2 (8. Dezember):** Neue Modelle für alle 21 Welten aus `src/world-models.ts`, `src/shapes.ts` und `src/harbor-models.ts`, weicheres Licht (`src/look.ts`), Materialien matt, glänzend, leuchtend und Kontaktschatten. Vorher/Nachher-Mockups aus `mockups/`.
- **Stufe 3 (8. Dezember, D07):** Der Spielstand aus Preview #1 ist die Basis. Keine Stufensperre: Jedes Objekt, das ins Loch passt, fällt hinein. Rund 1.900 Objekte je Karte. `src/landscapes.ts` trennt Layout-Namen (`models`) von den gezeichneten Modellen je Welt (`looks`). Neue Viertel zwischen den Wegen: Dörfer, Felder (Sci-Fi: Solarfelder), Parks mit Teich und wiegenden Bäumen, Burgen in Alpen, Burg und Basar, Inseln auf Wasserkarten. Kleinteile mit Low-Poly-Geometrie, etwa 250 statt 1.000 Draw Calls.
- **Stufe 4 (22. Dezember, Feedback Flo):** Karten in logische Viertel gegliedert (Wald, Dorf, Hof, Weide, Park, Burg, Platz, Lager, Riesenobjekt) mit Themen je Welt in `src/world-layout.ts`. Kleinteile in Reihen neben Häusern und Bäumen statt verstreut, Bezirke eingezäunt. Neue Modelle: Zäune, Mauern, Hecken, Bäume, Tiere, Windmühle, Scheune, Kapelle, Riesenrad, Leuchtturm, Ballon sowie eigene Objekte für Arktis, Rom, Ägypten, Seidenstraße und Ameisenbau. Bewegte Figuren laufen Wege (`Patrol.path`) mit Pausen statt Kreise. Neues Loch-Shader mit Akkretionsscheibe, Objekte wirbeln hinein. Offen: Garten und Alien liegen bei rund 2 Mio. Dreiecken (Handy prüfen).
- **Nachweis:** `npm test` 21 von 21, `npm run build` erfolgreich, Chromium mit WebGL 2 (SwiftShader) für mehrere Karten ohne Konsolenfehler. [PR #4](https://github.com/Olflabflo/city-devourer-3d/pull/4) · [Deploy Preview 4](https://deploy-preview-4--city-devourer-3d.netlify.app/). Kein Produktions-Deploy (D06).
- **Offen:** Abnahme durch den Nutzer, Bildrate auf einem echten Smartphone (R-05).

## To-dos

- [ ] Freigeben, ob die öffentliche Netlify-Seite geprüft werden darf · AC-008 · Nutzer
- [ ] Playwright als Dev-Abhängigkeit für WP-07 freigeben · WP-07 · Nutzer
- [ ] Deploy Preview von PR #4 prüfen, auch auf dem Handy · WP-08 · Nutzer
- [ ] Android-Spielrunde nach WP-05 durchführen · M6 · Testperson mit Android-Gerät
- [ ] Android-Checkliste vorbereiten · WP-05 · Assistentin
- [ ] Drei Verbesserungen aus dem Skill-Test in beide Skill-Fassungen einbauen · my-codex-skills · Assistentin
- [x] D05 entschieden: 21 Karten · 6. Dezember 2026
- [x] D06 entschieden: vorerst Preview statt Produktion · 8. Dezember 2026
- [x] D07 entschieden: Spielstand aus Preview #1 ohne Stufensperre · 8. Dezember 2026
- [x] WP-06 Dokumentation angeglichen und Tippfehler behoben · 6. Dezember 2026

## Nächste Schritte

1. **WP-08 abnehmen.** Deploy Preview von PR #4 anspielen. Nach D06 bleibt alles auf der Preview, kein Merge nach `main`.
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
| WP-08 | PR #4, 22. Dezember 2026 | `npm test`, `npm run build`, Chromium mit WebGL 2 | 21 von 21 bestanden, Build erfolgreich, Stichproben ohne Konsolenfehler |
| WP-06 | Arbeitsbaum, 6. Dezember 2026 | `npm test`, `npm run build`, Chromium mit WebGL 2 über alle Karten | 7 von 7 bestanden, Build erfolgreich, 21 Karten ohne Fehler, Build enthält „Polarhütten“ |
| Projekt-Check | 512266b, 5. Dezember 2026 | `npm test` | 7 von 7 bestanden |
| Projekt-Check | 512266b, 5. Dezember 2026 | `npm run build` | Erfolgreich. Bekannte Warnung: JS-Chunk über 500 kB |
| Projekt-Check | 512266b, 5. Dezember 2026 | Lokaler Produktionsbuild in Chromium headless mit WebGL 2 (SwiftShader). Alle Karten nacheinander wählen, starten, kurz bewegen, pausieren und zurück ins Menü | 21 eindeutige Karten in fünf Gruppen, Hafenviertel vorausgewählt, jede Karte startet mit passendem HUD-Ziel, 0 Konsolen- und Seitenfehler |
| S1 | 20ef8d7, 8. November 2026 | Browser, Touch-Emulation, Endlosrunde Ameisenbau, Produktionscheck | Für 30 Karten bestanden. Durch 512266b für den Kartenkatalog veraltet |

Nicht geprüft: echte Touch-Bedienung auf einem Smartphone, Bildrate auf Mobilgeräten, öffentlicher Netlify-Stand nach 512266b.
