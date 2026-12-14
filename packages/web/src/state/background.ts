/** Stable preference IDs are independent of presentation order and display language. */
export const backgrounds = ['roof', 'cabin', 'minimal'] as const;
export type Background = (typeof backgrounds)[number];
export const backgroundNames: Record<Background, string> = {
  roof: 'Dachkonzert',
  cabin: 'Fensterplatz',
  minimal: 'Minimal',
};
export const defaultBackground: Background = 'roof';
