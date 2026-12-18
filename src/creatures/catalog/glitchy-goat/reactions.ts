import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'
import { EYES, HALF, LEGS, over, pose, shown, tear, UPSIDE_DOWN } from './special'

/** On this side the horn has come off in the middle and the ear hangs. */
const BROKEN: HalfRows = {
  0: '............',
  1: '............',
  2: '............',
  3: '.......H.H..',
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
  0: '.....HHHHH..',
  1: '....HHH..HH.',
  2: '....HHH.....',
  3: '.....HHHH...',
  4: '......HHHH..',
  11: '.....O....NN',
  12: '......O...NN',
  13: '...OO..O....',
  14: '...OO..O..M.',
  15: '...OO...OO.M',
}

/** And its horns and its hooves have slid off, to either side. */
const BEATEN = (() => {
  const halfOf = (rows: HalfRows): Grid => HALF.map((row, y) => `..${rows[y] ?? row}`)
  const torn = tear(halfOf(BROKEN).map((row, y) => row + [...halfOf(TURNED)[y]!].reverse().join('')), [4, 0, 0, 0, -4]).map(row => row.slice(2, -2))
  const { length } = HALF[0]!
  const side = (rows: Grid): HalfRows => Object.fromEntries(rows.map((row, y) => [y, row.slice(0, length)]))
  return { left: side(torn), right: side(torn.map(row => [...row].reverse().join(''))) }
})()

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

/** The sign on the stone, for a moment: found after all. */
const FOUND: Grid = [...STONE.slice(0, 8), ...['SSS SSS SSS', '  S S S S S', 'SSS S S S S', 'S   S S S S', 'SSS SSS SSS'].map((sign, at) => `${STONE[at + 8]!.slice(0, 7)}${sign}${STONE[at + 8]!.slice(18)}`), ...STONE.slice(13)]

const props = {
  stone: STONE,
  found: FOUND,
  torn: tear(STONE, [2, -2, 4, 0]),
  tornOver: tear(STONE, [-4, 2, -2, 2]),
  foundTorn: tear(FOUND, [0, 4, -4, 2]),
  stoneOver: [...STONE].reverse(),
  mesh: MESH,
  meshBent: ['CC..CC..........CC..CC..', '..CC..CC......CC..CC....', '...C....CC..CC....C.....', '.........CCCC...........'],
} satisfies Reactions['props']

const FLIPPED = over(LEGS, UPSIDE_DOWN, EYES)

/** The stone cannot load, then finds it after all and falls through the ground. The goat comes up, snaps back, and is the right way up only at the second try. */
export const REACTIONS: Reactions = {
  palette: { S: '#aab3c2' },
  burst: {
    palette: { Y: '#fff07a', M: '#ff4fd8', C: '#3fe0e8', G: '#7be04e', H: '#e8873c' },
    // Its horns and a triangle of the mesh it is made of.
    bits: [['H....H', 'HH..HH', 'HHHHHH', '.HHHH.'], ['..M..', '.M.M.', '.M.M.', 'M...M', 'MMMMM']],
    way: 'rain',
  },
  hurt: BEATEN,
  grave: [...STONE, ...MESH],
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 200 },
    { isGone: true, over: [['torn', 0, 4], ['mesh', 0, 20]], ms: 80 },
    { isGone: true, over: [['tornOver', 0, 4], ['mesh', 0, 20]], ms: 80 },
    { isGone: true, over: [['stone', 0, 4], ['mesh', 0, 20]], ms: 120 },
    { isGone: true, over: [['foundTorn', 0, 4], ['mesh', 0, 20]], ms: 80 },
    { isGone: true, over: [['found', 0, 4], ['mesh', 0, 20]], ms: 240 },
    { isGone: true, over: [['stoneOver', 0, 4], ['mesh', 0, 20]], ms: 80 },
    { isGone: true, over: [['found', 0, 12], ['mesh', 0, 20]], ms: 80 },
    { lift: -12, eyes: 'none', over: [['mesh', 0, 20]], ms: 120 },
    { lift: -4, eyes: 'left', over: [['mesh', 0, 20]], ms: 160 },
    { lift: -12, eyes: 'none', over: [['mesh', 0, 20]], ms: 80 },
    shown(FLIPPED, 160, { lift: 4, over: [['meshBent', 0, 20]] }),
    { lift: -4, eyes: 'closed', over: [['meshBent', 0, 20]], ms: 80 },
    { lift: 4, eyes: 'smiling', over: [['mesh', 0, 20]], ms: 120 },
    { ...pose(tear(over(LEGS, UPSIDE_DOWN), [2, -2, 0, 0, 0])), eyes: 'none', ms: 80 },
    { lift: 4, eyes: 'open', ms: 120 },
    { eyes: 'smiling', ms: 160 },
    { ms: 240 },
  ],
}
