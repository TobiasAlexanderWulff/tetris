# Tetris · Architekturdokumentation nach arc42

**Ist-Stand vom 12. Dezember 2026** · Branch `dev` · Basis `1f317df` · [Inventur und Sicherung](../inventory/2026-12-12.md) · [Prüfbericht](../quality/Review-1f317df.md)

Das Spiel läuft vollständig im Browser. Die TypeScript-Engine berechnet den Spielzustand. Die Web-App nimmt Eingaben entgegen, zeichnet das Spielfeld und speichert Ergebnisse lokal. Die wichtigste Schnittstelle für Änderungen ist [GameCanvas](../../packages/web/src/ui/GameCanvas.tsx). Dort treffen Spielschleife, React, Ton und Ergebnisverwaltung zusammen.

| Orientierung | Technische Sichten | Bewertung |
| --- | --- | --- |
| [1. Ziele](#1-einführung-und-ziele) | [5. Bausteine](#5-bausteinsicht) | [9. Entscheidungen](#9-architekturentscheidungen) |
| [2. Randbedingungen](#2-randbedingungen) | [6. Laufzeit](#6-laufzeitsicht) | [10. Qualitätsanforderungen](#10-qualitätsanforderungen) |
| [3. Kontext](#3-kontext-und-abgrenzung) | [7. Verteilung](#7-verteilungssicht) | [11. Risiken](#11-risiken-und-technische-schulden) |
| [4. Lösungsstrategie](#4-lösungsstrategie) | [8. Konzepte](#8-querschnittliche-konzepte) | [12. Glossar](#12-glossar) |

## 1. Einführung und Ziele

### Aufgabe

Eine Person spielt eine Runde, legt fallende Steine ab, löscht Reihen und sammelt Punkte. Sie kann die Partie unterbrechen, die Bedienung ändern und ihre Ergebnisse mit früheren Runden auf demselben Gerät vergleichen. Die einzige von der Oberfläche gestartete Spielart ist `marathon`.

### Qualitätsziele

Die Reihenfolge leitet sich aus dem [Projektplan](../../plan.md), dem [Touch-Konzept](../../MobileControls-plan.md) und den [beobachteten Fehlerfolgen](../quality/Review-1f317df.md) ab. Sie ist eine Einordnung für diese Bestandsaufnahme. Den jeweiligen Prüfstand zeigt [Kapitel 10](#10-qualitätsanforderungen).

| Ziel | Bedeutung für das Spiel |
| --- | --- |
| Verlässliche Spielregeln | Gleiche Aktionen im gleichen Simulationsschritt führen bei gleicher Ausgangslage zum gleichen Ergebnis. |
| Kontrolle über Partie und Daten | Pausieren, Dialoge und Abbruch erhalten den Spielstand und vorhandene Rekorde. |
| Bedienbarkeit und Lesbarkeit | Tastatur, Maus und Touch bleiben nutzbar. Die Landeposition und die nächste Form sind sichtbar. |
| Stimmige Rückmeldung | Anzeige und Ton folgen demselben Spielgeschehen. Die gewählte Lautstärke bleibt wirksam. |
| Änderbarkeit und Prüfbarkeit | Spielregeln lassen sich ohne Browser prüfen. Änderungen an der Darstellung bleiben von den Regeln getrennt. |

### Beteiligte

Spielende brauchen vorhersehbare Steuerung, verständliche Rückmeldungen und verlässliche Rekorde. Wer das Projekt weiterentwickelt, braucht nachvollziehbare Regeln und stabile Schnittstellen. Für Prüfung und Veröffentlichung sind reproduzierbare Builds, bekannte Abweichungen und ein klar bestimmbares Web-Artefakt wichtig. Diese Rollen beschreiben Interessen und können bei derselben Person liegen.

## 2. Randbedingungen

- **Laufzeit.** Die App setzt einen Browser mit JavaScript, DOM und Canvas 2D voraus. Web Audio, lokaler Speicher und Zwischenablage unterstützen zusätzliche Funktionen. Ein Ausfall dieser APIs wirkt sich unterschiedlich aus, wie [Kapitel 8](#8-querschnittliche-konzepte) zeigt.
- **Technik.** Der [pnpm-Workspace](../../pnpm-workspace.yaml) enthält zwei private TypeScript-Pakete. Die [Basiskonfiguration](../../tsconfig.base.json) aktiviert unter anderem `strict` und `noUncheckedIndexedAccess`. Der bestehende Client verwendet React 18 und Vite.
- **Organisation.** Laut [README](../../README.md) ist `dev` der Entwicklungszweig und `main` für Produktion vorgesehen. [AGENTS.md](../../AGENTS.md) verlangt einzelne Aufgaben, modulare Komponenten, dokumentierte Schnittstellen, Tests für größere Features und separate Pläne für umfangreiche Vorhaben.
- **Gültigkeitsbereich.** Die Paketquellen entsprechen dem Commit. Die zusätzlichen lokalen Prüfungen und Dokumente sind in der [Inventur](../inventory/2026-12-12.md) abgegrenzt. Der tatsächliche Produktionsbetrieb ist nicht belegt.

## 3. Kontext und Abgrenzung

### Fachlicher Kontext

Spielende starten und steuern eine Partie, ändern persönliche Einstellungen und verwalten lokale Ranglisten. Sie können Ergebnisse als JSON selbst zwischen Browserprofilen übertragen. Die App hat keine Nutzerkonten und führt keine automatische Synchronisierung durch. Der [Entwurf einer globalen Rangliste](../../GlobalLeaderboard-Plan.md) beschreibt eine mögliche Erweiterung.

### Technischer Kontext

![Die Web-App erhält Dateien vom Webserver und Eingaben der Spielenden. Sie gibt Bild und Ton aus, nutzt lokalen Speicher und tauscht JSON über die Browseroberfläche aus.](diagrams/kontext.svg)

| Grenze | Austausch | Implementierung |
| --- | --- | --- |
| Webserver | HTML, JavaScript, CSS, Icon und Audio per HTTP. Die Audio-URLs beginnen bei `/audio/`. | [Einstieg](../../packages/web/index.html), [Manifest](../../packages/web/src/audio/manifest.ts) |
| Eingabegeräte | Tastatur-, Zeiger- und Mausradereignisse. Fenstergröße und Medienabfragen beeinflussen die Anordnung. | [Eingabequellen](../../packages/web/src/input/), [Layout](../../packages/web/src/ui/GameLayout.tsx) |
| Bild und Ton | React und SVG für Anzeigen, Canvas für Spielfeld und Effekte, Web Audio für Musik und Geräusche. | [Zeichnung](../../packages/web/src/renderer/CanvasRenderer.ts), [Ton](../../packages/web/src/audio/WebAudioAdapter.ts) |
| Browserprofil | Einstellungen, Hinweis und Ranglisten in `localStorage`. JSON-Export über die Zwischenablage, Import über Texteingabe. | [Einstellungen](../../packages/web/src/state/settings.tsx), [Speicher](../../packages/web/src/highscore/storage.local.ts), [Dialog](../../packages/web/src/ui/SettingsModal.tsx) |

Im geprüften Anwendungscode ist das Nachladen der Audiodateien der einzige explizite `fetch`-Pfad. Es gibt keine Schnittstelle zur serverseitigen Verarbeitung von Spielzügen oder Ergebnissen.

## 4. Lösungsstrategie

Die Engine entscheidet über die Partie. Drei Eingabequellen übersetzen Geräteereignisse in dieselben Spielaktionen. Der Host gibt der Engine feste Zeitschritte vor und zeichnet anschließend den aktuellen Zustand. React stellt Menüs und Zusatzinformationen dar. Für Audio und lokale Ranglisten nutzt die Web-App eigene Module.

Zwei Zugriffswege auf den Spielzustand erfüllen unterschiedliche Aufgaben. Ein **Snapshot** beantwortet die Frage, was gerade auf dem Feld steht. Ein **Ereignis** beschreibt, was passiert ist, etwa eine gelöschte Reihe. Der Renderer liest Snapshots. Die Oberfläche nutzt zusätzlich Ereignisse für Punkte, Effekte und Ton. Zeitpunkt und Reihenfolge sind deshalb für Änderungen besonders wichtig.

## 5. Bausteinsicht

### 5.1 Gesamtsystem

| Paket | Verantwortung | Öffentlicher Zugang |
| --- | --- | --- |
| [`@tetris/core`](../../packages/core/package.json) | Zustandsbehaftete Spielsimulation ohne React oder DOM. Der Ereignisversand verwendet einen Timer. | [src/index.ts](../../packages/core/src/index.ts) exportiert Typen, Engine, Fabrik, Standardkonfiguration und Steinformen. |
| [`@tetris/web`](../../packages/web/package.json) | Zusammensetzen der Partie und Anbindung an Browser, Medien und Speicher. | [main.tsx](../../packages/web/src/main.tsx) rendert [App](../../packages/web/src/ui/App.tsx) mit GameCanvas. |

Die Paketabhängigkeit verläuft von Web nach Core. Die Web-App verwendet das Workspace-Paket als Quellcode. Core kennt die konkrete Darstellung und die Eingabegeräte nicht.

### 5.2 Web-App und Verbindungen zur Engine

![GameCanvasInner steuert Audio, GameHost und Highscores. GameHost fragt MultiInput ab, aktualisiert die Engine und ruft CanvasRenderer auf. Die Engine liefert Ereignisse per Timer zurück.](diagrams/bausteine.svg)

Die durchgezogenen Pfeile zeigen die wichtigsten Aufrufe. Die gestrichelte Verbindung zeigt die zeitversetzte Ereigniszustellung. `GameCanvasInner` erzeugt Engine, Eingaben, Host, Renderer und Effektsteuerung für eine Partie. Die umgebenden Provider bestehen über einen Neustart hinweg.

| Baustein | Aufgabe und Grenze |
| --- | --- |
| [GameCanvasInner](../../packages/web/src/ui/GameCanvas.tsx) | Verbindet die Instanzen, verwaltet Start, Pause, Dialoge, Endstand und Zustellung der Ereignisse. Liest in einer zweiten Animationsschleife Vorschau und Hold. |
| [MultiInput](../../packages/web/src/input/MultiInput.ts) | Bündelt [Tastatur](../../packages/web/src/input/KeyboardInput.ts), [Maus](../../packages/web/src/input/MouseInput.ts) und [Touch](../../packages/web/src/input/TouchInput.ts) in dieser Reihenfolge über `IInputSource`. |
| [GameHost](../../packages/web/src/game/GameHost.ts) | Verknüpft Uhr, Animationstakt, Eingaben, Engine und Renderer. Verwaltet Pause, Canvas-Größe und Pixeldichte. [Schnittstellen](../../packages/web/src/game/types.ts) |
| [CanvasRenderer](../../packages/web/src/renderer/CanvasRenderer.ts) | Zeichnet Raster, gesetzte Zellen, Landeposition, aktiven Stein und [Effekte](../../packages/web/src/effects/Effects.ts). Die Vorschauen verwenden separat [PiecePreview](../../packages/web/src/ui/PiecePreview.tsx). |
| [SettingsProvider](../../packages/web/src/state/settings.tsx) | Lädt, normalisiert und speichert Einstellungen. Änderungen erreichen Eingabegeräte, Gestaltung und Ton über React. |
| [AudioProvider](../../packages/web/src/audio/AudioProvider.tsx) | Hält den [AudioService](../../packages/web/src/audio/AudioService.ts). Dieser steuert Wiedergabe, ausstehende Musikwechsel und Effektbegrenzung. Der Adapter verwaltet die eigentlichen Audioquellen. |
| [Highscore-API](../../packages/web/src/highscore/index.ts) | Bewertet Einträge, importiert und exportiert Listen. Delegiert an [Sortierung](../../packages/web/src/highscore/ranking.ts), [Migration](../../packages/web/src/highscore/migrations.ts) und den lokalen Speicheradapter. |

### 5.3 Spielkern

Die [Engine](../../packages/core/src/game/engine.ts) besitzt Spielfeld, aktiven Stein, Vorschau, Hold, Zeitgeber, Zähler und Warteschlangen. Sie koordiniert vier Gruppen von Hilfsfunktionen.

| Modul | Aufgabe |
| --- | --- |
| [board](../../packages/core/src/board/board.ts) | Grenzen und Kollisionen prüfen, Zellen setzen, volle Reihen löschen und das Brett verdichten. |
| [pieces](../../packages/core/src/pieces/tetromino.ts) und [rotations](../../packages/core/src/rotations/srs.ts) | Zellpositionen je Form und Drehung sowie Versatzversuche bei Kollisionen bereitstellen. Die Engine ergänzt 180°-Versuche. |
| [random](../../packages/core/src/random/bag.ts) | Sieben Formen mit einem [XorShift32-Generator](../../packages/core/src/random/prng.ts) mischen und nacheinander ziehen. |
| [types](../../packages/core/src/types/index.ts) | Gemeinsame Begriffe für `EngineConfig`, `InputEvent`, `EngineEvent`, `PieceState` und `Snapshot` definieren. |

## 6. Laufzeitsicht

### 6.1 Laden und Starten

1. Der Browser lädt die HTML-Seite und das Einstiegsskript. React lädt die Einstellungen und erzeugt die Audiosteuerung. GameCanvas initialisiert die lokale Rangliste.
2. Die Engine erzeugt bereits den ersten Stein und die Vorschau. Der Host startet seine Zeichenroutine und wird für das Startbild sofort pausiert.
3. Der Startknopf oder der globale Tastaturhandler gibt die Simulation frei. Der Handler nimmt im Ausgangsstand auch Tab an. GameCanvas merkt sich den Startzeitpunkt.
4. Die erste Zeiger- oder Tastaturaktion stößt zusätzlich das Freigeben des Audiokontexts und das Laden der Dateien an. Während des Ladens kann der AudioService einen Musikwunsch vormerken.

### 6.2 Ein Eingabeschritt bis zum Ergebnis

Der Host liest im aktiven Spiel pro Animationsbild die Eingabequellen aus. Er begrenzt die verstrichene Zeit je Bild auf 250 ms und führt je nach Zeitguthaben keinen, einen oder mehrere Schritte von `1000 / 60` ms aus. Die Engine führt ebenfalls einen Zeitakkumulator. Sie sortiert Befehle nach `at` und verarbeitet beim nächsten Schritt alle wartenden Befehle. Der Zeitstempel allein plant keinen künftigen Schritt.

**Beispiel aus der entpackten Sicherung.** Eine frische Standard-Engine erhielt nach dem ersten Spawn-Ereignis sofort `HardDrop` und genau einen Schritt von `1000 / 60` ms. Vorher war keine Schwerkraftzeit vergangen.

| Zeitpunkt | Beobachtung |
| --- | --- |
| Vor der Eingabe | Ein waagerechtes I startet bei y = 0. Die Vorschau zeigt L, T, J, O und S. |
| Innerhalb von `update` | Das I fällt 21 Zellen bis y = 21 einschließlich der Pufferreihen. Die Engine setzt vier Zellen in der letzten Reihe und erzeugt ein L. |
| Unmittelbar nach `update` | Der Snapshot enthält 42 Punkte, Level 0 und null gelöschte Reihen. Der Listener hat noch keine Ereignisse dieses Schritts empfangen. |
| Beim nächsten Leeren der Ereigniswarteschlange | Der Listener erhält der Reihe nach `HardDropped`, `Locked`, `ScoreChanged` mit 42 Punkten und `PieceSpawned` für L. |

Der Host kann das aktualisierte Brett bereits zeichnen, bevor React die zugehörige Punktänderung verarbeitet. Ein späterer Snapshot im Ereignishandler kann auch den Zustand nach mehreren Schritten enthalten.

### 6.3 Pause und Rückkehr

Escape oder der Touch-Pausenknopf hält die Simulation an. Der Host verwirft angesammelte Zeit, setzt die Eingabequellen zurück, merkt ein erforderliches `SoftDropStop` vor und löst die Eingabe-Listener. Zeichnung und Vorschauabfrage laufen weiter. Beim Fortsetzen bindet er die Eingaben wieder an, übergibt das vorgemerkte Ereignis und setzt die Referenzzeit neu.

Hilfe und Einstellungen liegen über der Pause. Mehrere unabhängige React-Zustände erlauben gleichzeitige Dialoge. Die im [Spieltest](../quality/Review-1f317df.md#spieltest) dokumentierte Tastaturnavigation erreicht dadurch verdeckte Aktionen.

### 6.4 Spielende und Neustart

Kann die Engine eine neue Form nicht platzieren, setzt sie den aktiven Stein auf `null` und meldet `GameOver`. GameCanvas pausiert den Host, fordert Menü-Musik an und liest die endgültigen Werte direkt aus der Engine. `submittedRef` begrenzt den Einreichungsversuch auf einen pro Partie. Nach `maybeSubmit` liest die App die Liste erneut und zeigt das Ergebnis an.

Ein Neustart gibt die bisherige Host-Instanz frei und erzeugt über eine geänderte `instanceId` eine neue Partie. Aus Pause beginnt sie sofort, aus dem Ergebnisdialog erscheint erst das Startbild.

### 6.5 Fehlerfall beim Datenimport

Der Einstellungsdialog nimmt JSON entgegen. Im zweiten Dialog führt OK zum Zusammenführen und Abbrechen zum Ersetzen. Die Importfunktion verarbeitet die Modi einzeln. Eine ungültige Modusliste wie `null` wird dabei zur leeren Liste. Beim Ersetzen überschreibt diese die vorhandenen Einträge. Dieser Ablauf wurde mit isolierten Daten reproduziert. [Nachweis und Abnahmekriterien](../quality/Highscores-plan.md)

## 7. Verteilungssicht

| Ort | Was dort läuft oder entsteht | Übergang |
| --- | --- | --- |
| Entwicklungsrechner | pnpm installiert die Workspace-Abhängigkeiten. Vite startet die Entwicklungsumgebung. Vitest prüft beide Pakete. | `pnpm run build` baut zuerst die Web-App und danach Core. |
| [GitHub Actions](../../.github/workflows/ci.yml) | Pushes und Pull Requests für `main`, `master` und `dev` lösen den Workflow unter Ubuntu mit Node 20 aus. Lokal ist ein abschließender Build ergänzt. | Im Arbeitsstand endet der Workflow nach dem Build. Der referenzierte Commit endet nach den Tests. |
| Web-Artefakt | `packages/web/dist/` enthält HTML, gebündeltes JavaScript einschließlich Core, CSS und die öffentlichen Dateien. | Für die lokale Vorschau dient `pnpm preview`. Die absoluten Assetpfade erwarten passende URLs ab der Serverwurzel. |
| Separates Core-Artefakt | TypeScript übersetzt Core nach `packages/core/dist/`. Das [Paket](../../packages/core/package.json) verweist mit `main` und `types` auf `src/index.ts`. | Die Web-App benötigt das separat erzeugte Core-Verzeichnis beim Ausliefern nicht. |
| Browser | React, Simulation und Darstellung laufen im selben Tab. Die Audiodateien lädt der Client bei der ersten Nutzeraktion nach. | Der laufende Zustand bleibt im Arbeitsspeicher. Lokale Daten sind an Browserprofil und Web-Origin gebunden. |

Die [README](../../README.md) nennt `main` als Produktionszweig. Im erfassten Repository sind weder ein Veröffentlichungsschritt noch ein konkretes Hosting-Ziel nachgewiesen. Externe Deployment-Einstellungen und deren aktueller Stand sind offen.

## 8. Querschnittliche Konzepte

### Zuständigkeit für Daten

Die Engine ist maßgeblich für Brett, Steine, Punkte, Linien und Level. React hält Werte zur Anzeige sowie UI-Zustände. Das Brett ist ein zeilenweise aufgebautes `Uint8Array` mit 220 Zellen. Null bedeutet leer, 1 bis 7 kodieren die Formen. Die beiden oberen Pufferreihen werden beim Zeichnen ausgeblendet.

`getSnapshot()` gibt die Vorschau als Kopie, das Brett als Referenz auf den internen Speicher zurück. Eine aufbewahrte Referenz kann sich bei späteren Spielzügen verändern. Wer einen früheren Brettzustand vergleichen will, muss die Zellen zum Aufnahmezeitpunkt kopieren.

### Lokale Datenformate

| Schlüssel oder Austauschformat | Inhalt und Lebensdauer |
| --- | --- |
| [`tetris:settings:v1`](../../packages/web/src/state/settings.tsx) | JSON mit Tastenbelegung, Wiederholzeiten, Eingabemodi, Theme, Animation und Audio. Beim Laden werden ungültige Werte korrigiert oder durch Standardwerte ersetzt. |
| [`tetris:touch-onboarding:v1`](../../packages/web/src/ui/TouchOnboarding.tsx) | Der Wert `dismissed` unterdrückt den bereits geschlossenen Gestenhinweis. |
| [`tetris.v1.highscores.marathon`](../../packages/web/src/highscore/storage.ts) | JSON-Liste unter dem Präfix `tetris.v1.highscores` mit Modus als Suffix. Pro Eintrag stehen ID, Version, Zeitpunkt, Modus, Punkte, Linien, Level und Dauer. Seed und Metadaten sind optional. Die App reicht keinen Seed ein. |
| [Exportformat](../../packages/web/src/highscore/types.ts) | `version`, `generatedAt` und `modes` mit Einträgen je Modus. Beim Zusammenführen entscheidet die ID über Duplikate. Die Migration liest auch ältere Einträge. |

Die Reihenfolge der [Rangliste](../../packages/web/src/highscore/ranking.ts) ergibt sich aus höherer Punktzahl, kürzerer Dauer, mehr Linien, früherem Zeitstempel und schließlich der ID. Die Dauer ist die Differenz zweier `performance.now()`-Werte und schließt Pausen ein. Für den Endzeitpunkt im Datensatz verwendet die App `Date.now()`.

### Eingabe, Gestaltung und Bewegung

[KeyboardInput](../../packages/web/src/input/KeyboardInput.ts) berechnet die horizontale Wiederholung selbst. Maus und Touch beziehen die Zellgröße aus der [Layoutberechnung](../../packages/web/src/renderer/layout.ts). Das Touch-Layout richtet sich nach Eingabemodus, Zeigertyp und Fenstergröße. [CSS](../../packages/web/src/styles/theme.css) und [Canvas-Palette](../../packages/web/src/renderer/colors.ts) bestimmen gemeinsam die Darstellung.

Die Voreinstellung für Animationen berücksichtigt reduzierte Bewegung. Auf als mobil erkannten Geräten und bei reduzierter Bewegung unterdrückt GameCanvas Partikel. Das Verhalten der Dialoge und der tatsächliche Tastaturfokus gehören zur React-Schicht.

### Ereignisse, Ton und Fehlerbehandlung

- Jeder Aufruf von `Engine.subscribe` startet einen eigenen Intervalltimer, der dieselbe Warteschlange leert. Die App verwendet einen zentralen Empfänger und leitet von dort Ereignisse an Oberfläche, [Audio](../../packages/web/src/audio/events.ts) und Effekte weiter. Beim Abbau beendet die zurückgegebene Funktion das Abonnement.
- Der [WebAudioAdapter](../../packages/web/src/audio/WebAudioAdapter.ts) mischt Musik und Effekte über getrennte Lautstärkeknoten in einen Master-Knoten. Er lädt die Assets parallel und behandelt Fehler pro Datei. Für einen fehlenden Puffer bleibt die Wiedergabe aus.
- Bei Lesefehlern verwendet die App Standardwerte oder leere Listen. Der [Highscore-Speicher](../../packages/web/src/highscore/storage.local.ts) protokolliert Schreibfehler, ohne dem Aufrufer den Fehlschlag zurückzugeben. Ein errechneter Rang garantiert damit keine erfolgreiche Speicherung.

## 9. Architekturentscheidungen

Die Tabelle rekonstruiert bestehende Festlegungen aus Implementierung und [Projektplan](../../plan.md). Die Folgen sind aus dem heutigen Verhalten abgeleitet. Es liegen keine eigenständigen historischen Entscheidungsprotokolle vor.

| Festlegung | Nutzen | Konsequenz |
| --- | --- | --- |
| Spielkern als separates TypeScript-Paket | Regeln lassen sich ohne Browser ausführen und testen. | Eingabe- und Engine-Regeln müssen übereinstimmen, etwa bei der 180°-Drehung. |
| Feste Simulationsschritte mit variablem Zeichentakt | Die Fallgeschwindigkeit ist an simulierte Zeit gebunden. | Lange Unterbrechungen werden auf 250 ms pro Bild begrenzt. Simulationszeit und gewertete Dauer können auseinanderlaufen. |
| Canvas für das Brett, React und SVG für die Umgebung | Raster und Effekte lassen sich direkt zeichnen. Menüs verwenden Browser-Steuerelemente. | Größe, Paletten und Aktualisierungszeitpunkte müssen zwischen den Darstellungen zusammenpassen. |
| Snapshots und zeitversetzte Ereignisse | Zeichnung und kurzlebige Rückmeldungen können getrennt verarbeitet werden. | Die Sicht eines Listeners kann bereits weiter sein als das gemeldete Ereignis. Ein zweiter Listener konkurriert um die Warteschlange. |
| Speicherung im Browser | Einzelspielerbetrieb und Rekorde benötigen keinen Kontodienst. | Ein Geräte- oder Origin-Wechsel erfordert manuellen Datentransfer. Es gibt keine zentrale Wiederherstellung. |

## 10. Qualitätsanforderungen

Der Qualitätsbaum ordnet die Szenarien den fünf Zielen aus Kapitel 1 zu. Pro Zeile stehen Auslöser, beobachtbares Soll und Prüfergebnis. Die Einordnung gilt für die jeweils beschriebene Probe.

| Qualitätsziel und Teilziel | Szenario und erwartetes Ergebnis | Stand |
| --- | --- | --- |
| Spielregeln → Reproduzierbarkeit | Sofortiges Ablegen im ersten Standardschritt ergibt 42 Punkte und ein L als nächsten Stein. | Im wiederhergestellten Stand bestätigt, siehe [Laufzeit](#6-laufzeitsicht). |
| Kontrolle → Pause | Während Soft Drop pausieren und loslassen. Nach dem Fortsetzen endet das beschleunigte Fallen. | [Host-Test](../../packages/web/src/game/GameHost.test.ts) bestanden. |
| Kontrolle → Datenerhalt | Einen Import abbrechen. Die gespeicherten Listen bleiben unverändert. | [Fehlgeschlagen](../quality/Review-1f317df.md). Die negative Auswahl kann ersetzen. |
| Bedienbarkeit → Fokus | In Settings rückwärts tabben und Enter drücken. Die laufende Runde bleibt erhalten. | Im [Browser](../quality/Review-1f317df.md#spieltest) von 104 auf 0 Punkte zurückgesetzt. |
| Bedienbarkeit → Lesbarkeit | Beim ersten Start im Touch-Layout bleiben alle 20 Reihen frei. | Bei [390 × 844](../quality/screenshots/10-touch-portrait.jpg) erfüllt, bei [375 × 667](../quality/screenshots/11-touch-short.jpg) verdeckt der Hinweis zwei Reihen. |
| Rückmeldung → Endstand | Punkte, Level und Linien ändern sich unmittelbar vor Game Over. Die gespeicherten Werte entsprechen dem Endzustand. | [Integrationstest](../../packages/web/src/ui/GameCanvas.highscore.test.tsx) mit simulierter Engine bestanden. |
| Rückmeldung → Lautstärke | Master von 80 % auf null stellen. Nach der Rampe muss das Musiksignal still sein. | [Offline-Messung](../quality/Sound-plan.md) mit Restpegel. Mute war still. |
| Prüfbarkeit → Reproduktion | Gesicherte Dateien entpacken, Abhängigkeiten installieren und lokale Prüfungen ausführen. | 170 Prüfsummen bestätigt. Lint, Typprüfung, 168 Tests und beide Builds erfolgreich. |

Die Zielgröße von 60 Bildern pro Sekunde aus dem Projektplan ist kein gemessener Leistungsnachweis. Längere Leistungstests, echte Mobilgeräte, Screenreader, Hörproben und der entfernte CI-Lauf sind offen.

## 11. Risiken und technische Schulden

| Reihenfolge | Risiko und Auswirkung | Zugehörige Untersuchung |
| --- | --- | --- |
| 1 | Import kann Rekorde entfernen. Bei fehlgeschlagenem Schreiben können Rang und gespeicherter Stand voneinander abweichen. | [Highscores](../quality/Highscores-plan.md) |
| 2 | Der Fokus erreicht verdeckte Dialogaktionen. Ein Neustart kann die aktuelle Partie verwerfen. | [Navigation](../quality/Navigation-plan.md) |
| 3 | Die Stummschaltung und der Master-Regler beeinflussen denselben Verstärkungswert. Null garantiert derzeit keine Stille. | [Sound](../quality/Sound-plan.md) |
| 4 | Auf kurzen Displays verdeckt der Hinweis Teile des Bretts oder Hold. Im schmalen Desktopfenster liegen Anzeigen über dem Raster. | [Oberfläche](../quality/Interface-plan.md) |
| 5 | Konkurrierende Abonnenten, veränderliche Snapshot-Daten und verteilte Regeln erschweren zusätzliche Verbraucher. Der konstante Standard-Seed liefert in jeder neuen Partie dieselbe Folge. | [Architektur](../quality/Architecture-plan.md) |
| 6 | Frühere Entwürfe, der Ausgabepfad des Musikskripts und das nicht belegte Deployment können beim Nachbau in die Irre führen. | [Dokumentation](../quality/Documentation-plan.md) |

Die Reihenfolge folgt der [lokalen Qualitätsprüfung](../quality/README.md). Die verlinkten Arbeiten sind offen. Ob die Steinfolge im normalen Spiel künftig variieren soll, ist eine Produktentscheidung.

## 12. Glossar

| Begriff | Bedeutung in diesem Projekt |
| --- | --- |
| ARR / DAS | Abstand zwischen wiederholten Seitwärtsbewegungen und Verzögerung bis zum Beginn der Wiederholung. |
| Back-to-Back | Bonus für eine weitere Vierer-Löschung ohne andere Reihenlöschung dazwischen. |
| Combo | Serie von direkt aufeinanderfolgenden Platzierungen mit mindestens einer gelöschten Reihe. |
| GameHost | Browserklasse, die Eingabe, Zeitschritte und Zeichnung koordiniert. |
| Ghost / Hold | Vorschau der Landeposition und Ablage für einen Stein zum späteren Tausch. |
| Hard Drop / Soft Drop | Sofortiges Ablegen mit Fixierung und beschleunigtes Fallen während einer Eingabe. |
| HUD | Sichtbare Spielinformationen wie Punkte, Level und gelöschte Reihen. |
| Lock Delay | Zeit bis zur Fixierung, nachdem die Schwerkraft auf ein Hindernis getroffen ist. |
| Seed / 7-Bag | Startwert des Zufallsgenerators und Verfahren, bei dem jede der sieben Formen pro gemischtem Satz einmal vorkommt. |
| Snapshot / Tick | Aktuelle Sicht auf den Spielzustand und ein Simulationsschritt von rund 16,67 ms. |
| SRS | Super Rotation System. Die Rotationstabellen des Projekts orientieren sich daran. |
| Web-Origin | Kombination aus Protokoll, Host und Port, der der Browser die lokalen Daten zuordnet. |

---

**Dokumentgrundlage.** Die Gliederung folgt [arc42 von Gernot Starke und Peter Hruschka](https://arc42.de/overview/). Die [Vorlage](https://arc42.org/license/) steht unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Die Kapitel wurden für diese Bestandsaufnahme ausgearbeitet und um projektbezogene Diagramme, Messwerte und Quellverweise ergänzt.

**Diagrammquellen.** [Kontext](diagrams/kontext.dot) und [Bausteine](diagrams/bausteine.dot) sind als Graphviz-Dateien hinterlegt. Zur Aktualisierung im Ordner `docs/architecture/diagrams` jeweils `dot -Tsvg kontext.dot -o kontext.svg` bzw. `dot -Tsvg bausteine.dot -o bausteine.svg` ausführen.
