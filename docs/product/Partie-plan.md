# M4 · Eine ganze Partie

[Roadmap](v2.0.0-plan.md#m4--eine-ganze-partie) · [Klangbild](Klangbild.md) · [Architektur](../architecture/arc42-current.md)

## Schritte

1. Die Abendfahrt aus Spieltest 12b auf das bestehende Dach setzen. Auswahl, Fokus und Aktivierung für alle drei Menüs gemeinsam behandeln.
2. Pause und Unterseiten aus Spieltest 11 und 15 in die Dialoge übertragen. Verdecktes Brett, Rückkehr zum Auslöser, aktuelle Belegung und Datenverwaltung prüfen.
3. Am Ende die zehn Spaltenhöhen und den aktiven Zeitwert sichern. Aus dem Ergebnis genau einmal die kleine Stadt, die Platzierung und das Rekordmotiv ableiten.
4. Musik und Menütöne aus den Studien an die Web-Audio-Uhr binden. Pausieren und Fortsetzen erhalten den Takt.
5. Die Wege über Start, Pause, Hilfe, Rangliste und nächste Partie mit Tastatur, Maus und Touch prüfen. Die Übungseinstiege aus M2 und M3 bleiben außerhalb der Rangliste.

## Vom ersten Tastendruck zur nächsten Runde

[Abendfahrt](nachweise/m4-abendfahrt.png) · [Einstellungen](nachweise/m4-einstellungen.png) · [Hilfe im Hochformat](nachweise/m4-hilfe.png) · [Pause](nachweise/m4-pause.png) · [Kleine Stadt](nachweise/m4-stadt.png) · [Ergebnis bei 568 × 320](nachweise/m4-querformat.png)

Die [Abendfahrt](../../packages/web/src/renderer/arrival/Arrival.tsx) greift den Entwurf aus [Spieltest 12b](Weiterentwicklung-plan.md#spieltest-12b) auf. Bei einer anderen Auswahl wechselt das Sternbild. Pfeiltasten wechseln den Fokus sofort. Die Maus wählt nach 60 ms über einem Eintrag. Ein Tipp verwendet die normale Aktivierung des Knopfs. Der Gestenhinweis beim ersten Start verlangt keine eigene Bestätigung.

**Start Game** startet die aktive Uhr. **Escape** hält die Partie an. Der [Pausendialog](../../packages/web/src/ui/PauseOverlay.tsx) wählt **Resume** vor. Brett, Werte, Hold und Vorschau bleiben auch hinter **Settings**, **Help** und den Dialogen der Rangliste unsichtbar. Escape führt jeweils eine Ebene zurück. **Restart** fragt nach und wählt zunächst **Cancel**. Die Reiter unter **Help** zeigen Beispiele und die aktuelle Belegung aus **Settings → Input → Keyboard**.

Beim letzten Zug sichert die [Sitzung](../../packages/web/src/game/GameSession.ts) die Höhen der zehn sichtbaren Spalten. Je vier Zellen ergeben ungefähr ein Stockwerk der [Stadt](../../packages/web/src/renderer/arrival/City.tsx). Eine leere Spalte bleibt frei. Die Fenster gehen nacheinander an. Bei reduzierter Bewegung ist das Bild sofort vollständig. **Highscores** markiert die Partie anhand ihrer ID. Zurück führt zum selben Ergebnis. **Play Again** startet direkt neu. **Main Menu** oder Escape am Ergebnis führt zum Titel.

## Musik und Hörprobe

[Die Übergänge anhören · 19 Sekunden](nachweise/m4-partie.mp3)

| Ab Sekunde | In der Hörprobe |
| --- | --- |
| 0 | Zwei Schritte durch das Menü |
| 2,5 | Start, Drehung und eine Reihe mit kurzer Antwort |
| 7 | Die Trommeln verklingen und die ruhigere Stimme übernimmt. |
| 10,5 | Der Rhythmus setzt an der laufenden Taktposition wieder ein. |
| 15,1 | Der letzte Aufprall und die höhere Antwort für einen persönlichen Rekord |

Die Hörprobe spielt eine festgelegte Folge mit dem [Web-Audio-Adapter](../../packages/web/src/audio/WebAudioAdapter.ts) offline bei 24 kHz. Sie verdichtet die Übergänge einer Partie. Für die MP3 wurden beide Kanäle gemeinsam um 6 dB angehoben und die Schnittkanten ein- und ausgeblendet. Die Lautstärke im Spiel bleibt gleich.

Der [Generator](../../tools/dachkonzert/lichtwechsel.py) schreibt Begleitung, Schlagzeug, Melodie und [ruhige Stimme](../../tools/dachkonzert/nocturne.py) als vier verlustfreie FLAC-Dateien mit 24 kHz und 16 Bit. Alle vier stimmen nach dem Dekodieren samplegenau mit den Einzelspuren aus [Spieltest 18](Weiterentwicklung-plan.md#spieltest-18) überein. Mit den [Werkzeugen aus M3](Combos-plan.md#herkunft-und-erzeugung) lassen sie sich im Projektstamm erneut erzeugen.

```bash
python3 -B tools/dachkonzert/lichtwechsel.py
```

Der [Mix](../../packages/web/src/audio/Score.ts) ändert die vier Lautstärken auf derselben Web-Audio-Uhr. Die [Menütöne](../../packages/web/src/audio/notes.ts) richten sich nach dem laufenden Akkord und liegen auf dem Effektkanal. Der erste Tastendruck oder Kontakt gibt den Ton frei. Reine Mausbewegungen davor bleiben still. Der Schluss liegt auf dem Musikkanal. Beim Wechsel in die nächste Partie entfällt ein noch ausstehender Einsatz.

## Lokale Abnahme

Am 14. Dezember 2026 liefen `pnpm run check` und `pnpm run test:browser` mit 54 Kerntests, 262 Webtests und 16 Chromium-Tests erfolgreich durch. Der [reguläre Marathon](../../packages/web/e2e/flow.e2e.ts) läuft ohne Testtasten. Die Übungsseiten bleiben separat.

- Die Tastaturfolge hält den Soft Drop bis zur Pause, öffnet die Hilfe, kehrt über zwei Ebenen zurück und prüft das Loslassen. Start, Pause, Ergebnis und neue Runde verwenden dieselben vier laufenden Musikquellen.
- Mit der Maus und mit emulierten Wischgesten bei 390 × 844 und 568 × 320 läuft die Partie bis zum letzten Stein. Chromium ließ nach einem schnellen Wisch teilweise den ersten Klick aus. Die [Erkennung](../../packages/web/src/ui/menus/watchTap.ts) wartet 80 ms auf den nativen Klick und ergänzt ihn nur für einen neuen, abgeschlossenen Tipp auf dieselbe Aktion. [Tests](../../packages/web/src/ui/menus/watchTap.test.ts) prüfen verspätete Klicks, abgebrochene Gesten und den Dialogwechsel.
- Die [Tests der Rangliste](../../packages/web/src/ui/GameCanvas.highscore.test.tsx) prüfen unter anderem zwölf aktive Sekunden bei fünf Sekunden Pause, einen neuen Seed-Aufruf und den Erhalt beschädigter Daten. Bei einem Schreibfehler bleiben Endstand und Hinweis sichtbar.
- Die [Audiotests](../../packages/web/src/audio/WebAudioAdapter.test.ts) prüfen, dass Pause und direkter Neustart ausstehende Antworten abbrechen. Die [Pegelprüfung](../../packages/web/src/test/audioProbe.ts) bestätigte alle 13 Einstellungen. Bei 48 kHz Ausgabe lud Chromium 20 von 20 Dateien mit insgesamt 4,82 MiB. Die dekodierten Samples belegen 23,86 MiB ohne Knoten und zur Laufzeit erzeugte Töne.

Die mobile Prüfung verwendet Chromium mit Touch-Emulation. Spielgefühl auf einem echten Smartphone und subjektiver Hörvergleich im laufenden Spiel bleiben offen. Die Auswahl der drei Orte gehört zu [M5](v2.0.0-plan.md#m5--drei-orte).
