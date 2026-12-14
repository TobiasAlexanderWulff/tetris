# Wie viel spielt die Musik mit?

**Hör- und Bewegungsstudien · 14. Dezember 2026** · [Produktvision](Produktvision.md) · [Roadmap](v2.0.0-plan.md) · [Spielerlebnis](Spielerlebnis.md) · [Heutige Klanggestaltung](../quality/Sound-plan.md)

Du hast neun Reihen geschafft. Die zehnte schließt sich, der vertraute Ton für den Levelwechsel erklingt. Draußen fährt ein Zug über die Brücke. Während seine Fenster vorbeiziehen, hörst du für ein paar Takte eine zweite Stimme im Spielthema. Schon beim nächsten Stein bist du wieder ganz auf dem Brett.

**B · Lichtwechsel ist die musikalische Grundlage.** Auch bei hohem Tempo soll man die Melodie weitersummen können. Drehen, Hold und Aufprall sollen sich dabei sofort unterscheiden lassen. Ein Stein darf eine musikalische Antwort bekommen, solange sie wie ein Teil desselben Stücks klingt.

Für v2.0.0 kombinieren wir die Mischung aus [Test 02](#zweiter-spieltest) mit dem besonderen Combo-Klang aus [Test 07](#spieltest-07--sanfterer-ausklang). [Test 18](#zehn-minuten-im-vergleich) führt beide im langen Marathon zusammen. Die dezenten T- und Quadrat-Motive sind [beim ersten Start eingeschaltet](v2.0.0-plan.md#entscheidung-über-die-startwerte). Die früheren Versuche unten zeigen, wie sich diese Mischung entwickelt hat.

## Eine ganze Partie

[Menü, Start, Pause, Rückkehr und Rekord anhören · 19 Sekunden](nachweise/m4-partie.mp3) · [M4 im Webspiel](Partie-plan.md#musik-und-hörprobe)

Ab Sekunde sieben bleiben die leisen Akkorde und die längeren Töne der Pause. Bei 10,5 Sekunden kommen Schlagzeug und Melodie im laufenden Takt wieder dazu. Der letzte Aufprall bei 15,1 Sekunden führt in den Schluss für einen persönlichen Rekord.

## Vier Momente im Marathon

[Vier Ausschnitte anhören · 48 Sekunden](concepts/klang/spieltest-14.mp3) · [Spieltest 14](Weiterentwicklung-plan.md#spieltest-14)

Die vier Ausschnitte stammen aus derselben simulierten Partie. Die Spielengine lieferte die Ereignisse. Der Musikmischer des Prototyps hat sie mit den üblichen Lautstärken in einem Durchgang verarbeitet. Für die Hörprobe wurden vier Abschnitte von je zwölf Sekunden ausgeschnitten, an den Schnittkanten kurz ausgeblendet und gemeinsam um 9 dB angehoben.

| Ab | Was zu hören ist |
| --- | --- |
| 0:00 | Beim ersten Levelwechsel setzt nach dem kurzen Signal die zweite Stimme ein. |
| 0:12 | Die letzten vier Sekunden der Pause. Beim Fortsetzen kehrt das Schlagzeug im laufenden Takt zurück. |
| 0:24 | Rund um Level 4 folgen die Ablagen im Abstand von 0,65 Sekunden. Das Levelsignal bleibt, die zusätzliche Melodie setzt aus. |
| 0:36 | Mit Level 10 erreicht die Fallgeschwindigkeit ihr Maximum. Die Musik hält ihr Tempo. |

Die Grundmelodie wiederholt sich alle 15 Sekunden. In der langen Simulation hat der Mischer 14 Antworten auf das T und 20 auf das Quadrat eingeplant. Ob die Wiederholung im freien Spiel angenehm bleibt, lässt sich am besten in einer eigenen Partie beurteilen.

## Spielende

[Platz drei und persönliche Bestleistung anhören · 10 Sekunden](concepts/klang/spieltest-13.mp3) · [Spieltest 13](Weiterentwicklung-plan.md#spieltest-13)

Du hörst zweimal dieselben fünf Sekunden. Der letzte Stein landet nach gut zwei Sekunden. Das Schlagzeug klingt aus und drei Töne führen die Melodie nach unten. Bass und Akkorde bleiben leise unter dem ruhigeren Motiv aus der Pause hörbar. Ab Sekunde fünf wiederholt sich der Ausschnitt. Bei der persönlichen Bestleistung antwortet eine höhere Stimme auf den letzten Ton.

Im Spiel richtet sich der Abschluss nach dem Akkord und Takt beim letzten Zug. Der Aufprall bleibt auf dem Effektkanal, die Melodie folgt dem Musikregler. Beim direkten Neustart klingt die Antwort kurz aus und das Spielthema läuft im selben Takt weiter. Für die Hörprobe wurden beide Durchläufe gemeinsam um 10 dB angehoben.

## Menütöne

[Abendfahrt anhören · 9 Sekunden](concepts/klang/menue-12b.mp3) · [Spieltest 12b](Weiterentwicklung-plan.md#spieltest-12b)

In der Hörprobe wechselt die Auswahl dreimal per Tastatur. Bei Sekunde 2,25 öffnen zwei kurze Töne die Einstellungen. Danach fährt die Maus über drei Einträge. Diese Töne sind etwas leiser. Bei Sekunde 5,72 bestätigt ein tieferes, weiter auseinanderliegendes Tonpaar den Spielstart. Das Schlagzeug kommt im laufenden Takt dazu.

Die Töne folgen dem aktuellen Akkord und liegen auf dem Effektkanal. Eine schnelle Mausbewegung über mehrere Einträge soll keine Tonfolge auslösen. Erst wenn der Zeiger kurz auf einem anderen Eintrag bleibt, wechselt die Auswahl. Der Browser aktiviert den Ton nach dem ersten Tastendruck, Klick oder Tippen.

## Musik in der Pause

[Spieltest 11 anhören · 15 Sekunden](concepts/klang/spieltest-11.mp3) · [Die Pause selbst ausprobieren](Weiterentwicklung-plan.md#spieltest-11)

Der erste Vierer klingt aus. Bei Sekunde 4 verschwindet das Schlagzeug, dann weicht die schnelle Melodie einer ruhigeren Stimme mit längeren Tönen. Bass und Akkorde bleiben leise hörbar. Die neue Stimme folgt denselben acht Takten wie das Spielthema. Bei Sekunde 9,2 setzt die Partie wieder ein. Innerhalb eines Schlags kehrt die volle Besetzung zurück. Der zweite Vierer schließt die Combo ab.

Die Aufnahme verwendet die Mischung der Testpartie mit festgelegten Zeitpunkten. In der Pause ruht die Spielzeit, die Musik behält ihren Puls. Wie leicht sich der erste Zug danach anfühlt, lässt sich am besten beim Spielen beurteilen.

## Combos am Fensterplatz

**Für die 8er-Combo behalten wir vorerst Spieltest 07 bei.** Der zweite Vierer soll sich im Moment der Ablage besonders anfühlen. Danach tritt die musikalische Antwort wieder hinter die Melodie zurück. Vor dem Fenster erscheint eine von drei zufällig ausgewählten Szenen. Die übrige Musik bleibt bei der Mischung aus [Test 02](#zweiter-spieltest).

[Zwei Vierer in Spieltest 07 anhören · 4,5 Sekunden](concepts/klang/spieltest-07.mp3) · Der erste Vierer fällt nach knapp einer Sekunde, der zweite nach zwei Sekunden.

### Entwicklung der Rückmeldung

Der [erste gemeinsame Spieltest](Weiterentwicklung-plan.md#1-den-ersten-levelwechsel-spielen) mit Musik und Zugfahrt fühlte sich gut an. Bei Combos könnte die Rückmeldung etwas deutlicher sein. In der separaten Datei `Fensterplatz-Spieltest-04.html` lassen sich Licht und Ton dafür einzeln vergleichen.

**Combo testen** bereitet vier passende Steine vor. Viermal gerade ablegen, im eigenen Tempo. Die erste Reihe klingt vertraut. Mit der zweiten erfolgreichen Ablage beginnt die Combo. Jede weitere Ablage mit mindestens einer gelöschten Reihe verlängert sie um eins. Eine Ablage ohne gelöschte Reihe beendet die Serie.

- **Combo-Licht** hebt die Zahl hervor. Links und rechts außen am unteren Brettrand leuchten bei ×2 je zwei warme Lichtsegmente auf. Bei ×3 und ×4 kommt jeweils ein Segment hinzu. Danach zählt die Anzeige weiter, die Helligkeit bleibt gleich.
- **Combo-Ton** verändert den zweiten Ton im kurzen Reihenklang passend zum laufenden Akkord. Die drei Varianten für ×2, ×3 und ×4 ersetzen den gewöhnlichen Klang. Bei längeren Serien bleibt die vierte Stufe erhalten. Der eigene Klang für vier Reihen oder einen Levelwechsel hat Vorrang.

In `Combo-Vergleich-04.wav` ist dieselbe Folge zuerst mit dem bisherigen Ton und ab Sekunde 5,5 mit den neuen Akzenten zu hören. Offen bleibt, ob im freien Marathon das Licht allein schon ausreicht oder der Ton die Serie spürbar besser vermittelt.

### Acht Reihen am Stück

Zwei Vierer direkt hintereinander verdienen eine deutlich hörbare Belohnung. In Spieltest 04 klang der zweite Vierer genauso wie der erste. In `Fensterplatz-Spieltest-05.html` beginnt beim zweiten Vierer sofort eine aufsteigende Figur aus vier Tönen. Der letzte Ton klingt kurz nach. Steht ein Akkordwechsel an, passen sich die oberen Töne schon an die folgende Harmonie an.

Die Anzeige **8 Reihen · Combo ×2** beschreibt acht Reihen in zwei erfolgreichen Ablagen. Für diesen Klang zählen wir die Reihen einer ununterbrochenen Serie. Auch kleinere Abräumaktionen können gemeinsam erstmals acht Reihen erreichen oder überschreiten. Zwei direkte Vierer lösen den Klang auch später in einer längeren Serie aus. Ein Stein ohne gelöschte Reihe unterbricht die Serie. Die bisherige Punktewertung bleibt gleich.

Die Figur ersetzt den normalen Reihenklang und die zusätzliche Begleitphrase. Bei einem gleichzeitigen Levelwechsel behält sie Vorrang. Der Zug fährt wie gewohnt und die Hauptmelodie läuft weiter.

**4 + 4 testen** richtet in der Übung beide I-Steine nacheinander aus. Zweimal die Leertaste drücken oder zweimal schnell nach unten wischen. Mit ausgeschaltetem **Combo-Ton** erklingt der bisherige Vierer. In `Vier-plus-vier-05.wav` beginnt die zweite Fassung nach 4,5 Sekunden. Wie deutlich hebt sich die zweite Ablage ab, wenn der nächste Stein schon Aufmerksamkeit verlangt?

### Spieltest 06 · Eine Überraschung vor dem Fenster

In `Fensterplatz-Spieltest-06.html` bekommt der zweite Vierer mehr Gewicht. Auf den kräftigen Auftakt folgen vier aufsteigende Töne und eine kurze mehrstimmige Antwort. Die Töne folgen dem laufenden Akkordwechsel. Bass und Hauptmelodie spielen mit unverändertem Pegel weiter. In `Vier-plus-vier-06.wav` ist zuerst Spieltest 05 zu hören. Ab Sekunde 5 läuft dieselbe Szene in Test 06. Der zweite Vierer fällt jeweils knapp zwei Sekunden nach Beginn des Ausschnitts.

Beim Erreichen von acht Reihen oder zwei direkten Vierern erscheint für knapp fünf Sekunden eine von drei Szenen vor den Fenstern. Über der Stadt leuchtet ein Feuerwerk, Sternschnuppen ziehen durch ein Polarlicht oder eine Katze fährt im Ballon zwischen Laternen vorbei. Jede Szene kommt einmal an die Reihe, bevor neu gemischt wird. In der Pause bleibt die Szene stehen. **Combo-Licht** schaltet die Szenen zusammen mit den Lichtakzenten, **Combo-Ton** steuert die musikalische Belohnung unabhängig davon.

Zum Vergleichen **4 + 4 testen** wählen und zweimal die Leertaste drücken. Direkt nach dem zweiten Treffer startet **Enter** die Übung erneut. Auf dem Touchscreen zweimal schnell nach unten wischen und in der Pause **4 + 4 wiederholen** wählen. Im Querformat sind beide Fenster am besten zu sehen.

### Spieltest 07 · Sanfterer Ausklang

In `Fensterplatz-Spieltest-07.html` bleibt der Anschlag beim zweiten Vierer erhalten. Nach 90 Millisekunden tritt die Figur allmählich zurück. Über die ganze Figur liegt ihr mittlerer Pegel rund 1,5 dB unter Test 06. Die Begleitung bleibt gleich. Die drei Ereignisse vor den Fenstern blenden etwas langsamer ein, die Spiegelungen auf dem Wasser leuchten schwächer. Die Auswahl der Szenen und die Bedienung bleiben gleich.

In `Vier-plus-vier-07.wav` läuft zuerst Test 06, ab Sekunde 5 Test 07. Besonders gut lässt sich der Ausklang bei Sekunde 3 und Sekunde 8 vergleichen.

## Zweiter Spieltest

**Test 02 ist vorerst unsere Klangreferenz.** Beim Spielen fühlten sich die musikalischen Reaktionen nach kurzer Zeit selbstverständlich an. Wir behalten die Mischung in dieser Form bei. Mehr Dynamik können wir später ausprobieren. Maßstab bleibt, ob sich die neuen Töne auch nach mehreren Runden noch wie ein Teil des Stücks anfühlen.

**[30 Sekunden aus Test 02 anhören · B + C](concepts/klang/spieltest-02.mp3)** · Die separate Datei `Lichtwechsel-Spieltest-02.html` startet mit **B · Lichtwechsel**. Im Startbild, in der Pause und am Spielende lässt sich **B + C · Motive** wählen. Das Hauptspiel bleibt unverändert.

Beim ersten Spielen wirkten die Einsätze plötzlich und aufgesetzt. Die erste Mischung schuf Platz, indem sie die Hauptmelodie beim T ganz ausblendete und bei schnellen Ablagen innerhalb von 80 Millisekunden auf 14 Prozent ihres Pegels absenkte. Bei einem Levelwechsel konnten gleichzeitig ein Aufprall, ein Reihenklang und eine Fanfare erklingen.

Im zweiten Versuch laufen Bass, Akkorde, Schlagzeug und Hauptmelodie bei jedem Zug unverändert weiter. Die Reaktionen teilen sich eine leise zweite Stimme.

- **Sofort.** Die Spielgeräusche entstehen aus denselben Puls- und Dreieckswellen wie das Stück. Ihre Tonhöhe folgt dem laufenden Akkord. Zum Aufprall kommt höchstens ein Erfolgsakzent. Beim Levelwechsel übernimmt er auch die Rückmeldung zur gelöschten Reihe.
- **Auf dem nächsten passenden Schlag.** In B antwortet die Begleitung auf eine Reihe mit zwei Tönen. Beim Levelwechsel schwingt sie über rund 0,7 Sekunden ein und klingt innerhalb von drei Takten wieder aus. Die Basslinie und der Puls laufen dabei weiter.
- **In ruhigen Lücken.** In B + C steigt das T über drei Töne auf und kehrt zur Mitte zurück. Das Quadrat pendelt zwischen zwei Tönen. Wechselt der Akkord während dieser vier Töne, folgt die Figur mit. Beide Steine teilen sich eine Wartezeit von zehn aktiven Sekunden. Eine Ablage muss mindestens 1,8 Sekunden nach der vorigen erfolgen.
- **Bei schnellen Ablagen.** Liegen zwei Ablagen weniger als 0,82 Sekunden auseinander, klingt nur die zweite Stimme sanft aus. Noch ausstehende Antworten entfallen. Kein Zug muss auf einen Schlag warten.

Die Zeitwerte stammen aus Test 02. Damals blieb offen, wie viel von C dauerhaft dazugehört. Der Zähler in der Pause erfasst ausgelöste Steinmotive, auch wenn eine schnelle Folge den Einsatz noch vor dem ersten Ton abfängt.

### Hörvergleich zu Test 02

In `Lichtwechsel-Vergleich-02.html` laufen vier Aufnahmen synchron. Die Grundspur enthält die Musik allein. Der erste Spieltest mit C und die beiden Varianten des zweiten Tests verwenden dieselbe festgelegte Folge von Spielereignissen. Die Aufnahmen stammen aus den jeweiligen Web-Audio-Mischern. Für den Vergleich wurden alle vier um 9 dB angehoben und am Ende kurz ausgeblendet.

| Stelle | Was sich vergleichen lässt |
| --- | --- |
| 0:03 und 0:28 | Das T übernimmt in Test 01 einmal die Melodie. In Test 02 begleitet es sie zweimal. |
| 0:07 | Eine Reihe löst sich auf. Bleibt die Melodie durch den Akzent hindurch klar? |
| 0:13 | Das Quadrat spielt nur in der neuen Fassung mit C mit. |
| 0:15 | Beim Levelwechsel setzt die zweite Stimme ein. Lässt sich die Basslinie weiterverfolgen? |
| 0:22 | Bei den schnellen Ablagen bleiben die beiden neuen Varianten musikalisch gleich. |

## Erster Spieltest

Die separate Testfassung **Lichtwechsel-Spieltest.html** startet mit **B · Lichtwechsel**. Die Musik reagiert auf die tatsächlichen Züge. Das Spiel verwendet die gewohnte Oberfläche und speichert Einstellungen und Ergebnisse getrennt vom Hauptspiel. Im Startbild, in der Pause und am Spielende lässt sich zum Vergleich **B + C · Minimal** wählen.

- **B** greift gelöschte Reihen mit zwei Tönen auf. Bei einem Levelwechsel übernimmt stattdessen für drei Takte eine andere Melodie. Folgen zwei Ablagen in weniger als 0,82 Sekunden aufeinander, treten Melodie und Rhythmus zurück. Die unmittelbaren Spielgeräusche bleiben erhalten.
- **B + C · Minimal** lässt nur das T in einer ruhigen Lücke antworten. Frühestens 1,8 Sekunden nach der letzten Ablage und höchstens einmal in 30 aktiven Sekunden ersetzen vier leise Töne für knapp eine Sekunde die Hauptmelodie. Bei einer Reihenlöschung, einem Levelakzent oder einer schnellen Serie entfällt die Antwort. Eine neue schnelle Ablage bricht sie ab.

Die Zeitwerte sind erste Testwerte. Auch eine ganze Partie ohne T-Motiv ist möglich. Der Zähler in der Pause und am Ende zeigt, wie oft das Motiv in dieser Runde ausgelöst wurde. Während des Spiels gibt es dafür keine Anzeige.

## [Frühere Hörprobe · B + C mit drei Einsätzen](concepts/klang/bc-lichtwechsel.mp3)

Diese Hörprobe übernimmt die 30 Sekunden aus B. An drei Stellen gibt die Hauptstimme ihre Melodie für vier Töne an einen Stein ab. In C passiert das siebenmal. Beide Aufnahmen verwenden noch den Wechsel der Hauptstimme.

- **0:01** · Das T steigt von C über Es zu G und kehrt zu Es zurück.
- **0:12** · Das Quadrat antwortet mit zwei kurzen Tonpaaren, F und As.
- **0:27** · Nach den schnellen Ablagen kehrt die Figur des T tiefer zurück, diesmal mit F, As, C und As.

Der Levelwechsel und die schnelle Folge bleiben musikalisch wie in B. Die drei Einsätze sind für die Hörprobe komponiert.

## Eine Szene in vier Fassungen

Jede Aufnahme dauert **30 Sekunden**. Wir steigen mit acht gelöschten Reihen in dieselbe komponierte Szene ein. Drehen, Hold, Ablegen, Reihen und Levelwechsel klingen in allen Fassungen gleich und liegen an denselben Stellen.

| Hörprobe | Worauf es ankommt |
| --- | --- |
| [Heute · Referenz](concepts/klang/heute.mp3) | Das ausgelieferte Spielthema und die heutigen Spielgeräusche. Wie viel vom vertrauten Klang möchtest du behalten? |
| [A · Puls](concepts/klang/a-puls.mp3) | Die bekannte Tonfolge bekommt kürzere Töne, einen federnden Bass und einen leisen Rhythmus. Die Begleitung spielt unabhängig von den Zügen weiter. |
| [B · Lichtwechsel](concepts/klang/b-lichtwechsel.mp3) | A mit einer kurzen Antwort auf die neunte Reihe. Nach dem Levelwechsel öffnet sich die Melodie für drei Takte. Bei schnellen Ablagen tritt sie zurück. |
| [C · Steinmelodie](concepts/klang/c-steinmelodie.mp3) | B mit einer zusätzlichen Idee. Nach ausgewählten Platzierungen übernimmt die Form des Steins für vier Töne die Melodieführung. In der schnellen Folge sind B und C wieder gleich. |

**Zuerst A und B ab Sekunde 13 vergleichen.** Der direkte Klang der zehnten Reihe ist gleich. Die Musik verändert sich in B kurz danach. Wie leicht fällt es, beim nächsten Zug zu bleiben?

**Dann B und C von Anfang an vergleichen.** Bei 0,81 Sekunden landet ein T. In C antwortet die Melodie mit C, Es, G, Es. Beim Quadrat ab 3,59 Sekunden wechseln sich F und As ab. Welche Fassung würdest du auch nach mehreren Runden weiterhören wollen?

Wer vor allem den Charakter des neuen Arrangements beurteilen möchte, vergleicht **Heute und A**. So lässt sich die Frage nach dem Grundklang getrennt von den Reaktionen auf Züge beantworten.

## Bewegungsstudie

Im [animierten Vergleich](concepts/lichtstudien.html) laufen Fensterplatz und Dachkonzert zur [Mischung B + C aus Test 02](concepts/klang/spieltest-02.mp3). Die Partie ist für die Aufnahme festgelegt. Die Spielereignisse folgen dem Zeitplan der Hörprobe. Das Hauptspiel bleibt unverändert. „Minimal“ ist eine Idee für später.

- **Still** hält die Kulisse an. Das Brett bewegt sich weiter. Bei aktivierter Bewegungsreduktion startet die Studie in dieser Stufe.
- **Umgebung** zeigt den Regen, die vorbeiziehende Stadt oder die Katze am Radio unabhängig von den Zügen.
- **Mit Reaktion** greift die Kulisse einzelne Spielereignisse auf. Über die Zeitmarken lässt sich derselbe Moment wiederholen.

| Moment | Fensterplatz | Dachkonzert | Minimal |
| --- | --- | --- | --- |
| Erste Züge | Regentropfen ziehen über das Glas. | Die Katze sitzt neben dem Radio und bewegt den Schwanz. | Der Rahmen ruht. |
| Neunte Reihe bei 7,19 s | Die Farbe des letzten Steins spiegelt sich kurz am unteren Fensterrand. | Das kleine Licht am Radio leuchtet auf. | Eine Ecke des Rahmens wird kurz heller. |
| Zehnte Reihe bei 14,66 s | Die beleuchteten Fenster eines Zuges ziehen über die Brücke. | Die Katze spitzt die Ohren. Auf dem Haus gegenüber gehen Fenster an. | Eine schmale Lichtspur läuft am Rahmen aus. |
| Fünf schnelle Ablagen ab 21,42 s | Der Zug ist vorbeigefahren. Nur Regen und Stadt bewegen sich weiter. | Das Radio leuchtet ruhig weiter. | Der Rahmen ruht. |

Die Lichtreaktion gilt der gesamten Platzierung. Auch vier gelöschte Reihen lösen nur eine aus. Bei ausgeschalteten Animationen bleiben die Anzeigen für Reihen, Level und Kombinationen erhalten. Ein Wechsel der Kulisse lässt das gewählte Musikstück weiterlaufen.

In [Spieltest 16](Weiterentwicklung-plan.md#spieltest-16) löst die tatsächliche Platzierung die Antwort auf dem Dach aus. Für die [vier Fenster](Gestaltung.md#dachkonzert-und-fensterplatz) gilt der 128-BPM-Puls des bestehenden Stücks. Die Radioskala und die kleinen Noten sind rein visuell. Die Mischung aus Test 15 bleibt an beiden Orten erhalten.

## Frühe Idee für C · Vier Felder, vier Töne

Ein T-Stein rastet ein. Gegenüber auf dem Hochhaus gehen vier Fenster in derselben Form an. Auf dem Dach steht ein kleines Radio. Es spielt die Form als kurze Melodie zurück. Wer auf den nächsten Stein schaut, bekommt die Antwort trotzdem mit.

Die Idee lässt sich an einem einzigen Stein erklären. Beim T mit dem Querbalken oben lesen wir die vier Felder zeilenweise von links nach rechts. Die drei Spalten entsprechen drei Tonhöhen. Auf die obere Reihe folgen die Töne D, Fis und A. Der Fuß des T führt zum mittleren Ton Fis zurück. Ein Quadrat wechselt zwischen zwei Tönen. Die Harmonie der Begleitung bestimmt, welche Töne gerade passen.

**[Dachradio anhören · 21,5 Sekunden](concepts/dachradio.mp3)** · Die Hörskizze verwendet Pulswellen, einen stufigen Dreiecksbass und kurze Rauschimpulse. Nach dem Klick bei rund 1 Sekunde antwortet das T, bei 6 Sekunden das Quadrat. Bei 11 Sekunden kehrt das T über einem anderen Bass zurück. Die letzte Antwort bei 16 Sekunden leitet den Schluss ein.

Diese frühe Skizze ist komponiert. Im Spiel entscheidet die laufende Harmonie über die Tonhöhen. Ausgelassene Antworten werden verworfen.

## Wie sich eine längere Partie anfühlen soll

- **Ankommen.** Der erste Zug wirkt sofort. Wer direkt startet, hört das Spielthema, sobald der Ton bereit ist. Die vertrauten Geräusche für Drehen und Ablegen bleiben im Vordergrund.
- **Im Fluss bleiben.** Die Grundmelodie trägt auch längere Passagen ohne gelöschte Reihe. Ein neues Level darf die Klangfarbe ändern, ohne bei jedem Wechsel ein weiteres Instrument anzuhäufen.
- **Unter Druck.** Die Steine fallen schneller. Der musikalische Puls bleibt stabil. Bei dichten Eingaben klingen zusätzliche Stimmen und Lichtakzente aus. Der hohe Stapel selbst liefert genug Spannung.
- **Pause und Ende.** Beim Pausieren verstummt die rhythmische Begleitung zugunsten der Menümusik. Beim Spielende schließt eine kurze Wendung das Motiv ab. Wer direkt neu startet, kann sofort weiterspielen.

**Jeder Zug zählt sofort.** Nur die musikalische Antwort darf den nächsten passenden Schlag abwarten. Ausgelassene Antworten werden verworfen. Wer stumm spielt, hat dieselben Informationen und Chancen.

### Zehn Minuten im Vergleich

**Direktvergleich nach M5** · [18 Sekunden mit Steinmotiven](nachweise/m5-mit-steinmotiven.mp3) · [Dieselben 18 Sekunden ohne Steinmotive](nachweise/m5-ohne-steinmotive.mp3)

Das T antwortet bei **2,25 Sekunden**, das Quadrat bei **13,50 Sekunden**. Dazwischen liegt bei **6,67 Sekunden** die 4 + 4-Combo. Sie klingt in beiden Fassungen gleich. Lässt sich die Hauptmelodie auch über den Einsatz des Quadrats hinweg leicht verfolgen?

Für den Vergleich berechnet [`renderMarathon`](../../packages/web/src/test/listening.ts) die [Referenzpartie](Referenzpartien-plan.md) zweimal mit Seed 115. Bei eingeschalteten Motiven antwortet das T zehnmal und das Quadrat sechzehnmal. In beiden Durchläufen liegen die 58 Reihenantworten, neun Levelantworten und der Combo-Akzent an denselben Stellen. Die zehn Minuten messen jeweils −22,6 LUFS. Der Ausschnitt von 01:09 bis 01:27 misst jeweils −22,1 LUFS. Beide Exporte verwenden dieselbe Verstärkung von 6 dB und MP3 mit 112 kbit/s. Die Spielpegel bleiben unverändert.

**Im Webspiel ab M3.** [Zwei Vierer anhören](nachweise/m3-vier-plus-vier.mp3) · [08:15 bis 08:45 ohne Steinmotive](nachweise/m3-ohne-steinmotive.mp3) · [Mit Steinmotiven](nachweise/m3-mit-steinmotiven.mp3) · [Zeitpunkte und Einstellungen](Combos-plan.md#hörvergleich)

Für [Spieltest 18](Weiterentwicklung-plan.md#spieltest-18) gibt es neben der spielbaren Demo zwei Hörfassungen derselben Partie. Sie beginnen auf derselben Zählzeit. Im Spiel kann sich die Musikphase je nach Verweildauer im Menü und in der Pause verschieben.

| Datei beim Prototyp | Was zu hören ist |
| --- | --- |
| `Flow-18-Ohne-Steinmotive.mp3` | Die Begleitung reagiert auf Reihen und Level. Die direkten Spielgeräusche und Combo-Akzente bleiben erhalten. |
| `Flow-18-Mit-Steinmotiven.mp3` | Die gleiche Partie mit den zusätzlichen Antworten von T und Quadrat. Der Mixer wählt dafür 26 Einsätze in zehn Minuten. |

Die erste Antwort des T beginnt bei **00:03,75**, die des Quadrats bei **00:13,59**. Zum Vergleichen bei höherem Tempo eignet sich **08:15 bis 08:45**. In dieser halben Minute antwortet das Quadrat dreimal. Bei **09:32** greift das T ein letztes Mal die Melodie auf. Bleiben die Antworten Teil der Musik, wenn der Spieler schneller ablegt?

Beide Dateien enthalten zehn Minuten Spiel und drei Sekunden Ausklang. Der Offline-Export nutzt dieselben Ereignisse, die Lautstärkeregler des Versuchs und für beide Dateien eine Verstärkung um 6 dB. Die gemessene Lautheit beträgt jeweils −22,6 LUFS. Die Lautstärke im Spiel bleibt unverändert.

## Worauf wir beim Spielen achten

In [Spieltest 18](Weiterentwicklung-plan.md#spieltest-18) wie in [Test 14](Weiterentwicklung-plan.md#spieltest-14) zuerst eine freie Partie mit den gewohnten Einstellungen spielen. Die Steinmotive sind beim Öffnen aktiv. Falls eine Stelle zu voll klingt, für den Vergleich in der Pause unter **Settings → Sound** nur **Piece motifs** ausschalten. Lautstärke und Kulisse bleiben gleich.

1. An welcher Stelle ist die Musik aus dem Fluss geraten, falls überhaupt? War es der direkte Klang des Zugs oder die Antwort kurz darauf?
2. Lassen sich Drehen, Hold und Aufprall bei hohem Tempo noch auseinanderhalten?
3. Fühlt sich die Begleitung mit T und Quadrat nach mehreren Minuten noch stimmig an? Fehlt etwas, wenn man zu B zurückwechselt?

**Ergebnis der Bewegungsstudie.** Der dezente Zug im Hintergrund und das Zusammenspiel von Katze und beleuchteten Fenstern haben überzeugt. Für den nächsten Spieltest behalten wir die Stärke und das Timing beider Reaktionen bei. In einer längeren Partie vergleichen wir „Umgebung“ und „Mit Reaktion“ bei gleicher Musik aus Test 02. Bleibt der Blick auch bei hohem Tempo und wiederholten Levelwechseln beim nächsten Stein?

### Grundlage der früheren Hörproben

Die Referenz nutzt [theme_main.ogg](../../packages/web/public/audio/music/theme_main.ogg). A, B und C sind für diese Probe neu synthetisiert. Sie übernehmen aus [make_music.sh](../../make_music.sh) die vier Akkorde c-Moll, As-Dur, f-Moll und G-Dur sowie das Tempo von 128 Schlägen pro Minute. Vier Takte dauern 7,5 Sekunden. Pulswellen, ein stufiger Dreiecksbass und kurze Rauschimpulse prägen die neuen Fassungen.

Die Originaleffekte folgen der [Ereigniszuordnung](../../packages/web/src/audio/events.ts) und den [Einzelpegeln](../../packages/web/src/audio/manifest.ts). Der Ablauf ist gesetzt, die Musik reagiert in den Dateien zu den komponierten Zeitpunkten. Für die Hörprobe wurden alle Mischungen gemeinsam um 9 dB angehoben und am Ende kurz ausgeblendet. Die vier MP3-Dateien liegen gemessen zwischen −19,4 und −19,0 LUFS. Die Audiodateien des Spiels bleiben unverändert.
