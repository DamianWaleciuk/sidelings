import type { Grid } from '../../model/creature'
import type { Special } from '../../model/scene'

/** The sea, so many rows deep. */
export const water = (rows: number): Grid => ['.SS...SSS...SS...SSS', 'SSSS.SSSSS.SSSS.SSSS', ...Array<string>(Math.max(0, rows - 2)).fill('SSSSSSSSSSSSSSSSSSSS')]

/** What anything makes that breaks the water. */
export const SPLASH: Grid = ['..S....S....S....S..', 'S....S...SS...S....S', '.SS.SSS.SSSS.SSS.SS.', 'SSSSSSSSSSSSSSSSSSSS']

export const props = {
  wave: [
    '......WWWW..........',
    '...WWWWSSSSS........',
    '..WWSSSSSSSSSS......',
    '.WW.SSSSSSSSSSSS....',
    '.W....SSSSSSSSSSS...',
    '........SSSSSSSSSS..',
    '.........SSSSSSSSSS.',
    '..........SSSSSSSSSS',
    '..........SSSSSSSSSS',
    '.........SSSSSSSSSSS',
    '.........SSSSSSSSSSS',
    '........SSSSSSSSSSSS',
    '.......SSSSSSSSSSSSS',
    '......SSSSSSSSSSSSSS',
    '.....SSSSSSSSSSSSSSS',
    '...SSSSSSSSSSSSSSSSS',
    'SSSSSSSSSSSSSSSSSSSS',
    'SSSSSSSSSSSSSSSSSSSS',
    'SSSSSSSSSSSSSSSSSSSS',
    'SSSSSSSSSSSSSSSSSSSS',
  ],
  flood: water(20),
  sea: water(6),
  // Blanks, so that the body does not show through the waves.
  shallow: water(4).map(row => row.replaceAll('.', ' ')),
  bubbles: ['..WW....', '..WW....', '', '', '......WW', '......WW', '', '', 'WW......', 'WW......'],
  foam: ['W...W..W....W...W..W', '.WW...W..WW...WW..W.', 'WWWW.WWWWWWWW.WWWWWW'],
  drops: ['S........S.........S', '.....S........S.....', '', '..S.........S....S..'],
} satisfies Special['props']

/** A wave goes over it. It comes up again, as it always does. */
export const SPECIAL: Special = {
  palette: { W: '#e4f6ff' },
  props,
  steps: [
    { eyes: 'right', over: [['shallow', 0, 16]], ms: 400 },
    { eyes: 'right', over: [['wave', 14, 0], ['shallow', 0, 16]], ms: 200 },
    { eyes: 'open', over: [['wave', 8, 0]], ms: 200 },
    { eyes: 'closed', over: [['wave', 2, 0]], ms: 170 },
    { isGone: true, over: [['flood', 0, 0], ['foam', 0, 0]], ms: 250 },
    { isGone: true, over: [['flood', 0, 2], ['bubbles', 6, 9]], ms: 350 },
    { isGone: true, over: [['flood', 0, 4], ['bubbles', 6, 5, 'flip']], ms: 350 },
    { isGone: true, over: [['flood', 0, 8], ['foam', 0, 6]], ms: 250 },
    { eyes: 'closed', mouth: 'open', lift: 4, over: [['drops', 0, 0], ['sea', 0, 14]], ms: 250 },
    { eyes: 'open', lift: 4, over: [['sea', 0, 14]], ms: 250 },
    { eyes: 'open', x: 2, over: [['sea', 0, 14, 'flip']], ms: 250 },
    { eyes: 'smiling', lift: 4, over: [['sea', 0, 14]], ms: 250 },
    { eyes: 'smiling', over: [['shallow', 0, 16]], ms: 800 },
  ],
}
