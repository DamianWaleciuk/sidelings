import type { Special } from '../../model/scene'

const props = {
  flame: ['......F.', 'HHHFFF..', 'HHHHFFFR', 'HHHFFFR.', '.HFFF.R.', '...F....'],
  flare: ['HHFFF.R.', 'HHHFFFF.', 'HHHHFFFR', 'HHHFFF..', '.FF..R..', '..F.....'],
  lines: ['WWWWWWWWWWWW........', '', '', '......WWWWWWWWWWWWWW', '', '', 'WWWWWWWWWWW.........', '', '', '....WWWWWWWWWWWWW...'],
  smoke: ['..WW....', '.WWWW.WW', 'WWWWWWWW', '.WWW.WW.'],
  skid: ['W..WW...WW..', 'WWWWWWWWWWWW'],
} satisfies Special['props']

/** Switches its shell to turbo. For once, nobody waits for the snail. */
export const SPECIAL: Special = {
  palette: { F: '#ff7a2c', H: '#ffe27a', R: '#ff4a3d', W: '#c9d3e0' },
  props,
  steps: [
    { eyes: 'left', ms: 350 },
    { eyes: 'boredLeft', x: -2, over: [['smoke', 20, 18]], ms: 250 },
    { eyes: 'boredLeft', over: [['smoke', 20, 19]], ms: 150 },
    { eyes: 'boredLeft', x: -2, over: [['smoke', 20, 17], ['smoke', 16, 20]], ms: 250 },
    { eyes: 'boredLeft', x: -8, over: [['flame', 20, 12]], ms: 110 },
    { eyes: 'boredLeft', x: -8, over: [['flare', 20, 12]], ms: 110 },
    { eyes: 'boredLeft', x: -16, over: [['flame', 12, 12], ['lines', 18, 5]], ms: 90 },
    { eyes: 'boredLeft', x: -24, over: [['flare', 4, 12], ['lines', 10, 5]], ms: 90 },
    { isGone: true, over: [['lines', 0, 5], ['lines', 8, 12]], ms: 120 },
    { isGone: true, over: [['lines', -10, 5]], ms: 300 },
    ...[0, 1].flatMap(() => [
      { eyes: 'boredLeft', x: 20, ms: 80 },
      { eyes: 'boredLeft', x: 4, ms: 80 },
      { eyes: 'boredLeft', x: -12, over: [['flame', 16, 12], ['lines', 20, 5]], ms: 80 },
      { isGone: true, over: [['flare', 0, 12], ['lines', 6, 5]], ms: 80 },
      { isGone: true, over: [['lines', -4, 8]], ms: 200 },
    ] as const),
    { eyes: 'open', x: 12, ms: 90 },
    { eyes: 'closed', over: [['skid', 16, 22]], ms: 200 },
    { eyes: 'open', over: [['smoke', 18, 0], ['skid', 16, 22]], ms: 350 },
    { eyes: 'smiling', over: [['smoke', 20, 0]], ms: 800 },
  ],
}
