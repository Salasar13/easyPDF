# Plan und Stand

Ziel: Landsberg am Lech frei begehbar, mit Fahrzeugen, betretbaren Häusern, Passanten, Freizeit, Wetter und natürlichen Bewegungen. Blick von hinten auf die Figur, GTA als Orientierung für das Spielgefühl.

| Schritt | Inhalt | Dateien | Stand |
|---|---|---|---|
| 1 | Geodaten laden und verdichten | `tools/build_world.py` | fertig |
| 2 | Figuren, Bewegungen, Bäume aufbereiten | `tools/build_chars.py`, `tools/bake_trees.*` | fertig |
| 3 | Grafik: Gelände, Fassaden, Wasser, Himmel, Wetter, Vegetation | `terrain, textures, buildings, sky, nature, vectormap` | fertig |
| 4 | Kollision ohne Fremdbibliothek | `physics` | fertig |
| 5 | Figur: gehen, springen, schwimmen, klettern, Turmspringen, Eislaufen, Fallschirm | `player, chars` | fertig |
| 6 | 15 Fahrzeugtypen: Autos, Bus, Feuerwehr, Zweiräder, Kart, Boote, Flugzeug | `vehicles` | fertig |
| 7 | Passanten und Verkehr | `npc` | fertig |
| 8 | Innenräume, 16 Raumtypen | `interiors` | fertig |
| 9 | Inselbad, Fußball, Kart, Basketball, Boot, Flug | `activities` | fertig |
| 10 | Klang, Anzeige, Karte, Menü, Handysteuerung | `audio, ui, main` | fertig |
| 11 | Selbsttest | `tools/check.js` | fertig |
| 12 | Licht, Innenansicht, belebte Plätze, Regenschirme, Tauben | `post, cockpit, life` | fertig |
| 13 | Fünf Aufträge mit Wegführung | `missions` | fertig |

## Mögliche nächste Schritte
1. Auf echten Geräten spielen, Bildrate messen, Fahrgefühl nachstellen
2. Noch ohne Fotovorlage oder nur grob: Erker und grüne Dächer am Mutterturm, Portal der Stadtpfarrkirche, Erker, Dachgauben und Rundbogenfenster der Bürgerhäuser, Stadtmuseum, Lechwehr
3. Echte Innenräume nachbauen, zuerst Stadtpfarrkirche und Eissporthalle
4. Mehr Vielfalt: Minigolf, Skaten, Tennis, Tiere im Wildpark, Reiten, Ballon
5. Eigenes Repository anlegen, weil das Spiel mit easyPDF nichts zu tun hat

## Bekannte Grenzen
- Kontaktschatten, Tempo-Unschärfe und Farbstimmung gibt es nur in den Stufen „mittel“ und „hoch“.
- Bildrate auf echten Grafikkarten nicht gemessen; entwickelt wurde ohne Grafikkarte.
- 6.809 von 11.996 Gebäuden sind betretbar. Der Rest sind überwiegend Garagen und Anbauten oder Häuser ohne freie Außenwand.
- Innenräume haben einen Raum, keine Stockwerke.
- Die Stadt endet am Rand des Ausschnitts von 4 × 4 km.
- Ampeln schalten nach einem einfachen Takt, Vorfahrtsregeln kennt der Verkehr nicht.
