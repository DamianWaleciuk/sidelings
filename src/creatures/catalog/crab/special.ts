import { once } from '../../model/late'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows } from '../../model/recipe'
import { layProps, mirrored } from '../../model/scene'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** A pose is put together from parts, on a canvas as wide as the pet with the room on its sides. */
const [WIDTH, HEIGHT, SIDE] = [32, 20, 2]

/** The rows where the shell, the eyes and the stalks under those begin. */
const [SHELL, EYES, STALK] = [10, 5, 8]

/** Shell and legs from row `SHELL` down; left halves, the two dots of room at the side included. */
const BODIES = {
  sits: ['......OOOOOOOOOO', '......OOOOOOOOOO', '...OOOOO', '..O..OOO..PP', '..O.OOOO..PP', '...O..OO', '...O.OOOO', '.....O..OOOOOOOO', '....O..OO..OOOOO', '....O..O'],
  // The same with its feet put elsewhere.
  steps: ['......OOOOOOOOOO', '......OOOOOOOOOO', '....OOOO', '..OO.OOO..PP', '.O..OOOO..PP', '.O.O..OO', '..O..OOOO', '..O.O...OOOOOOOO', '...O..OOO..OOOOO', '...O.O'],
  // Off the ground.
  hangs: ['......OOOOOOOOOO', '......OOOOOOOOOO', '.....OOO', '....OOOO..PP', '...O.OOO..PP', '...O.OOO', '...OO..OO', '....O.OOOOOOOOOO', '....O.O..O.OOOOO', '......O..O'],
  // The lower and the higher side of a crab that leans.
  dips: ['.....OO.....OOOO', '.....OO..OOOOOOO', '.....OOOOO', '.....OOOO.', '...OOOO.', '..O..OO', '..O.OOOO', '...O..OOO', '...O.O..OOOOOOOO', '.....O...OOO'],
  rises: ['.....OOOOOOOOOOO', '.....OOOOOOOOOOO', '...OOOO', '..O.OOO...PP', '..O..OOO..PP', '..O...OO', '....OOOOO', '...O....OOOOOOOO', '...O.OOO...OOOOO', '...O.O'],
} as const

/** In one row of characters, four dots wide, in the middle of the shell. */
const MOUTHS = {
  rest: ['', '.MM.'],
  flat: ['', 'MMMM'],
  grin: ['M..M', 'MMMM', '.MM.'],
  frown: ['', '.MM.', 'M..M'],
  oh: ['.MM.', 'M..M', '.MM.'],
} as const

/** The left ones, with the tips up; the arm is added down to the shell. `at` is the row they begin in. */
const CLAWS = {
  open: { at: 0, rows: ['....CC....', '...CCC..CC', '..CCC...CC', '..CCC...CC', '..OOO..OOO', '..OOOOOOOO', '...OOOOOO.', '....OOOO..'] },
  wide: { at: 0, rows: ['..CC....CC', 'CCCC....CC', 'CCC.....CC', 'CCC....CCC', 'OOO...OOO.', 'OOOO.OOOO.', '.OOOOOOOO.', '...OOOOO..'] },
  shut: { at: 0, rows: ['....CCC...', '...CCCCC..', '..CCCCCC..', '..CCCCCC..', '..OOOOOO..', '..OOOOOO..', '...OOOOO..', '....OOOO..'] },
  // Lower, with a bent arm.
  halfOpen: { at: 4, rows: ['..CC....', '.CCC..CC', 'CCC...CC', 'CCC...CC', 'OOO..OOO', 'OOOOOOO.', '.OOOOOO.', '...OOO..'] },
  halfShut: { at: 4, rows: ['...CC...', '..CCCC..', '.CCCCCC.', '.CCCCCC.', '.OOOOOO.', '.OOOOOO.', '..OOOOO.', '...OOO..'] },
  // The arm is broken at the elbow, and the claw hangs open.
  snapped: { at: 5, rows: ['...OO', '..OOOO', '.OO.OO', '.OO..OO', '.OO..OO', 'OOOO.OO', 'OOOOO', 'CC.CC', 'CC..CC', 'CC..C', '.C'] },
  // Over the head, with the tips to the middle.
  overOpen: { at: 0, rows: ['....OOCCCC', '...OOOCCCC', '...OOOO...', '...OOOCCCC', '...OOO....', '....OO....'] },
  overShut: { at: 0, rows: ['....OOOOCCCC', '...OOOOOCCCCCC', '...OOOOOCCCCCC', '....OOOOCCCC', '....OO', '....OO'] },
  // One of its two fingers is gone.
  stump: { at: 0, rows: ['....CC....', '...CCC....', '..CCC.....', '..CCC.....', '..OOO.....', '..OOOOOO..', '...OOOOOO.', '....OOOO..'] },
  // The same on its way down, and kept low beside the shell, where nobody looks.
  halfStump: { at: 4, rows: ['..CC....', '.CCC....', 'CCC.....', 'CCC.....', 'OOO.....', 'OOOOOO..', '.OOOOOO.', '...OOO..'] },
  lowStump: { at: 8, rows: ['..CC', '.CCC', 'CCC', 'CCC', 'OOOO.OO', 'OOOOOOO', '.OOOOO'] },
  overStump: { at: 0, rows: ['....OOOO', '...OOOOO', '...OOOOO', '....OOOO', '....OO', '....OO'] },
  // Laid across its own head, as if it always leaned like that.
  across: { at: 8, rows: ['....OOOOOOOOCCCCCC', '...OOOOOOOOOCCCCCCCC', '...OOOOOOOOOCCCCCCCC', '....OOOOOOOOCCCCCC'] },
  // The same at the height of the lower corners of the square.
  reachOpen: { at: 8, rows: ['....OOCCCC', '...OOOCCCC', '...OOOO...', '...OOOCCCC', '...OOO....', '....OO....'] },
  reachShut: { at: 8, rows: ['....OOOOCCCC', '...OOOOOCCCCCC', '...OOOOOCCCCCC', '....OOOOCCCC', '....OO', '....OO'] },
} as const

/** Both eyes, for a scene. */
const LOOKS = {
  open: ['.EE......EE.', '.EE......EE.'],
  left: ['EE......EE..', 'EE......EE..'],
  right: ['..EE......EE', '..EE......EE'],
  inward: ['..EE....EE..', '..EE....EE..'],
  shut: ['', 'EEE......EEE'],
  smiling: ['.EE......EE.', 'E..E....E..E'],
  wink: ['.........EE.', 'EEE......EE.'],
  winkRight: ['.EE.........', '.EE......EEE'],
  crossed: ['E.E......E.E', '.E........E.', 'E.E......E.E'],
} as const

type Body = keyof typeof BODIES
type Claw = keyof typeof CLAWS
type Parts = {
  /** One for both sides, or the left and the right one. */
  body?: Body | readonly [Body, Body]
  claws?: Claw | readonly [Claw, Claw]
  mouth?: keyof typeof MOUTHS
  /** Dots to the right that the shell is moved, under eyes that stay level. */
  turn?: number
  /** Rows the shell is lower, best 4 or 8; what is under the ground is cut. */
  drop?: number
  /** Eyes that go along with the shell. Without them the builder draws its own, and the stalks reach up to those. */
  look?: keyof typeof LOOKS
  /** The finger it cut off, with its top left dot at that column and row. */
  finger?: readonly [x: number, y: number]
}
type Pose = { left: HalfRows; right: HalfRows }

const pair = <T extends string>(one: T | readonly [T, T]) => (typeof one === 'string' ? ([one, one] as const) : one)
const turned = (row: string) => [...row].reverse().join('')
const filled = (rows: Grid, width: number): Grid => rows.map(row => row.padEnd(width, '.'))

/** A claw with its arm, down to a shell that is `drop` rows lower. */
function armOf(name: Claw, drop: number): Grid {
  const { at, rows } = CLAWS[name]
  const length = Math.max(0, SHELL + drop - at - rows.length)
  const arm = Array.from({ length }, (_, row) => (row === length - 1 ? '.....OOO' : '.....OO'))
  return filled([...rows, ...arm], Math.max(WIDTH / 2, ...rows.map(row => row.length)))
}

/** The crab in those parts, as the two halves a scene and an own act take. */
export function pose({ body = 'sits', claws = 'open', mouth = 'rest', turn = 0, drop = 0, look, finger }: Parts = {}): Pose {
  const [bodies, arms] = [pair(body), pair(claws)]
  const [eyesAt, aside] = look === undefined ? [EYES, 0] : [EYES + drop, turn]
  const rightClaw = armOf(arms[1], drop)
  const parts = {
    leftBody: filled(BODIES[bodies[0]], WIDTH / 2),
    rightBody: filled(BODIES[bodies[1]], WIDTH / 2),
    leftClaw: armOf(arms[0], drop),
    rightClaw,
    stalk: Array<string>(SHELL - STALK + (look === undefined ? drop : 0)).fill('OO'),
    mouth: MOUTHS[mouth],
    finger: [' CC ', 'CCCC', 'CCCC', ' CC '],
    eyes: look === undefined ? [] : LOOKS[look],
  }
  const grid = layProps(Array<string>(HEIGHT).fill('.'.repeat(WIDTH)), parts, [
    ['stalk', 11 + aside, eyesAt + STALK - EYES],
    ['stalk', 19 + aside, eyesAt + STALK - EYES],
    ['leftBody', turn, SHELL + drop],
    ['rightBody', WIDTH / 2 + turn, SHELL + drop, 'flip'],
    // A claw stays where it is when the shell comes nearer, or it would be in the eye.
    ['leftClaw', look === undefined ? Math.min(turn, 0) : turn, CLAWS[arms[0]].at],
    ['rightClaw', WIDTH - rightClaw[0]!.length + (look === undefined ? Math.max(turn, 0) : turn), CLAWS[arms[1]].at, 'flip'],
    ['mouth', WIDTH / 2 - 2 + turn, SHELL + drop + 3],
    ['eyes', 10 + aside, eyesAt],
    ...(finger === undefined ? [] : [['finger', ...finger] as const]),
  ])
  return {
    left: Object.fromEntries(grid.map((row, at) => [at, row.slice(0, WIDTH / 2)])),
    right: Object.fromEntries(grid.map((row, at) => [at, turned(row.slice(WIDTH / 2))])),
  }
}

/** Without the room at the sides, where a beaten one does not reach. */
export const within = (rows: HalfRows): HalfRows => Object.fromEntries(Object.entries(rows).map(([at, row]) => [at, row.slice(SIDE)]))

const act = (parts: Parts, eyes: Gaze, ms: number) => ({ ...pose(parts), eyes, ms })
/** One click of the castanets, with the left or the right claw, and a step to the side with it. */
const click = (side: 'left' | 'right', turn: number, eyes: Gaze, ms: number) =>
  act({ claws: side === 'left' ? ['shut', 'wide'] : ['wide', 'shut'], body: side === 'left' ? 'steps' : 'sits', turn: side === 'left' ? -turn : turn }, eyes, ms)

/** Castanets, faster and faster, until one claw cuts a finger off the other. Nobody has seen that, and it sits on the proof. */
export const SIGNATURE = once(() => [
  act({ claws: 'wide' }, 'closed', 200),
  click('left', 0, 'left', 180),
  act({ claws: 'open' }, 'open', 120),
  click('right', 0, 'right', 180),
  act({ claws: 'open' }, 'open', 100),
  click('left', 2, 'left', 120),
  click('right', 2, 'right', 120),
  click('left', 2, 'smiling', 100),
  click('right', 2, 'smiling', 100),
  click('left', 2, 'closed', 80),
  click('right', 2, 'closed', 80),
  act({ claws: ['overOpen', 'overShut'], mouth: 'grin', body: 'steps' }, 'closed', 80),
  act({ claws: ['overShut', 'overOpen'], mouth: 'grin' }, 'closed', 80),
  act({ claws: ['overStump', 'overShut'], mouth: 'oh', finger: [14, 0] }, 'open', 100),
  act({ claws: ['overStump', 'halfOpen'], mouth: 'oh', finger: [14, 4], body: 'steps' }, 'open', 80),
  act({ claws: ['stump', 'halfOpen'], mouth: 'oh', finger: [14, 8] }, 'open', 280),
  act({ claws: ['stump', 'halfShut'], finger: [14, 8], body: 'steps' }, 'left', 160),
  act({ claws: ['halfStump', 'halfShut'], finger: [14, 8] }, 'right', 160),
  act({ claws: ['lowStump', 'across'], body: ['dips', 'sits'] }, 'closed', 100),
  act({ claws: ['lowStump', 'across'], mouth: 'grin' }, 'smiling', 280),
  // Is it still there?
  act({ claws: ['halfStump', 'halfOpen'], mouth: 'oh', finger: [14, 8], body: 'steps' }, 'left', 160),
  act({ claws: ['lowStump', 'across'], body: ['dips', 'sits'] }, 'closed', 100),
  act({ claws: ['lowStump', 'across'], mouth: 'grin' }, 'wink', 280),
] as const)

const props = once(() => ({
  /** Plain, twelve dots square, and what is left of it. */
  square: Array<string>(12).fill('S'.repeat(12)),
  cutOnce: [...Array<string>(4).fill('....SSSSSSSS'), ...Array<string>(8).fill('S'.repeat(12))],
  cutTwice: [...Array<string>(4).fill('....SSSS....'), ...Array<string>(8).fill('S'.repeat(12))],
  cross: [...Array<string>(4).fill('....SSSS....'), ...Array<string>(4).fill('S'.repeat(12)), ...Array<string>(4).fill('....SSSS....')],
  ragged: ['......SS....', '....SSSS....', '....SSSSSS..', '...SSSSSSS..', '..SSSSSSSSSS', '..SSSSSSSSS.', '.SSSSSSSSSS.', '.SSSSSSSS...', '...SSSSSS...', '....SSSS....', '....SSS.....', '.....SS.....'],
  stub: ['', '', '....SS..', '..SSSSSS..SS', '..SSSSSSSSSS', '.SSSSSSSSSS.', '.SSSSSSSSSS.', '..SSSSSSSSS.', '..SSS.SSSS..', '......SS....'],
  /** Folded, once more, and pressed flat. */
  folded: ['', '', '', '', 'SSSSSSSSSSSS', 'S....S....SS', 'SS...SS...SS', '.SSSSSSSSSSS'],
  pressed: ['', '', '', '', '', '', 'SSSSSSSSSSSS', 'SSSSSSSSSSSS'],
  gear: ['.....SS.....', '.SS..SS..SS.', '.SSSSSSSSSS.', '..SSSSSSSS..', '..SSS..SSS..', 'SSSS....SSSS', 'SSSS....SSSS', '..SSS..SSS..', '..SSSSSSSS..', '.SSSSSSSSSS.', '.SS..SS..SS.', '.....SS.....'],
  gearTurned: ['...SS..SS...', '...SS..SS...', 'SS.SSSSSS.SS', 'SSSSSSSSSSSS', '..SSS..SSS..', '..SS....SS..', '..SS....SS..', '..SSS..SSS..', 'SSSSSSSSSSSS', 'SS.SSSSSS.SS', '...SS..SS...', '...SS..SS...'],
  gearSmall: ['', '', '.....SS.....', '...SSSSSS...', '...SS..SS...', '..SS....SS..', '..SS....SS..', '...SS..SS...', '...SSSSSS...', '.....SS.....'],
  gearTiny: ['.SS.', 'S..S', 'S..S', '.SS.'],
  half: [...Array<string>(10).fill('SSSSSS'), 'SSSSS.', 'SSSS..'],
  halfTilted: ['...SS...', '..SSSS..', '.SSSSSS.', '.SSSSSSS', '..SSSSSS', '..SSSSSS', '...SSSSS', '....SSS.'],
  bits: ['SS..', 'S...', '....', '..SS', '...S', '....', '.S..', 'SS..'],
  bitsOver: ['...S', '..SS', '....', '.S..', 'SS..', '....', '..SS', '..S.'],
  /** What is under row 20 of the frame where the crab is lifted to reach up. */
  belly: mirrored(BODIES.sits.slice(2, 6).map(row => row.padEnd(WIDTH / 2, '.'))),
} satisfies Special['props']))

type Shape = keyof ReturnType<typeof props>
/** It stands low, with something over its head. */
const under = (shape: Shape | undefined, parts: Parts, ms: number, ...over: Placed[]): SceneStep => ({
  ...pose({ drop: 4, look: 'open', ...parts }), eyes: 'none', ...(shape === undefined ? {} : { behind: [[shape, 8, 0]] }), over, ms,
})
/** The same, with its claws as high as the thing. */
const cutting = (shape: Shape, parts: Parts, ms: number, ...over: Placed[]): SceneStep => ({
  ...pose({ drop: 8, look: 'inward', ...parts }), eyes: 'none', lift: 4, behind: [[shape, 8, 0]], over: [['belly', (parts.turn ?? 0) - SIDE, 20], ...over], ms,
})

/** Off it flies, down on both sides. */
const SPRAYS: readonly Placed[][] = [
  [['bits', -2, 8], ['bitsOver', 26, 0]],
  [['bitsOver', 26, 8], ['bits', -2, 0]],
  [['bitsOver', -2, 12], ['bits', 26, 12]],
]
const FRENZY = once(() => (['cross', 'cross', 'ragged', 'ragged', 'ragged', 'stub', 'stub'] as const).map((shape, at) =>
  cutting(shape, {
    claws: ([['overShut', 'reachOpen'], ['reachOpen', 'overShut'], ['reachShut', 'overOpen'], ['overOpen', 'reachShut']] as const)[at % 4]!,
    look: at % 2 === 0 ? 'left' : 'right',
    turn: at % 2 === 0 ? -2 : 2,
  }, 80, ...SPRAYS[at % SPRAYS.length]!),
))

/** A plain square comes by, and it could be so much better. Now it is a gear, and the gear is too small, and here comes the next square. */
export const SPECIAL: Special = {
  palette: { S: '#8fb3d9' },
  props,
  steps: () => [
    { ...pose({ look: 'inward', mouth: 'oh' }), eyes: 'none', behind: [['square', 8, -8]], ms: 140 },
    { ...pose({ look: 'inward', mouth: 'oh', claws: 'wide', drop: 4 }), eyes: 'none', behind: [['square', 8, -4]], ms: 80 },
    cutting('square', { claws: 'reachShut', look: 'shut' }, 100),
    under('square', { claws: 'halfOpen', mouth: 'grin' }, 140),
    // With one eye shut, and with the other.
    under('square', { body: ['dips', 'rises'], claws: ['halfShut', 'halfOpen'], look: 'wink', turn: -2 }, 200),
    under('square', { body: ['rises', 'dips'], claws: ['halfOpen', 'halfShut'], look: 'winkRight', turn: 2 }, 200),
    cutting('square', { claws: ['overOpen', 'reachShut'], look: 'left' }, 120),
    cutting('cutOnce', { claws: ['overShut', 'reachOpen'], look: 'shut' }, 80, ...SPRAYS[0]!),
    cutting('cutOnce', { claws: ['reachShut', 'overOpen'], look: 'right' }, 120, ['bits', -2, 12]),
    cutting('cutTwice', { claws: ['reachOpen', 'overShut'], look: 'shut' }, 80, ...SPRAYS[1]!),
    // Hm.
    under('cutTwice', { body: 'steps', claws: ['halfOpen', 'halfShut'], look: 'right', turn: -2 }, 180),
    under('cutTwice', { claws: ['halfShut', 'halfOpen'], look: 'left', turn: 2 }, 160),
    under('cutTwice', { claws: 'halfShut', mouth: 'frown', look: 'inward' }, 160),
    ...FRENZY(),
    cutting('folded', { claws: 'reachShut', look: 'shut' }, 100),
    cutting('pressed', { claws: 'reachShut', look: 'shut', turn: 2 }, 80),
    cutting('pressed', { claws: 'reachShut', look: 'crossed', turn: -2 }, 100),
    under('gear', { claws: 'open', mouth: 'grin', look: 'inward' }, 120),
    // It turns!
    ...([[-2, 'gearTurned', 'steps'], [2, 'gear', 'sits'], [-2, 'gearTurned', 'steps'], [2, 'gear', 'sits'], [0, 'gearTurned', 'steps']] as const).map(([turn, shape, body], at) =>
      under(shape, { body, turn, claws: at % 2 === 0 ? ['halfShut', 'halfOpen'] : ['halfOpen', 'halfShut'], mouth: 'grin', look: 'smiling' }, 100),
    ),
    under('gear', { claws: 'halfOpen', look: 'inward', mouth: 'flat' }, 180),
    cutting('gearSmall', { claws: ['overShut', 'reachOpen'], look: 'left' }, 80, ...SPRAYS[0]!),
    cutting('gearSmall', { claws: ['reachShut', 'overOpen'], look: 'right' }, 80, ['bits', -2, 12]),
    under(undefined, { claws: 'halfOpen', look: 'inward', mouth: 'oh' }, 260, ['gearTiny', 12, 8]),
    // Over the shoulder.
    under(undefined, { body: ['dips', 'rises'], claws: ['halfShut', 'halfOpen'], look: 'left' }, 120, ['gearTiny', 2, 4]),
    under(undefined, { body: ['rises', 'dips'], claws: ['open', 'halfOpen'], look: 'shut' }, 80, ['gearTiny', 12, 0]),
    under(undefined, { body: ['rises', 'sits'], claws: ['wide', 'halfOpen'], look: 'smiling', mouth: 'grin' }, 100, ['gearTiny', 22, 0]),
    { ...pose({ look: 'smiling', mouth: 'grin', claws: 'halfOpen' }), eyes: 'none', behind: [['square', 8, -8]], over: [['gearTiny', 26, 4]], ms: 100 },
    { ...pose({ drop: 4, claws: 'halfOpen' }), eyes: 'none', lift: -4, over: [['square', 8, 8]], ms: 140 },
    { ...pose({ drop: 4, look: 'crossed', claws: 'halfShut' }), eyes: 'none', over: [['square', 8, 16]], ms: 160 },
    // That one will be better still.
    { ...pose({ drop: 4, look: 'shut', claws: 'overShut' }), eyes: 'none', over: [['half', 6, 16], ['half', 16, 16, 'flip']], ms: 100 },
    { ...pose({ drop: 4, look: 'smiling', claws: 'wide', mouth: 'grin' }), eyes: 'none', over: [['halfTilted', 0, 16], ['halfTilted', 20, 16, 'flip']], ms: 100 },
    { ...pose({ look: 'smiling', mouth: 'grin' }), eyes: 'none', ms: 240 },
  ],
}
