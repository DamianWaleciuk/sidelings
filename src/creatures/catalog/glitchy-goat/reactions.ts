import { once } from '../../model/late'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'
import { lay } from '../../model/scene'
import { EYES, HALF, LEG, LEG_TOP, LEGS, over, pose, roomy, shown, SIDE, tear, turned, UPSIDE_DOWN } from './special'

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

/** And the horns, the beard and a hoof have slid off, to either side. The other hoof is at the side already, so it stays. */
const BEATEN = once(() => {
  const [left, right] = [BROKEN, TURNED].map(rows => roomy(HALF.map((row, y) => rows[y] ?? row))) as [Grid, Grid]
  const torn = tear(left.map((row, y) => row + turned(right[y]!)), [4, 0, 0, 0, -2])
  return pose(lay(torn, LEG.map(row => row.replaceAll('.', ' ')), SIDE, LEG_TOP), SIDE)
})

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

/** The sign on the stone, for a moment: found after all. Upside down it says 500. */
const FOUND = lay(STONE, ['SSS SSS SSS', '  S S S S S', 'SSS S S S S', 'S   S S S S', 'SSS SSS SSS'], 7, 8)

const props = once(() => ({
  stone: STONE,
  found: FOUND,
  torn: tear(STONE, [2, -2, 4, 0]),
  tornOver: tear(STONE, [-4, 2, -2, 2]),
  foundTorn: tear(FOUND, [0, 4, -4, 2]),
  foundOver: [...FOUND].reverse(),
  mesh: MESH,
  meshBent: ['CC..CC..........CC..CC..', '..CC..CC......CC..CC....', '...C....CC..CC....C.....', '.........CCCC...........'],
} satisfies Reactions['props']))

const FLIPPED = once(() => over(LEGS, UPSIDE_DOWN, EYES))

/**
 * The stone cannot load, then finds it after all and falls through the ground.
 * The goat comes up, snaps back, and is the right way up only at the second try, with one wrong picture more before it lands.
 */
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
  risen: () => [
    { isGone: true, over: [['grave', 0, 0]], ms: 200 },
    { isGone: true, over: [['torn', 0, 4], ['mesh', 0, 20]], ms: 80 },
    { isGone: true, over: [['tornOver', 0, 4], ['mesh', 0, 20]], ms: 80 },
    { isGone: true, over: [['stone', 0, 4], ['mesh', 0, 20]], ms: 120 },
    { isGone: true, over: [['foundTorn', 0, 4], ['mesh', 0, 20]], ms: 80 },
    { isGone: true, over: [['found', 0, 4], ['mesh', 0, 20]], ms: 240 },
    { isGone: true, over: [['foundOver', 0, 4], ['mesh', 0, 20]], ms: 80 },
    { isGone: true, over: [['found', 0, 12], ['mesh', 0, 20]], ms: 80 },
    { lift: -12, eyes: 'none', over: [['mesh', 0, 20]], ms: 120 },
    { lift: -4, eyes: 'left', over: [['mesh', 0, 20]], ms: 160 },
    { lift: -12, eyes: 'none', over: [['mesh', 0, 20]], ms: 80 },
    shown(FLIPPED(), 160, { lift: 4, over: [['meshBent', 0, 20]] }),
    { lift: -4, eyes: 'closed', over: [['meshBent', 0, 20]], ms: 80 },
    { lift: 4, eyes: 'smiling', over: [['mesh', 0, 20]], ms: 120 },
    { ...pose(tear(over(LEGS, UPSIDE_DOWN), [2, -2, 0, 0, 0])), eyes: 'none', ms: 80 },
    { lift: 4, eyes: 'open', ms: 120 },
    { eyes: 'smiling', ms: 160 },
    { ms: 240 },
  ],
}
