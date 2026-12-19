import { EMPTY } from '../../model/creature'
import { once } from '../../model/late'
import { layProps } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

// A pose is put together from parts, on a canvas as wide as the frame: the dino with the room on both its sides.
const [WIDTH, HEIGHT, SIDE] = [28, 20, 2]

/** Nothing shows through it: what is between its first and its last dot is wiped out. */
const solid = (grid: Grid): Grid => grid.map(row => row.replace(/[^.].*[^.]/, inside => inside.replaceAll(EMPTY, ' ')))

/** All have the eye at the same dot, and a skull that sinks over it like a sad brow. */
const HEADS = {
  level: [
    '...OOOOO................',
    '..O.....OOOOO...........',
    '.O..........OOS.........',
    'O.O..........OSS........',
    'O.............O.........',
    'O.............O.S.......',
    'O..............OSS......',
    'OO.............O........',
    '..OOOOO........OSS......',
    '..O....O.......O........',
    '...OOOOO.......OSS......',
    '.......O........OSSS....',
  ],
  /** Its nose in the air. */
  up: [
    '.OOO....................',
    'O...OOOOO...............',
    'O........OOO............',
    '.O..........OO..........',
    '..O...........OS........',
    '.O.OO.........OSS.......',
    '.O...OOO......O.........',
    '..OO..........O.S.......',
    '....OO.........OSS......',
    '......O........O........',
    '.......O.......OSS......',
    '.......O........OSSS....',
  ],
  /** On its way there, and back. */
  half: [
    '..OOOO..................',
    '.O....OOOOO.............',
    'O..........OO...........',
    'O............OS.........',
    'O............OSS........',
    'OOO...........O.........',
    '...OOOOO......O.S.......',
    '.O.....O.......OSS......',
    '..OO...O.......O........',
    '....OOOO.......O........',
    '.......O.......OSS......',
    '.......O........OSSS....',
  ],
  /** Its chin on its chest. */
  sunk: [
    '......OOOOO.............',
    '....OO.....OO...........',
    '...O.........O..........',
    '..O..........OS.........',
    '.O...........OSS........',
    '.O............O.........',
    'O.............O.S.......',
    'O.O............OSS......',
    'O..............O........',
    'OO.............O........',
    '..OOOOOO.......OSS......',
    '..O....O........OSSS....',
    '...OOOOO................',
  ],
  /** Holding its breath. */
  puffed: [
    '...OOOOO................',
    '..O.....OOOOO...........',
    '.O..........OOS.........',
    'O.O..........OSS........',
    'O.............O.........',
    'O.............O.S.......',
    'O..............OSS......',
    '.OOOOOOO.......O........',
    'O.......O......O........',
    'O.......O......O........',
    'O.......O......OSS......',
    '.OOOOOOO........OSSS....',
  ],
  gapes: [
    '...OOOOO................',
    '..O.....OOOOO...........',
    '.O..........OOS.........',
    'O.O..........OSS........',
    'O.............O.........',
    '.OOOOOO.......O.S.......',
    '......O........OSS......',
    '......O........O........',
    '.OO...O........O........',
    'O..OOO.........O........',
    '.O.............OSS......',
    '..OOOOOO........OSSS....',
  ],
  /** Dented, with its crest in pieces. */
  dented: [
    '...OOOO...OO............',
    '..O....O.O..O...........',
    '.O......O....O..........',
    'O.O..........O..S.......',
    'O.............O.SS......',
    'O.............O.........',
    'O..............O........',
    'OO.............O........',
    '..OOOOOO.......O........',
    '..O....O.......O..SS....',
    '...OOOOO.......O..S.....',
    '.......O........OSS.....',
  ],
} satisfies Record<string, Grid>

/** From the chest down to the feet, from row 12. */
const BODIES = {
  stands: ['........O', '........O', '........O', '.......O', '........O..OOOO', '.......O..O....OO', '.......O..O...O', '.....OOOO.OOOOOO'],
  tiptoe: ['........O', '........O', '.......O', '........O....OO', '........OO.OO..OO', '........O.O.O..O', '........O.O.O..O', '......OOO.OOOOO'],
  /** Off the ground. */
  tucked: ['........O', '.......O', '.......O...OOOO', '......O..OO....O', '.....O..OO.OO..OO', '.....OOOO.OOOOOO', '', ''],
  apart: ['........O', '........O', '.......O', '......O...OOOO', '...OOO..OO....OOO', '..O...OO......O..O', '..O.OO.........O..O', '..OO............OOOO'],
  passing: ['........O', '........O', '.......O', '........O', '.........OO...OOO', '..........O.O.O', '..........O.O.O', '........OOOOOO'],
  /** In the middle of a leap, one leg ahead and one behind. */
  flies: ['........O', '........O', '........O...OOOO', '......OOOOOO....OOO', '', '', '', ''],
  /** Its knees give way. */
  buckles: ['........O', '........O', '......OO', '....OO....OOOOO', '..OO...OOO.....OO', '..O.OOO..........O', 'OOO.O.........OOO.O', 'OOOOO.........OOOOO'],
} satisfies Record<string, Grid>

/** From the dot where the back ends, at row 2. */
const TAILS = {
  up: ['', '', '', '', '', '', '', '........O', '.......OO', '......O.O', '.....O..O', '........O', '.......O', '.....OO', '..OOO'],
  high: ['.......O', '......OO', '......OO', '.....O.O', '.....O..O', '.....O..O', '.....O..O', '.....O..O', '.....O..O', '.....O..O', '....O...O', '........O', '.......O', '.....OO', '..OOO'],
  level: ['', '', '', '', '', '', '', '', '', '', '....OO', '......OO', '........O', '....OOOO', '..OO'],
  /** Bent in two places. */
  kinked: ['', '....OOO', '....O.O', '....O..O', '.....O.O', '.....O..O', '....O...O', '...O...O', '...O...O', '....O...O', '....O...O', '........O', '.......O', '.....OO', '..OOO'],
  limp: ['', '', '', '', '', '', '', '', '', '', '....O', '.....O', '.....O', '......O', '.......O', '..O.....O', '...O....O', '....OOOO'],
} satisfies Record<string, Grid>

/** Tiny. From row 8 and the room before it. */
const ARMS = {
  rests: ['', '', '', '', '', '......OOO', '.....O...O', '......OOO'],
  half: ['', '', '', '', '.OO', '.O.OOO', '..O....OO', '...OOOOO'],
  out: ['', '', '', 'O', 'OOOOOOOO', 'O', '.OOOOOOO'],
  hangs: ['', '', '', '', '', '', '.......OO', '......O.O', '.....O.O', '.....OO.'],
} satisfies Record<string, Grid>

const EYES = {
  open: ['', '.EE', '.EE'],
  left: ['', 'EE', 'EE'],
  right: ['', '..EE', '..EE'],
  closed: ['', '', 'EEE'],
  smiling: ['', '.EE', 'E..E'],
  dazed: ['E.E', '.E.', 'E.E'],
  none: [''],
} satisfies Record<string, Grid>

type Parts = { head?: keyof typeof HEADS; body?: keyof typeof BODIES; tail?: keyof typeof TAILS; arm?: keyof typeof ARMS; eye?: keyof typeof EYES; nod?: number }
export function dino({ head = 'level', body = 'stands', tail = 'up', arm = 'rests', eye = 'none', nod = 0 }: Parts = {}): Grid {
  const parts = { head: solid(HEADS[head]), body: solid(BODIES[body]), tail: TAILS[tail], arm: solid(ARMS[arm]), eye: EYES[eye] }
  return layProps(Array<string>(HEIGHT).fill(EMPTY.repeat(WIDTH)), parts, [
    ['body', SIDE, 12],
    // Off the ground it is a row higher, to leave room for what passes beneath.
    ['tail', SIDE + 15, body === 'flies' ? 1 : 2],
    ['head', SIDE, nod],
    ['arm', 0, 8],
    ['eye', SIDE + 8, 4 + nod],
  ])
}

const rowsOf = (grid: Grid): HalfRows => Object.fromEntries(grid.map((row, y) => [y, row.slice(0, WIDTH - SIDE)]))
/** Without the room before its nose, which not every pose may reach into. */
const within = (grid: Grid): Grid => grid.map(row => row.slice(SIDE, WIDTH - SIDE))

export const DINO = within(dino())
export const FLICKED = once(() => rowsOf(within(dino({ tail: 'high' }))))
export const BEATEN = once(() => rowsOf(within(dino({ head: 'dented', body: 'buckles', tail: 'kinked', arm: 'hangs' }))))
export const DROOP = once(() => rowsOf(within(dino({ tail: 'limp', arm: 'hangs' }))))

/** Held up in the room before its nose, and pulled out longer. */
const AERIALS = {
  none: [''],
  short: [...Array<string>(7).fill(''), 'VV', 'V', 'V', 'V'],
  middle: [...Array<string>(4).fill(''), 'VV', ...Array<string>(6).fill('V')],
  long: ['VV', 'VV', ...Array<string>(9).fill('V')],
} satisfies Record<string, Grid>
/** A bar or none, in the air over its tail. */
const METERS = {
  none: [''],
  empty: ['', '', '', '', '', '', '', '.D.D'],
  bar: ['', '', '', 'WW', 'WW', 'WW', 'WW', 'WW.D'],
} satisfies Record<string, Grid>

type Act = Omit<Parts, 'eye' | 'nod'> & { aerial?: keyof typeof AERIALS; meter?: keyof typeof METERS }
const act = ({ aerial = 'none', meter = 'none', ...parts }: Act, eyes: Gaze, ms: number) => ({
  left: rowsOf(layProps(dino(parts), { aerial: AERIALS[aerial], meter: METERS[meter] }, [['aerial', 0, 0], ['meter', SIDE + 20, 0]])),
  eyes,
  ms,
})
const UP = { head: 'up', arm: 'out', aerial: 'long' } as const
const HOLDS = { head: 'puffed', arm: 'out', aerial: 'long' } as const

/** Puts up its aerial and hops for a signal. One bar comes, and not even holding its breath can keep it. */
export const SIGNATURE = once(() => [
  act({ tail: 'level' }, 'left', 160),
  act({ head: 'half', arm: 'half', tail: 'up' }, 'left', 100),
  act({ head: 'up', arm: 'half', tail: 'high' }, 'left', 240),
  act({ ...UP, aerial: 'short', tail: 'high' }, 'open', 100),
  act({ ...UP, aerial: 'middle' }, 'open', 80),
  act({ ...UP, body: 'tiptoe', tail: 'level' }, 'left', 160),
  act({ ...UP, body: 'tucked', tail: 'up' }, 'open', 120),
  act({ ...UP, body: 'stands', tail: 'high' }, 'closed', 80),
  act({ ...UP, body: 'tucked', tail: 'level', meter: 'empty' }, 'open', 120),
  act({ ...UP, body: 'tiptoe', tail: 'up', meter: 'empty' }, 'right', 200),
  act({ ...UP, head: 'half', body: 'tiptoe', meter: 'bar' }, 'right', 240),
  act({ ...HOLDS, meter: 'bar' }, 'right', 160),
  act({ ...HOLDS, body: 'tiptoe', tail: 'level', meter: 'bar' }, 'closed', 120),
  act({ ...HOLDS, body: 'tiptoe', tail: 'up', meter: 'bar' }, 'closed', 120),
  act({ ...HOLDS, tail: 'level', meter: 'bar' }, 'right', 280),
  act({ ...HOLDS, meter: 'empty' }, 'right', 80),
  act({ ...HOLDS, tail: 'level', meter: 'bar' }, 'right', 80),
  act({ head: 'gapes', arm: 'out', aerial: 'middle', tail: 'level', meter: 'empty' }, 'right', 320),
  act({ arm: 'half', aerial: 'none', tail: 'level' }, 'open', 120),
  act({ head: 'sunk', arm: 'hangs', tail: 'limp' }, 'closed', 400),
  // It comes back, for nobody.
  act({ head: 'sunk', arm: 'hangs', tail: 'limp', meter: 'bar' }, 'closed', 200),
  act({ tail: 'limp', arm: 'hangs', meter: 'empty' }, 'right', 260),
  act({ head: 'sunk', arm: 'hangs', tail: 'level' }, 'left', 280),
] as const)

/** Flat on the ground, twelve rows high. */
const DUCKS = {
  scurries: [
    '....OOOOO...................',
    '...O.....OOOOO..............',
    '..O..........OOS............',
    '.O.O..........OSS...........',
    '.O.............O............',
    '.O..............O.S.........',
    '.O...............OSS........',
    '.OO...............OO....OO..',
    '..OOOOOOO...........OOOO..O.',
    '..O.....O.................O.',
    '...OOOOOOO...OOO.....OOOOO..',
    '.....OOOOOOOO..OOOOOOO......',
  ],
  scurriesMore: [
    '............................',
    '....OOOOO...................',
    '...O.....OOOOO..............',
    '..O..........OOS............',
    '.O.O..........OSS...........',
    '.O.............O..S.........',
    '.O..............OOSS........',
    '.O.................OO.......',
    '.OOOOOOOO............OOOOO..',
    '..O.....O.................O.',
    '...OOOOOOOOO..OOOOO..OOOOO..',
    '........OOO.OOO..OOOOO......',
  ],
  /** Its head up again, and its tail with it: four rows higher. */
  perks: [
    '....OOOOO...................',
    '...O.....OOOOO..............',
    '..O..........OOS............',
    '.O.O..........OSS...........',
    '.O.............O...........O',
    '.O.............O.S........OO',
    '.O..............OSS.......OO',
    '.OO.............O........O.O',
    '..OOOOOOO........OSS.....O.O',
    '..O.....O.........OSSS..O..O',
    '...OOOOOO...........OOOO...O',
    '........O.................O.',
    '........O................O..',
    '....OOOO......OOOO....OOO...',
    '...O..OOOOOOOO....OOOO......',
    '...OOOOOOOOOOOOOOOOOO.......',
  ],
} satisfies Record<string, Grid>
const duck = (pose: keyof typeof DUCKS, eye: keyof typeof EYES): Grid =>
  layProps(solid(DUCKS[pose]), { eye: EYES[eye] }, [['eye', 7, pose === 'scurriesMore' ? 5 : 4]])

/** Head over heels. */
const BALL: Grid = [
  '......OOOOOOO.......',
  '....OO.......OO.....',
  '...O...........OS...',
  '..O.............OSS.',
  '.O..............O...',
  'O.....E.E........OSS',
  'O......E.........OSS',
  'O.....E.E.........O.',
  'OO................O.',
  '..OOOOOO..........O.',
  '..O....O.........OSS',
  '...OOOOO..........SS',
  '.O......O........O..',
  '.O..OOO..O....OOOO..',
  '..O...O..O...O...O..',
  '...O.OO..O..O...O...',
  '....OO..O...O..O....',
  '......OOOOOOOOO.....',
  '....................',
  '....................',
]
/** A quarter of a turn, as it rolls to the right. */
const rolled = (grid: Grid): Grid => [...grid[0]!].map((_, x) => grid.map(row => row[x]).reverse().join(''))
const [OVER, BACK, UNDER] = [rolled(BALL), rolled(rolled(BALL)), rolled(rolled(rolled(BALL)))]

const PEAR: Grid = ['.GG..GG.', 'G..GG..G', 'G..GG..G', '.GG..GG.', '..GGGG..', '..G..G..', '..G..G..', '..GGGG..']
const COLUMN: Grid = ['...GGG..', '..GG.GG.', 'G.G...G.', 'GGG.G.GG', 'G.G...GG', '..G.G.G.', '..G...G.', '..GGGGG.']

/** The floor, a character row high, a bit further to the right with each beat. */
const ground = (beat: number): Grid => {
  const [pebbles, floor] = ['....DD........D...', 'DDDDDDDDDD..DDDD..'].map(row => row.repeat(3).slice(18 - ((beat * 4) % 18), 46 - ((beat * 4) % 18)))
  return ['', '', pebbles!, floor!]
}
const GROUNDS = { ground0: ground(0), ground1: ground(1), ground2: ground(2), ground3: ground(3) }

const CACTI = { pear: PEAR, pearLeft: rolled(rolled(rolled(PEAR))), pearOver: [...PEAR].reverse(), pearRight: rolled(PEAR), column: COLUMN } satisfies Special['props']

const SIGNAL: Grid = ['.........WW', '.........WW', '......WW.WW', '......WW.WW', '...WW.WW.WW', '...WW.WW.WW', 'WW.WW.WW.WW', 'WW.WW.WW.WW']
export const POSES = once(() => ({
  looks: dino({ eye: 'left', tail: 'level' }),
  gasps: dino({ head: 'gapes', eye: 'left', tail: 'high', body: 'tiptoe' }),
  runs: dino({ eye: 'left', body: 'apart', tail: 'level' }),
  runsOn: dino({ eye: 'left', body: 'passing', tail: 'high' }),
  leaps: dino({ head: 'half', eye: 'open', body: 'flies', tail: 'level' }),
  sails: dino({ eye: 'left', body: 'flies', tail: 'high' }),
  flat: duck('scurries', 'left'),
  flatter: duck('scurriesMore', 'closed'),
  peeks: dino({ head: 'half', eye: 'right', body: 'passing' }),
  soars: dino({ head: 'up', eye: 'open', arm: 'out', body: 'flies', tail: 'high' }),
  glad: dino({ head: 'gapes', eye: 'smiling', arm: 'out', body: 'flies', tail: 'level' }),
  struts: dino({ head: 'up', eye: 'smiling', arm: 'half', body: 'apart', tail: 'high' }),
  strutsOn: dino({ head: 'up', eye: 'smiling', arm: 'out', body: 'passing', tail: 'level' }),
  trips: dino({ head: 'gapes', eye: 'open', arm: 'out', body: 'flies', tail: 'high' }),
  ballOver: solid(OVER),
  ballBack: solid(BACK),
  ballUnder: solid(UNDER),
  lies: duck('scurries', 'dazed'),
  looksAway: duck('scurries', 'right'),
  waits: duck('scurriesMore', 'left'),
  perks: duck('perks', 'left'),
  turns: duck('perks', 'right'),
  sits: dino({ head: 'sunk', eye: 'closed', arm: 'hangs', tail: 'limp', nod: 4 }),
  rises: dino({ head: 'half', eye: 'right', arm: 'hangs', tail: 'limp' }),
  holds: dino({ head: 'puffed', eye: 'left', arm: 'out', body: 'tiptoe' }),
} satisfies Special['props']))

export const props = once(() => ({
  ...GROUNDS,
  ...CACTI,
  ...POSES(),
  cloud: ['......WWWW........', '....WW....WWWW....', '..WW..........W...', '.W.............WW.', 'W................W', '.W....WW.....WWWW.', '..WWWW..WWWWW.....'],
  signal: SIGNAL,
  dust: ['', '..D...D.', 'D..DD..D', '.DD..DD.'],
} satisfies Special['props']))

type Name = keyof ReturnType<typeof props>
/** Counted over the whole frame, with the room on both its sides. */
export const at = (name: Name, x = 0, y = 4): Placed => [name, x - SIDE, y]
const shown = (ms: number, ...over: Placed[]) => ({ isGone: true, over, ms }) satisfies SceneStep
export const FLOORS = ['ground0', 'ground1', 'ground2', 'ground3'] as const
/** On ground that has run on since the step before. */
const onFloor = ({ over, ms }: ReturnType<typeof shown>, beat: number): SceneStep => shown(ms, at(FLOORS[beat % FLOORS.length]!, 0, 20), ...over)

const RUN = [
  shown(140, at('looks')),
  shown(100, at('looks')),
  shown(180, at('gasps')),
  shown(80, at('runsOn', 2)),
  shown(80, at('runs', 2)),
  shown(80, at('runsOn', 2)),
  shown(100, at('pear', -4, 16), at('flat', 0, 12)),
  shown(80, at('pear', -2, 16), at('leaps', 2, 4)),
  shown(100, at('pear', 8, 16), at('sails', 0, 0)),
  shown(80, at('pear', 16, 16), at('leaps', 0, 0)),
  shown(80, at('pear', 24, 16), at('flatter', 0, 12)),
  shown(80, at('cloud', -12), at('runs', 2)),
  ...[-4, 4, 10, 18].map((x, step) => shown(80, at('cloud', x), at(step % 2 === 0 ? 'flat' : 'flatter', 0, 12))),
  shown(100, at('cloud', 26), at('peeks')),
  // Two at once, and it begins to like it.
  shown(120, at('pear', -6, 16), at('flatter', 0, 12)),
  shown(80, at('pear', -2, 16), at('leaps', 2, 4)),
  shown(80, at('pear', 4, 16), at('column', -4, 16), at('soars', 0, 0)),
  shown(160, at('pear', 10, 16), at('column', 2, 16), at('glad', 0, 0)),
  shown(80, at('pear', 14, 16), at('column', 6, 16), at('soars', 0, 0)),
  shown(160, at('pear', 18, 16), at('column', 10, 16), at('glad', 0, 0)),
  shown(80, at('pear', 26, 16), at('column', 18, 16), at('leaps', 0, 0)),
  shown(80, at('column', 26, 16), at('flatter', 0, 12)),
  shown(100, at('struts', 2)),
  shown(100, at('strutsOn', 2)),
  shown(100, at('struts', 2)),
  shown(100, at('trips', 2, 4), at('pear', 0, 16)),
  shown(80, at('pearLeft', 0, 8), at('ballOver', 4, 2), at('dust', 4, 20)),
  shown(80, at('pearOver', 2, 2), at('ballBack', 8, 4), at('dust', 2, 20)),
  shown(80, at('pearRight', 6, -2), at('ballUnder', 6, 2), at('dust', 14, 20)),
].map(onFloor)
/** The floor stands still again. */
const LIES = [
  shown(80, at('pearLeft', 4, -4), at('lies', 0, 12), at('dust', 20, 8)),
  shown(80, at('pear', 4, 4), at('flatter', 0, 12)),
  shown(200, at('pear', 4, 4), at('lies', 0, 12)),
  // All it ever wished for, behind its back. It turns too late, both times.
  shown(200, at('pear', 4, 0), at('perks', 0, 8), at('signal', 16, 0)),
  shown(80, at('pear', 4, 4), at('looksAway', 0, 12)),
  shown(200, at('pear', 4, 4), at('waits', 0, 12), at('signal', 16, 0)),
  shown(240, at('pear', 4, 0), at('turns', 0, 8)),
  shown(160, at('pear', 4, 4), at('flatter', 0, 12)),
].map(step => onFloor(step, RUN.length))

/** The ground begins to run. It leaps, ducks, leaps two at once, and is almost glad. */
export const SPECIAL: Special = {
  palette: { D: '#6f7a86', G: '#58c45c', W: '#f4f7ff' },
  props,
  steps: () => [
    ...(RUN as [SceneStep, ...SceneStep[]]),
    ...LIES,
    shown(240, at('sits'), at('pear', 6, 0)),
    shown(80, at('rises'), at('pearRight', 20, 0)),
    { eyes: 'left', ms: 160 },
  ],
}
