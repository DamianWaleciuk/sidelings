import { once } from '../../model/late'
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
export const LEG: Grid = ['...OO', '...OO', '...OO', '..KKKK', '..KKKK', '.KK..KK', '.KK..KK']
export const LEG_TOP = HEAD.length - LEG.length

export const HALF: Grid = lay(HEAD, LEG, 0, LEG_TOP)

// All below is drawn on a canvas as wide as the pet with the two dots of room on its sides.
const [WIDTH, HEIGHT] = [28, 20]
export const SIDE = 2
/** Rows that tear off as one, and dots in a square of the check: whole characters, so that no colour spills. */
const BAND = 4

const BLANK: Grid = Array<string>(HEIGHT).fill('.'.repeat(WIDTH))
/** Left halves with the room at the side, from the row `top` down. */
const whole = (rows: Grid, top = 0): Grid => lay(BLANK, mirrored(rows.map(row => row.padEnd(WIDTH / 2, '.'))), 0, top)
export const roomy = (half: Grid): Grid => half.map(row => '.'.repeat(SIDE) + row)
const moved = (grid: Grid, x: number, y = 0): Grid => lay(BLANK, grid, x, y)
export const over = (...grids: Grid[]): Grid => grids.reduce((under, grid) => lay(under, grid, 0, 0))
export const turned = (row: string) => [...row].reverse().join('')

const LOOSE_HEAD = whole(roomy(HEAD))
export const LEGS = whole(roomy(LEG), LEG_TOP)
export const EYES = whole(['EE', 'EE'].map(row => '.'.repeat(SIDE + EYE.x) + row), EYE.y)
const GOAT = once(() => over(LEGS, LOOSE_HEAD, EYES))

/** The two halves a scene and an own act take. A pose that may not reach into the room at the sides goes without it, `from` the side of the pet. */
export function pose(grid: Grid, from = 0): { left: HalfRows; right: HalfRows } {
  const half = (rows: Grid): HalfRows => Object.fromEntries(rows.map((row, at) => [at, row.slice(from, WIDTH / 2)]))
  return { left: half(grid), right: half(grid.map(turned)) }
}

/** Torn into bands, each so many dots to the right of its place. */
export function tear(grid: Grid, by: readonly number[]): Grid {
  const empty: Grid = grid.map(row => '.'.repeat(row.length))
  return by.reduce((torn, x, band) => lay(torn, grid.slice(band * BAND, (band + 1) * BAND), x, band * BAND), empty)
}
/** Pressed flat: only every `nth` row is left, the last of them over the row `foot`. */
const squeezed = (grid: Grid, nth: number, foot = HEIGHT): Grid => {
  const left = grid.filter((_, y) => y % nth === 0)
  return moved(left, 0, foot - left.length)
}
/** No dots in the characters where the recipe puts the eyes, which stay where they are whatever the head does. A look aside takes half of them. */
const SOCKETS = { both: '....    ....    ....', left: '....  ......  ......', right: '......  ......  ....' }
type Look = 'open' | 'left' | 'right' | 'closed' | 'smiling'
const eyeless = (grid: Grid, gaze: Look = 'open'): Grid => {
  const sockets = gaze === 'left' || gaze === 'right' ? SOCKETS[gaze] : SOCKETS.both
  return lay(grid, Array<string>(BAND).fill(sockets), BAND, 8)
}

export const UPSIDE_DOWN = [...LOOSE_HEAD].reverse()

/** Its legs on their own, under a hip: each down, half raised or kicked out. */
const HIP = lay(BLANK, ['.OOOOOOOOOO.', 'OOOOOOOOOOOO'], 8, 12)
const LEFT_LEG = {
  down: lay(BLANK, ['.OO.', '.OO.', 'KKKK', 'KKKK', 'K..K', 'K..K'], 8, 14),
  half: lay(BLANK, ['..OO', '.OO.', 'KKKK', 'KK.K'], 6, 14),
  out: lay(BLANK, ['KK.OO', 'KKKO.', 'KK...'], 4, 13),
}
const trousers = (left: keyof typeof LEFT_LEG, right: keyof typeof LEFT_LEG): Grid => over(HIP, LEFT_LEG[left], LEFT_LEG[right].map(turned))

const act = (grid: Grid, eyes: Look, ms: number) => ({ ...pose(eyeless(grid, eyes)), eyes, ms })

/** Its head slides off and drops, and the eyes stay in the air. The legs go for a walk, the head comes back in bands and upside down, and the last band is late. */
export const SIGNATURE = once(() => [
  { eyes: 'left', ms: 200 },
  act(over(LEGS, moved(LOOSE_HEAD, 4)), 'left', 80),
  act(over(LEGS, moved(LOOSE_HEAD, 2)), 'right', 280),
  act(over(LEGS, moved(LOOSE_HEAD, 8, 4)), 'right', 80),
  act(over(LEGS, moved(LOOSE_HEAD, 12, 8)), 'right', 80),
  act(LEGS, 'open', 240),
  act(trousers('down', 'down'), 'open', 160),
  act(moved(trousers('half', 'down'), -2), 'left', 80),
  act(moved(trousers('out', 'down'), -2), 'left', 100),
  act(moved(trousers('down', 'down'), -4), 'left', 80),
  act(trousers('down', 'half'), 'open', 80),
  act(trousers('down', 'out'), 'right', 100),
  act(moved(trousers('down', 'half'), 4), 'right', 80),
  act(moved(trousers('down', 'out'), 2), 'right', 100),
  act(over(LEGS, tear(UPSIDE_DOWN, [-12, -20, -8, -16, -4])), 'left', 80),
  act(over(LEGS, tear(UPSIDE_DOWN, [4, -4, 2, -4, 4])), 'left', 80),
  act(over(LEGS, UPSIDE_DOWN), 'open', 320),
  act(over(LEGS, moved(UPSIDE_DOWN, 2)), 'right', 120),
  act(over(LEGS, squeezed(UPSIDE_DOWN, 2, 15)), 'open', 80),
  act(over(LEGS, squeezed(LOOSE_HEAD, 2, 15)), 'open', 80),
  act(tear(over(LEGS, LOOSE_HEAD), [4, -4, 0, -2]), 'closed', 80),
  act(over(LEGS, tear(LOOSE_HEAD, [0, 0, 0, 6, 6])), 'smiling', 320),
  act(over(LEGS, tear(LOOSE_HEAD, [0, 0, 0, -2, -2])), 'closed', 80),
  { eyes: 'smiling', ms: 400 },
] as const)

/** As it stands before anybody has given it a pose, and with its arms a little off. */
const standing = (arms: Grid, top: number): Grid => over(LOOSE_HEAD, whole(arms, top), whole(['......KKKK', '......KKKK', '......K..K', '......K..K'], 16))
const T_POSE = once(() => standing(['..KKOOOO', '..KKOOOO'], 13))
const T_UP = once(() => standing(['KKKK', 'KKKK', 'KKKK', '..OO', '...OOO', '....OOOO'], 9))
const T_DOWN = once(() => standing(['....OOOO', '...OOO', '..OO', 'KKKK', 'KKKK', 'K..K'], 13))
/** Its legs stream up behind it. */
const FALLING = once(() => over(LOOSE_HEAD, whole(['K.K.', 'KKKK', 'KKKK', 'KKKK', '.OO.', '.OO.', '.OO.', '.OO.', '..OO', '..OO', '...OO', '....OOO'])))
const PANCAKE = once(() => whole(['..HHHH', 'HHH.HHHHH', 'HH.....HHHHOOO', '.OOOOO..E.E...', 'OO.......E..NN', 'OO......E.E.NN', 'KKKKOOOOOOOOVV'], 13))
const PAPER = once(() => whole(['HHHHHHHH', '..HHHHHHOOOOOO', 'KKKKOOOOOOOOOO'], 17))
/** Down to half its height, for a moment. */
const SQUASHED = once(() => whole([
  '..HHHHH',
  '..H..HHH',
  '......HHH',
  '......HHHOOOOO',
  '.OOOO..O',
  'OPPPO..OEE..NN',
  'OOPP...OEE..NN',
  '.......O',
  '..KKKK..OO..VV',
  '..KKKK....OOVV',
  '..K..K......VV',
  '..K..K.......V',
], 8))
/** Four rows higher than the canvas. */
const TALL = once((): Grid => mirrored([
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
]))

/** The head filled in, as a model with no texture is. */
const FILLED = once(() => over(LEGS, LOOSE_HEAD.map((row, y) => (y < 5 || y > 15 ? row : row.replace(/[^.].*[^.]/, inside => 'O'.repeat(inside.length))))))
const checked = (phase: 0 | 1): Grid => FILLED().map((row, y) => [...row].map((key, x) => (key === '.' ? key : (Math.floor(x / BAND) + Math.floor(y / BAND)) % 2 === phase ? 'X' : 'D')).join(''))
const isFilled = (x: number, y: number) => (FILLED()[y]?.[x] ?? '.') !== '.'
/** Only the edge of it, and lines across. */
const WIRE = once(() => FILLED().map((row, y) =>
  [...row].map((_, x) => {
    const isEdge = !(isFilled(x - 1, y) && isFilled(x + 1, y) && isFilled(x, y - 1) && isFilled(x, y + 1))
    return isFilled(x, y) && (isEdge || (x + y) % 8 === 0 || (x - y + WIDTH) % 8 === 7) ? 'C' : '.'
  }).join(''),
))

/** The middle of its head, without horns, ears and beard. */
const FACE_ONLY = once(() => LOOSE_HEAD.map((row, y) => (y < 8 || y > 15 ? BLANK[y]! : row)))

/** Put together in a hurry: the beard on top, hooves for ears, and it stands on its horns. */
const WRONG = once(() => over(
  FACE_ONLY(),
  whole(['.............V', '............VV', '............VV', '............VV', '', '.......OOOOOOO', 'KKKKKKO', 'KKKKKKKO']),
  moved(LOOSE_HEAD.slice(0, 4).reverse(), 0, 16),
))
/** On its horns it springs: they bend, and the beard nods a step late. */
const WRONG_BENT = once(() => over(
  FACE_ONLY(),
  whole(['', '', '.............V', '............VV', '', 'KK.....OOOOOOO', 'KKKKKKO', '..KKKKKO']),
  whole(['.........HHH', 'HHHHHHHHHHH', 'HHHHHHHHH'], 16),
))
const looking = (y: number): Grid => over(WRONG(), moved(EYES, 0, y))

/** Nothing shows through it: what is between its first and its last dot is wiped out. */
const solid = (grid: Grid): Grid => grid.map(row => row.replace(/[^.].*[^.]/, inside => inside.replaceAll('.', ' ')))

const props = once(() => ({
  goat: solid(GOAT()),
  checked: lay(eyeless(checked(0)), EYES, 0, 0),
  falling: solid(over(FALLING(), EYES)),
  tall: TALL(),
} satisfies Special['props']))

/** Falls out of the top of the frame while it still leaves by the bottom. */
const falls = (...at: number[]): SceneStep => ({ isGone: true, over: at.map((y): Placed => ['falling', -SIDE, y]), ms: 80 })

/** Where it is at each beat; every copy is where the one before it was a beat ago, and a little higher. It sinks into the floor to make room for them, and comes up whole as they close in. */
const PATH = [[0, 4], [2, 8], [0, 12], [-2, 12], [2, 8], [0, 4]] as const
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
  steps: () => [
    { ms: 120 },
    ...[T_DOWN(), T_POSE(), T_UP(), T_POSE(), T_DOWN()].map(arms => shown(arms, 80, { eyes: 'open' })),
    shown(T_POSE(), 160, { eyes: 'boredLeft' }),
    // Through the floor in jerks, and once back up.
    ...[-4, -8, -4, -12, -20].map(lift => shown(T_POSE(), 80, { lift, eyes: 'boredRight' })),
    // Out of the top again, and again, until it meets itself.
    ...[[-12], [0], [12], [-8], [8, -16], [-4, 20], [12, -12]].map(at => falls(...at)),
    shown(PAPER(), 80),
    shown(PANCAKE(), 160),
    { isGone: true, over: [['tall', -SIDE, 0]], ms: 160 },
    shown(SQUASHED(), 80),
    // The texture is gone.
    shown(eyeless(checked(0)), 160, { eyes: 'open' }),
    shown(eyeless(checked(1)), 80, { eyes: 'left' }),
    shown(eyeless(checked(0)), 160, { eyes: 'smiling' }),
    ...PATH.map((_, beat) => cascade(beat)),
    // They run into one another, and that is too much.
    shown(tear(GOAT(), [4, -4, 4, -4, 2]), 80),
    shown(tear(WIRE(), [-2, 4, -4, 2, 0]), 80),
    shown(WIRE(), 120),
    shown(squeezed(WIRE(), 3), 120),
    // Nobody has read the manual.
    shown(tear(WRONG(), [4, -4, 2, -2, 4]), 80),
    shown(looking(1), 280),
    shown(WRONG_BENT(), 100, { eyes: 'open' }),
    shown(looking(-1), 160, { lift: 4 }),
    shown(WRONG_BENT(), 100, { eyes: 'smiling' }),
    shown(WRONG(), 200, { lift: 4, eyes: 'smiling' }),
    shown(tear(WRONG(), [0, 4, 0, -4, 0]), 80, { eyes: 'none' }),
    { eyes: 'smiling', ms: 320 },
  ],
}
