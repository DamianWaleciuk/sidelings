import { EMPTY } from '../../model/creature'
import { once } from '../../model/late'
import { layProps } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows } from '../../model/recipe'
import type { Placed, Props, SceneStep, Special } from '../../model/scene'

// A pose is put together from parts, on a canvas as large as the frame: the head with the room on both its sides, and the rows over it.
const [WIDTH, HEIGHT, SIDE, TOP] = [28, 24, 2, 4]

/** Nothing shows through it: what is between its first and its last dot is wiped out. */
const solid = (grid: Grid): Grid => grid.map(row => row.replace(/[^.].*[^.]/, inside => inside.replaceAll(EMPTY, ' ')))
const reversed = (grid: Grid): Grid => grid.map(row => [...row].reverse().join(''))

const FOREHEAD: Grid = ['..OOOOO.O.OOOOOOOOHHOOO.', '..OOOOO.O.OOOOOOOOHHOOOO']
/** The hair, from row 0 to the forehead. */
const TOPS = {
  combed: [
    '.......OOOOOOOOOO.......',
    '.....OOOOOOOOOOOOOOO....',
    '....OOOOOOOOOOOOHHHHOO..',
    '...OOOOOOOOOOOOOHHHHOOO.',
    ...FOREHEAD,
  ],
  /** A wave higher in front, and longer behind. */
  swept: [
    '..OOOOOOOOO.............',
    '.OOOOOOOOOOOOOOOOO......',
    '.OOOOOOOOOOOOOOOHHHHO...',
    '..OOOOOOOOOOOOOOHHHHOOO.',
    '....OOO.O.OOOOOOOOHHOOOO',
    '..OOOOO.O.OOOOOOOOHHOO.O',
  ],
  /** As by a thumb, from row 3. */
  pressed: ['......OOOOOOOOOOOO......', ...FOREHEAD],
  /** Over its forehead, in strands, from row 1. */
  limp: [
    '.......OOOOOOOOOO.......',
    '.....OOOOOOOOOOOOOOO....',
    '...OOOOOOOOOOOOOOOHHOO..',
    '..OOOOOOOOOOOOOOOOHHOOO.',
    '.OOO.OO.OOO.OO.OOOHHOOOO',
  ],
  /** On end. */
  shocked: [
    '.O...O...O...O...O......',
    '.OO..OO..OO..OO..OO..O..',
    '..OO.OOO.OOO.OO.HHHHOO..',
    '..OOOOOOOOOOOOOOHHHHO..O',
    '..OOOOO.O.OOOOOOOOHHOOO.',
    '..OOOOO.O.OOOOOOOOHHOO..',
  ],
  /** Strained: as high as it goes, from 4 rows over the others. */
  tall: [
    '.....OOOOOO.............',
    '....OOOOOOOOO...........',
    '...OOOOOOOOOOO..........',
    '...OOOOOOOOOOOO.........',
    '...OOOOOOOOOOOOO........',
    '...OOOOOOOOOOOOOOOO.....',
    '...OOOOOOOOOOOOOHHHHOO..',
    '...OOOOOOOOOOOOOHHHHOOO.',
    ...FOREHEAD,
  ],
} satisfies Record<string, Grid>

/** Behind the ear, from row 6. */
const NAPES = {
  combed: [
    '...............OOOHHOOOO',
    '................OOHHOOOO',
    '.................OOOOOOO',
    '.................OOOOOO.',
    '................OOOOOOO.',
    '...............OOOOOOO..',
  ],
  ragged: [
    '...............OOOHHOOOO',
    '................OOHHOO.O',
    '.................OOOOOO.',
    '.................OO.OO.O',
    '................OOO.OOO.',
    '...............OOO.O.OO.',
  ],
} satisfies Record<string, Grid>
/** What the wind does to the back of the hair. */
const STRANDS: Grid = ['  OO', 'OO  ', 'O OO', 'OO  ', 'OOOO', 'O  O', 'OO  ', 'O OO', 'OO  ', 'OOOO', 'O   ', ' OO ', '   O']

const HAIRS = {
  combed: ['combed', 0, 'combed'],
  swept: ['swept', 0, 'ragged'],
  pressed: ['pressed', 3, 'combed'],
  limp: ['limp', 1, 'ragged'],
  shocked: ['shocked', 0, 'ragged'],
  tall: ['tall', -4, 'combed'],
  wind: ['combed', 0, 'combed', 0],
  gust: ['swept', 0, 'ragged', -2],
} satisfies Record<string, readonly [top: keyof typeof TOPS, y: number, nape: keyof typeof NAPES, strands?: number]>
type Hair = keyof typeof HAIRS

/** From row 6: the brows, the nose and the ear, with hollows for the eyes. */
const FACE: Grid = [
  '..O....OOO.....',
  '..OOOOOOOOOOOOO',
  '..OO..OOOO..OOOO',
  '..OO..OOOO..OOOO',
  '..OO..OOOO..OOO',
  '..OO..OO.O..OO',
]
/** The same from the side, from row 4. */
const SIDE_FACE: Grid = [
  '.......OOO',
  '.......OOO',
  '...O.......OOOO',
  '..OOOOOOOOOOOOO',
  '..OO    OOOOOOOO',
  '..OO    OOOOOOOO',
  '.OOO    OOOOOOO',
  'OOOO    OOOOOO',
]

const LIPS: Grid = ['....OO..MMMM..O.OOOO', '....OO.MMMMMM.O.OOOO']
const CHIN: Grid = ['....OOO......OOOOOOO', '....OOOOOOOOOOOOOOO', '.....OOO.OOOOOOOOO', '......OO..OOOOOO']
/** The mouth, the jaw and the neck, from row 12 and the room before it. */
const JAWS = {
  level: [...LIPS, '....OO........OOOOOO', '....OO.MMMMMM.OOOOOO', ...CHIN],
  /** Set: the corners stand out. */
  sharp: [
    ...LIPS,
    '..OOOO........OOOOOOO',
    '.OOOOO.MMMMMM.OOOOOOOO',
    '..OOOOO......OOOOOOOO',
    '....OOOOOOOOOOOOOOO',
    '.....OOOOOOOOOOOOO',
    '......OOO..OOOOO',
  ],
  anvil: [
    ...LIPS,
    'OOOOOO........OOOOOOOOOOOO',
    'OOOOOO.MMMMMM.OOOOOOOOOOOO',
    '.OOOOOO......OOOOOOOOOOOO',
    '...OOOOOOOOOOOOOOOOOO',
    '.....OOOOOOOOOOOOOO',
    '.....OOOOOO..OOOOOO',
  ],
  gapes: [...LIPS, '....OO.MM..MM.OOOOOO', '....OO.MM..MM.OOOOOO', '....OO.MMMMMM.OOOOOO', '....OO..MMMM..OOOOO', '....OOO......OOOOOO', '.....OOO....OOOOO'],
  /** One corner of the mouth up. */
  smirk: ['....OO.....MMMO.OOOO', '....OO.MMMMMM.O.OOOO', '....OO........OOOOOO', '....OO..MMMM..OOOOOO', ...CHIN],
  /** Small lips, with room for a tear. */
  slack: ['....OO..MMMM..O.OOOO', '....OO..M..M..O.OOOO', '....OO........OOOOOO', '....OO...MM...OOOOOO', ...CHIN],
  /** Knocked to one side. The mouth is the builder's. */
  crooked: [
    '....OO........O.OOOO',
    '....OO........O.OOOO',
    '....OO........OOOOOO',
    '.....OO.......OOOOOOO',
    ...CHIN.map((row, y) => EMPTY.repeat(y + 1) + row),
  ],
} satisfies Record<string, Grid>

const SIDE_LIPS: Grid = ['....MMMM.OOOOOOOOOO', '...MMMMM.OOOOOOOOOO', '.........OOOOOOOOOO', '...MMMMM.OOOOOOOOOO']
const SIDE_CHIN: Grid = ['...OOOOOOOOOOOOOOO', '....OOOOOOOOOOOOO', '.....OOOO.OOOOOO']
/** From the side, as the jaws. */
const CHINS = {
  level: [...SIDE_LIPS, '...OOO..OOOOOOOOOOO', ...SIDE_CHIN],
  /** Chin forward. */
  juts: [...SIDE_LIPS, 'OOOOOO..OOOOOOOOOOO', 'OOOOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOOO', '.OOOOOOO..OOOOOO'],
  gapes: ['...MMMMM.OOOOOOOOOO', '...MMMM..OOOOOOOOOO', '.........OOOOOOOOOO', '....MMMM.OOOOOOOOOO', '........OOOOOOOOOOO', ...SIDE_CHIN],
} satisfies Record<string, Grid>

/** For where the recipe draws none. From the dot left of the eye, and a row above it. */
const EYES = {
  open: ['', '.EE', '.EE'],
  left: ['', 'EE', 'EE'],
  right: ['', '..EE', '..EE'],
  closed: ['', '', 'EEE'],
  smiling: ['', '.EE', 'E..E'],
  none: [''],
} satisfies Record<string, Grid>
type Eye = keyof typeof EYES

const block = (key: string, width: number, rows = 1): Grid => Array<string>(rows).fill(key.repeat(width))
const onCanvas = (parts: Props, placed: readonly Placed[]): Grid =>
  layProps(block(EMPTY, WIDTH, HEIGHT), parts, placed.map(([name, x, y]): Placed => [name, x, y + TOP]))
const hairOf = (hair: Hair): readonly [Props, readonly Placed[]] => {
  const [top, y, nape, strands] = HAIRS[hair] as readonly [keyof typeof TOPS, number, keyof typeof NAPES, number?]
  return [{ top: TOPS[top], nape: NAPES[nape], strands: STRANDS }, [['nape', SIDE, 6], ['top', SIDE, y], ...(strands === undefined ? [] : [['strands', SIDE + 20, strands] as const])]]
}

/** Where a brow is as it sits, where it frowns, and below the frame: that brow is elsewhere. */
const [AT_REST, FROWN, AWAY] = [6, 7, HEIGHT]
type Brow = { x: number; width: number; y: number; slant?: Grid }
/** A brow that is not at rest. Up in the hair it is cut out of it, and the forehead closes under it. */
function moveBrow(head: Grid, { x, width, y, slant }: Brow): Grid {
  if (y === AT_REST) return head
  const isInHair = y < 3
  const rows = y === AWAY ? 2 : isInHair ? 4 : 9 - y
  const parts = { brow: slant ?? block('O', width, 2), clear: block(' ', width + 2, rows), skin: block('O', width + 1, 2) }
  const from = y === AWAY ? AT_REST : y - 1
  return layProps(head, parts, [
    ...(isInHair || y === FROWN ? [['skin', x, AT_REST + TOP] as const] : []),
    ...(y === FROWN ? [] : [['clear', x - 1, from + TOP] as const, ['brow', x, y + TOP] as const]),
  ])
}

type Front = { hair?: Hair; jaw?: keyof typeof JAWS; eyes?: Eye; isWorried?: boolean; brows?: readonly [number, number] }
function front({ hair = 'combed', jaw = 'level', eyes = 'none', isWorried = false, brows: [near, other] = [AT_REST, AT_REST] }: Front = {}): Grid {
  const [parts, placed] = hairOf(hair)
  const head = onCanvas({ ...parts, face: FACE, jaw: JAWS[jaw], eye: EYES[eyes] }, [...placed, ['face', SIDE, 6], ['jaw', 0, 12], ['eye', SIDE + 3, 7], ['eye', SIDE + 9, 7]])
  return moveBrow(
    moveBrow(head, { x: SIDE + 2, width: 5, y: near, slant: isWorried ? ['...OO', '.OOOO', 'OOO..'] : undefined }),
    { x: SIDE + 10, width: 5, y: other, slant: isWorried ? ['OO...', 'OOOO.', '..OOO'] : undefined },
  )
}

export type Side = { hair?: Hair; chin?: keyof typeof CHINS; eye?: Eye; brow?: number }
export function profile({ hair = 'combed', chin = 'level', eye = 'open', brow = AT_REST }: Side = {}): Grid {
  const [parts, placed] = hairOf(hair)
  const head = onCanvas({ ...parts, face: SIDE_FACE, chin: CHINS[chin], eye: EYES[eye] }, [...placed, ['face', SIDE, 4], ['chin', 0, 12], ['eye', SIDE + 4, 7]])
  return moveBrow(head, { x: SIDE + 2, width: 8, y: brow })
}

const BACK: Grid = [
  '', '', '', '',
  '.........OOOOOOOOOO',
  '.......OOOOOOOOOOOOOO',
  '......OOHHHHOOOOOOOOOO',
  '.....OOOHHHHOOOOOOOOOOO',
  '....OOOOHHOOOOOOOOOOOOOO',
  '....OOOOHHOOOOOOOOOOOOOO',
  '...OOOOOHHOOOOOOOOOOOOOOO',
  '...OOOOOHHOOOOOOOOOOOOOOO',
  '..OO.OOOOOOOOOOOOOOOOOO.OO',
  '..O..OOOOOOOOOOOOOOOOOO..O',
  '..OO.OOOOOOOOOOOOOOOOOO.OO',
  '...O..OOOOOOOOOOOOOOOO..O',
  '....OO.OOOOOOOOOOOOOO.OO',
  '....OOO.OO.OOOOOO.OO.OOO',
  '....OOOO..O..OO..O..OOOO',
  '.....OOOOO..O..O..OOOOO',
  '......OOOOOOOOOOOOOOOO',
  '........OOOOOOOOOOOO',
  '........OOOOOOOOOOOO',
  '.....OOOOOOOOOOOOOOOOOO',
]
/** So near that nothing but the stare fits in. */
const stare = (lid: Grid): Grid => [
  'OOOOOOOOOOOO....OOOOOOOOOOOO',
  'OOOOOOOOOOOOO..OOOOOOOOOOOOO',
  'OOOOOOOOOOOOOOOOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOOOOOOOOOOOOOOOO',
  ...lid.map(row => `OO..${row}..OOOO..${row}..OO`),
  'OOO........OOOOOO........OOO',
  'OOOOO.....OOOOOOOO.....OOOOO',
  'OOOOOOOOO.OO.OO.OO.OOOOOOOOO',
  'OOOOOOOOOO........OOOOOOOOOO',
]
const rowsOf = (grid: Grid): HalfRows => Object.fromEntries(grid.slice(TOP).map((row, y) => [y, row.slice(0, WIDTH - SIDE)]))
/** Without the room on its sides, which not every pose may reach into. */
export const within = (grid: Grid): Grid => grid.slice(TOP).map(row => row.slice(SIDE, WIDTH - SIDE))

const ownRows = (grid: Grid): HalfRows => Object.fromEntries(within(grid).entries())

export const HEAD = within(front())
export const RAISED = once(() => ownRows(front({ brows: [5, 4] })))
export const DROOP = once(() => ownRows(front({ hair: 'limp', jaw: 'slack', isWorried: true, brows: [5, 5] })))
/** With eyes swollen to twice their size, for the crosses in them. */
export const BEATEN = once(() => ownRows(onCanvas({ head: front({ hair: 'shocked', jaw: 'crooked' }), eyes: block(' ', 4, 4).map(gap => `OO${gap}OOOO${gap}OO`) }, [['head', 0, -TOP], ['eyes', SIDE, 8]])))

/** Half of the frame, but for the eyes. */
const FLARE: Grid = [
  ' W  ', ' W  ', ' W  ', ' W  ', ' WW ', ' WW ', ' WW ', 'WWWW',
  'WWWWW       ', 'WWWWWWWW    ', 'WWWWWWWWWWWWWWWW', 'WWWWWWWWWWWWWWWWWWWWWWWW', 'WWWWWWWWWWWWWWWW', 'WWWWWWWW    ', 'WWWWW       ', ' WW         ',
]
/** On the corner of the jaw. */
const GLINTS = {
  small: ['    ', ' W  ', 'WWW ', ' W  '],
  large: ['   WW   ', '   WW   ', '  WWWW  ', 'WWWWWWWW', 'WWWWWWWW', '  WWWW  ', '   WW   ', '   WW   '],
  flare: FLARE,
  /** Its rays tremble. */
  flareMore: FLARE.map((row, y) => row.slice(y % 3)),
  /** With a mouth under it, or it would be taken for one. */
  moustache: ['          ', ' OOO  OOO ', ' OOOOOOOO ', ' OOOOOOOO ', ' OO    OO ', '.. MMMM ..', '.. MMMM ..', '..      ..', '...    ...'],
} satisfies Special['props']
type Act = Omit<Front, 'eyes'> & { glint?: keyof typeof GLINTS }
const PLACES = { small: [0, 16], large: [-2, 16], flare: [0, 8], flareMore: [0, 8], moustache: [SIDE + 3, 15] } as const
const act = ({ glint, ...parts }: Act, eyes: Gaze, ms: number) => ({
  left: rowsOf(glint === undefined ? front(parts) : layProps(front(parts), GLINTS, [[glint, ...PLACES[glint]]])),
  eyes,
  ms,
})
const POSE = { hair: 'pressed', brows: [6, 0] } as const

/** One eyebrow goes up until it leaves the head, the jaw shines, and the shine is too much for it. The eyebrow comes down somewhere else. */
export const SIGNATURE = once(() => [
  act({}, 'open', 160),
  act({ brows: [7, 4] }, 'open', 100),
  act({ brows: [7, 2] }, 'open', 100),
  act(POSE, 'right', 240),
  act({ ...POSE, jaw: 'sharp' }, 'open', 120),
  act({ ...POSE, jaw: 'anvil' }, 'open', 200),
  act({ ...POSE, jaw: 'anvil', glint: 'small' }, 'open', 80),
  act({ ...POSE, jaw: 'anvil', glint: 'large' }, 'smiling', 240),
  act({ ...POSE, jaw: 'anvil', glint: 'flare' }, 'open', 100),
  act({ hair: 'wind', jaw: 'gapes', brows: [3, 0], glint: 'flareMore' }, 'closed', 100),
  act({ hair: 'shocked', jaw: 'gapes', brows: [4, 0], glint: 'flare' }, 'closed', 100),
  act({ hair: 'wind', jaw: 'gapes', brows: [6, 2] }, 'closed', 160),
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
  act({}, 'open', 200),
] as const)

export const keyed = (grid: Grid, keys: Readonly<Record<string, string>>): Grid => grid.map(row => [...row].map(key => keys[key] ?? key).join(''))
const IN_GLASS = { O: 'R', H: 'W' }
const GLASS = 12
/** A mirror as high as the frame, its edge on the right, and the other one in it, nose to nose with whoever looks. */
function mirror(side?: Side): Grid {
  const parts = { top: ['', 'G'.repeat(GLASS), 'G'.repeat(GLASS)], edge: ['', ...block('G', 2, HEIGHT - 1)], other: side ? keyed(solid(reversed(profile(side))), IN_GLASS) : [''] }
  return layProps(block(EMPTY, GLASS + 2, HEIGHT), parts, [['top', 0, 0], ['other', GLASS + SIDE - WIDTH, 0], ['edge', GLASS, 0]]).map(row => row.replaceAll(EMPTY, ' '))
}
/** A prop as wide as the frame, dot by dot. */
const drawn = (rows: number, keyAt: (x: number, y: number) => string): Grid =>
  Array.from({ length: rows }, (_, y) => Array.from({ length: WIDTH }, (__, x) => keyAt(x, y)).join(''))
/** From the jaw up and through the bar, a character at a time. */
const SLASH = once(() => drawn(HEIGHT, (x, y) => {
  const isOnIt = Math.floor(y / 4) === 5 - Math.floor((x / WIDTH) * 6)
  const isEdge = y % 4 === 0 || y % 4 === 3
  return isOnIt ? (isEdge ? ' ' : 'W') : EMPTY
}))
const BAR: Grid = [...block('DD  ', WIDTH / 4, 2), ...block('D', WIDTH), ...block(' ', WIDTH)]
const BEAM = once(() => drawn(HEIGHT - 4, (x, y) => {
  const isInCone = Math.abs(x - 13.5) < 4 + y * 0.6
  return isInCone && (x + y * 2) % 4 === 0 ? 'Y' : EMPTY
}))

const DUCKED: Front = { hair: 'limp', jaw: 'slack', eyes: 'left', isWorried: true, brows: [5, 5] }
const LIGHTS_OUT = { O: 'K', H: 'K', M: 'K' }
export const POSES = once(() => ({
  looksUp: solid(front({ eyes: 'open', brows: [4, 4] })),
  flinches: solid(front({ hair: 'pressed', jaw: 'gapes', eyes: 'closed', brows: [7, 7] })),
  faces: solid(front({ jaw: 'sharp', eyes: 'closed' })),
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
} satisfies Special['props']))

const props = once(() => ({
  ...POSES(),
  ...GLINTS,
  stares: stare(block('E', 6, 4)),
  squints: stare(['......', ...block('E', 6, 2), '......']),
  lamp: ['..DDDDDD', '.DDDDDDDD', 'DDDDDDDDDD', '.        '],
  beam: BEAM(),
  /** Keeps the beam off the lips. */
  shade: block(' ', 7, 4),
  bar: BAR,
  barUnder: [...BAR].reverse(),
  barLeft: BAR.map(row => row.slice(0, 14)),
  barRight: BAR.map(row => row.slice(14)),
  slash: SLASH(),
  glass: mirror({}),
  glassRaises: mirror({ brow: 3 }),
  glassWinks: mirror({ eye: 'closed', chin: 'juts' }),
  glassMore: mirror({ hair: 'tall', chin: 'juts', brow: -1 }),
  glassMost: mirror({ hair: 'tall', chin: 'juts', eye: 'smiling', brow: -4 }),
  empty: mirror(),
  /** The eyebrow in the glass, out of the glass. */
  pokes: ['RRRRRRRRRR', 'RRRRRRRRRR', '          ', '          '],
  crack: ['', '', '', '', '', '', '', '', '....WW......', '.....WW.....', '......WW....', '.....WW.....'],
  cracks: [
    '', '', '', '', 'WW..........', '.WW.......WW',
    '...WW....WW.', '....WW..WW..', '....WWWWW...', '.....WWW....', 'WWWWWWWWWWWW', '.....WWW....',
    '....WW.WW...', '...WW...WW..', '..WW.....WW.', '.WW.......WW', 'WW..........',
  ],
  shards: [
    'WWW.........', 'WWW.....WW..', 'WW.....WWWW.', 'W.......WWWW', '............', '....WW......',
    '...WWWW.....', '..WWWWWW....', '............', 'WWW.......WW', '.WWW....WWWW', '..WW......WW',
  ],
  shardsMore: [
    '...WW.......', '..WWWW......', '....WW......', '............', 'WW........WW', 'WWWW....WWWW',
    '.WW......WW.', '............', '....WWW.....', '.....WW.....', '.....W......',
  ],
  dark: keyed(solid(front(DUCKED)), LIGHTS_OUT),
  darkLooks: keyed(solid(front({ ...DUCKED, eyes: 'right' })), LIGHTS_OUT),
  darkBlinks: keyed(solid(front({ ...DUCKED, eyes: 'closed' })), LIGHTS_OUT),
} satisfies Special['props']))

type Name = keyof ReturnType<typeof props>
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
  steps: () => [
    { left: RAISED(), ms: 100 },
    shown(100, at('looksUp'), at('lamp', 9)),
    onStage(120, at('flinches')),
    onStage(120, at('faces')),
    // Left, right, and once round, as it all looks good.
    onStage(80, at('shade', 2, 16), at('turns')),
    onStage(200, at('shade', 2, 16), at('juts'), at('small', 0, 16)),
    onStage(80, at('faces')),
    onStage(80, at('shade', 19, 16), at('turns', 0, 0, 'flip')),
    onStage(160, at('shade', 19, 16), at('juts', 0, 0, 'flip'), at('small', 24, 16)),
    onStage(100, at('behind')),
    onStage(80, at('shade', 2, 16), at('wind')),
    onStage(80, at('shade', 2, 16), at('gust')),
    shown(80, at('wind'), at('bar', 0, -2), at('barUnder', 0, 22)),
    onFilm(80, at('gust')),
    onFilm(120, at('stares', 0, 4)),
    onFilm(200, at('squints', 0, 4)),
    onFilm(80, at('windy'), at('small', 0, 16)),
    onFilm(80, at('gust'), at('slash')),
    shown(80, at('wind'), at('barLeft', -4, 4), at('barRight', 18, 0), at('barUnder', 0, 22)),
    shown(80, at('windy'), at('barLeft', -6, 12), at('barRight', 18, 4)),
    shown(120, at('bonked'), at('barRight', 18, 12), at('barLeft', -6, 20)),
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
    { ms: 240 },
  ],
}
