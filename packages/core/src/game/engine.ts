import type {
  EngineConfig,
  EngineEvent,
  InputEvent,
  LockCause,
  PieceState,
  Rotation,
  Snapshot,
  TetrominoId,
  Vec2,
} from '../types';
import { INITIAL_PROGRESS, scorePlacement, type Progress } from './scoring';
import { BagRandomizer } from '../random/bag';
import { TETROMINO_SHAPES } from '../pieces/tetromino';
import { applyRotation, getKickTable } from '../rotations/srs';
import { BoardSpec, clearFullRows, collides, createGrid, place } from '../board/board';

/** Half turns on J, L and T try these offsets in order. */
const HALF_TURN_KICKS = [
  { x: 0, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 1, y: 1 },
  { x: -1, y: 1 },
  { x: 1, y: -1 },
  { x: -1, y: -1 },
] as const;

/** Baseline rules shared by web rounds and tests unless the caller overrides them. */
export const DEFAULT_CONFIG: EngineConfig = {
  width: 10,
  heightVisible: 20,
  bufferRows: 2,
  allow180: false,
  lockDelayMs: 500,
  maxLockResets: 15,
  gravityTable: {
    0: 1.0,
    1: 1.2,
    2: 1.5,
    3: 1.9,
    4: 2.3,
    5: 3.0,
    6: 4.0,
    7: 5.0,
    8: 6.5,
    9: 8.0,
    10: 10.0,
  },
  showNext: 5,
  scoring: {
    single: 100,
    double: 300,
    triple: 500,
    tetris: 800,
    softPerCell: 1,
    hardPerCell: 2,
    b2bMultiplier: 1.5,
    comboBase: 50,
    levelLines: 10,
  },
};

/**
 * Internal engine state.
 */
interface InternalState {
  config: EngineConfig;
  readonly spec: BoardSpec;
  readonly grid: Uint8Array;
  readonly bag: BagRandomizer;
  active: PieceState | null;
  softDropping: boolean;
  hold: TetrominoId | null;
  canHold: boolean;
  queue: TetrominoId[];
  lockMsLeft: number | null;
  lockResetsUsed: number;
  accumulatorMs: number;
  events: EngineEvent[];
  progress: Progress;
  // Drop counters for current piece
  softDropCells: number;
  hardDropCells: number;
}

/**
 * Engine orchestrates piece spawn, movement, rotation, gravity and locking.
 * Reproduce a round with the same seed, rules and ordered inputs on the same ticks.
 */
export class Engine {
  private s: InternalState;
  private gravityFraction = 0;
  private readonly inputQueue: InputEvent[] = [];
  private readonly listeners = new Set<(event: EngineEvent) => void>();

  /** Create an engine with configuration and optional seed. */
  constructor(config?: Partial<EngineConfig>, seed = 123456789) {
    const cfg = { ...DEFAULT_CONFIG, ...config } satisfies EngineConfig;
    const spec: BoardSpec = {
      width: cfg.width,
      heightVisible: cfg.heightVisible,
      bufferRows: cfg.bufferRows,
    };
    const grid = createGrid(spec);
    const bag = new BagRandomizer(seed);
    const queue = [bag.next(), bag.next(), bag.next(), bag.next(), bag.next()];
    this.s = {
      config: cfg,
      spec,
      grid,
      bag,
      active: null,
      softDropping: false,
      hold: null,
      canHold: true,
      queue,
      lockMsLeft: null,
      lockResetsUsed: 0,
      accumulatorMs: 0,
      events: [],
      progress: INITIAL_PROGRESS,
      softDropCells: 0,
      hardDropCells: 0,
    };
    this.spawnNext();
  }

  /** Change the half-turn rule for subsequent inputs without replacing the active round. */
  setAllow180(enabled: boolean): void {
    this.s.config = { ...this.s.config, allow180: enabled };
  }

  /** Queue a normalized input event. */
  enqueueInput(evt: InputEvent): void {
    this.inputQueue.push(evt);
    this.inputQueue.sort((a, b) => a.at - b.at);
  }

  /**
   * Clears any queued (unprocessed) input events. Useful when pausing the host.
   */
  clearPendingInputs(): void {
    this.inputQueue.length = 0;
  }

  /** Run one tick per 1/60 s of accumulated time, publishing events after each tick. */
  update(dtMs: number): void {
    const TICK_MS = 1000 / 60;
    this.s.accumulatorMs += dtMs;
    while (this.s.accumulatorMs >= TICK_MS) {
      this.processInputsUpToTick();
      this.fixedUpdate(TICK_MS);
      this.s.accumulatorMs -= TICK_MS;
      this.publishEvents();
    }
  }

  /**
   * Read state for the current tick. The board aliases the live grid for rendering.
   * Treat it as read-only and use copySnapshot() to retain a frame across updates.
   */
  getSnapshot(): Snapshot {
    const { spec, grid, active, hold, canHold, queue, lockMsLeft } = this.s;
    return {
      board: grid,
      width: spec.width,
      heightVisible: spec.heightVisible,
      bufferRows: spec.bufferRows,
      active,
      ghost: active ? this.computeGhost(active) : null,
      hold,
      canHold,
      next: queue.slice(0, this.s.config.showNext),
      timers: { lockMsLeft },
      score: this.s.progress.score,
      level: this.s.progress.level,
      linesClearedTotal: this.s.progress.linesClearedTotal,
    };
  }

  /** Capture an independent frame, including a copy of the complete board. */
  copySnapshot(): Snapshot {
    const snapshot = this.getSnapshot();
    const { active, board } = snapshot;
    return {
      ...snapshot,
      active: active && { ...active, position: { ...active.position } },
      board: board.slice(),
    };
  }

  /**
   * Observe completed ticks synchronously. Subscribing before the first tick includes
   * the initial spawn. No previous ticks are replayed. Unsubscribe takes effect immediately.
   */
  subscribe(listener: (event: EngineEvent) => void): () => void {
    /** Keep repeated registrations of the same callback independently removable. */
    const receive = (event: EngineEvent) => listener(event);
    this.listeners.add(receive);
    return () => {
      this.listeners.delete(receive);
    };
  }

  /** Deliver this tick in order. Subscriptions added during delivery start next tick. */
  private publishEvents(): void {
    if (!this.s.events.length) return;
    const batch = this.s.events;
    this.s.events = [];
    const recipients = [...this.listeners];
    for (const event of batch) {
      for (const receive of recipients) {
        if (this.listeners.has(receive)) receive(event);
      }
    }
  }

  /** Apply all queued inputs in timestamp order before moving under gravity. */
  private processInputsUpToTick(): void {
    while (this.inputQueue.length) {
      const evt = this.inputQueue.shift()!;
      this.applyInput(evt);
    }
  }

  /** Apply one command to the piece active at this point in the tick. */
  private applyInput(evt: InputEvent): void {
    switch (evt.type) {
      case 'MoveLeft':
        this.tryShift(-1);
        break;
      case 'MoveRight':
        this.tryShift(1);
        break;
      case 'RotateCW':
        this.tryRotate(+1);
        break;
      case 'RotateCCW':
        this.tryRotate(-1);
        break;
      case 'Rotate180': {
        // Earlier commands in this same tick may have replaced the active piece.
        const id = this.s.active?.id;
        if (this.s.config.allow180 && (id === 'J' || id === 'L' || id === 'T')) this.tryRotate(2);
        break;
      }
      case 'SoftDropStart':
        this.s.softDropping = true;
        break;
      case 'SoftDropStop':
        this.s.softDropping = false;
        break;
      case 'HardDrop':
        this.hardDrop();
        break;
      case 'Hold':
        this.holdSwap();
        break;
    }
  }

  /** Advance gravity and lock delay for one simulation step. */
  private fixedUpdate(dtMs: number): void {
    // No active piece means the game is over; there is nothing to simulate.
    if (!this.s.active) return;
    // Gravity progression
    const baseCps = this.lookupGravityCps(this.s.progress.level);
    const cps = this.s.softDropping ? baseCps * 20 : baseCps;
    const cellsToDrop = this.advanceGravity(dtMs, cps);
    for (let i = 0; i < cellsToDrop; i++) this.gravityStep();

    // Lock countdown
    if (this.s.lockMsLeft !== null) {
      this.s.lockMsLeft -= dtMs;
      if (this.s.lockMsLeft <= 0) this.lockActive('lockDelay');
    }
  }

  /** Choose the speed of the highest configured level reached so far. */
  private lookupGravityCps(level: number): number {
    const table = this.s.config.gravityTable;
    const keys = Object.keys(table)
      .map((k) => parseInt(k, 10))
      .sort((a, b) => a - b);
    let last = 1;
    for (const k of keys) {
      if (level >= k) last = table[k]!;
    }
    return last;
  }

  /** Carry fractional cell movement across ticks and return whole cells due. */
  private advanceGravity(dtMs: number, cps: number): number {
    const cellsPerMs = cps / 1000;
    const cellsFloat = cellsPerMs * dtMs;
    let drop = 0;
    this.gravityFraction += cellsFloat;
    while (this.gravityFraction >= 1) {
      drop++;
      this.gravityFraction -= 1;
    }
    return drop;
  }

  /** Descend one cell or start the lock delay on contact. */
  private gravityStep(): void {
    const a = this.s.active;
    if (!a) return;
    const nextPos = { x: a.position.x, y: a.position.y + 1 };
    if (!collides(this.s.spec, this.s.grid, a.id, a.rotation, nextPos)) {
      this.s.active = { ...a, position: nextPos };
      // moving off ground cancels lock timer
      this.s.lockMsLeft = null;
      if (this.s.softDropping) this.s.softDropCells += 1;
      return;
    }
    // Grounded
    if (this.s.lockMsLeft === null) this.s.lockMsLeft = this.s.config.lockDelayMs;
  }

  /** Move horizontally when the destination is free. */
  private tryShift(dx: number): void {
    const a = this.s.active;
    if (!a) return;
    const pos = { x: a.position.x + dx, y: a.position.y };
    if (!collides(this.s.spec, this.s.grid, a.id, a.rotation, pos)) {
      this.s.active = { ...a, position: pos };
      this.resetLockTimerOnMove();
      this.s.events.push({ type: 'PieceMoved' });
    }
  }

  /** Apply the first legal offset for this rotation. */
  private tryRotate(delta: -1 | 1 | 2): void {
    const a = this.s.active;
    if (!a) return;
    const to = applyRotation(a.rotation, delta);
    const kicks = delta === 2 ? HALF_TURN_KICKS : (getKickTable(a.id)[`${a.rotation}-${to}`] ?? []);
    for (const k of kicks) {
      const pos = { x: a.position.x + k.x, y: a.position.y + k.y };
      if (!collides(this.s.spec, this.s.grid, a.id, to, pos)) {
        this.s.active = { id: a.id, rotation: to, position: pos };
        this.resetLockTimerOnMove();
        this.s.events.push({ type: 'PieceRotated' });
        return;
      }
    }
    // No rotation if all kicks fail
  }

  /** Move to the landing position and lock immediately, even at zero distance. */
  private hardDrop(): void {
    const active = this.s.active;
    if (!active) return;
    let a = active;
    for (;;) {
      const pos = { x: a.position.x, y: a.position.y + 1 };
      if (collides(this.s.spec, this.s.grid, a.id, a.rotation, pos)) break;
      a = { ...a, position: pos };
      this.s.hardDropCells += 1;
    }
    this.s.active = a;
    this.s.events.push({ type: 'HardDropped' });
    this.lockActive('hardDrop');
  }

  /** Swap the current piece or draw a replacement once per placement. */
  private holdSwap(): void {
    if (!this.s.canHold || !this.s.active) return;
    const currentId = this.s.active.id;
    const taken = this.s.hold;
    this.s.hold = currentId;
    this.s.canHold = false;
    if (taken) {
      // spawn held piece
      this.spawnSpecific(taken, /*resetHold*/ false);
    } else {
      // spawn next
      this.spawnNext(/*resetHold*/ false);
    }
  }

  /** Consume the first queued piece after replenishing the preview. */
  private spawnNext(resetHold: boolean = true): void {
    // ensure queue has at least one to consume
    this.fillQueue();
    const id = this.s.queue.shift()!;
    this.spawnSpecific(id, resetHold);
  }

  /** Only report a hold after its replacement piece has spawned successfully. */
  private spawnSpecific(id: TetrominoId, resetHold: boolean = true): void {
    const spawnPos = this.spawnPosition(id);
    const rotation: Rotation = 0;
    const a: PieceState = { id, position: spawnPos, rotation };
    if (collides(this.s.spec, this.s.grid, id, rotation, spawnPos)) {
      this.s.events.push({ type: 'GameOver' });
      this.s.active = null;
      return;
    }
    this.s.active = a;
    this.s.lockMsLeft = null;
    this.s.lockResetsUsed = 0;
    if (resetHold) this.s.canHold = true;
    // reset per-piece drop counters
    this.s.softDropCells = 0;
    this.s.hardDropCells = 0;
    this.s.events.push({ type: 'PieceSpawned', id, fromHold: !resetHold });
  }

  /** Place the piece origin in the buffer, centered according to its shape. */
  private spawnPosition(id: TetrominoId): Vec2 {
    const width = this.s.spec.width;
    const y = 0; // top row of combined buffer+visible space
    const x = Math.floor(width / 2);
    // Center adjustment for I and O pieces per SRS spawn conventions
    if (id === 'I') return { x: x - 2, y };
    if (id === 'O') return { x: x - 1, y };
    return { x: x - 1, y };
  }

  /** Ensure the queue covers the next spawn and all requested previews. */
  private fillQueue(): void {
    while (this.s.queue.length < this.s.config.showNext + 1) {
      this.s.queue.push(this.s.bag.next());
    }
  }

  /** Extend the delay for a grounded piece within the configured reset limit. */
  private resetLockTimerOnMove(): void {
    // Only if active piece is grounded should this count as a reset
    if (!this.s.active) return;
    const below = { x: this.s.active.position.x, y: this.s.active.position.y + 1 };
    const grounded = collides(
      this.s.spec,
      this.s.grid,
      this.s.active.id,
      this.s.active.rotation,
      below,
    );
    if (grounded) {
      if (this.s.lockResetsUsed < this.s.config.maxLockResets) {
        this.s.lockMsLeft = this.s.config.lockDelayMs;
        this.s.lockResetsUsed++;
      }
    }
  }

  /** Report why the piece locked so observers can distinguish a hard drop from settling. */
  private lockActive(cause: LockCause): void {
    const a = this.s.active;
    if (!a) return;
    // If piece is not actually grounded, ignore (can happen if timer elapsed but moved up)
    const below = { x: a.position.x, y: a.position.y + 1 };
    if (!collides(this.s.spec, this.s.grid, a.id, a.rotation, below)) {
      this.s.lockMsLeft = null;
      return;
    }
    place(this.s.spec, this.s.grid, a.id, a.rotation, a.position);
    this.s.events.push({ type: 'Locked', cause });
    this.s.active = null;
    this.s.lockMsLeft = null;
    this.s.lockResetsUsed = 0;
    const rows = clearFullRows(this.s.spec, this.s.grid);
    const previous = this.s.progress;
    const { progress, delta, b2b, combo } = scorePlacement(previous, this.s.config.scoring, {
      lines: rows.length,
      softDropCells: this.s.softDropCells,
      hardDropCells: this.s.hardDropCells,
    });
    this.s.progress = progress;
    if (delta !== 0) this.s.events.push({ type: 'ScoreChanged', delta, score: progress.score });
    if (progress.level !== previous.level) {
      this.s.events.push({ type: 'LevelChanged', level: progress.level });
    }
    if (rows.length)
      this.s.events.push({ type: 'LinesCleared', count: rows.length, rows, b2b, combo });
    this.spawnNext();
  }

  /** Project the active shape onto its landing cells without modifying the grid. */
  private computeGhost(a: PieceState): Vec2[] {
    let y = a.position.y;
    for (;;) {
      const pos = { x: a.position.x, y: y + 1 };
      if (collides(this.s.spec, this.s.grid, a.id, a.rotation, pos)) break;
      y++;
    }
    const cells = TETROMINO_SHAPES[a.id][a.rotation];
    return cells.map((c) => ({ x: a.position.x + c.x, y: y + c.y }));
  }
}

/** Use a fixed seed by default. The web session supplies a random seed for each round. */
export function createEngine(config?: Partial<EngineConfig>, seed?: number): Engine {
  return new Engine(config, seed);
}
