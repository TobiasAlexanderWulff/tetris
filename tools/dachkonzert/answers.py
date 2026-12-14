"""A single, softer relative of the lead voice for all musical reactions."""

import numpy as np

from voices import SR, eighth, tone


def answers(chords):
    """Pair a stable and a bar-crossing phrase for each chord and role."""
    banks = {"row": [], "T": [], "O": []}
    # Only a beat-four entrance can carry a four-note figure into the next chord.
    for i in range(4):
        for kind, steps in (
            ("row", [(0, 2, 0.029, 1.35), (2, 1, 0.035, 1.32)]),
            (
                "T",
                [
                    (0, 0, 0.023, 0.72),
                    (1, 1, 0.031, 0.69),
                    (2, 2, 0.036, 0.74),
                    (3, 1, 0.027, 0.77),
                ],
            ),
            (
                "O",
                [
                    (0, 1, 0.025, 0.75),
                    (1, 2, 0.033, 0.73),
                    (2, 1, 0.032, 0.78),
                    (3, 2, 0.025, 0.75),
                ],
            ),
        ):
            for crosses in (0, 1):
                voice = np.zeros((round(5.5 * eighth * SR), 2))
                for slot, degree, gain, length in steps:
                    chord = (i + int(crosses and slot >= 2)) % 4
                    note = chords[chord][1 + degree]
                    tone(voice, slot * eighth, note, length * eighth, gain, "reed", 0.12)
                # Let the played notes finish, taper just the last dotted echo.
                fade = round(0.27 * SR)
                voice[-fade:] *= np.cos(np.linspace(0, np.pi / 2, fade)[:, None]) ** 2
                banks[kind].append(voice)
    return banks
