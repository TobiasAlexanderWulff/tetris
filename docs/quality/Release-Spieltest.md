# Release-Spieltest für v2.0.0

**14. Dezember 2026 · Smartphone-Test und Hörvergleich abgeschlossen** · [Abnahmebericht](Abnahme-v2.0.0.md) · [Roadmap](../product/v2.0.0-plan.md#m6--abnahme-und-veröffentlichung)

Der [Leitfaden](../../tools/release-playtest/guide.html) begleitet den geprüften M6-Build. Das Spiel läuft auf einer eigenen Seite ohne zusätzliche Bedienelemente. Die Einladung öffnet den Leitfaden im Browser des Smartphones. Die Zurück-Funktion des Browsers führt nach dem Spielen wieder zu den Hörproben.

## Eine Partie und zwei Hörproben

1. **Hochformat.** Browserleiste sichtbar lassen. Den Gestenhinweis lesen, den Stein drehen, verschieben, nach oben für Hold und nach unten für einen schnellen Fall wischen. Bleibt die letzte Reihe gut sichtbar?
2. **Pause.** Das Telefon drehen. Unter **Settings → Display → Background** den Fensterplatz auswählen und mit **Apply** übernehmen. Bleibt die Stellung verdeckt? Lässt sich der nächste Stein nach **Resume** direkt steuern?
3. **Querformat.** Eine längere Partie mit sichtbarer Browserleiste spielen. Zum Schluss die kleine Stadt ansehen und **Play Again** antippen. Auf Ruckler, Aussetzer und den Musikübergang achten.
4. **Hören.** Bei angenehmer Lautstärke dieselben [18 Sekunden mit Steinmotiven](../product/nachweise/m5-mit-steinmotiven.mp3) und [ohne Steinmotive](../product/nachweise/m5-ohne-steinmotive.mp3) vergleichen. Das T antwortet bei 2,25 s, die 4 + 4-Combo bei 6,67 s und das Quadrat bei 13,50 s. Die [zweite Probe](../product/nachweise/m4-partie.mp3) enthält Pause, Fortsetzen und Spielende. Beide Proben über Handylautsprecher und Kopfhörer hören.
5. **Rückmeldung.** Handy, Browser und den auffälligsten Moment nennen. Das Formular beginnt in allen Bereichen mit „Offen“. Es speichert die Notizen in diesem Browser, soweit der lokale Speicher verfügbar ist. **Feedback kopieren** bereitet den Text zum Einfügen in den Chat vor. Es erfolgt kein automatischer Versand.

## Den Test erneut bereitstellen

Im Projektstamm mit Node.js 24 und vorhandenem M6-Build ausführen. Der [Server](../../tools/release-playtest/preview.mjs) prüft die [M6-Prüfsumme](Abnahme-v2.0.0.md#geprüfter-stand) und hält die ausgelieferten Dateien für diese Sitzung im Speicher. Fehlt der Build, lässt er sich mit `pnpm build` erzeugen. Bei einer Abweichung zuerst die Änderungen und den Abnahmestand prüfen.

```bash
node --test tools/release-playtest/preview.test.mjs
node tools/release-playtest/start.mjs
```

Ohne Argument ist der [Spieltest am Rechner](http://127.0.0.1:5198/spieltest) nur auf dem Rechner selbst erreichbar. Für das Smartphone den [Starter](../../tools/release-playtest/start.mjs) stattdessen mit der privaten IPv4-Adresse der eigenen WLAN-Schnittstelle ausführen. Die folgende Adresse ist ein Beispiel. Der QR-Code benötigt `qrencode`.

```bash
node tools/release-playtest/start.mjs 192.168.1.23
```

Die Rechneransicht zeigt die Einladung als QR-Code. Im selben vertrauenswürdigen WLAN scannen und den Link im regulären Browser öffnen. Die Einladung setzt ein zeitlich begrenztes Cookie und leitet zur Testseite weiter. Die Übertragung im lokalen Netz erfolgt über HTTP. Wer den Einladungslink besitzt und den Rechner erreicht, kann während des Tests mitspielen. Der Server endet nach zwei Stunden oder mit Strg+C. Ein neuer Start erzeugt eine neue Einladung.

Testseite und Spiel verwenden Port 5198. Das Testprofil ist je Gerät, Browser und Adresse unabhängig von anderen Vorschauen. Ein erneuter Start auf derselben Adresse kann Einstellungen, Teststände und Notizen aus einem früheren Durchlauf enthalten. Für einen frischen Gestenhinweis einen neuen Browserkontext verwenden.

## Prüfnachweis

Drei [Server-Tests](../../tools/release-playtest/preview.test.mjs) prüfen die Trennung von Spiel und Leitfaden, den Zugang per Einladung sowie die Bereichsanfragen des Audioplayers. In Chromium wurden 1366 × 850, 390 × 844, 568 × 320 und 320 × 640 geprüft. Der Test umfasste den Spielstart, die Pause, die Rückkehr zum Leitfaden, beide Hörproben, den Variantenwechsel und das Wiederladen der Notizen. Der QR-Code der Rechneransicht ließ sich zur richtigen Einladung zurücklesen. Der Test über die WLAN-Adresse lief auf dem Rechner mit emuliertem Touch und stummem Ton.

Der Web-Build stimmt mit dem [auf GitHub geprüften Stand](Abnahme-v2.0.0.md#github-actions) überein. Beim [persönlichen Smartphone-Test](Abnahme-v2.0.0.md#smartphone-test) gefiel die Darstellung. Auch der [Hörvergleich](Abnahme-v2.0.0.md#hörvergleich) fiel positiv aus.
