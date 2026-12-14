import { describe, expect, it } from 'vitest';
import { beat } from '../../audio/timing';
import { response } from './response';

describe('Rooftop level response', () => {
  it('raises the ears first and lights one room per half beat from the musical entrance', () => {
    const delay = 0.51;
    expect(response(100, 0.48, delay).listen).toBe(1);
    expect(response(100, 0.48, delay).windows).toEqual([0, 0, 0, 0]);
    for (let i = 0; i < 4; i++) {
      const pose = response(100, delay + 0.01 + (i * beat) / 2, delay);
      expect(pose.windows.filter((light) => light > 0)).toHaveLength(i + 1);
    }
    expect(response(100, 2, delay).windows).toEqual([1, 1, 1, 1]);
    expect(response(100, 7, delay).windows).toEqual([0, 0, 0, 0]);
  });
  it('keeps the silent fallback visible even if quick locks calm the radio', () => {
    expect(response(0.45, 100).flash).toBe(1);
    const quiet = response(0.45, 2, undefined, 0.1);
    expect(quiet.flash).toBe(0);
    expect(quiet.windows).toEqual([1, 1, 1, 1]);
  });
});
