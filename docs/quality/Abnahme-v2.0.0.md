# M6 · Technische und gestalterische Abnahme für v2.0.0

**14. Dezember 2026 · Für v2.0.0 freigegeben** · [Roadmap](../product/v2.0.0-plan.md#m6--abnahme-und-veröffentlichung) · [Produktvision](../product/Produktvision.md) · [arc42](../architecture/arc42-current.md)

Die lokale Prüfung hat zwei Fehler aufgedeckt. Der Vorgänger entfernte beim Rückwechsel die Wahl von Ort und Steinmotiven. Im kurzen Querformat verschwand der eigene Rang teilweise hinter dem unteren Rand der Liste. Beide Fehler sind korrigiert und im Browser nachgeprüft.

**Die Abnahme ist abgeschlossen.** Die Rückmeldungen zum [Smartphone-Test](#smartphone-test) und zum [Hörvergleich](#hörvergleich) waren positiv. Root, Core und Web tragen die Version `2.0.0`.

## Geprüfter Stand

| Merkmal | Nachweis |
| --- | --- |
| Referenz | `f01be3e16a547f4502f99656f20f4f113d343d5b`, aus dem Git-Archiv separat mit derselben Vite-Version gebaut |
| Kandidat | M1 bis M6 auf `dev`, Commit [`d8258fcd9b8f89990dc05f11d4dc63f25c4c69a1`](https://github.com/TobiasAlexanderWulff/tetris/commit/d8258fcd9b8f89990dc05f11d4dc63f25c4c69a1). |
| Web-Build | `index-B-larws-.js` und `index-Df4zpuLw.css`. SHA-256 der sortierten Dateiprüfsummen unter `packages/web/dist` ist `5b7c7279e68195653a3a2c0dc1c9a953c41ad86995784441ba08e2b21c64b863`. |
| Lokale Umgebung | Linux x86-64, Ryzen 7 7800X3D, Node.js 24.22.3, Vite 5.4.20 und Chromium 160.0.8195.19 im Headless-Betrieb |
| `pnpm run check` | Lint, Typprüfung, 54 Core-Tests, 294 Web-Tests und beide Builds bestanden |
| `pnpm run test:browser` | 24 Tests bestanden. Dazu gehören die zwei neuen [Prüfungen zur Rangliste](../../packages/web/e2e/highscores.e2e.ts) und [Wischen mit direktem Antippen](../../packages/web/e2e/places.e2e.ts). |
| Abgrenzung | Der mit `write: false` erneut berechnete Vite-Chunk war bytegleich mit dem ausgelieferten JavaScript. Keines der 145 enthaltenen Module stammte aus Tests oder Übungseinstiegen. Die 40 Dateien im Web-Build enthalten nur eine HTML-Startseite. |

**Reproduzierbarkeit.** Eine frische Kopie aus `git archive d8258fc` erhielt mit `pnpm install --offline --frozen-lockfile` alle 436 Pakete aus dem lokalen Cache von pnpm 12.14.0. Der Projektcheck, alle 24 Browsertests und die drei [Server-Tests für den Release-Spieltest](../../tools/release-playtest/preview.test.mjs) bestanden. Die Web- und Core-Ausgaben waren bytegleich mit den lokal geprüften Dateien. Die [Testdaten](../../packages/core/test/helpers/reference.ts) benötigen [die kurze](../product/referenzen/levelwechsel-613.json) und [die lange Eingabefolge](../product/referenzen/langzeit-115.json) im Dokumentationsordner. In einer Kopie nur der Pakete scheitert die Typprüfung ohne diese Dateien.

Seit dem Ausgangsstand verbindet der Marathon die drei wählbaren Orte, seidenmatte Steine und das Reihenlicht mit musikalischen Antworten. Die Pause verdeckt das Brett. Die Stadt im Ergebnis übernimmt die zehn Spaltenhöhen. [Dachkonzert und dezente Steinmotive](../product/Produktvision.md#beim-ersten-start) gelten beim ersten Start. Die zwei [Referenzpartien](../product/Referenzpartien-plan.md#prüfpunkte) behalten an allen drei Orten ihre sieben Prüfpunkte, einschließlich 2.474 Punkten nach Reihe zehn und 19.266 Punkten bei 92 Reihen.

## GitHub Actions

[CI-Lauf #39](https://github.com/TobiasAlexanderWulff/tetris/actions/runs/49391667824) für `d8258fc` auf `dev` lief mit Node.js 20.20.2 und pnpm 12.14.0. Nach `pnpm install --frozen-lockfile` liefen Lint, Typprüfung, 54 Core-Tests, 294 Web-Tests, beide Produktionsbuilds und alle 24 Chromium-Tests erfolgreich durch.

Im [Build-Protokoll](https://github.com/TobiasAlexanderWulff/tetris/actions/runs/49391667824/job/152017246624) steht unter **Record web build checksum** der vollständige Commit neben der SHA-256-Prüfsumme. Sie stimmt mit dem [lokal geprüften Web-Build](#geprüfter-stand) und dem [Release-Spieltest](Release-Spieltest.md) überein. Der [Workflow](../../.github/workflows/ci.yml) protokolliert die Prüfsumme bei jedem Build. Der Vergleich mit dem Spieltest erfolgte bei der Abnahme.

**Wartungshinweis.** GitHub führte `actions/checkout@v4`, `actions/setup-node@v4`, `actions/cache@v4` und `pnpm/action-setup@v4` unter Node.js 24 aus, obwohl diese Actions Node.js 20 angeben. Die Warnung betrifft die Laufzeit der Actions. Die Projektbefehle liefen wie konfiguriert unter Node.js 20.

## Eine freie Partie

Eine zufällige Partie lief in der Produktionsvorschau bei 1366 × 768 mit Tastatureingaben in Echtzeit. Der Test wechselte zweimal in der Pause den Ort. Nach jeder Rückkehr blieb der Punktestand gleich und die nächste Eingabe erreichte das Brett. Am Ende erschien genau ein neuer Eintrag. **Play Again** setzte die Punkte auf null zurück.

| Dachkonzert | Fensterplatz | Minimal | Ergebnis |
| --- | --- | --- | --- |
| [![Start auf dem Dach](screenshots/m6/long-5.png)](screenshots/m6/long-5.png) | [![Nach dem ersten Wechsel](screenshots/m6/long-12.png)](screenshots/m6/long-12.png) | [![Nach dem zweiten Wechsel](screenshots/m6/long-16.png)](screenshots/m6/long-16.png) | [![230 Punkte in 02:57](screenshots/m6/long-end.png)](screenshots/m6/long-end.png) |

Die externe Uhr maß 184,232 Sekunden einschließlich 7,005 Sekunden Pause. Gespeichert wurden 177,154 Sekunden aktive Zeit. Die Abweichung von 73 ms liegt innerhalb des Beobachtungsintervalls am Spielende. In dieser Partie wurden keine Reihen gelöscht. Für Reihen, Levelwechsel und Combos ergänzen die [zehnte Reihe](../product/Drei-Orte-plan.md#bildvergleich) und [zwei Vierer](../product/Combos-plan.md#zwei-vierer-spielen) den freien Lauf.

## Gestaltung und Bedienung

Je 16 Zustände in sechs Konfigurationen ergaben 96 Bildschirmaufnahmen. Geprüft wurden Start, vier Einstellungsseiten, fünf Hilfeseiten, Partie, Pause, Neustartbestätigung, Ergebnis, Rangliste und erneuter Besuch. In keiner Konfiguration musste die Seite horizontal scrollen. Die innere Fläche langer Hilfeseiten lässt sich im Querformat vertikal scrollen.

| Fenster in CSS-Pixeln | Eingabe und Beobachtung |
| --- | --- |
| 1366 × 768 | Maus und Tastatur. Die [Pause](screenshots/m6/1366-mouse-pause.png) sitzt über dem Brett. Auch hinter Hilfe und Einstellungen bleiben Hold und Vorschau verdeckt. |
| 390 × 844 | Mit und ohne Touch-Emulation. Im [Spiel](screenshots/m6/390-touch-round.png) sitzen Punkte, Hold und Vorschau über dem Raster. In [Sound](screenshots/m6/390-touch-Settings-SOUND.png) bleiben die Pegel und der Motivschalter gemeinsam sichtbar. |
| 375 × 667 | Touch-Emulation. Der [Gestenhinweis](screenshots/m6/375-touch-start.png) steht über dem Startbild. Die [Tastenhilfe](screenshots/m6/375-touch-Help-KEYS.png) unterscheidet deaktivierte und belegte Aktionen. |
| 844 × 390 | Touch-Emulation. [Seitliche Anzeigen](screenshots/m6/844-touch-round.png) halten alle zwanzig Reihen und den unteren Rand frei. |
| 568 × 320 | Touch-Emulation. In der [Hilfe](screenshots/m6/568-touch-Help-TOUCH.png) bleiben Reiter und Zurück erreichbar. Die volle Rangliste wurde zusätzlich mit zwölf historischen Einträgen geprüft. |

Die [Layouttests](../../packages/web/e2e/board.ts) messen die Außenkanten und kontrollieren die belegten Zellen in den letzten beiden Reihen. Weitere Durchläufe prüfen hohe Pixeldichte, alternative Farben, hohen Kontrast, reduzierte Bewegung und die Rückkehr des Fokus. Die Angaben in [Hilfe](../../packages/web/src/ui/HelpModal.tsx) und [README](../../README.md#controls-and-navigation) wurden mit den Standardtasten und Gesten abgeglichen.

## Profil und Rangliste

**Korrektur 1 · Profil beim Rückwechsel.** Im selben isolierten Browserprofil und unter derselben Adresse wechselte die ausgelieferte Fassung vom Vorgänger zu M6, zurück zum Vorgänger und erneut zu M6. Nach der Wahl von Fensterplatz und ausgeschalteten Motiven schrieb der Vorgänger sein älteres Einstellungsformat zurück. Zuvor startete M6 danach wieder auf dem Dach mit Motiven.

Die [Kompatibilitätskopie](../../packages/web/src/state/returnPreferences.ts) ergänzt beim erneuten Öffnen ausschließlich fehlende Werte für Ort und Motive. Nach dem Wiederholungstest stimmten Fensterplatz, ausgeschaltete Motive, Tasten, Lautstärke, Gestenhinweis und alle 13 Ranglisteneinträge. Die [Tests](../../packages/web/src/state/returnPreferences.test.ts) berücksichtigen Änderungen im alten Client, gelöschte Profile sowie defekte oder nicht beschreibbare Zusatzdaten. Bei blockiertem Speicher ist eine dauerhafte Wiederherstellung nicht gewährleistet.

**Korrektur 2 · Rang im Querformat.** Bei 568 × 320 endete der sichtbare Teil der Tabelle mitten in der Rangmeldung. Der [Ergebnisdialog](../../packages/web/src/ui/menus/Summary.tsx) nennt einen Platz außerhalb der Top 10 jetzt direkt unter der Überschrift. Alle zehn Zeilen und die Schaltfläche bleiben sichtbar. [Ansicht im Hochformat](screenshots/m6/rang-hoch.png)

| Vorher | Nachher |
| --- | --- |
| ![Rang 13 ist am unteren Rand angeschnitten](screenshots/m6/rang-vorher.png) | ![Rang 13 ist über den zehn Einträgen sichtbar](screenshots/m6/rang-nachher.png) |

**Import und Export.** Zwei historische Einträge mit je 99.231 Punkten standen in der Reihenfolge 12:20 vor 12:29. Alle zwölf alten Einträge behielten ihre exakten Millisekunden. Der Browsertest verwendete den manuellen Export mit gesperrter Zwischenablage. Ungültiges JSON und Abbrechen der letzten Ersetzungsfrage ließen den Speicher bytegleich. Zusammenführen ergänzte eine neue ID genau einmal. Bestätigtes Ersetzen mit dem Export stellte die ursprünglichen zwölf Einträge auch nach dem Neuladen wieder her.

## Klang und Leistung

| Lokale Messung | Vorgänger | M6 |
| --- | ---: | ---: |
| Dateien im Web-Build, unkomprimiert | 1.916.935 Byte | 8.538.192 Byte |
| Erster Fokus auf Start, Median ab Navigation | 30 ms | 41 ms |
| Erste Musikschleife angefordert, Median ab Mausklick | 423 ms | 53,1 ms |
| Vom Spiel abgerufene Audiodateien | 14 · 1,59 MiB | 20 · 4,82 MiB |
| Dekodierte Samples bei 48 kHz Ausgabe | [44,27 MiB](Sound-plan.md#3-abnahme-und-offene-hörprobe) | 23,86 MiB |
| Bildabstand, Median und 95. Perzentil | 16,7 ms / 16,7 ms | 16,7 ms / 16,7 ms |
| Bildabstände über 25 ms | 0 von 905 | 0 von 905 |

Der größere Download bleibt vor allem für mobile Verbindungen relevant. Der [Audiolader](../../packages/web/src/audio/buffers.ts) gibt die Grundmusik frei, sobald ihre vier Spuren bereit sind. Die generierten Klangbänke bleiben bei 24 kHz. Die [stumme Pegelprüfung](Sound-plan.md#messung-wiederholen) dekodierte alle 20 Dateien. Alle 13 Schritte bestanden einschließlich Master null, Mute und getrennter Musik- und Effektregelung. Der ältere Speicherwert stammt aus dem damaligen Messprotokoll.

Im freien Lauf starteten alle vier Schleifen zum selben Zeitpunkt auf der Audio-Uhr. Die beiden Pausen, Ortswechsel und der Neustart lösten keinen zweiten Satz Schleifen aus. Das [Klangmaterial](../product/Partie-plan.md#musik-und-hörprobe) und die [Steinmotive](../product/Klangbild.md#zehn-minuten-im-vergleich) lassen sich getrennt nachhören.

### Messung wiederholen

Zwei Produktionsvorschauen auf `127.0.0.1` starten, beispielsweise den alten Build auf Port 5191 und den neuen auf Port 5190. Im Projektstamm den [Vergleich](../../packages/web/e2e/measure.mjs) ausführen. Die zweite Zeile bildet die Prüfsumme des aktuellen Web-Builds unter Linux.

```bash
node packages/web/e2e/measure.mjs 5191 5190
(cd packages/web/dist && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum | sha256sum)
```

Die Messung verwendet fünf frische Browserprofile pro Build in wechselnder Reihenfolge bei 1366 × 768 und einfacher Pixeldichte. Sie erfasst je drei Sekunden `requestAnimationFrame` während derselben acht Tasteneingaben mit zufälliger Steinfolge. Der Start erfolgt per Mausklick, weil beim ersten Enter im Vorgänger kein Musikstart registriert wurde. Erfasst wird der Aufruf von `AudioBufferSourceNode.start`. Die Zeit bis zum hörbaren Signal und die Bildausgabe auf einem konkreten Display bleiben geräteabhängig.

## Smartphone-Test

Am 14. Dezember 2026 kam die Rückmeldung zum Test auf einem echten Smartphone. Die Darstellung gefiel. Modell, Browser und Einzelergebnisse zu den Gesten und Ausrichtungen wurden nicht angegeben. Der [Leitfaden](Release-Spieltest.md#eine-partie-und-zwei-hörproben) beschreibt den Ablauf für eine Wiederholung.

## Hörvergleich

Am 14. Dezember 2026 fiel der persönliche Hörvergleich insgesamt positiv aus. Die [Hörproben](Release-Spieltest.md#eine-partie-und-zwei-hörproben) zeigen die Steinmotive und die 4 + 4-Combo sowie die Übergänge bei Pause, Fortsetzen und Spielende. Die Rückmeldung gilt für den Gesamteindruck. Einzelbewertungen für Handylautsprecher und Kopfhörer liegen nicht vor.

## Freigabe

Das [Release v2.0.0](https://github.com/TobiasAlexanderWulff/tetris/releases/tag/v2.0.0) bündelt die [Änderungen](../../CHANGELOG.md) und den Web-Build. Zwischen dem Spieltest und der Freigabe änderten sich nur Paketversionen und Dokumentation. Der Tag `v2.0.0` verweist auf den Release-Commit. Die [CI-Läufe auf `main`](https://github.com/TobiasAlexanderWulff/tetris/actions/workflows/ci.yml?query=branch%3Amain) weisen den Commit und die Prüfsumme aus.

Zur Kontrolle des Downloads `sha256sum -c tetris-v2.0.0-web.zip.sha256` im Ordner mit beiden Dateien ausführen. Die Prüfsumme der ZIP-Datei gilt für das Archiv. Die [M6-Prüfsumme](#geprüfter-stand) bezieht sich auf die entpackten Dateien.
