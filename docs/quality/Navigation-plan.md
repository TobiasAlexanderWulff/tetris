# Navigation, Fokus und laufende Partie

**Arbeitspaket 2 · am 12. Dezember 2026 lokal umgesetzt und geprüft** · [Ausgangsbefund zu 1f317df](Review-1f317df.md#spieltest) · [Prüfliste](README.md)

## 1. Verdeckte Aktionen verhindern

Vor der Korrektur ließ sich die Runde über die Einstellungen verwerfen. Im erneuten Browsertest sprang Umschalt+Tab auf den verdeckten Neustart. Enter setzte den Spielstand von 108 auf 0 Punkte. In Vorwärtsrichtung öffnete Tab gefolgt von Enter die Hilfe über den Einstellungen.

[GameCanvas](../../packages/web/src/ui/GameCanvas.tsx) unterscheidet jetzt Startbild, laufende Partie, Pause und Spielende. Nur während einer laufenden Partie nimmt der Spielhost Eingaben entgegen. Innerhalb der [Pause](../../packages/web/src/ui/PauseOverlay.tsx) ist genau eine Seite aktiv. Beim Wechsel in Einstellungen, Hilfe oder Neustartbestätigung wird das Pausenmenü aus dem DOM entfernt.

[DialogLayer](../../packages/web/src/ui/DialogLayer.tsx) öffnet einen nativen modalen Dialog, setzt den Fokus und hält Tab und Umschalt+Tab innerhalb seiner Bedienelemente. Das gilt auch für die Highscore-Dialoge in den Einstellungen. Seit [M4](../product/Partie-plan.md) teilen sich Einstellungen und Hilfe die [Reiter und den scrollbaren Inhalt](../../packages/web/src/ui/menus/Pages.tsx). Die [Menüauswahl](../../packages/web/src/ui/menus/MenuList.tsx) verbindet den Fokus mit der musikalischen Rückmeldung.

| Ausgangspunkt | Eingabe | Ergebnis |
| --- | --- | --- |
| Startbild | Klick auf „Start game“, Enter oder Leertaste | Die Runde beginnt ohne Hard Drop. Tab, Escape und reine Modifikatortasten starten keine Runde. |
| Spiel | Escape oder Pausentaste im Touch-Modus | Die Partie pausiert. Der Fokus liegt auf „Resume“. |
| Pause | „Settings“ oder „Help“ | Die gewählte Seite öffnet sich. „Back“ oder Escape führt zur auslösenden Schaltfläche zurück. |
| Highscore-Import | Escape | Nur der Import schließt sich. Der Fokus liegt auf „Import“. |
| Pause | „Resume“ oder Escape | Das Spielfeld erhält den Fokus. Die bisherige Partie läuft weiter. |
| Highscores nach Spielende | „Back“ oder Escape | Das Ergebnis bleibt erhalten. Der Fokus kehrt zu „Highscores“ zurück. |
| Spielende | „Main Menu“ oder Escape | Die App kehrt mit Fokus auf „Start Game“ zum Titel zurück. |

## 2. Tastenerfassung an den Dialog binden

Das [ControlsPanel](../../packages/web/src/ui/ControlsPanel.tsx) verarbeitet die neue Taste direkt am fokussierten Knopf. Jede Aktion hat einen eigenen zugänglichen Namen, etwa „Rebind Move Left“. Es gibt keine globalen Listener für die Aufnahme mehr.

Escape, „Cancel“, Tab und ein Fokuswechsel brechen die Aufnahme ab. Nach „Rebind → Back“ setzt schon das erste Escape die Partie fort. Modifikatortasten werden erst beim Loslassen zugewiesen. So kann man mit Umschalt+Tab zurückgehen und weiterhin Umschalt allein für Hold wählen.

## 3. Neustart vereinheitlichen

In der Pause fragt „Restart“ vor dem Verwerfen der Partie nach. „Cancel“ erhält anfänglich den Fokus. Abbrechen oder Escape führt zurück zu „Restart“. Nach dem Spielende startet „Play Again“ sofort eine neue Runde. Im Browsertest begann die neue Runde mit 0 Punkten und dem gespeicherten Rekord von 244 Punkten.

## Abnahme

Die folgenden Ergebnisse dokumentieren die erste Qualitätsrunde. Die [Abnahme von M4](../product/Partie-plan.md#lokale-abnahme) ergänzt die neuen Menüs und den Weg bis zur nächsten Runde.

`pnpm run check` war mit Lint, Typprüfung, 22 Core-Tests, 192 Web-Tests und beiden Builds erfolgreich. Die zehn neuen [Navigationstests](../../packages/web/src/ui/GameCanvas.navigation.test.tsx) verwenden die echte Engine und Eingabeverarbeitung. Für jsdom ersetzen sie die Canvas-Ausgabe und den Web-Audio-Adapter. Die [Tests zum Einstieg](../../packages/web/src/ui/GameCanvas.start.test.tsx) und [zur Pause](../../packages/web/src/ui/PauseOverlay.test.tsx) prüfen zusätzlich die Bestätigung vor dem Neustart.

Im Produktionsbuild blieben bei zwei Durchläufen mit 102 und 42 Punkten der Punktestand, der gehaltene Stein und alle fünf Vorschauen erhalten. Die Prüfung verglich die angezeigten Werte sowie Farbe und Position der Vorschauzellen vor und nach dem Menübesuch. Die folgenden Aufnahmen zeigen den zweiten Durchlauf bei 1366 × 768.

| Pause | Einstellungen nach Umschalt+Tab | Nach Enter und Escape |
| --- | --- | --- |
| [![Resume ist fokussiert](screenshots/navigation/pause-1366.jpg)](screenshots/navigation/pause-1366.jpg) | [![Close ist fokussiert](screenshots/navigation/settings-1366.jpg)](screenshots/navigation/settings-1366.jpg) | [![Fortgesetzte Partie mit 42 Punkten](screenshots/navigation/resume-1366.jpg)](screenshots/navigation/resume-1366.jpg) |

Die Einstellungen zeigten bei 1366 × 768, [375 × 667](screenshots/navigation/bindings-375.jpg) und [568 × 320](screenshots/navigation/bindings-568.jpg) keinen horizontalen Überlauf. Im Querformat blieb der Fokusrahmen auch beim Scrollen sichtbar. Die [Neustartbestätigung](screenshots/navigation/restart-375.jpg) war bei 375 × 667 vollständig erreichbar.

Die Prüfung erfolgte im integrierten Browser mit Tastatur und simulierten Fenstergrößen. Eine Prüfung mit Screenreader und auf einem physischen Mobilgerät steht aus.
