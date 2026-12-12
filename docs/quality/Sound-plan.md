# Lautstärke und Klanggestaltung

**Arbeitspaket 3 · am 12. Dezember 2026 lokal umgesetzt und technisch geprüft** · [Ausgangsbefund zu 1f317df](Review-1f317df.md) · [Prüfliste](README.md)

## 1. Lautstärke und Stummschaltung

Bei Master 0 blieb die Musik hörbar. Nach dem Aufheben von Mute konnte selbst bei 25 % der volle Pegel anliegen. Der [Web-Audio-Adapter](../../packages/web/src/audio/WebAudioAdapter.ts) las den momentanen Pegel zurück und ersetzte eine Null durch eine Eins. Beim schnellen Verstellen konnte der gelesene Wert außerdem noch zur vorherigen Einstellung gehören.

Der Adapter speichert jetzt die drei gewählten Lautstärken getrennt von Mute. Die wirksame Master-Verstärkung ist bei Mute null, sonst gilt der gewählte Wert. Das gilt auch beim ersten Öffnen des Audiokontexts und bei Änderungen während der Stummschaltung. Eine Rampe über 20 ms führt zum neuen Pegel. Unveränderte Einstellungen lassen die Rampe weiterlaufen.

### Messung wiederholen

1. Im Projektstamm `pnpm dev` starten. An die angezeigte lokale Adresse den Pfad `/src/test/audio.html` anhängen.
2. Die [Prüfseite](../../packages/web/src/test/audio.html) rendert ohne Tonausgabe in zwei Stereo-Kontexten mit jeweils 48 kHz. Die [Messung](../../packages/web/src/test/audioProbe.ts) verwendet den [AudioProvider](../../packages/web/src/audio/AudioProvider.tsx) für die Reihenfolge der Einstellungen, den echten Service und den Adapter. Im ersten Durchlauf ersetzt sie die dekodierten Aufnahmen durch zwei konstante Signale mit Amplitude 0,5. Musik liegt links, Effekte rechts. Der zweite Durchlauf lädt das Manifest und spielt `theme_main`.
3. Alle 200 ms wechseln die Einstellungen. Pro Schritt zählt das Maximum des absoluten Samplewerts zwischen 50 und 180 ms nach dem Wechsel. Erwartet werden 13 Häkchen und alle Dateien aus dem Manifest. Die Seite läuft nur über den Entwicklungsserver. Sie ist vom Produktionsbuild und von `pnpm run check` getrennt.

**Ergebnis im integrierten Browser** · Vor der Korrektur wichen fünf von 13 Schritten ab. Danach bestanden [alle 13 Messungen](screenshots/audio-check.jpg). Die Tabelle zeigt die betroffenen Schritte und den Vergleich bei voller Lautstärke. Musik stand auf 60 %, Effekte auf 90 %.

| Zeit | Master bei inaktivem Mute | Musik vorher → nachher | Effekte vorher → nachher | Spielmusik links vorher → nachher |
| --- | --- | ---: | ---: | ---: |
| 0,2 s | Von 80 % auf 0 % | 0,24000 → 0 | 0,36000 → 0 | 0,04641 → 0 |
| 0,6 s | Mute aufheben bei 25 % | 0,30000 → 0,07500 | 0,45000 → 0,11250 | 0,05572 → 0,01393 |
| 0,8 s | Zurück auf 80 % | 0,30000 → 0,24000 | 0,45000 → 0,36000 | 0,05556 → 0,04445 |
| 1,0 s | Referenz bei 100 % | 0,30000 → 0,30000 | 0,45000 → 0,45000 | 0,06001 → 0,06001 |
| 1,6 s | Während Mute auf 40 % gestellt, dann Mute aufgehoben | 0,30000 → 0,12000 | 0,45000 → 0,18000 | 0,05557 → 0,02223 |
| 2,0 s | Mute aufheben bei 0 % | 0,30000 → 0 | 0,45000 → 0 | 0,05498 → 0 |

Nur die konstanten Signale eignen sich für den Vergleich verschiedener Zeitpunkte. Bei 25 % beträgt ihre Amplitude jeweils ein Viertel der Referenz. Die letzte Spalte zeigt für jede Zeile denselben Musikausschnitt vor und nach der Korrektur.

## 2. Rückmeldungen im Spiel

Die [Engine](../../packages/core/src/game/engine.ts) meldet bei `Locked` den Grund und bei `PieceSpawned` die Herkunft aus Hold. Die [Zuordnung der Geräusche](../../packages/web/src/audio/events.ts) bleibt in der Web-App. Die Spielregeln bleiben unverändert.

- **Hard Drop** löst genau einen Aufprall aus, auch direkt am Boden. Das automatische Einrasten behält den leiseren Lock-Ton.
- **Hold** erklingt erst, wenn der Ersatzstein erschienen ist. Ein zweiter, gesperrter Versuch und ein blockierter Einstieg bleiben ohne Hold-Ton.
- **Eine bis drei Reihen** behalten das gewohnte Geräusch. Bei vier Reihen begleitet es den besonderen Akzent mit 40 % seiner bisherigen Amplitude.
- **Musik** folgt der Spielphase in [GameCanvas](../../packages/web/src/ui/GameCanvas.tsx). Start, Pause, Fortsetzen, Spielende und Neustart fordern je einen Wechsel zwischen Spiel- und Menümusik an. Einstellungen und Hilfe starten keinen weiteren Titel. Während die Dateien laden, merkt sich der [AudioService](../../packages/web/src/audio/AudioService.ts) die letzte Anforderung. Stoppen verwirft sie.

### Wahl der Pegel

Für den Vergleich wurden die Mono-Effekte aus dem [Manifest](../../packages/web/src/audio/manifest.ts) mit FFmpeg auf 48 kHz dekodiert, ab demselben Sample addiert und mit Master 0,8 und Effektlautstärke 0,9 multipliziert. Der Spitzenwert umfasst den gesamten Impuls. Der Effektivwert (RMS) bezieht sich auf die ersten 150 ms einschließlich etwaiger Stille. Beide Werte sind linear und ohne Musik gemessen.

| Variante | Spitze | RMS |
| --- | ---: | ---: |
| Hard Drop 0,90 und Lock 0,70 wie zuvor | 0,17805 | 0,03956 |
| Hard Drop 0,90 und Lock 0,14 | 0,17089 | 0,03448 |
| Hard Drop 0,90 allein | 0,17678 | 0,03422 |
| **Hard Drop 0,75 allein** | **0,14731** | **0,02852** |
| Automatisches Einrasten | 0,03603 | 0,01951 |
| Hold | 0,03335 | 0,01364 |
| Reguläre Reihenlöschung | 0,12493 | 0,03952 |
| Vier Reihen mit Hard Drop, bisher | 0,34714 | 0,06846 |
| **Vier Reihen mit Hard Drop, jetzt** | **0,25727** | **0,05107** |

Der leisere zusätzliche Lock-Ton änderte den Effektivwert gegenüber dem einzelnen Aufprall kaum. Ein einziger Impuls mit Faktor 0,75 lässt mehr Abstand zur Reihenlöschung. Diese Gewichtung ist eine gestalterische Entscheidung. Wie klar die Unterschiede im Spiel zu hören sind, bleibt Teil der Hörprobe.

## 3. Abnahme und offene Hörprobe

`pnpm run check` bestand mit Lint, Typprüfung, 26 Core-Tests, 203 Web-Tests und beiden Builds. Die [Engine-Tests](../../packages/core/test/placement_events.test.ts) und [Ereignistests](../../packages/web/src/audio/events.test.ts) prüfen, wann ein Geräusch entstehen darf. [Adapter](../../packages/web/src/audio/WebAudioAdapter.test.ts), [Service](../../packages/web/src/audio/AudioService.test.ts) und [Navigation](../../packages/web/src/ui/GameCanvas.navigation.test.tsx) prüfen die Pegelsteuerung, den verzögerten Start und die Anzahl der Musikwechsel. Im Spiel blieb der während Mute gewählte Master-Wert von 25 % nach dem Fortsetzen und erneuten Öffnen der Einstellungen erhalten.

**Speicherbedarf.** Der Browser dekodierte alle 14 Ogg-Dateien. Die zwei Musikstücke laufen jeweils knapp 60 Sekunden in Stereo bei 192 kHz. Die zwölf Effekte sind mono mit 44,1 kHz. Bei 48 kHz belegen die dekodierten Samples zusammen 44,27 MiB, berechnet aus Frames × Kanälen × 4 Byte. Damit bleibt der [frühere Richtwert](../../Audio-Plan.md) von 5 bis 8 MB überschritten. Der tatsächliche Speicherverbrauch eines Handys wurde nicht gemessen. Die Aufnahmen und die vier derzeit ungenutzten Effekte `rotate_180`, `ui_click`, `ui_confirm` und `ui_back` bleiben erhalten. Bei messbarem Speicherdruck kürzere Schleifen oder gestreamte Musik vergleichen.

**Hörprobe auf Kopfhörern und Handylautsprecher noch offen.** Mit den Standardwerten eine Runde mindestens über den ersten Musikübergang bei rund 60 Sekunden spielen. Dabei auf die folgenden Punkte achten.

- Bleibt Hold trotz Musik erkennbar und ermüden schnelle Hard Drops?
- Lassen sich normales Einrasten, zwei Reihen und vier Reihen unterscheiden?
- Ist am Ende der Musikschleife ein Knacken oder eine Unterbrechung hörbar? Die Dateien laufen weiterhin vom Ende zum Anfang. Beim Dekodieren mit FFmpeg auf 48 kHz betrug die absolute Differenz zwischen letztem und erstem Sample links 0,196 beim Spiel und 0,110 im Menü. Die Hörbarkeit ist damit allein nicht geklärt.
- Bleibt die Lautstärke beim Wechsel zwischen Pause, Fortsetzen und Spielende angenehm? Gerät, Ausgabemedium und Abweichungen für beide Durchgänge getrennt festhalten.
