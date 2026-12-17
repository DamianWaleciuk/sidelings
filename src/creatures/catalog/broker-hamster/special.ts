import type { Grid } from '../../model/creature'
import type { Special } from '../../model/scene'

/** The share price, day by day: how high each column of two dots is. */
const UP = [1, 2, 2, 4, 3, 5, 7, 6, 9, 11]
const bars = (heights: readonly number[], key: string): Grid =>
  Array.from({ length: 12 }, (_, y) => heights.map(height => (12 - y <= height ? `${key}.` : '..')).join(''))

const props = {
  one: bars(UP.slice(0, 3), 'U'),
  two: bars(UP.slice(0, 5), 'U'),
  three: bars(UP.slice(0, 8), 'U'),
  all: bars(UP, 'U'),
  crash: bars([9, 8, 6, 7, 5, 3, 4, 2, 1, 1], 'R'),
  low: bars([2, 1, 1, 1, 1, 1, 1, 1, 1, 1], 'R'),
  down: ['.RR.', '.RR.', '.RR.', '.RR.', 'RRRR', 'RRRR', '.RR.', '.RR.'],
  coins: ['.YY.......YY........', 'YYYY.....YYYY...YY..', 'YYYY.....YYYY..YYYY.', '.YY.......YY...YYYY.', '................YY..'],
  bill: ['GGGGGG', 'GG..GG', 'GGGGGG'],
} satisfies Special['props']

/** Watches the price climb to the sky, and then come all the way down. */
export const SPECIAL: Special = {
  palette: { U: '#4fe07a', R: '#ff4d55', Y: '#ffd24a' },
  props,
  steps: [
    { eyes: 'left', lift: -8, over: [['one', 0, 0]], ms: 250 },
    { eyes: 'left', lift: -8, over: [['two', 0, 0]], ms: 250 },
    { eyes: 'open', lift: -8, over: [['three', 0, 0]], ms: 250 },
    { eyes: 'smiling', lift: -8, over: [['all', 0, 0]], ms: 500 },
    { eyes: 'smiling', lift: 0, over: [['coins', 0, 0]], ms: 180 },
    { eyes: 'smiling', mouth: 'open', lift: 4, over: [['coins', 0, 8], ['bill', 7, 0]], ms: 180 },
    { eyes: 'smiling', mouth: 'open', over: [['coins', 0, 15], ['bill', 1, 1], ['bill', 13, 0]], ms: 350 },
    { eyes: 'open', lift: -8, over: [['all', 0, 0]], ms: 350 },
    { eyes: 'open', lift: -8, over: [['crash', 0, 0]], ms: 400 },
    { eyes: 'right', lift: -8, over: [['low', 0, 0]], ms: 350 },
    { eyes: 'closed', mouth: 'open', over: [['down', 0, 0], ['down', 8, 0], ['down', 16, 0]], ms: 170 },
    { eyes: 'closed', mouth: 'open', over: [['down', 0, 8], ['down', 16, 8]], ms: 170 },
    { eyes: 'closed', mouth: 'open', over: [['down', 0, 14], ['down', 16, 14]], ms: 170 },
    { eyes: 'boredLeft', mouth: 'flat', over: [['bill', 13, 17]], ms: 800 },
  ],
}
