import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** On this side the horn has come off in the middle and the ear hangs. */
const BROKEN: HalfRows = {
  0: '............',
  1: '............',
  2: '......HH....',
  3: '.....HHHH...',
  4: '.......HHH..',
  5: '.......HHOOO',
  6: '.....O......',
  7: '...OOO......',
  8: '..OOOO......',
  9: '.OPPOO......',
  10: 'OPPPOO......',
  11: 'OPPOOO....NN',
  12: '.OO...O...NN',
  13: '.......O....',
  14: '.......O..M.',
  15: '...OO...OO.M',
}
/** On this one the horn is on the wrong way round. */
const TURNED: HalfRows = {
  0: '........HHHH',
  1: '....HH.HHHHH',
  2: '....HHHHH...',
  3: '.....HHHH...',
  4: '......HHHH..',
  11: '.....O....NN',
  12: '......O...NN',
  13: '...OO..O....',
  14: '...OO..O..M.',
  15: '...OO...OO.M',
}

/** Its horns on a stone that has sunk to its waist, in ground that nobody has finished. */
const STONE: Grid = [
  '......HHH.......HHH.....',
  '.....HH.HH.....HH.HH....',
  '.....H..HHH...HHH..H....',
  '.........HH...HH........',
  '.........SSSSSSSS.......',
  '.......SS        SS.....',
  '......S            S....',
  '.....S              S...',
  '.....S S S  SSS S S S...',
  '....S  S S  S S S S S...',
  '....S  SSS  S S SSS S...',
  '....S    S  S S   SS....',
  '...S     S  SSS   SS....',
  '...S               S....',
  '...S               S....',
  '..S               S.....',
]
const MESH: Grid = [
  'CCCCCCCCCCCCCCCCCCCCCCCC',
  '.C...C.C...C.C...C.C...C',
  '..C.C...C.C...C.C...C.C.',
  '...C.....C.....C.....C..',
]

const props = { stone: STONE, mesh: MESH } satisfies Reactions['props']

/** The stone falls through the ground, and the goat gets stuck in it once on its way up. */
export const REACTIONS: Reactions = {
  palette: { S: '#aab3c2', C: '#3fe0e8' },
  burst: {
    palette: { Y: '#fff07a', M: '#ff4fd8', C: '#3fe0e8', G: '#7be04e', H: '#e8873c' },
    // A horn and a triangle of the mesh it is made of.
    bits: [['.HHH.', 'HH.HH', 'H..HH', '..HH.', '.HH..'], ['..M..', '.M.M.', '.M.M.', 'M...M', 'MMMMM']],
    way: 'rain',
  },
  hurt: { left: BROKEN, right: TURNED },
  grave: [...STONE, ...MESH],
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 320 },
    { isGone: true, over: [['stone', 2, 4], ['mesh', 0, 20]], ms: 80 },
    { isGone: true, over: [['stone', -2, 8], ['mesh', 0, 20]], ms: 80 },
    { isGone: true, over: [['stone', 0, 16], ['mesh', 0, 20]], ms: 120 },
    { isGone: true, over: [['mesh', 0, 20]], ms: 240 },
    { lift: -4, eyes: 'left', over: [['mesh', 0, 20]], ms: 240 },
    { lift: 4, over: [['mesh', 0, 20]], ms: 80 },
    { lift: -4, eyes: 'right', over: [['mesh', 0, 20]], ms: 280 },
    { lift: 4, eyes: 'open', over: [['mesh', 0, 20]], ms: 280 },
    { eyes: 'smiling', ms: 320 },
    { ms: 240 },
  ],
}
