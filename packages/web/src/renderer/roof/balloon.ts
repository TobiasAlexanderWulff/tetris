import { swell, type Ink, type rng } from './ink';
const { sin, round } = Math;

/** Draw the balloon and its passenger in the same native pixels as the roof. */
export function createBalloon(brush: Ink) {
  const { g, r, line, lit, fade, oval, sky } = brush;
  /** Illuminate the paper from inside, keeping a narrow dark rim at its base. */
  function lantern(x: number, y: number, w: number, phase: number) {
    const h = round(w * 1.35);
    lit(x, y, 3.8 * w, 4.4 * w, '#ff7a28', 0.5 + 0.09 * sin(phase));
    r(x - w / 2, y - h / 2, w, h, '#8b2f48');
    sky(y - h / 2, h - 1, ['#fa5434', '#ff9340', '#ffde79'], x - w / 2 + 1, w - 2);
    r(x - w / 2 + 1, y + h / 2 - 2, w - 2, 1, '#ffec92');
    r(x - 1, y + h / 2 - 1, 2, 1, '#fffadc');
    r(x - 1, y + h / 2 + 1, 2, 1, '#ffc460');
  }

  /** Different depths and speeds keep the procession moving even behind the city. */
  function lanterns(t: number, random: ReturnType<typeof rng>) {
    const count = 19;
    for (let i = 0; i < count; i++) {
      const w = 3 + round(random(3));
      const x = random(130) - 8 + sin(i * 3 + t * 1.6) * 4 + t * 1.75;
      const y = 85 + random(116) - t * (9 + random(15));
      const a = swell(y, 49, 66, 147, 161);
      fade(a * 0.76, () => lantern(x, y, w, t * 5 + i));
    }
  }

  /** Draw the balloon panels as horizontal pixel runs on a rounded, tapered envelope. */
  function envelope() {
    const colors = ['#892a56', '#f26057', '#ffbc56', '#fff0ad', '#fa8254', '#dc385e', '#982350'];
    for (let y = -23; y <= 24; y++) {
      const radius = round(
        23 * Math.sqrt(Math.max(0, 1 - (y / 25) ** 2)) * (y <= 5 ? 1 : 1 - (y - 5) * 0.021),
      );
      r(-radius - 1, y, 2 * radius + 3, 1, '#481c40');
      let last = -radius;
      for (let i = 0; i < colors.length; i++) {
        const end = round(radius * [-0.85, -0.56, -0.27, 0.2, 0.63, 0.89, 1][i]!);
        r(last, y, end - last + 1, 1, colors[i]!);
        last = end + 1;
      }
      if (y === -22 || y === 12 || y === 15)
        r(-radius, y, 2 * radius + 1, 1, y === 12 ? '#872352' : '#ffdd72');
      if (y > 16) r(-radius, y, 2 * radius + 1, 1, '#a6275066');
    }
    r(-6, -24, 13, 2, '#ffba61');
    r(-5, 24, 11, 3, '#562344');
    r(-4, 24, 9, 1, '#ff9b48');
    for (let i = -1; i <= 1; i++) {
      const x = i * 12;
      line(x - 6, 1, x, 6, '#892844');
      line(x, 6, x + 6, 1, '#892844');
      r(x - 1, 5, 3, 3, '#ffed8e');
    }
    lit(-5, -6, 25, 28, '#ff9e38', 0.33);
  }

  /** Two upright ears, warm eyes and a waving paw make the passenger readable at sprite size. */
  function passenger(t: number) {
    const fur = '#211431',
      ear = '#fc8185',
      eye = '#ffe993';
    for (let i = 0; i < 7; i++) {
      r(-10, 26 + i, 2 + i, 1, fur);
      r(9 - i, 26 + i, 2 + i, 1, fur);
      if (i >= 3 && i <= 5) {
        r(-9, 26 + i, i - 2, 1, ear);
        r(12 - i, 26 + i, i - 2, 1, ear);
      }
    }
    oval(0, 37, 11, 8, fur);
    r(-9, 33, 19, 10, fur);
    const blink = t > 2.12 && t < 2.25;
    for (const j of [-1, 1]) {
      const x = j * 5;
      r(x - 1, blink ? 37 : 35, 3, blink ? 1 : 4, eye);
      if (!blink) r(x, 36, 1, 3, '#542238');
      r(x - 1 + j * 2, 39, 3, 1, '#fd797e');
      line(j * 9, 38, j * 14, 37, '#e1acc6');
      line(j * 9, 40, j * 13, 41, '#e1acc6');
    }
    r(-1, 39, 2, 1, '#ff929a');
    r(-8, 43, 17, 3, '#35dacc');
    r(-6, 44, 12, 1, '#97ffea');
    const handX = round(13 + 2.6 * sin(t * 9)),
      handY = round(39 + 1.6 * sin(t * 9));
    line(7, 44, handX, handY, fur, 4);
    oval(handX + 1, handY, 3, 3, fur);
    r(handX, handY, 3, 2, '#ef819a');
    r(-10, 46, 21, 9, '#52213b');
    r(-9, 47, 19, 6, '#cc5b36');
    for (let i = -8; i <= 8; i += 4) r(i, 48, 2, 5, '#ff9e46');
    r(-11, 44, 23, 4, '#59213a');
    r(-10, 45, 21, 2, '#ffb758');
    r(-6, 43, 5, 3, fur);
    r(-5, 44, 1, 1, '#ffd3ab');
  }

  /** Ride up the pane with a slight bob. All movement depends only on active game time. */
  function catBalloon(t: number) {
    const x = round(-20 + 34 * t + 8 * sin(t * 1.42)),
      y = round(136 - 19 * t + 2 * sin(4 * t));
    g.save();
    g.translate(x, y);
    lit(0, 0, 50, 53, '#ff8247', 0.31);
    line(-16, 17, -10, 45, '#ffd193');
    line(16, 17, 10, 45, '#ffd193');
    envelope();
    passenger(t);
    fade(swell(t, 1.04, 1.44, 2.24, 2.8), () => {
      const h = round(29 - (t - 1) * 11);
      lit(25, h, 12, 12, '#ff4566', 0.46);
      for (const [j, row] of [
        '01100110',
        '11111111',
        '11111111',
        '01111110',
        '00111100',
        '00011000',
      ].entries())
        for (let i = 0; i < row.length; i++)
          if (row[i] === '1') r(21 + i, h + j, 1, 1, j === 1 && i === 1 ? '#fffbd1' : '#ff6888');
    });
    g.restore();
  }

  return { catBalloon, lanterns };
}
