# Dokumentation und Abnahme

**Arbeitspaket 6 · 12. Dezember 2026 · lokal bestanden** · [Prüfliste](README.md) · [Aktuelle Architektur nach arc42](../architecture/arc42-current.md) · [Ausgangsbefund](Review-1f317df.md)

Die erste Qualitätsrunde ist lokal abgeschlossen. Der aktuelle Stand lässt sich mit beiden geprüften Node-Versionen installieren, bauen und spielen. Der GitHub-Lauf für diese Änderungen und die Prüfungen am echten Gerät stehen aus. Die Paketversionen bleiben bei `0.1.0`. Über die Freigabe als `v1.0.0` ist noch zu entscheiden.

## 1. Welcher Stand geprüft wurde

Ausgangspunkt war der lokale Entwicklungszweig `dev` auf Basis von `1f317df68054134380a7eaefdc42742d808d84ff`. Zwei leere Verzeichnisse erhielten die versionierten und die neuen, nicht ignorierten Projektdateien einschließlich der lokalen Änderungen. Beide Kopien starteten ohne Git-Verzeichnis, installierte Abhängigkeiten oder Build-Ausgaben. Ein Checkout allein dieses Commits würde die Qualitätsrunde auslassen.

Die [README](../../README.md) führt von der Installation in die erste Partie. Die [Hilfe](../../packages/web/src/ui/HelpModal.tsx) zeigt die aktive Belegung. Das [aktuelle arc42-Dokument](../architecture/arc42-current.md#6-laufzeitsicht) folgt einem Spielzug bis zur Ausgabe und Wertung. [Inventur](../inventory/2026-12-12.md) und [ursprüngliches arc42-Dokument](../architecture/arc42.md) bleiben als Vergleich erhalten.

[Projektplan](../../plan.md), [Maus](../../MouseControls-plan.md), [Touch](../../MobileControls-plan.md) und [Audio](../../Audio-Plan.md) sind als frühere Entwürfe gekennzeichnet. Die [globale Rangliste](../../GlobalLeaderboard-Plan.md) bleibt eine Idee. Das Spiel speichert die Ergebnisse im Browser.

## 2. Abnahme wiederholen

Die [Paketdefinition](../../package.json) gibt pnpm 12.14.0 vor. Die [CI](../../.github/workflows/ci.yml) installiert mit [pnpm-lock.yaml](../../pnpm-lock.yaml). Im Repository gibt es keinen nachgewiesenen Build mit [package-lock.json](../../package-lock.json). Ob ein externer Dienst diese Datei benötigt, bleibt offen. Sie wurde beibehalten.

In einer frischen Kopie im Projektstamm ausführen. Für die automatisierte Vorschau muss Port 4179 frei sein. Playwright benötigt die zu seiner Version passende Chromium-Shell. Bei bereits installiertem Browser entfällt der Installationsschritt.

```bash
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm exec node --version
pnpm --filter @tetris/web exec playwright install --only-shell chromium
pnpm run check
pnpm run test:browser
pnpm preview
```

Die von Vite angezeigte Adresse in einem separaten Testprofil öffnen. Die [Prüfliste](README.md#wiederholbare-prüfung) mit Testdaten durchgehen und die Vorschau mit Strg+C beenden. Für die [Pegelprüfung](Sound-plan.md#messung-wiederholen) anschließend `pnpm dev` starten und `/src/test/audio.html` öffnen.

## 3. Lokale Ergebnisse

Beide Läufe erfolgten unter Fedora Linux 44 auf x86-64 mit pnpm 12.14.0. Die erste Installation lud 436 Pakete. Weitere Installationen nutzten den Paketcache. Jede Kopie hatte ihr eigenes `node_modules`. Playwright 1.66.0 meldete, dass es dieses Betriebssystem nicht offiziell unterstützt, und verwendete den Chromium-Build für Ubuntu 24.04 x64.

| Prüfung | Node.js 24.22.3 | Node.js 20.20.2 |
| --- | --- | --- |
| Installation mit festgeschriebenem Lockfile | bestanden | bestanden |
| ESLint und Typprüfung beider Pakete | bestanden | bestanden |
| Vitest im Spielkern | 52 von 52 | 52 von 52 |
| Vitest in der Web-App | 225 von 225 | 225 von 225 |
| Web- und Core-Build | bestanden | bestanden |
| [Playwright gegen den Web-Build](../../packages/web/e2e/game.e2e.ts) | 8 von 8 | 8 von 8 |
| Vorschau über HTTP | 19 von 19 Web-Dateien bytegleich zum Build | 19 von 19 Web-Dateien bytegleich zum Build |

Der direkte Vergleich aller 19 Web- und neun Core-Dateien ergab zwischen den beiden Node-Versionen keine Abweichung. Das Ergebnis gilt für diese Maschine und die geprüften Eingaben.

### Zuordnung zum lokalen Stand

Zum Abgleich vor einem Commit lassen sich die 161 Dateien der beiden Pakete und der folgenden Projektkonfiguration über ihre relativen Pfade und Inhalte identifizieren. Die Dokumentation im Projektstamm und unter `docs/` geht nicht in diese Prüfsumme ein. Der zweite Befehl erfasst die erzeugten Dateien. Beide Befehle setzen GNU-Werkzeuge und den Projektstamm als Arbeitsverzeichnis voraus.

```bash
git ls-files -co --exclude-standard -z -- packages package.json pnpm-lock.yaml \
  pnpm-workspace.yaml tsconfig.base.json .eslintrc.cjs .github/workflows/ci.yml |
  LC_ALL=C sort -z | xargs -0 sha256sum | sha256sum

find packages/core/dist packages/web/dist -type f -print0 |
  LC_ALL=C sort -z | xargs -0 sha256sum | sha256sum
```

| SHA-256 über die sortierte Dateiliste mit Einzelprüfsummen | Wert |
| --- | --- |
| Pakete und Konfiguration | `fbbca2cd353b9f8ef38d69d04744cce8798ef805789c03cc1826639865d8fca2` |
| Build-Ausgaben | `40b2a9cc821704837da8dc73a1bc21f786677c2e4f2eeabaa292539348acfd49` |

## 4. Spiel und Klang

- **Manuelle Stichprobe im Browser.** In der Vorschau mit Node 24 öffneten Umschalt+Tab und Enter die Hilfe. Escape brachte den Fokus zurück zu „Help“. Nach Start, Ablegen und Hold standen 40 Punkte auf der Anzeige. In der Pause ließ sich eine angefangene Tastenbelegung über „Close“ abbrechen. Nach dem Fortsetzen blieben der abgelegte Stein in Hold und die Punkte erhalten. Der nächste gewertete Spielzug erhöhte den Stand auf 97 Punkte. Die konkreten Punkte hängen von der jeweiligen Partie ab.
- **Automatisierte Prüfung.** Sechs [Layoutfälle](Architecture-plan.md#5-prüfungen-wiederholen) prüfen unter anderem Brett, Fokus und Fortsetzen. Zwei weitere Fälle prüfen Spielende mit Neustart und Neuladen sowie die Mausbedienung bei erhöhter Displayskalierung. Die [Zeitmessung](../../packages/web/src/ui/GameCanvas.highscore.test.tsx) bestätigt 12 Sekunden aktive Spielzeit bei 17 Sekunden einschließlich Pause. Ein früherer Eintrag bleibt erhalten.
- **Ton.** Die separate Web-Audio-Messung mit 48 kHz bestand 13 von 13 Schritten. Alle 14 Dateien ließen sich dekodieren. Die Samples belegten 44,27 MiB. Beim [isolierten Probeexport](Music-export.md) stimmten Dauer, Samplerate und gemessene Lautheit der Stücke mit den ausgelieferten Dateien überein. Die dekodierten Samples unterschieden sich. Die vorhandenen Audiodateien blieben unverändert.

## 5. GitHub und offene Abnahme

Der [erfolgreiche GitHub-Lauf vom 20. Oktober 2026](https://github.com/TobiasAlexanderWulff/tetris/actions/runs/39462742474) gehört zu `1f317df`. Das Protokoll weist Node.js 20.20.2, pnpm 12.14.0, Lint, Typprüfung und 22 Core- sowie 146 Web-Tests aus. Der damalige Workflow endete nach den Tests. Der lokale Lauf mit derselben Node-Version prüft die Kompatibilität, während die Ausführung auf dem GitHub-Runner noch aussteht.

| Offen vor der Freigabe | Abnahmekriterium |
| --- | --- |
| GitHub Actions | Beim nächsten Push oder Pull Request die Commit-ID abgleichen. Im selben Lauf müssen Installation, Lint, Typprüfung, Tests, Produktionsbuild, Chromium-Installation und Browsertests erfolgreich sein. |
| [Smartphone](Interface-plan.md#tests-und-offene-geräteprüfung) | Im Hoch- und Querformat mit sichtbarer Browserleiste drehen, verschieben, langsam ziehen, in beide Richtungen wischen und pausieren. Die letzte Reihe bleibt sichtbar. |
| [Hörprobe](Sound-plan.md#3-abnahme-und-offene-hörprobe) | Mit Kopfhörern und Handylautsprecher mindestens einen Schleifenwechsel hören. Auf Knacken, die Verständlichkeit von Hold sowie schnelle Hard Drops achten. |
| Release-Stand | Die [gesamte Prüfliste](README.md#wiederholbare-prüfung) am ausgewählten Commit wiederholen und die Ergebnisse einschließlich der Geräte und des CI-Links festhalten. |
