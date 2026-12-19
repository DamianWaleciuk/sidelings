import { EMPTY } from '../../model/creature'
import { layProps } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

// A pose is put together from parts, on a canvas as wide as the frame: the dino with the room on both its sides.
const [WIDTH, HEIGHT, SIDE] = [28, 20, 2]

/** Nothing shows through it: what is between its first and its last dot is wiped out. */
const solid = (grid: Grid): Grid => grid.map(row => row.replace(/[^.].*[^.]/, inside => inside.replaceAll(EMPTY, ' ')))

/** All have the eye at the same dot, and a brow that is sad whatever the eye does. */
const HEADS = {
  level: [
    '.........OOOO...........',
    '.....OOOO....OO.........',
    '..OOO....OOO...O.SS.....',
    '.O..............OSS.....',
    'O.O.............O.......',
    'O...............O.SS....',
    'O................OSS....',
    'O................O......',
    'OOO..............O.SS...',
    'O..O..............OSS...',
    '.O.................O....',
    '..OOOOOO...........O....',
  ],
  /** Its nose in the air. */
  up: [
    '..OOO....OOOO...........',
    '.O...OOOO....OO.........',
    'O.O......OOO...O........',
    'O...............O.......',
    '.O..............O.......',
    '.OOOO...........O.......',
    '..O..O...........O......',
    '..O..............O......',
    '...O.............O.SS...',
    '....OOO...........OSS...',
    '.......O...........O....',
    '........O..........O....',
  ],
  /** On its way there, and back. */
  half: [
    '.........OOOO...........',
    '..OOOOOOO....OO.........',
    '.O.......OOO...O........',
    'O.O.............O.......',
    'O...............O.SS....',
    'O................OSS....',
    'OOOO.............O......',
    'O...O............O......',
    '.O................O.SS..',
    '..OO..............OSS...',
    '....OOOO...........O....',
    '........O..........O....',
  ],
  /** Its chin on its chest. */
  sunk: [
    '.........OOOO...........',
    '......OOO....OO.........',
    '.....O...OOO...O.SS.....',
    '....O...........OSS.....',
    '...O............O.......',
    '..O.............O.SS....',
    '.O...............OSS....',
    'O................O......',
    'O.O..............O.SS...',
    'O.................OSS...',
    'O..................O....',
    'OOOO...............O....',
    'O...O...................',
    '.OO..OOO................',
  ],
  /** Holding its breath. */
  puffed: [
    '.........OOOO...........',
    '.....OOOO....OO.........',
    '..OOO....OOO...O........',
    '.O..............O.......',
    'O.O.............O.......',
    'O...............O.......',
    'O................O......',
    'O................O......',
    '.OOOOOO..........O.SS...',
    'O......OO.........OSS...',
    'O........O.........O....',
    'O........O.........O....',
    'O........O..............',
    '.OO....OO...............',
    '...OOOO.................',
  ],
  gapes: [
    '.........OOOO...........',
    '.....OOOO....OO.........',
    '..OOO....OOO...O.SS.....',
    '.O..............OSS.....',
    'O.O.............O.......',
    'O...............O.SS....',
    'O................OSS....',
    '.OOOOOO..........O......',
    '.......O.........O.SS...',
    '..OO..O...........OSS...',
    '.O..OO.............O....',
    '..O................O....',
    '...OOOOO................',
  ],
  /** Dented, with its crest in pieces. */
  dented: [
    '......OOO....OO.........',
    '...OOO...O..O..O........',
    '..O......OOO....O.......',
    '.O..............O.......',
    'O.O.............O..SS...',
    'O...............O..SS...',
    'O................O......',
    'O................O......',
    'OOO..............O......',
    'O..O..............OSS...',
    '.O.................OS...',
    '..OOOOOO...........O....',
  ],
} satisfies Record<string, Grid>

const NECK: Grid = ['........O..........O', '........O..........O', '........O............O', '........O.............O']
/** From the neck down to the feet, from row 10. */
const BODIES = {
  stands: [...NECK, '.......O.............O', '.......O.....OOO....O', '.......O....O...O..O', '.......O.O.O.....OO', '......O..O.O....O', '.....OOOOO.OOOOOOO'],
  tiptoe: [...NECK, '.......O.............O', '........O...........O', '........OOO..OO..OOO', '........O.O..O..O', '........O.O..O..O', '......OOOOO.OOOOO'],
  /** Off the ground. */
  tucked: ['........O..........O', '........O..........O', '........O............O', '.......O..............O', '.......O....OOOO.....O', '......O..OOO....O..OO', '.....O..OO..OO..OOO', '.....OOOO.OOOOOO', '', ''],
  apart: [...NECK, '.......O.............O', '.....OO.............O', '...OO....OOOOOO....O', '..O...OOO......OO...OO', '..O.OO...........OO..O', '..OO...............OOO'],
  passing: [...NECK, '.......O.............O', '.......O............O', '........OO........OO', '..........O.OO..OO', '..........O.O..O', '........OOOOOOOO'],
  /** In the middle of a leap, one leg ahead and one behind. */
  flies: ['........O..........O', '........O............O', '.......O............O', '....OOO...OOOOO...OO.OOO', '...O..OOOO.....OOO....OO', '...OO............OOOOO', '', '', '', ''],
  /** Its knees give way. */
  buckles: [...NECK, '......OO..............O', '....OO....OOOOOOO.....O', '..OO...OOO......OO...O', '..O.OOO..........O..O', 'OOO.O..........OOO.O', 'OOOOO..........OOOOO'],
} satisfies Record<string, Grid>

/** From the dot where the back ends, at row 4. */
const TAILS = {
  up: ['', '', '', '', '....O', '...OO', 'O..OO', '.OO.O', '...O'],
  high: ['....O', '...OO', '...OO', '..O.O', '..O.O', '.O..O', 'O...O', '....O', '...O'],
  level: ['', '', '', '', '', '', 'O', '.OOOO', '....O', '...O'],
  /** Bent in two places. */
  kinked: ['', '', '..OOO', '..O.O', '..O.', '.O..O', 'O...O', '....O', '...O'],
  limp: ['', '', '', '', '', '', 'O', '.O', '..O', '..O', '...O', '...O', '...O.', '....O', '.O..O', 'OOOOO'],
} satisfies Record<string, Grid>

/** Tiny. From row 8 and the room before it. */
const ARMS = {
  rests: ['', '', '', '', '', '.....OOOO', '....O', '.....OOOO'],
  half: ['', '', '', '.OO', '.O.OOO', '..O....OO', '...OOOOO'],
  out: ['', '', '', 'O', 'OOOOOOOO', 'O', '.OOOOOOO'],
  hangs: ['', '', '', '', '', '.......OO', '......O.O', '.....O.O', '.....OO.'],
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
function dino({ head = 'level', body = 'stands', tail = 'up', arm = 'rests', eye = 'none', nod = 0 }: Parts = {}): Grid {
  const parts = { head: solid(HEADS[head]), body: solid(BODIES[body]), tail: TAILS[tail], arm: solid(ARMS[arm]), eye: EYES[eye] }
  return layProps(Array<string>(HEIGHT).fill(EMPTY.repeat(WIDTH)), parts, [
    ['body', SIDE, 10],
    ['tail', SIDE + 19, 4],
    ['head', SIDE, nod],
    ['arm', 0, 8],
    ['eye', SIDE + 8, 4 + nod],
  ])
}

const rowsOf = (grid: Grid): HalfRows => Object.fromEntries(grid.map((row, y) => [y, row.slice(0, WIDTH - SIDE)]))
/** Without the room before its nose, which not every pose may reach into. */
const within = (grid: Grid): Grid => grid.map(row => row.slice(SIDE, WIDTH - SIDE))

export const DINO = within(dino())
export const FLICKED = rowsOf(within(dino({ tail: 'high' })))
export const BEATEN = rowsOf(within(dino({ head: 'dented', body: 'buckles', tail: 'kinked', arm: 'hangs' })))
export const DROOP = rowsOf(within(dino({ tail: 'limp', arm: 'hangs' })))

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
export const SIGNATURE = [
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
  act({ head: 'sunk', tail: 'level' }, 'left', 280),
] as const

/** Flat on the ground, twelve rows high. */
const DUCKS = {
  scurries: [
    '....OOOOOOO.................',
    '..OO.......OO...............',
    '.O.....OO....O..SS..........',
    'O.O......OO...O.SSS.SS......',
    'O..............OOO..SSS.....',
    'O.................OOOO.SS...',
    'OOO...................OOSSO.',
    'O..O....................OOOO',
    '.O....................OO....',
    '..OOOOOOOO......OOO.OO......',
    '....OO...O.OOO.O...O.O......',
    '...OOOO...OO..OOOO..OOO.....',
  ],
  scurriesMore: [
    '............................',
    '....OOOOOOO.................',
    '..OO.......OO...............',
    '.O.....OO....O..SS..SS......',
    'O.O......OO...O.SSS.SSS.....',
    'O..............OOO.....SSOO.',
    'O.................OOOO.SS.O.',
    'OOO...................OOOO..',
    'O..O..................O.....',
    '.OOOOOOOOO.........OOO......',
    '.........OOOO..OOOOO.OO.....',
    '.......OOO...OOO......OO....',
  ],
} satisfies Record<string, Grid>
const duck = (pose: keyof typeof DUCKS, eye: keyof typeof EYES): Grid =>
  layProps(solid(DUCKS[pose]), { eye: EYES[eye] }, [['eye', 7, pose === 'scurries' ? 4 : 5]])

/** Head over heels. */
const BALL: Grid = [
  '......OOOOOOO.......',
  '....OO.......OO.....',
  '..OO...OO......O.S..',
  '.O.......OO.....OSS.',
  '.O..............O...',
  'O.....E.E........OSS',
  'O......E.........OSS',
  'O.....E.E.........O.',
  'O.................O.',
  'OOO...............O.',
  'O..O.........OO...O.',
  'O...........O..O..O.',
  '.O.........O....O.O.',
  '.OOOOO....O.....OO..',
  '..OO..O..O......O...',
  '...O...OO..OOOOO....',
  '....OO....O...O.....',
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
export const POSES = {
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
  sits: dino({ head: 'sunk', eye: 'closed', arm: 'hangs', tail: 'limp', nod: 4 }),
  rises: dino({ head: 'half', eye: 'right', arm: 'hangs', tail: 'limp' }),
  holds: dino({ head: 'puffed', eye: 'left', arm: 'out', body: 'tiptoe' }),
} satisfies Special['props']

const props = {
  ...GROUNDS,
  ...CACTI,
  ...POSES,
  cloud: ['......WWWW........', '....WW....WWW.....', '..WW.........WW...', '.W.............WW.', 'W................W', 'W................W', '.WWWWWWWWWWWWWWWW.'],
  signal: SIGNAL,
  dust: ['', '..D...D.', 'D..DD..D', '.DD..DD.'],
} satisfies Special['props']

type Name = keyof typeof props
/** Counted over the whole frame, with the room on both its sides. */
export const at = (name: Name, x = 0, y = 4): Placed => [name, x - SIDE, y]
const shown = (ms: number, ...over: Placed[]) => ({ isGone: true, over, ms }) satisfies SceneStep
const FLOORS = ['ground0', 'ground1', 'ground2', 'ground3'] as const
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
  shown(80, at('pearLeft', 12, -4), at('lies', 0, 12), at('dust', 20, 8)),
  shown(80, at('pear', 12, 4), at('flatter', 0, 12)),
  shown(200, at('pear', 12, 4), at('lies', 0, 12)),
  // All it ever wished for, behind its back.
  shown(200, at('pear', 12, 4), at('looksAway', 0, 12), at('signal', 0, 0)),
  shown(80, at('pear', 12, 4), at('looksAway', 0, 12)),
  shown(200, at('pear', 12, 4), at('looksAway', 0, 12), at('signal', 0, 0)),
  shown(240, at('pear', 12, 4), at('flat', 0, 12)),
  shown(160, at('pear', 12, 4), at('flatter', 0, 12)),
].map(step => onFloor(step, RUN.length))

/** The ground begins to run. It leaps, ducks, leaps two at once, and is almost glad. */
export const SPECIAL: Special = {
  palette: { D: '#6f7a86', G: '#58c45c', W: '#f4f7ff' },
  props,
  steps: [
    ...(RUN as [SceneStep, ...SceneStep[]]),
    ...LIES,
    shown(240, at('sits'), at('pear', 8, 0)),
    shown(80, at('rises'), at('pearRight', 20, 0)),
    { eyes: 'left', ms: 160 },
  ],
}
