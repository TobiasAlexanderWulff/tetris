import { GameCanvas } from './GameCanvas';

/** The game layout owns the full viewport, including the safe-area insets. */
export function App(): JSX.Element {
  return <GameCanvas />;
}
