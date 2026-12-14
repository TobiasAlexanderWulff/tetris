import { rng, type Ink } from '../roof/ink';
import { festival, type PassingSight } from './festival';
const { sin, round } = Math;

/** Build a layered skyline, rail line and canal, each with its own relative speed. */
export function city(brush: Ink) {
  const { g, r, sky, lit, speckle, plane } = brush;
  const { drawSkies, drawForeground, drawReflections } = festival(brush);
  /** Draw a stepped bank of clouds at the horizon. */
  function cloud(x: number, y: number, w: number, h: number, color: string, seed: number) {
    const rand = rng(seed);
    for (let i = 0; i < 12; i++) {
      const a = rand(0.76),
        span = (0.07 + rand(0.24)) * w;
      const high = (1 - Math.abs(2 * a - 1)) * (0.5 + rand(0.58)) * h;
      r(x + a * w, y - high, span, high + 1, color);
      r(x + a * w - 3, y - high + 1, span + 6, high, color);
    }
    r(x - 5, y, w + 6, 1, color);
  }

  /** Paint a receding rank of towers, including antennas and individual glowing rooms. */
  function towers(seed: number, layer: 0 | 1 | 2) {
    const q = rng(seed);
    const side = ['#563577', '#302766', '#191941'][layer]!,
      base = ['#89508c', '#503a89', '#343474'][layer]!;
    for (let x = -30; x < 920; ) {
      const w = round(8 + q(14) + layer * 4),
        y = round(125 + q(40) - layer * 8 + (layer === 2 ? 11 : 0));
      const s = round(w * 0.21),
        pitch = layer + 3;
      sky(y, 205 - y, [base, side, '#1f1541'], x, w);
      r(x + w - s, y, s, 205 - y, side);
      r(x, y, 1, 205 - y, '#f77f9d55');
      r(x + 1, y - 2, w - 3, 2, side);
      if (q() > 0.27) {
        r(x + 3, y - 5, round(w * 0.41), 4, side);
        r(x + 4, y - 6, round(w * 0.41), 1, base);
      }
      if (q() > 0.53) {
        r(x + w - 4, y - 12, 1, 12, side);
        r(x + w - 4, y - 12, 1, 1, '#ffa994');
        lit(x + w - 4, y - 12, 4, 4, '#ff746d', 0.5);
      }
      for (let j = y + 3; j < 201; j += pitch + 2) {
        if (layer === 2) r(x, j - 2, w, 1, '#090d2e70');
        for (let i = x + 2; i < x + w - 1; i += pitch) {
          const f = q(),
            color =
              f > 0.94
                ? '#ffe9a7'
                : f > 0.83
                  ? '#ff9b59'
                  : f > 0.78
                    ? '#ed6075'
                    : f > 0.67
                      ? '#6958ae'
                      : '#171544';
          const ww = layer === 2 ? 2 : 1,
            hh = layer === 2 ? 3 : layer + 1;
          r(i, j, ww, hh, color);
          if (f > 0.83) {
            lit(i + 0.5, j + 1, 4, 6, '#ff634a', 0.51);
            r(i, j + 1, 1, hh - 1, '#ffcc6c');
          }
        }
      }
      x += w + round(q(6)) - 1;
    }
  }
  /** A pair of lit passenger carriages anchored to the rail height. */
  function cars() {
    for (let k = 0; k < 4; k++) {
      const x = k * 57 + 3;
      const y = 177;
      r(x - 1, y + 7, 59, 5, '#151534');
      r(x + 2, y, 51, 14, '#140c27');
      r(x, y + 3, 55, 10, '#19152c');
      r(x + 1, y + 1, 53, 9, '#694569');
      r(x + 2, y + 2, 51, 8, '#352545');
      r(x + 2, y + 1, 51, 1, '#cb755e');
      r(x + 3, y + 10, 50, 1, '#ec6440');
      r(x + 4, y - 1, 12, 1, '#322445');
      r(x + 33, y - 1, 14, 1, '#322445');
      for (let j = 0; j < 7; j++) {
        const u = x + 4 + j * 7;
        r(u - 1, y + 3, 6, 6, '#190e2a');
        r(u, y + 4, 4, 4, '#ff9742');
        r(u, y + 4, 4, 2, '#ffe79d');
        if ((j + 2 * k) % 3 === 1) r(u + 1, y + 6, 2, 2, '#cd6136');
        if (j === 0 || j === 6) {
          r(u - 1, y + 9, 6, 2, '#664061');
          r(u + 2, y + 4, 1, 5, '#6d3546');
        }
        lit(u + 2, y + 6, 6, 9, '#ff6a1a', 0.39);
      }
    }
    r(3, 185, 2, 2, '#fff8c0');
    lit(4, 186, 14, 9, '#ff9145', 0.9);
    r(226, 185, 2, 1, '#fe4c53');
    lit(227, 185, 5, 4, '#ff232f', 0.75);
  }
  /** Construct a fixed rail deck, pylons and sodium lamps. */
  function rail() {
    for (let x = -10; x < 950; x += 48) {
      r(x + 2, 194, 5, 25, '#0e1330');
      r(x + 2, 199, 1, 18, '#854572');
      for (let j = 0; j < 7; j++) r(x - 7 + j, 196 + j, 23 - 2 * j, 1, '#151536');
      r(x + 11, 177, 1, 15, '#2f1e44');
      r(x + 9, 177, 3, 1, '#1c1732');
      r(x + 9, 178, 2, 1, '#ffda78');
      lit(x + 10, 179, 9, 10, '#ff762f', 0.6);
    }
    r(0, 191, 950, 5, '#10112e');
    r(0, 191, 950, 1, '#916193');
    r(0, 195, 950, 1, '#532b50');
    for (let x = 0; x < 950; x += 4) r(x, 193, 2, 1, '#24244b');
  }
  /** Repeat the painted plane without leaving a gap in long marathons. */
  function scroll(image: HTMLCanvasElement, distance: number, width: number) {
    const offset = round(distance) % width;
    g.drawImage(image, 0, 0, width, image.height, -offset, 0, width, image.height);
    if (width - offset < 640) g.drawImage(image, width - offset, 0);
  }

  const twilight = plane(() => {
    sky(
      36,
      164,
      [
        [0, '#090f35'],
        [0.27, '#33205d'],
        [0.4, '#75448e'],
        [0.5, '#f66083'],
        [0.566, '#ff9569'],
        [1, '#362559'],
      ],
      0,
      640,
    );
    const q = rng(981);
    for (let i = 0; i < 60; i++) {
      const y = 70 + q(88);
      cloud(q(780) - 120, y, 36 + q(112), 3 + q(17), y < 106 ? '#3221638f' : '#a8397990', i + 132);
      r(q(680) - 30, y + 1, q(45) + 4, 1, '#f7839436');
    }
    speckle(7, 3000, 0, 50, 640, 129);
  }, 640);
  const dist = plane(() => towers(183, 0), 930, 220);
  const middle = plane(() => towers(277, 1), 930, 220);
  const close = plane(() => towers(30, 2), 930, 220);
  const deck = plane(rail, 950, 230),
    train = plane(cars, 242, 202);
  const water = plane(
    () => {
      sky(203, 67, ['#28143b', '#4a337f', '#261655', '#141c46'], 0, 640);
      const q = rng(442);
      for (let i = 0; i < 1850; i++)
        r(
          q(660),
          204 + q(65),
          q(10) + 1,
          1,
          ['#8254a03e', '#db689f3d', '#130a3855', '#3e458b7f'][i % 4]!,
        );
    },
    660,
    270,
  );
  const rand = rng(28);
  const ripples = Array.from({ length: 34 }, (_, i) => ({
    x: i * 32 - 40,
    y: rand(2),
    k: rand(5),
    gold: rand() > 0.42,
  }));
  /** Move the train through both panes on the level-change clock. */
  return (t: number, trainAge: number, sight?: PassingSight) => {
    const react = trainAge >= 0 && trainAge < 6.79;
    g.drawImage(twilight, 0, 0);
    if (sight) drawSkies(sight);
    scroll(dist, t * 0.68, 900);
    scroll(middle, t * 1.65, 900);
    scroll(close, 3.2 * t, 900);
    for (let x = 0; x < 1080; x += 18) {
      const u = ((x + 30 + 1080 - (round(t * 3.2) % 1080)) % 1080) - 30;
      const y = 200 + round(2 * sin(x));
      r(u, y, 2, 1, '#ffbe74');
      lit(u, y, 7, 5, '#ff7445', 0.63);
    }
    g.drawImage(water, 0, 0);
    const left = round(657 - (trainAge - 0.2) * 139);
    for (const { x, y, k, gold } of ripples) {
      const xx = ((x + 40 + 1088 - (round(t * 3.2) % 1088)) % 1088) - 40;
      if ((xx > 135 && xx < 508) || xx < -14 || xx > 657) continue;
      const hot = react && xx > left && xx < left + 228;
      const c = gold || hot ? '#ff914b' : '#cb63c3';
      lit(xx, 229, 14, 47, c, hot ? 0.48 : 0.24);
      for (let j = 0; j < 25; j++) {
        const yy = 206 + j * 2 + round(sin(k + j * 43 + t * 1.23));
        const width = 1 + round((0.59 + 0.42 * sin(j * 5 + k + t * 3.4)) * (j * 0.38 + 4));
        const u = xx + round((1 + j * 0.13) * sin(j * 3.21 + y + t * (1.9 + y))) - width / 2;
        r(u, yy, width, 1, c + (j % 3 === 0 ? 'cc' : '72'));
        if (j % 3 === 0 && width > 3)
          r(u + 1, yy, width / 2, 1, hot ? '#fff39f' : gold ? '#ffcf6d' : '#ffb8cb');
      }
    }
    if (sight) {
      drawReflections(sight);
      drawForeground(sight);
    }
    scroll(deck, t * 5.7, 912);
    if (react) {
      g.drawImage(train, left, 0);
      lit(left + 110, 183, 165, 32, '#ff7224', 0.16);
      lit(left + 103, 230, 149, 38, '#ff7343', 0.19);
    }
  };
}
