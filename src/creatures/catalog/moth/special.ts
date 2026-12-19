import { EMPTY } from '../../model/creature'
import { once } from '../../model/late'
import { layProps, mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** A pose is put together from parts, on a canvas as wide as the moth with the two dots of room on its sides. */
const [WIDTH, HEIGHT, SIDE] = [32, 20, 2]
const HALF = WIDTH / 2

const whole = (rows: Grid): Grid => mirrored(rows.map(row => row.padEnd(HALF, EMPTY)))

/** Round and furry, down to where it goes into the ruff. The nose is apart, as it turns further than the head. */
const HEAD = whole(['.............BBB', '..........BBBBBB', '..........BBBBBB', '.........B', '.........B', '.........B', '.........B', '........BB', '........BB', '........BB', '........BBBB'])

const RUFF = ['..........BBBBBB', '..........BBBBBB', '..........BBBBBB', '...........B.B.B']
const BODIES = {
  sits: whole([...RUFF, '............OOOO', '.............OOO']),
  /** In the air, with all of the striped tail. */
  hangs: whole([...RUFF, '............OOOO', '................', '............OOOO', '.............OOO']),
} satisfies Record<string, Grid>

/** The left ones, each from the edge of the canvas; the right ones are these turned round. */
const WINGS = {
  /** As a roof, the way only a moth sits. */
  rest: { at: 5, rows: ['.......W', '......WW', '.....WWW', '....WWWW', '....WWWW', '...WWWWW', '..WWWWWW', '..WW.YY.WW', '..WWY..YWW', '..WWY..YWW', '..WW.YY.W', '..WWWWWW', '..WW.W'] },
  half: { at: 5, rows: ['WW', 'WWWW', '.WWWWW.W', '.WWW.YY.W', '..WWY..YW', '..WWY..YWW', '...W.YY.WW', '....WWWWWW', '......WWWW', '.......WWW'] },
  up: { at: 0, rows: ['WW', 'WWW', 'WWWW', 'WWWWW', 'WW.YY.', '.WY..YWW', '.WY..YWW', '...YY.WW', '..WWWWWWW', '...WWWWWW', '.....WWWWW', '.......WW', '........WW'] },
  down: { at: 8, rows: ['.......WW', '......WWW', '......WWWW', '.....WWWW', '.....YY.WW', '....Y..YWW', '....Y..YWW', '.....YY.WW', '....WWWWW', '...WWWWW', '...WWWW', '...WW'] },
  /** Hanging, with a hole in it. */
  torn: { at: 9, rows: ['.......WW', '......WWW', '.....WWWW', '....W..WWW', '...WW..WWW', '..WWWWWWWW', '..W.WWW.WW', '.WW..WW..W', '.W...W', 'WW...W', 'W'] },
  none: { at: 0, rows: [] },
} satisfies Record<string, { at: number; rows: Grid }>

/** Feathers, from the corner of the head. */
const FEELERS = {
  spread: ['..OO.O.O', '..O.OOO.O', '...O.O.OOO', '........OO'],
  rest: ['....OOOO', '..OOO.O.OO', '..O.O.O.OO', '........OO'],
  half: ['..O.O.O', '..OOOOO.O', '...O.OOOO', '.......OOO'],
  up: ['......O.O', '......OO.O', '......OOOO', '.......OOO'],
  out: ['', '.O.O.O.O', 'OOOOOOOOOO', 'O.O.O.O.OO'],
  droop: ['', '......OOO', '....OOO.OO', '...OO.O..O', '..OO.O', '..O.O', '..OO', '...O'],
  /** Bent down to hold its own cheek. */
  grip: ['', '.....OOOO', '....OO.OOO', '....OO...O', '....OO', '....OOO', '.....OOO', '......OOOO', '.......OOO'],
  /** With a kink in it. */
  snapped: ['..O', '..OO', '...OOOO', '......OOOO', '....O.O', '...OOO', '..O.O', '...O'],
} satisfies Record<string, Grid>

type Wing = keyof typeof WINGS
type Feeler = keyof typeof FEELERS
type Parts = {
  body?: keyof typeof BODIES
  /** One for both sides, or the left and the right one. */
  wings?: Wing | readonly [Wing, Wing]
  feelers?: Feeler | readonly [Feeler, Feeler]
  /** Dots to the right that the head is turned; even. */
  turn?: number
  /** Laid over it at dots of the canvas. */
  with?: { rows: Grid; x: number; y: number }
}
type Pose = { left: HalfRows; right: HalfRows }

const pair = <T extends string>(one: T | readonly [T, T]) => (typeof one === 'string' ? ([one, one] as const) : one)
const turned = (row: string) => [...row].reverse().join('')
const padded = (rows: Grid): Grid => rows.map(row => row.padEnd(HALF, EMPTY))

/** The moth in those parts, as the two halves a scene and an own act take. */
export function pose({ body = 'sits', wings = 'rest', feelers = 'rest', turn = 0, with: extra }: Parts = {}): Pose {
  const [sides, pairOfFeelers] = [pair(wings), pair(feelers)]
  const parts = {
    body: BODIES[body],
    head: HEAD,
    nose: ['PP'],
    leftWing: padded(WINGS[sides[0]].rows),
    rightWing: padded(WINGS[sides[1]].rows),
    leftFeeler: padded(FEELERS[pairOfFeelers[0]]),
    rightFeeler: padded(FEELERS[pairOfFeelers[1]]),
    extra: extra?.rows ?? [''],
  }
  const grid = layProps(Array<string>(HEIGHT).fill(EMPTY.repeat(WIDTH)), parts, [
    ['leftWing', 0, WINGS[sides[0]].at],
    ['rightWing', HALF, WINGS[sides[1]].at, 'flip'],
    ['body', 0, 12],
    ['head', turn, 1],
    ['nose', HALF - 1 + turn, 8],
    ['leftFeeler', turn, 0],
    ['rightFeeler', HALF + turn, 0, 'flip'],
    ['extra', extra?.x ?? 0, extra?.y ?? 0],
  ])
  return {
    left: Object.fromEntries(grid.map((row, at) => [at, row.slice(0, HALF)])),
    right: Object.fromEntries(grid.map((row, at) => [at, turned(row.slice(HALF))])),
  }
}

/** Without the room on its side. */
export const within = (rows: HalfRows): HalfRows => Object.fromEntries(Object.entries(rows).map(([at, row]) => [at, row.slice(SIDE)]))
export const SITTING: Grid = Object.values(within(pose().left))

/** Rows of the bulb that are not glass. */
const SOCKET = 4
const BULB: Grid = [
  '....SSSS....',
  '....SSSS....',
  '....SSSS....',
  '....SSSS....',
  '...GGGGGG...',
  '.GGGGGGGGGG.',
  'GGGGGGGGGGGG',
  'GGGGGGGGGGGG',
  'GGGGGGGGGGGG',
  'GGGGGGGGGGGG',
  '.GGGGGGGGGG.',
  '...GGGGGG...',
]
/** The light is out: only the glass, and the wire in it. */
const GLASS_OFF: Grid = [
  '...SSSSSS...',
  '.SS      SS.',
  'S          S',
  'S  SSSSSS  S',
  'S    SS    S',
  'S          S',
  '.SS      SS.',
  '...SSSSSS...',
]

export const props = once(() => ({
  bulb: BULB,
  glass: BULB.slice(SOCKET),
  glassOff: GLASS_OFF,
  cord: Array<string>(24).fill('SS'),
  /** Rays to both sides and below, and those between them. */
  rays: ['GG......................GG', '..GG..................GG..', '', '', '', '', 'GGGG..................GGGG', '', '', '', '..GG..................GG..', 'GG......................GG'],
  raysMore: ['', '..GG..................GG..', '....GG..............GG....', '', '..GGG................GGG..', '', '', '', '..GGG................GGG..', '....GG..............GG....', '..GG..................GG..'],
  /** Small, as it flies: its face, feelers to both sides and a ring on each wing. The wings up, and down. */
  flies: [
    '.O.O................O.O.',
    'OOOOOO............OOOOOO',
    '..O.OO.BBBBBBBBBB.OO.O..',
    '......BBBBBBBBBBBB......',
    'WW.YY..B........B..YY.WW',
    'WWY..Y.B.EE..EE.B.Y..YWW',
    'WWY..Y.B.EE..EE.B.Y..YWW',
    'WW.YY..B........B..YY.WW',
    '.WWWWWBBBBBBBBBBBBWWWWW.',
    '.WWWWWBBBBBBBBBBBBWWWWW.',
    '...WWW.BBBBBBBBBB.WWW...',
    '.......B.B.BB.B.B.......',
  ],
  flaps: [
    'O.O.O..............O.O.O',
    '.OOOOO............OOOOO.',
    '...O.O.BBBBBBBBBB.O.O...',
    '......BBBBBBBBBBBB......',
    '.......B........B.......',
    '.....W.B.EE..EE.B.W.....',
    '...WWW.B.EE..EE.B.WWW...',
    '..WWWW.B........B.WWWW..',
    'WW.YY.BBBBBBBBBBBB.YY.WW',
    'WWY..YBBBBBBBBBBBBY..YWW',
    'WWY..Y.BBBBBBBBBB.Y..YWW',
    'WW.YY..B.B.BB.B.B..YY.WW',
  ],
  /** Its cheek flat against the glass. */
  bumps: [
    '.O.O........O.O.',
    'OOOOOO......OOO.',
    '..O.OO.BBBBBOOO.',
    '......BBBBBBBBBB',
    'WW.YY..B.......B',
    'WWY..Y.B..EE..EE',
    'WWY..Y.B..EE..EE',
    'WW.YY..B.......B',
    '.WWWWWBBBBBBBBBB',
    '.WWWWWBBBBBBBBBB',
    '...WWW.BBBBBBBBB',
    '.......B.B.B.B..',
  ],
  clink: ['.F..F.', '..FF..', 'FFFFFF', '..FF..', '.F..F.'],
  stars: ['.F........', 'FFF.....F.', '.F.....FFF', '........F.'],
  starsOver: ['........F.', '.F.....FFF', 'FFF.....F.', '.F........'],
  eyes: ['EE....EE', 'EE....EE'],
  eyesShut: ['', 'EEE..EEE'],
  /** The lower end of a wing, round the glass. */
  arm: ['WWWW..', 'WWWWW.', '.WWWWW', '..WWWW', '...WWW', '...WW.'],
  heart: ['PP.PP', 'PPPPP', '.PPP.', '..P..'],
} satisfies Special['props']))

/** The lamp on its cord, with its top at that row and its left at that column. */
const lamp = (y: number, x = 8): Placed[] => [['cord', 13 + (x - 8) / 2, y - 24], ['bulb', x, y]]

/** Round the lamp, in front of it to the right and behind it to the left, closer with each turn. */
const ORBIT = [
  [-4, 12, 'front'], [2, 12, 'front'], [8, 12, 'front'],
  [10, 4, 'back'], [2, 0, 'back'], [-6, 0, 'back'],
  [-6, 8, 'front'], [2, 12, 'front'], [10, 8, 'front'],
  [8, 4, 'back'], [-4, 0, 'back'],
] as const
const circling = (from: number, to?: number): SceneStep[] =>
  ORBIT.slice(from, to).map(([x, y, side], at): SceneStep => {
    const moth: Placed = [at % 2 === 0 ? 'flies' : 'flaps', x, y]
    return { isGone: true, behind: side === 'back' ? [moth, ...lamp(4)] : lamp(4), over: side === 'back' ? [] : [moth], ms: 80 }
  })

/** From one side, then from the other; the lamp swings away from it. */
const clinks = once((): SceneStep[] => [
  { isGone: true, behind: lamp(4, 14), over: [['bumps', -2, 4], ['clink', 12, 0]], ms: 100 },
  { isGone: true, behind: lamp(4, 10), over: [['flaps', -4, 12]], ms: 80 },
  { isGone: true, behind: lamp(4, 2), over: [['bumps', 14, 4, 'flip'], ['clink', 10, 0]], ms: 100 },
  { isGone: true, behind: lamp(4, 6), over: [['flaps', 8, 12]], ms: 80 },
])

/** On top of the bulb, with the wings round it. */
const hug = (parts: Pose, eyes: Gaze, glass: 'glass' | 'glassOff', ms: number, ...extra: Placed[]): SceneStep => ({
  ...parts, eyes, behind: [['cord', 13, -20]], over: [[glass, 8, 16], ['arm', 4, 16], ['arm', 18, 16, 'flip'], ...extra], ms,
})

const LOW = -8
const PERKED = once(() => pose({ feelers: 'up' }))
const STARTLED = once(() => pose({ feelers: 'out', wings: 'half' }))
const HUG = once(() => pose({ feelers: 'spread', wings: 'down' }))
const HUGS = once(() => pose({ feelers: ['half', 'spread'], wings: ['half', 'down'] }))
const DIZZY = once(() => pose({ feelers: ['droop', 'up'], wings: ['up', 'down'], turn: -2, body: 'hangs' }))
const DIZZIER = once(() => pose({ feelers: ['up', 'droop'], wings: ['down', 'up'], turn: 2, body: 'hangs' }))

/** A lamp comes down, and nothing else counts any more: round it, against it, round its neck. Then the light goes out. */
export const SPECIAL: Special = {
  palette: { G: '#fff07a', S: '#8d93a6', F: '#ffffff' },
  props,
  steps: () => [
    { ...PERKED(), eyes: 'open', behind: lamp(-8), ms: 160 },
    { ...STARTLED(), eyes: 'open', lift: -4, behind: lamp(-4), ms: 100 },
    { ...pose({ feelers: 'droop' }), eyes: 'closed', lift: LOW, over: lamp(4), ms: 100 },
    { ...pose({ feelers: 'out', wings: 'down' }), eyes: 'open', lift: LOW, behind: [...lamp(0), ['rays', 1, 0]], ms: 220 },
    { ...PERKED(), eyes: 'open', lift: LOW, behind: [...lamp(0), ['raysMore', 1, 0]], ms: 160 },
    { ...pose({ feelers: 'out', wings: 'up' }), eyes: 'open', lift: -12, behind: lamp(0), ms: 80 },
    ...circling(0),
    ...clinks(),
    { ...DIZZY(), eyes: 'crossed', lift: -4, behind: lamp(-8, 10), over: [['stars', 0, 0], ['starsOver', 20, 4]], ms: 120 },
    { ...DIZZIER(), eyes: 'crossed', lift: -4, behind: lamp(-8, 6), over: [['starsOver', 0, 4], ['stars', 18, 0]], ms: 120 },
    { ...DIZZY(), eyes: 'crossed', lift: -4, behind: lamp(-4, 10), over: [['stars', 0, 0], ['starsOver', 20, 4]], ms: 120 },
    hug(HUG(), 'smiling', 'glass', 140),
    hug(HUGS(), 'closed', 'glass', 140, ['heart', 22, 0]),
    hug(HUG(), 'smiling', 'glass', 140, ['heart', 26, 0]),
    hug(HUG(), 'open', 'glassOff', 80),
    hug(HUG(), 'open', 'glass', 80),
    hug(HUGS(), 'open', 'glassOff', 160),
    { isGone: true, over: [['eyes', 12, 10]], ms: 200 },
    { isGone: true, over: [['eyes', 8, 10]], ms: 120 },
    { isGone: true, over: [['eyesShut', 10, 10]], ms: 80 },
    // It taps on the glass.
    { isGone: true, over: [['eyes', 10, 12], ['clink', 18, 16]], ms: 100 },
    { isGone: true, over: [['eyes', 10, 10]], ms: 80 },
    { isGone: true, over: [['eyes', 10, 12], ['clink', 6, 16]], ms: 100 },
    { ...pose({ feelers: 'up', wings: 'up' }), eyes: 'open', lift: LOW, behind: [...lamp(0), ['rays', 1, 0]], ms: 120 },
    { ...pose({ feelers: 'out', wings: 'half' }), eyes: 'open', lift: LOW, behind: [...lamp(0), ['raysMore', 1, 0]], ms: 200 },
    ...circling(0, 3),
    clinks()[0]!,
    { isGone: true, behind: lamp(-4, 10), over: [['flies', 2, 8]], ms: 80 },
    { ...pose({ feelers: 'half', wings: 'half' }), eyes: 'smiling', ms: 100 },
    { eyes: 'smiling', ms: 220 },
  ],
}

/** A glint in the room over a wing. */
const GLINTS = {
  small: ['', '.GG.', '.GG.', ''],
  star: ['.GG.', 'GGGG', 'GGGG', '.GG.'],
  crossed: ['G..G', '.GG.', '.GG.', 'G..G'],
} satisfies Record<string, Grid>
const glint = (look: keyof typeof GLINTS, x = 28, y = 4) => ({ with: { rows: GLINTS[look], x, y } })
const act = (parts: Parts, eyes: Gaze, ms: number) => ({ ...pose(parts), eyes, ms })

/** It flutters about its own business. Then something shines, and its head is off: it fetches it back by the feelers, twice, and goes all the same. */
export const SIGNATURE = once(() => [
  act({ wings: 'half', feelers: 'half' }, 'open', 80),
  act({ wings: 'up', feelers: 'up' }, 'open', 100),
  act({ wings: 'half', feelers: 'out', body: 'hangs' }, 'closed', 80),
  act({ wings: 'down', feelers: 'out', body: 'hangs' }, 'closed', 100),
  act({ feelers: ['spread', 'rest'] }, 'open', 100),
  act({ feelers: ['rest', 'spread'] }, 'open', 100),
  act({ ...glint('small') }, 'open', 160),
  act({ feelers: ['rest', 'out'], ...glint('star') }, 'right', 240),
  act({ feelers: ['half', 'out'], turn: 2, ...glint('crossed') }, 'right', 200),
  act({ feelers: ['grip', 'grip'], turn: 2, ...glint('star') }, 'right', 120),
  act({ feelers: 'grip', wings: ['half', 'rest'], ...glint('crossed') }, 'closed', 100),
  act({ feelers: 'grip', wings: ['down', 'rest'], turn: -2, ...glint('star') }, 'left', 160),
  act({ feelers: 'grip', ...glint('small') }, 'open', 320),
  act({ feelers: 'grip', ...glint('crossed') }, 'right', 200),
  act({ feelers: 'grip', wings: ['half', 'rest'], turn: 2, ...glint('star') }, 'right', 80),
  act({ feelers: 'grip', wings: ['down', 'rest'], ...glint('crossed') }, 'closed', 80),
  act({ feelers: 'grip', wings: ['half', 'rest'], turn: 2, ...glint('star') }, 'right', 120),
  // It gives up, and the glint is always where the moth is not.
  act({ feelers: 'half', wings: 'half', turn: 2, body: 'hangs', ...glint('small', 28, 16) }, 'right', 80),
  act({ feelers: 'up', wings: 'up', turn: 2, body: 'hangs', ...glint('star', 28, 16) }, 'right', 120),
  act({ feelers: 'out', wings: 'half', turn: 2, body: 'hangs', ...glint('crossed', 28, 16) }, 'right', 80),
  act({ feelers: 'out', wings: 'down', turn: 2, body: 'hangs', ...glint('star') }, 'right', 120),
  act({ feelers: 'half', wings: 'half' }, 'open', 240),
  act({ feelers: ['out', 'rest'], wings: 'down', turn: -2, ...glint('star', 0) }, 'left', 240),
  act({ feelers: ['half', 'rest'], ...glint('small', 0) }, 'left', 200),
] as const)
