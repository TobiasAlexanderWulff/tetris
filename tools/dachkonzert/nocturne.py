"""Write a sparser companion to the game's eight-bar loop using the same oscillators."""

from voices import SR, bar, eighth, layer, tone


def write_pause(pad, export):
    """Double the sustained chord quietly and answer the lead in longer, lower notes."""
    voice = layer()
    # Two four-bar sentences over Cm, Ab, Fm, G. Hold the third or fifth across changes.
    phrase = [
        [(0, 67, 3.5), (4.5, 63, 2.5)],
        [(0, 60, 5), (6, 63, 1.4)],
        [(0, 65, 3.5), (4, 60, 3)],
        [(1, 59, 5)],
        [(0, 63, 4), (5, 67, 2)],
        [(0, 68, 3.5), (4, 63, 2.7)],
        [(0, 65, 4.5), (6, 60, 1.2)],
        [(0, 62, 3.5), (4, 59, 3)],
    ]
    for measure in range(16):
        for slot, note, duration in phrase[measure % 8]:
            tone(voice, measure * bar + slot * eighth, note, duration * eighth,
                 0.031 if slot == 0 else 0.024, "reed", -0.14 if slot < 4 else 0.18)
    # Both cuts follow complete bars with sound carried from the previous chord.
    period = round(8 * bar * SR)
    export("nocturne", (0.46 * pad + voice)[period:2 * period], True)
