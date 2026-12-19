import { EMPTY } from '../../model/creature'
import { once } from '../../model/late'
import { layProps } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

// A pose is put together from parts, on a canvas as wide as the fish with the two dots of room before its lips.
const [WIDTH, HEIGHT, SIDE] = [30, 20, 2]

const BODIES = {
  /** A small head, a high back, scales and thick lips. */
  rests: [
    '', '', '', '',
    '............OOOOO',
    '..........OO.....OO',
    '.........O.........O',
    '....OOOOO..........O',
    '...O.........S..S...O',
    '..O...........S..S',
    '..O...........S..S',
    '..O..........S..S',
    '..MM........FFFF',
    '..M..........FFFFF.O',
    '..MM...........FFFO',
    '...O..............O',
    '....OO..........OO',
    '......OOOOOOOOOO',
  ],
  /** Cheeks full of air. */
  puffed: [
    '', '', '', '',
    '............OOOOO',
    '..........OO.....OO',
    '.........O.........O',
    '....OOOOO..........O',
    '..OO.........S..S...O',
    '.O............S..S',
    'O.............S..S',
    'O............S..S',
    'MM..........FFFF',
    'MM...........FFFFF.O',
    'MM.............FFFO',
    'O.................O',
    'O................O',
    '.O.............OO',
    '..OO........OOO',
    '....OOOOOOOO',
  ],
  /** Its mouth a ring. */
  gapes: [
    '', '', '', '',
    '............OOOOO',
    '..........OO.....OO',
    '.........O.........O',
    '....OOOOO..........O',
    '...O.........S..S...O',
    '..O...........S..S',
    '..O...........S..S',
    '..O..........S..S',
    '.MMM........FFFF',
    'M...M........FFFFF.O',
    'M...M..........FFFO',
    '.MMM..............O',
    '....OO..........OO',
    '......OOOOOOOOOO',
  ],
} satisfies Record<string, Grid>

/** On its back, from the first row down. */
const FINS = {
  up: ['...FFFFF', '.FFFF.FFF', 'FF..F..F.FF', '.F..F..F..F'],
  leans: ['......FFFF', '...FFFF.FFF', '.FFF..F..FF', '.F..F..F..F'],
  flat: ['', '', '..FFFFFFF', 'FFF.F..FFFF'],
  torn: ['.....F', '..F..FF..F', '..FF..F.FF', '...F..F.F'],
  none: [],
} satisfies Record<string, Grid>

const WIDE = ['.......FFFS', '......FFFFSS', '.....FF.FFSS', '....FF.FF.SS', '...FF.FF.FS', '..FFFFF.FF', '.FFFFFFFF', '.FFFFFFF']
const FOLDED = ['....FFS', '...FFFSS', '...FF.SS', '..FF.FS', '.FFFFF', '.FFFFF']
const LIFTED = ['........FFS', '.......FFFSS', '......FFFFSS', '.....FF.FFSS', '....FF.FF.SS', '...FF.FF.FS', '..FF.FF.FFS', '.FFFFF.FFS', '.FFFFFFFF', '.FFFFFFF', '.FFFFFF', '..FFF']
const mirroredDown = (rows: Grid): Grid => [...rows, ...[...rows].reverse()]
const TAILS = {
  wide: { at: 2, rows: mirroredDown(WIDE) },
  /** On its way through the middle, seen from its edge: high, level and low. */
  halfUp: { at: 0, rows: mirroredDown(FOLDED) },
  folded: { at: 4, rows: mirroredDown(FOLDED) },
  halfDown: { at: 6, rows: mirroredDown(FOLDED) },
  up: { at: 0, rows: LIFTED },
  down: { at: 8, rows: [...LIFTED].reverse() },
  limp: { at: 8, rows: ['.FF', '.FFFF', '.FFFFFF', '..FFFFFFF', '...FF..FFF', '...FFF..FFF', '....FF...FF', '....FF...FF', '....SS...SS', '.....S....S'] },
} satisfies Record<string, { at: number; rows: Grid }>

export const CROWN: Grid = ['C..CC..C', 'CC.CC.CC', 'CCCCCCCC', 'CCCCCCCC']
/** Knocked askew, to either side. */
const ASKEW: Grid = ['.......C', '....C.CC', '...CC.CC', 'C..CCCCC', 'CCCCCC..', 'CCCC....', 'CC......']
const CROWNS = {
  on: { at: 4, rows: CROWN },
  hops: { at: 2, rows: CROWN },
  high: { at: 0, rows: CROWN },
  askew: { at: 0, rows: ASKEW },
  askewBack: { at: 0, rows: ASKEW.map(row => [...row].reverse().join('')) },
  none: { at: 0, rows: [] },
} satisfies Record<string, { at: number; rows: Grid }>

/** For where the recipe draws none. From the dot left of the eye, and a row above it. */
const EYES = {
  open: ['', '.EE', '.EE'],
  left: ['', 'EE', 'EE'],
  right: ['', '..EE', '..EE'],
  closed: ['', '', 'EEE'],
  smiling: ['', '.EE', 'E..E'],
  sly: ['', 'EEE', '..EE'],
  dazed: ['E.E', '.E.', 'E.E'],
} satisfies Record<string, Grid>

export type Parts = {
  body?: keyof typeof BODIES
  fin?: keyof typeof FINS
  tail?: keyof typeof TAILS
  crown?: keyof typeof CROWNS
  eye?: keyof typeof EYES
  /** Blown from its lips; these begin in the room before them. */
  bubble?: { rows: Grid; x: number; y: number }
}

export function fish({ body = 'rests', fin = 'up', tail = 'wide', crown = 'on', eye, bubble }: Parts = {}): Grid {
  const parts = { body: BODIES[body], fin: FINS[fin], tail: TAILS[tail].rows, crown: CROWNS[crown].rows, eye: eye ? EYES[eye] : [''], bubble: bubble?.rows ?? [''] }
  return layProps(Array<string>(HEIGHT).fill(EMPTY.repeat(WIDTH)), parts, [
    ['body', 0, 0],
    ['fin', SIDE + 9, 0],
    ['tail', SIDE + 16, TAILS[tail].at],
    ['crown', SIDE + 2, CROWNS[crown].at],
    ['eye', SIDE + 3, 9],
    ['bubble', bubble?.x ?? 0, bubble?.y ?? 0],
  ])
}

export const rowsOf = (grid: Grid): HalfRows => Object.fromEntries(grid.entries())
/** Without the room before its lips, which not every pose may reach into. */
const within = (grid: Grid): Grid => grid.map(row => row.slice(SIDE))

export const FISH = within(fish())
/** Asleep, or startled for a moment: the crown slips. */
export const SLIPPED = once(() => rowsOf(within(fish({ fin: 'flat', tail: 'folded', crown: 'askew' }))))
export const DROOP = once(() => rowsOf(within(fish({ fin: 'none', tail: 'limp' }))))
export const BEATEN = once(() => rowsOf(within(fish({ fin: 'torn', tail: 'limp', crown: 'askew' }))))

export const BUBBLES = {
  tiny: ['.WW.', 'W..W', 'W..W', '.WW.'],
  /** Under the crown, which it carries. */
  under: ['..WWWW..', '.W....W.', '.W....W.', '..WWWW..'],
  swollen: ['.WWWWWWWW.', 'W..WW....W', 'W........W', '.WWWWWWWW.'],
  popped: ['W..W..W..W', '..........', '.W......W.', '...W..W...'],
} satisfies Record<string, Grid>
const act = (parts: Parts, eyes: Gaze, ms: number) => ({ left: rowsOf(fish(parts)), eyes, ms })
const blown = (size: keyof typeof BUBBLES, x: number, y: number) => ({ bubble: { rows: BUBBLES[size], x, y } })

/** Waves its tail, blows bubbles, and one of them takes the crown away. Nobody saw that. */
export const SIGNATURE = once(() => [
  act({ tail: 'halfUp', fin: 'up' }, 'left', 100),
  act({ tail: 'up', fin: 'leans' }, 'left', 140),
  act({ tail: 'halfUp', fin: 'leans' }, 'left', 80),
  act({ tail: 'folded', fin: 'flat' }, 'closed', 80),
  act({ tail: 'down', fin: 'flat' }, 'closed', 140),
  act({ tail: 'halfDown', fin: 'leans' }, 'open', 80),
  act({ body: 'puffed', tail: 'folded', fin: 'leans' }, 'open', 120),
  act({ body: 'puffed', tail: 'up', fin: 'up', crown: 'hops' }, 'closed', 280),
  act({ body: 'gapes', tail: 'folded', fin: 'flat' }, 'closed', 80),
  act({ body: 'gapes', tail: 'halfDown', fin: 'flat', ...blown('tiny', 0, 8) }, 'left', 100),
  act({ tail: 'folded', fin: 'leans', ...blown('tiny', 0, 4) }, 'left', 100),
  act({ tail: 'halfUp', crown: 'high', ...blown('tiny', 4, 4) }, 'left', 100),
  act({ tail: 'up', crown: 'high', ...blown('under', 4, 4) }, 'open', 120),
  act({ tail: 'wide', crown: 'high', ...blown('swollen', 2, 4) }, 'right', 320),
  act({ body: 'gapes', tail: 'folded', fin: 'flat', crown: 'high', ...blown('popped', 2, 4) }, 'open', 80),
  act({ body: 'gapes', tail: 'halfDown', fin: 'flat', crown: 'high' }, 'open', 240),
  act({ tail: 'down', fin: 'flat', crown: 'askew' }, 'closed', 160),
  act({ tail: 'folded', fin: 'leans', crown: 'askewBack' }, 'closed', 80),
  act({ tail: 'halfDown', fin: 'flat', crown: 'askew' }, 'closed', 80),
  act({ tail: 'halfUp', fin: 'leans', crown: 'hops' }, 'closed', 80),
  act({ tail: 'folded', fin: 'flat' }, 'left', 320),
  act({ tail: 'wide', fin: 'flat' }, 'right', 320),
  act({ body: 'gapes', tail: 'up', crown: 'hops', ...blown('tiny', 0, 8) }, 'open', 160),
  act({ tail: 'halfUp' }, 'smiling', 280),
] as const)

/** Nothing shows through it: what is between its first and its last dot is wiped out. */
export const solid = (grid: Grid): Grid => grid.map(row => row.replace(/[^.].*[^.]/, inside => inside.replaceAll(EMPTY, ' ')))
const keyed = (grid: Grid, key: string): Grid => grid.map(row => row.replace(/[^. ]/g, key))
/** Only the eye keeps its colour. */
const charred = (grid: Grid): Grid => grid.map(row => row.replace(/[^. E]/g, 'D'))
const upsideDown = (grid: Grid): Grid => [...grid].reverse()
const grown = (grid: Grid, times: number): Grid => grid.flatMap(row => Array<string>(times).fill([...row].map(key => key.repeat(times)).join('')))

/** Rows over and under a pose that leans. */
const LEAN_ROOM = 4
/** The columns of the eye, and one that stands for all of them. */
const [EYE_FROM, EYE_TO, EYE_AT] = [SIDE + 2, SIDE + 7, SIDE + 4]
/** Leans by so many dots in all, with the nose up; below 0 it is down. Both columns of a character go together, and all of the eye. */
function leaning(grid: Grid, by: number): Grid {
  const shifts = Array.from({ length: WIDTH }, (_, x) => {
    const character = Math.floor((x >= EYE_FROM && x <= EYE_TO ? EYE_AT : x) / 2)
    return Math.round((character / (WIDTH / 2 - 1) - 0.5) * by)
  })
  return Array.from({ length: HEIGHT + 2 * LEAN_ROOM }, (_, y) => shifts.map((shift, x) => grid[y - LEAN_ROOM - shift]?.[x] ?? EMPTY).join(''))
}
/** A quarter of a turn: the nose up, or down. */
const noseUp = (grid: Grid): Grid => [...grid[0]!].map((_, x) => grid.map(row => row[x]).reverse().join(''))
const noseDown = (grid: Grid): Grid => [...grid[0]!].map((_, x) => grid.map(row => row[row.length - 1 - x]).join(''))
/** Flat from a landing: rows without much in them are gone. */
const squashed = (grid: Grid): Grid => grid.filter((_, y) => ![1, 5, 6, 9, 13, 15].includes(y))

const STAR: Grid = ['...YY...', 'YYYYYYYY', '.YYYYYY.', '..YYYY..', '.YYYYYY.', '.YY..YY.', 'YY....YY']
/** Larger, as far down as the back of the fish before it. */
const rising = (times: number): Grid => grown(STAR, times).slice(0, 12)
const SMALL: Grid = ['....CC..C...', '..OOOOOOO.FF', '.O......OFF.', 'O..O....FFF.', 'O.......FFF.', '.O......OFF.', '..OOOOOO..FF', '............']

/** The frame with the room on both its sides. */
const [FRAME_WIDTH, FRAME_HEIGHT] = [WIDTH + SIDE, HEIGHT + 4]
/** Rays between two distances from the middle, a character in one colour each. */
const rays = (from: number, to: number, keys: string): Grid =>
  Array.from({ length: FRAME_HEIGHT }, (_, y) =>
    Array.from({ length: FRAME_WIDTH }, (__, x) => {
      const [dx, dy] = [x - FRAME_WIDTH / 2 + 0.5, y - FRAME_HEIGHT / 2 + 0.5]
      const far = Math.hypot(dx, dy)
      const isRay = far < from + 3 || Math.floor((Math.atan2(dy, dx) / Math.PI + 1) * 10) % 2 === 0
      return far >= from && far < to && isRay ? keys[((x >> 1) + (y >> 2)) % keys.length]! : EMPTY
    }).join(''),
  )

const wave = (row: string) => row.repeat(FRAME_WIDTH / row.length)
export const FISHES = once(() => ({
  ready: solid(leaning(fish({ fin: 'flat', tail: 'halfDown', eye: 'left' }), 4)),
  leaps: solid(leaning(fish({ fin: 'leans', tail: 'halfUp', eye: 'left' }), -10)),
  dives: solid(noseDown(within(fish({ fin: 'flat', eye: 'closed' })))),
  shoots: solid(noseUp(within(fish({ fin: 'flat', eye: 'closed' })))),
  soars: solid(leaning(fish({ tail: 'halfDown', fin: 'leans', eye: 'smiling' }), 8)),
  dips: solid(leaning(fish({ fin: 'leans', eye: 'left' }), -6)),
  lands: solid(squashed(fish({ tail: 'wide', fin: 'flat', eye: 'closed' }))),
} satisfies Special['props']))

const props = once(() => ({
  ...FISHES(),
  // With the fin laid down, which leaves the air over it to the stars.
  proud: solid(fish({ tail: 'folded', fin: 'none', eye: 'smiling' })),
  flicks: solid(fish({ tail: 'up', fin: 'none', eye: 'right' })),
  rich: solid(fish({ body: 'gapes', tail: 'halfDown', fin: 'none', eye: 'smiling' })),
  richer: solid(fish({ body: 'gapes', tail: 'wide', fin: 'none', eye: 'smiling' })),
  puzzled: solid(fish({ tail: 'folded', fin: 'none', eye: 'open' })),
  soaked: solid(fish({ tail: 'limp', fin: 'none', eye: 'closed' })),
  soakedLow: solid(squashed(fish({ tail: 'limp', fin: 'none', eye: 'closed' }))),
  soakedCross: solid(fish({ body: 'puffed', tail: 'limp', fin: 'none', eye: 'closed' })),
  shakes: solid(leaning(fish({ tail: 'wide', fin: 'flat', eye: 'closed' }), 4)),
  sly: solid(fish({ tail: 'folded', fin: 'none', eye: 'sly' })),
  slyer: solid(fish({ body: 'puffed', tail: 'up', fin: 'none', eye: 'sly' })),
  worried: solid(squashed(fish({ tail: 'wide', fin: 'flat', eye: 'left' }))),
  worriedMore: solid(squashed(fish({ body: 'puffed', tail: 'folded', fin: 'flat', crown: 'hops', eye: 'open' }))),
  charredOver: charred(solid(upsideDown(leaning(fish({ tail: 'limp', fin: 'torn', crown: 'none', eye: 'dazed' }), 6)))),
  charredBack: charred(solid(upsideDown(leaning(fish({ tail: 'folded', fin: 'torn', crown: 'none', eye: 'dazed' }), -6)))),
  charredFlat: charred(solid(upsideDown(squashed(fish({ tail: 'limp', fin: 'none', crown: 'none', eye: 'closed' }))))),
  charredUp: charred(solid(fish({ tail: 'folded', fin: 'torn', crown: 'none', eye: 'open' }))),
  charredLooks: charred(solid(fish({ body: 'gapes', tail: 'halfDown', fin: 'torn', crown: 'none', eye: 'right' }))),
  dusted: solid(leaning(fish({ tail: 'halfUp', fin: 'leans', crown: 'none', eye: 'closed' }), 4)),
  bows: solid(leaning(fish({ tail: 'wide', fin: 'flat', crown: 'none', eye: 'smiling' }), -6)),
  bowsLower: solid(leaning(fish({ tail: 'folded', fin: 'leans', crown: 'none', eye: 'closed' }), -8)),
  tosses: solid(fish({ tail: 'up', fin: 'leans', crown: 'none', eye: 'right' })),
  tossed: solid(fish({ tail: 'halfUp', fin: 'up', crown: 'none', eye: 'open' })),
  star: STAR,
  starRed: keyed(STAR, 'R'),
  starTwice: rising(2),
  starTwiceRed: keyed(rising(2), 'R'),
  starHuge: rising(3),
  starHugeRed: keyed(rising(3), 'R'),
  glint: ['...YY...', '..Y..Y..', '..Y..Y..', '...YY...'],
  spark: ['.Y..', 'YYY.', '.Y..'],
  coin: ['.YY.', 'Y  Y', 'Y  Y', '.YY.'],
  coinTurned: ['.YY.', '.YY.', '.YY.', '.YY.'],
  hoard: ['....YY..............YY..YY......', '.YYY..YY..YY....YY.YY..YY..YYYY.', 'YY..YY.YYY..YYYY..YY.YYY.YYY..YY', 'YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY'],
  cloud: ['....DDDD..DDDD......', '..DDDDDDDDDDDDDDDD..', 'DDDDDDDDDDDDDDDDDDDD', '.DDDDDDDDDDDDDDDDDD.'],
  rain: ['W...W...W...W...W...', 'W...W...W...W...W...', '..W...W...W...W...W.', '..W...W...W...W...W.'],
  rainMore: ['..W...W...W...W...W.', '..W...W...W...W...W.', 'W...W...W...W...W...', 'W...W...W...W...W...'],
  drops: ['W...........................W.', '...W.....................W....', '', '', 'W............................W', '..W........................W..'],
  water: [wave('..WWWW..'), wave('WW....WW'), wave(' '), wave('  WW    ')],
  waterMore: [wave('WW....WW'), wave('..WWWW..'), wave(' '), wave('      WW')],
  splash: ['W......W....W......W', '.W...W........W...W.', '..WW.W...WW...W.WW..', '...WWW..W..W..WWW...'],
  splashHigh: ['W........WW........W', '', '.W..W..........W..W.', '..W..W...WW...W..W..', '..WW.W..W..W..W.WW..', '...WWW.......WWW....', '....WWWW....WWWW....', '.....WWWWWWWWWW.....'],
  flash: rays(0, 13, 'YYR'),
  blast: rays(7, 18, 'YR'),
  smoke: rays(13, 20, 'D'),
  small: SMALL,
  smallTurned: noseUp(SMALL),
  crown: CROWN,
  crownLeft: noseUp(CROWN),
  crownOver: upsideDown(CROWN),
  crownRight: noseDown(CROWN),
  dust: ['..DD..............DD..', 'DD..DD..........DD..DD', '.DDDD............DDDD.', 'DDDDDD..........DDDDDD'],
  // Beside the fish only.
  ash: ['D...D...............D....D...', '..D...................D....D.', '', '.D...D..............D...D...D'],
} satisfies Special['props']))

/** One of the fishes, at its place unless moved; those that lean begin higher. */
export const at = (name: keyof ReturnType<typeof props>, x = 0, y = 0): Placed => [name, x - SIDE, y + 4 - (props()[name].length > HEIGHT ? LEAN_ROOM : 0)]
const shown = (ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over, ms })

const STARS: Placed[] = [['star', 0, 0], ['star', 10, 0], ['star', 20, 0]]
/** Coins behind the fish, each from its column and the beat it begins at, and before it what lies there already. */
const raining = (beat: number, on: keyof ReturnType<typeof props>): Placed[] => [
  ...[[20, 0], [26, 0], [12, 0], [-2, 1], [16, 1], [24, 1], [6, 2], [20, 2], [10, 3], [26, 3]].flatMap(([x = 0, late = 0]): Placed[] =>
    beat < late ? [] : [[(beat + x / 2) % 2 === 0 ? 'coin' : 'coinTurned', x, (beat - late) * 8 + (x < 20 ? 8 : 0)]],
  ),
  at(on),
  ...(beat > 1 ? [['hoard', -SIDE, 20] as const] : []),
]
const SPIN = ['crown', 'crownRight', 'crownOver', 'crownLeft'] as const
/** The crown in the air, a quarter further each time. */
const spun = (beat: number, x: number, y: number): Placed => [SPIN[beat % SPIN.length]!, beat % 2 === 0 ? x : x + 2, y]

/** Three wishes: money, a shower, and one that gets out of hand. It was all meant to be so. */
export const SPECIAL: Special = {
  palette: { Y: '#fff07a', D: '#6f7590', R: '#ff5a4a', W: '#5cb8ff' },
  props,
  steps: () => [
    // Over, down, and out of the water again.
    shown(120, at('ready')),
    shown(100, at('leaps', 0, -4)),
    shown(80, ['splash', 4, 16], ['dives', 4, -8], ['water', -SIDE, 20]),
    shown(80, ['splashHigh', 4, 12], ['dives', 4, 4], ['waterMore', -SIDE, 20]),
    shown(120, ['splash', 4, 16], ['water', -SIDE, 20]),
    shown(80, ['splash', 4, 16], ['shoots', 4, 8], ['waterMore', -SIDE, 20]),
    shown(80, ['splashHigh', 4, 12], ['shoots', 4, 0], ['water', -SIDE, 20]),
    shown(120, at('soars', 0, -2), ['spark', 24, 20], ['spark', 18, 20], ['splash', 4, 20]),
    shown(80, at('lands', 0, 6), ['glint', 0, 4], ['glint', 10, 0], ['glint', 20, 4]),
    shown(200, at('proud'), ...STARS),
    // The first one, with a flick of the tail.
    shown(80, at('flicks'), ['star', 0, 0], ['star', 10, 0], ['glint', 20, 0]),
    ...[0, 1, 2, 3].map(beat => shown(100, ['star', 0, 0], ['star', 10, 0], ...raining(beat, beat % 2 === 0 ? 'rich' : 'richer'))),
    // The second one is for the fish alone.
    shown(120, at('puzzled'), ['star', 0, 0], ['cloud', 8, 0], ['hoard', -SIDE, 20]),
    shown(100, at('soaked'), ['star', 0, 0], ['cloud', 8, 0], ['rain', 8, 4]),
    shown(100, at('soakedLow', 0, 6), ['star', 0, 0], ['cloud', 8, 0], ['rainMore', 8, 4]),
    shown(100, at('soakedCross'), ['star', 0, 0], ['cloud', 8, 0], ['rain', 8, 4]),
    shown(80, at('shakes'), ['star', 0, 0], ['drops', -SIDE, 4]),
    // The third one takes some thought.
    shown(260, at('sly'), ['star', 0, 0]),
    shown(120, at('slyer'), ['starRed', 0, 0]),
    shown(80, ['starTwice', 2, 0], at('worried', 0, 6)),
    shown(80, ['starTwiceRed', 6, 0], at('worriedMore', 0, 6)),
    shown(80, ['starHuge', 2, 0], at('worried', 0, 6)),
    shown(160, ['starHugeRed', 0, 0], at('worriedMore', 0, 6)),
    shown(80, ['flash', -SIDE, 0]),
    shown(80, ['blast', -SIDE, 0], ['small', 18, 4]),
    shown(80, ['smoke', -SIDE, 0], ['smallTurned', 20, 0], spun(0, 10, 12)),
    // The crown is all that is left.
    ...[8, 4, 0, 0].map((y, beat) => shown(beat === 3 ? 160 : 80, spun(beat + 1, 10, y), beat < 2 ? ['dust', 4, 20] : ['ash', -SIDE, 20])),
    shown(100, at('charredOver', 4, -14), spun(1, 12, 0)),
    shown(100, at('charredBack', -2, -4), spun(2, 14, 0)),
    shown(160, at('charredFlat', 0, 6), ['dust', 2, 20], spun(3, 16, 0)),
    shown(80, at('charredUp', 0, 0), spun(4, 18, 0)),
    // Down it comes, over the wrong end.
    shown(220, at('charredLooks', 0, 0), ['crown', 18, 8]),
    shown(80, at('dusted'), ['crown', 18, 4], ['ash', -SIDE, 20]),
    shown(100, at('bows'), ['crown', 20, 0]),
    shown(160, at('bowsLower'), ['crown', 18, 0]),
    shown(80, at('tosses'), spun(1, 16, 0)),
    shown(80, at('tossed'), spun(2, 8, 0)),
    { left: rowsOf(fish({ crown: 'askew', tail: 'halfDown' })), eyes: 'closed', ms: 80 },
    { eyes: 'smiling', ms: 260 },
  ],
}
