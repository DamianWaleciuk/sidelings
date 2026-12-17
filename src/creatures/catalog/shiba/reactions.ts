import { mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** One ear hangs down beside its face, and the neckerchief is in rags. */
const EAR_HANGING: HalfRows = {
  0: '............',
  1: '............',
  2: '............',
  3: '...OOOOOOOOO',
  4: '.OOO........',
  5: 'OOOO........',
  6: 'OOOO........',
  7: 'OOO.........',
  8: 'OO..........',
  16: '...OOORRR.RR',
  17: '...O...R...R',
  18: '..O.........',
  19: '..OOOO......',
}

/** The other ear has lost a bite, and the tail lies on the ground. */
const TAIL_LIMP: HalfRows = {
  0: '............',
  1: '..O..O......',
  2: '..OOOOO.....',
  12: 'WWW...WWWW.M',
  13: '.WWWW.WWWWM.',
  14: '............',
  16: '...OOOR.RRRR',
  17: '...O...RR.RR',
  18: 'OOO.......R.',
  19: 'OOOOOO.....R',
}

/** Its kennel, with a bone over the door for a name plate. */
const KENNEL: Grid = mirrored([
  '..........KK',
  '........KKKK',
  '......KKKKKK',
  '....KKKKKKKK',
  '..KKKKKKKKKK',
  'KKKKKKKKKKKK',
  'KKKKKKKKKKKK',
  '............',
  '....WWW.....',
  '....WWWWWWWW',
  '....WWWWWWWW',
  '....WWW.....',
  '.HH......DDD',
  '.HH....DDDDD',
  '.HH...DDDDDD',
  '.HH...DDDDDD',
  '.HH...DDDDDD',
  '.HH...DDDDDD',
  '.HH...DDDDDD',
  'HHHHH.DDDDDD',
])

const props = {
  bone: ['  XXXX            XXXX  ', '  XXXXXXXXXXXXXXXXXXXX  ', '  XXXXXXXXXXXXXXXXXXXX  ', '  XXXX            XXXX  '],
  mound: ['.......JJJJJJJJJJ.......', '...JJJJJJJJJJJJJJJJJJ...', '.JJJJJJJJJJJJJJJJJJJJJJ.', 'JJJJJJJJJJJJJJJJJJJJJJJJ'],
  clods: ['JJ....................JJ', 'JJ..JJ............JJ..JJ', '....JJ............JJ....', '', '..JJ................JJ..', '..JJ................JJ..'],
} satisfies Reactions['props']

/** Digs itself out, and brings the bone. */
export const REACTIONS: Reactions = {
  palette: { K: '#b0533f', H: '#c99a62', J: '#9a6a3c', X: '#ffffff' },
  burst: {
    palette: { W: '#fff4dc', O: '#ffa64d', R: '#3fc7ae', P: '#ff7d9c', Y: '#ffe066' },
    // A bone, and a paw print.
    bits: [['W....W', 'WWWWWW', 'WWWWWW', 'W....W'], ['.O.O.', 'O...O', '.OOO.', '.OOO.']],
    way: 'ring',
  },
  hurt: { left: EAR_HANGING, right: TAIL_LIMP },
  grave: KENNEL,
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 300 },
    { isGone: true, over: [['grave', 2, 0], ['clods', 0, 16]], ms: 100 },
    { isGone: true, over: [['grave', -2, 0], ['clods', 0, 12]], ms: 100 },
    { isGone: true, over: [['grave', 0, -8], ['clods', 0, 14], ['mound', 0, 20]], ms: 120 },
    { eyes: 'left', lift: -4, over: [['mound', 0, 20]], ms: 260 },
    { eyes: 'right', lift: -4, over: [['mound', 0, 20]], ms: 260 },
    { eyes: 'smiling', lift: 4, over: [['bone', 0, 12], ['clods', 0, 16], ['mound', 0, 21]], ms: 260 },
    { eyes: 'smiling', over: [['bone', 0, 16]], ms: 600 },
    { ms: 200 },
  ],
}
