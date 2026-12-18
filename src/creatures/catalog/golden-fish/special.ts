import { lay } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Special } from '../../model/scene'

/** Without its crown, its tail and the fin on its back: a small head, a high back, scales and thick lips. */
const BODY: Grid = [
  '............................',
  '............................',
  '............................',
  '............................',
  '..........OOOOO.............',
  '........OO.....OO...........',
  '.......O.........O..........',
  '..OOOOO..........O..........',
  '.O.........S..S...O.........',
  'O...........S..S............',
  'O...........S..S............',
  'O..........S..S.............',
  'MM........FFFF..............',
  'M..........FFFFF.O..........',
  'MM...........FFFO...........',
  '.O..............O...........',
  '..OO..........OO............',
  '....OOOOOOOOOO..............',
  '............................',
  '............................',
]

const BACK_FIN: Grid = [
  '...FFFFF...',
  '.FFFF.FFF..',
  'FF..F..F.FF',
  '.F..F..F..F',
]

const CROWN: Grid = [
  'C..CC..C',
  'CC.CC.CC',
  'CCCCCCCC',
  'CCCCCCCC',
]

const TAIL: Grid = [
  '.......FFFS.',
  '......FFFFSS',
  '.....FF.FFSS',
  '....FF.FF.SS',
  '...FF.FF.FS.',
  '..FFFFF.FF..',
  '.FFFFFFFF...',
  '.FFFFFFF....',
  '.FFFFFFF....',
  '.FFFFFFFF...',
  '..FFFFF.FF..',
  '...FF.FF.FS.',
  '....FF.FF.SS',
  '.....FF.FFSS',
  '......FFFFSS',
  '.......FFFS.',
]

/** Seen from its edge, in the middle of a wave. */
const FOLDED: Grid = [
  '....FFS.',
  '...FFFSS',
  '...FF.SS',
  '..FF.FS.',
  '.FFFFF..',
  '.FFFFF..',
  '.FFFFF..',
  '.FFFFF..',
  '..FF.FS.',
  '...FF.SS',
  '...FFFSS',
  '....FFS.',
]

/** Hanging down. */
const LIMP: Grid = [
  '.FF.........',
  '.FFFF.......',
  '.FFFFFF.....',
  '..FFFFFFF...',
  '...FF..FFF..',
  '...FFF..FFF.',
  '....FF...FF.',
  '....FF...FF.',
  '....SS...SS.',
  '.....S....S.',
]

/** The whole fish, with its crown so many dots over its place. */
const fishWith = (tail: Grid, tailTop: number, crownLift = 0, fin: Grid = BACK_FIN): Grid =>
  lay(lay(lay(BODY, fin, 9, 0), tail, 16, tailTop), CROWN, 2, 4 - crownLift)
export const rowsOf = (grid: Grid): HalfRows => Object.fromEntries(grid.entries())

export const FISH = fishWith(TAIL, 2)
export const FOLD = rowsOf(fishWith(FOLDED, 4))
/** The crown does not keep up with the rest. */
export const BOUNCE = rowsOf(fishWith(TAIL, 2, 4))
export const DROOP = rowsOf(fishWith(LIMP, 8, 0, []))
/** Hanging its tail, with no crown on. */
export const BARE = lay(BODY, LIMP, 16, 8)

/** With the fin on its back laid down, which leaves the air over it to the stars. */
const WISHING = rowsOf(fishWith(FOLDED, 4, 0, []))
/** The crown is in the air. */
const STARTLED = rowsOf(lay(BODY, FOLDED, 16, 4))

const STAR: Grid = [
  '...YY...',
  'YYYYYYYY',
  '.YYYYYY.',
  '..YYYY..',
  '.YYYYYY.',
  '.YY..YY.',
  'YY....YY',
]
const props = {
  star: STAR,
  hot: STAR.map(row => row.replaceAll('Y', 'R')),
  glint: ['', '', '...YY...', '..Y..Y..', '..Y..Y..', '...YY...'],
  /** What is left of one that was used up. */
  spent: ['...DD...', 'DDD..DDD', '.D....D.', '..D..D..', '.D....D.', '.D.DD.D.', 'DDD..DDD'],
  crown: CROWN,
  blast: [
    '...Y....Y...Y...',
    '....R..YY..R....',
    '.Y..RR.YY.RR..Y.',
    '..YY.RRYYRR.YY..',
    '...YYYYYYYYYY...',
    'RR..YY    YY..RR',
    '..RRY      YRR..',
    'YYYY        YYYY',
    'YYYY        YYYY',
    '..RRY      YRR..',
    'RR..YY    YY..RR',
    '...YYYYYYYYYY...',
    '..YY.RRYYRR.YY..',
    '.Y..RR.YY.RR..Y.',
    '....R..YY..R....',
    '...Y....Y...Y...',
  ],
  sparks: [
    'Y......RR......Y',
    '.Y............Y.',
    '................',
    '....R......R....',
    '................',
    '................',
    'R..............R',
    'R..............R',
    '................',
    '................',
    '....R......R....',
    '................',
    '.Y............Y.',
    'Y......RR......Y',
  ],
  /** Not over the fin on the back, which ends where the tail begins. */
  soot: Array.from({ length: 20 }, (_, y) => (y < 4 ? '..' : 'DD') + 'D'.repeat(10)),
} satisfies Special['props']

/** Three stars, a wish in each. Two just go out, and the third is granted to the letter. */
export const SPECIAL: Special = {
  palette: { Y: '#fff07a', D: '#6f7590', R: '#ff5a4a' },
  props,
  steps: [
    { left: WISHING, eyes: 'closed', ms: 240 },
    { left: WISHING, eyes: 'closed', over: [['glint', 0, 0], ['glint', 10, 0], ['glint', 20, 0]], ms: 120 },
    { left: WISHING, over: [['star', 0, 0], ['star', 10, 0], ['star', 20, 0]], ms: 560 },
    { left: WISHING, eyes: 'left', over: [['glint', 0, 0], ['star', 10, 0], ['star', 20, 0]], ms: 120 },
    { left: WISHING, eyes: 'left', over: [['spent', 0, 0], ['star', 10, 0], ['star', 20, 0]], ms: 480 },
    { left: WISHING, over: [['spent', 0, 0], ['glint', 10, 0], ['star', 20, 0]], ms: 120 },
    { left: WISHING, over: [['spent', 0, 0], ['spent', 10, 0], ['star', 20, 0]], ms: 480 },
    { left: WISHING, eyes: 'right', over: [['spent', 0, 0], ['spent', 10, 0], ['hot', 20, 0]], ms: 160 },
    { left: WISHING, eyes: 'right', over: [['spent', 0, 0], ['spent', 10, 0], ['star', 20, 0]], ms: 80 },
    { left: WISHING, eyes: 'right', over: [['spent', 0, 0], ['spent', 10, 0], ['hot', 20, 0]], ms: 160 },
    { left: STARTLED, eyes: 'closed', over: [['crown', 2, 4], ['blast', 12, 0]], ms: 120 },
    { left: STARTLED, eyes: 'closed', over: [['crown', 0, 0], ['sparks', 12, 0]], ms: 200 },
    { left: STARTLED, lit: [['soot', 18, 4]], over: [['crown', 0, 0]], ms: 200 },
    { left: FOLD, lit: [['soot', 18, 4]], eyes: 'left', ms: 560 },
    { lit: [['soot', 18, 4]], eyes: 'closed', ms: 120 },
    { left: FOLD, eyes: 'closed', ms: 120 },
    { eyes: 'smiling', ms: 800 },
  ],
}
