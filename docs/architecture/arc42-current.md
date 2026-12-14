# Tetris · Aktuelle Architektur nach arc42

**14. Dezember 2026 · [M6-Abnahme](../quality/Abnahme-v2.0.0.md) für `d8258fc` auf `dev`** · [Abnahme der ersten Qualitätsrunde](../quality/Documentation-plan.md) · [Ursprüngliche Architektur bei 1f317df](arc42.md) · [Inventur](../inventory/2026-12-12.md)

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

Der Browser lädt HTML, Skripte, Stile, Schrift und Audiodateien vom Webserver. Danach verarbeitet der Tab die Eingaben, berechnet die Partie und verwaltet die lokale Rangliste. Es gibt keinen Kontodienst oder zentralen Spielstand. Für den Wechsel auf ein anderes Gerät können Spielende [Highscores als JSON übertragen](../../README.md#back-up-and-restore-highscores).

## 4. Lösungsstrategie

Der Kern kennt nur Regeln, Zustände, Eingaben und Ereignisse. Eine Sitzung im Web-Paket verbindet ihn für die Dauer einer Partie mit dem Browser. Das Brett wird pro Bild gezeichnet. React erhält nur die für die Oberfläche nötigen Werte. So kann die Simulation mit festen Zeitschritten laufen, während der Browser den Zeichentakt bestimmt.

## 5. Bausteinsicht

| Baustein | Zuständigkeit und Grenze |
| --- | --- |
| [GameCanvas und GameRound](../../packages/web/src/ui/GameCanvas.tsx) | Verwalten Spielphase, Dialoge, Musik und Ergebnisanzeige. Ein Neustart ersetzt die Runde. Einstellungen und Audiodienst bleiben erhalten. |
| [DialogLayer](../../packages/web/src/ui/DialogLayer.tsx), [Menüauswahl](../../packages/web/src/ui/menus/MenuList.tsx) und [Reiter](../../packages/web/src/ui/menus/Pages.tsx) | Der aktive native Dialog begrenzt die Tabfolge. Die Menüs verwalten die Rückkehr zum Auslöser. Die Spielphase steuert unabhängig vom offenen Dialog die Sichtbarkeit des Bretts und beider Seitenleisten. |
| [GameSession](../../packages/web/src/game/GameSession.ts) | Erstellt Engine, Eingabegeräte, Host, Renderer und Effekte. Ein Abonnement verteilt die Ereignisse. Beim Abbau meldet die Sitzung es ab und beendet die Spielschleife. |
| [Auswertung der Ablage](../../packages/web/src/game/Placement.ts) | Innerhalb dieses Abonnements bündelt `createPresentationHandler` die Angaben zu einem abgelegten Stein. Anzeige und Ton erhalten dasselbe `Placement` mit Steinart, gelöschten Reihen, Combo, möglichem Levelwechsel und einem gemeinsamen Akzent. |
| [MultiInput](../../packages/web/src/input/MultiInput.ts) und [GameHost](../../packages/web/src/game/GameHost.ts) | Bündeln Eingaben von Tastatur, Maus und Touch. Der Host steuert Zeitschritte, Zeichnung und Pausen. |
| [Engine](../../packages/core/src/game/engine.ts) | Prüft Bewegung, Drehung und Kollision, verwaltet [Steinfolge](../../packages/core/src/random/bag.ts) und [Brett](../../packages/core/src/board/board.ts). [scorePlacement](../../packages/core/src/game/scoring.ts) ermittelt Punkte, Combo, Bonus und Level bei der Platzierung. |
| [CanvasRenderer](../../packages/web/src/renderer/CanvasRenderer.ts) und [GameLayout](../../packages/web/src/ui/GameLayout.tsx) | Das Brett zeichnet zuerst abgelegte Steine, dann Reihenlicht, Landeposition und aktiven Stein. React zeigt Spielwerte, Hold, Vorschau und Bedienelemente. Canvas und SVG teilen sich [Steinfarben](../../packages/web/src/renderer/colors.ts) und [Facetten](../../packages/web/src/renderer/tiles.ts). |
| [Scenery](../../packages/web/src/renderer/Scenery.ts) und [Kulissen](../../packages/web/src/renderer/background.ts) | Ein zweites Canvas hinter dem Brett zeichnet den gewählten Ort mit höchstens rund 30 Bildern pro Sekunde. Alle Orte verwenden dieselbe aktive Zeit und dieselben Ablageereignisse. Das Canvas empfängt keine Eingaben. |
| [Galerie](../../packages/web/src/ui/gallery/Album.tsx) und [Vorschau](../../packages/web/src/renderer/gallery/projector.ts) | Der lokale Entwurf lebt nur im Dialog. Ein eigener Zeichenbereich zeigt eine feste Stellung. Der aktive Spielstand und die Audio-Uhr gehören der laufenden Sitzung. |
| [Round](../../packages/web/src/game/Round.ts) und [Highscores](../../packages/web/src/highscore/index.ts) | Die Runde misst die Dauer und liefert genau einmal den Endstand. Die Rangliste entscheidet über Platzierung und Speicherung. |
| [AudioProvider](../../packages/web/src/audio/AudioProvider.tsx) und [AudioService](../../packages/web/src/audio/AudioService.ts) | Laden bei der ersten Nutzeraktion die Dateien aus dem [Manifest](../../packages/web/src/audio/manifest.ts). Der [Adapter](../../packages/web/src/audio/WebAudioAdapter.ts) steuert Musik, Effekte, Master und Stummschaltung. |
| [Musikspuren](../../packages/web/src/audio/Score.ts) und [Menütöne](../../packages/web/src/audio/notes.ts) | Vier Schleifen teilen sich die Audio-Uhr. Die Spielphase bestimmt die Mischung. Menüaktionen benutzen den Effektkanal, der musikalische Schluss den Musikkanal. |
| [Arrangement](../../packages/web/src/audio/Arrangement.ts) und [zweite Stimme](../../packages/web/src/audio/Countervoice.ts) | Pro Partie entscheidet die aktive Spielzeit, ob eine Antwort Platz hat. Der Adapter ermittelt mit der Audio-Uhr den Einsatz und die passende Akkordvariante. |

## 6. Laufzeitsicht

**Start.** Die Sitzung startet mit pausiertem Host. Erst „Start game“ aktiviert Eingaben und Uhr. Die [Hilfe](../../packages/web/src/ui/HelpModal.tsx) zeigt die aktuellen Tasten. Die Sitzung übergibt die gespeicherte Belegung oder die [Vorgaben](../../packages/web/src/input/types.ts) an die Tastatursteuerung.

**Hard Drop.** [Leertaste](../../packages/web/src/input/KeyboardInput.ts), [linker Mausklick](../../packages/web/src/input/MouseInput.ts) bei aktivierter Maussteuerung und [schnelles Wischen nach unten](../../packages/web/src/input/TouchInput.ts) erzeugen dieselbe Aktion. Die [kurze Referenzpartie](../product/Referenzpartien-plan.md#prüfpunkte) nimmt in Schritt 271 den Zweig mit Levelwechsel, einer gelöschten Reihe und erfolgreichem Erscheinen des nächsten Steins.

```mermaid
sequenceDiagram
    participant I as MultiInput
    participant H as GameHost
    participant E as Engine
    participant S as GameSession
    participant A as Audio
    participant R as Scenery
    participant U as GameRound
    participant C as CanvasRenderer
    H->>I: poll(now)
    I-->>H: HardDrop
    H->>E: enqueueInput
    H->>E: update(1000 / 60) beim nächsten Tick
    E->>E: Platzieren und Punkte berechnen
    E->>S: HardDropped
    S->>A: hard_drop einmal abspielen
    E->>S: Locked, ggf. ScoreChanged
    opt Level steigt
        E->>S: LevelChanged
    end
    opt Reihen gelöscht
        E->>S: LinesCleared mit Reihen und Combo
    end
    E->>S: PieceSpawned oder GameOver
    S->>S: Eine Ablage abschließen
    S->>A: Placement mit gewähltem Akzent
    A-->>S: Optionaler Abstand zum musikalischen Einsatz
    S->>R: Ablage, aktive Spielzeit und Abstand
    S->>U: onPlacement mit derselben Ablage
    alt Nächster Stein passt
        S->>U: Geänderte Anzeigen und Vorschau
    else Spielende
        S->>S: Uhr anhalten, Endstand und zehn sichtbare Spaltenhöhen sichern
        S->>H: setPaused(true)
        S->>U: onFinish mit Ergebnis und Höhen
        U->>U: Einmal einreichen und Rangliste aktualisieren
        U->>A: Schluss passend zum Ergebnis planen
    end
    E-->>H: update abgeschlossen
    H->>C: draw mit aktuellem Snapshot am Bildende
    C->>R: Gewählten Ort mit aktiver Spielzeit zeichnen
```

Die Engine verarbeitet alle anstehenden Aktionen in Zeitstempelreihenfolge vor der Schwerkraft. Der Zeitstempel sortiert die Aktionen. Er reserviert keinen späteren Tick. Am Ende jedes Ticks erhalten die aktiven Abonnenten die Ereignisse synchron in Reihenfolge, beim ersten Tick auch das anfängliche Erscheinen des Steins.

**Eine Entscheidung pro Ablage.** `Locked` eröffnet die Auswertung mit der zuletzt erschienenen Steinart. Der aktuelle Snapshot kann bereits den nächsten Stein zeigen. Die Sitzung sammelt bis zum nächsten `PieceSpawned` oder `GameOver` die Angaben zu Level und Reihen. Sie schließt die Ablage vor der Verarbeitung des neuen Steins oder des Endstands ab. Mehrere Ablagen im selben Tick bleiben getrennt. Start, erfolgreicher Hold und ein durch Hold ausgelöstes Spielende ergeben für sich keine Ablage.

**Reihenlicht.** In Schritt 271 löscht das T Reihe 19 einschließlich der beiden Pufferreihen. Auf dem Brett leuchtet die sichtbare Reihe mit Index 17 von der Mitte zu beiden Rändern auf. Der [Effekt](../../packages/web/src/effects/Effects.ts) nutzt dasselbe Raster wie das Brett. Die nächste Eingabe läuft unabhängig von der Dauer des Lichts. Ohne Animationen oder bei reduzierter Bewegung bleiben eine ruhige Linie und eine stehende Kulisse. Bei hohem Kontrast entfällt die Kulisse.

**Bild und Ton.** Der [Audiohandler](../../packages/web/src/audio/events.ts) spielt bei diesem Zug einen Aufprall und einen Levelton. Beide greifen den gerade laufenden Akkord auf. Der Adapter nutzt den Startzeitpunkt der Musik in der Web-Audio-Uhr. Die [zweite Stimme](../../packages/web/src/audio/Countervoice.ts) setzt auf dem nächsten Schlag mit mindestens 72 ms Abstand zum Aufprall ein. Sie folgt der Phase der Begleitung und verklingt nach drei Takten. Die Grundmelodie läuft unverändert weiter.

Auf dem Dach übergibt die Sitzung den zeitlichen Abstand zum Einsatz an die [Fenster](../../packages/web/src/renderer/roof/response.ts). Nach jeweils einem halben Schlag leuchtet ein weiteres auf. Ist die Musik noch nicht geladen, ausgeschaltet oder stumm, beginnt die Folge nach 340 ms. Der Audioadapter holt verpasste Einsätze nicht nach. Die Kulisse nutzt eine eigene feste Zufallsfolge für das Stadtbild.

**Ortswahl.** Die Galerie verwendet für alle Orte das [gleiche O mit festem Stapel](../../packages/web/src/renderer/gallery/sample.ts) und eigene Zeichenflächen. Der Projektor kennt nur Farbpalette und Animationseinstellung. Er zeichnet ausschließlich die ausgewählte große Vorschau fortlaufend, sofern Bewegung erlaubt ist und die Seite sichtbar ist. Die drei kleinen Karten stehen still. Beim Schließen entfallen Beobachter und Bildanforderungen.

Erst beim Bestätigen übernimmt der Einstellungsanbieter die Wahl. `GameSession.configure` ändert den Hintergrund innerhalb derselben Sitzung. Die laufende Reaktion behält beim Wechsel ihr Alter. Am [Fensterplatz](../../packages/web/src/renderer/cabin/paint.ts) fährt bei einem Levelwechsel ein Zug auf der Hochbahn vorbei. [Minimal](../../packages/web/src/renderer/minimal.ts) zeichnet nach einem kurzen Lichtakzent wieder ein ruhendes Bild. Hoher Kontrast blendet die Kulisse aus. Beim Abschalten der Bewegung verwirft die Sitzung laufende Akzente.

**Lange Serien.** Bei erstmals mindestens acht Reihen in einer Serie oder zwei direkten Vierern hat der Akzent `eight` Vorrang, auch bei gleichzeitigem Levelwechsel. Die Levelangabe bleibt für die Anzeige erhalten. Der [Akkordverlauf](../../packages/web/src/audio/timing.ts) bestimmt, welche der 20 Varianten sofort einsetzt. Das Motiv liegt auf dem Effektkanal. Die [Kulisse](../../packages/web/src/renderer/roof/Sights.ts) wählt alle drei Szenen einmal pro Durchlauf mit eigenem Zufall aus. Eine Ablage ohne Reihe setzt die Serie zurück. Der Multiplikator zählt erfolgreiche Ablagen, Klang und Rahmenlicht steigen bis Stufe vier.

**Musikalische Antworten.** Bei mindestens 1,8 Sekunden Abstand zur vorigen Ablage dürfen T und Quadrat ohne Reihenlöschung eine Lücke nutzen. Beide teilen sich zehn aktive Sekunden Wartezeit. Eine schnelle Folge unter 820 ms Abstand beendet die zweite Stimme sanft. Ein belegter Einsatz entfällt. Das Thema läuft mit unverändertem Pegel weiter. Die Option `pieceMotifs` ist [beim ersten Start](../product/v2.0.0-plan.md#entscheidung-über-die-startwerte) aktiv. Ein gespeichertes `false` schaltet beide Steinmotive aus. Die Ortswahl sowie die Antworten auf Reihen und Levelwechsel bleiben davon unabhängig.

**Laden und Ausfälle.** Der [Lader](../../packages/web/src/audio/buffers.ts) gibt die Grundmusik frei, sobald Begleitung, Schlagzeug, Melodie und ruhige Stimme verarbeitet sind. Die erste Nutzeraktion gibt den Ton frei. Während des Ladens zählt nur die zuletzt angeforderte Spielphase. Fehlende Aufnahmen blockieren die Partie nicht. Fehlt der besondere Akzent, vertritt ihn der Viererklang, sofern er verfügbar ist. Verspätete Effekte werden nie nachgeholt.

**Pause und Neustart.** Die aktive Uhr hält Reihenlicht und Kulisse während der Pause an. Die Musik läuft auf der Web-Audio-Uhr weiter. Die Pause blendet Schlagzeug und Melodie aus, nimmt die Begleitung zurück und hebt die ruhige Stimme an. Eine laufende Antwort und der lange Combo-Klang enden. Beim Fortsetzen kehrt der Spielmix an der laufenden Taktposition zurück. Beim Pausieren trennt der Host die Eingaben und verwirft angefangene Zeitschritte sowie offene Befehle. Einen nötigen `SoftDropStop` übernimmt er beim Fortsetzen. Einstellungen wie die 180°-Drehung gelten für dieselbe Partie. Ein Neustart aus der Pause verlangt eine Bestätigung. Währenddessen bleiben auch hinter Unterdialogen die Vorschau, Hold und das Brett verdeckt.

**Ergebnis und nächste Partie.** Beim Spielende übergibt die Sitzung die zehn Höhen ohne die Pufferreihen als eigenständige Zahlen. Die [kleine Stadt](../../packages/web/src/renderer/arrival/City.tsx) benötigt das ursprüngliche Brett danach nicht mehr. Die Runde reicht das Ergebnis einmal ein. Das [Ergebnisfenster](../../packages/web/src/ui/GameOverOverlay.tsx) wechselt zwischen Endstand und Rangliste, ohne erneut zu speichern. Bei einem Fehler bleiben Wertung und Hinweis erhalten. Ein persönlicher Rekord ergänzt den musikalischen Schluss um eine hohe Antwort. „Play Again“ ersetzt die Sitzung sofort, „Main Menu“ führt zum Titel. Beide Wege verwerfen ausstehende Schlussnoten und behalten die vier laufenden Spuren.

## 7. Verteilungssicht

`pnpm run build` erzeugt zuerst die Web-App in `packages/web/dist/` und danach die separate Core-Ausgabe in `packages/core/dist/`. Vite bündelt den Spielkern bereits in der Web-App. Für eine statische Auslieferung genügt der Inhalt von `packages/web/dist/` mit den Dateien unter `/audio/` und `/fonts/` ab der Serverwurzel. Die Testeinstiege für [Reihe zehn](../../packages/web/src/test/roof.tsx) und [Combos](../../packages/web/src/test/combo.tsx) sind nur am Entwicklungsserver verfügbar und überspringen die Ranglisteneinreichung. Der [Hörvergleich](../../packages/web/src/test/listening.ts) verwendet den Audiodienst mit der Uhr eines OfflineAudioContext. Das [Release v2.0.0](https://github.com/TobiasAlexanderWulff/tetris/releases/tag/v2.0.0) stellt die statischen Dateien als ZIP mit [Prüfsumme](../quality/Abnahme-v2.0.0.md#freigabe) bereit. Die [CI](../../.github/workflows/ci.yml) protokolliert den Commit und die SHA-256-Prüfsumme des Web-Builds und prüft das Spiel in Chromium. Sie enthält keinen Veröffentlichungsschritt.

## 8. Querschnittliche Konzepte

| Daten | Lebensdauer und Vertrag |
| --- | --- |
| Tick und Bild | Ein Tick dauert 1/60 s. Der Host berücksichtigt je Bild höchstens 250 ms, führt null bis mehrere Ticks aus und zeichnet einmal. Während der Pause zeichnet er weiter. |
| Snapshot | `getSnapshot()` liefert eine kurzlebige Leseansicht mit dem aktuellen Raster. Die nächste Platzierung kann dieses Raster ändern. Für spätere Vergleiche liefert `copySnapshot()` eine unabhängige Kopie. |
| Seed und Eingaben | Die Web-App zieht pro Runde einen zufälligen 32-Bit-Seed. Im Kern verwendet `createEngine(config, seed)` ohne Seed den Wert `123456789`. Dieselbe Folge von Aktionen und Regeländerungen auf denselben Ticks macht die Partie mit identischem Seed und gleicher Ausgangskonfiguration reproduzierbar. |
| Dauer | `Round` summiert mit `performance.now()` nur die Abschnitte in der Phase `playing`, auch wenn gerade keine Taste gedrückt wird. Am Ende rundet sie einmal auf volle Millisekunden ab. Die Begrenzung der Simulation auf 250 ms pro Bild gilt für diese Uhr nicht. |
| Ortswahl | `background` in den vorhandenen Einstellungen nimmt `roof`, `cabin` oder `minimal` an. Ohne gespeicherte Wahl oder bei einem unbekannten Wert startet das Spiel auf `roof`. Ein Schreibfehler wird angezeigt. Die Wahl bleibt im Arbeitsspeicher über einen Neustart der Partie hinweg erhalten. |
| Lokale Daten | [Einstellungen](../../packages/web/src/state/settings.tsx) liegen unter `tetris:settings:v1`, der [Gestenhinweis](../../packages/web/src/ui/TouchOnboarding.tsx) unter `tetris:touch-onboarding:v1` und die Marathonliste unter `tetris.v1.highscores.marathon`. Neuladen beendet die Partie. |

**Rückwechsel zwischen Builds.** Der Vorgänger `f01be3e` schreibt beim Lesen nur bekannte Felder zurück. Deshalb hält [returnPreferences](../../packages/web/src/state/returnPreferences.ts) zusätzlich `background` und `pieceMotifs` unter `tetris:settings:scene-and-motifs:v1` fest. Die Kopie entsteht beim Laden eines vorhandenen Profils oder nach erfolgreichem Speichern. Bei der Rückkehr ergänzt sie ausschließlich fehlende Felder eines vorhandenen Profils vor der normalen Validierung. Die Hauptwerte haben Vorrang. Ein gelöschtes Profil bleibt gelöscht. Ein Fehler der Zusatzkopie verhindert die Nutzung des Hauptprofils nicht, kann aber die Wiederherstellung dieser zwei Werte nach einem Rückwechsel beeinträchtigen.

Die [Sortierung](../../packages/web/src/highscore/ranking.ts) bevorzugt mehr Punkte, dann die kürzere Dauer, mehr Reihen, einen früheren Zeitstempel und zuletzt die lexikografisch kleinere ID. Der [Speicheradapter](../../packages/web/src/highscore/storage.local.ts) hält standardmäßig 50 Einträge je Modus. Der Ergebnisdialog zeigt die ersten zehn. Bei einem [Import](../../packages/web/src/highscore/transfer.ts) prüft die Vorschau alle betroffenen Listen. Vor dem Schreiben prüft sie erneut, ob sie sich inzwischen geändert haben.

## 9. Architekturentscheidungen

| Entscheidung | Grund und Folge |
| --- | --- |
| Zufälliger Seed im Browser, vorgebbarer Seed im Kern | Spielende bekommen abwechslungsreiche Folgen. Tests können eine konkrete Folge wiederholen. Neue Ranglisteneinträge enthalten den Seed als Text. Für ein vollständiges Replay fehlen die aufgezeichneten Eingaben und Konfigurationsänderungen. |
| Aktive Spielzeit als zweites Rangmerkmal | Eine Pause kostet keine Zeit. Historische Zeiten bleiben erhalten und können Pausen enthalten. |
| Synchrone Zustellung am Tickende | Bei Spielende ist die letzte Wertung bereits im Snapshot enthalten. Langsame Abonnenten würden die Spielschleife aufhalten. |
| Gemeinsame Auswertung im Webpaket | `LevelChanged` kann vor `LinesCleared` eintreffen. Das Ende der Ablage ist die erste sichere Stelle für die Auswahl des Akzents. Die Auswertung braucht weder Timer noch ein zweites Abonnement. Punkte und Steinfolge bleiben im Kern. |
| Ein eigener Lebenszyklus je Runde | Einstellungen und Pausen erhalten die Sitzung. Der Neustart trennt die alte Sitzung vollständig von der neuen. |

## 10. Qualitätsanforderungen

| Szenario | Erwartung und Nachweis |
| --- | --- |
| Gleiche Partie erneut simulieren | Bei Seed 43 stimmen alle verglichenen [Zwischenstände](../../packages/web/src/game/Round.test.ts) überein. |
| Simulation mit und ohne Darstellung | [Zwei Referenzpartien](../../packages/core/test/reference.test.ts) und [dieselben Eingaben mit Websitzung](../../packages/web/src/game/GameSession.test.ts) liefern an jedem der drei Orte sieben identische Zwischenstände inklusive Brett, Hold und Vorschau. Die Tests umgehen die Rangliste. |
| Mehrere Ablagen, Hold und gleichzeitiger Levelwechsel | Die [Ablagetests](../../packages/web/src/game/Placement.test.ts) prüfen Steinart, Reihenserie und Priorität. Die [Tontests](../../packages/web/src/audio/events.test.ts) prüfen die tatsächlich angeforderten Geräusche. |
| Zehnte Reihe auf dem Dach | Der [Browsertest](../../packages/web/e2e/roof.e2e.ts) prüft 2.474 Punkte, das sofort steuerbare L, Neustart und einen Wisch im stummen Hochformat. Der [Bildvergleich](../product/Dachkonzert-plan.md#bildvergleich) zeigt beide Formate. |
| Ortswechsel in der Pause | Der [Browsertest](../../packages/web/e2e/places.e2e.ts) vergleicht das Brett vor und nach dem Wechsel pixelgenau. Der Test prüft ältere Profile, gesperrten Speicher, Touch, Kontrast, reduzierte Bewegung und das Neuladen. Die [Zeittests](../../packages/web/src/renderer/Scenery.test.ts) prüfen, dass ein laufender Akzent beim Wechsel erhalten bleibt. |
| Zwei Vierer in Folge | Der [Browsertest](../../packages/web/e2e/combo.e2e.ts) beobachtet zwei Aufpralle, eine besondere Belohnung, 2.650 Punkte, zwei Lichtpaare und den Neustart. [Audiotests](../../packages/web/src/audio/Arrangement.test.ts) prüfen Akkordwechsel und Spieltempo. |
| Soft Drop in der Pause loslassen und bis zur nächsten Runde spielen | Der [Durchlauf](../../packages/web/e2e/flow.e2e.ts) prüft verdecktes Brett, Rückkehr aus der Hilfe, Rangliste, Fokus und vier durchlaufende Tonspuren. Bei Touch öffnet ein Tipp nach dem letzten Wisch genau einmal die Rangliste. |
| Zehn Sekunden spielen, fünf pausieren, zwei spielen | Der [gespeicherte Eintrag](../../packages/web/src/ui/GameCanvas.highscore.test.tsx) enthält 12.000 ms. |
| Import abbrechen oder beschädigte Daten einlesen | Die vorhandenen Listen bleiben erhalten. [Tests der Datenintegrität](../../packages/web/src/highscore/integrity.test.ts) |
| Einstellungen mit der Tastatur öffnen und schließen | Die Partie bleibt erhalten. Der Fokus kehrt zurück. Die [Browsertests](../../packages/web/e2e/game.e2e.ts) prüfen auch die Sichtbarkeit des Bretts. |
| Profil nach einem Rückwechsel | [Tests der zwei zusätzlichen Einstellungen](../../packages/web/src/state/returnPreferences.test.ts) und [Prüfung mit dem Vorgänger](../quality/Abnahme-v2.0.0.md#profil-und-rangliste). Der [Browsertest](../../packages/web/e2e/highscores.e2e.ts) umfasst die komplette Top 10 sowie Export und Wiederherstellung. |
| Master auf null stellen und Mute aufheben | Nach der Rampe bleiben Musik und Effekte still. [Pegelprüfung](../quality/Sound-plan.md#messung-wiederholen) |

## 11. Risiken und technische Schulden

- Browserprofil, Protokoll, Host und Port bestimmen den Zugriff auf lokale Daten. Gleichzeitige Schreibzugriffe oder ein Tab-Absturz können eine [Wiederherstellung über mehrere Schlüssel](../quality/Highscores-plan.md) verhindern.
- Die [M4-Messung](../product/Partie-plan.md#lokale-abnahme) ergab 4,82 MiB Dateien und 23,86 MiB dekodierte Samples bei 48 kHz Ausgabe. Der [persönliche Hörvergleich](../quality/Abnahme-v2.0.0.md#hörvergleich) fiel positiv aus. Für die Ladezeit auf dem Smartphone liegt kein Messwert vor.
- Die [M6-Prüfung auf GitHub](../quality/Abnahme-v2.0.0.md#github-actions) bestätigt den Web-Build des Release-Spieltests. Beim [Test auf einem echten Smartphone](../quality/Abnahme-v2.0.0.md#smartphone-test) war der visuelle Gesamteindruck positiv.

## 12. Glossar

**7-Bag** bezeichnet eine gemischte Gruppe aus allen sieben Formen. **Hold** legt einen Stein für später ab. **Ghost** markiert die Landeposition. **DAS** bezeichnet die Wartezeit bis zur ersten Wiederholung einer gehaltenen Richtung, **ARR** den Abstand der folgenden Wiederholungen. **HUD** steht für die sichtbaren Spielwerte. Die zeitlichen Begriffe Tick, Snapshot und Dauer erläutert [Kapitel 8](#8-querschnittliche-konzepte).

---

Die Gliederung folgt der [arc42-Vorlage von Gernot Starke und Peter Hruschka](https://arc42.de/overview/) unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Die [erste Qualitätsrunde](../quality/Architecture-plan.md) dokumentiert den Stand vor M1.
