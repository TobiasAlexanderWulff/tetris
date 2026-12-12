# Tetris · Aktuelle Architektur nach arc42

**12. Dezember 2026 · `dev` bei `e7d0df0` nach der ersten Qualitätsrunde** · [Abnahme](../quality/Documentation-plan.md) · [Ursprüngliche Architektur bei 1f317df](arc42.md) · [Inventur](../inventory/2026-12-12.md)

Wer eine Spielregel ändert, beginnt in der [Engine](../../packages/core/src/game/engine.ts). Wer wissen will, wie ein Spielzug auf dem Bildschirm, im Ton und in der Rangliste ankommt, folgt dem [Ablauf eines Hard Drops](#6-laufzeitsicht).

| Überblick | Technische Sichten | Bewertung |
| --- | --- | --- |
| [1. Ziele](#1-einführung-und-ziele) | [5. Bausteine](#5-bausteinsicht) | [9. Entscheidungen](#9-architekturentscheidungen) |
| [2. Randbedingungen](#2-randbedingungen) | [6. Laufzeit](#6-laufzeitsicht) | [10. Qualitätsanforderungen](#10-qualitätsanforderungen) |
| [3. Kontext](#3-kontext-und-abgrenzung) | [7. Verteilung](#7-verteilungssicht) | [11. Risiken](#11-risiken-und-technische-schulden) |
| [4. Lösungsstrategie](#4-lösungsstrategie) | [8. Konzepte](#8-querschnittliche-konzepte) | [12. Glossar](#12-glossar) |

## 1. Einführung und Ziele

Eine Person spielt im Modus `marathon`. Sie kann jederzeit pausieren, die Steuerung ändern und ihre Ergebnisse lokal vergleichen. Für Spielende zählen nachvollziehbare Regeln, lesbare Rückmeldungen und der Erhalt ihrer Daten. Für die Entwicklung müssen sich kritische Partien ohne Browser reproduzieren lassen.

## 2. Randbedingungen

Der [Workspace](../../pnpm-workspace.yaml) enthält zwei private TypeScript-Pakete mit [strikter Typprüfung](../../tsconfig.base.json). Das Web-Paket nutzt React 18, Vite, Canvas 2D und Web Audio. Die Web-App braucht für eine neue Partie `crypto.getRandomValues`. Der [Einstieg](../../README.md#quick-start) nennt die lokal geprüfte Werkzeugkette.

## 3. Kontext und Abgrenzung

Der Browser lädt HTML, Skripte, Stile und Audiodateien vom Webserver. Danach verarbeitet der Tab die Eingaben, berechnet die Partie und verwaltet die lokale Rangliste. Es gibt keinen Kontodienst oder zentralen Spielstand. Für den Wechsel auf ein anderes Gerät können Spielende [Highscores als JSON übertragen](../../README.md#back-up-and-restore-highscores).

## 4. Lösungsstrategie

Der Kern kennt nur Regeln, Zustände, Eingaben und Ereignisse. Eine Sitzung im Web-Paket verbindet ihn für die Dauer einer Partie mit dem Browser. Das Brett wird pro Bild gezeichnet. React erhält nur die für die Oberfläche nötigen Werte. So kann die Simulation mit festen Zeitschritten laufen, während der Browser den Zeichentakt bestimmt.

## 5. Bausteinsicht

| Baustein | Zuständigkeit und Grenze |
| --- | --- |
| [GameCanvas und GameRound](../../packages/web/src/ui/GameCanvas.tsx) | Verwalten Spielphase, Dialoge, Musik und Ergebnisanzeige. Ein Neustart ersetzt die Runde. Einstellungen und Audiodienst bleiben erhalten. |
| [GameSession](../../packages/web/src/game/GameSession.ts) | Erstellt Engine, Eingabegeräte, Host, Renderer und Effekte. Ein Abonnement verteilt die Ereignisse. Beim Abbau meldet die Sitzung es ab und beendet die Spielschleife. |
| [MultiInput](../../packages/web/src/input/MultiInput.ts) und [GameHost](../../packages/web/src/game/GameHost.ts) | Bündeln Eingaben von Tastatur, Maus und Touch. Der Host steuert Zeitschritte, Zeichnung und Pausen. |
| [Engine](../../packages/core/src/game/engine.ts) | Prüft Bewegung, Drehung und Kollision, verwaltet [Steinfolge](../../packages/core/src/random/bag.ts) und [Brett](../../packages/core/src/board/board.ts). [scorePlacement](../../packages/core/src/game/scoring.ts) ermittelt Punkte, Combo, Bonus und Level bei der Platzierung. |
| [CanvasRenderer](../../packages/web/src/renderer/CanvasRenderer.ts) und [GameLayout](../../packages/web/src/ui/GameLayout.tsx) | Canvas zeichnet Brett, aktiven Stein, Landeposition und Effekte. React zeigt Punkte, Hold, Vorschau und Bedienelemente. |
| [Round](../../packages/web/src/game/Round.ts) und [Highscores](../../packages/web/src/highscore/index.ts) | Die Runde misst die Dauer und liefert genau einmal den Endstand. Die Rangliste entscheidet über Platzierung und Speicherung. |
| [AudioProvider](../../packages/web/src/audio/AudioProvider.tsx) und [AudioService](../../packages/web/src/audio/AudioService.ts) | Laden bei der ersten Nutzeraktion die Dateien aus dem [Manifest](../../packages/web/src/audio/manifest.ts). Der [Adapter](../../packages/web/src/audio/WebAudioAdapter.ts) steuert Musik, Effekte, Master und Stummschaltung. |

## 6. Laufzeitsicht

**Start.** Die Sitzung startet mit pausiertem Host. Erst „Start game“ aktiviert Eingaben und Uhr. Die [Hilfe](../../packages/web/src/ui/HelpModal.tsx) zeigt die aktuellen Tasten. Die Sitzung übergibt die gespeicherte Belegung oder die [Vorgaben](../../packages/web/src/input/types.ts) an die Tastatursteuerung.

**Hard Drop.** [Leertaste](../../packages/web/src/input/KeyboardInput.ts), [linker Mausklick](../../packages/web/src/input/MouseInput.ts) bei aktivierter Maussteuerung und [schnelles Wischen nach unten](../../packages/web/src/input/TouchInput.ts) erzeugen dieselbe Aktion. Das folgende Beispiel zeigt die Platzierung ohne Reihenlöschung während einer laufenden Partie.

```mermaid
sequenceDiagram
    participant I as MultiInput
    participant H as GameHost
    participant E as Engine
    participant S as GameSession
    participant A as Audio
    participant U as GameRound
    participant C as CanvasRenderer
    H->>I: poll(now)
    I-->>H: HardDrop
    H->>E: enqueueInput
    H->>E: update(1000 / 60) beim nächsten Tick
    E->>E: Platzieren und Punkte berechnen
    E->>S: HardDropped, Locked, ggf. ScoreChanged
    S->>A: hard_drop einmal abspielen
    alt Nächster Stein passt
        E->>S: PieceSpawned
        S->>U: Geänderte Anzeigen und Vorschau
    else Spielende
        E->>S: GameOver
        S->>S: Endstand erfassen und Uhr stoppen
        S->>H: setPaused(true)
        S->>U: onFinish mit Ergebnis
        U->>U: maybeSubmit und Rangliste aktualisieren
    end
    E-->>H: update abgeschlossen
    H->>C: draw mit aktuellem Snapshot am Bildende
```

Die Engine verarbeitet alle anstehenden Aktionen in Zeitstempelreihenfolge vor der Schwerkraft. Der Zeitstempel sortiert die Aktionen. Er reserviert keinen späteren Tick. Am Ende jedes Ticks erhalten die aktiven Abonnenten die Ereignisse synchron in Reihenfolge, beim ersten Tick auch das anfängliche Erscheinen des Steins. Der [Audiohandler](../../packages/web/src/audio/events.ts) unterdrückt nach einem Hard Drop den zusätzlichen Aufsetzton. Bei gelöschten Reihen kommen Effekte, Statusmeldung und passende Töne hinzu.

**Pause und Neustart.** Beim Pausieren trennt der Host die Eingaben und verwirft angefangene Zeitschritte sowie offene Befehle. Einen nötigen `SoftDropStop` übernimmt er beim Fortsetzen. Einstellungen wie die 180°-Drehung gelten für dieselbe Partie. Ein Neustart aus der Pause verlangt eine Bestätigung. Nach Spielende beginnt „Restart“ direkt eine neue Runde.

## 7. Verteilungssicht

`pnpm run build` erzeugt zuerst die Web-App in `packages/web/dist/` und danach die separate Core-Ausgabe in `packages/core/dist/`. Vite bündelt den Spielkern bereits in der Web-App. Für eine statische Auslieferung genügt der Inhalt von `packages/web/dist/` mit den Dateien unter `/audio/` ab der Serverwurzel. Die [CI](../../.github/workflows/ci.yml) prüft den Produktionsbuild mit Chromium. Sie enthält keinen Veröffentlichungsschritt.

## 8. Querschnittliche Konzepte

| Daten | Lebensdauer und Vertrag |
| --- | --- |
| Tick und Bild | Ein Tick dauert 1/60 s. Der Host berücksichtigt je Bild höchstens 250 ms, führt null bis mehrere Ticks aus und zeichnet einmal. Während der Pause zeichnet er weiter. |
| Snapshot | `getSnapshot()` liefert eine kurzlebige Leseansicht mit dem aktuellen Raster. Die nächste Platzierung kann dieses Raster ändern. Für spätere Vergleiche liefert `copySnapshot()` eine unabhängige Kopie. |
| Seed und Eingaben | Die Web-App zieht pro Runde einen zufälligen 32-Bit-Seed. Im Kern verwendet `createEngine(config, seed)` ohne Seed den Wert `123456789`. Dieselbe Folge von Aktionen und Regeländerungen auf denselben Ticks macht die Partie mit identischem Seed und gleicher Ausgangskonfiguration reproduzierbar. |
| Dauer | `Round` summiert mit `performance.now()` nur die Abschnitte in der Phase `playing`, auch wenn gerade keine Taste gedrückt wird. Am Ende rundet sie einmal auf volle Millisekunden ab. Die Begrenzung der Simulation auf 250 ms pro Bild gilt für diese Uhr nicht. |
| Lokale Daten | [Einstellungen](../../packages/web/src/state/settings.tsx) liegen unter `tetris:settings:v1`, der [Gestenhinweis](../../packages/web/src/ui/TouchOnboarding.tsx) unter `tetris:touch-onboarding:v1` und die Marathonliste unter `tetris.v1.highscores.marathon`. Neuladen beendet die Partie. |

Die [Sortierung](../../packages/web/src/highscore/ranking.ts) bevorzugt mehr Punkte, dann die kürzere Dauer, mehr Reihen, einen früheren Zeitstempel und zuletzt die lexikografisch kleinere ID. Der [Speicheradapter](../../packages/web/src/highscore/storage.local.ts) hält standardmäßig 50 Einträge je Modus. Der Ergebnisdialog zeigt die ersten zehn. Bei einem [Import](../../packages/web/src/highscore/transfer.ts) prüft die Vorschau alle betroffenen Listen. Vor dem Schreiben prüft sie erneut, ob sie sich inzwischen geändert haben.

## 9. Architekturentscheidungen

| Entscheidung | Grund und Folge |
| --- | --- |
| Zufälliger Seed im Browser, vorgebbarer Seed im Kern | Spielende bekommen abwechslungsreiche Folgen. Tests können eine konkrete Folge wiederholen. Neue Ranglisteneinträge enthalten den Seed als Text. Für ein vollständiges Replay fehlen die aufgezeichneten Eingaben und Konfigurationsänderungen. |
| Aktive Spielzeit als zweites Rangmerkmal | Eine Pause kostet keine Zeit. Historische Zeiten bleiben erhalten und können Pausen enthalten. |
| Synchrone Zustellung am Tickende | Bei Spielende ist die letzte Wertung bereits im Snapshot enthalten. Langsame Abonnenten würden die Spielschleife aufhalten. |
| Ein eigener Lebenszyklus je Runde | Einstellungen und Pausen erhalten die Sitzung. Der Neustart trennt die alte Sitzung vollständig von der neuen. |

## 10. Qualitätsanforderungen

| Szenario | Erwartung und Nachweis |
| --- | --- |
| Gleiche Partie erneut simulieren | Bei Seed 43 stimmen alle verglichenen [Zwischenstände](../../packages/web/src/game/Round.test.ts) überein. |
| Zehn Sekunden spielen, fünf pausieren, zwei spielen | Der [gespeicherte Eintrag](../../packages/web/src/ui/GameCanvas.highscore.test.tsx) enthält 12.000 ms. |
| Import abbrechen oder beschädigte Daten einlesen | Die vorhandenen Listen bleiben erhalten. [Tests der Datenintegrität](../../packages/web/src/highscore/integrity.test.ts) |
| Einstellungen mit der Tastatur öffnen und schließen | Die Partie bleibt erhalten. Der Fokus kehrt zurück. Die [Browsertests](../../packages/web/e2e/game.e2e.ts) prüfen auch die Sichtbarkeit des Bretts. |
| Master auf null stellen und Mute aufheben | Nach der Rampe bleiben Musik und Effekte still. [Pegelprüfung](../quality/Sound-plan.md#messung-wiederholen) |

## 11. Risiken und technische Schulden

- Browserprofil, Protokoll, Host und Port bestimmen den Zugriff auf lokale Daten. Gleichzeitige Schreibzugriffe oder ein Tab-Absturz können eine [Wiederherstellung über mehrere Schlüssel](../quality/Highscores-plan.md) verhindern.
- Die dekodierten Audiodaten belegen bei 48 kHz rund 44,27 MiB. Die [Messung der Schleifengrenzen](../quality/Music-export.md) lässt die Hörbarkeit offen.
- Die [Abnahme](../quality/Documentation-plan.md#5-github-und-offene-abnahme) dokumentiert die Ergebnisse auf GitHub und die noch offenen Prüfungen am Smartphone und beim Hören.

## 12. Glossar

**7-Bag** bezeichnet eine gemischte Gruppe aus allen sieben Formen. **Hold** legt einen Stein für später ab. **Ghost** markiert die Landeposition. **DAS** bezeichnet die Wartezeit bis zur ersten Wiederholung einer gehaltenen Richtung, **ARR** den Abstand der folgenden Wiederholungen. **HUD** steht für die sichtbaren Spielwerte. Die zeitlichen Begriffe Tick, Snapshot und Dauer erläutert [Kapitel 8](#8-querschnittliche-konzepte).

---

Die Gliederung folgt der [arc42-Vorlage von Gernot Starke und Peter Hruschka](https://arc42.de/overview/) unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Die Beschreibung und das Ablaufdiagramm beziehen sich auf den lokalen Stand nach den [Architekturänderungen](../quality/Architecture-plan.md).
