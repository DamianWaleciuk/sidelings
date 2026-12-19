import { once } from '../../model/late'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows } from '../../model/recipe'
import { layProps, mirrored } from '../../model/scene'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** A pose is put together from parts, on a canvas as wide as the knight with the room on its sides. */
const [WIDTH, HEIGHT, SIDE] = [28, 20, 2]

const turned = (row: string) => [...row].reverse().join('')
/** Blanks round it, so that it can be read over other things. */
export const boxed = (rows: Grid): Grid => rows.map(row => row.padEnd(Math.max(...rows.map(({ length }) => length)), '.').replaceAll('.', ' '))

const DOME = ['........OOOOOO', '.......OOOOOOO', '......OOOOOOOO', '......OOOOOOOO']
/** What the eyes look out of, under a dome whose last row it takes. */
const SLIT = ['......OO      ', '......OO      ', '......OO      ', '......OO      ', '......OO      ']
const GRILLE = ['......SSSSSSSS', '......SS S S  ', '.......S S S  ', '........SSSS  ']

const parts = once(() => ({
  // Helmets, from the dome to the chin, as wide as the canvas.
  open: mirrored([...DOME.slice(0, 3), ...SLIT, ...GRILLE]),
  /** Turned to the left: the cheek on that side comes out, the grille goes along. */
  turned: [
    '......OOOOOOOOOOOO..........', '....OOOOOOOOOOOOOOOO........', '....OOOOOOOOOOOOOOOOOO......', ...Array<string>(5).fill('....OO              OO......'),
    '....SSSSSSSSSSSSSSSSOO......', '....S S S      S S SOO......', '....S S S      S S SO.......', '.....SSSS      SSSSO........',
  ],
  /** The visor on its way down. */
  slipping: mirrored([...DOME.slice(0, 2), '.....SSSSSSSSS', '.....SSSSSSSSS', '.....SSS      ', '.....SS       ', '......OO      ', '......OO      ', ...GRILLE]),
  /** Shut: two small holes to look out of, right where the builder puts the open eyes, and some to breathe. */
  shut: mirrored([...DOME, '....SSSSSS  SS', '....SSSSSS  SS', '....SSSSSS  SS', '.....SSSSS  SS', '.....SSSSSSSSS', '......S SS SSS', '.......SS SS S', '.........SSSSS']),
  /** Flung up too far: it stands over the dome. */
  flung: mirrored(['.....SSSSSSSSS', '.....SSS SS SS', '......SSSSSSSS', ...SLIT, ...GRILLE]),

  // Plumes, 20 dots wide, with the stem in the middle.
  rest: mirrored(['.....PP..P', '...PPPP.PP', '..PP.PPPPP', '..P...PPPP', '......PPPP', '.......PPP', '........PP']),
  jolted: mirrored(['PP..PP...P', '.PPP.PP.PP', '...PPPPPPP', '.....PPPPP', '......PPPP', '.......PPP', '........PP']),
  tall: mirrored(['.......P.P', '......PPPP', '.....PP.PP', '......PPPP', '......PPPP', '.......PPP', '........PP']),
  /** Bent over to the left. */
  bent: ['....PPP.PP..........', '..PPPPPPPPPP........', 'PPPP..PPPPPPP.......', 'PP..PPPP.PPPPP......', 'P...PP..PPPPPP......', 'P.........PPPP......', '...........PP.......'],
  fallen: ['', '', '....PPP.PPPP........', '..PPPPPPPPPPPP......', '.PPP.PPPPPPPPP......', 'PP..PPP...PPPP......', 'PP..P......PP.......', 'P...................', 'P...................'],
  swept: ['....PP.PPP.P........', '..PPPPPPPPPPP.......', '.PPP.PPPP.PPPP......', '.PP...PPPPPPPP......', '......PPPPPPPP......', '.......PPPPPP.......', '........PPPP........'],

  // From the neck down, without the arms.
  chest: mirrored(['........OO....', '..............', '..........GGGG', '...........GGG']),
  // The left arms, from the shoulder; the right ones are these turned round.
  down: ['...OO...', '..OOOO..', '..O.OO..', '..O.OOO.', '..OOOOOO', '..OO.OOO', '...OOOOO'],
  hip: ['....OO..', '..OOOO..', '.OO.OO..', 'OO..OOO.', 'OO..SS..', '.OOOSSS.', '..OOSS..'],
  out: ['...OO...', '..OOOO..', '..O.OO..', '..O.OOO.', 'SS.OOOOO', 'SSSSOOOO', 'SSSS.OO.'],
  up: ['OO.OO...', 'OOOOOO..', 'OO..OO..', '.OO.OOO.', '.OOOOOOO', '...OOOOO', '....OOOO'],
  /** The rest of a raised arm, and the fist at its end. */
  forearm: ['OO..', 'OO..', 'OO..', 'OO..', 'OO..'],
  fist: boxed(['.SSS..', 'SSSSS.', 'SSSSSS', '.SSSS.']),
} satisfies Special['props']))

type Part = keyof ReturnType<typeof parts>
type Pose = { left: HalfRows; right: HalfRows }
type Helmet = 'open' | 'turned' | 'slipping' | 'shut' | 'flung'
type Plume = 'rest' | 'jolted' | 'tall' | 'bent' | 'fallen' | 'swept'
type Arm = 'down' | 'hip' | 'out' | 'up'

type Parts = {
  helmet?: Helmet
  plume?: Plume
  /** The plume leans, and the head turns, to the right. */
  isTurned?: boolean
  /** Dots that the head is moved to the right. */
  x?: number
  arms?: Arm | readonly [Arm, Arm]
  front?: readonly Placed[]
}

/** The knight in those parts, as the two halves a scene and an own act take. */
export function pose({ helmet = 'open', plume = 'rest', isTurned = false, x = 0, arms = 'down', front = [] }: Parts = {}): Pose {
  const [left, right] = typeof arms === 'string' ? ([arms, arms] as const) : arms
  const widthOf = (part: Part) => Math.max(...parts()[part].map(row => row.length))
  const grid = layProps(Array<string>(HEIGHT).fill('.'.repeat(WIDTH)), parts(), [
    ['chest', 0, 16],
    [left, 0, 13],
    [right, WIDTH - widthOf(right), 13, 'flip'],
    isTurned ? [helmet, x, 4, 'flip'] : [helmet, x, 4],
    isTurned ? [plume, 4 + x, 0, 'flip'] : [plume, 4 + x, 0],
    ...front,
  ])
  return {
    left: Object.fromEntries(grid.map((row, at) => [at, row.slice(0, WIDTH / 2)])),
    right: Object.fromEntries(grid.map((row, at) => [at, turned(row.slice(WIDTH / 2))])),
  }
}

const act = (of: Parts, eyes: Gaze, ms: number) => ({ ...pose(of), eyes, ms })

/** A raised arm beside the helmet, with the fist at that row and so many dots from the edge. */
const raised = (side: 'left' | 'right', row: 0 | 4, inwards = 0): readonly Placed[] => {
  const arm: readonly Placed[] = [['forearm', 0, 8], ...(row === 0 ? [['forearm', 0, 4] as const] : []), ['fist', inwards, row]]
  return side === 'left' ? arm : arm.map(([name, x, y]): Placed => [name, WIDTH - parts()[name as Part][0]!.length - x, y, 'flip'])
}
const KNOCKING = { helmet: 'shut', arms: ['up', 'hip'] } as const satisfies Parts

/** The visor falls shut by itself. Two knocks, and it is open; somebody will hear of this. The plume is put straight, and has a will of its own. */
export const SIGNATURE = once(() => [
  act({}, 'open', 160),
  act({ plume: 'tall' }, 'right', 120),
  act({ helmet: 'slipping', plume: 'tall', arms: 'out' }, 'open', 80),
  act({ helmet: 'shut', plume: 'jolted', arms: 'out' }, 'open', 200),
  act({ helmet: 'shut' }, 'open', 200),
  act({ helmet: 'shut', arms: ['out', 'hip'] }, 'open', 80),
  act({ ...KNOCKING, front: raised('left', 4) }, 'open', 120),
  act({ ...KNOCKING, plume: 'swept', isTurned: true, front: raised('left', 4, 2) }, 'open', 80),
  act({ ...KNOCKING, front: raised('left', 4) }, 'open', 120),
  act({ ...KNOCKING, plume: 'bent', isTurned: true, front: raised('left', 4, 2) }, 'open', 80),
  act({ ...KNOCKING, helmet: 'flung', plume: 'fallen', isTurned: true, x: 2, front: raised('left', 4) }, 'open', 160),
  act({ plume: 'bent', isTurned: true, arms: ['out', 'hip'] }, 'open', 120),
  act({ plume: 'bent', isTurned: true, arms: 'hip' }, 'boredLeft', 320),
  // No, no, no. The plume is always late.
  act({ helmet: 'turned', plume: 'swept', arms: 'hip' }, 'closed', 200),
  act({ plume: 'fallen', arms: 'hip' }, 'closed', 80),
  act({ helmet: 'turned', plume: 'swept', isTurned: true, arms: 'hip' }, 'closed', 200),
  act({ plume: 'bent', isTurned: true, arms: 'hip' }, 'closed', 80),
  act({ helmet: 'turned', plume: 'bent', arms: ['hip', 'out'] }, 'closed', 160),
  act({ plume: 'swept', isTurned: true, arms: ['hip', 'up'], front: raised('right', 0) }, 'right', 160),
  act({ plume: 'tall', arms: ['hip', 'up'], front: raised('right', 0, 2) }, 'smiling', 240),
  act({ plume: 'tall', arms: 'hip' }, 'smiling', 280),
  act({ plume: 'swept', arms: 'hip' }, 'left', 100),
  act({ plume: 'fallen', arms: 'hip' }, 'boredLeft', 320),
] as const)

/** The knight from head to foot, 14 dots wide, as it has to get about. */
const HEAD_TOP = ['..PPP.PP.PPP..', '.PP.PPPPPP.PP.', 'PP..PPPPPP..PP', 'P..OOPPPPOO..P']
const HEAD_LOW = ['.SSSSSSSSSSSS.', '..S.SS..SS.S..', '...SS.SS.SS...', '....SSSSSS....']
const faced = (eyes: Grid) => boxed(['', ...eyes].map(row => row.padEnd(10, '.'))).map(row => `.OO${row.slice(1, 9)}OO.`)
const BODY = ['.OOOOOOOOOOOO.', 'OOO.GGGGGG.OOO', 'OO..GGGGGG..OO', 'SS...GGGG...SS']

/** The sword, longer than the one who swings it. */
const HILT = ['GGGGGGGG', 'GGGGGGGG', '...GG...', '..GGGG..']
const SLANT = Array.from({ length: 16 }, (_, row) => `${'.'.repeat(15 - row)}SSSS`)

const props = once(() => ({
  head: [...HEAD_TOP, ...faced(['...EE..EE.', '...EE..EE.', '']), ...HEAD_LOW],
  headLeft: [...HEAD_TOP, ...faced(['.EE..EE...', '.EE..EE...', '']), ...HEAD_LOW],
  headWide: ['PP.P..PP..P.PP', '.PPPPPPPPPPPP.', ...HEAD_TOP.slice(2).map(row => row.replace(/^P+|P+$/g, '..').padStart(14, '.').slice(0, 14)), ...faced(['.EEE..EEE.', '.E.E..E.E.', '.EEE..EEE.']), ...HEAD_LOW],
  headSighs: ['', '', '.PPP.PPPP.PPP.', 'PP.OOPPPPOO.PP', ...faced(['', '.EEE..EEE.', '']), ...HEAD_LOW],
  headShut: [...HEAD_TOP, 'SSSSSSSSSSSSSS', 'SSSSSSSSSSSSSS', '.SSSSSSSSSSSS.', '.SSSSSSSSSSSS.', ...HEAD_LOW],
  body: BODY,
  /** The arms held out to the right, to what it holds. */
  bodyHolds: ['.OOOOOOOOOOO..', 'OOO.GGGGGGOOSS', '.OO.GGGGGG.OSS', '..O..GGGG.....'],
  /** A bow from the side: the head hangs down and the plume sweeps the floor. */
  bows: ['....OOOOO.......', '..OOOOOOOOO.....', '.OOOOOOOOOOOO...', '.OOOO..OOOOOOO..', 'OOOO..OOSSSSOOPP', 'OOOO..OOSSSSOOPP', 'OOOO..OOS.SSOOPP', 'OOO...OOSSS.OOPP', 'OOO.......PPPPPP', '.OO.......PPPPP.', '.OOO......PP.PP.', 'OOOOO.....P..P..'],
  bodyStoops: ['..OOOOOOOOO...', '.OOOOOOOOOOOO.', 'OOO.OOOOOO..OO', 'OO...........SS'],
  stands: ['...OO....OO...', '...OO....OO...', '..OOO....OOO..', '.OOOO....OOOO.'],
  strides: ['...OOO..OOO...', '..OO......OO..', '.OO........OO.', 'OOO........OOO'],
  passes: ['....OO..OO....', '.....OOOO.....', '....OOO.......', '...OOOO.......'],
  kneels: ['', '..OOOOOOOOO...', '.OO..OO..OOO..', 'OOOO.OOOOO.OO.'],
  tiptoes: ['....OO..OO....', '....OO..OO....', '....OO..OO....', '.....O...O....'],

  swordUp: ['...SS...', ...Array<string>(13).fill('..SSSS..'), '..SSSS..', '..SSSS..', ...HILT],
  swordFlat: ['..GG................', 'GGGGSSSSSSSSSSSSSSS.', 'GGGGSSSSSSSSSSSSSSSS', '..GG................'],
  swordSlant: [...SLANT.slice(0, 12), '.GGGSS..........', '..GGG...........', '.GGGGG..........', 'GGG.GG..........'],
  swordDown: ['GGG.GG..........', '.GGGGG..........', '..GGG...........', '.GGGSS..........', ...[...SLANT.slice(0, 12)].reverse()],
  slash: ['............SS', '..........SSS.', '.......SSSS...', '.....SSSS.....', '...SSSS.......', '..SSS.........', '.SS...........', 'S.............'],
  slashFlat: ['..SSSSSSSSSSSSSS', 'SSSSSSSSSSSSSS..'],
  slashDown: ['..SS', '..SS', '.SSS', '.SS.', '.SS.', '.SS.', '.SS.', '.SS.', '.SS.', '.SS.', '.SSS', '..SS', '..SS', '...S'],

  knot: ['..........LL..', '...LLLLLLLL...', '.ALL      LL..', '.ALLL    LLL..', '.KKKLLK LLLL..', '.KKKLLKKLLLLK.', '.K KLLKKLL  K.', 'KK KLLKKLL  KK', 'K   KKLLKK   K', 'K   KKLLKKA  K', 'K   KKLLKKAA K', 'K  KK  LKKAAKK', 'K KK    AAKKKK', 'KKK      AKKKK', '.KKK      KKKK', 'KK KLLLLAAK KK'],
  knotFlat: ['..LLLL  LLLL..', '.AL  LLLL  LL.', 'AALK LLLLKK LL', 'KK KKLL  LKK K', 'K   KKLLKK   K', 'KK KKKLLKKA KK', '.KKK LLLKKAAKK', 'KKKLLLLLAAKKKK'],
  curlA: ['.AAAA.......', 'AA..AA...AA.', 'A....AAAAA..', '............'],
  curlK: ['.......KKK..', 'KK...KKK.KK.', '.KKKKK....K.', '............'],
  curlL: ['..LLL...LL..', 'LL..LL.LL.L.', '.....LLL..LL', '............'],
  lineA: ['', 'AAAAAAAAAA', 'AAAAAAAAAA'],
  lineK: ['', 'KKKKKKKKKK', 'KKKKKKKKKK'],
  lineL: ['', 'LLLLLLLLLL', 'LLLLLLLLLL'],
  puff: ['.WW..', 'W..WW', 'W...W', '.WWW.'],
  dust: ['..W.......................W.', 'W..W....................W..W'],
  glint: ['..W..', '..W..', 'WW.WW', '..W..', '..W..'],
} satisfies Special['props']))

type Prop = keyof ReturnType<typeof props>
type Small = { head?: Prop; body?: Prop; legs?: Prop }
/** The small knight with its feet on the ground, or that many dots over it. */
const small = (x: number, { head = 'head', body = 'body', legs = 'stands' }: Small = {}, lift = 0): Placed[] => [
  [legs, x, 20 - lift],
  [body, x, 16 - lift],
  [head, x, 4 - lift],
]

const KNOT: Placed = ['knot', 12, 8]
/** The three lines, the one in the middle so many dots out of place. */
const lines = (slipped = 0): Placed[] => [['lineA', 15, 12], ['lineK', 15 + slipped, 16], ['lineL', 15, 20]]
const scene = (ms: number, over: readonly Placed[], behind: readonly Placed[] = []): SceneStep => ({ isGone: true, behind, over, ms })
const HOLDS = { body: 'bodyHolds', legs: 'strides' } as const satisfies Small

/** A tangle falls before it. It walks round that, sighs and draws a sword larger than itself: three cuts, three straight lines, a bow. And one that slips by a dot. */
export const SPECIAL: Special = {
  palette: { K: '#ff7ab8', L: '#7be08a', A: '#ffad5c', W: '#cfd6e4' },
  props,
  steps: () => [
    { ...pose({ plume: 'swept' }), eyes: 'open', ms: 160 },
    { ...pose({ plume: 'jolted', arms: 'out' }), eyes: 'open', over: [['knotFlat', 6, -5]], ms: 80 },
    { ...pose({ helmet: 'slipping', plume: 'fallen', arms: 'out' }), eyes: 'none', lift: -8, over: [['knot', 8, -4]], ms: 80 },
    scene(100, [['knotFlat', 12, 16], ['dust', -2, 22]]),
    scene(80, [['knot', 12, 4]]),
    scene(80, [KNOT], small(10, { head: 'headWide' }, -8)),
    scene(160, [KNOT], small(10, { head: 'headWide' })),
    // Round it, with a look at every side of it.
    scene(100, [KNOT, ...small(8, { legs: 'strides', head: 'headLeft' })]),
    scene(100, [KNOT, ...small(4, { legs: 'passes' })]),
    scene(100, [KNOT, ...small(-2, { legs: 'strides', head: 'headLeft' })]),
    scene(120, [KNOT, ...small(-2, {})]),
    // A sigh, out of the visor.
    scene(160, [KNOT, ...small(-2, { head: 'headSighs', legs: 'kneels' })]),
    scene(160, [KNOT, ...small(-2, { head: 'headSighs', legs: 'kneels' }), ['puff', 12, 12]]),
    // The sword, and there is always more of it.
    scene(80, [KNOT, ['swordUp', 8, 12], ...small(-2, HOLDS)]),
    scene(80, [KNOT, ...small(-2, HOLDS), ['swordUp', 10, 8]]),
    scene(120, [KNOT, ...small(-2, { ...HOLDS, head: 'headWide' }), ['swordUp', 10, 0]]),
    // It is heavier than its knight.
    scene(80, [KNOT, ...small(0, { ...HOLDS, head: 'headWide', legs: 'tiptoes' }, 4), ['swordDown', 10, 8]]),
    scene(120, [KNOT, ...small(-2, { head: 'headSighs', body: 'bodyStoops', legs: 'kneels' }), ['swordFlat', 8, 20]]),
    scene(100, [KNOT, ...small(-2, { head: 'headWide', body: 'bodyHolds', legs: 'kneels' }), ['swordSlant', 10, 4]]),
    scene(100, [KNOT, ...small(-2, { head: 'headWide', ...HOLDS }), ['swordUp', 10, -2]]),
    // One, two, three.
    scene(80, [KNOT, ...small(0, HOLDS), ['swordDown', 10, 12], ['slash', 12, 8]]),
    scene(80, [KNOT, ...small(-2, HOLDS), ['swordUp', 10, -2]]),
    scene(80, [['knotFlat', 12, 8], ['knotFlat', 12, 17], ...small(2, HOLDS), ['swordFlat', 12, 16], ['slashFlat', 10, 14]]),
    scene(80, [['knotFlat', 12, 8], ['knotFlat', 12, 17], ...small(-2, HOLDS), ['swordSlant', 10, 0]]),
    scene(80, [['knotFlat', 10, 10], ['knotFlat', 16, 16], ...small(0, HOLDS, 4), ['swordDown', 10, 8], ['slashDown', 18, 8]]),
    // It comes apart.
    scene(80, [['curlA', 14, 4], ['curlK', 14, 12], ['curlL', 12, 20], ...small(-2, { head: 'headLeft', body: 'bodyHolds' }), ['swordUp', 10, -12]]),
    scene(80, [['curlL', 14, 20], ['curlK', 14, 16], ['curlA', 14, 8], ...small(-2, {})]),
    scene(160, [...lines(), ['glint', 22, 8], ...small(-2, {})]),
    // A bow.
    scene(80, [...lines(), ...small(-2, { head: 'headSighs', body: 'bodyStoops', legs: 'kneels' })]),
    scene(240, [...lines(), ['bows', -2, 12]]),
    // Clink.
    scene(120, [...lines(2), ['bows', -2, 12]]),
    scene(200, [...lines(2), ...small(-2, { head: 'headWide' })]),
    scene(160, [...lines(2), ...small(-2, { head: 'headSighs' })]),
    scene(100, [...lines(2), ...small(0, { legs: 'tiptoes', body: 'bodyHolds' })]),
    scene(120, [...lines(), ...small(0, { legs: 'strides', body: 'bodyHolds' })]),
    scene(100, [...lines(), ...small(-2, { legs: 'tiptoes', head: 'headLeft' })]),
    scene(160, [...lines(), ['bows', -2, 12]]),
    // What became of the sword?
    scene(80, [...lines(), ...small(-2, { head: 'headWide' }), ['swordUp', 0, -16]]),
    scene(160, [...lines(), ...small(-2, { head: 'headShut', legs: 'kneels' }), ['swordFlat', 6, 0]]),
    { ...pose({ helmet: 'shut', plume: 'jolted', arms: 'out' }), eyes: 'open', ms: 160 },
    { ...pose({ helmet: 'slipping', plume: 'tall' }), eyes: 'open', ms: 80 },
    { ms: 120 },
  ],
}
