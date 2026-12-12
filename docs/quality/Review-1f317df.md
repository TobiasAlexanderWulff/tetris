# Qualitätsbericht vom 12. Dezember 2026

**Stand** · `dev` bei `1f317df` · lokaler Produktionsbuild · [Prüfliste und Arbeitspläne](README.md)

Der normale Spielablauf funktioniert vom Start bis zum Eintrag in die Rangliste. Die größten Risiken treten beim Verlassen einer Aktion auf. Wer einen Import abbrechen will, kann seine Rangliste verlieren. Wer in den Einstellungen rückwärts navigiert, kann die Runde verwerfen. Dazu kommt ein messbarer Fehler im Lautstärkeregler.

## Drei Probleme vor der Freigabe

| Priorität | Beobachtung und Nachweis | Auswirkung |
| --- | --- | --- |
| 1 · gespeicherte Daten | Im isolierten Test des echten Einstellungsdialogs mit einem Rekord über 9.000 Punkte wurde `{"modes":{"marathon":null}}` eingegeben. Abbrechen im **zweiten** Dialog wählte `replace`. Der Speicher enthielt danach null Einträge. Die Meldung lautete „Imported 0 entries.“ | Dauerhafter Verlust lokaler Rekorde möglich. [Testfälle und Korrektur](Highscores-plan.md) |
| 2 · laufende Partie | Im Browser bei 104 Punkten über Escape die Einstellungen geöffnet. Umschalt+Tab fokussierte den unsichtbaren Neustart. Enter setzte das Spiel auf 0. | Verlust der laufenden Runde ohne sichtbare Auswahl. [Schritte 3 bis 6](#spieltest) und [Korrektur](Navigation-plan.md) |
| 3 · Lautstärke | Beim Wechsel von 80 % auf 0 % blieb im Offline-Audiotest ein messbares Musiksignal. „Mute All“ lieferte Stille. | Die Einstellung auf null ist unzuverlässig. [Messverfahren und Korrektur](Sound-plan.md) |

## Spieltest

Ziel war eine erste Partie mit Bedienung über die Tastatur, einem Besuch in den Einstellungen, Rückkehr zum Spiel und einem nachvollziehbaren Ergebnis. Die Bilder sind Originalaufnahmen des lokalen Builds. Ein Klick öffnet die jeweilige Aufnahme in voller Größe.

### 1 bis 3 · Einstieg, Partie und Pause

| 1 · Start | 2 · Partie | 3 · Pause |
| --- | --- | --- |
| [![Start](screenshots/01-start.jpg)](screenshots/01-start.jpg) | [![Partie mit Hold und 104 Punkten](screenshots/02-play.jpg)](screenshots/02-play.jpg) | [![Pause mit vier Aktionen](screenshots/03-pause.jpg)](screenshots/03-pause.jpg) |

1. **Start · eingeschränkt.** Das Spielfeld ist sofort erkennbar. Tab startet bereits die Runde und lässt den Fokus auf der Seite. Die einzige sichtbare Aktion ist „Start game“. Hilfe und Einstellungen sind erst über die Pause erreichbar.
2. **Spielen · funktioniert.** Bewegung, Rotation, Hold und Ablegen änderten Spielfeld, Vorschau und Punktestand. Das Brett bleibt auf dem Laptop frei. Links und rechts liegen jeweils über 400 Pixel zwischen Spielfeld und Teilen der Anzeige. Der Blick muss für die Vorschau bis an den Fensterrand wandern.
3. **Pause · eingeschränkt.** Escape pausiert zuverlässig. Der Tastaturfokus bleibt außerhalb des Dialogs. Der orangefarbene Neustart fällt stärker auf als „Resume“. Ein sichtbarer Pauseknopf fehlt in der Desktopansicht.

### 4 bis 6 · Einstellungen, Hilfe und unbeabsichtigter Neustart

| 4 · Settings | 5 · Tab, Enter | 6 · Umschalt+Tab, Enter aus Settings |
| --- | --- | --- |
| [![Einstellungen mit horizontalem Scrollbalken](screenshots/04-settings.jpg)](screenshots/04-settings.jpg) | [![Hilfe über den noch offenen Einstellungen](screenshots/05-focus.jpg)](screenshots/05-focus.jpg) | [![Die laufende Partie nach dem verdeckten Neustart mit null Punkten](screenshots/06-restart.jpg)](screenshots/06-restart.jpg) |

4. **Settings · fehlerhaft.** Nach Klick auf Settings behält der verdeckte Auslöser den Fokus. Die acht „Rebind“-Knöpfe tragen denselben zugänglichen Namen. Der Inhalt ist 855 Pixel breit bei 853 Pixeln Platz. Es erscheint ein horizontaler Scrollbalken. Den Schließen-Knopf erreicht man auch ohne Scrollen.
5. **Tab vorwärts · fehlerhaft.** Tab springt zu Help im Pausenmenü. Enter öffnet die Hilfe über den Einstellungen. Im DOM sind drei Dialoge aktiv. Das erste Escape schließt die darunter liegenden Einstellungen. Das zweite schließt die Hilfe.
6. **Tab rückwärts · kritisch.** Erneut Settings anklicken, Umschalt+Tab und Enter drücken. Das Spiel beginnt von vorn. Bei einer separaten Probe mit „Rebind → Close“ fing die verlassene Tastenerfassung noch das erste Escape ab. Erst das zweite setzte die Partie fort.

### 7 bis 9 · Ergebnis und schmales Fenster

[![07 Spielende mit identischer Punktzahl in Übersicht und Rangliste](screenshots/07-result.jpg)](screenshots/07-result.jpg)

| 8 · Ergebnis bei 390 × 844 | 9 · Spiel bei 390 × 844 |
| --- | --- |
| [![Rangliste bei 390 Pixeln Breite](screenshots/08-narrow.jpg)](screenshots/08-narrow.jpg) | [![Anzeigen liegen über dem Spielfeld im schmalen Fenster](screenshots/09-narrow-play.jpg)](screenshots/09-narrow-play.jpg) |

7. **Game Over · funktioniert.** Nach wiederholtem Hard Drop stimmen Endstand und erster Tabellenplatz mit 236 Punkten überein. Im Ergebnisdialog liegen Beschriftung und Wert jeweils weit auseinander.
8. **Neustart · uneinheitlich.** Die Tabelle passt bei 390 × 844. „Restart“ landet hier auf dem Startbild. Dieselbe Beschriftung in der Pause startet sofort. Der Rekord bleibt sichtbar.
9. **Schmales Fenster ohne Touch · fehlerhaft.** Bei 390 × 844 legen sich Punktestand, Hold und Vorschau über die oberen Zellen. Das Layout hängt von der Eingabeart ab, obwohl auch ein Fenster mit Maus schmal sein kann.

### 10 bis 13 · Touch-Layout mit eingeblendetem Gestenhinweis

| 10 · 390 × 844 | 11 · 375 × 667 |
| --- | --- |
| [![Hochformat mit freiem Spielfeld](screenshots/10-touch-portrait.jpg)](screenshots/10-touch-portrait.jpg) | [![Der Hinweis verdeckt die untersten Reihen](screenshots/11-touch-short.jpg)](screenshots/11-touch-short.jpg) |

| 12 · 844 × 390 | 13 · 568 × 320 |
| --- | --- |
| [![Querformat mit getrennten Bereichen](screenshots/12-touch-wide.jpg)](screenshots/12-touch-wide.jpg) | [![Im kleinen Querformat verdeckt der Hinweis Hold](screenshots/13-touch-compact.jpg)](screenshots/13-touch-compact.jpg) |

10. **390 × 844 · funktioniert.** Das 220 × 440 Pixel große Spielfeld bleibt sichtbar. Die seitlichen Vorschauen kosten Breite, obwohl oberhalb und unterhalb des Felds Platz wäre.
11. **375 × 667 · fehlerhaft.** Das sichtbare Brett endet bei y = 557. Der Hinweis beginnt bei y = 515. Bei 20 Pixeln Zellhöhe sind damit zwei volle Reihen verdeckt, genau an der Landeposition.
12. **844 × 390 · funktioniert.** Pause, Vorschau und Hinweis haben eigene Bereiche. Auch mit Hinweis bleibt die Landefläche frei.
13. **568 × 320 · fehlerhaft.** Der Hinweis liegt über Hold. Die Pausentaste reagiert noch. Die Hinweise sollten vor Spielbeginn erklärt oder außerhalb der aktiven Spielfläche angeboten werden.

## Architektur und Tests

Die Trennung von [Core](../../packages/core/src/index.ts) und [Web](../../packages/web/src/game/GameHost.ts) ist erhaltenswert. Die Engine lässt sich ohne DOM ansteuern. Eingaben aus verschiedenen Quellen werden in gemeinsame Aktionen übersetzt. Die [Tests zum Soft Drop und zur Pause](../../packages/web/src/game/GameHost.test.ts) sowie die [Prüfung des finalen Spielstands](../../packages/web/src/ui/GameCanvas.highscore.test.tsx) schützen konkrete Fehlerfälle.

| Beobachtung | Einordnung |
| --- | --- |
| Drei neue Web-Engines ergaben dieselben ersten 14 Steine, `I L T J O S Z O T I S Z L J`. Ein expliziter Seed änderte die Folge. | Die Web-App lässt den Seed weg. Die Engine nimmt immer `123456789`. Die gewünschte Abwechslung im normalen Spiel ist eine Produktentscheidung. |
| Zwei Abonnenten derselben Engine erhielten nach Rotation und Hard Drop sechs bzw. null Ereignisse. | Jeder Timer leert dieselbe Warteschlange. Die App verteilt aktuell aus einem Abonnement weiter. Das Risiko entsteht bei einem weiteren Verbraucher. |
| Ein gespeichertes Snapshot-Board enthielt nach einem Hard Drop vier zusätzliche Zellen. Mit Seed 43 drehte sich ein J bei direktem `Rotate180` trotz `allow180: false`. | Das Board ist eine veränderliche Ansicht. Die Web-Eingabe filtert Rotationen, die Engine allein garantiert die Einstellung nicht. |
| [GameCanvas](../../packages/web/src/ui/GameCanvas.tsx) verwaltet unter anderem Spielsession, Dialoge, Musik und Highscores. Die Zeitmessung zählt Pausen mit. | Unabhängige Dialogzustände erlauben die beobachtete Überlagerung. Die angezeigte Zeit beeinflusst auch die Reihenfolge bei Punktgleichheit. |
| Der [Layouttest für Settings](../../packages/web/src/ui/SettingsModal.responsive.test.tsx) prüft CSS-Werte in jsdom. Der [Punktetest](../../packages/core/test/scoring_level.test.ts) prüft Anstieg und Datentypen. | Die Tests erkennen weder den gemessenen Überlauf noch einen falschen Punktebetrag. [Nächste Tests](Architecture-plan.md) |

## Klang und Dokumentation

Alle 14 Ogg-Dateien waren mit FFmpeg und im Browser dekodierbar. Der Speicherbedarf der dekodierten Samples lag bei 48 kHz bei rund 44,27 MiB. Das [Manifest](../../packages/web/src/audio/manifest.ts) enthält fünf Effekte ohne eigenen Aufruf im aktuellen Spielablauf. Der [Soundplan](Sound-plan.md) trennt Messwerte und gestalterische Vorschläge.

Die README erklärt Einstieg und Paketgrenzen. Mehrere ältere Pläne und Kommentare beschreiben frühere Zustände. Besonders relevant ist der abweichende Ausgabepfad des Musikskripts. Die [Dokumentationsaufgaben](Documentation-plan.md) enthalten die konkreten Stellen.

## Prüfgrenzen

Lokal liefen ESLint, TypeScript, 22 Core- und 146 Web-Tests in 44 Dateien sowie beide Builds erfolgreich mit Node 24.22.3 und pnpm 12.14.0. Es wurde kein entfernter CI-Lauf ausgewertet. Für Speicherproben wurden isolierte Testdaten und simulierte Browserdialoge verwendet.

Der integrierte Browser lief mit Tastatur und Maus. Die Bilder 10 bis 13 entstanden mit „Touch Controls → On“ bei veränderter Fenstergröße. Echte Fingerbewegungen, mobile Browserleisten, Screenreader, anhaltende Bildrate auf schwächeren Geräten und eine Hörprobe auf Lautsprechern oder Kopfhörern bleiben offen. Daraus folgt keine vollständige Barrierefreiheits- oder Gerätefreigabe.
