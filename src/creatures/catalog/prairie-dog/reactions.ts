import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** The back of a paw on its brow, as they faint on television. */
const SWOONING: HalfRows = {
  0: '......OOOO',
  1: '...OOOOOO.',
  2: '.OO..OOOOO',
  3: 'O...OOOOO.',
  4: 'O.OO......',
  5: 'O..O......',
  6: 'O..O.....N',
  7: 'O.O......N',
  8: 'O.O.......',
  9: '.O.O......',
  10: '.O..OO....',
  11: '..O..O....',
  12: '...OOO..WW',
}

/** The other arm thrown out to the side, and that ear hanging. */
const ARM_OUT: HalfRows = {
  2: '...O......',
  3: '..OO......',
  4: '.OOO......',
  5: '.OOO......',
  6: '.OOO.....N',
  10: 'OO..OO....',
  11: 'O.OO.O....',
  12: '.O...O..WW',
  13: '..OOOOOOWW',
}

/** A tub of popcorn, with a cross stuck in it. */
const TUB: Grid = [
  '.........GG.........',
  '.........GG.........',
  '.....GGGGGGGGGG.....',
  '.....GGGGGGGGGG.....',
  '.........GG.........',
  '..WWW....GG....WWW..',
  '.W  WWW..GG..WWW  W.',
  '.W    W..GG..W    W.',
  '.WW  W WWWWWW W  WW.',
  'W  WW  W    W  WW  W',
  'W   W WW    WW W   W',
  ' WWW W   WW   W WWW ',
  'RRWWRRWWRRWWRRWWRRWW',
  'RRWWRRWWRRWWRRWWRRWW',
  'RRWWRRWWRRWWRRWWRRWW',
  'RRWWRRWWRRWWRRWWRRWW',
  '..WWRRWWRRWWRRWWRR..',
  '..WWRRWWRRWWRRWWRR..',
  '..WWRRWWRRWWRRWWRR..',
  '..WWRRWWRRWWRRWWRR..',
]

const props = {
  tub: TUB.slice(8),
  corn: ['.WW..', 'W.WWW', 'WWW.W', '.WWW.'],
  puff: ['WW.', 'WWW', '.W.'],
  cross: ['...GG.', '.GGGG.', 'GGGG..', '.GG.GG', 'GG....'],
} satisfies Reactions['props']

/** It looks out of the popcorn, hides again, and makes its entrance. */
export const REACTIONS: Reactions = {
  palette: { R: '#e2465c' },
  burst: {
    palette: { W: '#fff3cf', Y: '#ffc93a', R: '#ff4d6d', T: '#41c7a8', O: '#c77b3f' },
    // Popcorn, plain and with butter.
    bits: [['.WW..', 'W.WWW', 'WWW.W', '.WWW.'], ['..YY.', 'YYY.Y', 'Y.YYY', '.YY..']],
    way: 'fountain',
    count: 6,
  },
  hurt: { left: SWOONING, right: ARM_OUT, mouth: 'open' },
  grave: TUB,
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 350 },
    { isGone: true, over: [['cross', 13, 3], ['tub', 0, 12]], ms: 120 },
    { eyes: 'left', over: [['tub', 0, 12]], ms: 320 },
    { eyes: 'right', over: [['tub', 0, 12]], ms: 320 },
    { isGone: true, over: [['tub', 0, 12]], ms: 300 },
    { mouth: 'open', lift: 4, over: [['tub', 0, 12], ['corn', -1, 8], ['corn', 16, 7]], ms: 260 },
    { eyes: 'smiling', mouth: 'open', over: [['corn', 7, 0], ['puff', 0, 14], ['puff', 17, 13]], ms: 450 },
    { over: [['corn', 7, 0]], ms: 150 },
    { ms: 120 },
  ],
}
