import { once } from '../../model/late'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows } from '../../model/recipe'
import { layProps, mirrored } from '../../model/scene'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** A pose is put together from parts, on a canvas as wide as the pet with the room on its sides. */
const [WIDTH, HEIGHT, SIDE] = [28, 20, 2]

const turned = (row: string) => [...row].reverse().join('')
/** Blanks round it, so that it can be read over other things. */
const boxed = (rows: Grid): Grid => rows.map(row => row.padEnd(Math.max(...rows.map(({ length }) => length)), '.').replaceAll('.', ' '))

/** From the horns to the chin, with nothing in the face. */
const FACE_ROWS: Grid = [
  '..H.........', '.HH...OOO...', '.HHH.O   O..', '..HHO     OO', '....O       ', '....O       ', 'O...O       ', 'OO..O       ', '.OOOO       ', '.O  O       ', '..O O       ', '...OO       ', '.....OO     ',
]
const withEars = (rows: Readonly<Record<number, string>>): Grid => mirrored(FACE_ROWS.map((row, at) => rows[at] ?? row))

const PARTS = {
  head: withEars({}),
  // Its ears: pricked up, and laid back.
  alert: withEars({ 4: 'O...O       ', 5: 'OO..O       ', 6: 'O.O.O       ', 7: '.O.OO       ', 8: '.O  O       ', 9: '..O O       ', 10: '...OO       ' }),
  meek: withEars({ 6: '....O       ', 7: '....O       ', 8: '...OO       ', 9: '..O O       ', 10: '.O  O       ', 11: 'OOOOO       ' }),
  // One horn is off, with a plaster where it was, and an ear hangs.
  headBeaten: [
    '..H.....................', '.HH...OOO....OOO........', '.HHH.O   O..O   O.......', '..HHO     OO     OKK....', '....O             KK....', '....O             KKO...', '....O              O...O', '....O              O.OOO', '...OO              OO.O.', '..O O              O..O.', '.O  O              O.O..', 'OOOOO              OO...', '.....OO          OO.....',
  ],
  hornOff: ['..HH....', '.HHH....', 'HHHH.H..', '.HHHHH..'],
  // Close to somebody, it fills all there is.
  near: mirrored(['..HH..........', '.HHH....OOOO..', '.HHHH.OO    O.', '.HHHOO       O', '..HO          ', 'O.O           ', 'OOO           ', 'O O           ', '.OO           ', '..O           ', '..O           ', '..O           ', '..O           ', '..O           ', '..O           ', '..O           ', '...O          ', '....OO        ', '......OOO     ', '.........OOOOO']),
  nearer: mirrored(['.HH...........', '.HHH...OOOOOO.', '.HHHHOO      O', '.HHHO         ', '.OO           ', '.O            ', 'O             ', 'O             ', 'O             ', 'O             ', 'O             ', 'O             ', 'O             ', 'O             ', 'O             ', '.O            ', '.O            ', '..OO          ', '....OOO       ', '.......OOOOOOO']),

  // From the neck down, without the arms.
  sits: mirrored(['.......O......', '.......O......', '......O.......', '......O.......', '......O.......', '.......O......', '.....OOOO.....']),
  tiptoe: mirrored(['........O.....', '........O.....', '.......O......', '.......O......', '........O.....', '........O...OO', '......OOO..O..']),
  crouches: mirrored(['', '', '', '......OO......', '.....O........', '....O.........', '....OOOOO..OOO']),
  flies: mirrored(['........O.....', '........O.....', '........O...OO', '.......O..OO..', '......O..O....', '.......OOO....']),

  // The left arms, from the shoulder; the right ones are these turned round.
  holds: ['......', '.....O..', '....O...', '....O.OO', '.....OOO'],
  down: ['.....O..', '....O...', '....O...', '...OO...', '..O.O...'],
  out: ['', '.OO..OO.', 'OOOOOO..', '.OO.....'],
  up: ['O.O.....', 'OOOO....', '.OOO....', '..OO....', '..OO....', '...OO...', '....OO..', '.....OO.'],
  hip: ['.....OO.', '...OO...', '..O.....', '...OO...', '.....OO.'],
  behind: ['.....OO.', '....O...', '....O...', '.....OO.'],
  /** Four fingers before the mouth. */
  claw: boxed(['O.O.O...', 'O.O.O...', 'OOOOO.OO', 'OOOOOOOO', 'OOOOOOO.', '.OOOOO..', '..OOOO..', '..OOOO..']),
  clawLow: boxed(['O.O.O...', 'OOOOO.OO', 'OOOOOOO.', '.OOOOO..']),

  // Its tail: the tip in its claws, and where it goes when nobody holds it.
  tip: ['...DD...', '..DDDD..', '.DDDDDD.', 'DD.DD.DD', '...OO...', '...OO...', '...OO...', 'OOOOOOOO'],
  /** Trodden on, with a kink in it. */
  kinked: ['...OOO..', '..OO.OO.', '.DDD..OO', 'DDDDD.OO', '.DDD..OO', '..D...OO', 'OOOOOOOO'],
  low: ['....D.', '...DDD', '..DDDDD', '....D..', '....O..', '.OOO...'],
  peeks: boxed(['..DD..', '.DDDD.', 'DDDDDD', 'DDDDDD']),
  raised: boxed(['..DD..', '.DDDD.', 'DDDDDD', 'D.DD.D', '..OO..', '..OO..', '..OO..', '...O..']),
  wavesIn: boxed(['DDDD..', 'DDDDD.', 'DDDDDD', '.DDD.D', '..OO..', '...OO.', '...OO.', '...O..']),
  wavesOut: boxed(['..DDDD', '.DDDDD', 'DDDDDD', 'D.DDD.', '..OO..', '.OO...', '.OO...', '..OO..']),
  stem: ['...O', '..OO', '.OO', 'OO'],

  // Mouths, 16 dots wide, from the row under the eyes.
  grin: mirrored(['.W......', '.WW.....', '..WWWWWW', '...W.W..']),
  broad: mirrored(['WW......', 'WWWWWWWW', '.W.W.W.W', '.WWWWWWW']),
  flat: mirrored(['', '', '....WWWW']),
  whistle: mirrored(['', '......WW', '......W.', '......WW']),
  gape: mirrored(['', '...WWWWW', '...W....', '...WWWWW']),
  puff: mirrored(['.PP.....', 'PPPP....', 'PPPP..WW', '.PP...WW']),
  // Close by, 28 dots wide.
  whisper: mirrored(['', '', '', '', '', '..........WWWW', '..........W...', '..........WWWW']),
  whisperWide: mirrored(['', '', '', '', '........WWWWWW', '........W.....', '........W.....', '........WWWWWW']),
  smirk: mirrored(['', '', '', '.......W......', '.......WW.....', '........WWWWWW', '.........W.W..']),
  grins: mirrored(['', '...WW.........', '...WWW........', '....WWWWWWWWWW', '....W..W..W..W', '.....WWWWWWWWW']),
  grinsWide: mirrored(['WW............', 'WWWW..........', 'WWWWWWWWWWWWWW', 'WW..WW..WW..WW', 'WW..WW..WW..WW', '.WWWWWWWWWWWWW', '...WW..WW..WW.', '....WWWWWWWWWW']),

  // Its eyes, when the head is not where it belongs.
  open: ['.EE......EE.', '.EE......EE.'],
  left: ['EE......EE..', 'EE......EE..'],
  right: ['..EE......EE', '..EE......EE'],
  closed: ['', 'EEEE....EEEE'],
  smiling: ['.EE......EE.', 'E..E....E..E'],
  large: ['EEEE....EEEE', 'E..E....E..E', 'E..E....E..E', 'EEEE....EEEE'],
  narrow: ['E..........E', 'EEEE....EEEE'],
  // Round those that the builder draws.
  slits: mirrored(['......EE......', '......EEEEEE..', '........EEEE..']),
} as const satisfies Special['props']

type Part = keyof typeof PARTS
type Pose = { left: HalfRows; right: HalfRows }

/** The row each arm begins in. */
const ARMS = { holds: 13, down: 13, out: 12, up: 6, hip: 13, behind: 13 } as const satisfies Partial<Record<Part, number>>
type Arm = keyof typeof ARMS

/** Parts where they are put, as the two halves a scene and an own act take. */
export function built(parts: readonly Placed[]): Pose {
  const grid = layProps(Array<string>(HEIGHT).fill('.'.repeat(WIDTH)), PARTS, parts)
  return {
    left: Object.fromEntries(grid.map((row, at) => [at, row.slice(0, WIDTH / 2)])),
    right: Object.fromEntries(grid.map((row, at) => [at, turned(row.slice(WIDTH / 2))])),
  }
}

type Parts = {
  head?: 'head' | 'alert' | 'meek'
  /** Dots that the head is moved to the right and down. Down by whole characters, so that the eyes keep theirs. */
  at?: readonly [x: number, y: number]
  body?: 'sits' | 'tiptoe' | 'crouches' | 'flies'
  mouth?: 'grin' | 'broad' | 'flat' | 'whistle' | 'gape' | 'puff'
  /** One for both sides, or the left and the right one. */
  arms?: Arm | readonly [Arm, Arm]
  /** Without it the builder draws the eyes. */
  look?: 'open' | 'left' | 'right' | 'closed' | 'smiling' | 'large' | 'narrow'
  /** Behind all of it, such as its tail. */
  back?: readonly Placed[]
  front?: readonly Placed[]
}

/** The daemon in those parts. */
export function pose({ head = 'head', at: [x, y] = [0, 0], body = 'sits', mouth = 'grin', arms = 'down', look, back = [], front = [] }: Parts = {}): Pose {
  const [left, right] = typeof arms === 'string' ? ([arms, arms] as const) : arms
  const widthOf = (part: Part) => Math.max(...PARTS[part].map(row => row.length))
  return built([
    ...back,
    [body, 0, 13],
    [head, SIDE + x, y],
    [mouth, 6 + x, 8 + y],
    [left, 0, ARMS[left]],
    [right, WIDTH - widthOf(right), ARMS[right], 'flip'],
    ...(look === undefined ? [] : [[look, 8 + x, (look === 'large' ? 4 : 5) + y] as const]),
    ...front,
  ])
}

/** Its tail in its claws, as it sits. */
export const HOLDING: readonly Placed[] = [['tip', 10, 12]]

const act = (parts: Parts, eyes: Gaze, ms: number) => ({ ...pose(parts), eyes, ms })
const near = (parts: readonly Placed[], ms: number, eyes: Gaze = 'open') => ({ ...built(parts), eyes, ms })
const SLY: readonly Placed[] = [['near', 0, 0], ['slits', 0, 4]]

/** Is anybody there? It leans in, whispers behind its claw and grins wider than its face. Its tail has come along to wave. */
export const SIGNATURE = once(() => [
  act({ head: 'meek', arms: 'holds', front: HOLDING, body: 'crouches' }, 'left', 200),
  act({ arms: 'holds', front: HOLDING }, 'closed', 80),
  act({ head: 'alert', arms: ['holds', 'down'], body: 'tiptoe', front: HOLDING }, 'right', 220),
  act({ arms: 'hip', back: [['low', 21, 13]] }, 'boredLeft', 120),
  act({ arms: ['hip', 'out'], body: 'crouches' }, 'boredLeft', 80),
  near([...SLY, ['smirk', 0, 8], ['clawLow', 18, 16]], 100),
  near([...SLY, ['whisper', -4, 8], ['claw', 18, 8]], 160),
  near([...SLY, ['whisperWide', -4, 8], ['claw', 18, 8]], 120),
  near([...SLY, ['whisper', -4, 8], ['claw', 18, 8]], 80),
  near([...SLY, ['whisperWide', -4, 8], ['claw', 18, 8]], 160),
  near([...SLY, ['smirk', 0, 8], ['clawLow', 18, 16]], 120),
  near([...SLY, ['grins', 0, 8]], 120),
  near([['nearer', 0, 0], ['slits', 0, 4], ['grinsWide', 0, 8]], 320),
  // Its accomplice.
  act({ arms: 'hip', mouth: 'broad', front: [['peeks', 22, 8]] }, 'open', 100),
  act({ arms: 'hip', mouth: 'broad', front: [['raised', 22, 4], ['stem', 22, 12]] }, 'open', 120),
  act({ arms: 'hip', mouth: 'broad', front: [['wavesOut', 22, 4], ['stem', 22, 12]] }, 'open', 120),
  act({ arms: 'hip', mouth: 'grin', front: [['wavesIn', 22, 4], ['stem', 22, 12]] }, 'right', 160),
  act({ arms: 'hip', mouth: 'flat', front: [['wavesOut', 22, 4], ['stem', 22, 12]] }, 'right', 200),
  act({ arms: ['down', 'out'], mouth: 'flat', front: [['raised', 22, 4], ['stem', 22, 12]] }, 'right', 120),
  act({ head: 'meek', arms: 'holds', mouth: 'flat', body: 'crouches', front: HOLDING }, 'closed', 100),
  act({ head: 'alert', arms: 'holds', front: HOLDING }, 'left', 160),
  act({ arms: 'holds', front: HOLDING }, 'smiling', 280),
] as const)

const scene = (parts: Parts, ms: number, over: readonly Placed[] = [], more: Partial<SceneStep> = {}): SceneStep => ({ ...pose({ look: 'open', ...parts }), eyes: 'none', over, ms, ...more })

/** Lines of small print, left out of the paper. */
const SHEET: Grid = ['QQQQQQQQQQQQ', 'Q  Q    Q  Q', 'QQQQQQQQQQQQ', 'Q    Q    QQ', 'QQQQQQQQQQQQ', 'Q   Q     QQ', 'QQQQQQQQQQQQ', 'QQQQQQQQQQQQ']
const PRINT: Grid = ['QQQQQQQQQQQQQQQQQQQQQQQQ', 'QQ   QQ Q  QQ    Q  Q QQ', 'QQ Q    QQ   QQ Q   QQQQ', 'QQQQQQQQQQQQQQQQQQQQQQQQ']
const BLANK_ROWS: Grid = ['QQ        QQ', 'QQ        QQ', 'QQ        QQ', 'QQ QQQQQQ QQ']
const FLAME: Grid = ['...F....', '..FF....', '..FFF.F.', '.FFFF.FF', '.FF.FFFF', 'FFF..FFF', 'FF....FF', '.FF..FF.']

export const props = once(() => ({
  shadowSmall: boxed(['', 'SSSSSSSS', 'SSSSSSSS', '']),
  shadow: ['  SSSSSSSSSSSSSSSS  ', 'SSSSSSSSSSSSSSSSSSSS', 'SSSSSSSSSSSSSSSSSSSS', '  SSSSSSSSSSSSSSSS  '].map(row => `    ${row}    `),
  raised: PARTS.raised,
  ripple: ['    SSSS  SSSS  SSSS    ', '  SSSSSSSSSSSSSSSSSSSS  ', 'SSSSSSSSSSSSSSSSSSSSSSSS', '  SSSSSS  SSSS  SSSSSS  '].map(row => `  ${row}  `),
  /** Its horns and the tip of its tail, on their way to the left. */
  fins: ['....HH....HH....', '..HHH...HHH...DD', '.HHHH..HHHH..DDD', 'HHHH..HHHH...DDD', 'SSSSSSSSSSSSSSSS', '.SSSSSSSSSSSSSSS', '..SS..SSSSS..SS.', ''],
  finsDeep: ['', '', '...HHH...HHH...D', '.HHHH..HHHH...DD', 'SSSSSSSSSSSSSSSS', '.SSSSSSSSSSSSSSS', '..SS..SSSSS..SS.', ''],
  peep: ['            ', ' EE      EE ', ' EE      EE ', '            '],

  roll: boxed(['.QQQQQQQQQQQQQQQQQQ.', 'QQQQQQQQQQQQQQQQQQQQ', 'QQ...QQQQQQQQQQ...QQ', '.QQQQQQQQQQQQQQQQQQ.']),
  end: boxed(['.QQQQ.', 'QQ..QQ', 'QQ.QQQ', '.QQQQ.']),
  sheetShort: SHEET.slice(0, 4),
  sheet: [...SHEET.slice(0, 4), ...BLANK_ROWS],
  print: PRINT,
  signOne: boxed(['.XX.....', 'X..X....', 'X.X.....', '.XX.....']),
  signTwo: boxed(['.XX.....', 'X..XXX..', 'X.X.X.X.', '.XXX..X.']),
  sign: boxed(['.XX...XX', 'X..XXXX.', 'X.X.XX.X', '.XX..XXX']),
  seal: boxed(['.DDDD.', 'DD..DD', 'DD..DD', '.DDDD.']),
  pen: boxed(['......XX', '.....XXX', '....XXX.', '...XXX..', '..XXX...', '.QXX....', '.QQ.....', 'Q.......']),
  drop: boxed(['.X..', '.X..', 'XXX.', 'XXX.']),
  splash: boxed(['X..X', '.XX.', 'XXXX', '.XX.']),
  stamp: boxed(['...VV...', '..VVVV..', '..VVVV..', '...VV...', '...VV...', '.VVVVVV.', 'VVVVVVVV', 'VVVVVVVV']),

  held: boxed(['QQQQQQQQQQ', 'Q   Q   QQ', 'QQQQQQQQQQ', 'Q  Q    QQ', 'QQQQQQQQQQ', 'QDDQ   QQQ', 'QDDQQQQQQQ', 'QQQQQQQQQQ']),
  /** The end of its tail, come over from behind. */
  curls: ['...OOOO.', '..OO..OO', '.OO...DD', '.OO..DDD', 'OO...DDD', 'OO......', 'OO......', 'OO......'],
  flame: boxed(FLAME),
  flameOver: boxed(FLAME.map(turned)),
  fire: boxed(['....F.......', '...FF...F...', '..FFF..FF...', '..FFFF.FFF..', '.FFFFFFFFF.F', 'FFFF.FFFFFFF', 'FFFFFFFF.FFF', 'FFF.FFF..FFF', 'FFF..FF..FFF', '.FF......FF.', '.FFF....FFF.', '..FFFFFFFF..']),
  fireOver: boxed(['.......F....', '..F...FFF...', '.FF..FFFF...', '.FFF.FFFF.F.', 'FFFFFFFFFFF.', 'FFFFFF.FFFF.', 'FFF.FFFFFFFF', 'FFF..FFF.FFF', 'FFF..FF..FFF', '.FF......FF.', '.FFF....FFF.', '..FFFFFFFF..']),
  ember: boxed(['.F..', '.FF.', 'FFF.', '.F..']),
  ash: boxed(['..A.A...', 'A.AAA.A.', 'AAAAAAAA', '.AAAAAA.']),
  smoke: boxed(['..AA', '.AA.', '.AA.', '..AA', '.AA.', 'AA..', 'AA..', '.AA.']),
  smokeOver: boxed(['AA..', '.AA.', '.AA.', 'AA..', '.AA.', '..AA', '..AA', '.AA.']),
  puffOfSmoke: boxed(['.AA.', 'A..A', 'A..A', '.AA.']),
} satisfies Special['props']))

const SUNK: readonly Placed[] = [['shadow', -4, 20]]
const sinks = (lift: number, ms: number, parts: Parts = {}): SceneStep => scene({ head: 'alert', look: 'narrow', ...parts }, ms, SUNK, { lift })
const swims = (x: number, isBack: boolean, isDeep = false): SceneStep => ({ isGone: true, over: [[isDeep ? 'finsDeep' : 'fins', x, 16, ...(isBack ? (['flip'] as const) : [])] as Placed], ms: 80 })

/** The contract, with so much of it on the floor, and what is done to it. The daemon stands on it. */
const SIGNING = { lift: 4 }
const paper = (...more: readonly Placed[]): Placed[] => [['sheet', 12, 12], ['print', 0, 20], ['end', -2, 20], ...more]
const OFFER: Parts = { arms: ['out', 'hip'], mouth: 'broad' }

const BOW: Parts = { head: 'meek', at: [0, 4], body: 'crouches', arms: ['hip', 'down'], look: 'closed' }
const burns = (parts: Parts, fire: Placed, ms: number, more: Partial<SceneStep> = {}) => scene({ head: 'meek', ...parts }, ms, [fire], more)
/** With one hand after the other, on what is left of it. */
const beats = (x: -2 | 2, fire: readonly Placed[]): SceneStep => scene({ head: 'meek', at: [x, x < 0 ? 4 : 0], body: 'crouches', arms: x < 0 ? ['up', 'down'] : ['down', 'up'], look: x < 0 ? 'closed' : 'large', mouth: 'flat' }, 80, fire)

/** It sinks into its own shadow and circles like a shark. Up it comes with a contract longer than itself, which signs itself, and which its own tail sets on fire. That never happened. */
export const SPECIAL: Special = {
  palette: { S: '#7a5cf0', Q: '#d9b26a', X: '#4aa8ff', V: '#6fcf8a', F: '#ff9d2e', A: '#8d93a6' },
  props,
  steps: () => [
    scene({ head: 'alert', arms: 'holds', front: HOLDING, look: 'left' }, 160),
    scene({ arms: 'hip', look: 'right' }, 120, [['shadowSmall', 8, 20]]),
    sinks(0, 80, { arms: 'up', look: 'large', mouth: 'flat' }),
    sinks(-4, 80, { arms: 'up' }),
    sinks(-8, 80),
    sinks(-12, 80),
    sinks(-16, 160),
    swims(4, false),
    swims(-4, false),
    swims(-2, true, true),
    swims(4, true),
    swims(10, true),
    swims(6, false, true),
    { isGone: true, over: SUNK, ms: 160 },
    { isGone: true, over: [...SUNK, ['peep', 6, 20]], ms: 200 },
    { isGone: true, over: [['ripple', -2, 20]], ms: 80 },
    scene({ body: 'flies', arms: 'up', mouth: 'broad', look: 'large' }, 120, [['roll', 2, 0], ['ripple', -2, 20]], SIGNING),
    scene({ ...OFFER, arms: ['up', 'hip'] }, 80, [['sheetShort', 12, 12], ['end', 14, 16]], SIGNING),
    scene({ ...OFFER, look: 'left' }, 80, [['sheet', 12, 12], ['print', 8, 20], ['end', 4, 20]], SIGNING),
    scene({ ...OFFER, look: 'left' }, 80, paper(), SIGNING),
    scene({ ...OFFER, look: 'narrow' }, 200, paper(['pen', -2, 12]), SIGNING),
    scene({ ...OFFER, look: 'left' }, 80, paper(['pen', -2, 8], ['drop', -2, 16]), SIGNING),
    scene({ ...OFFER, look: 'large', mouth: 'flat' }, 100, paper(['splash', 0, 20]), SIGNING),
    scene({ look: 'right', mouth: 'flat' }, 80, paper(['signOne', 14, 16]), SIGNING),
    scene({ look: 'right', mouth: 'gape', arms: 'out' }, 80, paper(['signTwo', 14, 16]), SIGNING),
    scene({ look: 'large', mouth: 'broad', arms: ['up', 'down'] }, 140, paper(['sign', 14, 16]), SIGNING),
    scene({ look: 'narrow', mouth: 'broad', arms: ['hip', 'up'] }, 80, paper(['sign', 14, 16], ['stamp', 16, 0]), SIGNING),
    scene({ look: 'closed', mouth: 'broad', body: 'crouches' }, 80, paper(['sign', 14, 16], ['stamp', 14, 8])),
    scene({ look: 'smiling', mouth: 'broad', arms: ['up', 'out'] }, 160, paper(['sign', 14, 16], ['seal', 16, 12]), SIGNING),
    // Pleased to do business.
    scene(BOW, 100, [['held', 16, 0]]),
    scene(BOW, 120, [['held', 16, 0], ['curls', 8, 0]]),
    scene({ ...BOW, mouth: 'broad' }, 120, [['held', 16, 0], ['curls', 8, 0], ['ember', 14, 0]]),
    burns({ look: 'right', mouth: 'flat', arms: ['down', 'out'] }, ['flame', 18, 4], 120),
    burns({ look: 'large', mouth: 'gape', arms: ['up', 'out'] }, ['flameOver', 18, 4], 100),
    burns({ look: 'closed', mouth: 'puff', arms: ['hip', 'out'], at: [-2, 0] }, ['flame', 18, 4], 120),
    burns({ look: 'closed', mouth: 'whistle', arms: ['hip', 'out'] }, ['fire', 14, 4], 80),
    burns({ look: 'large', mouth: 'gape', arms: 'up', body: 'flies' }, ['fireOver', 14, 12], 100, SIGNING),
    beats(-2, [['flame', 8, 16]]),
    burns({ look: 'closed', mouth: 'flat', arms: 'out', body: 'crouches' }, ['flame', 8, 16], 80),
    beats(2, [['flameOver', 8, 16]]),
    beats(2, [['ash', 8, 20], ['puffOfSmoke', -2, 8]]),
    scene({ arms: 'behind', look: 'left', mouth: 'whistle' }, 200, [['smoke', -2, 16], ['smokeOver', 22, 16]]),
    scene({ arms: 'behind', look: 'right', mouth: 'whistle', body: 'tiptoe' }, 160, [['smokeOver', -2, 12], ['raised', 20, 8], ['ember', 20, 4]]),
    scene({ head: 'alert', arms: 'holds', front: HOLDING, look: 'large', mouth: 'flat' }, 80, [['puffOfSmoke', 8, 16]]),
    scene({ arms: 'holds', front: HOLDING, look: 'smiling' }, 240),
  ],
}

/** Without the room at the sides, where a beaten one does not reach. */
export const within = (rows: HalfRows): HalfRows => Object.fromEntries(Object.entries(rows).map(([at, row]) => [at, row.slice(SIDE)]))
