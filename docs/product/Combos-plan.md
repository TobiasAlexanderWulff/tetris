# M3 · Klang und Combos

**Lokal geprüft am 14. Dezember 2026** · [Roadmap](v2.0.0-plan.md#m3--klang-und-combos) · [Klangbild](Klangbild.md#combos-am-fensterplatz) · [arc42](../architecture/arc42-current.md#6-laufzeitsicht)

Der zweite Vierer bekommt einen kräftigen Anschlag und eine kurze Melodie, die hinter das laufende Thema zurücktritt. Bass, Schlagzeug und Hauptmelodie behalten ihren Pegel. Auf dem Dach sieht die Katze für einen Moment zum Himmel.

## Zwei Vierer spielen

1. Im Projektstamm `pnpm dev` starten und auf dem angezeigten Server `/src/test/combo.html` öffnen. **Start game** wählen und die Musik kurz anlaufen lassen. Das Brett wartet bei 532 Punkten.
2. Zweimal **Leertaste** drücken oder zweimal nach unten wischen. Nach der ersten Ablage stehen 1.364 Punkte und vier Reihen im HUD. Der zweite Stab steht schon richtig. Nach der zweiten Ablage erscheinen **8 Lines** und **Combo ×2** bei 2.650 Punkten. Das S ist sofort steuerbar.
3. Mit **Enter** auf dem Spielfeld oder über die Pause neu starten. Nach drei Erfolgen waren alle drei Szenen zu sehen. Bei reduzierter Bewegung und hohem Kontrast genügen Anzeige und Lichtsegmente am Rahmen.

[Die Übung](../../packages/web/src/test/combo.tsx) spielt die [lange Referenzpartie](Referenzpartien-plan.md) bis Schritt 4.495. Die beiden Hard Drops in Schritt 4.496 und 4.540 gehören dem Spieler. Dazwischen führt die Übung die 43 aufgezeichneten Schritte ohne zusätzliche Geräusche aus. Die Musik folgt beim Spielen der eigenen Zeit.

Unter `/src/test/combo.html#singles` die Seite neu laden und viermal gerade ablegen. Mit jeder Ablage ab der zweiten verändert sich der Reihenklang und ein weiteres Paar Lichter kommt hinzu. Ab ×4 zählt nur die Anzeige weiter. Eine Ablage ohne Reihe beendet die Serie. Beide Übungen lassen die Rangliste in Ruhe. Unter `/` läuft die freie Partie mit denselben Reaktionen und einer neuen Steinfolge.

| Feuerwerk | Sternschnuppen | Katzenballon |
| --- | --- | --- |
| [![Feuerwerk über der Stadt](nachweise/m3-feuerwerk.png)](nachweise/m3-feuerwerk.png) | [![Sternschnuppen im Polarlicht](nachweise/m3-sterne.png)](nachweise/m3-sterne.png) | [![Ballon über dem Dach](nachweise/m3-ballon.png)](nachweise/m3-ballon.png) |

[Ansicht im Hochformat bei 390 × 844](nachweise/m3-hochformat.png) · Die [Auswahl](../../packages/web/src/renderer/roof/Sights.ts) merkt sich die übrigen Szenen im Tab. Auch zwischen zwei Durchläufen folgen nie zwei gleiche Szenen. Jede dauert höchstens 4,95 aktive Sekunden.

## Hörvergleich

| Aufnahme aus dem Webspiel | Worauf achten? |
| --- | --- |
| [4 + 4 aus der Referenzpartie, 5 Sekunden](nachweise/m3-vier-plus-vier.mp3) | Bei 1,93 Sekunden fällt der erste Vierer, bei 2,67 der zweite. Der Anschlag bleibt für 90 ms kräftig, der Ausklang wird um bis zu 2,7 dB zurückgenommen. |
| [Ohne Steinmotive, 30 Sekunden](nachweise/m3-ohne-steinmotive.mp3) | In der Passage von 08:15 bis 08:45 bleiben Aufprall, Reihen und musikalische Antworten auf die Reihe erhalten. |
| [Mit Steinmotiven, 30 Sekunden](nachweise/m3-mit-steinmotiven.mp3) | Das Quadrat pendelt ab 1,41, 14,53 und 26,25 Sekunden leise zwischen zwei Tönen. Bleibt die Hauptmelodie auch dort leicht zu verfolgen? |

In **Settings → Sound → T & O music motifs** lassen sich die beiden Motive gemeinsam schalten. Beim [ersten Start](v2.0.0-plan.md#entscheidung-über-die-startwerte) sind sie dezent eingeschaltet. Der [Hörvergleich nach M5](Klangbild.md#zehn-minuten-im-vergleich) enthält beide Motive und die 4 + 4-Combo in derselben Passage.

[Der Hörvergleich](../../packages/web/src/test/listening.ts) berechnet die zehn Minuten mit Seed 115 in einem `OfflineAudioContext` bei 24 kHz. Die Ereignisse laufen über dieselbe Auswertung, den Audiodienst und den Adapter wie im Spiel. `renderMarathon(true)` liefert den Stereomix und die Einsatzzeiten mit 26 Steinmotiven. `renderMarathon(false)` lässt diese Stimme für T und Quadrat weg. In beiden Durchläufen gibt es genau einen besonderen Akzent bei 75,67 Sekunden. Für die Dateien wurden die Abschnitte ab Sekunde 73 und 495 um 6 dB angehoben, an den Schnittkanten 30 ms ein- und 60 ms ausgeblendet und als MP3 mit 112 kbit/s gespeichert. Beide langen Ausschnitte messen −22,5 LUFS, der kurze −20,6 LUFS. Die Pegel im Spiel bleiben unverändert.

## Herkunft und Erzeugung

Die Klänge und Pixelzeichnungen stammen aus den eigenen Studien zu [Spieltest 07](Klangbild.md#spieltest-07--sanfterer-ausklang) und [Spieltest 18](Weiterentwicklung-plan.md#spieltest-18). Die ursprünglichen Stimmen und Akkorde sind im Projekt enthalten. Die [Zeichenfunktionen](../../packages/web/src/renderer/roof/encore.ts) nutzen die vorhandene Dachkulisse. Die Spiellogik benötigt keine zusätzlichen Medien oder Dienste.

| Klang | Varianten aus den Quellfunktionen |
| --- | --- |
| [Direkte Geräusche](../../tools/dachkonzert/cues.py) | Zehn Geräusche mit je vier Akkorden. Dazu gehören die drei Stufen der Combo. |
| [Besonderer Akzent](../../tools/dachkonzert/eight.py) | Vier Akkorde mit jeweils fünf Verläufen, abhängig vom nächsten Akkordwechsel. |
| [Zweite Stimme](../../tools/dachkonzert/answers.py) | Reihe, T und Quadrat mit je vier Akkorden und zwei Verläufen für den Übergang in den nächsten Takt. |

Alle 84 Varianten wurden bei der Übernahme samplegenau mit den Einzeldateien der Studie verglichen. Der [Generator](../../tools/dachkonzert/lichtwechsel.py) schreibt Stereo mit 24 kHz und 16 Bit. Die vier größten neuen Dateien nutzen verlustfreies FLAC. Die übrigen erzeugten Klänge liegen als WAV vor. Für die erneute Erzeugung im Projektstamm wurden Python 3.14, NumPy 2.4.6, SciPy 1.18.0 und FFmpeg 8.1.4 verwendet. Der Webbuild nutzt direkt die erzeugten Dateien.

```bash
python3 -B tools/dachkonzert/lichtwechsel.py
```

## Lokale Abnahme

- `pnpm run check` prüft Lint, Typen, Tests und Build. Die [Sitzung](../../packages/web/src/game/GameSession.test.ts) reproduziert den Punktestand und den einzelnen Akzent nach dem Aufprall. [Ablagen](../../packages/web/src/game/Placement.test.ts) decken Überschreiten, Unterbrechung, weitere Vierer und den gleichzeitigen Levelwechsel ab.
- `pnpm run test:browser` prüft in [Chromium](../../packages/web/e2e/combo.e2e.ts) unter anderem zwei Aufpralle, eine besondere Belohnung, den Neustart und vier einzelne Reihen im stummen Hochformat. Das Thema startet auch dann, wenn die Datei für den zweiten Vierer noch aussteht.
- `/src/test/audio.html` prüft 13 Pegelkombinationen und misst ab dem Ladeaufruf. Alle 22 Dateien wurden geladen. Ihr Umfang sank durch FLAC von 9,86 auf 5,70 MiB. Bei einer Ausgabe mit 48 kHz belegen die dekodierten Samples 40,52 MiB. Die erzeugten Dateien bleiben nach Möglichkeit bei 24 kHz im Speicher. Die Messung erfasst weder den gesamten Tab noch temporäre Speicherbelegungen.
- In Chromium mit 390 × 844, Touch-Emulation, vierfach verlangsamter CPU und deaktiviertem Browsercache dauerte das Laden und Dekodieren vom lokalen Server 493, 430 und 437 ms. Eine Mobilfunkverbindung wurde dabei nicht simuliert.

**Offen bleiben** das Spielgefühl und die Ladezeit auf einem echten Smartphone sowie der Hörvergleich über Kopfhörer und Handylautsprecher. Die Pegelmessung beantwortet die Frage nach der gewünschten musikalischen Dichte nur teilweise.
