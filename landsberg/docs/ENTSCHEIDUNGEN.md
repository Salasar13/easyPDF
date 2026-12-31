# Entscheidungen

| Nr. | Entscheidung | Warum | Verworfen |
|---|---|---|---|
| 1 | Browserspiel ohne Build | per Link spielbar, ein Ordner genügt | Unreal, Unity, Godot: große Downloads, hier nicht testbar |
| 2 | three.js als Zeichenschicht, darüber eigene Engine | Fassaden, Boden, Wasser, Wetter und Kollision sind auf diese Stadt zugeschnitten | alles in reinem WebGL: viel Aufwand ohne sichtbaren Gewinn |
| 3 | Daten der Bayerischen Vermessungsverwaltung und OpenStreetMap | offen lizenziert, amtlich genau | Kacheln des Digitalen Zwillings: Eigentum von RealityMaps, keine Freigabe gefunden. Genutzt werden stattdessen die amtlichen Quellen |
| 4 | Ausschnitt 4 × 4 km um die Altstadt | Altstadt, Lech, Sportzentrum, Bahnhof, Klinikum, rund 25 MB | ganzes Stadtgebiet: zu großer Download |
| 5 | Gebäude aus LoD2, Fassaden im Shader | echte Dachformen, wenig Speicher | Fototexturen aus der Luft: verwaschen auf Augenhöhe |
| 6 | Wahrzeichen aus LoD2 plus Handarbeit (`src/wahrzeichen.js`, Rathaus in `src/props.js`) | Nach Fotos von Wikimedia Commons **selbst gezeichnet**: Rathaus, Schmalzturm, Bayertor mit Vorwerk, Marienbrunnen, Mutterturm, Sandauer Tor, Westfassade Heilig Kreuz, Turmhauben der Kirchen. Es liegt kein Foto im Spiel. Höhen aus LoD2 und DOM20. Angesehen: Commons-Kategorien der jeweiligen Bauwerke, „… (Landsberg am Lech)“ | Fotos als Textur: zu klein, mit Passanten und schräger Perspektive |
| 7 | Figuren aus Microsoft Rocketbox | MIT-Lizenz, echte Bewegungsaufnahmen | selbst modellierte Figuren: deutlich unnatürlicher |
| 8 | Fahren, Schwimmen, Klettern, Eislaufen als berechnete Posen | passt sich Lenker, Pedalen und Tempo an | dafür fehlten freie Aufnahmen im Paket |
| 9 | Eigene Kollision und Arcade-Fahrphysik | klein, schnell, gut einstellbar | Physikbibliothek: unnötig groß |
| 10 | Häuser betreten über Tür und Blende | jedes Haus kann einen Raum haben, ohne die Stadt zu belasten | begehbare Löcher in LoD2-Hüllen: Grundrisse sind nicht öffentlich |
| 11 | Klang wird erzeugt | keine Dateien, keine Lizenzfragen | Tonaufnahmen |
| 12 | Drei Qualitätsstufen, Auflösung passt sich an | läuft auch auf schwächeren Geräten | eine feste Stufe |
| 13 | Umstürze ohne Blut, niemand stirbt | familienfreundlich | Waffen wie in GTA |
| 14 | Aus dem „Claude Game Kit“ übernommen: Innenansicht mit Händen am Lenker, Scheibenwischer, Gischt, Federung, Tempo-Unschärfe, Aufträge, benannte Viertel, belebter Platz, Kontaktschatten, erst messen und dann ändern | macht Fahren und Straßenleben glaubwürdiger | Webcam-Steuerung, Abriss, Seeschlacht, Neonstrecke, Punkte für Beinahe-Unfälle: passt nicht zu einer echten Stadt |
| 15 | Wandfarben je Hausnummer (`src/farben.js`) | 213 Häuser nach Einzelfotos bei Wikimedia Commons, Weißabgleich an den Fensterrahmen, Ausreißer von Hand. **Näherung**: Licht und Aufnahmejahr der Fotos schwanken; Häuser ohne Foto oder ohne passende Hausnummer behalten eine angenommene Farbe | Fotos als Texturen: Lizenzen (meist CC BY-SA), Perspektive, Passanten |
| 16 | Tordurchgänge Schmalzturm und äußeres Bayertor von Hand | auf Fotos sichtbar, in den Kartendaten ohne `tunnel`-Merkmal | nur Kartendaten: Tore wären zugemauert |
| 17 | Fassadenschmuck je Hausnummer (`src/fassaden.js`) | 209 Häuser nach Commons-Fotos: Fensterrahmen, Gesimse, Verdachungen, Brüstungsfelder, Lisenen, Quaderputz und Fensterläden im Shader, Treppen- und Schweifgiebel als Bauteil. **Vereinfacht**: typisierte Formen, gleiche Fensterachsen wie bisher; Läden an allen Fenstern eines Hauses; wo LoD2 zur Straße keinen Giebel zeigt (Hauptplatz 9 und 177, Hubert-von-Herkomer-Straße 115 und 116, Vorderer Anger 185), steht ein Blendgiebel mit angenommener Höhe | jede Fassade einzeln zeichnen wie das Rathaus: sehr viel Arbeit je Haus |
| 18 | Erker, Dachgauben, Bogenfenster (Tabelle in `src/fassaden.js`) | nach denselben Commons-Fotos: Lage und Geschosse der Erker, Zahl und Art der Gauben, Stich- und Rundbögen. Erker sitzen auf den Fensterachsen des Shaders, Gauben auf der LoD2-Dachfläche. **Näherung**: einheitliche Formen und Maße, Gauben gleichmäßig verteilt. Ohne passende Dachneigung in LoD2 (Schlossergasse 389, Vorderer Anger 185, Hubert-von-Herkomer-Straße 23) keine Gauben; fünf einzelne Gauben (Hauptplatz 4 drei, Hintere Mühlgasse 205, Hinterer Anger 338) entfallen, weil dort keine passende Dachfläche liegt | Gauben aus LoD2: dort nicht enthalten |

## Annahmen und Erfundenes
- **Inselbad:** Lage und Umriss der Becken stammen aus OSM. Ob es dort einen Sprungturm oder eine solche Rutsche gibt, ist nicht belegt. Tiefe, Turm (1, 3, 5 m) und Rutsche sind Annahmen.
- **Kartbahn** auf dem Parkplatz Waitzinger Wiese, **Bootsverleih** und **Flugplatz** sind erfunden.
- Grundrisse, Einrichtung, Preise, Personen und Gespräche sind erfunden, auch in Gebäuden mit echtem Namen.
- **Cafétische** stehen vor echten Lokalen aus OSM, ihre Anzahl und Lage ist angenommen. **Aufträge** und ihre Personen sind erfunden. Die Namen der **Viertel** sind teils eigene Bezeichnungen.
- Flache Brückenblöcke aus den Gebäudedaten wurden entfernt und Mauern an kreuzenden Wegen geöffnet, weil sie Straßen versperrten.
- Wandfarben sind zufällig aus einer passenden Palette, außer bei Rathaus, Hauptplatz 151 und 153. Ein Teil der Laternen ist ergänzt.
- Namen von Geschäften kommen aus OSM und können veraltet sein.
- Aussichtsplattformen auf Türmen sind erfunden.
