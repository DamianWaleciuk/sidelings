import { lay, mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Special } from '../../model/scene'

/** Where the eyes are in the left half. */
export const EYE = { x: 7, y: 9 }

/** The left half of the head: horns swept back, ears that stick out, a long face and a beard. */
const HEAD: Grid = [
  '...HHHH.....',
  '..HHHHHH....',
  '..HH..HHH...',
  '..H....HHH..',
  '.......HHH..',
  '..OO...HHOOO',
  '.OPPOO......',
  'OOPPPO......',
  '.....O......',
  '.....O......',
  '.....O......',
  '.....O......',
  '......O...NN',
  '.......O..NN',
  '.......O....',
  '........OO..',
  '..........VV',
  '..........VV',
  '..........VV',
  '...........V',
]

/** A leg on a hoof with two toes. */
const LEG: Grid = ['...OO', '...OO', '...OO', '..KKKK', '..KKKK', '.KK..KK', '.KK..KK']
const LEG_TOP = HEAD.length - LEG.length

export const HALF: Grid = lay(HEAD, LEG, 0, LEG_TOP)

const openEyes = (half: Grid): Grid => lay(half, ['EE', 'EE'], EYE.x, EYE.y)

/** The same head, eyes and all, `by` dots to the right of the legs: what is drawn then on either side. */
export function slideHead(by: number): { left: HalfRows; right: HalfRows } {
  const head = mirrored(openEyes(HEAD)).map(row => `..${row}..`)
  const blank = head.map(row => '.'.repeat(row.length))
  const whole = lay(lay(blank, mirrored(LEG.map(row => row.padEnd(12, '.'))), 2, LEG_TOP), head, by, 0)
  const halfOf = (rows: Grid): HalfRows => Object.fromEntries(rows.map((row, y) => [y, row.slice(0, row.length / 2)]))
  return { left: halfOf(whole), right: halfOf(whole.map(row => [...row].reverse().join(''))) }
}

/** Nothing shows through it: what is between its first and its last dot is wiped out. */
const solid = (grid: Grid): Grid => grid.map(row => row.replace(/[^.].*[^.]/, inside => inside.replaceAll('.', ' ')))
const TWIN = solid(mirrored(openEyes(HALF)))

const props = {
  twin: TWIN,
  /** Before it has its colours. */
  untextured: TWIN.map(row => row.replace(/[^. E]/g, 'X')),
} satisfies Special['props']

/** Sinks through the floor, falls from the ceiling, and for a moment there are two. */
export const SPECIAL: Special = {
  palette: { X: '#ff4fd8' },
  props,
  steps: [
    { eyes: 'left', ms: 300 },
    { lift: -4, eyes: 'left', ms: 160 },
    { lift: -8, eyes: 'right', ms: 400 },
    { lift: -12, eyes: 'right', ms: 160 },
    { lift: -16, ms: 400 },
    { isGone: true, ms: 360 },
    { lift: 16, ms: 80 },
    { lift: 8, ms: 80 },
    { eyes: 'closed', ms: 240 },
    { x: -4, over: [['untextured', 6, 4]], ms: 80 },
    { eyes: 'closed', ms: 80 },
    { x: -4, over: [['untextured', 6, 4]], ms: 120 },
    { x: -6, lift: 4, eyes: 'right', over: [['twin', 6, 4]], ms: 700 },
    { x: -6, lift: 4, eyes: 'closed', over: [['twin', 6, 4]], ms: 160 },
    { x: -6, lift: 4, eyes: 'right', over: [['twin', 6, 4]], ms: 400 },
    { over: [['untextured', 6, 4]], ms: 80 },
    { eyes: 'smiling', ms: 800 },
  ],
}
