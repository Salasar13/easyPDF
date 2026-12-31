# Landsberg am Lech – die Stadt als Spiel

Begehbare 3D-Stadt im Browser, 4 × 4 km, gebaut aus amtlichen Geodaten und OpenStreetMap. Kein Build-Schritt.

**Starten:** `python3 -m http.server` in diesem Ordner, dann `http://localhost:8000` öffnen. Ein Doppelklick auf `index.html` reicht nicht, weil Browser dann keine Daten nachladen. Nötig ist ein aktueller Browser mit WebGL 2.

**Testen:** `node tools/check.js` (braucht Playwright)

| Taste | Wirkung |
|---|---|
| W A S D, Maus | bewegen oder fahren, umsehen |
| Umschalt / X | rennen, Schub / langsam gehen, drosseln |
| Leertaste | springen, Handbremse, Fallschirm, Salto drehen |
| E | einsteigen, Türen, reden, benutzen |
| F oder Klick | schießen, werfen |
| 1–6 | tanzen, winken, jubeln, klatschen, dehnen, fotografieren |
| M, Esc | Karte, Schnellreise, Wetter, Uhrzeit, Figur, Einstellungen |
| C / H / N | Kamera, im Fahrzeug auch Innenansicht / Hupe und Sirene / Ton aus |

Fünf Aufträge starten bei winkenden Personen (grünes ! auf der Karte) oder im Menü unter „Aufträge“.

Auf dem Handy gibt es Steuerknüppel und Tasten auf dem Bildschirm.

## Quellen und Lizenzen
- Gelände (DGM1), Oberfläche (DOM20), Gebäude (LoD2), Luftbild (DOP20): Bayerische Vermessungsverwaltung, www.geodaten.bayern.de, **CC BY 4.0**, bearbeitet
- Straßen, Wege, Nutzungen, Namen: © OpenStreetMap-Mitwirkende, **ODbL**. Die abgeleiteten Daten (`data/vector.json`, Namen und Nutzungen in `data/buildings.json`) stehen ebenfalls unter ODbL.
- Figuren und Bewegungen: Microsoft Rocketbox, MIT (`vendor/rocketbox-LICENSE.txt`)
- Bäume: ez-tree, MIT (`vendor/ez-tree-LICENSE.txt`) · Darstellung: three.js, MIT (`vendor/three-LICENSE.txt`)

Plan: [docs/PLAN.md](docs/PLAN.md) · Entscheidungen: [docs/ENTSCHEIDUNGEN.md](docs/ENTSCHEIDUNGEN.md)
