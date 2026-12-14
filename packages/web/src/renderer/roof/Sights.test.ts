import { it, expect } from 'vitest';
import { Sights } from './Sights';

it('plays each sight once and never repeats the previous finale when refilling', () => {
  let draws = 0;
  const bag = new Sights(() => (++draws <= 9 ? 0 : 0.99));
  const order = Array.from({ length: 12 }, (_, i) => bag.pick(10 * i));
  for (let i = 0; i < order.length; i += 3) {
    const cycle = order.slice(i, i + 3).map((s) => s.kind);
    expect(cycle.sort()).toEqual(['balloon', 'fireworks', 'stars']);
    expect(order[i]!.kind).not.toBe(order[i - 1]?.kind);
    expect(order[i]!.start).toBe(10 * i);
  }
});
