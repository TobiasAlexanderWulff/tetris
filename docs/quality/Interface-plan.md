# Das Spielfeld als visueller Mittelpunkt

**Arbeitspaket 4 · am 12. Dezember 2026 lokal umgesetzt und im Browser geprüft** · [Ausgangsbefund zu 1f317df](Review-1f317df.md#spieltest) · [Prüfliste](README.md)

Bei 390 × 844 Pixeln wächst das Brett mit aktivierter Touch-Steuerung von 220 × 440 auf 340 × 680 Pixel. Im gleich großen Fenster mit Maus bleiben jetzt auch die oberen Reihen sichtbar. Der erste Gestenhinweis steht im Startbild. Sobald die Partie läuft, sind alle 20 Reihen frei.

## Vergleich im Browser

Die Tabelle zeigt Fenster- und Brettmaße in CSS-Pixeln. Für den Vergleich lief der lokale Produktionsbuild. Im Spiel wurden die Begrenzungen von Canvas, Anzeigen, Hold, Vorschau, Pause und dem Bereich für Meldungen gemessen und die Aufnahmen auf verdeckte Zellen geprüft. In den aufgeführten Größen lag keines dieser Bedienelemente über dem Canvas.

| Fenster | Ausgangsbild | Neues Spielbild | Brett | Beobachtung |
| --- | --- | --- | --- | --- |
| 1366 × 768 | [Desktop](screenshots/02-play.jpg) | [Desktop](screenshots/interface/play-1366.jpg) | 380 × 760 | Die Zellgröße bleibt bei 38 Pixeln, auch bei 1,5-facher Displayskalierung. |
| 390 × 844 | [Schmal mit Maus](screenshots/09-narrow-play.jpg) | [Schmal mit Maus](screenshots/interface/narrow-390.jpg) | 340 × 680 | Punktestand, Hold und Vorschau stehen über dem Brett. |
| 390 × 844 | [Touch](screenshots/10-touch-portrait.jpg) | [Touch](screenshots/interface/touch-390.jpg) | 340 × 680 | Die Zellen messen 34 Pixel. Das Entwurfsziel lag bei 30. |
| 375 × 667 | [Kurzes Hochformat](screenshots/11-touch-short.jpg) | [Hochformat](screenshots/interface/touch-375.jpg) | 250 × 500 | Die zwei zuvor verdeckten unteren Reihen sind vollständig sichtbar. |
| 844 × 390 | [Querformat](screenshots/12-touch-wide.jpg) | [Querformat](screenshots/interface/touch-844.jpg) | 190 × 380 | Seitlich bleibt Platz für Hold, drei Vorschauen und Pause. |
| 568 × 320 | [Kleines Querformat](screenshots/13-touch-compact.jpg) | [Kleines Querformat](screenshots/interface/touch-568.jpg) | 150 × 300 | Der frühere Hinweis über Hold entfällt. Pause bleibt erreichbar. |

| 375 × 667 vor der Änderung | Gleiche Fenstergröße im neuen Layout |
| --- | --- |
| [![Der Gestenhinweis verdeckt die Landeposition](screenshots/11-touch-short.jpg)](screenshots/11-touch-short.jpg) | [![Freie Landeposition und Vorschau oberhalb des Bretts](screenshots/interface/touch-375.jpg)](screenshots/interface/touch-375.jpg) |

Zum Wiederholen nach `pnpm run check` mit `pnpm preview` starten. Ein frisches Testprofil verwenden, drei Steine ablegen und Hold auslösen. Dieselbe Partie bei 390 × 844 zunächst mit Maus prüfen, in der Pause Touch aktivieren und fortsetzen. In beiden Aufnahmen blieb der Stand bei 122 Punkten. Den ersten Gestenhinweis mit aktivierter Touch-Steuerung beim nächsten Laden prüfen.

## Gestaltung und Bedienung

- [GameLayout](../../packages/web/src/ui/GameLayout.tsx) richtet sich nach dem [verfügbaren Platz](../../packages/web/src/styles/playfield-compact.css). Am Desktop stehen Punktestand und Hold links, die nächste Form rechts. In schmalen Fenstern wechseln diese Bereiche nach oben. Meldungen für Linien und Combos haben einen eigenen Bereich neben oder unter dem Brett.
- Die dunkle Fläche und die leuchtenden Steine bleiben. Ein heller Umriss zeigt die Landeposition. Ein violetter Akzent kennzeichnet die Hauptaktion und den Fokus. [Vorschau](../../packages/web/src/ui/PiecePreview.tsx), [Spielfeld](../../packages/web/src/renderer/CanvasRenderer.ts) und Effekte nutzen dieselbe Farbzuordnung. Geprüft wurden auch [hoher Kontrast](screenshots/interface/contrast-375.jpg) und die [alternative Farbpalette](screenshots/interface/color-blind-375.jpg) bei ausgeschalteten Animationen.
- Auf dem [Startbild](screenshots/interface/start-1366.jpg) lassen sich Einstellungen und Hilfe mit Tab und Enter öffnen. Escape setzt den Fokus auf die auslösende Schaltfläche zurück. Beim ersten Start mit Touch stehen die Gesten direkt bei „Start game“ ([390 × 844](screenshots/interface/start-390.jpg), [375 × 667](screenshots/interface/start-375.jpg), [568 × 320](screenshots/interface/start-568.jpg)). Ein Druck startet die Runde und bestätigt den Hinweis.
- In der [Pause](screenshots/interface/pause-1366.jpg) ist „Resume“ die Hauptaktion. Auch im [kleinen Querformat](screenshots/interface/pause-568.jpg) bleibt der Neustart davon getrennt. Bei aktivierter Maussteuerung brachte ein Klick auf das Brett 42 Punkte. Nach dem Klick auf Pause standen weiterhin 42 Punkte auf der Anzeige.
- Die [Einstellungen](screenshots/interface/settings-1366.jpg) gruppieren Tasten, Bewegung, Maus und Touch, Darstellung, Ton und Highscores. Im [Hochformat](screenshots/interface/settings-375.jpg) und im [kurzen Querformat](screenshots/interface/settings-568.jpg) scrollt der Inhalt, während „Close“ erreichbar bleibt. Die [Hilfe](screenshots/interface/help-1366.jpg) zeigt die aktuellen Belegungen.
- Bei Spielende erscheinen Endstand und Rang getrennt. Für „Personal best“ muss eine positive Punktzahl alle bisherigen Punkte im Modus übertreffen. Die Top 10 markieren die aktuelle Runde anhand ihrer ID. Beispiele sind [274 Punkte mit Rekord](screenshots/interface/result-1366.jpg) und [246 Punkte auf Platz drei](screenshots/interface/result-390.jpg). Der neunstellige Testrekord bleibt bei [390](screenshots/interface/play-390.jpg), [375](screenshots/interface/record-375.jpg) und [320 Pixeln Breite](screenshots/interface/record-320.jpg) einzeilig.

## Tests und offene Geräteprüfung

`pnpm run check` bestand mit Lint, Typprüfung, 26 Core-Tests, 217 Web-Tests und beiden Builds. Gegenüber Arbeitspaket 3 sind 14 Tests hinzugekommen. Abgesichert sind unter anderem die [Zentrierung aller sieben Formen](../../packages/web/src/ui/PiecePreview.test.tsx), der [Einstieg über die Tastatur](../../packages/web/src/ui/GameCanvas.navigation.test.tsx), der [Gestenhinweis](../../packages/web/src/ui/TouchOnboarding.test.tsx), [Mausaktionen außerhalb des Bretts](../../packages/web/src/input/MouseInput.test.ts), [Punktgleichheit auf Platz eins](../../packages/web/src/highscore/index.test.ts) und [Ergebnisse außerhalb der Top 10](../../packages/web/src/ui/GameOverOverlay.test.tsx).

Der [Test für die Rückmeldung ohne Animation](../../packages/web/src/ui/GameCanvas.start.test.tsx) reproduzierte zunächst die fehlende Anzeige. Mit deaktivierten Animationen erscheinen jetzt „Double“ und „Combo x2“ gemeinsam im Bereich für Meldungen außerhalb des Bretts.

**Offen bleibt der Test auf einem echten Smartphone.** Die Touch-Bilder zeigen Browserfenster mit aktivierter Touch-Steuerung. Für die Geräteprüfung im Hoch- und Querformat beide Bretthälften antippen, horizontal ziehen, langsam nach unten ziehen und loslassen, schnell nach unten und oben wischen und pausieren. Dabei auch mit eingeblendeter Browserleiste prüfen, ob der unterste Stein sichtbar bleibt und die Pausentaste ohne Spielzug reagiert.
