# Architektur und aussagekräftige Tests

**Arbeitspaket 5 · am 12. Dezember 2026 lokal umgesetzt und geprüft** · [Ausgangsbefund zu 1f317df](Review-1f317df.md#architektur-und-tests) · [Prüfliste](README.md)

Die [arc42-Bestandsaufnahme](../architecture/arc42.md) beschreibt den Ausgangsstand. Dieses Protokoll dokumentiert die Änderungen an Spielregeln, Laufzeit und Web-Anbindung. Die Paketversionen bleiben unverändert.

## 1. Was sich für Spielende ändert

- **Neue Steinfolge.** Die Web-App zieht pro Runde einen zufälligen 32-Bit-Seed. Ein Neustart zieht erneut. Pause, Fortsetzen und geänderte Einstellungen behalten die aktuelle Folge. Derselbe erste Stein kann in zwei Partien vorkommen.
- **Aktive Spielzeit.** Neue Ergebnisse zählen die Zeit zwischen Start und Spielende abzüglich der Pausen. Zeit im Startmenü zählt ebenfalls nicht. Bei Punktgleichheit hat die kürzere Dauer weiterhin Vorrang. Alte Einträge behalten ihre ursprüngliche Dauer. Diese kann Pausen enthalten und ist daher nur eingeschränkt mit neuen Zeiten vergleichbar.
- **180°-Drehung.** Bei deaktivierter Option ignoriert die Engine auch einen direkt eingespeisten Drehbefehl. Bei aktivierter Option sind halbe Drehungen für J, L und T erlaubt. Eine Änderung in der Pause gilt beim Fortsetzen für dieselbe Partie.

Die [Runde](../../packages/web/src/game/Round.ts) verwendet eine monotone Uhr. Sie summiert die aktiven Abschnitte und rundet erst am Ende auf ganze Millisekunden ab. Der [Integrationstest](../../packages/web/src/ui/GameCanvas.highscore.test.tsx) verbringt eine Minute im Startmenü, spielt zehn Sekunden, pausiert fünf Sekunden und spielt weitere zwei. Der gespeicherte Wert ist 12.000 ms. Nach Neustart speichert die zweite Partie im Test 750 ms.

Neue Ranglisteneinträge enthalten den Seed im vorhandenen optionalen Feld `seed`. Er bestimmt die Steinfolge. Für eine vollständige Wiederholung braucht man zusätzlich die Konfiguration, ihre Änderungen und die Eingaben je Simulationsschritt. Die App speichert keine Eingabehistorie. Der [Wiederholungstest](../../packages/web/src/game/Round.test.ts) verwendet Seed 43 und vergleicht jeden Zwischenschritt einschließlich des Bretts.

## 2. Zuständigkeiten und Ablauf

```mermaid
flowchart LR
  UI["GameCanvas · Menüs und Fokus"] -->|Start, Pause, Einstellungen| Session["GameSession"]
  Session -->|erzeugt und beendet| Host["GameHost"]
  Session -->|aktive Zeit| Round["Round"]
  Input["Tastatur, Maus, Touch"] -->|Aktionen| Host
  Host -->|Simulationsschritte| Engine["Engine"]
  Engine -->|Platzierung| Score["scorePlacement"]
  Engine -->|Ereignisse pro Schritt| Session
  Host -->|aktuelle Brettansicht| Canvas["CanvasRenderer"]
  Session -->|geänderte Anzeigen und Ergebnis| UI
  Session -->|Spielereignisse| Audio["Audio und Effekte"]
  UI -->|Ergebnis speichern| Storage["Lokale Rangliste"]
```

| Baustein | Verantwortung |
| --- | --- |
| [GameCanvas](../../packages/web/src/ui/GameCanvas.tsx) | Verwaltet die sichtbare Phase, den Fokus, die Musikwechsel und das Speichern. Beim Neustart ersetzt React die Runde. Einstellungen und Audio bleiben erhalten. |
| [GameSession](../../packages/web/src/game/GameSession.ts) | Verbindet pro Runde Engine, Eingaben, Renderer und Effekte. Ein Abonnement verteilt Ereignisse an Ton und Anzeige. Beim Abbau meldet sich die Session ab und beendet den Host. |
| [GameHost](../../packages/web/src/game/GameHost.ts) | Sammelt Eingaben, führt die Simulation in festen Schritten aus und zeichnet pro Bild. Während einer Pause zeichnet er weiter und trennt die Eingaben. |
| [Engine](../../packages/core/src/game/engine.ts) | Verarbeitet Aktionen in ihrer Reihenfolge. Bei Hold und Drehung im selben Schritt entscheidet der nach Hold aktive Stein über die Drehung. |
| [Punkteberechnung](../../packages/core/src/game/scoring.ts) | Berechnet aus bisherigem Stand, Regeln und Platzierung den Folgestand samt Punktedifferenz, Combo und Back-to-Back-Bonus. |
| [Standardeingaben](../../packages/web/src/input/types.ts) | Liefert Tasten, DAS, ARR und den Standard für die 180°-Option. Die [Einstellungen](../../packages/web/src/state/settings.tsx) übernehmen eine eigene Kopie der Belegungen. |

Beim Spielende stoppt die Session die Uhr und übernimmt den aktuellen Endstand der Engine. Die Runde liefert genau einen Kandidaten für die Rangliste. Ein späteres Ereignis der alten Engine kann nach einem Neustart weder einen Eintrag schreiben noch den neuen Ergebnisdialog öffnen.

## 3. Vertrag der Engine

**Ereignisse.** Am Ende jedes vollständigen Simulationsschritts erhalten aktive Abonnenten die Ereignisse synchron in Reihenfolge. Das erste Erscheinen eines Steins gehört zum ersten Schritt. Meldet sich ein Empfänger während der Auslieferung ab, endet seine Zustellung sofort. Neu angemeldete Empfänger starten mit dem nächsten Schritt. Ohne Empfänger verfällt die Folge. Die [Ereignistests](../../packages/core/test/engine_events.test.ts) decken auch mehrere Schritte pro Aufruf sowie die letzte Punkteänderung vor dem Spielende ab. Der [Back-to-Back-Test](../../packages/core/test/b2b_event.test.ts) benötigt keine Wartezeit mehr.

**Zustand.** `engine.getSnapshot()` liefert das aktuelle Brett als kurzlebige Leseansicht. Die nächste Platzierung kann dasselbe Array ändern. Wer einen früheren Zustand aufbewahrt, ruft `engine.copySnapshot()` auf. Die [Tests zur Lebensdauer](../../packages/core/test/engine.test.ts) prüfen beide Richtungen. Nur für kontrollierte Testaufbauten schreiben [Hilfsfunktionen](../../packages/core/test/helpers/position.ts) gezielt in das live verwendete Raster.

**Messung.** Im [Test mit kontrollierter Bildfolge](../../packages/web/src/ui/GameCanvas.start.test.tsx) liefen nach einem ersten Bild 120 weitere Bilder zu je 17 ms ohne Eingabe. Zuvor lasen Vorfilter, Renderer und Vorschau den Zustand insgesamt 360-mal. Jetzt liest ihn der Renderer in diesem Fall 120-mal. Die Vorschau wurde in beiden Fällen während der 120 Bilder kein weiteres Mal gerendert. Nach Hold aktualisierte sie sich einmal. Die Einzelmessungen in jsdom dauerten rund 4,7 bzw. 3,4 ms mit simuliertem Canvas. Die Tests sichern die Aufrufzahlen ab. Aus den Laufzeiten lässt sich keine Bildrate auf einem Spielgerät ableiten.

## 4. Geprüfte Spielregeln

Die [Punktetests](../../packages/core/test/scoring_level.test.ts) verwenden echte Platzierungen. Für Reihen und Combo sind die Fallboni gezielt auf null gesetzt. Die Fallstrecken werden separat mit den Standardwerten geprüft.

| Situation | Erwartetes und beobachtetes Ergebnis |
| --- | --- |
| Eine bis vier Reihen einzeln | 100, 300, 500 und 800 Punkte |
| Vier Reihen, dann wieder vier | 800 + 1.200 + 50 = 2.050 Punkte |
| Vier Reihen, keine Reihe, vier Reihen | 2.000 Punkte. Nur die Combo endet. |
| Vier Reihen, eine Reihe, vier Reihen | 1.850 Punkte. Die Combo läuft weiter, der Back-to-Back-Bonus entfällt. |
| Neun Linien, dann die zehnte | Level 0 bei neun Linien und Level 1 bei zehn |
| Drei Zellen Soft Drop, 17 Zellen Hard Drop | 37 Punkte beim Festsetzen |

Der [Drehungstest](../../packages/core/test/rotate180.test.ts) reproduzierte mit Seed 43 zunächst eine Drehung des J-Steins von 0 auf 2 trotz ausgeschalteter Option. Er prüft jetzt alle sieben Formen. Der [Hosttest](../../packages/web/src/game/GameHost.test.ts) verarbeitet Hold und Drehung im selben Bild, der [Menütest](../../packages/web/src/ui/GameCanvas.start.test.tsx) das Umschalten während der Partie.

## 5. Prüfungen wiederholen

Im installierten Workspace ausführen. Die Chromium-Installation ist einmalig je benötigter Browserversion erforderlich.

```bash
pnpm --filter @tetris/web exec playwright install --only-shell chromium
pnpm run check
pnpm run test:browser
```

Lokal bestanden Lint, Typprüfung, 52 Core-Tests, 225 Web-Tests und beide Builds. Die [acht Playwright-Fälle](../../packages/web/e2e/game.e2e.ts) liefen gegen den Produktionsbuild. Alle acht bestanden auch in einem dreifachen Probelauf. Die [Konfiguration](../../packages/web/playwright.config.ts) startet dafür eine eigene Vorschau auf Port 4179. Jede Partie erhält einen frischen Browserkontext.

- Die sechs Layoutfälle folgen der [Fensterliste](Interface-plan.md#vergleich-im-browser). Nach dem Ablegen und Hold prüft der Test die vier gezeichneten Zellen in den untersten beiden Reihen, die Brettmaße und mögliche Überdeckungen. In den Einstellungen durchläuft er beide Tab-Richtungen und prüft nach dem Fortsetzen Fokus, Punkte und Hold. Aufnahmen zeigen [Desktop](screenshots/architecture/resume-1366.jpg), [Hochformat](screenshots/architecture/resume-375.jpg) und [kleines Querformat](screenshots/architecture/resume-568.jpg).
- Der [Ergebnisfall](screenshots/architecture/result.jpg) prüft den Endstand gegen die einzige gespeicherte Zeile, anschließend Neustart und Neuladen. Die schnelle Testpartie dauert weniger als eine angezeigte Sekunde.
- Bei 150 Prozent Displayskalierung prüft der Mausfall das 380 × 760 Pixel große Brett und einen Klick auf Pause ohne weiteren Punktgewinn.

Lokal stehen Aufnahmen im Ordner `output/playwright/browser-check`. Bei einem Fehler bleiben zusätzlich ein Fehlerbild und der Playwright-Trace erhalten. Die [CI](../../.github/workflows/ci.yml) ist für diesen Ablauf und sieben Tage Aufbewahrung der Fehlerdiagnose eingerichtet. Im [GitHub-Lauf für `e7d0df0`](Documentation-plan.md#5-github-und-offene-abnahme) bestanden alle acht Fälle. Die emulierten Touch-Fenster mit Tippaktionen auf Start, Pause und Fortsetzen lassen die [Prüfung auf einem echten Smartphone](Interface-plan.md#tests-und-offene-geräteprüfung) offen.
