import type { HalfRows } from '../../model/recipe'
import type { Special } from '../../model/scene'

/** Wings out and up: it means it. */
export const WINGS_UP: HalfRows = {
  5: 'OO...O......',
  6: 'O.OO.O....NN',
  7: 'O...OO....NN',
  8: '.O....O.NNNN',
  9: '.O.....ONNNN',
  10: '..O....O..NN',
  11: '..O....O....',
  12: '...O...O....',
  13: '...O...O....',
  14: '....OOOO....',
  15: '....O.......',
  16: '....O.......',
  17: '....O.......',
  18: '....O.NNN...',
  19: '.....NNNNOOO',
}
const ANGRY = { left: WINGS_UP, right: WINGS_UP }

export const props = {
  knife: ['....SSSSSSSS......', '.SSSSSSSSSSSKKKKKK', 'SSSSSSSSSSSSKKKKKK', '..SSSSSSSSSS......'],
  up: ['.SS.', 'SSS.', 'SSSS', 'SSSS', 'SSSS', 'SSSS', 'SSSS', 'SSSS', '.KK.', '.KK.', '.KK.', '.KK.'],
  glint: ['..W..', '..W..', 'WW.WW', '..W..', '..W..'],
  swoosh: ['......WWWW', '...WWW....', '.WW.......', 'W.........'],
  honk: ['W..W', '.W.W', '', 'WW.W'],
} satisfies Special['props']

/** Ducks out of sight and comes back with a knife. Peace was never an option. */
export const SPECIAL: Special = {
  palette: { S: '#aab8cc', K: '#b5654a', W: '#fff3b0' },
  props,
  steps: [
    { eyes: 'left', ms: 350 },
    { eyes: 'right', ms: 350 },
    { eyes: 'closed', lift: -8, ms: 120 },
    { isGone: true, ms: 450 },
    { lift: -12, over: [['up', 10, 10]], ms: 350 },
    { lift: -4, over: [['knife', 0, 15]], ms: 130 },
    { over: [['knife', 0, 11], ['glint', 1, 8]], ms: 400 },
    ...[0, 1].flatMap(() => [
      { ...ANGRY, lift: 4, over: [['knife', 6, 7, 'flip'], ['swoosh', 0, 0]], ms: 150 },
      { ...ANGRY, over: [['knife', 6, 11, 'flip'], ['honk', 20, 2]], ms: 130 },
      { ...ANGRY, lift: 4, over: [['knife', 0, 7], ['swoosh', 14, 0, 'flip']], ms: 150 },
      { ...ANGRY, over: [['knife', 0, 11], ['honk', 0, 2]], ms: 130 },
    ] as const),
    { over: [['knife', 0, 11]], ms: 500 },
    { eyes: 'smiling', over: [['knife', 0, 11], ['glint', 1, 8]], ms: 800 },
  ],
}
