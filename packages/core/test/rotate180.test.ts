import { describe, expect, it } from 'vitest';
import { createEngine } from '../src';
import { tick } from './helpers/position';

describe('180° rotation', () => {
  it('rejects a direct half turn on J when disabled, without blocking quarter turns', () => {
    const engine = createEngine({ allow180: false }, 43);
    const before = engine.getSnapshot().active;
    expect(before).toMatchObject({ id: 'J', rotation: 0 });
    tick(engine, 'Rotate180');
    expect(engine.getSnapshot().active).toEqual(before);
    tick(engine, 'RotateCW');
    expect(engine.getSnapshot().active?.rotation).toBe(1);
  });

  it('updates the rule in place, including when switching it back off', () => {
    const engine = createEngine({}, 43);
    engine.setAllow180(true);
    tick(engine, 'Rotate180');
    const rotated = engine.getSnapshot().active;
    expect(rotated).toMatchObject({ id: 'J', rotation: 2 });
    engine.setAllow180(false);
    tick(engine, 'Rotate180');
    expect(engine.getSnapshot().active).toEqual(rotated);
  });

  it.each([
    [43, 'J', 2],
    [138, 'L', 2],
    [1, 'T', 2],
    [2434, 'I', 0],
    [5, 'O', 0],
    [2, 'S', 0],
    [4, 'Z', 0],
  ] as const)('uses seed %i to check %s with half turns enabled', (seed, id, rotation) => {
    const engine = createEngine({ allow180: true }, seed);
    expect(engine.getSnapshot().active).toMatchObject({ id, rotation: 0 });
    tick(engine, 'Rotate180');
    expect(engine.getSnapshot().active).toMatchObject({ id, rotation });
  });

  it('applies the rule to the piece after Hold within the same tick', () => {
    const engine = createEngine({ allow180: true }, 2435);
    expect(engine.getSnapshot().active?.id).toBe('I');
    tick(engine, 'Hold', 'Rotate180');
    expect(engine.getSnapshot().active).toMatchObject({ id: 'J', rotation: 2 });
  });
});
