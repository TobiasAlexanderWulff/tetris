/** Supply the 2D context methods used by GameCanvas in a jsdom test environment. */
export function installCanvasContext(): void {
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value: () => {
      const ctx = {
        setTransform: () => {},
        clearRect: () => {},
        fillStyle: '#000',
        fillRect: () => {},
        strokeStyle: '#000',
        lineWidth: 1,
        rect: () => {},
        clip: () => {},
        beginPath: () => {},
        moveTo: () => {},
        lineTo: () => {},
        stroke: () => {},
        save: () => {},
        restore: () => {},
        globalAlpha: 1,
        getTransform: () => ({ a: 1, d: 1, b: 0, c: 0, e: 0, f: 0 }),
        translate: () => {},
        scale: () => {},
      };
      (ctx as Record<string, unknown>).canvas = document.createElement('canvas');
      return ctx as unknown as CanvasRenderingContext2D;
    },
  });
}
