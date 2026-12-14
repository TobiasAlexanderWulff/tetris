"""Immediate feedback voiced with the same stepped triangle and pulse as B."""

import numpy as np

from voices import SR, filt, put


def pluck(dst, t, note, gain, decay, *, bend=0, edge=0.28, pan=0, attack=0.005):
    """Strike a rounded chip note with a brief pitch bend and a low-passed tail."""
    u = np.arange(round(SR * (attack + 5.2 * decay))) / SR
    freq = 440 * 2 ** ((note - 69) / 12)
    phase = (freq * (u + bend * 0.011 * (1 - np.exp(-u / 0.011)))) % 1
    tri = (np.round(15 * (1 - 2 * np.abs(phase - 0.5))) - 7.5) / 7.5
    pulse = np.where(phase < 0.375, 1.25, -0.75)
    wave = -0.94 * tri + edge * pulse * np.exp(-u / 0.034)
    env = np.sin(np.minimum(1, u / attack) * np.pi / 2) ** 2
    env *= np.exp(-np.maximum(u - attack, 0) / decay)
    env *= np.clip((u[-1] - u) / 0.012, 0, 1) ** 2
    put(dst, t, filt(gain * wave * env, min(3200, freq * 3.8)), pan)


def brush(dst, noise, gain, low, high):
    """Add a soft version of the drum brush to distinguish a contact from a note."""
    u = np.arange(len(noise)) / SR
    x = filt(filt(noise, low, "highpass"), high)
    env = np.minimum(1, u / 0.002) * np.exp(-u / 0.009)
    put(dst, 0, gain * x * env)


def write_cues(chords, export):
    """Render the four harmonies in bar order with one immediate sound per gesture."""
    noise = np.repeat(np.random.default_rng(1287).choice([-1.0, 1.0], size=800), 6)
    banks = {}
    for i, (_, root, third, fifth) in enumerate(chords):
        pivot = (63, 60, 60, 67)[i]
        for kind in ("rotate", "hold", "lock", "hard_drop", "line_clear", "tetris", "level_up"):
            cue = np.zeros((round(0.52 * SR), 2))
            if kind == "rotate":
                brush(cue, noise, 0.033, 1300, 3900)
                pluck(cue, 0, fifth + 12, 0.068, 0.025, bend=-0.08, edge=0.43, pan=0.12)
            elif kind == "hold":
                pluck(cue, 0, fifth + 12, 0.064, 0.023, pan=0.12)
                pluck(cue, 0.042, root + 12, 0.075, 0.035, pan=-0.14)
            elif kind == "lock":
                brush(cue, noise, 0.074, 450, 2350)
                pluck(cue, 0, root, 0.084, 0.031, bend=0.14, attack=0.003)
            elif kind == "hard_drop":
                brush(cue, noise, 0.086, 560, 2400)
                pluck(cue, 0, fifth - 12, 0.145, 0.039, bend=0.52, edge=0.32, attack=0.0035)
            elif kind == "line_clear":
                pluck(cue, 0, pivot + 12, 0.084, 0.054, edge=0.39, pan=-0.08, attack=0.011)
                pluck(cue, 0.014, pivot + 24, 0.023, 0.039, edge=0.18, pan=0.14, attack=0.014)
            elif kind == "tetris":
                pluck(cue, 0, third + 12, 0.083, 0.042, pan=-0.1)
                pluck(cue, 0.047, pivot + 24, 0.066, 0.059, pan=0.12, attack=0.012)
            elif kind == "level_up":
                pluck(cue, 0, root + 12, 0.076, 0.042, pan=-0.1, attack=0.008)
                pluck(cue, 0.053, pivot + 12, 0.083, 0.072, pan=0.1, attack=0.017)
                pluck(cue, 0.079, pivot + 24, 0.029, 0.062, pan=0.14, attack=0.019)
            banks.setdefault(kind, []).append(cue)
            if kind == "line_clear":
                for step, variation in enumerate(combo_variations(i, pivot, cue), start=2):
                    banks.setdefault(f"combo_{step}", []).append(variation)

    for name, sounds in banks.items():
        # Leave silence after the longest note. Retain the two M2 slice boundaries.
        length = max(np.flatnonzero(np.max(np.abs(x), axis=1) > 1e-5)[-1] for x in sounds)
        frames = {"hard_drop": SR // 4, "level_up": SR // 2}.get(name, ((length + 95) // 64) * 64)
        export(name, [x[:frames] for x in sounds])


def combo_variations(i, pivot, base):
    """Keep the original soft attack and let its existing overtone answer a little later."""
    # The upper note belongs to the sounding chord of Lichtwechsel, even across a loop.
    notes = ((79, 84, 87), (75, 80, 84), (77, 80, 84), (83, 86, 91))
    energy = np.linalg.norm(base)
    for step, note in enumerate(notes[i], start=2):
        voice = np.zeros_like(base)
        pluck(voice, 0, pivot + 12, 0.073, 0.054, edge=0.36, pan=-0.08, attack=0.011)
        pluck(voice, 0.036, note, 0.045 + 0.003 * (step - 2), 0.052,
              edge=0.18, pan=0.14, attack=0.014)
        voice *= energy / np.linalg.norm(voice)
        yield voice
