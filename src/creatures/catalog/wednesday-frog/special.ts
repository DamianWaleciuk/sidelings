import type { HalfRows } from '../../model/recipe'
import type { Special } from '../../model/scene'

/** Its mouth wide open. */
const GAPE: HalfRows = {
  8: 'O..NNNNNNNNN',
  9: 'O..NN.......',
  10: 'O..NN.......',
  11: '.O..NNNNNNNN',
}
/** Cheeks full. */
const FULL: HalfRows = {
  7: 'OO..........',
  8: 'O..NNNNNNNNN',
  9: 'O...........',
  10: 'O...........',
  11: 'OO...YYYYYYY',
  12: '.O..YYYYYYYY',
}

const TONGUE = Array<string>(20).fill('RRRR')

const props = {
  fly: ['VV.KK.VV', 'VVKKKKVV', '.VKKKKV.', '...KK...'],
  flat: ['...KK...', '.VKKKKV.', 'VVKKKKVV', 'VV.KK.VV'],
  stuck: ['.RRRRRR.', 'RRRRRRRR', 'RRRRRRRR', '.RRRRRR.'],
  tongue: TONGUE,
  burp: ['W..W', '.WW.', 'W..W'],
} satisfies Special['props']

/** Watches a fly go round, and is quicker. */
export const SPECIAL: Special = {
  palette: { R: '#ff7d93', V: '#bfe3f5', K: '#9aa0b5', W: '#e8eefc' },
  props,
  steps: [
    { eyes: 'left', lift: -4, over: [['fly', 0, 0]], ms: 180 },
    { eyes: 'left', lift: -4, over: [['flat', 4, 4]], ms: 180 },
    { eyes: 'open', lift: -4, over: [['fly', 8, 0]], ms: 180 },
    { eyes: 'right', lift: -4, over: [['flat', 12, 4]], ms: 180 },
    { eyes: 'right', lift: -4, over: [['fly', 16, 0]], ms: 180 },
    { eyes: 'right', lift: -4, over: [['flat', 12, 4]], ms: 180 },
    { eyes: 'open', lift: -4, over: [['fly', 8, 0]], ms: 450 },
    { left: GAPE, right: GAPE, eyes: 'open', lift: -4, over: [['tongue', 10, 10], ['flat', 8, 0]], ms: 70 },
    { left: GAPE, right: GAPE, eyes: 'open', lift: -4, over: [['tongue', 10, 4], ['stuck', 8, 0], ['flat', 8, 0]], ms: 260 },
    { left: GAPE, right: GAPE, eyes: 'closed', lift: -4, over: [['tongue', 10, 12], ['stuck', 8, 8], ['flat', 8, 8]], ms: 100 },
    { left: FULL, right: FULL, eyes: 'closed', ms: 450 },
    { left: FULL, right: FULL, eyes: 'smiling', ms: 350 },
    { eyes: 'closed', lift: 4, ms: 160 },
    { left: GAPE, right: GAPE, eyes: 'closed', over: [['burp', 10, 0]], ms: 300 },
    { eyes: 'smiling', ms: 800 },
  ],
}
