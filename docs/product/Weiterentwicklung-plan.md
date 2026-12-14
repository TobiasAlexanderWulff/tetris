# Spieltests 01 bis 18

**Protokoll der Prototypen · 13. Dezember 2026** · [Produktvision](Produktvision.md) · [Roadmap für v2.0.0](v2.0.0-plan.md) · [Architektur heute](../architecture/arc42-current.md)

**[Spieltest 18](#spieltest-18) ist die gemeinsame Referenz für die weitere Planung.** Er verbindet die [Kulissenauswahl aus Test 17](#spieltest-17) mit Dachkonzert, Fensterplatz und Minimal, das Reihenlicht, Settings und Help aus [Test 15](#spieltest-15) und das [Hauptmenü mit Menütönen aus Test 12b](#spieltest-12b). Dazu kommen die [seidenmatten Steine aus Test 10](concepts/spieltest-10.png), die [8er-Combo aus Test 07](Klangbild.md#combos-am-fensterplatz), die [Pause aus Test 11](#spieltest-11) und die [kleine Stadt aus Test 13](#spieltest-13).

Die [ersten beiden Klangtests](Klangbild.md#erster-spieltest) und die folgenden Etappen dokumentieren den jeweiligen Versuch. Tastenkürzel, vorbereitete Stellungen und Testmenüs beziehen sich auf die genannten Offline-Dateien. Die [Roadmap](v2.0.0-plan.md) legt den geplanten Umfang für das Webspiel fest.

## Die Abnahme von v1.0.0 bleibt eigenständig

Für den [bisherigen Stand](../quality/Documentation-plan.md#5-github-und-offene-abnahme) sind noch die Gestenprüfung auf einem Smartphone in beiden Ausrichtungen, die Hörprobe über Kopfhörer und Handylautsprecher sowie die vollständige Prüfliste am gewählten Release-Commit offen. Die positiven Rückmeldungen zu den Studien gelten für die Entwürfe. Die neue Gestaltung ist keine Voraussetzung für die Freigabe von v1.0.0.

## 1. Den ersten Levelwechsel spielen

**Spieltest 03 ist als separate Offline-Datei verfügbar.** `Fensterplatz-Spieltest-03.html` bietet einen vorbereiteten Levelwechsel und den freien Marathon mit der bisherigen Steuerung. Das Hauptspiel bleibt unverändert. Die Testfassung speichert ihre Einstellungen und die Rangliste für den freien Marathon separat.

Der Fensterplatz eignet sich als erster Versuch, weil der Zug durch beide Fenster zieht. Wenn diese Bewegung den nächsten Zug stört, fällt das hier besonders auf. Die Standardkulisse stand bei diesem Versuch noch nicht fest.

### Den Übergang vergleichen

1. **Levelwechsel testen** startet mit neun gelöschten Reihen. Das T mit der Leertaste oder einer schnellen Wischgeste nach unten ablegen. Danach direkt weiterspielen.
2. In der Pause **Zugfahrt** ausschalten und über **Neustart / Menü** die gleiche Partie neu starten. Regen, Stadt und die Musik bleiben gleich. Die vorbereitete Partie zählt bei beiden Durchgängen nicht für die Rangliste.
3. Über **Hauptmenü** und **Marathon starten** eine freie Partie mit zufälliger Steinfolge spielen. Für den Klangvergleich bei gleicher Kulisse nur **Steinmotive** umschalten. Der Schalter betrifft die leisen Antworten auf T und Quadrat. Beide Schalter sind Versuchswerkzeuge.

### Den Spielstand reproduzieren

Im separaten Quellarchiv `Fensterplatz-Quellen-03.zip` spielt `checkpoint.mjs` mit der Standardkonfiguration und Seed 613 genau 31 Steine. Pro Tick von 1/60 Sekunde verarbeitet die Engine eine Eingabe. Nach 121 weiteren Ticks ohne Eingabe steht das T sichtbar über der Lücke. Die Übergabe erfolgt bei 2.342 Punkten, Level 0 und neun Reihen. Erst jetzt starten Spielzeit, Musik und Kulisse.

Die [Spielsitzung](../../packages/web/src/game/GameSession.ts) erhält die [Ereignisse](../../packages/core/src/types/index.ts) der Engine. Die [Wertung](../../packages/core/src/game/scoring.ts) bestimmt den Levelwechsel. Im Versuch werden `LinesCleared` und `LevelChanged` derselben Ablage zusammen ausgewertet. Der Levelakzent ersetzt den gewöhnlichen Reihenklang. Seit Test 05 hat bei einer gleichzeitigen [8er-Combo](Klangbild.md#acht-reihen-am-stück) deren Motiv Vorrang. Der Zug beginnt seine Fahrt beim Wechsel und hält in der Pause an. Die Zeitmarke 14,66 Sekunden gehört ausschließlich zur Aufnahme.

**Entscheidung.** Nach dem vorbereiteten Wechsel eine freie Partie über mehrere Level spielen. Zuerst offen fragen, was aufgefallen ist. Dann prüfen, ob ein Stein übersehen, ein Zug für die Musik verzögert oder ein Spielgeräusch überhört wurde. Bei Ablenkung die betreffende Reaktion einzeln abschwächen und dieselbe Stelle wiederholen. Bleibt die Szene auch unter Druck angenehm, übernehmen wir ihre Intensität für die nächste Etappe.

## 2. Die gemeinsame Oberfläche im ganzen Marathon prüfen

**Spieltest 08 liegt als separate Offline-Datei vor.** In `Fensterplatz-Spieltest-08.html` beginnt **Spielbild testen** in der Stellung aus dem [8-Bit-Entwurf](Gestaltung.md). Mit Seed 631148 legt die Engine drei Steine ab und nimmt den blauen Stein in Hold. Beim Einstieg stehen 122 Punkte auf der Anzeige. Die vorbereitete Partie zählt wie die anderen Übungen nicht für die Rangliste.

1. Mit **V** auf dem aktiven Brett zwischen **8-Bit** und **Bisher** wechseln. Die Partie läuft weiter. Bei eigener Belegung von V und auf dem Touchscreen lässt sich die Darstellung in der Pause über **Spielbild** wechseln.
2. Unter **4 + 4** den hohen Stapel ansehen und zweimal die Leertaste drücken oder zweimal schnell nach unten wischen. Bleiben die freie Spalte und die Landeposition auch beim zweiten Vierer gut erkennbar?
3. Über **Marathon** eine freie Partie spielen. Welche Anzeige liest man bei steigendem Tempo zuerst? Wie schnell findet der Blick von der Vorschau zurück zur richtigen Lücke?

[Spielbare Teststellung bei 1366 × 768 ansehen](concepts/spieltest-08.png) · Der Browserlauf prüft elf Fenstergrößen einschließlich simulierter Touchscreens. Die Beurteilung im freien Spiel und auf einem echten Smartphone steht noch aus.

Die [Spieltests 08 bis 10](Gestaltung.md#weniger-glanz-auf-den-steinen) zeigen dieselbe Stellung mit glänzenden, matten und seidenmatten Steinen. Für die nächsten Versuche gilt Seidenmatt auf dem Brett, in Hold und in der Vorschau.

### Spieltest 11

**Spieltest 11 bleibt vorerst die Referenz für Pause und Wiedereinstieg.** Die [mittige Pause](Spielerlebnis.md#kurz-unterbrechen) lässt sich in `Fensterplatz-Spieltest-11.html` ausprobieren. Die Schalter für Steine, Combos, Zug und Steinmotive stehen unter **Settings**. Die Pause selbst zeigt die vier Aktionen aus dem Entwurf.

1. **Pause testen** wählen. Den ersten Stein mit der Leertaste oder einer schnellen Wischgeste nach unten ablegen. Nach dem Vierer setzt die Übung nach 1,75 Sekunden einmalig aus. Für einen Moment wegsehen.
2. Beim Zurückschauen sollen die beiden goldenen Balken und **PAUSED** sofort ins Auge fallen. Die Stadt bleibt sichtbar, die Stellung ist verdeckt. **Resume** ist bereits ausgewählt.
3. Mit **Resume** oder **Esc** fortsetzen und den zweiten Vierer bewusst ablegen. Findet der Blick die freie Spalte sofort wieder? Geht die [ruhigere Musik](Klangbild.md#musik-in-der-pause) so ins Spielthema über, dass man beim nächsten Zug schon wieder im Rhythmus ist?

In **4 + 4** und im **Marathon** entscheidet man mit der Pausentaste oder **Esc** selbst über den Zeitpunkt. Den Versuch einmal ohne Ton und anschließend in einer schnellen freien Partie wiederholen. Beobachten, ob die erste Eingabe nach der Pause wie beabsichtigt ankommt.

[Pause am Rechner](concepts/spieltest-11-pause.png) · [Pause im Hochformat](concepts/spieltest-11-mobil.png) · Der Browserlauf prüft die Pause bei 13 Fenstergrößen. Der Wiedereinstieg bei hohem Tempo und auf einem echten Smartphone bleibt für den längeren Spieltest offen.

### Spieltest 12

**Vom Hauptmenü zum ersten Zug.** In `Fensterplatz-Spieltest-12.html` liegt **Start Game** schon im Fokus. Der Rahmen bleibt beim Start stehen. Die Skyline aus seidenmatten Steinen weicht dem leeren Brett. Erst jetzt läuft die Spielzeit.

1. Mit **Enter**, Leertaste oder einem Tippen direkt starten. Fällt der Blick von der Auswahl auf die richtige Stelle für den ersten Zug?
2. Über **Esc → Restart → Hauptmenü** zurückkehren. Mit **↓** auf **Settings** und mit **↑** zurück zu **Start Game** wechseln. Ein paar Takte zuhören und mit **Enter** starten. Fühlt sich der Einsatz des Schlagzeugs wie eine Fortsetzung der Menümusik an?
3. **Settings** und **Help** einzeln öffnen und mit **Esc** schließen. Die Auswahl soll auf dem zuletzt besuchten Eintrag bleiben. Unter **Settings → Spieltests** sind die Übungen **Pause**, **4 + 4**, **Combo**, **Level** und **Spielbild** erreichbar.

[Start am Rechner](concepts/spieltest-12-start.png) · [Erster Besuch im Hochformat](concepts/spieltest-12-mobil.png) · Der Browserlauf vergleicht den Rahmen vor und nach dem Start bei 15 Fenstergrößen. Touch wurde im Browser simuliert.

### Spieltest 12b

**[Abendfahrt](concepts/spieltest-12b.png) und die [Menütöne](Klangbild.md#menütöne) bleiben vorerst die Referenz für das Hauptmenü.** Die Kombination aus Nachtlinie und Dachgast zeigte gleichzeitig zwei Stadtansichten. In `Fensterplatz-Spieltest-12b.html` fährt die kleine Bahn nach ein paar Sekunden hinter den Steinen vorbei, auf denen die Katze döst. Oben bleibt Platz für Mond und Sternbild. Die spätere Wahl der Standardkulisse bleibt offen.

1. Mit **3** zur bisherigen Kombination und mit **4** zurück zur Abendfahrt wechseln. Auf dem Touchscreen schaltet ein Tippen auf den Schriftzug durch die Motive. Bleibt **Start Game** auch während der Durchfahrt der erste Blickfang?
2. Mit **↓** auf **Settings** wechseln und mit **Enter** öffnen. Mit **Esc** zurückkehren, mit der Maus über **Help** und **Start Game** fahren und die Partie starten. Lassen sich [Wechsel, Öffnen und Spielstart](Klangbild.md#menütöne) auch mit geschlossenen Augen unterscheiden?
3. Zum Vergleich unter **Settings → Menütöne** nur die neuen Klänge ausschalten. Auch beim mehrfachen Wechseln soll das musikalische Thema gut zu hören sein.

### Spieltest 13

**Die beleuchtete Stadt aus dem letzten Stapel bleibt vorerst im Ergebnisbild.** In `Fensterplatz-Spieltest-13.html` lassen sich beide Abschlüsse mit demselben [letzten Zug](concepts/spieltest-13-stapel.png) ausprobieren. Die Übungen nutzen eigene Beispielranglisten. Nur der freie Marathon speichert neue Ergebnisse in der lokalen Rangliste des Spieltests.

1. Im Hauptmenü **E** drücken oder **Settings → Spieltests → Spielende** wählen. Die Musik ein paar Takte laufen lassen. Mit der Leertaste oder **Ablegen** den letzten Stein setzen. Was fällt beim [Ergebnis](concepts/spieltest-13.png) zuerst auf?
2. Mit **V** oder einem Tippen auf die Stadt zwischen den beiden Ansichten wechseln. Erkennst du den Stapel in den Dächern wieder? Punkte, Rang und Musik bleiben beim Vergleich gleich.
3. Im Demo-Ergebnis oder im Hauptmenü **B** drücken. Auf dem Touchscreen über **Main Menu → Settings → Spieltests → Rekord** wechseln. Den gleichen Stein ablegen. Die 2.810 Punkte reichen diesmal für eine [persönliche Bestleistung](concepts/spieltest-13-rekord.png). Passt die [höhere Antwort](Klangbild.md#spielende) zur Musik?
4. Über **Highscores** die [Top 10](concepts/spieltest-13-rangliste.png) öffnen und zurückkehren. **Main Menu** führt zur Abendfahrt. **Play Again** startet auch aus der Übung sofort einen freien Marathon. Probiere den Neustart einmal, während der letzte Ton noch klingt.

[Ansicht im Hochformat](concepts/spieltest-13-mobil.png) · [Spielerlebnis](Spielerlebnis.md#die-lichter-gehen-an) · Der Browserlauf prüft beide Abschlüsse, die Rangliste und den Neustart bei 15 Fenstergrößen. Touch wurde im Browser simuliert.

### Spieltest 14

**Bleibst du auch nach mehreren Levelwechseln im Rhythmus?** In `Fensterplatz-Spieltest-14.html` läuft der freie Marathon aus Test 13 mit einer Korrektur für Touchgeräte. Die Datei hat einen eigenen Speicher für Rangliste und Einstellungen. Während des Spiels gibt es keine Testhinweise oder Fragen.

1. Über **Start Game** mit leerem Brett und zufälliger Steinfolge beginnen. Die erste Runde mit den gewohnten Einstellungen spielen. Die Eindrücke erst nach der Partie festhalten.
2. Welcher Moment ist hängen geblieben? Falls du aus dem Rhythmus gekommen bist, was war unmittelbar davor zu sehen oder zu hören? Hat sich die Rückkehr aus einer Pause oder der Wechsel in die nächste Runde natürlich angefühlt?
3. Nur wenn eine Stelle auffällt, gezielt nachspielen. War etwa die Musik bei schnellen Ablagen zu dicht, für den Vergleich allein **Steinmotive** ausschalten. Bei Ablenkung durch den Zug allein **Zugfahrt** ausschalten. Die nächste freie Partie hat eine neue Steinfolge. Für einen direkten Vergleich desselben Levelwechsels gibt es die vorbereitete Übung **Level**.

#### Was der technische Durchlauf gezeigt hat

Nach einer schnellen Wischgeste zum Spielende reagierte **Play Again** in Test 13 zweimal erst beim zweiten Tippen. Chromium meldete den Kontakt auf der Schaltfläche, ließ aber den ersten Klick aus. Test 14 holt die Aktion nach 80 Millisekunden nach, falls der Klick fehlt. In drei Wiederholungen genügte ein Tippen für genau einen Neustart. Der Test lief stumm und ohne Animationen, mit einem Wechsel vom [Hochformat](concepts/spieltest-14-hoch.png) ins [Querformat](concepts/spieltest-14-quer.png) während der Pause. Ein echtes Smartphone steht noch aus.

**Freie Partie in Chromium.** Mit automatisierten Tastatureingaben erreichte die Diagnosefassung von Test 14 nach 120 Steinen [Level 3](concepts/spieltest-14-level.png) und [7.100 Punkte bei 32 Reihen](concepts/spieltest-14-ende.png). Die Spieluhr zählte 2 Minuten und 7 Sekunden. Beim Öffnen von Hilfe und Einstellungen in der Pause blieben Brett und Zug stehen. Beim Neustart lief die Musik weiter und die nächste Runde begann leer mit einer neuen Steinfolge.

Im schnellen Browserdurchlauf erklang kein einziges Steinmotiv. Bei diesem Spieltempo lagen die Ablagen meist weniger als 1,8 Sekunden auseinander. Erst ab diesem Abstand kommt die zusätzliche Antwort auf ein T oder Quadrat infrage. Im längeren Durchlauf mit wechselndem Tempo gab es 34 solcher Einsätze. Für die persönliche Rückmeldung ist daher wichtig, wie schnell die Partie gespielt wurde.

**Längere Simulationen.** Für drei Partien spielte der Test die Eingaben mit derselben Steinfolge ein zweites Mal ab. Alle Spielereignisse stimmten Schritt für Schritt überein. Jeweils zwölf Sekunden Pause blieben aus der aktiven Zeit heraus.

| Seed | Aktive Zeit | Steine | Reihen | Level | Punkte |
| --- | --- | --- | --- | --- | --- |
| 1401 | 08:12 | 112 | 29 | 2 | 5.648 |
| 1402 | 10:49 | 164 | 51 | 5 | 9.992 |
| 1403 | 15:11 | 318 | 121 | 12 | 21.244 |

Im längsten Lauf wurden die letzten elf Steine absichtlich mittig abgelegt, um den Abschluss zu prüfen. Aus diesem Lauf stammen die [vier Hörbeispiele](Klangbild.md#vier-momente-im-marathon). Wie sich die Wiederholungen nach einer Viertelstunde anfühlen, bleibt eine Frage für den persönlichen Spieltest.

#### Was wir beim Durchspielen prüfen

- Am Rechner sowie im Hoch- und Querformat auf dem Smartphone bleiben wie im [bisherigen Layout](../quality/Interface-plan.md#vergleich-im-browser) alle 20 Reihen, Hold, Vorschau, Landeposition und Pause erkennbar. Bei Platzmangel verkleinern wir zuerst den sichtbaren Ausschnitt der Kulisse.
- In der Pause sind auch hinter Hilfe und Einstellungen alle spielrelevanten Steine verdeckt. **Resume** gibt denselben Stand zurück. Weder ein Start per Leertaste noch das Schließen eines Dialogs darf einen Stein ablegen.
- Nach Spielende bleiben Ergebnis, Neustart und Rückkehr ins Menü auch nach einer schnellen Folge von Ablagen eindeutig. Eine Pause zählt weder für die angezeigte Zeit noch für die Zeit im neuen Ranglisteneintrag.

**Entscheidung.** Erst wenn sich Start, Unterbrechung und Abschluss auch stumm und ohne Animationen eindeutig bedienen lassen, lohnt sich die Ausarbeitung weiterer Kulissen.

### Spieltest 15

**Das [Reihenlicht für eine bis vier Reihen und die neuen Ansichten von Settings und Help](Gestaltung.md#reihenlicht-und-menüs) behalten wir vorerst bei.** In Test 14 fehlte besonders bei einer einzelnen Reihe ein sichtbarer Akzent direkt auf dem Brett. Die neue Lichtspur ergänzt den bisherigen Reihenklang.

1. In `Fensterplatz-Spieltest-15.html` zuerst mit **Start Game** spielen. Ist sofort erkennbar, welche Reihen du geschlossen hast? Kannst du den nächsten Stein schon während des Aufleuchtens sicher platzieren?
2. Für den direkten Vergleich im Hauptmenü **L** und danach die **Leertaste** drücken. In der Übung stellen **1**, **2**, **3** und **4** die jeweilige Ausgangslage her. Jedes Mal mit der Leertaste ablegen. Eigene Tastenbelegungen gehen vor. Per Touch im Hauptmenü unter **Settings → Tests → Reihenlicht** die Anzahl wählen und schnell nach unten wischen. Alle vier Stellungen entstehen aus regulären Zügen mit Seed 115 und bleiben außerhalb der Rangliste.
3. Unter **Settings → Sound** die Lautstärke ändern. In **Display** an den sieben Steinen den Glanz vergleichen. Unter **Input → Keyboard** eine Taste ändern und in **Help → Keys** nachschauen. In der Pause sollen beide Menüs ohne Blick auf die aktuelle Stellung funktionieren. Mit **Esc** zum Pausenmenü zurückkehren.

**Technisch geprüft.** Die vier Übungen lösen mit der letzten Ablage tatsächlich eine bis vier Reihen aus. Der nächste Stein reagiert bereits im nächsten Simulationsschritt. Die Lichtspur endet nach 255 bis 375 Millisekunden. Bei getrennter Lage leuchten nur die gelöschten Reihen. Ausgeschaltete Animationen, reduzierte Bewegung im System oder hoher Kontrast unterdrücken den Effekt.

Chromium hat alle zehn Menüseiten bei 1366 × 768, 390 × 844, 568 × 320 und 320 × 568 ohne horizontales Überlaufen dargestellt. Die Steuerung per Touch wurde simuliert. Die Bedienung auf einem echten Telefon bleibt offen. Der Versuch liegt mit seinen Tests im separaten Archiv `Fensterplatz-Quellen-15.zip`. Die Spielpakete bleiben unverändert.

## 3. Den Ort wählen und wiederfinden

### Spieltest 16

**In `Dachkonzert-Spieltest-16.html` sind beide Orte spielbar.** Der [Vergleich der zehnten Reihe](Gestaltung.md#dachkonzert-und-fensterplatz) greift die [Bewegungsstudie](Klangbild.md#bewegungsstudie) auf. Der Ort ist in diesem Versuch frei wählbar. Das Dach ist für den Test vorausgewählt. Die spätere Standardkulisse war damals noch offen.

1. **Start Game** öffnet einen freien Marathon mit neuer Steinfolge. Für den ersten Eindruck einfach spielen. Welcher Moment ist dir hinterher in Erinnerung geblieben?
2. Für den direkten Vergleich im Hauptmenü **D** drücken. Bei neun gelöschten Reihen das T mit der **Leertaste** ablegen. Mit **F** dieselbe Ausgangslage am Fensterplatz aufrufen und noch einmal ablegen. Beide Buchstaben wiederholen die Übung am jeweiligen Ort. Eigene Tastenbelegungen gehen während der Partie vor. Die Übung bleibt außerhalb der Rangliste.
3. Per Touch im Hauptmenü unter **Settings → Tests → Die zehnte Reihe** einen Ort antippen und schnell nach unten wischen. Im Querformat sieht man mehr von der Kulisse. Die Übung **4 + 4** im selben Reiter zeigt nach zwei Vierern eines der drei Ereignisse am Himmel.
4. Über **Settings → Display → Background** im Hauptmenü oder in der Pause den Ort wechseln. Mit **Level lights** lässt sich die Reaktion auf den Levelwechsel bei gleicher Musik ein- und ausschalten. In der Pause bleibt die Stellung verdeckt. **Resume** führt zur selben Situation zurück.

**Technisch geprüft.** In Chromium ergaben beide Ablagen mit Seed 613 dieselbe Brettbelegung, Vorschau, Punktzahl und musikalische Antwort. Das L ließ sich unmittelbar nach dem Wechsel bewegen. Beim Ortswechsel in der Pause blieben Spielstand, aktive Zeit und dieselbe laufende Musik erhalten. Die Bedienung per Touch wurde simuliert. Auf einem echten Telefon und bei längeren Partien steht der Vergleich noch aus. Das separate Archiv `Dachkonzert-Quellen-16.zip` enthält den Quellcode des Versuchs und die Tests. Die Spielpakete bleiben unverändert.

### Die Kulisse auswählen

#### Spieltest 17

In `Orte-Spieltest-17.html` öffnet **G** im Hauptmenü die [Kulissenauswahl](Gestaltung.md#was-sich-persönlich-auswählen-lässt). Über **Settings → Display → Background** erreichst du sie auch in der Pause.

1. Mit den Pfeiltasten durch die drei Orte blättern, eine Karte anklicken oder über die große Vorschau wischen. Alle drei zeigen dieselbe Beispielpartie. Die goldene Karte zeigt die Vorschau, das Häkchen den aktuell verwendeten Ort.
2. **Apply** oder **Enter** übernimmt die Wahl. **Back** oder **Esc** verwirft die Vorschau. Die Datei im selben Browser am selben Ort erneut öffnen. Welche Kulisse erscheint hinter dem Hauptmenü?
3. Einen freien Marathon beginnen, pausieren und die Kulisse wechseln. Über **Back** und **Resume** zur Partie zurückkehren. Bleibt der nächste Stein auch nach dem Wechsel sofort erkennbar?
4. Die zehnte Reihe mit **D** oder **F** ausprobieren. Beide Übungen wählen den Ort nur für den Vergleich. Im Hauptmenü erscheint wieder die gespeicherte Kulisse.

Dachkonzert ist für den ersten Start des Versuchs voreingestellt. Der Test speichert die Wahl getrennt von Spielständen, Einstellungen und Rangliste. Bei einem unbekannten Eintrag zeigt er das Dach. Wenn der Browser die Speicherung verweigert, gilt die Wahl bis zum Neuladen und die Auswahl zeigt einen Hinweis.

**Technisch geprüft.** In Chromium blieben beim Wechsel in der Pause die Stellung verdeckt und die aktive Zeit angehalten. Brett, Steinfolge und laufende Musik blieben erhalten. Speichern, Neuladen, Abbrechen, gesperrter Speicher, hoher Kontrast und reduzierte Bewegung wurden geprüft. Die Touchgesten im Hoch- und Querformat wurden simuliert. Die Quellen und Tests liegen im separaten Archiv `Orte-Quellen-17.zip`. Die Spielpakete bleiben unverändert.

**Rückmeldung.** Die Auswahl fühlt sich gut an. Minimal passt als ruhige dritte Kulisse und bleibt im Entwurf. Die Voreinstellung beim ersten Besuch und die Wirkung auf einem echten Smartphone blieben in diesem Versuch offen.

## 4. Die erste gemeinsame Fassung abnehmen

### Spieltest 18

**Langzeit-Flow** verbindet die bisherigen Entscheidungen in einer zehnminütigen Beispielpartie. Die freie Partie in `Flow-Spieltest-18.html` beginnt über **Start Game** mit einer neuen Steinfolge. Für einen wiederholbaren Vergleich gibt es zwei Einstiege im Hauptmenü.

| Einstieg | Ablauf |
| --- | --- |
| **T** oder **Settings → Tests → Langzeit-Flow → Von vorn** | Die Demo beginnt auf dem leeren Brett. Um 01:15 lösen zwei Vierer die lange Combo aus. Um 01:30 folgt der erste Levelwechsel. |
| **8** oder **Settings → Tests → Langzeit-Flow → Level 7** | Du steigst bei 08:00 mit 70 gelöschten Reihen ein. Bis zum Ende der Demo folgen noch zwei Levelwechsel. |

[![Die Demo bei 08:00 im Dachkonzert. Links unter dem Punktestand steht die Zeit. Das orange L fällt auf einen flachen Stapel.](concepts/spieltest-18-level-7.png)](concepts/spieltest-18-level-7.png)

**Dein erster Zug übernimmt die Partie.** Bewege oder drehe den Stein, lege ihn ab oder nutze Hold. [Auf dem Smartphone](concepts/spieltest-18-mobil.png) genügt eine Spielgeste. Bei aktivierter Maussteuerung löst erst ein Spielbefehl wie ein Klick auf das Brett die Übernahme aus. Der laufende Stein bleibt derselbe, die Eingabe wirkt sofort und die Musik läuft durch. Die Anzeige wechselt von **Demo** zu **Live** und zählt von null an nur deine eigenen aktiven Spielsekunden. Punkte, Reihen und Level gehören zur gesamten Partie. Du kannst über die zehn Minuten hinaus weiterspielen.

**Replay Demo** startet nach dem Spielende wieder am gewählten Einstieg. Die Übung bleibt auch nach der Übernahme außerhalb der Rangliste. **Start Game** führt von dort direkt in einen freien Marathon. Diese Testdatei speichert die Wahl der Kulisse und die Rangliste getrennt von Test 17.

**Rückmeldung.** Der Gesamteindruck von Spieltest 18 gefällt. Die Wahl zwischen den [beiden Hörfassungen mit denselben Zügen](Klangbild.md#zehn-minuten-im-vergleich) blieb im Spieltest offen. Nach M5 fiel die [Entscheidung für den ersten Besuch](v2.0.0-plan.md#entscheidung-über-die-startwerte) auf Dachkonzert mit dezenten Steinmotiven.

**Technisch geprüft.** Die Demo spielt für Seed 115 ausschließlich reguläre Eingaben ab. Nach 36.000 Simulationsschritten endet sie mit 256 Ablagen, 92 Reihen, Level 9 und 19.266 Punkten. Beim Späteinstieg werden die ersten 28.800 Schritte vor dem Anschluss der Ton- und Bildeffekte nachgerechnet. Die Zustände stimmen ab Minute acht bis zum Ende mit der vollständigen Demo überein. Der Browserdurchlauf in Chromium hat die Simulation zwischen Stichproben beschleunigt. Die Touchgesten waren simuliert. Die Wirkung über die volle Spielzeit, auf einem echten Telefon und mit unterschiedlichen Lautsprechern bleibt offen. Quellcode und Tests liegen in `Flow-Quellen-18.zip`. Die Spielpakete sind unverändert.

### Kriterien für die gemeinsame Fassung

Die [beiden Referenzpartien](Referenzpartien-plan.md) machen den Levelwechsel und den langen Verlauf unabhängig von den Offline-Dateien reproduzierbar. Die folgenden Kriterien gehen in die [Abnahme von v2.0.0](v2.0.0-plan.md#m6--abnahme-und-veröffentlichung) ein.

**Ergebnis.** Ein vollständiger Marathon mit drei wählbaren Kulissen und einer begründeten Wahl der Klangmischung. Im [Spieltest](Klangbild.md#worauf-wir-beim-spielen-achten) halten wir Gerät, Eingabeart, Einstellungen, beobachtete Störungen und die bevorzugte Fassung samt Begründung fest.

| Prüfung | Woran wir Erfolg erkennen |
| --- | --- |
| Gleiche Eingaben mit und ohne Inszenierung | Bei gleichem Seed und gleichen Regeln stimmen Brett, aktiver Stein, Hold, Vorschau, Punkte, Reihen und Level an den Vergleichsstellen überein. Die aktive Zeit prüfen wir separat mit kontrollierter Uhr. |
| Schnelle Ablagen, Pause und Neustart | Die Bedienung bleibt unmittelbar. Ausgelassene Akzente stauen sich nicht auf. Nach Neustart bleibt keine Reaktion der alten Runde aktiv. |
| Längere Partie auf Rechner und Smartphone | Die letzte Reihe bleibt sichtbar, auch mit Browserleiste. Hoher Kontrast, ausgeschaltete Animationen, stummes Spiel und getrennte Audioregler funktionieren bei allen drei Kulissen. |
| Kopfhörer und Handylautsprecher | Schleifen, Hold und schnelle Ablagen bleiben sauber unterscheidbar. Den Einfluss der Steinmotive beurteilen wir bei sonst gleicher Mischung. |

Für jede Etappe die betroffenen Tests ergänzen. Am vorgesehenen Veröffentlichungsstand die [vollständige Prüfung](../quality/README.md#wiederholbare-prüfung) wiederholen und Bedienungsanleitung sowie [arc42](../architecture/arc42-current.md) mit der tatsächlich umgesetzten Fassung abgleichen.

## Später entscheiden

Weitere Schauplätze und stärkere musikalische Reaktionen bleiben Ideen. Eine neue Variante sollte eine konkrete Beobachtung aus den Partien aufgreifen. Falls sich zum Beispiel die Begleitung nach vielen Runden wiederholt, lässt sich eine zusätzliche musikalische Phrase bei unveränderter Lautstärke und Dichte prüfen.
