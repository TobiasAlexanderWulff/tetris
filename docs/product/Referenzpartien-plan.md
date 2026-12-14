# M1 · Zwei Referenzpartien für v2.0.0

**13. Dezember 2026** · [Zur Roadmap](v2.0.0-plan.md#m1--referenzpartien-und-architektur) · [Spieltest 18](Weiterentwicklung-plan.md#spieltest-18) · [Ereignisse des Spielkerns](../../packages/core/src/types/index.ts)

Die kurze Partie isoliert den ersten Levelwechsel. Die lange enthält zwei direkte Vierer, neun Levelwechsel und ein reguläres Spielende. Die folgenden Werte wurden an der [Engine](../../packages/core/src/game/engine.ts) von `f01be3e` gemessen. Beide Partien sind seit M1 Bestandteil der automatisierten Tests.

## Erster Schritt

- [x] Der [Regressionstest für Seed 613](../../packages/core/test/reference.test.ts) sichert den Stand nach Schritt 270. Nach dem letzten Hard Drop prüft er Spielstand, gelöschte Reihe und Reihenfolge der Ereignisse in Schritt 271.
- [x] Im ersten Schritt bestanden alle 53 Tests mit `pnpm --filter @tetris/core test`. Danach kam die lange Partie hinzu. Die Spielregeln blieben unverändert.

## Was die Eingabedateien enthalten

| Datei | Herkunft aus dem separaten Quellarchiv `Flow-Quellen-18.zip` | Umfang |
| --- | --- | --- |
| [levelwechsel-613.json](referenzen/levelwechsel-613.json) | Drehungen und Verschiebungen aus `levelTurns` in `checkpoint.mjs`, jeweils mit Hard Drop. Nach der Vorbereitung folgen 121 Schritte ohne Eingabe und der auslösende Hard Drop. | 150 Eingaben, 32 Ablagen |
| [langzeit-115.json](referenzen/langzeit-115.json) | Unveränderte Folge aus `longplay/moves.json` der zehnminütigen Demo. | 1.061 Eingaben, 256 Ablagen |

Jede Datei enthält eine Liste mit einem Eintrag pro Stein. Jeder Eintrag besteht aus Paaren der Form `[Schritt, Aktion]`. Die Schrittnummern beginnen bei 1 und gelten für die gesamte Partie. In diesen beiden Dateien kommt höchstens eine Eingabe pro Schritt vor. Lücken sind Spielzeit mit Schwerkraft. Das Archiv wird zum Nachspielen nicht benötigt.

1. Mit `createEngine({}, seed)` beginnen und den Ereignisempfänger vor dem ersten Schritt anmelden.
2. Jeden Schritt bis einschließlich des letzten ausführen. Liegt eine Aktion vor, unmittelbar davor `engine.enqueueInput({ type: aktion, at: 0 })` aufrufen. Der Zeitstempel sortiert Eingaben innerhalb eines Schrittes. Er plant keine zukünftigen Eingaben.
3. Pro Schritt einmal `engine.update(1000 / 60)` aufrufen. Danach die Prüfpunkte mit `engine.copySnapshot()` festhalten. Die geliehene Brettansicht aus `getSnapshot()` kann sich im weiteren Spiel ändern.

## Prüfpunkte

| Seed | Schritt | Ablagen | Punkte | Reihen | Level | Aktiver Stein nach dem Schritt |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| 613 | 270 | 31 | 2.342 | 9 | 0 | T über der Lücke |
| 613 | 271 | 32 | 2.474 | 10 | 1 | L nach dem Levelwechsel |
| 115 | 4.496 | 21 | 1.364 | 4 | 0 | I nach dem ersten Vierer |
| 115 | 4.540 | 22 | 2.650 | 8 | 0 | S nach dem zweiten Vierer |
| 115 | 5.384 | 26 | 3.030 | 10 | 1 | L nach dem ersten Levelwechsel |
| 115 | 28.800 | 177 | 15.068 | 70 | 7 | L bei 08:00 |
| 115 | 36.000 | 256 | 19.266 | 92 | 9 | Kein aktiver Stein, Game Over |

**Schritt 271.** Die Ereignisse lauten `HardDropped → Locked → ScoreChanged → LevelChanged → LinesCleared → PieceSpawned`. Die gelöschte Reihe hat im Raster einschließlich der zwei Pufferreihen den Index 19. Beim Zeichnen den Puffer berücksichtigen. Wer auf `LevelChanged` sofort einen Ton abspielt, kennt die Reihen derselben Ablage noch nicht.

**Schritt 4.540.** Der Kern meldet `count = 4`, `combo = 1` und `b2b = true`. Die Anzeige im Spieltest meint mit **8 Reihen · Combo ×2** die Summe der Reihen und die Zahl erfolgreicher Ablagen in Folge. Die Darstellung darf diese Werte weder als Punktebonus noch als Ersatz für die [Wertung des Kerns](../../packages/core/src/game/scoring.ts) verwenden.

## Lokale Abnahme

**13. Dezember 2026.** Der [Testhelfer](../../packages/core/test/helpers/reference.ts) liest beide Dateien direkt. Er treibt dieselbe Engine einmal allein und einmal in einer [Websitzung](../../packages/web/src/game/GameSession.ts) mit vorgegebenem Seed an. Die Eingaben und das Testverfahren gehören ausschließlich zur Testsuite. Der Test übernimmt das Ergebnis selbst, damit die persönliche Rangliste unberührt bleibt.

| Prüfung | Beobachtung |
| --- | --- |
| [Kern](../../packages/core/test/reference.test.ts) | Alle 32 und 256 Ablagen treffen die vorgesehenen Schritte. Im letzten Schritt der langen Partie folgen auf `HardDropped` nur `Locked` und `GameOver`. |
| [Websitzung](../../packages/web/src/game/GameSession.test.ts) | Alle sieben Kopien stimmen mit der Vergleichspartie überein, einschließlich Brett, aktivem Stein, Landeposition, Hold, Vorschau und Wertung. Bild und Ton erhalten für jede Ablage dasselbe Objekt. Die letzte Ablage erreicht beide vor dem Spielende. |
| [Sonderfälle](../../packages/web/src/game/Placement.test.ts) | Zwei Ablagen im selben Tick, Hold, blockierter Hold und natürliches Einrasten liefern jeweils die erwartete Anzahl an Rückmeldungen. Beim separat nachgestellten 4 + 4 mit Levelwechsel bleibt die Levelangabe trotz Vorrang des Serienakzents erhalten. |
| [Geräusche](../../packages/web/src/audio/events.test.ts) und [Anzeige](../../packages/web/src/ui/GameCanvas.start.test.tsx) | Ein Aufprall pro Hard Drop. Der Levelton ersetzt den gewöhnlichen Reihenklang. Ohne Animation sind „Single“, „Double“ und „Combo x2“ neben dem Brett lesbar. |
| [Pause und Neustart](../../packages/web/src/game/GameSession.test.ts) | Beim Loslassen während der Pause endet der Soft Drop. Ein ausstehender Hard Drop verfällt. Eine abgelöste Sitzung erzeugt keine weiteren Meldungen oder Tonanforderungen. |
| [Aktive Zeit](../../packages/web/src/ui/GameCanvas.highscore.test.tsx) | Bei zehn Sekunden Spiel, fünf Sekunden Pause und zwei weiteren Spielsekunden zählt die kontrollierte Uhr 12.000 ms. Die zehn Minuten der Referenzpartie sind reine Simulationszeit. |

Zur Wiederholung nach der [Einrichtung](../quality/README.md#wiederholbare-prüfung) im Projektstamm ausführen.

```bash
pnpm run check
pnpm run test:browser
```

Lokal bestanden Lint, Typprüfung, 54 Tests im Kern, 234 Tests im Webpaket, beide Builds und acht Chromium-Tests. Die Webtests prüfen die angeforderten Töne. Die Hörwirkung und das Zusammenspiel mit den neuen Kulissen beurteilen wir ab [M2](v2.0.0-plan.md#m2--die-zehnte-reihe) beim Spielen. Die [ausstehenden Prüfungen für v1.0.0](../quality/Documentation-plan.md#5-github-und-offene-abnahme) bleiben davon getrennt.
