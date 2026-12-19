import { EMPTY } from '../../model/creature'
import { layProps } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

// A pose is put together from parts, on a canvas as large as the frame: the head with the room on both its sides, and the rows over it.
const [WIDTH, HEIGHT, SIDE, TOP] = [28, 24, 2, 4]

/** Nothing shows through it: what is between its first and its last dot is wiped out. */
const solid = (grid: Grid): Grid => grid.map(row => row.replace(/[^.].*[^.]/, inside => inside.replaceAll(EMPTY, ' ')))
const reversed = (grid: Grid): Grid => grid.map(row => [...row].reverse().join(''))

/** With the side of the face, and the ear. */
const HAIRS = {
  combed: [
    '......OOOOOOOOOO........',
    '....OOOOHHHHHHOOOOO.....',
    '...OOOOOHHHHHHHHOOOOO...',
    '..OOOOOOOOHHHHHHOOOOOOO.',
    '..OO......OOOOOOHHHHOOO.',
    '.OO..........OOOHHHHOOOO',
    '.O.............OHHHHOOOO',
    '.O.............OOOOOOOOO',
    '...............OO..OOOOO',
    '...............O.O.OOOO.',
    '...............O.O.OOOO.',
    '...............OO..OOO..',
    '...............O...OO...',
  ],
  /** A wave higher in front, and longer behind. */
  swept: [
    '..OOOOOOOO..............',
    '.OOOOOOOHHOOOOOOO.......',
    '.OOOOOHHHHHHHHOOOOOO....',
    '..OOOOOOHHHHHHHHOOOOOO..',
    '...OO.....OOOOOOHHHHOOOO',
    '.OO..........OOOHHHHOO.O',
    '.O.............OHHHHOOOO',
    '.O.............OOOOOOO.O',
    '...............OO..OOOOO',
    '...............O.O.OO.O.',
    '...............O.O.OOOO.',
    '...............OO...OO..',
    '...............O........',
  ],
  /** Pressed down, as by a thumb. */
  pressed: [
    '........................',
    '........................',
    '........................',
    '.....OOOOOOOOOOOOOO.....',
    '..OOOOOOOOOOOOOOHHHHOOO.',
    '.OO..........OOOHHHHOOOO',
    '.O.............OHHHHOOOO',
    '.O.............OOOOOOOOO',
    '...............OO..OOOOO',
    '...............O.O.OOOOO',
    '...............O.O.OOOOO',
    '...............OO..OOOO.',
    '...............O...OOO..',
  ],
  blown: [
    '........OOOOOO....OO....',
    '.....OOOHHHHHHOOOOO..OOO',
    '...OOOOOHHHHHHHHOOOOOO..',
    '..OOOOOOOOHHHHHHOOO..OOO',
    '..OO......OOOOOOHHHHOO..',
    '.OO..........OOOHHHHOOOO',
    '.O.............OHHHHO...',
    '.O.............OOOOOOOOO',
    '...............OO...OO..',
    '...............O.O....OO',
    '...............O.O......',
    '...............OO.......',
    '...............O........',
  ],
  /** Over its forehead, in strands. */
  limp: [
    '........................',
    '......OOOOOOOOOO........',
    '....OOOOHHHHHHOOOOO.....',
    '..OOOOOOHHHHHHHHOOOOO...',
    '.OOO.OO.OO.OO.OOHHHHOOO.',
    '.OO..O..OO..O..OHHHHOOOO',
    '.O...O...O..O..OHHHHOOOO',
    '.O.............OOOOOOOOO',
    '...............OO..O.OOO',
    '...............O.O.O.OO.',
    '...............O.O.O.O..',
    '...............OO..O.O..',
    '...............O.....O..',
  ],
  /** On end. */
  shocked: [
    '.O...O...O...O...O......',
    '.OO..OO..OO..OO..OO..O..',
    '..OO.OOO.OOO.OO.OOO.OO..',
    '..OOOOOOOOOOOOOOOOOOO..O',
    '..OO......OOOOOOHHHHOOO.',
    '.OO..........OOOHHHHOO..',
    '.O.............OHHHHOOOO',
    '.O.............OOOOOOO..',
    '...............OO..OOOO.',
    '...............O.O.OO.OO',
    '...............O.O.OOO..',
    '...............OO..O.OO.',
    '...............O........',
  ],
} satisfies Record<string, Grid>

/** The nose, the mouth, the jaw and the neck, from row 8 and the room before it. */
const JAWS = {
  level: [
    '...O.....OO......O........',
    '...O.....OO......O........',
    '...O....OOOO.....O........',
    '..O..............O........',
    '..O.....MMMM.....OO.......',
    '..O..............O.O......',
    '..O..............O.O......',
    '..O..............O.O......',
    '..OOO...........OO.O......',
    '....OO...OO...OOO..O......',
    '.....O...OO...O....OO.....',
    '.....OOOOOOOOOO.....OOO...',
  ],
  /** Set: the corners stand out. */
  sharp: [
    '...O.....OO......O........',
    '...O.....OO......O........',
    '...O....OOOO.....O........',
    '..O..............O........',
    '..O.....MMMM......O.......',
    '.O................O.......',
    '.O......MMMM.......O......',
    'OO.................O......',
    'OOO...............OO......',
    '..OOO....OO....OOO.O......',
    '....OO...OO...OO...OO.....',
    '.....OOOOOOOOOO.....OOO...',
  ],
  /** An anvil. */
  anvil: [
    '...O.....OO......O........',
    '...O.....OO......O........',
    '...O....OOOO.....O........',
    '...O.............O........',
    '..O.....MMMM......O.......',
    '.O.................OO.....',
    'O.......MMMM.........OO...',
    'OOOO...............OOOO...',
    '...OO.............OO......',
    '....O....OO.......O.......',
    '....O....OO.......O.......',
    '....OOOOOOOOOOOOOOO.......',
  ],
  gapes: [
    '...O.....OO......O........',
    '...O.....OO......O........',
    '...O....OOOO.....O........',
    '..O..............O........',
    '..O.....MMMM.....O........',
    '..O.....M..M.....O.O......',
    '..O.....M..M.....O.O......',
    '..O.....MMMM.....O.O......',
    '...O............O..O......',
    '...OO..........OO..O......',
    '....OO...OO...OO...OO.....',
    '.....OOOOOOOOOO.....OOO...',
  ],
  /** One corner of the mouth up. */
  smirk: [
    '...O.....OO......O........',
    '...O.....OO......O........',
    '...O....OOOO.....O........',
    '..O..............O........',
    '..O........M.....O........',
    '..O.....MMMM.....O.O......',
    '..O.....MM.......O.O......',
    '..O..............O.O......',
    '..OO............OO.O......',
    '...OOO...OO...OOO..O......',
    '.....OO..OO..OO.O..OO.....',
    '......OOOOOOOO..O...OOO...',
  ],
  /** Knocked to one side. The mouth is the builder's. */
  crooked: [
    '...O.....OO......O........',
    '...O.....OO......O........',
    '...O....OOOO.....O........',
    '..O..............O........',
    '..O...............O.......',
    '...OO..............OO.....',
    '....O...............O.....',
    '...O.................O....',
    '...O.................O....',
    '....OOO.......OO...OOO....',
    '......OO......OO...O.O....',
    '.......OOOOOOOOOOOOO..OO..',
  ],
} satisfies Record<string, Grid>

const BROWS = {
  level: ['OOOOOO', 'OOOOOO'],
  worriedLeft: ['...OOO', '.OOOO.', 'OO....'],
  worriedRight: ['OOO...', '.OOOO.', '....OO'],
  none: [''],
} satisfies Record<string, Grid>

/** For where the recipe draws none. From the dot left of the eye, and a row above it. */
const EYES = {
  open: ['', '.EE', '.EE'],
  left: ['', 'EE', 'EE'],
  right: ['', '..EE', '..EE'],
  closed: ['', '', 'EEE'],
  smiling: ['', '.EE', 'E..E'],
  narrow: ['', 'EEE'],
  none: [''],
} satisfies Record<string, Grid>
type Eye = keyof typeof EYES

const onCanvas = (parts: Special['props'], placed: readonly Placed[]): Grid =>
  layProps(Array<string>(HEIGHT).fill(EMPTY.repeat(WIDTH)), parts, placed.map(([name, x, y]): Placed => [name, x, y + TOP]))

type Front = { hair?: keyof typeof HAIRS; jaw?: keyof typeof JAWS; eyes?: Eye; isWorried?: boolean; brows?: readonly [number, number] }
/** Both brows have a row of their own, and may go up over the hair. */
function front({ hair = 'combed', jaw = 'level', eyes = 'none', isWorried = false, brows: [near, other] = [6, 6] }: Front = {}): Grid {
  const parts = {
    hair: solid(HAIRS[hair]), jaw: solid(JAWS[jaw]), eye: EYES[eyes],
    near: BROWS[isWorried ? 'worriedLeft' : 'level'], other: BROWS[isWorried ? 'worriedRight' : 'level'], clear: Array<string>(4).fill(' '.repeat(8)),
  }
  return onCanvas(parts, [
    ['jaw', 0, 8], ['hair', SIDE, 0],
    ...(near < 5 ? [['clear', SIDE, near - 1] as const] : []),
    ...(other < 5 ? [['clear', SIDE + 8, other - 1] as const] : []),
    ['near', SIDE + 1, near], ['other', SIDE + 9, other],
    ['eye', SIDE + 2, 7], ['eye', SIDE + 9, 7],
  ])
}

const WAVES = {
  combed: [
    '.....OOOOOOOO.........',
    '...OOOHHHHOOOOOO......',
    '..OOOOHHHHHHHHOOOO....',
    '..OOOOOOOOHHHHHHOOO...',
    '..OO.....OOOOOHHHHOOO.',
    '..O.........OOHHHHOOO.',
    '..O..........OOOOOOOO.',
    '..O.........OOOOOOOOO.',
    '............OO..OOOO..',
    '............O.O.OOO...',
    '............O.O.OO....',
    '............OO..O.....',
  ],
  wind: [
    '......OOOOOOO...OO......',
    '...OOOHHHHOOOOOOO..OOO..',
    '..OOOOHHHHHHHHOOOOOO....',
    '..OOOOOOOOHHHHHHOO..OOOO',
    '..OO.....OOOOOHHHHOOO...',
    '..O.........OOHHHHO..OOO',
    '..O..........OOOOOOOOO..',
    '..O.........OOOO.OO.....',
    '............OO.OO..OOO..',
    '............O.O..OO.....',
    '............O.O.........',
    '............OO..O.......',
  ],
  gust: [
    '........................',
    '....OOOOOOOOO.....OOO...',
    '..OOOOHHHHOOOOOOOOO..OO.',
    '..OOOOHHHHHHHHOOO..OO...',
    '..OOOOOOOHHHHHHHHHOO.OOO',
    '..O.......OOOOHHHHOOOO..',
    '..O..........OOOO..OOOOO',
    '..O.........OO.OOOOO....',
    '............OO...OO.OO..',
    '............O.O....O..O.',
    '............O.O.........',
    '............OO..O.......',
  ],
  /** Strained: as high as it goes. */
  tall: [
    '....OOOOOO..............',
    '...OOOOOOOOO............',
    '..OOOHHHHOOOO...........',
    '..OOOHHHHOOOOO..........',
    '..OOOOHHHHOOOOO.........',
    '..OOOOHHHHHHHHOOOO......',
    '..OOOOOOOOHHHHHHOOO.....',
    '..OO.....OOOOOHHHHOOO...',
    '..O.........OOHHHHOOO...',
    '..O.........OOOOOOOOO...',
    '..O..........OOOOOOOO...',
    '..O.........OOOOOOOO....',
    '............OO..OOOO....',
    '............O.O.OOO.....',
    '............O.O.OO......',
    '............OO..O.......',
  ],
} satisfies Record<string, Grid>

/** From the side, from row 8: the nose, the lips, the jaw and the neck. */
const CHINS = {
  level: [
    '..O............',
    '..O.............',
    '.O..............',
    'O...............O',
    'OOO.............O',
    '..MMMM..........O',
    '...O............O',
    '..MMMM.........O',
    '..O...........OO',
    '.O..........OO.O',
    '.O.......OOOO...O',
    '..OOOOOOOO.......OO',
  ],
  /** Chin forward. */
  juts: [
    '..O............',
    '..O.............',
    '.O..............',
    'O...............O',
    'OOO.............O',
    '..MMMM..........O',
    '...O............OO',
    '..MMMM...........O',
    '.O.............OOO',
    'O...........OOO.O',
    'O........OOOO...O',
    '.OOOOOOOOO.......OO',
  ],
  gapes: [
    '..O............',
    '..O.............',
    '.O..............',
    'O...............O',
    'OOO.............O',
    '..MMMM..........O',
    '.....M..........O',
    '..MMMM.........O',
    '...O..........OO',
    '..O.........OO.O',
    '..O......OOOO...O',
    '...OOOOOOO.......OO',
  ],
} satisfies Record<string, Grid>

type Side = { hair?: keyof typeof WAVES; chin?: keyof typeof CHINS; eye?: Eye; brow?: number }
function profile({ hair = 'combed', chin = 'level', eye = 'left', brow = 6 }: Side = {}): Grid {
  const parts = { hair: solid(WAVES[hair]), chin: solid(CHINS[chin]), eye: EYES[eye], brow: ['OOOOOOOO', 'OOOOOOOO'], clear: Array<string>(4).fill(' '.repeat(10)) }
  return onCanvas(parts, [
    ['chin', SIDE, 8], ['hair', SIDE, hair === 'tall' ? -4 : 0],
    ...(brow < 5 ? [['clear', SIDE - 1, brow - 1] as const] : []),
    ['brow', SIDE, brow], ['eye', SIDE + 3, 7],
  ])
}

const BACK: Grid = [
  '', '', '', '',
  '.......OOOOOOOOOOOO',
  '.....OOOOHHHHHHOOOOOO',
  '....OOOOOHHHHHHHHOOOOO',
  '...OOOOOOOOHHHHHHHHOOOO',
  '...OOOOOOOOOOOOHHHHOOOO',
  '...OOOOOOOOOOOOOOOOOOOO',
  '...OOOOOOOOOOOOOOOOOOOO',
  '.OOOOOOOOOOOOOOOOOOOOOOOO',
  '.O.OOOOOOOOOOOOOOOOOOOO.O',
  '.O.OOOOOOOOOOOOOOOOOOOO.O',
  '.OO.OOOOOOOOOOOOOOOOOO.OO',
  '..OO.OOOOOOOOOOOOOOOO.OO',
  '....O.OOO.OOOOOO.OOO.O',
  '....O..O...OOOO...O..O',
  '.....O......OO......O',
  '......OO..........OO',
  '.......O..........O',
  '.......O..........O',
  '.....OOO..........OOO',
  '...OOO..............OOO',
]
/** So near that nothing but the stare fits in. */
const stare = (lid: Grid): Grid => [
  'OOOOOOOOOO........OOOOOOOOOO',
  'OOOOOOOOOOOO....OOOOOOOOOOOO',
  'OOOOOOOOOOOOO..OOOOOOOOOOOOO',
  '..OOOOOOOOOOO..OOOOOOOOOOO..',
  ...lid,
  '............O..O............',
  '............O..O............',
  '...........OO..OO...........',
  '...........O....O...........',
]
const CLOSE = {
  wide: stare(['....EEEEEE........EEEEEE....', '....EEEEEE........EEEEEE....', '....EEEEEE........EEEEEE....', '....EEEEEE........EEEEEE....']),
  narrow: stare(['............................', '....EEEEEE........EEEEEE....', '....EEEEEE........EEEEEE....', '............................']),
}

const rowsOf = (grid: Grid): HalfRows => Object.fromEntries(grid.slice(TOP).map((row, y) => [y, row.slice(0, WIDTH - SIDE)]))
/** Without the room on its sides, which not every pose may reach into. */
const within = (grid: Grid): Grid => grid.slice(TOP).map(row => row.slice(SIDE, WIDTH - SIDE))

const ownRows = (grid: Grid): HalfRows => Object.fromEntries(within(grid).entries())

export const HEAD = within(front())
export const RAISED = ownRows(front({ brows: [5, 4] }))
export const DROOP = ownRows(front({ hair: 'limp', isWorried: true, brows: [5, 5] }))
export const BEATEN = ownRows(front({ hair: 'shocked', jaw: 'crooked', brows: [6, 4] }))

/** On the corner of the jaw; the last ones take in half of the frame, but for the eyes. */
const GLINTS = {
  small: ['    ', ' W  ', 'WWW ', ' W  '],
  large: ['   WW   ', '   WW   ', '  WWWW  ', 'WWWWWWWW', 'WWWWWWWW', '  WWWW  ', '   WW   ', '   WW   '],
  flare: [
    ' W  ', ' W  ', ' W  ', ' W  ', ' WW ', ' WW ', ' WW ', 'WWWW',
    'WWWWW       ', 'WWWWWWWW    ', 'WWWWWWWWWWWWWWWW', 'WWWWWWWWWWWWWWWWWWWWWWWW', 'WWWWWWWWWWWWWWWW', 'WWWWWWWW    ', 'WWWWW       ', ' WW         ',
  ],
  flareMore: [
    '    ', '    ', '    ', '    ', ' W  ', ' WW ', ' WW ', 'WWWW',
    'WWWWW    WW ', 'WWWWWW  WW  ', 'WWWWWWWWW   ', 'WWWWWWWWWWWWWWWW', 'WWWWWWWWW   ', 'WWWWWW  WW  ', 'WWWWW    WW ', ' WW       WW',
  ],
  moustache: ['            ', ' OOOOO OOOOO', 'OOOOOO OOOOO', 'OO        OO'],
} satisfies Special['props']
type Act = Omit<Front, 'eyes'> & { glint?: keyof typeof GLINTS }
const PLACES = { small: [0, 16], large: [-2, 16], flare: [0, 8], flareMore: [0, 8], moustache: [SIDE + 2, 16] } as const
const act = ({ glint, ...parts }: Act, eyes: Gaze, ms: number) => ({
  left: rowsOf(glint === undefined ? front(parts) : layProps(front(parts), GLINTS, [[glint, ...PLACES[glint]]])),
  eyes,
  ms,
})
/** Below the frame: that brow is elsewhere. */
const AWAY = HEIGHT
const POSE = { hair: 'pressed', brows: [6, 0] } as const

/** One eyebrow goes up until it leaves the head, the jaw shines, and the shine is too much for it. The eyebrow comes down somewhere else. */
export const SIGNATURE = [
  act({ brows: [6, 6] }, 'left', 160),
  act({ brows: [7, 4] }, 'left', 100),
  act({ brows: [7, 2] }, 'left', 100),
  act(POSE, 'left', 240),
  act({ ...POSE, jaw: 'sharp' }, 'open', 120),
  act({ ...POSE, jaw: 'anvil' }, 'open', 200),
  act({ ...POSE, jaw: 'anvil', glint: 'small' }, 'open', 80),
  act({ ...POSE, jaw: 'anvil', glint: 'large' }, 'smiling', 240),
  act({ ...POSE, jaw: 'anvil', glint: 'flare' }, 'left', 100),
  act({ hair: 'blown', jaw: 'gapes', brows: [3, 0], glint: 'flareMore' }, 'closed', 100),
  act({ hair: 'shocked', jaw: 'gapes', brows: [4, 0], glint: 'flare' }, 'closed', 100),
  act({ hair: 'blown', jaw: 'gapes', brows: [6, 2] }, 'closed', 160),
  act({ hair: 'shocked', jaw: 'gapes', brows: [6, 5] }, 'closed', 80),
  // The other eyebrow has landed, under the nose.
  act({ hair: 'swept', brows: [6, AWAY], glint: 'moustache' }, 'closed', 160),
  act({ hair: 'swept', brows: [6, AWAY], glint: 'moustache' }, 'open', 240),
  act({ brows: [4, AWAY], glint: 'moustache' }, 'left', 280),
  act({ jaw: 'sharp', brows: [4, AWAY], glint: 'moustache' }, 'right', 240),
  act({ hair: 'pressed', jaw: 'gapes', brows: [6, 2] }, 'closed', 80),
  act({ hair: 'swept', brows: [6, 4] }, 'closed', 100),
  act({ hair: 'swept', jaw: 'smirk' }, 'left', 360),
  act({}, 'closed', 120),
  act({}, 'left', 200),
] as const

const keyed = (grid: Grid, keys: Readonly<Record<string, string>>): Grid => grid.map(row => [...row].map(key => keys[key] ?? key).join(''))
const IN_GLASS = { O: 'R', H: 'W' }
const [GLASS, TALL] = [12, 24]
/** A mirror as high as the frame, its edge on the right, and the other one in it, nose to nose with whoever looks. */
function mirror(side?: Side): Grid {
  const parts = { top: ['', 'G'.repeat(GLASS), 'G'.repeat(GLASS)], edge: ['', ...Array<string>(TALL - 1).fill('GG')], other: side ? keyed(solid(reversed(profile(side))), IN_GLASS) : [''] }
  return layProps(Array<string>(TALL).fill(EMPTY.repeat(GLASS + 2)), parts, [['top', 0, 0], ['other', GLASS + SIDE - WIDTH, 0], ['edge', GLASS, 0]]).map(row => row.replaceAll(EMPTY, ' '))
}
/** From the jaw up and through the bar, a character at a time. */
const SLASH: Grid = Array.from({ length: TALL }, (_, y) => Array.from({ length: WIDTH }, (__, x) => (Math.floor(y / 4) === 5 - Math.floor((x / WIDTH) * 6) ? (y % 4 === 0 || y % 4 === 3 ? ' ' : 'W') : EMPTY)).join(''))
const BAR: Grid = ['DD..DD..DD..DD..DD..DD..DD..', 'DD..DD..DD..DD..DD..DD..DD..', 'DDDDDDDDDDDDDDDDDDDDDDDDDDDD', ' '.repeat(WIDTH)].map(row => row.replaceAll(EMPTY, ' '))
const BEAM: Grid = Array.from({ length: TALL - 4 }, (_, y) => Array.from({ length: WIDTH }, (__, x) => (Math.abs(x - 13.5) < 4 + y * 0.6 && (x + y * 2) % 4 === 0 ? 'Y' : EMPTY)).join(''))

const DUCKED: Front = { hair: 'limp', eyes: 'left', isWorried: true, brows: [5, 5] }
const LIGHTS_OUT = { O: 'K', H: 'K', M: 'K' }
export const POSES = {
  looksUp: solid(front({ eyes: 'open', brows: [4, 4] })),
  flinches: solid(front({ hair: 'pressed', jaw: 'gapes', eyes: 'closed', brows: [7, 7] })),
  faces: solid(front({ jaw: 'sharp', eyes: 'narrow' })),
  turns: solid(profile()),
  juts: solid(profile({ chin: 'juts', eye: 'closed' })),
  behind: solid(BACK),
  wind: solid(profile({ hair: 'wind', chin: 'juts', eye: 'closed' })),
  gust: solid(profile({ hair: 'gust', chin: 'juts', eye: 'closed' })),
  windy: solid(profile({ hair: 'wind', chin: 'gapes', eye: 'open' })),
  bonked: solid(profile({ chin: 'gapes', eye: 'closed', brow: 7 })),
  raises: solid(profile({ brow: 3 })),
  raisesMore: solid(profile({ chin: 'juts', brow: 0 })),
  strains: solid(profile({ hair: 'tall', chin: 'juts', eye: 'open', brow: -1 })),
  strainsMore: solid(profile({ hair: 'tall', chin: 'juts', eye: 'closed', brow: -4 })),
  gapes: solid(profile({ chin: 'gapes', eye: 'open', brow: 4 })),
  ducks: solid(front(DUCKED)),
  shocked: solid(front({ hair: 'shocked', jaw: 'gapes', eyes: 'open', brows: [3, 3] })),
  swept: solid(front({ hair: 'swept', jaw: 'smirk', eyes: 'left' })),
  anvil: solid(front({ jaw: 'anvil', eyes: 'smiling' })),
} satisfies Special['props']

const props = {
  ...POSES,
  ...GLINTS,
  stares: CLOSE.wide,
  squints: CLOSE.narrow,
  lamp: ['..DDDDDD', '.DDDDDDDD', 'DDDDDDDDDD', '.        '],
  beam: BEAM,
  bar: BAR,
  barUnder: [...BAR].reverse(),
  barLeft: BAR.map(row => row.slice(0, 14)),
  barRight: BAR.map(row => row.slice(14)),
  slash: SLASH,
  glass: mirror({}),
  glassRaises: mirror({ brow: 3 }),
  glassWinks: mirror({ eye: 'closed', chin: 'juts' }),
  glassMore: mirror({ hair: 'tall', chin: 'juts', brow: -1 }),
  glassMost: mirror({ hair: 'tall', chin: 'juts', eye: 'smiling', brow: -4 }),
  empty: mirror(),
  /** The eyebrow in the glass, out of the glass. */
  pokes: ['RRRRRRRRRR', 'RRRRRRRRRR', '          ', '          '],
  crack: ['', '', '', '', '', '', '', '', '....WW......', '.....WW.....', '......WW....', '.....WW.....'],
  cracks: ['', '', '', '', 'WW..........', '.WW.......WW', '...WW....WW.', '....WW..WW..', '....WWWWW...', '.....WWW....', 'WWWWWWWWWWWW', '.....WWW....', '....WW.WW...', '...WW...WW..', '..WW.....WW.', '.WW.......WW', 'WW..........'],
  shards: ['WWW.........', 'WWW.....WW..', 'WW.....WWWW.', 'W.......WWWW', '............', '....WW......', '...WWWW.....', '..WWWWWW....', '............', 'WWW.......WW', '.WWW....WWWW', '..WW......WW'],
  shardsMore: ['...WW.......', '..WWWW......', '....WW......', '............', 'WW........WW', 'WWWW....WWWW', '.WW......WW.', '............', '....WWW.....', '.....WW.....', '.....W......'],
  dark: keyed(solid(front(DUCKED)), LIGHTS_OUT),
  darkLooks: keyed(solid(front({ ...DUCKED, eyes: 'right' })), LIGHTS_OUT),
  darkBlinks: keyed(solid(front({ ...DUCKED, eyes: 'closed' })), LIGHTS_OUT),
} satisfies Special['props']

type Name = keyof typeof props
/** Counted over the whole frame, with the room on both its sides. */
export const at = (name: Name, x = 0, y = 0, flip?: 'flip'): Placed => [name, x - SIDE, y, flip]
const shown = (ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over, ms })
const onStage = (ms: number, ...over: Placed[]): SceneStep => shown(ms, at('beam', 0, 4), ...over, at('lamp', 9))
const onFilm = (ms: number, ...over: Placed[]): SceneStep => shown(ms, ...over, at('bar'), at('barUnder', 0, 20))
/** Where it stands before the mirror: no more of it than its face is in the frame. */
const ASIDE = GLASS
const duel = (ms: number, glass: Name, pose: Name, ...over: Placed[]): SceneStep => shown(ms, at(pose, ASIDE), at(glass), ...over)

/** A spotlight, both of its profiles, the wind and a film of its own. Then it meets somebody better looking. */
export const SPECIAL: Special = {
  palette: { W: '#ffffff', Y: '#fff07a', D: '#8a94a3', G: '#d9a441', R: '#8fb4ff', K: '#3d6b5c' },
  props,
  steps: [
    { left: RAISED, eyes: 'left', ms: 100 },
    shown(100, at('looksUp'), at('lamp', 9)),
    onStage(120, at('flinches')),
    onStage(120, at('faces')),
    // Left, right, and once round, as it all looks good.
    onStage(80, at('turns')),
    onStage(200, at('juts'), at('small', 0, 16)),
    onStage(80, at('faces')),
    onStage(80, at('turns', 0, 0, 'flip')),
    onStage(160, at('juts', 0, 0, 'flip'), at('small', 24, 16)),
    onStage(100, at('behind')),
    onStage(80, at('wind')),
    onStage(80, at('gust')),
    shown(80, at('wind'), at('bar', 0, -2), at('barUnder', 0, 22)),
    onFilm(80, at('gust')),
    onFilm(120, at('stares', 0, 4)),
    onFilm(200, at('squints', 0, 4)),
    onFilm(80, at('windy'), at('small', 0, 16)),
    onFilm(80, at('gust'), at('slash')),
    shown(80, at('wind'), at('barLeft', -4, 4), at('barRight', 18, 0), at('barUnder', 0, 22)),
    shown(80, at('windy'), at('barLeft', -6, 12), at('barRight', 18, 4)),
    shown(120, at('bonked', 0, 2), at('barRight', 18, 12), at('barLeft', -6, 20)),
    // Somebody is there.
    shown(80, at('turns', 4), at('glass', -8)),
    shown(80, at('gapes', 8), at('glass', -4)),
    duel(160, 'glass', 'turns'),
    duel(120, 'glassRaises', 'raises'),
    duel(120, 'glassRaises', 'raisesMore'),
    duel(200, 'glassWinks', 'raises'),
    duel(160, 'glass', 'gapes'),
    duel(100, 'glassMore', 'strains'),
    duel(120, 'glassMore', 'strainsMore'),
    duel(200, 'glassMost', 'strainsMore', at('pokes', 8)),
    duel(120, 'glassMost', 'gapes', at('pokes', 12), at('crack')),
    duel(80, 'glassMost', 'gapes', at('pokes', 12), at('cracks')),
    duel(80, 'empty', 'bonked', at('shards', 0, 4)),
    shown(80, at('shardsMore', -4, 12), at('shardsMore', 20, 8, 'flip'), at('shocked')),
    // The lamp has gone as well.
    shown(120, at('darkBlinks', 0, 8)),
    shown(160, at('dark', 0, 8)),
    shown(200, at('darkLooks', 0, 8)),
    onStage(120, at('ducks', 0, 8)),
    onStage(80, at('swept', 0, 4)),
    shown(80, at('anvil')),
    { eyes: 'left', ms: 240 },
  ],
}
