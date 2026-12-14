import { createEngine } from '@tetris/core';
import { marathon, replay } from '../../../core/test/helpers/reference';
import { AudioService } from '../audio/AudioService';
import { audioEventHandler } from '../audio/events';
import { audioManifest } from '../audio/manifest';
import { WebAudioAdapter } from '../audio/WebAudioAdapter';
import { createPresentationHandler, type PresentationEvent } from '../game/Placement';

/** Group simultaneous events together before suspending Web Audio once per tick. */
function performanceEvents() {
  const engine = createEngine({}, marathon.seed);
  let tick = 0;
  const events = new Map<number, PresentationEvent[]>();
  const off = engine.subscribe(
    createPresentationHandler((event) => {
      const group = events.get(tick) ?? [];
      group.push(event);
      events.set(tick, group);
    }, engine.getSnapshot().active?.id),
  );
  replay(engine, marathon, (index) => {
    tick = index;
  });
  off();
  return events;
}

/** Render the entire run so that chord phase and rest periods survive excerpt boundaries. */
export async function renderMarathon(motifs: boolean) {
  const rate = 24000;
  const ctx = new OfflineAudioContext(2, rate * 601, rate);
  const adapter = new WebAudioAdapter(() => ctx);
  const service = new AudioService(adapter, () => ctx.currentTime * 1000);
  await service.preload(audioManifest);
  service.playMusic('theme_main');
  const entries: { kind: string; time: number }[] = [];
  const emit = audioEventHandler({
    /** Record the winning placement on the same timeline as the musical entrances. */
    playSfx(id, options) {
      service.playSfx(id, options);
      if (id === 'eight') entries.push({ kind: id, time: ctx.currentTime });
    },
    /** Record actual accepted entrances only, including their musical pickup. */
    playAnswer(kind) {
      const delay = service.playAnswer(kind);
      if (delay !== undefined) entries.push({ kind, time: ctx.currentTime + delay });
      return delay;
    },
  });
  const steps = Array.from(performanceEvents(), async ([tick, events]) => {
    await ctx.suspend(tick / 60);
    for (const event of events) emit(event, ctx.currentTime, motifs);
    await ctx.resume();
  });
  const mix = await ctx.startRendering();
  await Promise.all(steps);
  return { mix, entries };
}
