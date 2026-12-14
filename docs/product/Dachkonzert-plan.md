# M2 · Die zehnte Reihe im Dachkonzert

**Lokal geprüft am 13. Dezember 2026** · [Roadmap](v2.0.0-plan.md#m2--die-zehnte-reihe) · [Produktvision](Produktvision.md) · [Architektur](../architecture/arc42-current.md#6-laufzeitsicht)

In M2 spielte der freie Marathon auf dem Dach. Die Regeln, die zufällige Steinfolge, die Dialoge und das Format der Rangliste bleiben erhalten. Seit [M5](Drei-Orte-plan.md) steht die Ortswahl zur Verfügung. Für den ersten Vergleich zählt, ob man das L trotz des neuen Tempos gleich dort ablegen kann, wo man es haben möchte.

## In einem Zug ausprobieren

1. Im Projektstamm `pnpm dev` starten. Auf der von Vite ausgegebenen Adresse die Seite `/src/test/roof.html` öffnen. Unter `/` läuft die freie Partie.
2. **Start game** wählen. Das T wartet bei 2.342 Punkten, neun Reihen und Level 0. Für die Hörprobe das Thema kurz anlaufen lassen.
3. **Einmal Leertaste drücken** oder auf dem Brett schnell nach unten wischen. Bei angepasster Steuerung gilt die aktuelle Hard-Drop-Taste.
4. Das L sofort nach links schieben. Beim zweiten Durchgang auf die Katze und die vier Fenster rechts achten. Zum Wiederholen die Seite neu laden oder die Partie neu starten.

Der [Testeinstieg](../../packages/web/src/test/roof.tsx) spielt die [Aufzeichnung mit Seed 613](Referenzpartien-plan.md#prüfpunkte) bis Schritt 270 ab, bevor die Sitzung Bild und Ton abonniert. Die Schwerkraft wartet nur in der vorbereiteten Stellung. Beim ersten Wisch werden der beginnende Soft Drop und das Loslassen gemeinsam verarbeitet. Andernfalls kann der Stein vorher um ein Feld sinken und einen Punkt weniger bringen. Ab Schritt 271 gelten die normalen Eingaben und Zeitschritte. Die Probe schreibt keine Ergebnisse in die Rangliste. Sie ist kein Einstieg im Produktionsbuild.

## Bildvergleich

Die Bilder links zeigen den [Entwurf aus Spieltest 16](Gestaltung.md#dachkonzert-und-fensterplatz). Rechts läuft die vorbereitete Partie in Chromium kurz nach dem Hard Drop. Ein Klick öffnet jeweils die Originalgröße.

| Spieltest 16 | M2 im Browser |
| --- | --- |
| [![Desktopentwurf mit Katze und Fenster-T](concepts/spieltest-16-dach.png)](concepts/spieltest-16-dach.png) | [![1366 × 768 mit dem neuen L und vier hellen Fenstern](nachweise/m2-dach.png)](nachweise/m2-dach.png) |
| [![Hochformat aus der Studie](concepts/spieltest-16-mobil.png)](concepts/spieltest-16-mobil.png) | [![390 × 844 mit Katze und Radio am linken Rand](nachweise/m2-hochformat.png)](nachweise/m2-hochformat.png) |

**Auf dem Desktop** bleiben Katze, Radio und gegenüberliegendes Haus außerhalb des Bretts. Die Zellen messen bei 1366 × 768 jeweils 36 CSS-Pixel. **Im Hochformat** stehen Hold und alle fünf Vorschauen über dem Brett. Bei 390 × 844 bleiben 33 Pixel pro Zelle. Kleine, separat gezeichnete Figuren und Fenster nutzen die schmalen Ränder. Auf noch engeren Flächen entfallen Details zugunsten des Bretts.

[Während des Reihenlichts](nachweise/m2-reihenlicht.png) sieht man den Landeumriss bereits über der gelöschten Reihe. Bei [hohem Kontrast auf 375 × 667](nachweise/m2-kontrast.png) markieren ein weißer Strich und die Anzeige den Wechsel. Die Landschaft entfällt. Bei reduzierter Bewegung bleibt die Landschaft stehen.

## Herkunft und Wiederherstellung

Die neuen Grafiken, Buchstaben und Klangfolgen stammen aus den für dieses Projekt erstellten Studien. Die Grundlage war das Quellarchiv `Flow-Quellen-18.zip`. Die verwendeten Quellen liegen jetzt im Repository. Es wurden keine fremden Bilddateien, Schriftvorlagen oder Audioaufnahmen übernommen. Die neuen Dateien sind für das Spiel und seine Tests erstellt. Eine gesonderte Lizenz für die Weiterverwendung außerhalb des Projekts ist hier nicht vergeben.

| Bestandteil | Quelle und Erzeugung |
| --- | --- |
| Stadt, Dach, Katze, Radio, Fenster | [Darstellung in TypeScript](../../packages/web/src/renderer/roof/paint.ts) nach den Zeichenfunktionen aus `roof/`. Die Formen entstehen auf einer 360 Pixel hohen Fläche. Eine eigene feste Zufallsfolge verteilt Häuser und Sterne. Die Bilder oben dienen nur dem Vergleich. |
| Seidenmatte Steine und Rahmen | [Gemeinsame Facetten](../../packages/web/src/renderer/tiles.ts) für das Canvas und die [SVG-Vorschau](../../packages/web/src/ui/PiecePreview.tsx), [Farben](../../packages/web/src/renderer/colors.ts), [Rahmen](../../packages/web/src/styles/frame.css) und [Anzeige](../../packages/web/src/styles/rails.css) nach den Pixelstudien. |
| Fensterlicht | [Buchstabenraster](../../tools/dachkonzert/letters.py) aus `pixel/letters.py`. FontTools erzeugt aus den Konturen die lokale [TrueType-Schrift](../../packages/web/public/fonts/Fensterlicht.ttf). |
| B · Lichtwechsel | [Arrangement](../../tools/dachkonzert/lichtwechsel.py) und [Klangerzeugung](../../tools/dachkonzert/voices.py) nach `stems.py`, `voices.py` und `colors.py`. Bei 128 Schlägen pro Minute läuft das Thema acht Takte. Bass, Akkorde, Schlagzeug und Melodie bilden eine 15 Sekunden lange Schleife. Die 7,5 Sekunden lange zweite Stimme folgt derselben Akkordfolge und erklingt für drei Takte. |
| Aufprall und Levelton | [Klänge](../../tools/dachkonzert/cues.py) nach `cues.py`. Jede Datei enthält vier gleich lange Abschnitte für c-Moll, As-Dur, f-Moll und G-Dur. Der [Adapter](../../packages/web/src/audio/WebAudioAdapter.ts) spielt sofort den passenden Abschnitt. Der Regler für Effekte steuert diese Töne, der Musikregler das Thema und die zweite Stimme. |

Für den normalen Build genügen die erzeugten Dateien. Seit [M3](Combos-plan.md#herkunft-und-erzeugung) benötigt der Tonexport zusätzlich FFmpeg. Die folgenden Befehle erzeugen Schrift und Töne im Projektstamm neu. Lokal verwendet wurden Python 3.14, FontTools 4.63.0, NumPy 2.4.6 und SciPy 1.18.0.

```bash
uv run --no-project --python 3.14 --with fonttools==4.63.0 python -B tools/dachkonzert/letters.py
uv run --no-project --python 3.14 --with numpy==2.4.6 --with scipy==1.18.0 python -B tools/dachkonzert/lichtwechsel.py
```

In M2 schrieb der Tonexport Stereo-PCM mit 24 kHz und 16 Bit nach `packages/web/public/audio/`. [Das Manifest](../../packages/web/src/audio/manifest.ts) lud damals `music/lichtwechsel.wav`, `music/level_answer.wav`, `sfx/hard_drop.wav` und `sfx/level_up.wav`. In M2 verwendeten die übrigen Geräusche und die Menümusik die bisherigen Ogg-Dateien. Die [ältere Musikprüfung](../quality/Music-export.md) betrifft den früheren Export.

## Lokale Abnahme

| Prüfung | Beobachtung |
| --- | --- |
| `pnpm run check` | Lint, Typprüfung, 54 Kerntests, 245 Webtests und beide Builds bestanden. Die [Sitzung](../../packages/web/src/game/GameSession.test.ts) liefert nach Schritt 271 genau 2.474 Punkte, zehn Reihen und Level 1. Das L bewegt sich im unmittelbar folgenden Schritt nach links. Auch die lange Referenzpartie behält alle Prüfpunkte. |
| `pnpm run test:browser` | Acht Tests am Produktionsbuild und zwei [Tests der vorbereiteten Szene](../../packages/web/e2e/roof.e2e.ts) bestanden. Die Touch-Emulation erreicht mit einem Wisch auch stumm und bei hohem Kontrast den exakten Spielstand. Der Neustart der Probe zeigt wieder neun Reihen ohne neuen Rekord. |
| [Reihenlicht](../../packages/web/src/effects/Effects.test.ts) | Ein bis vier Reihen leuchten türkis, violett, rosa oder gold. Der unterste Streifen beginnt. Die übrigen folgen mit je 15 ms Abstand. Auch getrennte Reihen, die oberste sichtbare Reihe, der versteckte Puffer und ruhige Markierungen sind geprüft. |
| [Fenster](../../packages/web/src/renderer/roof/response.test.ts) und [Ton](../../packages/web/src/audio/WebAudioAdapter.test.ts) | Die Fenster folgen im Abstand eines halben Schlags. Ohne Musik setzt das erste nach 340 ms ein. Die Pause hält die Dachansicht an. Das Stummschalten beendet eine ausstehende Stimme. In Chromium bestand `/src/test/audio.html` die Pegelprüfung und dekodierte 15 von 15 Dateien mit 31,60 MiB Sampledaten bei 48 kHz. |
| Vergleich mit Spieltest 18 | Schrift und zweite Stimme stimmen byteweise überein. Alle acht Varianten von Aufprall und Levelton stimmen nach Ergänzung der Stille am Ende samplegenau überein. Das Thema mischt die Begleitspuren vor der abschließenden Rundung. |

**Offen bleiben** das Spielgefühl auf einem echten Smartphone und der Hörvergleich mit Kopfhörern und Handylautsprecher. Die weiteren musikalischen Antworten und besonderen Combos sind in [M3](Combos-plan.md) dokumentiert. Die Menüs und vier Musikspuren sind in [M4](Partie-plan.md) dokumentiert.
