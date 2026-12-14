# M5 · Drei Orte

[Roadmap](v2.0.0-plan.md#m5--drei-orte) · [Gestaltung](Gestaltung.md#was-sich-persönlich-auswählen-lässt) · [Architektur](../architecture/arc42-current.md)

## Schritte

1. Die drei Orte an die aktive Uhr und dieselben Ablageereignisse der Websitzung anschließen. Der erste Marathon beginnt im Dachkonzert.
2. Die bestehende Einstellung um die Ortswahl ergänzen. Die Galerie aus Spieltest 18 mit eigenen Vorschauflächen und einer festen Beispielstellung übernehmen.
3. Übernehmen, Verwerfen, Wechsel in der Pause, blockierten Speicher und den Erhalt älterer Profile prüfen.
4. Beide Referenzpartien für jeden Ort wiederholen. Die Ansichten bei verschiedenen Fenstergrößen, Pixeldichten, Farbpaletten und Bewegungsoptionen prüfen und dokumentieren.

## Selbst vergleichen

**Settings → Display → Background** öffnet die [Galerie](../../packages/web/src/ui/gallery/Album.tsx) im Hauptmenü und in der Pause. Pfeiltasten, Klick oder Tipp wählen einen Ort aus. Ein horizontaler Wisch über die große Vorschau blättert ebenfalls. Die goldene Karte zeigt den Entwurf. Der Haken markiert die bisherige Wahl. **Apply** oder Enter übernimmt den Ort, **Back** oder Escape verwirft den Entwurf.

Für den Vergleich mit einer identischen Stellung `pnpm dev` starten und am Entwicklungsserver `/src/test/roof.html` öffnen. Einen Ort wählen und **Start Game** drücken. Das T wartet auf die erste Eingabe. Die Leertaste oder ein Wisch nach unten schließt die zehnte Reihe. Beim nächsten Stein möglichst sofort nach links gehen. In der Pause den Ort wechseln und **Restart → Confirm restart** wählen, um denselben Zug zu wiederholen. Die Übung schreibt keine Highscores.

Im freien Marathon unter `/` genügt **Resume**, um mit derselben Stellung am neuen Ort weiterzuspielen. Das gilt auch direkt nach einer Combo. Die Musik bleibt in der laufenden Phrase.

## Bildvergleich

Die Bilder zeigen dreimal denselben Zug aus [M1](Referenzpartien-plan.md). Der Punktestand ist 2.474, das Level 1. Das orange L und seine Landeposition sind in allen drei Bildern gleich.

| Dachkonzert | Fensterplatz | Minimal |
| --- | --- | --- |
| [![Katze am Radio und gegenüberliegende Fenster](nachweise/m5-dach.png)](nachweise/m5-dach.png) | [![Zug hinter der regennassen Scheibe](nachweise/m5-fenster.png)](nachweise/m5-fenster.png) | [![Sterne und zwei aufgehellte Ecken](nachweise/m5-minimal.png)](nachweise/m5-minimal.png) |
| Die Katze hebt den Kopf. Die Fenster folgen der musikalischen Antwort. | Der Zug fährt hinter den Scheiben vorbei. Im Wasser spiegeln sich seine Lichter. | Die Ecken leuchten kurz auf. Das übrige Bild steht still. |

[Galerie am Rechner](nachweise/m5-galerie.png) · [Galerie im Hochformat](nachweise/m5-auswahl-mobil.png) · [Hoher Kontrast](nachweise/m5-kontrast.png) · [Spiel im Hochformat](nachweise/m5-hochformat.png) · [Spiel im Querformat](nachweise/m5-querformat.png)

Bei 1366 × 768 bleiben beide Fensterrahmen und die Leselampen neben den Anzeigen sichtbar. Bei 1024 × 768 würde ein gleichmäßig gestauchtes Abteil hinter die Punkte reichen. Der neue Ausschnitt nimmt an beiden Seiten Platz vom Außenrand der Fenster weg. Bei 390 × 844 bleiben nur schmale Streifen für die Stadt. Minimal nutzt dort einzelne Sterne. Bei hohem Kontrast bleibt die Ortswahl über die Namen zugänglich.

Bei **4 + 4** ziehen am Fenster dieselben drei möglichen Ereignisse vorbei wie auf dem Dach. Die [Ballonfahrt](nachweise/m5-ballon.png), das Feuerwerk und die [Sternschnuppen](nachweise/m5-sterne.png) liegen hinter dem Regen. Minimal beschränkt die Feier auf den kurzen Lichtakzent.

## Umsetzung

Die Pixelzeichnungen und die Bedienung stammen aus den eigenen Studien [16 bis 18](Weiterentwicklung-plan.md#spieltest-16). Die [Ortswahl](../../packages/web/src/state/background.ts) kennt die drei stabilen Werte `roof`, `cabin` und `minimal`. Sie nutzt das Feld `background` in `tetris:settings:v1`. Ein fehlender oder unbekannter Wert erhält den Standard `roof`. Eine gültige Wahl hat Vorrang. Der Webclient liest keine privaten Schlüssel aus den früheren Studien.

- Die [Kulisse](../../packages/web/src/renderer/Scenery.ts) erhält die aktive Uhr und dieselben Ablageereignisse wie Ton und Anzeigen. Beim Wechsel ersetzen wir den Zeichner. Die Zugfahrt oder der Lichtakzent behält dabei die bisherige Spielzeit.
- Am [Fensterplatz](../../packages/web/src/renderer/cabin/paint.ts) bewegen sich Stadtebenen, Wasser und Regentropfen unterschiedlich schnell. Stadt, Sitz und Rahmen werden in eigenen Zeichenflächen vorbereitet. [Minimal](../../packages/web/src/renderer/minimal.ts) zeichnet nach dem Lichtakzent einmal den ruhigen Zustand und wartet auf ein neues Ereignis.
- Die [Beispielstellung](../../packages/web/src/renderer/gallery/sample.ts) besteht aus einem O, einem flachen Stapel, Hold und einer festen Vorschau. Der [Projektor](../../packages/web/src/renderer/gallery/projector.ts) nutzt dieselben Zeichner wie das Spiel. Nur das große Bild darf sich bewegen. Ausgeschaltete Animationen, reduzierte Bewegung oder ein ausgeblendeter Tab halten die Vorschau an.
- Nach einem Wisch kann der erste native Klick ausbleiben. Die [Tipperkennung](../../packages/web/src/ui/menus/watchTap.ts) aus dem Ergebnisdialog greift nur bei einem neuen, abgeschlossenen Kontakt auf derselben Schaltfläche ein.

## Lokale Abnahme

Am 14. Dezember 2026 liefen `pnpm run check` und `pnpm run test:browser` mit 54 Kerntests, 279 Webtests und 22 Chromium-Tests erfolgreich durch. Lint, Typprüfung und beide Builds bestanden.

| Prüfung | Beobachtung |
| --- | --- |
| [Zwei Referenzpartien je Ort](../../packages/web/src/game/GameSession.test.ts) | Alle sieben Zwischenstände entsprechen M1. Die kurze Folge endet mit 2.474 Punkten und zehn Reihen, die lange mit 19.266 Punkten, 92 Reihen und Level 9. |
| [Altes Profil und Pause](../../packages/web/e2e/places.e2e.ts) | Beim Wechsel bleibt das verdeckte Brett pixelgenau erhalten. Die statische Vorschau ist vor Spielbeginn und in der Pause identisch. Die vier Musikspuren starten nur einmal. Nur die Ortswahl ändert sich im Profil. Nach dem Neuladen ist sie wieder aktiv. |
| [Speicher und Fokus](../../packages/web/src/ui/gallery/Album.test.tsx) | Escape lässt die gespeicherte Wahl unverändert. Der Fokus kehrt zur Ortswahl zurück. Bei verweigertem Speicher erscheint ein Hinweis. Die Wahl bleibt auch beim Neustart der Partie bis zum Neuladen erhalten. |
| [Darstellung](../../packages/web/e2e/board.ts) | Alle Orte bei 1366 × 768, 390 × 844, 375 × 667, 844 × 390 und 568 × 320 mit doppelter Pixeldichte, alternativen Farben und reduzierter Bewegung geprüft. Brett, Hold, Vorschau und Pause bleiben getrennt. Bei hohem Kontrast verschwindet die Kulisse. |
| [Uhr und Licht](../../packages/web/src/renderer/Scenery.test.ts) | Eine Pause hält den Zeitpunkt fest. Derselbe Akzent bleibt nach dem Wechsel erhalten. Abschalten der Bewegung verwirft laufende Reaktionen. |

Die [Startwerte für v2.0.0](v2.0.0-plan.md#entscheidung-über-die-startwerte) sind Dachkonzert und leise Steinmotive. Die mobile Prüfung verwendet Chromium mit Touch-Emulation. Die Abnahme auf einem echten Smartphone steht noch aus.
