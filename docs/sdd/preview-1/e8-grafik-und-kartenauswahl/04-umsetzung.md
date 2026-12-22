# Umsetzung Etappe E8 – Grafik, Kartenauswahl und Bewegung

21. November 2026 · Basis `06b7bd5` aus PR #1

Der Nutzer beauftragte nach dem realistischeren Hafen-Mockup die Umsetzung in allen Spielwelten. Die Spielkamera zeigt die vorhandenen 3D-Modelle steiler von oben. Prozedurale Materialien unterscheiden Asphalt, Wasser, Mauerwerk, Stein, Holz, Eis, Erde und Technikböden. Die Hafenfahrzeuge, die Vegetation und häufige Sammelobjekte haben überarbeitete Formen. Gruppen aus wiedererkennbaren Objekten führen von den Startbereichen entlang der Bezirke. Die Kartenauswahl umfasst 21 Landschaften.

| Prüfung | Nachweis |
| --- | --- |
| Kartenauswahl | Der zusätzliche Katalogtest schlägt am Ausgangsstand mit `30 !== 21` fehl. Nach der Änderung bestätigt er 21 eindeutige Karten in fünf Gruppen. |
| Modelle, Bewegung und Wachstum | 21 automatisierte Tests bestehen, darunter die Dichte von mindestens 1.880 Objekten, gebietstypischer Verkehr, Land-/Wasserrouten, Rücksetzen, Wachstum und Endspiel. |
| Browser | In Chromium starten alle 21 Karten. Bewegung eines sammelbaren Objekts im Kamerabild, Rückweg aus der Runde und Rücksetzen der Punkte sind geprüft. Die emulierte Touch-Ansicht wurde im Hafenviertel, Korallenriff, Spielzeugzimmer und in der Neon-Megacity geprüft. |
| Build | TypeScript und Vite bauen erfolgreich. Vite weist auf den JavaScript-Chunk über 500 kB hin. |
| Ziel | Der GitHub-Branch von PR #1 und dessen Netlify Deploy Preview. |
