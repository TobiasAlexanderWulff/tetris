# Eine Oberfläche, viele Orte

**Gestaltung für v2.0.0 · 13. Dezember 2026** · [Produktvision](Produktvision.md) · [Roadmap](v2.0.0-plan.md) · [Spielerlebnis](Spielerlebnis.md) · [Bewegungsstudie](Klangbild.md#bewegungsstudie)

[![Die 8-Bit-Anzeigen und das violett gerahmte Spielfeld zwischen den regennassen Fenstern eines Zugabteils.](concepts/fensterplatz-8bit.png)](concepts/fensterplatz-8bit.png)

Der frühe Entwurf verbindet die Oberfläche aus [Dachkonzert](concepts/dachkonzert.png) mit der Atmosphäre von [Fensterplatz](concepts/fensterplatz.png). Für die Umsetzung gelten die unten gezeigten Weiterentwicklungen aus den Spieltests. [Spieltest 18](Weiterentwicklung-plan.md#spieltest-18) zeigt sie im Zusammenspiel.

## Was bei jedem Hintergrund gleich bleibt

- **Schrift und Zahlen.** Die kräftige Pixelschrift aus Dachkonzert wird der Standard für Spiel, Menüs und Auswahlfelder. Die hellen, gleich breiten Ziffern heben den Punktestand von den fliederfarbenen Beschriftungen ab. Level und Reihen stehen nebeneinander.
- **Anzeigen und Auswahl.** Kleine Pixelecken rahmen den gehaltenen Stein und den nächsten Stein in der Vorschau ein. Im [Hauptmenü von Spieltest 12](concepts/spieltest-12-start.png) zeigen dieselben Ecken zusammen mit einem kleinen Pfeil die aktuelle Auswahl. Die Pause bleibt mit Symbol und Tastenkürzel sichtbar.
- **Spielfeld und Steine.** Ein schmaler, abgestufter Rahmen umgibt das dunkle Raster. Die Steine haben helle Kanten, eine dunklere Unterseite und einen engen Lichtschein. Jede Zelle bleibt klar abgegrenzt. Die Landeposition ist am Umriss zu erkennen.

### Weniger Glanz auf den Steinen

**[Seidenmatt aus Spieltest 10](concepts/spieltest-10.png) ist die Vorlage für Spielfeld, Hold und Vorschau.** Die helle Oberkante und die dunkle Unterkante geben den Steinen Tiefe. Der kleine Reflex links oben nimmt die Steinfarbe auf. So fangen die Steine etwas mehr Licht ein als in Test 09 und glänzen bei einem hohen Stapel weniger stark als in Test 08.

| Matt · Test 09 | Seidenmatt · Test 10 | Glanz · Test 08 |
| --- | --- | --- |
| ![Hoher Stapel mit gedämpften Lichtkanten](concepts/steine-matt-09.png) | ![Derselbe Stapel mit einem kleinen getönten Reflex](concepts/steine-seidenmatt-10.png) | ![Derselbe Stapel mit weißen Reflexen](concepts/steine-glanz-08.png) |

In `Fensterplatz-Spieltest-10.html` den Vergleich mit **4 + 4** starten. **V** auf dem aktiven Brett oder **Steine** in der Pause wechselt von **Seidenmatt** zu **Glanz**, dann zu **Matt** und zurück zu **Seidenmatt**. Die Steinfolge bleibt erhalten.

### Reihenlicht und Menüs

In [Spieltest 15](Weiterentwicklung-plan.md#spieltest-15) läuft ein Lichtpunkt von der Mitte zu jeder Brettkante. Je mehr Reihen ein Stein schließt, desto wärmer ist die Farbe. Bei mehreren Reihen beginnt die unterste zuerst. Darüber folgen die anderen mit jeweils 15 Millisekunden Abstand. Der nächste Stein und sein Landeumriss bleiben im Vordergrund.

[![Vier Aufnahmen vom Spielbrett nebeneinander. Eine Reihe leuchtet türkis, zwei violett, drei rosa und vier goldfarben.](concepts/spieltest-15-reihen.gif)](concepts/spieltest-15-reihen.gif)

| Settings | Help |
| --- | --- |
| [![Eine Katze mit Kopfhörern am Radio. Darunter drei farbige Lautstärkeregler und vier Schalter.](concepts/spieltest-15-settings.png)](concepts/spieltest-15-settings.png) | [![Die Katze liest ein Buch. Drei kleine Brettbeispiele erklären Reihen, Landeposition und Hold.](concepts/spieltest-15-hilfe.png)](concepts/spieltest-15-hilfe.png) |

Beide Menüs übernehmen den Rahmen des Spielfelds. Über den Reitern sitzt die Katze vor derselben Skyline. Der goldene Strich zeigt die offene Seite. Auf kleinen Bildschirmen bleiben die Reiter und **Back** beim Scrollen sichtbar. Die [vier Übungen](concepts/spieltest-15-tests.png) und die [Punkteübersicht](concepts/spieltest-15-punkte.png) greifen dieselben Farben und die jeweilige Zahl der Leuchtstreifen auf.

### Dachkonzert und Fensterplatz

[Spieltest 16](Weiterentwicklung-plan.md#spieltest-16) zeigt dieselbe zehnte Reihe an zwei Orten. Bei beiden fällt als Nächstes das orange L. Reihenlicht, Musik, Fallgeschwindigkeit und Steuerung bleiben gleich.

| Dachkonzert · D | Fensterplatz · F |
| --- | --- |
| [![Eine Katze sitzt am Radio vor der abendlichen Stadt. Gegenüber leuchten vier Fenster in T-Form.](concepts/spieltest-16-dach.png)](concepts/spieltest-16-dach.png) | [![Die gleiche Position im Zugabteil. Durch das rechte Fenster sieht man den Zug auf der Brücke.](concepts/spieltest-16-fenster.png)](concepts/spieltest-16-fenster.png) |

**Der Moment am Dachrand.** Die Aufnahme stellt die beiden äußeren Bildausschnitte nebeneinander. Die Katze hebt den Kopf. Auf den nächsten passenden Schlag geht das erste Fenster an. Die drei übrigen folgen im Abstand einer Achtelnote.

[![Die Katze spitzt die Ohren, am Radio steigen Noten auf und die vier Fenster bilden ein T.](concepts/spieltest-16-dach.gif)](concepts/spieltest-16-dach.gif)

Bei einer gewöhnlichen Reihe leuchtet die Radioskala kurz auf. Bei schnellen Ablagen wird sie ruhiger. Für acht Reihen in einer Serie gibt es am Himmel Feuerwerk, Sternschnuppen oder [eine Ballonfahrt](concepts/spieltest-16-ballon.png). Im [schmalen Hochformat](concepts/spieltest-16-mobil.png) bleiben nur kleine Pixelfiguren am Rand. Die zwanzig sichtbaren Reihen behalten ihren Platz.

## Was sich persönlich auswählen lässt

Seit [M5](Drei-Orte-plan.md#bildvergleich) öffnet **Settings → Display → Background** die Galerie vor dem Start und in der Pause. Die goldene Karte zeigt die Vorschau. Der Haken markiert den aktiven Ort. Erst **Apply** oder Enter übernimmt den Wechsel.

Die Auswahl aus [Spieltest 17](Weiterentwicklung-plan.md#spieltest-17) hat sich bewährt. **Minimal** bleibt neben **Fensterplatz** und **Dachkonzert** als dritte Kulisse erhalten. Die große Vorschau zeigt an jedem Ort denselben gelben Stein über demselben Stapel. So lässt sich direkt vergleichen, wie gut der Umriss und die Anzeigen vor der jeweiligen Kulisse zu sehen sind.

[![Die goldene Karte zeigt die Vorschau am Fensterplatz. Das Häkchen am Dachkonzert markiert die bisherige Wahl.](concepts/spieltest-17-auswahl.png)](concepts/spieltest-17-auswahl.png)

Die gewählte Szene bekommt die ganze Breite der Vorschau. Die kleinen Karten darunter stehen still. [Im Hochformat](concepts/spieltest-17-mobil.png) liegen sie untereinander. Bei reduzierter Bewegung steht auch die Vorschau still. Hoher Kontrast blendet die Motive aus und lässt die Auswahl über ihre Namen zu.

| Kulisse | Was sie ausmacht |
| --- | --- |
| [Fensterplatz](concepts/fensterplatz-8bit.png) | Warmes Leselicht, Regen am Fenster und die Spiegelung der Steine im Glas. |
| [Dachkonzert](concepts/dachkonzert.png) | Eine Katze sitzt neben einem kleinen Radio über den Dächern der Stadt. |
| [Minimal](concepts/spieltest-17-minimal.png) | Wenige Sterne und dunkle Pixelecken greifen die [Schlichtheit des ursprünglichen Spiels](../quality/screenshots/interface/play-1366.jpg) auf. Bei einem Levelwechsel oder einer langen Combo leuchten die Ecken kurz auf. |

Beim Wechsel der Kulisse bleiben Schrift, Anordnung, Steinfarben und Spielstand gleich. Die Musik läuft ohne Unterbrechung weiter. Die [Einstellungen für Kontrast, Farbdarstellung und Animationen](../../packages/web/src/ui/SettingsModal.tsx) gelten für alle Motive.

## Bisherige Bildstudien

### Zweite Runde

Am Fensterplatz überzeugte vor allem die Stimmung im Abteil. Das Dachkonzert lieferte die Vorlage für die gemeinsame Oberfläche. Die Bilder zeigen Entwürfe und dienen als Referenz für die Gestaltung.

| [1 · Fensterplatz](concepts/fensterplatz.png) | [2 · Dachkonzert](concepts/dachkonzert.png) | [3 · Funkfeuer](concepts/funkfeuer.png) |
| --- | --- | --- |
| [![Eine Bahn mit warmen Leselampen und verregneten Fenstern.](concepts/fensterplatz.png)](concepts/fensterplatz.png) | [![Eine Katze lauscht einem Radio. Gegenüber bilden vier Fenster ein T.](concepts/dachkonzert.png)](concepts/dachkonzert.png) | [![Ein Leuchtturm signalisiert einem Boot unter einem großen Pixelmond.](concepts/funkfeuer.png)](concepts/funkfeuer.png) |
| Die Nachtfahrt von innen. Farbige Spiegelungen am Fenster greifen die abgelegten Steine auf. | Grobe Pixelschrift, ein kleines Radio und eine Stadt, die in Steinformen antwortet. Zu dieser Idee gehört die Hörskizze. | Eine begrenzte Farbpalette und weite, ruhige Flächen. Ein Lichtsignal wandert vom Leuchtturm zum Boot. |

### Erste Runde

Die ersten Entwürfe basieren auf dem [aktuellen Spielbild](../quality/screenshots/interface/play-1366.jpg). Nachtsee und Klangspur vereinfachen die Anzeigen. Die Nachtfahrt kam mit ihrer Pixel-Art und der vollständigen Spielübersicht der gewünschten Richtung am nächsten.

| [1 · Nachtsee](concepts/nachtsee.png) | [2 · Klangspur](concepts/klangspur.png) | [3 · Nachtfahrt](concepts/nachtfahrt.png) |
| --- | --- | --- |
| [![Eine Lichtspur zieht über einen See in der Dämmerung.](concepts/nachtsee.png)](concepts/nachtsee.png) | [![Feine Linien tragen kleine Lichtpunkte neben dem Brett.](concepts/klangspur.png)](concepts/klangspur.png) | [![Warme Fenster leuchten in einer Stadt am Abend.](concepts/nachtfahrt.png)](concepts/nachtfahrt.png) |
| Jede gelöschte Reihe zieht eine Welle über das Wasser. Ein gedämpfter Klavierton klingt aus. | Die letzten Platzierungen hinterlassen Lichtpunkte. Ein weicher Synthesizer greift ihre Abfolge auf. | Mit den Leveln geht die Stadt vom Abend in die Nacht über. Ein leiser Rhythmus aus Rädern und Schienen trägt die Musik. |
| Bleibt die Welt in langen Abschnitten ohne Löschung lebendig? | Ist die eigene Handschrift hörbar, ohne dass man anfängt, auf den Takt zu warten? | Bleiben Zug und Stadt auch bei hohem Tempo im Hintergrund? |
