"""One foreground chiptune cadence for eight rows, voiced over the running score."""
import numpy as np
from cues import pluck
from voices import SR, eighth, filt, put, tone

# Root, inversion of the first flourish, top of the answer, and inner harmony.
VOICES = (
    (48, (67, 72, 75, 79), (84, 79, 87), 79),
    (44, (68, 72, 75, 80), (84, 80, 87), 80),
    (41, (65, 68, 72, 77), (84, 77, 89), 80),
    (43, (67, 71, 74, 79), (83, 79, 86), 79),
)


def impact(voice, root):
    """Anchor the instant of contact with a short downward sweep into the bass note."""
    t = np.arange(round(SR * .23)) / SR
    f = 440 * 2 ** ((root - 69) / 12)
    phase = f * (t + .018 * (1 - np.exp(-t / .012)))
    env = (1 - np.exp(-t / .002)) * np.exp(-t / .064)
    env *= np.clip((t[-1] - t) / .025, 0, 1)
    put(voice, 0, .097 * np.sin(2 * np.pi * phase) * env)
    # A very short tap of the same brushed noise as the pulse.
    rng = np.random.default_rng(815)
    u = np.arange(round(.09 * SR)) / SR
    noise = filt(filt(rng.standard_normal(len(u)), 1750, "highpass"), 6400)
    put(voice, 0, noise * .043 * np.exp(-u / .014) * np.minimum(1, u / .003))


def cadence(chord, crossing):
    """Play a rising call, then a syncopated two-part answer with a softly reflected last note."""
    voice = np.zeros((round(1.76 * SR), 2))
    step = eighth / 2

    def harmony(group):
        """Switch only at a phrase boundary, in the bar that contains the answering notes."""
        return VOICES[(chord + int(0 < crossing <= group)) % 4]

    impact(voice, harmony(0)[0])
    for n, pan in enumerate((0, -.26, .26, -.12)):
        key = harmony(int(n >= 2))[1][n]
        pluck(voice, n * step, key, .147 - .008 * n, .064, edge=.47, pan=pan, attack=.004)
        tone(voice, n * step + .006, key - 12, .077, .054, "lead", -.6 * pan)

    for n, (beat, hold, pan) in enumerate(((4, 1.28, .17), (6, .69, -.22), (8, 2.26, 0))):
        root, _, top, inner = harmony(2 + n)
        at = step * beat
        key = top[n]
        length = step * hold
        pluck(voice, at, key, (.124, .106, .14)[n], .074, edge=.30, pan=pan)
        tone(voice, at + .005, key - 12, length, .102, "lead", -pan)
        if n != 1:
            tone(voice, at, root, length * .82, .083, "bass")
        if n == 2:
            tone(voice, at + .012, inner - 12, length, .080, "reed", -.39)
            tone(voice, at + .024, key - 24, length * .92, .068, "reed", .38)
            pluck(voice, at + 1.5 * step, key, .031, .071, pan=.44, edge=.18, attack=.01)
            pluck(voice, at + 3 * step, inner, .018, .061, pan=-.46, edge=.10, attack=.014)
    voice[-2000:] *= np.linspace(1, 0, 2000)[:, None] ** 2
    return voice


def soften(voice):
    """Keep the contact intact, then ease the response back into the music in decibels."""
    t = np.arange(len(voice)) / SR
    db = np.interp(t, [0.09, 0.21, 2 * eighth, 4 * eighth, 5.5 * eighth],
                   [0, -0.8, -1.6, -2, -2.7])
    return voice * (10 ** (db / 20))[:, None]


def eight_bank():
    """Order slices by chord and the first note group crossing into the next bar."""
    return [soften(cadence(chord, crossing)) for chord in range(4) for crossing in range(5)]
