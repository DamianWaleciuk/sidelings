import { once } from '../../model/late'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows } from '../../model/recipe'
import { layProps, mirrored } from '../../model/scene'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** A pose is put together from parts, on a canvas as wide as the knight with the room of two dots on each side. */
const [WIDTH, HEIGHT] = [28, 20]

const turned = (row: string) => [...row].reverse().join('')
/** Blanks round it, so that it can be read over other things. */
const boxed = (rows: Grid): Grid => rows.map(row => row.padEnd(Math.max(...rows.map(({ length }) => length)), '.').replaceAll('.', ' '))

/** With the foot of the plume in the middle. */
const DOME = ['........OOOOPP', '......OOOOOOPP', '.....OOOOOOOPP']
const BROW = '.....OO.....PP'
/** The slots for the eyes, the slits in the cheeks, and the guard down to the collar. */
const FACE = [...Array<string>(4).fill('.....OO.....OO'), '.....OOOO...OO', '.....OOOOOO.OO', '.....OO.O.O.OO', '......OOOOO.OO', ...Array<string>(4).fill('............OO')]

const parts = once(() => ({
  // Helmets, from the dome to the chin, as wide as the canvas.
  open: mirrored([...DOME, BROW, ...FACE]),
  /** Turned to the left: the guard goes along and is seen from its side, and more of the other cheek shows. */
  turned: [
    '.......OOOPPPPOOOOO.........', '.....OOOOOPPPPOOOOOOO.......', '....OOOOOOPPPPOOOOOOOOO.....', '....OO....PPPP......OOOO....',
    ...Array<string>(4).fill('....OO......OO......OOOO....'),
    '....OOO...OOOO...OOOOOOO....', '....OOOOO.OOOO.OOOOOOOOO....', '....O.O.O.OOOO.O.O.OOOOO....', '.....OOOO.OOOO.OOOOOOOO.....', ...Array<string>(4).fill('..........OOOO..............'),
  ],
  /** The bright visor on its way down, over the brow. */
  slipping: mirrored(['.......SSSSSSS', '.....SSSSSSSSS', '....SSSSSSSSSS', '....SSSSSSSSSS', ...FACE]),
  /** Shut: one plate from ear to ear with a dark line to look out of. The builder's eyes drown in the steel. */
  shut: mirrored([...DOME, '.....OOOOOOOPP', '....SS........', ...Array<string>(4).fill('....SSSSSSSSSS'), '.....SS.SS.SSS', '......SS.SS.SS', '........SSSSSS']),
  /** Flung up too far, it stands over the dome. */
  flung: mirrored(['......SS.SS.SS', '.....SSSSSSSSS', '....SSSSSSSSSS', '....SSSSSSSSSS', '........OOOOOO', '......OOOOOOOO', '.....OOOOOOOOO', FACE[0]!, ...FACE]),

  // Plumes, 24 dots wide, in two sweeps from the top of the dome.
  rest: mirrored(['......PPPP..', '....PPPPPPPP', '...PPP..PPPP', '...PP....PPP']),
  jolted: mirrored(['PP....PPP...', 'PPPP.PPPPPP.', '..PPPPPPPPPP', '......PPPPPP']),
  tall: mirrored(['......PPP.PP', '......PPPPPP', '.......PPPPP', '........PPPP']),
  /** Leaning to the left. */
  swept: ['......PPPPPPP...........', '....PPPPPPPPPPPP........', '...PPPP..PPPPPPPPPP.....', '...PP......PPPP.PPP.....'],
  bent: ['....PPPPPPPP............', '..PPPPPPPPPPPPP.........', 'PPPPP...PPPPPPPP........', 'PPP.......PPPPPP........', 'PP......................', 'P.......................'],
  fallen: ['........................', '......PPPPPPPP..........', '..PPPPPPPPPPPPPP........', 'PPPPPP..PPPPPPPP........', 'PPP.....................', ...Array<string>(4).fill('PP......................'), '.P......................'],
  /** Knocked off its top, it hangs beside the cheek. */
  hanging: [...['', 'PP..', 'PPPP', '.PPP', 'PPPP', 'PP.P', 'PPPP', '.PPP', 'PPPP', '.PPP', 'PPP.', 'PP..'].map(row => row.padEnd(24, '.'))],

  // From the neck down, without the arms.
  collar: mirrored(['........GGGGGG', '........GGGGGG', '..........GGGG', '............GG']),
  // The left arms, from the shoulder; the right ones are these turned round.
  down: ['...OOO..', '..OOOOO.', '..OO.OO.', '..OOOOO.'],
  hip: ['...OOO..', '.OOOOOSS', 'OO..OSSS', '.OOO.SSS'],
  out: ['...OOO..', 'SS.OOOO.', 'SSSOOOO.', 'SS.OO...'],
  up: ['OO.OOO..', 'OOOOOOO.', '.OOOOOO.', '...OOOO.'],
  /** The rest of a raised arm, and the fist at its end. */
  forearm: ['OO..', 'OO..', 'OO..', 'OO..'],
  fist: boxed(['.SSS', 'SSSS', 'SSSS', '.SS.']),
} satisfies Special['props']))

type Part = keyof ReturnType<typeof parts>
type Pose = { left: HalfRows; right: HalfRows }
type Helmet = 'open' | 'turned' | 'slipping' | 'shut' | 'flung'
type Plume = 'rest' | 'jolted' | 'tall' | 'swept' | 'bent' | 'fallen' | 'hanging'
type Arm = 'down' | 'hip' | 'out' | 'up'

type Parts = {
  helmet?: Helmet
  plume?: Plume
  /** The plume leans, and the head turns, to the right. */
  isTurned?: boolean
  arms?: Arm | readonly [Arm, Arm]
  front?: readonly Placed[]
}

/** The knight in those parts, as the two halves a scene and an own act take. */
export function pose({ helmet = 'open', plume = 'rest', isTurned = false, arms = 'down', front = [] }: Parts = {}): Pose {
  const [left, right] = typeof arms === 'string' ? ([arms, arms] as const) : arms
  const top = helmet === 'flung' ? 0 : 4
  const grid = layProps(Array<string>(HEIGHT).fill('.'.repeat(WIDTH)), parts(), [
    ['collar', 0, 16],
    [left, 0, 16],
    [right, 20, 16, 'flip'],
    isTurned ? [helmet, 0, top, 'flip'] : [helmet, 0, top],
    isTurned ? [plume, 2, 0, 'flip'] : [plume, 2, 0],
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
  const arm: readonly Placed[] = [['forearm', 0, 12], ['forearm', 0, 8], ...(row === 0 ? [['forearm', 0, 4] as const] : []), ['fist', inwards, row]]
  return side === 'left' ? arm : arm.map(([name, x, y]): Placed => [name, WIDTH - parts()[name as Part][0]!.length - x, y, 'flip'])
}
const KNOCKING = { helmet: 'shut', arms: ['up', 'hip'] } as const satisfies Parts

/** The visor falls shut by itself. Two knocks, and it is open; somebody will hear of this. The plume is put straight, and has a will of its own. */
export const SIGNATURE = once(() => [
  act({}, 'open', 160),
  act({ plume: 'tall' }, 'right', 120),
  act({ helmet: 'slipping', plume: 'tall', arms: 'out' }, 'open', 80),
  act({ helmet: 'shut', plume: 'jolted', arms: 'out' }, 'open', 240),
  act({ helmet: 'shut' }, 'open', 240),
  act({ helmet: 'shut', arms: ['out', 'hip'] }, 'open', 80),
  act({ ...KNOCKING, front: raised('left', 4) }, 'open', 120),
  act({ ...KNOCKING, plume: 'swept', isTurned: true, front: raised('left', 4, 4) }, 'open', 80),
  act({ ...KNOCKING, front: raised('left', 4) }, 'open', 120),
  act({ ...KNOCKING, plume: 'bent', isTurned: true, front: raised('left', 4, 4) }, 'open', 80),
  // Now it is up, and the plume is off.
  act({ ...KNOCKING, helmet: 'flung', plume: 'hanging', isTurned: true, front: raised('left', 4) }, 'open', 240),
  act({ plume: 'fallen', isTurned: true, arms: ['out', 'hip'] }, 'open', 80),
  act({ plume: 'bent', isTurned: true, arms: 'hip' }, 'boredLeft', 320),
  // No, no, no. The plume is always late.
  act({ helmet: 'turned', plume: 'swept', arms: 'hip' }, 'closed', 200),
  act({ plume: 'bent', arms: 'hip' }, 'closed', 80),
  act({ helmet: 'turned', plume: 'swept', isTurned: true, arms: 'hip' }, 'closed', 200),
  act({ plume: 'bent', isTurned: true, arms: 'hip' }, 'closed', 80),
  act({ helmet: 'turned', plume: 'bent', arms: ['hip', 'out'] }, 'closed', 160),
  act({ plume: 'swept', isTurned: true, arms: ['hip', 'up'], front: raised('right', 0) }, 'right', 160),
  act({ plume: 'tall', arms: ['hip', 'up'], front: raised('right', 0, 4) }, 'smiling', 240),
  act({ plume: 'tall', arms: ['hip', 'out'] }, 'smiling', 100),
  act({ arms: 'hip' }, 'smiling', 200),
  act({ plume: 'swept', arms: 'hip' }, 'left', 100),
  act({ plume: 'fallen', arms: 'hip' }, 'boredLeft', 320),
] as const)

/** The knight from head to foot, 14 dots wide, as it has to get about. */
const SWEEPS = ['...PPPPPPPP...', '.PPPPPPPPPPPP.', 'PPP..PPPP..PPP', 'PP....PP....PP']
const CROWN = boxed(['...OOOPPOOO...', '.OOOOOPPOOOOO.', 'OOOOOOPPOOOOOO', 'OOOOOOPPOOOOOO'])
const JAW = boxed(['OOOOO.OO.OOOOO', 'O.O.O.OO.O.O.O', 'OOOOO.OO.OOOOO', '.OOOO.OO.OOOO.'])
/** A head with such eyes, each in a slot of four dots. */
const faced = (eye: readonly [string, string, string, string], plume: Grid = SWEEPS): Grid => [...plume, ...CROWN, ...boxed(eye.map(row => `OO${row}OO${row}OO`)), ...JAW]

/** The sword, longer than the one who swings it. */
const HILT = ['GGGGGGGG', 'GGGGGGGG', '...GG...', '..GGGG..']
const SLANT = Array.from({ length: 12 }, (_, row) => `${'.'.repeat(15 - row)}SSSS`)

const props = once(() => ({
  head: faced(['....', '.EE.', '.EE.', '....']),
  headLeft: faced(['....', 'EE..', 'EE..', '....']),
  headWide: faced(['EEEE', 'E..E', 'E..E', 'EEEE'], ['PP..PPPPPP..PP', 'PPPPPPPPPPPPPP', '...PPPPPPPP...', '.....PPPP.....']),
  headSighs: faced(['....', '....', 'EEEE', '....'], ['', '..PPPPPPPPPP..', 'PPPPPPPPPPPPPP', 'PPP........PPP']),
  headShut: [...SWEEPS, ...CROWN, ...boxed(['SS..........SS', ...Array<string>(4).fill('SSSSSSSSSSSSSS'), '.SS.SS..SS.SS.', '..SS.SSSS.SS..', '....SSSSSS....'])],
  /** Bent low: the plume comes over the brow. */
  headBows: faced(['....', '....', 'EEEE', '....'], ['...OOOOOOOO...', '.OOOOOOOOOOOO.', '.OOOOOOOOOOOO.', 'OOOOOOOOOOOOOO']).map((row, at) => ({ 4: ' PPPPPPPPPPPP ', 5: 'PPPPPPPPPPPPPP', 6: 'PPP  PPPP  PPP', 7: 'PP    PP    PP' })[at] ?? row),
  body: ['.OOOOOGGOOOOO.', 'OOOOOOGGOOOOOO', 'OO.OOOGGOOO.OO', 'SS..OO..OO..SS'],
  /** The arms held out to the right, to what it holds. */
  bodyHolds: ['.OOOOOGGOOOO..', 'OOOOOOGGOOOOSS', '.O.OOOGGOOOOSS', '....OO..OO....'],
  /** Held out at the side, for a bow. */
  hand: ['SS.', 'SSS', '.S.'],
  stands: ['...OO....OO...', '...OO....OO...', '..OOO....OOO..', '.OOOO....OOOO.'],
  strides: ['...OOO..OOO...', '..OO......OO..', '.OO........OO.', 'OOO........OOO'],
  passes: ['....OO..OO....', '.....OOOO.....', '....OOO.......', '...OOOO.......'],
  /** Pulled up: it hangs in the air. */
  tucked: ['..OOO..OOO....', '.OO...OO......', '', ''],
  tiptoes: ['....OO..OO....', '....OO..OO....', '....OO..OO....', '.....O...O....'],

  swordUp: ['...SS...', ...Array<string>(15).fill('..SSSS..'), ...HILT],
  swordFlat: ['..GG................', 'GGGGSSSSSSSSSSSSSSS.', 'GGGGSSSSSSSSSSSSSSSS', '..GG................'],
  swordSlant: [...SLANT, '.GGGSS..........', '..GGG...........', '.GGGGG..........', 'GGG.GG..........'],
  swordDown: ['GGG.GG..........', '.GGGGG..........', '..GGG...........', '.GGGSS..........', ...[...SLANT].reverse()],
  slashDown: ['..SS', '..SS', '.SSS', ...Array<string>(7).fill('.SS.'), '.SSS', '..SS', '..SS', '...S'],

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
/** The small knight with its feet on the ground, or sunk by so many dots: it crouches, or comes up behind something. */
const small = (x: number, { head = 'head', body = 'body', legs = 'stands' }: Small = {}, sunk = 0): Placed[] => [
  [legs, x, 20 + sunk],
  [body, x, 16 + sunk],
  [head, x, sunk],
]
/** A bow: the head comes down so many dots over the body. */
const bow = (depth: 4 | 8, head: Prop = 'headBows'): Placed[] => [['stands', -2, 20], ['hand', 12, 12], [head, -2, depth]]

const KNOT: Placed = ['knot', 12, 8]
/** The three lines, the one in the middle so many dots out of place. */
const lines = (slipped = 0): Placed[] => [['lineA', 15, 12], ['lineK', 15 + slipped, 16], ['lineL', 15, 20]]
const scene = (ms: number, over: readonly Placed[], behind: readonly Placed[] = []): SceneStep => ({ isGone: true, behind, over, ms })
const HOLDS = { body: 'bodyHolds', legs: 'strides' } as const satisfies Small

/** A tangle falls before it. It comes round that, sighs and draws a sword larger than itself: three cuts, three straight lines, a bow. And one that slips by a dot. */
export const SPECIAL: Special = {
  palette: { K: '#ff7ab8', L: '#7be08a', A: '#ffad5c', W: '#cfd6e4' },
  props,
  steps: () => [
    { ...pose({ plume: 'swept' }), eyes: 'open', ms: 160 },
    { ...pose({ plume: 'jolted', arms: 'out' }), eyes: 'open', over: [['knotFlat', 6, -4]], ms: 80 },
    { ...pose({ helmet: 'slipping', plume: 'jolted', arms: 'out' }), eyes: 'none', lift: -8, over: [['knot', 8, -4]], ms: 80 },
    scene(100, [['knotFlat', 12, 16], ['dust', -2, 22]]),
    scene(80, [['knot', 12, 4]]),
    scene(80, [KNOT], small(10, { head: 'headWide' }, 12)),
    scene(160, [KNOT], small(10, { head: 'headWide' }, 4)),
    // Out from behind it, with an eye on it.
    scene(100, [KNOT, ...small(8, { legs: 'strides', head: 'headLeft' })]),
    scene(100, [KNOT, ...small(4, { legs: 'passes' })]),
    scene(100, [KNOT, ...small(-2, { legs: 'strides', head: 'headLeft' })]),
    scene(120, [KNOT, ...small(-2)]),
    // A sigh, out of the visor.
    scene(160, [KNOT, ...small(-2, { head: 'headSighs' }, 4)]),
    scene(160, [KNOT, ...small(-2, { head: 'headSighs' }, 4), ['puff', 12, 12]]),
    // The sword, and there is always more of it.
    scene(80, [KNOT, ['swordUp', 8, 12], ...small(-2, HOLDS)]),
    scene(80, [KNOT, ...small(-2, HOLDS), ['swordUp', 10, 8]]),
    scene(120, [KNOT, ...small(-2, { ...HOLDS, head: 'headWide' }), ['swordUp', 10, 0]]),
    // It is heavier than its knight.
    scene(80, [KNOT, ...small(0, { ...HOLDS, head: 'headWide', legs: 'tucked' }), ['swordDown', 10, 8]]),
    scene(120, [KNOT, ...small(-2, { head: 'headSighs', body: 'bodyHolds' }, 4), ['swordFlat', 8, 20]]),
    scene(100, [KNOT, ...small(-2, { head: 'headWide', body: 'bodyHolds' }, 4), ['swordSlant', 10, 4]]),
    scene(100, [KNOT, ...small(-2, { head: 'headWide', ...HOLDS }), ['swordUp', 10, 0]]),
    // One, two, three.
    scene(80, [KNOT, ...small(0, HOLDS), ['swordDown', 10, 8]]),
    scene(80, [['knotFlat', 12, 8], ['knotFlat', 12, 16], ...small(-2, HOLDS), ['swordUp', 10, 0]]),
    scene(80, [['knotFlat', 12, 4], ['knotFlat', 12, 16], ...small(0, HOLDS), ['swordFlat', 12, 12]]),
    scene(80, [['knotFlat', 12, 4], ['knotFlat', 12, 16], ...small(-2, HOLDS), ['swordSlant', 10, 0]]),
    scene(80, [['knotFlat', 8, 16], ['knotFlat', 20, 16], ...small(0, { ...HOLDS, head: 'headWide', legs: 'tucked' }), ['slashDown', 18, 8]]),
    // It comes apart.
    scene(80, [['curlA', 14, 4], ['curlK', 14, 12], ['curlL', 12, 20], ...small(-2, { head: 'headLeft', body: 'bodyHolds' }), ['swordUp', 10, -12]]),
    scene(80, [['curlL', 14, 20], ['curlK', 14, 16], ['curlA', 14, 8], ...small(-2)]),
    scene(160, [...lines(), ['glint', 22, 8], ...small(-2)]),
    // A bow.
    scene(80, [...lines(), ...bow(4, 'headSighs')]),
    scene(200, [...lines(), ...bow(8)]),
    // Clink.
    scene(120, [...lines(2), ...bow(8, 'headWide')]),
    scene(200, [...lines(2), ...small(-2, { head: 'headWide' })]),
    scene(160, [...lines(2), ...small(-2, { head: 'headSighs' }, 4)]),
    scene(100, [...lines(2), ...small(0, { legs: 'tiptoes', body: 'bodyHolds' })]),
    scene(120, [...lines(), ...small(0, { legs: 'strides', body: 'bodyHolds' })]),
    scene(100, [...lines(), ...small(-2, { legs: 'tiptoes', head: 'headLeft' })]),
    scene(80, [...lines(), ...bow(4, 'headSighs')]),
    scene(120, [...lines(), ...bow(8)]),
    // What became of the sword?
    scene(80, [...lines(), ...small(-2, { head: 'headWide' }), ['swordUp', 0, -16]]),
    scene(160, [...lines(), ...small(-2, { head: 'headShut' }, 4), ['swordFlat', 6, 0]]),
    { ...pose({ helmet: 'shut', plume: 'jolted', arms: 'out' }), eyes: 'none', ms: 160 },
    { ...pose({ helmet: 'slipping', plume: 'tall' }), eyes: 'open', ms: 80 },
    { ms: 120 },
  ],
}
