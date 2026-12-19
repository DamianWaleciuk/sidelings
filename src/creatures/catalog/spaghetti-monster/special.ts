import { EMPTY } from '../../model/creature'
import { once } from '../../model/late'
import { layProps, mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** A pose is put together from parts, on a canvas as large as the frame: the pet with the room on both its sides, and the rows over it. */
const [WIDTH, HEIGHT, SIDE, TOP] = [32, 24, 2, 4]
/** The hat is so high, and the face begins so far under its top. */
const HAT = 4

export const whole = (half: Grid): Grid => mirrored(half.map(row => row.padEnd(WIDTH / 2, EMPTY)))
const reversed = (grid: Grid): Grid => grid.map(row => [...row.padEnd(WIDTH, EMPTY)].reverse().join(''))
/** Nothing shows through it from that row down: what is between its first and its last dot is wiped out. */
const solid = (grid: Grid, from: number): Grid => grid.map((row, y) => (y < from ? row : row.replace(/[^.].*[^.]/, inside => inside.replaceAll(EMPTY, ' '))))

/** All the noodles there are, as left halves with the room at the side, down to the ground. The shorter, the wider they lie. */
export const BODIES = {
  sits: [
    '.....OO.........', '....O.OO........', '...O.O..........', '...O.O..........',
    '..O.O.O.........', '..O.O.O.........', '...O.O.O........', '...O.O.O........',
    '..O.O.O.O.......', '..O.O.O..OO.....', '...O.O.OO..OOO..', '...O..O..OO...OO',
    '...RR.OO...OOO..', '..RRRR..OOO...OO', '..RRRROO...OOO..', '...RR...OOO...OO',
  ],
  /** The noodles have swung to the other side. */
  sways: [
    '....OOO.........', '...O..OO........', '..O.O...........', '..O.O...........',
    '...O.O.O........', '...O.O.O........', '..O.O.O.........', '..O.O.O.........',
    '...O.O.O........', '..O.O.OO........', '..O..O..OOO.....', '..O...OO...OOO..',
    '...RR...OO....OO', '..RRRROO..OOO...', '..RRRR..OO...OOO', '...RR.OO..OOO...',
  ],
  /** On end, from fright or pride. */
  bristles: [
    'O..O..OO........', '.O..O.OO........', '.OO.O.O.........', 'O.O..O..........',
    '.O.O.O.O........', '..O.O.O.........', 'O..O.O.O........', '.O.O.O.O........',
    '..O.O.O.O.......', '.O..O.O..OO.....', 'O..O.O.OO..OOO..', '...O..O..OO...OO',
    '...RR.OO...OOO..', '..RRRR..OOO...OO', '..RRRROO...OOO..', '...RR...OOO...OO',
  ],
  /** All of them hang. */
  droops: [
    '......OO........', '.....OO.........', '.....O.O........', '....O..O........',
    '....O.O.O.......', '...O..O.O.......', '...O.O..O.......', '...O.O.O........',
    '..O..O.O........', '..O.O..OO.......', '..O.O.O..OO.....', '..O..O.O...OOO..',
    '...RR.O.OO....OO', '..RRRR.O..OOO...', '..RRRR.OO....OOO', '...RR.O..OOO....',
  ],
  slumps: [
    '....OOO.........', '..OO.OO.........', '.O..O...........', '.O.O.O..........',
    'O.O.O.O.........', 'O.O.O.O.........', '.O.O.O..........', 'O..O..OOO.......',
    '.RR.OO...OOOOOOO', 'RRRR..OOO.......', 'RRRRO.O..OOO.OOO', '.RR.OO.OO...O...',
  ],
  lies: [
    '....OOO.........', '..OO.OO.........', '.O.O.O..........', 'O.O.O.O.........',
    '.RR.O.O.........', 'RRRR.O.O........', 'RRRRO.O.OO......', '.RR.O.OO..OOO...',
  ],
  /** The same, with its noodles the other way. */
  squirms: [
    '...OOO..........', '.OO.O.O.........', 'O.O.O...........', '.O.O.O..........',
    '.RR..O.O........', 'RRRRO.O.........', 'RRRR.O.O.O......', '.RR.O.O.OO.OO...',
  ],
  /** No more than a portion. */
  heap: [
    '', '', '...........OOOOO', '.........OO..OOO',
    '......OOO..OO...', '...OOO...OO..OOO', '..O..OOOO..OO..O', '.OOOO...OOO..OOO',
  ],
  heapMoves: [
    '', '', '', '........OOOOOOOO',
    '.....OOO...OO..O', '..OOO..OOOO..OO.', '.O..OOO...OOO..O', 'OOOOO..OOO..OOOO',
  ],
} satisfies Record<string, Grid>
type Body = keyof typeof BODIES

/** As wide as the canvas, but for the peak of the tilted one. */
const HATS = {
  rests: whole(['..............FF', '............GGFF', '........FFFFGGFF', '.....FFFFFFFFFFF']),
  /** Down over the eyes, of a body that slumps. Its folds shine where the recipe draws shut eyes. */
  down: whole([
    '..........EEGGFF', '........EEEEGGFF', '......FFEEEEGGFF', '.....FFFEEEEGGFF',
    '....FFFFFFFFGGFF', '...FFFFFFFFFGGFF', '..FFFFFFFFFFFFFF', '..F.FFFFFFFFFFFF',
  ]),
  tilts: ['........FFFF....................', '......FFFFGGFFFF................', '....FFFFFFGGFFFFGGFF............', '....FFFFFFFFFFFFGGFFFFFFFF......'],
} satisfies Record<string, Grid>

/** The left ones, with their feet in row 6 of the face; the right ones are these turned round. */
const ARMS = {
  none: [],
  /** Out to the side, with a curl at its end. */
  out: ['', '', '', '', '', 'OOO.....', 'O..O....', '...O....', '..OO....', '..OO....', ''],
  up: ['.OOO....', 'O..O....', 'O.......', 'OO......', '.O......', '.OO.....', '..O.....', '..OO....', '..OO....', '', ''],
  /** For what hangs high over it, and half of the way there. */
  stretches: ['.OOO....', 'O..OO...', 'O.......', 'OO......', '.O......', '.OO.....', '..O.....', '..O.....', '.OO.....', '.O......', 'OO......', 'O.......', '.OO.....', '', ''],
  reaches: ['..OOO...', '.OO.OO..', '.O......', 'OO......', 'O.......', 'OO......', '.O......', '.OO.....', '..O.....', '..O.....', '.OO.....', '.O......', 'OO......', 'O.......', 'OO......', '.OO.....', '..OO....', '', ''],
  /** At the brim of the hat. */
  holds: ['', '', '', '....OOO.', '..OO....', '.O......', 'O.......', 'O.......', 'OO......', '.OO.....', ''],
  /** At the brim where that is pulled down. */
  pulls: ['', '', '', '', '', '', '', 'OOOO....', 'O.......', 'OO......', '.OO.....'],
} satisfies Record<string, Grid>
type Arm = keyof typeof ARMS

/** From the row of its face, at the dot where that of the recipe begins and one to its left. */
const EYES = {
  none: [],
  open: ['', '..EE', '..EE'],
  left: ['', '.EE.', '.EE.'],
  right: ['', '...EE', '...EE'],
  closed: ['', '', '.EEE'],
  wide: ['.EE.', 'EEEE', 'EEEE', '.EE.'],
  /** As large as a plate. */
  huge: ['EEEE', 'E..E', 'E..E', 'EEEE'],
  crossed: ['', '.E.E', '..E.', '.E.E'],
} satisfies Record<string, Grid>

const FACE = {
  nose: ['.RRRR.', 'RRRRRR', 'RRRRRR', '.RRRR.'],
  gasps: ['', '..MMMM..', '..M..M..', '..MMMM..'],
} satisfies Record<string, Grid>

/** What comes out from under the hat to look round, with an eye at its end. */
const SCOPES = {
  tip: ['', '', '', '', '', '..OO', '..OO', '..OO'],
  rises: ['', '', '..OOOO', '..OOOO', '..OO', '..OO', '..OO', '..OO'],
  left: ['EEOOOO', 'EEOOOOO', 'EE..OOO', 'EE...OO', '....OO', '...OO', '...OO', '....OO'],
  right: ['..OOOOEE', '.OOOOOEE', '.OOO..EE', '.OO...EE', '..OO', '...OO', '...OO', '....OO'],
  /** At you. */
  sees: ['..OOEEOO', '.OOOEEOO', '.OOOEEOO', '..OOEEOO', '....OO', '.....OO', '....OO', '....OO'],
} satisfies Record<string, Grid>

export type Parts = {
  body?: Body
  hat?: keyof typeof HATS | 'tiltsBack' | 'gone'
  eyes?: keyof typeof EYES
  isGasping?: boolean
  arms?: Arm | readonly [Arm, Arm]
  scope?: keyof typeof SCOPES
  /** Seen from behind, or no more than a heap. */
  isFaceless?: boolean
}
/** The monster in those parts, on the ground. */
export function pose({ body = 'sits', hat = 'rests', eyes = 'none', isGasping = false, arms = 'none', scope, isFaceless = false }: Parts = {}): Grid {
  const face = HEIGHT - BODIES[body].length
  const [left, right] = typeof arms === 'string' ? [arms, arms] : arms
  const parts = {
    body: whole(BODIES[body]),
    hat: hat === 'gone' ? [''] : hat === 'tiltsBack' ? reversed(HATS.tilts) : HATS[hat],
    left: ARMS[left],
    right: ARMS[right].map(row => row.padEnd(WIDTH, EMPTY)),
    eye: EYES[eyes].map(row => row.padEnd(5, EMPTY)),
    ...FACE,
    scope: SCOPES[scope ?? 'tip'],
  }
  return layProps(Array<string>(HEIGHT).fill(EMPTY.repeat(WIDTH)), parts, [
    ['body', 0, face],
    ...(isFaceless ? [] : [['nose', 13, face + 4], ['eye', 8, face], ['eye', WIDTH - 13, face, 'flip']] as const),
    ...(isGasping ? [['gasps', 12, face + 8]] as const : []),
    ...(scope === undefined ? [] : [['scope', 24, face - 8]] as const),
    ['hat', 0, body.startsWith('heap') ? face : face - HAT],
    ['left', 0, face + 7 - ARMS[left].length],
    ['right', 0, face + 7 - ARMS[right].length, 'flip'],
  ])
}

const turned = (row: string) => [...row].reverse().join('')
/** A pose as the two halves an own act takes. */
export const halvesOf = (grid: Grid): { left: HalfRows; right: HalfRows } => {
  const rows = grid.slice(TOP)
  return {
    left: Object.fromEntries(rows.map((row, y) => [y, row.slice(0, WIDTH / 2)])),
    right: Object.fromEntries(rows.map((row, y) => [y, turned(row.slice(WIDTH / 2))])),
  }
}
export const rowsOf = (half: Grid): HalfRows => Object.fromEntries(half.entries())
/** The left half without the room at its side. */
export const halfOf = (parts: Parts): Grid => pose(parts).slice(TOP).map(row => row.slice(SIDE, WIDTH / 2))

const act = (parts: Parts, eyes: Gaze, ms: number) => ({ ...halvesOf(pose(parts)), eyes, ms })
const HIDDEN = { body: 'slumps', hat: 'down' } as const

/** Is it safe? It pulls the hat over its eyes and sends a noodle out to look round. The noodle sees somebody: you. */
export const SIGNATURE = once(() => [
  act({ body: 'sways' }, 'left', 280),
  act({ body: 'bristles' }, 'right', 200),
  act({ body: 'sways', arms: ['out', 'none'] }, 'left', 100),
  act({ arms: 'holds' }, 'right', 160),
  act({ ...HIDDEN, arms: 'pulls' }, 'closed', 100),
  act({ ...HIDDEN, arms: 'out' }, 'closed', 320),
  act({ ...HIDDEN, arms: ['out', 'none'], scope: 'tip' }, 'closed', 120),
  act({ ...HIDDEN, scope: 'rises' }, 'closed', 100),
  act({ ...HIDDEN, scope: 'left' }, 'closed', 280),
  act({ ...HIDDEN, scope: 'rises' }, 'closed', 80),
  act({ ...HIDDEN, scope: 'right' }, 'closed', 280),
  act({ ...HIDDEN, scope: 'sees' }, 'closed', 400),
  act({ ...HIDDEN, scope: 'rises' }, 'closed', 80),
  act({ ...HIDDEN, arms: 'pulls' }, 'closed', 120),
  act({ body: 'bristles', hat: 'tilts' }, 'open', 240),
  // Nothing has happened here.
  act({ body: 'sways', hat: 'tilts', arms: ['out', 'none'] }, 'left', 100),
  act({ hat: 'tilts', arms: ['holds', 'none'] }, 'left', 120),
  act({ body: 'sways', hat: 'tiltsBack', arms: ['holds', 'holds'] }, 'closed', 120),
  act({ arms: 'holds' }, 'closed', 160),
  act({ body: 'bristles' }, 'closed', 320),
  act({}, 'open', 200),
] as const)

/** As if by string: a line from each of these dots to the next. */
function strung(dots: readonly (readonly [x: number, y: number])[]): Grid {
  const rows = Array.from({ length: HEIGHT }, () => Array<string>(WIDTH).fill(EMPTY))
  dots.slice(1).forEach(([x, y], index) => {
    const [fromX, fromY] = dots[index]!
    const far = Math.max(Math.abs(x - fromX), Math.abs(y - fromY))
    for (let at = 0; at <= far; at += 1) {
      const [left, top] = [Math.round(fromX + ((x - fromX) * at) / far), Math.round(fromY + ((y - fromY) * at) / far)]
      rows[top]!.splice(left, 2, 'C', 'C')
    }
  })
  return rows.map(row => row.slice(0, WIDTH).join(''))
}
/** Wound round a fork: rows so wide to both sides, in stripes that run on with each turn. */
const wound = (widths: readonly number[], turn: number): Grid =>
  widths.map((width, y) => Array.from({ length: WIDTH }, (_, x) => (Math.abs(x - 15.5) > width ? EMPTY : (x + 2 * y + 2 * turn) % 6 < 4 ? 'O' : ' ')).join(''))

/** Where the dots are, in the order the string takes. They light up in another. */
const DOTS = [[4, 0], [18, 8], [8, 8], [24, 0], [14, 0], [26, 8]] as const
const LIT = [3, 2, 4, 0, 1, 5]
const ENDS = once(() => [...DOTS, DOTS[0]].map(([x, y]) => [x + 1, y + 1] as const))

export const props = once(() => ({
  dot: ['.YY.', 'YYYY', 'YYYY', '.YY.'],
  spark: ['', '.YY.', '.YY.', ''],
  ...Object.fromEntries(ENDS().map((_, to) => [`string${to}`, strung(ENDS().slice(0, to + 1))])),
  knot: ['', '...CCCCCC...', '..C.CC.CCC..', '.CCC.CC..CC.', '.CC.CC.CCC..', '..CCC.CC.CC.', '...CCCCCCC..', '....CC.CC...'],
  question: ['...CCCCCC...', '..CCCCCCCC..', '.CCC....CCC.', '.CC......CC.', '........CCC.', '......CCCC..', '.....CCC....', '.....CC.....', '', '....YYYY....', '....YYYY....'],
  bang: ['Y....CC....Y', '.Y..CCCC..Y.', '..CCCCCCCC..', '.CCC....CCC.', '.CC......CC.', '........CCC.', '......CCCC..', '.....CCC....', '.....CC.....', '', 'YY..YYYY..YY', 'Y...YYYY...Y'],
  /** From the dot of the question mark to its own back. */
  lead: strung([[18, 10], [28, 9], [30, 12], [30, 22], [26, 22]]),
  leadBack: strung([[30, 0], [29, 6], [30, 12], [28, 17], [18, 18]]),
  leadHangs: strung([[30, 0], [29, 6], [30, 12], [30, 22], [26, 22]]),
  leadTaut: strung([[30, 0], [30, 22], [26, 22]]),
  /** What its back has for a face. */
  back: ['O..OO..OO..O', '.O..O..O..O.', '.O..O..O..O.', 'O..O....O..O', 'O..O....O..O', '.O..O..O..O.', '.O..O..O..O.', 'O..OO..OO..O'],
  bow: ['CC      CC', 'CCC CC CCC', 'CCCCCCCCCC', 'CCC CC CCC', 'CC  CC  CC', '   CCCC   ', '  CC  CC  ', '  C    C  '],
  loops: ['', '..OOO.....OOO...', '.O...O...O...O..', 'O.....O.O.....O.', 'O......OO.....O.', '.O....O..O...O..', '..OOOO....OOO...'],
  loopsMore: ['...OOO...OOO....OOO.....', '..O...O.O...O..O...O....', '.O.....OO....OO.....O...', '.O....O..O...OO.....O...', '..OOOO....OOO..O...O....', '................OOO.....'],
  fork: [...Array<string>(14).fill('...FF...'), '.FFFFFF.', ...Array<string>(5).fill('FF FF FF')],
  woundLow: wound([4, 6, 8, 10, 12, 13, 14, 14], 0),
  woundMid: wound([4, 6, 7, 8, 9, 9, 10, 10, 11, 11, 12, 12], 1),
  woundHigh: wound([3, 5, 6, 7, 8, 8, 8, 8, 9, 9, 9, 9, 9, 9, 8, 7], 2),
  woundHigher: wound([3, 5, 6, 7, 8, 8, 9, 9, 9, 9, 10, 10, 9, 9, 8, 7], 3),
  hat: HATS.rests,
  hatTilts: HATS.tilts,
} satisfies Special['props']))

/** Counted over the whole frame, with the room on both its sides. */
export const at = (name: string, x = 0, y = 0, flip?: 'flip'): Placed => [name, x - SIDE, y, flip]

/** Every pose a scene has asked `as` for, under its own name. */
export const poses: Record<string, Grid> = {}
/** The monster as a prop, as its eyes are its own in a scene. */
export function as(parts: Parts, y = 0): Placed {
  const name = JSON.stringify(parts)
  // Not between its arms: what it holds is there.
  poses[name] ??= solid(pose(parts), HEIGHT - BODIES[parts.body ?? 'sits'].length - HAT)
  return at(name, 0, y)
}
const shown = (ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over, ms })
const lit = (count: number): Placed[] => LIT.slice(0, count).map(dot => at('dot', ...DOTS[dot]!))
const LOW = { body: 'lies' } as const
const LOW_TOO = { body: 'squirms' } as const

const steps = once(() => [
  shown(100, at('spark', 24, 0), as({ eyes: 'left' })),
  shown(160, ...lit(1), as({ body: 'bristles', eyes: 'right' })),
  shown(80, ...lit(2), as({ body: 'slumps', eyes: 'left' })),
  ...[3, 4, 5, 6].map(count => shown(80, ...lit(count), as({ ...(count % 2 ? LOW : LOW_TOO), eyes: count % 2 ? 'right' : 'left' }))),
  // It sees it!
  shown(160, ...lit(6), as({ ...LOW, eyes: 'wide', arms: 'out' })),
  shown(80, ...lit(6), as({ ...LOW_TOO, eyes: 'wide', arms: 'stretches' })),
  ...[1, 2, 3, 4, 5, 6].map(to =>
    shown(to < 3 ? 100 : 80, at(`string${to}`), ...lit(6), as({ ...(to % 2 ? LOW : LOW_TOO), eyes: to < 4 ? 'wide' : 'huge', arms: to % 2 ? ['stretches', 'reaches'] : ['reaches', 'stretches'] })),
  ),
  shown(80, at('knot', 10, 2), as({ ...LOW, eyes: 'huge', arms: 'stretches' })),
  shown(100, at('bang', 10, 0), as({ ...LOW_TOO, eyes: 'huge', arms: 'up' })),
  shown(160, at('question', 10, 0), as({ ...LOW, eyes: 'huge', arms: 'reaches' })),
  shown(100, at('bang', 10, 0), as({ ...LOW_TOO, eyes: 'huge', arms: 'up' })),
  shown(160, at('question', 10, 0), as({ ...LOW, eyes: 'huge', arms: 'reaches' })),
  // And where does this one go?
  shown(200, at('question', 10, 0), at('lead'), as({ ...LOW_TOO, eyes: 'right', arms: 'out' })),
  shown(120, at('leadHangs'), as({ body: 'slumps', eyes: 'right' })),
  shown(200, as({ isFaceless: true }), at('back', 10, 8), at('leadBack'), at('bow', 12, 16)),
  shown(160, at('leadHangs'), as({ body: 'bristles', eyes: 'wide', isGasping: true })),
  shown(80, as({ eyes: 'closed', arms: ['none', 'out'] }), at('leadTaut')),
  shown(80, at('loops', 16, 0), as({ body: 'slumps', eyes: 'huge', arms: ['up', 'none'] })),
  shown(80, at('loopsMore', 8, 0), as({ ...LOW_TOO, eyes: 'huge', arms: 'up', hat: 'gone' }), at('hat', 0, 8)),
  shown(80, at('loops', 18, 4), at('hatTilts', 0, 8), as({ body: 'heapMoves', isFaceless: true, hat: 'gone' })),
  shown(320, as({ body: 'heap', isFaceless: true })),
  // Nobody has seen that. A fork!
  shown(80, at('fork', 12, -12), as({ body: 'heapMoves', isFaceless: true })),
  shown(80, at('fork', 12, 4), at('woundLow', 0, 16), at('hat', 0, 4)),
  shown(80, at('fork', 12, 4), at('woundMid', 0, 12), at('hatTilts', 0, 2)),
  shown(80, at('fork', 12, 4), at('woundHigh', 0, 8), at('hat', 0, 0)),
  shown(80, at('fork', 12, 4), at('woundHigher', 0, 8), at('hatTilts', 0, 0, 'flip')),
  shown(80, at('fork', 12, 0), at('woundHigh', 0, 8), at('hat', 0, 0)),
  shown(80, as({ body: 'bristles', hat: 'gone', eyes: 'crossed' }), at('fork', 12, -12)),
  shown(100, as({ body: 'slumps', hat: 'down', arms: 'out' })),
  shown(160, as({ body: 'bristles', hat: 'tilts', eyes: 'left' })),
  shown(120, as({ body: 'sways', hat: 'tiltsBack', eyes: 'right', arms: ['none', 'holds'] })),
  shown(160, as({ eyes: 'closed' })),
  // There is another one.
  shown(80, at('spark', 24, 0), as({ body: 'sways', eyes: 'right' })),
  { over: [at('dot', 24, 0)], eyes: 'right', ms: 160 },
] as const satisfies Special['steps'])

/** One dot after the other lights up, its noodles pull string between them, and it all leads to its own back. It pulls there, and comes apart. */
export const SPECIAL: Special = {
  palette: { C: '#ff3b4e', Y: '#ffe95c' },
  props: once(() => {
    // The steps first: they ask for the poses.
    steps()
    return { ...props(), ...poses }
  }),
  steps,
}
