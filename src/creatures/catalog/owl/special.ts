import { mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { Special } from '../../model/scene'

/** Flying, its wings up. */
export const WINGS_HIGH: Grid = mirrored([
  'OO..........',
  'OOO.O.......',
  'OOOOOO......',
  '.OOOOOO.....',
  '.OOOOOOO.OO.',
  '.OO.OOOO.OOO',
  '..OOOO....DD',
  '..OOOOEEEE..',
  '..OO.OEEEE..',
  '..OOOOEEEE..',
  '...OO.EEEE..',
  '...OOO....NN',
  '....OOO...NN',
  '....OOO....N',
  '.....OO.....',
  '.....OO..OO.',
  '......O.....',
  '......O...OO',
  '......O.....',
  '......OO.OO.',
  '.......O....',
  '.......OO...',
  '........NNNO',
  '........NNN.',
])

/** Flying, its wings out and down. */
export const WINGS_WIDE: Grid = mirrored([
  '............',
  '............',
  '............',
  '............',
  '.......OO...',
  '......OOOOOO',
  '..OOO.O...OO',
  '.OOOOOO....O',
  'OOOOOOEEEE..',
  'OOOOOOEEEE..',
  'OO.OOOEEEE..',
  'OOOOOOEEEE..',
  'OOOOOOO...NN',
  'O.OOOOO...NN',
  'O.OO.OO....N',
  '..OO.OO.....',
  '..O..OO..OO.',
  '..O..OO.....',
  '......O...OO',
  '......O.....',
  '......OO.OO.',
  '.......O....',
  '........NNNO',
  '........NNN.',
])

const props = {
  high: WINGS_HIGH,
  wide: WINGS_WIDE,
  beams: mirrored([
    '........E...',
    'E.......E...',
    '.E..........',
    '..EE........',
    '............',
    '............',
    '............',
    'EEE.........',
    '............',
    '............',
    '..EE........',
    '.E..........',
    'E...........',
  ]),
  big: ['.EEEE.', 'EEEEEE', 'EEEEEE', '.EEEE.'],
  feather: ['..O', '.OO', 'OO.', 'O..'],
} satisfies Special['props']

/** Its eyes light up, it spreads its wings, and the night is its own. */
export const SPECIAL: Special = {
  props,
  steps: [
    { eyes: 'closed', ms: 600 },
    { ms: 250 },
    { eyes: 'none', over: [['big', 4, 8], ['big', 14, 8]], ms: 250 },
    ...[0, 1, 2].flatMap(() => [
      { isGone: true, over: [['high', 0, 0]], ms: 200 },
      { isGone: true, over: [['wide', 0, 0], ['beams', 0, 0]], ms: 260 },
    ] as const),
    { isGone: true, over: [['high', 0, 0], ['beams', 0, 2]], ms: 700 },
    { eyes: 'closed', over: [['feather', 2, 0], ['feather', 18, 1, 'flip']], ms: 350 },
    { eyes: 'smiling', over: [['feather', 4, 14, 'flip']], ms: 800 },
  ],
}
