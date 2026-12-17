import { mirrored } from '../../model/scene'
import type { Special } from '../../model/scene'

const props = {
  boo: mirrored([
    '.....OOOOOOO',
    '...OO.......',
    '..O.........',
    '.O...EEE....',
    '.O..EEEEEE..',
    'O...EE..EE..',
    'O...EE..EE..',
    'O...EEEEEE..',
    'O....EEEE...',
    'O...........',
    'O...NNNNNNNN',
    'O...NNNNNNNN',
    'O...NNWW.WW.',
    'O...NN.W..W.',
    'O...NN......',
    'O...NN......',
    'O...NN......',
    'O...NN......',
    'O...NN.W..W.',
    'O...NNWW.WW.',
    'O...NNNNNNNN',
    'O....NNNNNNN',
    'O..OO...OO..',
    'OOO..OOO..OO',
  ]),
  faint: mirrored(['........O.O.', '', '....O.......', '', '............', '..O...O.....', '', '.O..........', '', '..O.........', '', '.O...O...O..']),
  shock: ['W....W....W....W....W...', '.W...W....W....W...W....'],
} satisfies Special['props']

/** Fades away, and is back all at once, with a mouth as large as itself. Boo! */
export const SPECIAL: Special = {
  palette: { W: '#f4f1ff' },
  props,
  steps: [
    { eyes: 'left', ms: 350 },
    { eyes: 'right', ms: 350 },
    { isGone: true, over: [['faint', 0, 6]], ms: 200 },
    { isGone: true, ms: 900 },
    ...[0, 1, 2, 3].flatMap(() => [
      { isGone: true, over: [['boo', 0, 0]], ms: 110 },
      { isGone: true, over: [['boo', 0, 1]], ms: 90 },
    ] as const),
    { isGone: true, over: [['boo', 0, 0]], ms: 300 },
    { eyes: 'smiling', mouth: 'open', ms: 160 },
    { eyes: 'smiling', mouth: 'open', lift: 4, ms: 160 },
    { eyes: 'smiling', mouth: 'open', ms: 160 },
    { eyes: 'smiling', mouth: 'open', lift: 4, ms: 160 },
    { eyes: 'smiling', ms: 600 },
  ],
}
