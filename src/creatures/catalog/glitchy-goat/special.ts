import { lay, mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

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

// All below is drawn on a canvas as wide as the pet with the two dots of room on its sides.
const [WIDTH, HEIGHT, SIDE] = [28, 20, 2]
/** Rows that tear off as one, and dots in a square of the check: whole characters, so that no colour spills. */
const BAND = 4

const BLANK: Grid = Array<string>(HEIGHT).fill('.'.repeat(WIDTH))
/** Left halves with the room at the side, from the row `top` down. */
const whole = (rows: Grid, top = 0): Grid => lay(BLANK, mirrored(rows.map(row => row.padEnd(WIDTH / 2, '.'))), 0, top)
const roomy = (half: Grid): Grid => half.map(row => '.'.repeat(SIDE) + row)
const moved = (grid: Grid, x: number, y = 0): Grid => lay(BLANK, grid, x, y)
export const over = (...grids: Grid[]): Grid => grids.reduce((under, grid) => lay(under, grid, 0, 0))
const turned = (row: string) => [...row].reverse().join('')

const LOOSE_HEAD = whole(roomy(HEAD))
export const LEGS = whole(roomy(LEG), LEG_TOP)
export const EYES = whole(['EE', 'EE'].map(row => '.'.repeat(SIDE + EYE.x) + row), EYE.y)
const GOAT = over(LEGS, LOOSE_HEAD, EYES)

/** The two halves a scene and an own act take. */
export function pose(grid: Grid): { left: HalfRows; right: HalfRows } {
  const half = (rows: Grid): HalfRows => Object.fromEntries(rows.map((row, at) => [at, row.slice(0, WIDTH / 2)]))
  return { left: half(grid), right: half(grid.map(turned)) }
}

/** Torn into bands, each so many dots to the right of its place. */
export const tear = (grid: Grid, by: readonly number[]): Grid => by.reduce<Grid>((torn, x, band) => lay(torn, grid.slice(band * BAND, (band + 1) * BAND), x, band * BAND), grid.map(row => '.'.repeat(row.length)))
/** Pressed flat: only every `nth` row is left, the last of them over the row `foot`. */
const squeezed = (grid: Grid, nth: number, foot = HEIGHT): Grid => {
  const left = grid.filter((_, y) => y % nth === 0)
  return moved(left, 0, foot - left.length)
}
/** No dots in the characters where the recipe puts the eyes, which stay where they are whatever the head does. */
const eyeless = (grid: Grid): Grid => lay(grid, mirrored(Array<string>(BAND).fill(`${'.'.repeat(8)}    ..`)), 0, 8)

export const UPSIDE_DOWN = [...LOOSE_HEAD].reverse()

/** Its legs on their own, under a hip: both down, or one of them kicked out. */
const HIP: Grid = ['.OOOOOOOOOO.', 'OOOOOOOOOOOO']
const LEG_DOWN: Grid = ['.OO.', '.OO.', 'KKKK', 'KKKK', 'K..K', 'K..K']
const LEG_OUT: Grid = ['KK.OO', 'KKKO.', 'KK...']
const trousers = (out: 'none' | 'left' | 'right'): Grid => {
  const left = lay(lay(BLANK, HIP, 8, 12), out === 'left' ? LEG_OUT : LEG_DOWN, out === 'left' ? 4 : 8, out === 'left' ? 13 : 14)
  return lay(left, out === 'right' ? LEG_OUT.map(turned) : LEG_DOWN, out === 'right' ? 19 : 16, out === 'right' ? 13 : 14)
}

const act = (grid: Grid, eyes: 'open' | 'left' | 'right' | 'closed' | 'smiling', ms: number) => ({ ...pose(eyeless(grid)), eyes, ms })

/** Its head slides off and drops, and the eyes stay in the air. The legs go for a walk, the head comes back in bands and upside down, and the last band is late. */
export const SIGNATURE = [
  { eyes: 'left', ms: 200 },
  act(over(LEGS, moved(LOOSE_HEAD, 2)), 'left', 80),
  act(over(LEGS, moved(LOOSE_HEAD, 4)), 'left', 240),
  act(over(LEGS, moved(LOOSE_HEAD, 8, 4)), 'right', 80),
  act(over(LEGS, moved(LOOSE_HEAD, 12, 8)), 'right', 80),
  act(over(LEGS, moved(LOOSE_HEAD, 14, 16)), 'right', 80),
  act(LEGS, 'open', 240),
  act(trousers('none'), 'open', 160),
  act(moved(trousers('left'), -2), 'left', 100),
  act(moved(trousers('none'), -4), 'left', 100),
  act(trousers('right'), 'open', 100),
  act(moved(trousers('none'), 4), 'right', 100),
  act(moved(trousers('right'), 2), 'right', 100),
  act(over(LEGS, tear(UPSIDE_DOWN, [-12, -20, -8, -16, -4])), 'left', 80),
  act(over(LEGS, tear(UPSIDE_DOWN, [4, -4, 2, -4, 4])), 'left', 80),
  act(over(LEGS, UPSIDE_DOWN), 'open', 320),
  act(over(LEGS, moved(UPSIDE_DOWN, 2)), 'closed', 120),
  act(over(LEGS, squeezed(UPSIDE_DOWN, 2, 15)), 'open', 80),
  act(over(LEGS, squeezed(LOOSE_HEAD, 2, 15)), 'open', 80),
  act(tear(over(LEGS, LOOSE_HEAD), [4, -4, 2, -2]), 'closed', 80),
  act(over(LEGS, tear(LOOSE_HEAD, [0, 0, 0, 6, 6])), 'smiling', 320),
  act(over(LEGS, tear(LOOSE_HEAD, [0, 0, 0, -2, -2])), 'closed', 80),
  { eyes: 'smiling', ms: 400 },
] as const

/** As it stands before anybody has given it a pose, and with its arms a little off. */
const standing = (arms: Grid, top: number): Grid => over(LOOSE_HEAD, whole(arms, top), whole(['......KKKK', '......KKKK', '......K..K', '......K..K'], 16))
const T_POSE = standing(['..KKOOOO', '..KKOOOO'], 13)
const T_UP = standing(['KKKK', 'KKKK', 'KKKK', '..OO', '...OOO', '....OOOO'], 9)
const T_DOWN = standing(['....OOOO', '...OOO', '..OO', 'KKKK', 'KKKK', 'K..K'], 13)
/** Its legs stream up behind it. */
const FALLING = over(LOOSE_HEAD, whole(['K.K.', 'KKKK', 'KKKK', 'KKKK', '.OO.', '.OO.', '.OO.', '.OO.', '..OO', '..OO', '...OO', '....OOO']))
const PANCAKE = whole(['..HHHH', 'HHH.HHHHH', 'HH.....HHHHOOO', '.OOOOO..E.E...', 'OO.......E..NN', 'OO......E.E.NN', 'KKKKOOOOOOOOVV'], 13)
const PAPER = whole(['HHHHHHHH', '..HHHHHHOOOOOO', 'KKKKOOOOOOOOOO'], 17)
/** Four rows higher than the canvas. */
const TALL: Grid = mirrored([
  '.....HHH......',
  '....HHHHH.....',
  '....HH.HHH....',
  '........HHH...',
  '........HHHOOO',
  '....OO.O......',
  '...OPPPO......',
  '..OOPPPO......',
  '.......O......',
  '.......O.EE...',
  '.......O.EE...',
  ...Array<string>(6).fill('.......O......'),
  '.......O....NN',
  '.......O....NN',
  '........O.....',
  '....KKKK.OOOVV',
  '....KKKK....VV',
  '....K..K....VV',
  '....K..K.....V',
])

/** The head filled in, as a model with no texture is. */
const FILLED = over(LEGS, LOOSE_HEAD.map((row, y) => (y < 5 || y > 15 ? row : row.replace(/[^.].*[^.]/, inside => 'O'.repeat(inside.length)))))
const checked = (phase: 0 | 1): Grid => FILLED.map((row, y) => [...row].map((key, x) => (key === '.' ? key : (Math.floor(x / BAND) + Math.floor(y / BAND)) % 2 === phase ? 'X' : 'D')).join(''))
const isFilled = (x: number, y: number) => (FILLED[y]?.[x] ?? '.') !== '.'
/** Only the edge of it, and lines across. */
const WIRE = FILLED.map((row, y) =>
  [...row].map((_, x) => {
    const isEdge = !(isFilled(x - 1, y) && isFilled(x + 1, y) && isFilled(x, y - 1) && isFilled(x, y + 1))
    return isFilled(x, y) && (isEdge || (x + y) % 8 === 0 || (x - y + WIDTH) % 8 === 7) ? 'C' : '.'
  }).join(''),
)

/** Put together in a hurry: the beard on top, hooves for ears, and it stands on its horns. */
const WRONG = over(
  LOOSE_HEAD.map((row, y) => (y < 8 || y > 15 ? BLANK[y]! : row)),
  whole(['.............V', '............VV', '............VV', '............VV', '', '.......OOOOOOO', 'KKKKKKO', 'KKKKKKKO']),
  moved(LOOSE_HEAD.slice(0, 4).reverse(), 0, 16),
)
/** On its horns it springs: they bend, and the beard nods a step late. */
const WRONG_BENT = over(
  LOOSE_HEAD.map((row, y) => (y < 8 || y > 15 ? BLANK[y]! : row)),
  whole(['', '', '.............V', '............VV', '', 'KK.....OOOOOOO', 'KKKKKKO', '..KKKKKO']),
  whole(['.........HHH', 'HHHHHHHHHHH', 'HHHHHHHHH'], 16),
)
const looking = (y: number): Grid => over(WRONG, moved(EYES, 0, y))

/** Nothing shows through it: what is between its first and its last dot is wiped out. */
const solid = (grid: Grid): Grid => grid.map(row => row.replace(/[^.].*[^.]/, inside => inside.replaceAll('.', ' ')))

const props = {
  goat: solid(GOAT),
  checked: lay(eyeless(checked(0)), EYES, 0, 0),
  falling: solid(over(FALLING, EYES)),
  tall: TALL,
} satisfies Special['props']

/** Falls out of the top of the frame while it still leaves by the bottom. */
const falls = (...at: number[]): SceneStep => ({ isGone: true, over: at.map((y): Placed => ['falling', -SIDE, y]), ms: 80 })

/** Where it is at each beat; every copy is where the one before it was a beat ago, and a little higher. */
const PATH = [[0, 4], [2, 8], [0, 12], [-2, 12], [0, 8], [2, 12]] as const
const COPIES = 3
const cascade = (beat: number): SceneStep => ({
  isGone: true,
  over: Array.from({ length: COPIES + 1 }, (_, at) => COPIES - at)
    .filter(late => late <= beat)
    .map((late): Placed => [late % 2 === 0 ? 'goat' : 'checked', PATH[beat - late]![0] - SIDE, PATH[beat - late]![1] - late * 4]),
  ms: 100,
})

/** A whole drawing in a step; its eyes are those in it, unless told. */
export const shown = (grid: Grid, ms: number, rest: Partial<SceneStep> = {}): SceneStep => ({ ...pose(grid), eyes: 'none', ...rest, ms })

/** Every bug there is, one after the other, and it likes them all. */
export const SPECIAL: Special = {
  palette: { X: '#ff4fd8', D: '#5a2a66', C: '#3fe0e8' },
  props,
  steps: [
    { ms: 120 },
    ...[T_DOWN, T_POSE, T_UP, T_POSE, T_DOWN].map(arms => shown(arms, 80, { eyes: 'open' })),
    shown(T_POSE, 160, { eyes: 'boredLeft' }),
    // Through the floor in jerks, and once back up.
    ...[-4, -8, -4, -12, -20].map(lift => shown(T_POSE, 80, { lift, eyes: 'boredRight' })),
    // Out of the top again, and again, until it meets itself.
    ...[[-12], [0], [12], [-8], [8, -16], [-4, 20], [12, -12]].map(at => falls(...at)),
    shown(PAPER, 80),
    shown(PANCAKE, 160),
    { isGone: true, over: [['tall', -SIDE, 0]], ms: 160 },
    shown(squeezed(GOAT, 2), 80),
    // The texture is gone.
    shown(eyeless(checked(0)), 160, { eyes: 'open' }),
    shown(eyeless(checked(1)), 80, { eyes: 'left' }),
    shown(eyeless(checked(0)), 160, { eyes: 'smiling' }),
    ...PATH.map((_, beat) => cascade(beat)),
    // They run into one another, and that is too much.
    shown(tear(GOAT, [4, -4, 4, -4, 2]), 80),
    shown(tear(WIRE, [-2, 4, -4, 2, 0]), 80),
    shown(WIRE, 120),
    shown(squeezed(WIRE, 3), 120),
    // Nobody has read the manual.
    shown(tear(WRONG, [4, -4, 2, -2, 4]), 80),
    shown(looking(1), 280),
    shown(WRONG_BENT, 100, { eyes: 'open' }),
    shown(looking(-1), 160, { lift: 4 }),
    shown(WRONG_BENT, 100, { eyes: 'smiling' }),
    shown(WRONG, 200, { lift: 4, eyes: 'smiling' }),
    shown(tear(WRONG, [0, 4, 0, -4, 0]), 80, { eyes: 'none' }),
    { eyes: 'smiling', ms: 320 },
  ],
}
