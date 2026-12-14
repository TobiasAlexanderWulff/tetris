# Produktvision für v2.0.0

**14. Dezember 2026** · [Roadmap für v2.0.0](v2.0.0-plan.md) · [Spieltests 01 bis 18](Weiterentwicklung-plan.md) · [Heutiges Spiel](../../README.md)

> Du findest deinen Rhythmus. Licht und Musik spielen mit.

Du öffnest das Spiel, weil du den Kopf frei bekommen willst. Auf dem Dach schläft eine Katze neben dem Radio. Die ersten vertrauten Töne setzen ein. Du drehst einen Stein, siehst eine Lücke, lässt ihn einrasten. Das Tempo steigt. Für eine Weile gibt es nur das Brett, die Musik und die nächste gute Stelle.

## Wofür man zurückkommt

Für Menschen, die im Browser eine kurze Pause einlegen oder in einer längeren Partie versinken wollen, bleibt der **Marathon mit steigender Fallgeschwindigkeit** das Herz des Spiels. Abschalten gelingt durch Konzentration. Du kommst an einen vertrauten Ort zurück und findest mit jeder neuen Steinfolge einen anderen Rhythmus. Eine einzige Runde darf schon ein guter Abschluss sein.

**An der zehnten Reihe soll man das Spiel erkennen.** Der Stein rastet ein. Ein Lichtstreifen läuft von der Mitte der Reihe zu beiden Rändern. Die Levelanzeige springt um, das Tempo steigt. Auf dem Dach hebt die Katze den Kopf. Gegenüber bilden vier Fenster ein T. Eine zweite Stimme greift das Spielthema auf. Der nächste Stein ist schon unterwegs.

Am **Fensterplatz** fährt im selben Moment ein Zug über die Brücke. Unter dem Sternenhimmel von **Minimal** leuchten nur zwei Ecken kurz auf. Die Fenster darf man erst in der fünften Partie entdecken. Das neue Tempo muss man schon in der ersten verstehen.

## Eine Partie in vier Momenten

| [Ankommen](Spielerlebnis.md#ankommen) | [Spielen](Spielerlebnis.md#in-den-rhythmus-finden) | [Pause](Spielerlebnis.md#kurz-unterbrechen) | [Spielende](Spielerlebnis.md#die-lichter-gehen-an) |
| --- | --- | --- | --- |
| [![Start Game über der kleinen Bahn und der schlafenden Katze.](concepts/spieltest-12b.png)](concepts/spieltest-12b.png) | [![Am Dach leuchten die Fenster beim ersten Levelwechsel.](concepts/spieltest-16-dach.png)](concepts/spieltest-16-dach.png) | [![PAUSED und Resume in der Mitte verdecken die Spielsituation.](concepts/spieltest-11-pause.png)](concepts/spieltest-11-pause.png) | [![Das Ergebnis über einer kleinen beleuchteten Stadt.](concepts/spieltest-13.png)](concepts/spieltest-13.png) |
| Ein Tastendruck oder Tippen auf **Start Game** genügt. | Der nächste Stein lässt sich sofort spielen. | **Resume** führt an genau dieselbe Stelle zurück. | Zehn Häuser erzählen, wie du gebaut hast. **Play Again** ist sofort bereit. |

Die Bilder stammen aus verschiedenen Spieltests. In einer Partie bleibt der gewählte Ort erhalten, bis du ihn selbst wechselst. Die [Beispielpartie am Fensterplatz](Spielerlebnis.md) zeigt den ganzen Weg.

## Was wir aus den Spieltests übernehmen

[Spieltest 18](Weiterentwicklung-plan.md#spieltest-18) hat im Gesamteindruck überzeugt. Er verbindet die folgenden Entscheidungen zu einer gemeinsamen Referenz für v2.0.0. Die Studien sind eigenständige Prototypen. Den Stand des Webspiels beschreibt [arc42](../architecture/arc42-current.md).

| Bereich | Entscheidung für v2.0.0 |
| --- | --- |
| [8-Bit-Oberfläche](Gestaltung.md#weniger-glanz-auf-den-steinen) | Pixelschrift, dunkles Raster und seidenmatte Steine mit engem Lichtsaum verbinden Brett, Hold und Vorschau. Auf kleinen Bildschirmen weicht zuerst die Kulisse. Alle zwanzig Reihen und die Landeposition bleiben sichtbar. |
| [Reihenlicht](Gestaltung.md#reihenlicht-und-menüs) | Ein bis vier Reihen leuchten direkt dort auf, wo sie geschlossen wurden. Anzahl und Lage der Lichtspuren bleiben auch ohne die Abstufung von Türkis bis Gold verständlich. |
| [Musik und Spielgeräusche](Klangbild.md) | Das per Code erzeugte 8-Bit-Thema **B · Lichtwechsel** trägt die Partie. Drehen, Hold und Aufprall klingen sofort. Eine leise zweite Stimme antwortet auf Reihen und Levelwechsel. Die zusätzlichen Steinmotive aus Variante C nutzen ruhige Lücken. Melodie und Bass laufen ungestört weiter. |
| [Acht Reihen in Serie](Klangbild.md#acht-reihen-am-stück) | Zwei Vierer direkt hintereinander verdienen einen besonderen Anschlag mit sanftem Ausklang wie in Test 07. Auf dem Dach und am Fenster überrascht eine zufällige Szene am Himmel. Minimal bleibt beim kurzen Lichtakzent. Die Wertung bleibt gleich. |
| [Persönlicher Ort](Gestaltung.md#was-sich-persönlich-auswählen-lässt) | Dachkonzert, Fensterplatz und Minimal sind von Anfang an frei wählbar. Im Hauptmenü und in der Pause zeigt die Vorschau dieselbe Beispielstellung. Die bestätigte Wahl bleibt beim nächsten Besuch erhalten. |
| [Menüs](Spielerlebnis.md#ankommen) | Die Abendfahrt mit kleiner Bahn und Katze gibt dem Titel Charakter. Auswahl und Bestätigung haben eigene sanfte Töne. Die Katze am Radio begleitet die Einstellungen, das aufgeschlagene Buch die Hilfe mit kleinen Spielbeispielen. |
| [Unterbrechung](Spielerlebnis.md#kurz-unterbrechen) | **PAUSED** und **Resume** stehen im Mittelpunkt. Die Musik wird ruhiger. Brett, Landeposition, Hold und Vorschau sind auch hinter Hilfe und Einstellungen vollständig verdeckt. |
| [Abschluss](Spielerlebnis.md#die-lichter-gehen-an) | Die Stadt entsteht aus den zehn Spalten des letzten Stapels. Punkte, Reihen, Level, aktive Zeit und lokales Ergebnis sind sofort lesbar. Weiterspielen, Rangliste und Rückkehr zum Menü bleiben während der letzten Töne erreichbar. |

## Beim ersten Start

Der erste Marathon beginnt im **[Dachkonzert](Drei-Orte-plan.md#bildvergleich)**. Die Katze sitzt am Radio, gegenüber gehen die Fenster an. Wer lieber im Regen am Fenster spielt oder nur die Sterne sehen will, kann schon vor dem ersten Zug den Ort wechseln.

**Die dezenten [Steinmotive](Klangbild.md#zehn-minuten-im-vergleich) sind eingeschaltet.** In einer ruhigen Lücke kann das T eine kurze Melodie anstimmen. Das Quadrat pendelt zwischen zwei Tönen. Bei schnellen Ablagen lässt die zweite Stimme Platz. Die Motive lassen sich gemeinsam ausschalten. Die Antworten auf Reihen, Levelwechsel und Combos bleiben hörbar.

Das Spiel merkt sich beide Entscheidungen unabhängig voneinander. Die [Roadmap](v2.0.0-plan.md#entscheidung-über-die-startwerte) hält fest, warum wir diese Startwerte gewählt haben und wie wir sie prüfen.

## Wo wir Grenzen ziehen

- **Der Takt ist freiwillig.** Musikalisches Timing bringt keine Punkte. Stummes Spiel, hoher Kontrast, alternative Farben und reduzierte Bewegung bieten dieselben Informationen und Chancen. Ausgelassene Akzente verfallen.
- **Das Spiel bestimmt das Tempo.** Eine hohe Steinwand bringt bereits genug Spannung. Warnblitze, Kamerafahrten und zusätzliche Tonspuren bei schnellen Zügen würden den Blick vom Brett wegführen.
- **Jede Runde steht für sich.** Neue Partien erhalten eine zufällige Steinfolge. Mit demselben Seed, denselben Regeln und Eingaben pro Simulationsschritt bleiben Brett, Punkte und Level gleich. Neue Ergebnisse zählen nur aktive Spielzeit. Frühere Einträge bleiben erhalten.
- **Der Einstieg bleibt kurz.** Zusätzliche Modi, Pflichtaufgaben, Konten und Freischaltungen liegen außerhalb von v2.0.0. Die Rangliste bleibt lokal. Der [Vorschlag für eine globale Rangliste](../../GlobalLeaderboard-Plan.md) ist ein eigenes Vorhaben. Vorbereitete Spielstände und Demo-Tasten gehören zu den Spieltests.

## Woran wir die Vision prüfen

Beim ersten Levelwechsel fragen wir, wo der Blick hinging und ob der nächste Stein wie beabsichtigt gelandet ist. Nach einer Pause prüfen wir, ob man die Unterbrechung sofort erkennt und ohne Suchen weiterspielt. Nach einer längeren Partie interessiert uns, welche Fassung jemand freiwillig noch einmal spielen würde und weshalb.

**Was passiert, wenn man ein Detail vollständig übersieht oder überhört?** Bei einer Reaktion der Kulisse darf daraus kein Nachteil entstehen. Wenn sich zwei Ideen in die Quere kommen, vereinfachen wir zuerst die Inszenierung.

[Beide Orte mit Musik vergleichen](concepts/lichtstudien.html) · [Vier Spielmomente anhören](Klangbild.md#vier-momente-im-marathon) · [Umsetzung und Abnahme](v2.0.0-plan.md)
