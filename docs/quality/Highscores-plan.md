# Highscores vor unbeabsichtigtem Überschreiben schützen

**Arbeitspaket 1 · am 12. Dezember 2026 lokal umgesetzt und geprüft** · [Ausgangsbefund zu 1f317df](Review-1f317df.md) · [Prüfliste](README.md)

## 1. Abbruch sicher machen

Im ursprünglichen Einstellungsdialog bedeutete „Cancel“ beim zweiten Schritt „Replace“. Der Komponententest reproduzierte den Verlust eines Rekords von 999 Punkten. Nach dem Abbruch standen nur noch die 100 Punkte aus der älteren Liste im Speicher.

Der [Importdialog](../../packages/web/src/ui/HighscoreImport.tsx) zeigt in der Vorschau pro Modus den Bestand, die Zahl der eingehenden Einträge und die Größe beider möglichen Ergebnislisten. **Merge** ist die Standardaktion. **Replace…** öffnet eine eigene Bestätigung. **Cancel** und Escape beenden den Import bis dahin ohne Schreibzugriff. Der Fokus kehrt zu **Import** zurück.

- Nur die aufgeführten Modi sind betroffen. Beim Zusammenführen bleiben die besten Ergebnisse bis zum konfigurierten Limit erhalten, standardmäßig 50 je Modus.
- Pro ID und Modus zählt das besser platzierte Ergebnis. Ältere Einträge ohne ID erhalten bei der Migration eine neue ID. Erneute Importe solcher Altdaten lassen sich daher nicht sicher als Duplikate erkennen.
- Eine explizit leere Liste bleibt beim Zusammenführen ohne Wirkung. Beim Ersetzen weist der Dialog auf die Löschung hin. Erst **Confirm replacement** wendet sie an.
- **Clear All** hat eine eigene Bestätigung für alle Modi. Der anfängliche Fokus liegt auf **Cancel**.

## 2. Erst vollständig prüfen, dann schreiben

Die [Validierung](../../packages/web/src/highscore/manifest.ts) prüft alle Listen und Einträge. Sie akzeptiert gültige ältere Datensätze, auch mit numerischen Zeichenketten. Eine ungültige Liste oder ein fehlerhafter Eintrag stoppt den gesamten Import. Die Fehlermeldung nennt den Modus und bei einem fehlerhaften Eintrag dessen Position ab 1.

Die [Importlogik](../../packages/web/src/highscore/transfer.ts) berechnet die Vorschau ohne Schreibzugriff. Ändert sich eine betroffene Liste zwischen Vorschau und Bestätigung, ist eine neue Vorschau nötig. Kann die App den vorhandenen Bestand nicht zuverlässig lesen, bricht sie auch das Speichern eines neuen Rekords und den Export der betroffenen Daten ab.

**Grenze des Verfahrens** · Der [Speicheradapter](../../packages/web/src/highscore/storage.local.ts) schreibt pro Modus einen eigenen Schlüssel. Scheitert ein späterer Zugriff, versucht er, frühere Änderungen in umgekehrter Reihenfolge zurückzunehmen. Scheitert auch die Wiederherstellung, nennt die Meldung beide betroffenen Seiten des Fehlers. Bei einem Tab-Absturz oder zeitgleichen Schreibzugriffen mehrerer Tabs ist eine vollständige Rücknahme nicht garantiert.

## 3. Rückmeldung verlässlich machen

Die [Highscore-Verwaltung](../../packages/web/src/ui/HighscoreControls.tsx) bestätigt einen Export erst nach erfolgreichem Kopieren. Bei fehlender oder verweigerter Zwischenablage bietet sie das vollständige JSON zum manuellen Kopieren an. Nach Import und Löschversuch liest das Spiel die Rekorde neu. Schlägt das Speichern am Spielende fehl, zeigt die [Ergebnisansicht](../../packages/web/src/ui/GameOverOverlay.tsx) eine Fehlermeldung und vergibt keinen Rang.

## Abnahme

`pnpm run check` war mit Lint, Typprüfung, 22 Core-Tests, 182 Web-Tests und beiden Builds erfolgreich. Gegenüber dem Ausgangsstand kamen 36 Testfälle hinzu.

| Prüfung | Beobachtung und Beleg |
| --- | --- |
| [Import und Speicherung](../../packages/web/src/highscore/integrity.test.ts) | Ungültiges JSON, fehlende Listen, falsche Werte im zweiten Modus und beschädigter Bestand verhindern den Schreibzugriff. Tests vergleichen die gespeicherten Zeichenketten. Speicherplatzmangel, verweigerte Zugriffe und gescheiterte Rücknahme wurden simuliert. |
| [Einstellungsdialog](../../packages/web/src/ui/SettingsModal.highscores.test.tsx) | Abbruch, Escape, Vorschau, Ersetzen, leere Listen und geänderte Daten zwischen Vorschau und Bestätigung sind abgedeckt. Die Tests simulieren fehlende, verweigerte und verzögert erfolgreiche Clipboard-Zugriffe. |
| [Spielanzeige](../../packages/web/src/ui/GameCanvas.start.test.tsx) und [Spielende](../../packages/web/src/ui/GameCanvas.highscore.test.tsx) | Import und Löschen aktualisieren den Rekord ohne Neustart. Ein Speicherfehler erzeugt keine Rangmeldung. Die bisherigen [Merge- und Replace-Tests](../../packages/web/src/highscore/index.test.ts) bestehen weiterhin. |
| Browser bei 1366 × 768 | Nach dem Zusammenführen stieg der Rekord von 100 auf 999 Punkte. Die [Erfolgsmeldung](screenshots/highscores/merge-1366.jpg) war ohne manuelles Scrollen sichtbar. |
| Browser bei 375 × 667 | [Ungültige Liste](screenshots/highscores/invalid-375.jpg) und Escape nach der [Warnung vor einer leeren Liste](screenshots/highscores/replace-375.jpg) ließen 999 Punkte bestehen. Erst bestätigtes Ersetzen änderte den Rekord auf 100. Nach bestätigtem Löschen blieb die Anzeige auch nach dem Neuladen leer. |

Der Browsertest lief mit dem Produktionsbuild auf einem separaten lokalen Port und ausschließlich mit Testdaten. Die Fenstergrößen wurden im Browser eingestellt. Eine Prüfung auf einem physischen Mobilgerät steht aus.
