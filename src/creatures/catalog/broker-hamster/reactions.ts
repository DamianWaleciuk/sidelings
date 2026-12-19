import { lay } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** Nothing in its cheeks any more, and one end of its tie over the shoulder. */
const SPENT: HalfRows = {
  1: '.....OO...',
  2: '.OOOO.....',
  3: 'O..O......',
  4: '.OOO......',
  8: '..O......N',
  9: '...O......',
  10: '...O......',
  11: '..O.......',
  12: '..O....GGG',
  13: '..O.GGG..G',
  14: '..GGG...GG',
  15: 'GGGO....GG',
}
const UNTIED: HalfRows = {
  8: '..O......N',
  9: '...O......',
  10: '...O......',
  11: '..O.......',
  12: '..O.....GG',
  13: '..O......G',
  14: '..O.OO....',
  15: '.OOOOOO...',
}

/** Its striped tie on a cross. */
const CROSS: Grid = [
  '........KKKK',
  '........KKKK',
  '........KKKK',
  '........KKKK',
  '....KKKKGGGGKKKK',
  '....KKKKGGGGKKKK',
  '....KKKK.GG.KKKK',
  '........GGGG',
  '........GGG.',
  '........GG.G',
  '........G.GG',
  '.........GGG',
  '........GGGG',
  '........GGGG',
  '........GGGG',
  '.........GG',
]
/** The price, on its way down and through the floor. */
const CRASH = [15, 13, 8, 0, 0, 0, 0, 5, 3, 1] as const
const FALLING: Grid = Array.from({ length: 16 }, (_, y) => CRASH.map(high => (16 - y <= high ? 'R.' : '..')).join(''))

const bars = (heights: readonly number[]): Grid => Array.from({ length: 16 }, (_, y) => heights.map(high => (16 - y <= high ? 'U.' : '..')).join(''))

export const COIN: Grid = ['.YY.', 'YYYY', 'YYYY', '.YY.']

const props = {
  cross: CROSS,
  /** A candle of the chart, green as they come. */
  candle: ['...UU...', '...UU...', '...UU...', '...UU...', ...Array<string>(20).fill('UUUUUUUU')],
  up: bars([1, 2, 1, 0, 0, 0, 0, 3, 4, 6]),
  higher: bars([3, 4, 3, 0, 0, 0, 0, 5, 7, 8]),
  coin: COIN,
} satisfies Reactions['props']

/** Its price turns, and it rides up on it. */
export const REACTIONS: Reactions = {
  palette: { K: '#a9b0c0' },
  burst: {
    palette: { Y: '#ffe27a', U: '#4fe07a', R: '#ff6470', B: '#5cc8ff', W: '#f4f1e6' },
    // Arrows that point to where the price goes, and a coin.
    bits: [['..U..', '.UUU.', 'U.U.U', '..U..', '..U..'], ['.YYY.', 'Y.Y.Y', 'Y.Y.Y', '.YYY.'], ['.U.', 'UUU', '.U.', '.U.']],
    way: 'fountain',
    count: 5,
    isSteered: true,
  },
  hurt: { left: SPENT, right: UNTIED, mouth: 'open' },
  grave: lay(FALLING, CROSS, 0, 0),
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 350 },
    { isGone: true, over: [['grave', 2, 0]], ms: 80 },
    { isGone: true, over: [['grave', -2, 0]], ms: 80 },
    { isGone: true, over: [['cross', 0, 0], ['up', 0, 4], ['candle', 6, 12]], ms: 110 },
    { isGone: true, over: [['cross', 2, -8], ['up', 0, 4], ['candle', 6, 4]], ms: 110 },
    { eyes: 'closed', lift: 4, over: [['higher', 0, 8], ['candle', 6, 12]], ms: 110 },
    { eyes: 'smiling', lift: 4, over: [['higher', 0, 8], ['candle', 6, 12]], ms: 380 },
    { eyes: 'smiling', mouth: 'open', lift: 4, over: [['coin', 0, 0], ['coin', 14, 4]], ms: 140 },
    { eyes: 'smiling', mouth: 'open', over: [['coin', 0, 12], ['coin', 16, 16], ['coin', 8, 0]], ms: 350 },
    { ms: 220 },
  ],
}
