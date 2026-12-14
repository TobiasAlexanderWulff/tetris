"""Offline palette for a 16-bar arrangement of the project's original eight-note cell."""

import numpy as np
from scipy import signal

SR = 48000
length = 30
beats = 60 / 128
bar = 4 * beats
eighth = beats / 2
rng = np.random.default_rng(128033)


def layer():
    """Allocate one independent stereo bus."""
    return np.zeros((length * SR, 2))


def put(dst, t, x, pan=0, echo=0):
    """Place mono panned tones or stereo game cues, optionally echoing a quiet dotted eighth."""
    for k in range(3 if echo else 1):
        a = round((t + 1.5 * eighth * k) * SR)
        b = min(len(dst) - a, len(x))
        if b <= 0:
            break
        p = pan if not k else 0.44 * (-1) ** k
        dry = x[:b, None] if x.ndim == 1 else x[:b]
        dst[a : a + b] += dry * np.sqrt([1 - p, 1 + p]) * (echo**k)


def filt(x, cutoff, kind="lowpass"):
    """Shape the bright edge of a sampled oscillator."""
    return signal.sosfilt(signal.butter(2, cutoff, btype=kind, fs=SR, output="sos"), x, axis=0)


def tone(dst, t, n, d, g, voice, pan=0):
    """Play one softened square or stepped triangle with a short release."""
    f = 440 * 2 ** ((n - 69) / 12)
    atk, rel, dec, echo, cutoff = {
        "lead": (0.004, 0.064, 3.8, 0.15, 3350),
        "pad": (0.071, 0.23, 0.62, 0.06, 1100),
        "bass": (0.008, 0.04, 0.7, 0, 800),
        "reed": (0.049, 0.207, 1.65, 0.105, 1660),
    }[voice]
    u = np.arange(round(SR * (d + rel))) / SR
    env = (
        np.minimum(1, u / atk) ** 1.3
        * np.exp(-dec * u)
        * np.minimum(1, np.maximum(0, (d + rel - u) / rel)) ** 2
    )
    if voice == "reed":
        env = np.sin(np.minimum(1, u / atk) * np.pi / 2) ** 2 * np.exp(-dec * u)
        env *= np.cos(np.clip((u - d) / rel, 0, 1) * np.pi / 2) ** 2
    phase = u * f
    if voice in ["reed", "pad"]:
        phase += (
            0.0025
            * f
            / (2 * np.pi * 5)
            * np.sin(2 * np.pi * 5 * u)
            * np.clip((u - 0.1) / 0.15, 0, 1)
        )
    p = phase % 1
    tri = (np.round(15 * (1 - 2 * np.abs(p - 0.5))) - 7.5) / 7.5
    duty = {"pad": 0.25, "reed": 0.375}.get(voice, 0.5)
    pulse = (p < duty).astype(float) * 2 - 2 * duty
    sine = np.sin(2 * np.pi * phase)
    wave = {
        "bass": -0.83 * tri + 0.23 * sine + 0.13 * pulse,
        "lead": 0.68 * pulse - 0.4 * tri,
        "reed": 0.36 * pulse - 0.69 * tri,
        "pad": 0.28 * pulse - 0.76 * tri,
    }[voice]
    put(dst, t, filt(wave * env * g, cutoff), pan, echo)


def beat(dst, t, voice, g, pan=0):
    """Draw a small kick and two soft train-like brush ticks from a noise channel."""
    u = np.arange(int(0.245 * SR)) / SR
    noise = np.repeat(rng.choice([-1.0, 1.0], size=len(u) // 6), 6)
    if voice == "kick":
        x = np.sin(2 * np.pi * (57 * u + 1.18 * (1 - np.exp(-58 * u)))) * np.exp(-22 * u)
    elif voice == "rim":
        x = (
            filt(filt(noise, 1030, "highpass"), 4700) * 0.62 + np.sin(2 * np.pi * 188 * u) * 0.32
        ) * np.exp(-35 * u)
    else:
        x = filt(filt(noise, 4450, "highpass"), 8900) * np.exp(-79 * u)
    put(dst, t, x * g * np.clip(u / 0.0019, 0, 1) * np.clip((0.245 - u) / 0.022, 0, 1), pan)
