"""Render the synchronous parts of Lichtwechsel and its answers for the web game."""

from pathlib import Path
import subprocess

import numpy as np
from scipy import signal
from scipy.io import wavfile

from answers import answers
from eight import eight_bank
from nocturne import write_pause
from cues import write_cues
from voices import SR, bar, beat, eighth, layer, tone

out = Path(__file__).resolve().parents[2] / "packages/web/public/audio/music"
out.mkdir(parents=True, exist_ok=True)
# Each bar is one of the source chords, Cm A-flat Fm G.
chords = [(36, 60, 63, 67), (32, 56, 60, 63), (29, 53, 56, 60), (31, 55, 59, 62)]
pulse, pad, bass, lead = [layer() for _ in range(4)]
for i in range(16):
    t = i * bar
    root, r, third, fifth = chords[i % 4]
    # Inversions retain a common tone across changes.
    voicing = [(51, 55, 60), (51, 56, 60), (53, 56, 60), (50, 55, 59)][i % 4]
    for j, key in enumerate(voicing):
        tone(pad, t + 0.015 * j, key, bar * 0.92, 0.038, "pad", [-0.52, 0.04, 0.53][j])
    for s, k, d, g in [
        (0, root, 3.1, 0.146),
        (3.5, root + 7, 0.6, 0.078),
        (4.5, root + 12, 1.38, 0.098),
        (6.5, root + 7, 0.83, 0.089),
    ]:
        tone(bass, t + s * eighth, k, d * eighth, g, "bass")
    beat(pulse, t, "kick", 0.139)
    beat(pulse, t + 4 * eighth + 0.005, "rim", 0.078, -0.07)
    for s in [1, 3, 5, 7]:
        beat(pulse, t + s * eighth + 0.014, "hat", 0.044 if s % 4 == 1 else 0.027, 0.23)
    # Aim for a recognizable first arpeggio with increasing breathing room.
    patterns = [
        [0, 1, 2, 0, 1, 2, 0, 1],
        [0, 1, 2, None, 1, 2, None, 1],
        [0, 1, 2, 0, 1, 2, None, 1],
        [0, 1, 2, None, 1, 0, None, None],
    ]
    pattern = patterns[i % 4]
    for j, idx in enumerate(pattern):
        if idx is None:
            continue
        n = (r, third, fifth)[idx] + 12
        if i % 8 in (5, 6) and j in [4, 5]:
            n = (r + 12, fifth + 12)[j - 4]
        d = 1.38 if j < 7 and pattern[j + 1] is None else 0.71
        tone(
            lead,
            t + j * eighth,
            n,
            d * eighth,
            0.076 if j % 2 == 0 else 0.058,
            "lead",
            -0.11 if j % 2 == 0 else 0.11,
        )


def samples(x, loop):
    """Match the study mix at master 0.8 and music 0.6, preserving the loop boundaries."""
    y = signal.resample_poly(x, 1, 2, axis=0, padtype="wrap" if loop else "constant")
    y *= 0.5457578610912709 / (0.8 * 0.6)
    assert np.max(np.abs(y)) < 0.97
    return np.rint(y * 32767).astype("<i2")


def export(name, x, loop=True):
    """Write the music at the sample rate used in the listening study."""
    save(out, name, samples(x, loop))


def export_cues(name, hits, target=out.parent / "sfx"):
    """Filter hits separately so no attack leaks into the preceding slice."""
    target.mkdir(parents=True, exist_ok=True)
    data = np.concatenate([samples(hit, False) for hit in hits])
    save(target, name, data)


def save(target, name, data):
    """Keep long loops and banks lossless and compact for browser decoding."""
    if name in {"eight", "bed", "melody", "drums", "nocturne"} or name.startswith("answer_"):
        # Large banks stay lossless while the browser downloads only compressed samples.
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR // 2),
             "-ac", "2", "-i", "pipe:0", "-bitexact", "-compression_level", "8",
             str(target / (name + ".flac"))],
            input=data.tobytes(), check=True,
        )
    else:
        wavfile.write(target / (name + ".wav"), SR // 2, data)


# The melody repeats every eight bars, the accompaniment every four.
period = int(4 * bar * SR)
export("bed", (pad + bass)[period : 2 * period])
export("drums", pulse[period : 2 * period])
export("melody", lead[period : 3 * period])
write_pause(pad, export)


# A moving inner line. Neighbouring chords keep a common note where possible.
LINE = (
    ((0, 67, 2.45), (3, 63, 1.5), (5, 60, 2.45)),
    ((0, 63, 2.1), (2.5, 60, 1.2), (4.5, 68, 2.75)),
    ((0, 65, 2.65), (3.5, 60, 1.1), (5, 56, 2.45)),
    ((0, 59, 2.3), (3, 62, 1.6), (5, 67, 2.25)),
)


# Render two passes to retain the dotted echoes across the loop boundary.
level = np.zeros((2 * period, 2))
for i in range(8):
    for slot, note, duration in LINE[i % 4]:
        assert note % 12 in [key % 12 for key in chords[i % 4]]
        tone(level, i * bar + slot * eighth, note, duration * eighth, 0.042, "reed", 0.16)
export("level_answer", level[period:])
write_cues(chords, export_cues)
export_cues("eight", eight_bank())
for name, phrases in answers(chords).items():
    export_cues("answer_" + name, phrases, out)
