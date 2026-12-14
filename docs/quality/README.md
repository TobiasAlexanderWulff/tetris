# Qualitätsprüfung

**[M6 · Technische und gestalterische Abnahme für v2.0.0](Abnahme-v2.0.0.md)** ist abgeschlossen. Der Build bestand die lokalen Prüfungen und die CI. Smartphone-Test und Hörvergleich fielen positiv aus. Die [Freigabe](Abnahme-v2.0.0.md#freigabe) verweist auf das Release und erklärt die Prüfung des Downloads.

## Rückblick auf die Prüfung vor v1.0.0

**12. Dezember 2026 · Erste Qualitätsrunde auf `dev`** · [Abnahmeprotokoll](Documentation-plan.md) · [Aktuelle Architektur nach arc42](../architecture/arc42-current.md)

Alle sechs Arbeitspakete sind auf `dev` gesichert. In zwei frischen Kopien mit Node.js 20.20.2 und 24.22.3 bestanden jeweils Lint, Typprüfung, 277 Tests, beide Builds und acht Chromium-Tests. Die Build-Ausgaben waren bytegleich. [GitHub Actions](Documentation-plan.md#5-github-und-offene-abnahme) bestätigte den Projektcheck und die acht Chromium-Tests für `e7d0df0`. Die separate lokale [Pegelprüfung](Sound-plan.md#messung-wiederholen) bestand alle 13 Schritte.

**In dieser ersten Qualitätsrunde** blieben [Touch-Gesten auf einem Smartphone](Interface-plan.md#tests-und-offene-geräteprüfung) und die [Hörprobe mit Kopfhörern und Handylautsprecher](Sound-plan.md#3-abnahme-und-offene-hörprobe) offen. Die Prüfliste unten dient zur Wiederholung am vorgesehenen Release-Stand.

## Arbeitspakete

Der [Ausgangsbericht zu 1f317df](Review-1f317df.md) zeigt in 13 Screenshots unter anderem das Risiko eines unbeabsichtigten Neustarts. Auch der Datenverlust beim Abbruch eines Imports und der Restpegel bei Master null ließen sich damals reproduzieren. Die ersten drei Protokolle beschreiben die Korrekturen und die neuen Tests. Die Testzahlen in den einzelnen Protokollen beziehen sich jeweils auf den damaligen Stand.

| Reihenfolge | Aufgabe | Woran wir die Verbesserung erkennen |
| --- | --- | --- |
| 1 | [Highscores schützen](Highscores-plan.md) | Abbrechen und ungültige Daten lassen alle Einträge intakt. |
| 2 | [Navigation und Fokus](Navigation-plan.md) | Nur der sichtbare Dialog reagiert. Niemand verliert die Partie durch Tab-Navigation. |
| 3 | [Lautstärke und Sound](Sound-plan.md) | Null ist still. Nach dem Aufheben der Stummschaltung gilt der gewählte Pegel. |
| 4 | [Spielfeld und Bedienung](Interface-plan.md) | Wichtige Informationen liegen beim Brett. Die Landefläche bleibt immer sichtbar. |
| 5 | [Architektur und Tests](Architecture-plan.md) | Spielregeln, Ereignisse und Zustandswechsel haben eindeutige Zuständigkeiten und überprüfbare Ergebnisse. |
| 6 | [Dokumentation und Abnahme](Documentation-plan.md) | Eine frische Installation und die wichtigsten Spielabläufe sind anhand der Doku nachvollziehbar. |

## Wiederholbare Prüfung

Im Projektstamm nach der [Installation](../../README.md#quick-start) ausführen. Für v2.0.0 gehören beide JSON-Dateien aus [referenzen](../product/referenzen) zur Testumgebung. Die erste Zeile ist einmal je Playwright-Browserversion nötig.

```bash
pnpm --filter @tetris/web exec playwright install --only-shell chromium
pnpm run check
pnpm run test:browser
pnpm preview
```

Der Projektcheck stoppt beim ersten Fehler in Lint, Typprüfung, Tests oder Build. Die [Browsertests](Architecture-plan.md#5-prüfungen-wiederholen) starten eine isolierte Vorschau des gebauten Stands. Für die manuelle Prüfung mit `pnpm preview` ein separates Testprofil mit Wegwerfdaten verwenden.

Bei einer kleinen Änderung die betroffenen Zeilen prüfen. Zur Release-Abnahme alle Zeilen durchgehen und offene Punkte als solche festhalten.

| Bereich | Probe | Erwartetes Ergebnis |
| --- | --- | --- |
| Einstieg | Vor dem Start mit Tab und Umschalt+Tab zu Settings und Help wechseln. Mit Enter öffnen und mit Escape zurückkehren. Startknopf, Enter und Leertaste einzeln ausprobieren. | Der Fokus kehrt zur gewählten Aktion zurück. Nur „Start game“ beginnt die Runde. |
| Spiel | Verschieben, Drehen, Hold, Soft Drop und Hard Drop. Während eines Soft Drops pausieren und loslassen. | Vorschau und Spielfeld stimmen überein. Nach Fortsetzen hängt keine Eingabe fest. |
| Runde | 180° in der Pause umschalten, fortsetzen und die Zeit beim Spielende kontrollieren. | Die Einstellung gilt sofort. Die Partie bleibt erhalten. Nur die aktive Spielzeit zählt für neue Einträge. |
| Navigation | In Pause die Einstellungen öffnen, in beide Richtungen tabben, Escape drücken. Tastenbelegung beginnen und über Close abbrechen. | Keine Aktion hinter dem Dialog. Fokus kehrt zurück. Die nächste Taste wird normal verarbeitet. |
| Ergebnis | Partie beenden, Endstand und Rang mit Tabelle vergleichen, neu starten und Seite neu laden. | Eine Eintragung pro gewerteter Partie. In den Top 10 ist die eigene Runde markiert. Nur ein höherer Punktestand zählt als Rekord. |
| Daten | Import abbrechen, ungültige Daten, gültiges Zusammenführen und explizites Ersetzen getrennt prüfen. | Abbruch ändert nichts. Fehler sind sichtbar. Erfolgsanzeige entspricht dem gespeicherten Zustand. |
| Layout | Desktop 1366 × 768, schmales Fenster 390 × 844, Touch an bei 390 × 844, 375 × 667, 844 × 390 und 568 × 320. Ersten Gestenhinweis einbeziehen. | Der Hinweis erscheint vor dem Start. Alle 20 Reihen, Hold, Pause und Vorschau bleiben im Spiel frei. Dialoge sind ohne horizontales Scrollen nutzbar. |
| Wahrnehmung | Hohen Kontrast, alternative Farben und reduzierte Bewegung prüfen. | Aktiver Stein, Vorschau, Schatten und Fokus sind unterscheidbar. Rückmeldungen bleiben ohne Animation verständlich. |
| Klang | Master auf 0, dann 25 %, Mute an und aus. Musik und Effekte getrennt prüfen, pausieren, fortsetzen und neu starten. | Kein Ton bei null. Keine Pegelsprünge oder doppelten Musikstarts. |
| Code und Doku | Den konkreten Fehler vor und nach der Korrektur testen. Öffentliche Schnittstellen, TSDoc, Hilfe und README abgleichen. | Test prüft das beobachtbare Ergebnis. Änderungen haben einen klaren Ort und sind nachvollziehbar dokumentiert. |

## Kurzprotokoll für künftige Änderungen

```text
Stand und getestete Umgebung
Geänderter Ablauf und erwartetes Verhalten
Ergebnis von pnpm run check
Manuell geprüft mit Bildschirmgröße, Eingabegerät und ggf. Hörprobe
Beleg für die Änderung, z. B. Vergleichsbild oder konkreter Testfall
Offen gebliebene Punkte und Empfehlung zur Freigabe
```
