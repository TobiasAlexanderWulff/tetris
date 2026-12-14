import { createRoot } from 'react-dom/client';
import type { Engine } from '@tetris/core';
import { commands, levelChange } from '../../../core/test/helpers/reference';
import { GameCanvas } from '../ui/GameCanvas';
import '../styles/theme.css';

import { Opening } from './Opening';

/** Replay the real round up to the T, leaving step 271 to the player. */
class LevelOpening extends Opening {
  /** Run all 270 ticks before the session subscribes. */
  constructor() {
    super({}, levelChange.seed);
    this.prepare(commands(levelChange.turns), 1, 270);
  }
}

/** A restart gets a fresh copy, without a test flag in the public game. */
function openAtTen(): Engine {
  return new LevelOpening();
}

createRoot(document.getElementById('root')!).render(<GameCanvas practice={openAtTen} />);
