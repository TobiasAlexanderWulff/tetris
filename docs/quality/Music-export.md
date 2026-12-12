# Musik getrennt erzeugen und prüfen

[Abnahme](Documentation-plan.md) · [Klang und Lautstärke](Sound-plan.md) · [Audiodateien im Spiel](../../packages/web/src/audio/manifest.ts)

[make_music.sh](../../make_music.sh) schreibt relativ zum aktuellen Arbeitsverzeichnis. Es erzeugt Zwischenstände in `.tmp_music_build/` und überschreibt gleichnamige Ausgaben in `packages/web/src/audio/music/`. Die App lädt ihre Musik aus [packages/web/public/audio/music/](../../packages/web/public/audio/music/). Ein Export in einem leeren Verzeichnis lässt beide Pfade im Projekt unangetastet.

## 1. Probeexport

Im Projektstamm in Bash ausführen. Benötigt werden Python 3, FFmpeg mit `libvorbis`, `loudnorm` und `ebur128` sowie ffprobe. Beide Blöcke in derselben Shell ausführen.

```bash
root="$PWD"
work=$(mktemp -d /tmp/tetris-music.XXXXXXXX)
(cd "$work" && bash "$root/make_music.sh")
original="$root/packages/web/public/audio/music"
exported="$work/packages/web/src/audio/music"
printf 'Probeexport in %s\n' "$exported"
```

## 2. Format, Pegel und Schleife vergleichen

Die Messung erfasst die integrierte Lautheit und den Spitzenpegel vor den Lautstärkereglern im Spiel. Für den Schleifenübergang dekodiert FFmpeg beide Kanäle bei 48 kHz. Die Prüfsumme bezieht sich auf diese Samples. Die Differenz zwischen letztem und erstem Sample ist ein Hinweis auf einen möglichen Sprung an der Nahtstelle.

```bash
(
  set -euo pipefail
  for track in menu_ambient theme_main; do
    for dir in "$original" "$exported"; do
      file="$dir/$track.ogg"
      printf '\n%s\n' "$file"
      ffprobe -v error -select_streams a:0 -of default=nw=1 \
        -show_entries stream=codec_name,sample_rate,channels,duration "$file"
      ffmpeg -hide_banner -nostats -i "$file" \
        -af ebur128=peak=true:framelog=verbose -f null - 2>&1 | tail -14
      ffmpeg -v error -i "$file" -ar 48000 -ac 2 -f f32le - | python3 -c '
import hashlib, struct, sys
pcm = sys.stdin.buffer.read()
first = struct.unpack_from("<ff", pcm)
last = struct.unpack_from("<ff", pcm, len(pcm) - 8)
print("Sprung L/R", *(abs(a - b) for a, b in zip(first, last)))
print("SHA-256", hashlib.sha256(pcm).hexdigest())'
    done
  done
)
```

## 3. Ergebnis vom 12. Dezember 2026

Mit FFmpeg 8.1.4 hatten alle vier Dateien zwei Kanäle, 59,900365 Sekunden Dauer und 192 kHz im Format Ogg/Vorbis. Die 44,1 kHz im Skript beziehen sich auf die Erzeugung der Einzelstimmen. Maßgeblich für die Auslieferung ist der fertig kodierte Stream.

| Stück | Lautheit beider Fassungen | True Peak beider Fassungen | Sprung im Original | Sprung im Export |
| --- | --- | --- | --- | --- |
| Menü | −16,0 LUFS | −5,1 dBTP | 0,10962 | 0,10966 |
| Spiel | −16,1 LUFS | −12,9 dBTP | 0,19555 | 0,19555 |

Die Werte für die Sprünge gelten jeweils für beide Kanäle. Die Prüfsummen der dekodierten Samples unterschieden sich bei beiden Stücken zwischen Original und Export. Die vorhandenen Musikdateien bleiben erhalten.

Vor einem Austausch beide Fassungen über den Schleifenwechsel bei knapp 60 Sekunden hören. Anschließend im Spiel Pause und Fortsetzen mit Kopfhörern und Handylautsprecher vergleichen und die [Pegelprüfung](Sound-plan.md#messung-wiederholen) wiederholen. Die technische Messung allein klärt die Hörbarkeit der Übergänge nicht.
