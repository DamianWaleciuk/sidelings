import { once } from '../../model/late'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows } from '../../model/recipe'
import { layProps, mirrored } from '../../model/scene'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** A pose is put together from bones, on a canvas as wide as the pet with the room on its sides. */
const [WIDTH, HEIGHT, SIDE] = [28, 20, 2]
/** Where the skull sits, and where the body under it begins. */
const [SKULL_X, NECK] = [6, 12]

const turned = (row: string) => [...row].reverse().join('')
/** Blanks round it, so that it can be read over other bones. */
const boxed = (rows: Grid): Grid => rows.map(row => row.padEnd(Math.max(...rows.map(({ length }) => length)), '.').replaceAll('.', ' '))
const upsideDown = (rows: Grid): Grid => [...rows].reverse()

const JAW: Grid = ['OO......OO', 'OO.OOOO.OO', 'OOOOOOOOOO', '.OOOOOOOO.']

const BONES = {
  // Tall and narrow, with moss on the crown and a flower in it. They are in the upper row of characters alone, so that they keep their colours.
  skull: mirrored(['....V.F.', '..OOVVFF', '.OOOVVFF', '.O    OO', '.O    OO', '.O    OO', '.O    O ', '.O    O ', '..O OOOO']),
  // On its hinges: shut, ajar, and as wide as it goes.
  shut: ['...O        O...', '...OOOOOOOOOO...', '....OOOOOOOO....'],
  ajar: ['...O        O...', '...O        O...', '...O        O...', '...OOOOOOOOOO...', '....OOOOOOOO....'],
  wide: ['...O        O...', '...O        O...', '...O        O...', '...O        O...', '...O        O...', '...OOOOOOOOOO...', '....OOOOOOOO....'],
  aside: ['.O          O...', '.OOOOOOOOOO.....', '..OOOOOOOO......'],
  // Off them, and put back the wrong way up, with room round it.
  jaw: boxed(JAW),
  jawOver: boxed(['', ...upsideDown(JAW).map(row => `..${row}..`), '', '']),
  // The same in its lap.
  lap: boxed(['', ...JAW.map(row => `..${row}..`), '']),
  lapOver: boxed(['', ...upsideDown(JAW).map(row => `..${row}..`), '']),

  // From the neck down, without the arms.
  sits: mirrored(['.............O', '......OOOOOOOO', '.............O', '.......OOOOOOO', '.............O', '........OOOOOO', '.............O', '.....OOO..OOOO']),
  // The ribs lie one upon the other.
  slumps: mirrored(['', '', '.............O', '.....OOOOOOOOO', '......OOOOOOOO', '.............O', '.......OOOOOOO', '....OOOO..OOOO']),
  // Nearly all of it under the skull.
  sinks: mirrored(['', '', '', '', '....OOOOOOOOOO', '.............O', '.....OOOOOOOOO', '..OOOO.OOOOOOO']),
  leans: ['...........OO...............', '....OOOOOOOOOOOOOOO.........', '............OO..............', '......OOOOOOOOOOOOOO........', '.............OO.............', '........OOOOOOOOOOOO........', '.............OO.............', '.....OOO..OOOOOOOO..OOO.....'],
  // In the air, with its legs hanging.
  hangs: mirrored(['.............O', '......OOOOOOOO', '.............O', '.......OOOOOOO', '........OOOOOO', '........O..O..', '........O.....', '......OOO.....']),
  ribs: mirrored(['.......O', 'OOOOOOOO', '.......O', '.OOOOOOO', '.......O', '..OOOOOO', '.......O', '....OOOO']),

  // Some of them are broken.
  broken: ['.............OO.............', '......OOO..OOOO.............', '...........O.OO.O..OO.......', '.......OOOOOOOO...OO........', '............OO..............', '........OO.OOO.OOOO.........', '.............OO.............', '.....OOO..OOOOOOOO..........'],

  // The left arms, from the shoulder; the right ones are these turned round.
  rest: ['.....O', '....O', '....O', '...O', '...O', '..OOO', '..OO.O'],
  low: ['', '', '....O', '...O', '..O', '..OOO', '..OO.O'],
  out: ['O.O.......', 'O.O.......', 'OOOO...O..', '.OOOOOOOOO'],
  up: ['O.O.O', 'O.O.O', 'OOOOO', '.OOO', '..O', '..O', '..O', '..OO', '..OO', '..O', '...O', '...O', '....O', '.....O'],
  half: ['O.O.O', 'OOOOO', '.OOO', '..O', '..O', '..OO..', '...OOO'],
  // On the ribs, as on a xylophone.
  hit: ['.....O....', '...OO.....', '..O   OO .', '..OOOOOOOO', '...O  OO .'],
  // The elbow on the knee, and the fist under the chin.
  chin: ['   OOOOO', '   OOOOO', '   OOO  ', '....OO ', '....OO ', '...OO  ', '...OO  ', '..OOOO ', '..OOOO '],
  // Drumming on the knee, one finger after the other.
  drumOne: ['.....O....', '...OO.....', '..O.......', '.OOOOOOOO ', 'OO OO OO  ', '   OO OO  ', '   OO OO  '],
  drumTwo: ['.....O....', '...OO.....', '..O.......', '.OOOOOOOO ', 'OO OO OO  ', 'OO    OO  ', 'OO    OO  '],
  drumThree: ['.....O....', '...OO.....', '..O.......', '.OOOOOOOO ', 'OO OO OO  ', 'OO OO     ', 'OO OO     '],
  // Holding up what is in its lap.
  holds: ['.....O....', '...OO.....', '..O.......', '..O..OO...', '..OOOOO...', '...OOOO...'],
  lifts: ['', '.OOOO ', '.OOOOO', '.O    ', '..O', '..O', '...OO', '.....O'],

  femur: boxed(['OO........OO', 'OOOOOOOOOOOO', 'OO........OO', '']),
  femurTilted: ['....OO.', '...OOOO', '....OOO', '...OO..', '..OO...', 'OOO....', 'OOOO...', '.OO....'],
  shin: ['OO.OO', 'OOOOO', '.OOO.', '..O..', '..O..', '..O..', '.OOO.', 'OOOOO', 'OO.OO'],
  hand: ['O.O.O', 'O.O.O', 'OOOOO', '.OOO.'],
  // Down the forehead.
  crack: ['   .', '.  .', '  ..', '.  .'],

  // Its eyes, when the skull is not where it belongs.
  open: ['.EE......EE.', '.EE......EE.'],
  left: ['EE......EE..', 'EE......EE..'],
  right: ['..EE......EE', '..EE......EE'],
  closed: ['', 'EEEE....EEEE'],
  smiling: ['.EE......EE.', 'E..E....E..E'],
  large: ['EEEE....EEEE', 'E..E....E..E', 'E..E....E..E', 'EEEE....EEEE'],
  crossed: ['E.E......E.E', '.E........E.', 'E.E......E.E'],
  bored: ['EEEE....EEEE', '.EE......EE.'],
} as const satisfies Special['props']

type Bone = keyof typeof BONES
type Look = 'open' | 'left' | 'right' | 'closed' | 'smiling' | 'large' | 'crossed' | 'bored'
type Pose = { left: HalfRows; right: HalfRows }

/** The row each arm begins in. */
const ARMS = { rest: 13, low: 13, out: 11, up: 0, half: 8, hit: 13, chin: 11, drumOne: 13, drumTwo: 13, drumThree: 13, holds: 13, lifts: 7 } as const satisfies Partial<Record<Bone, number>>
type Arm = keyof typeof ARMS

/** Bones where they are put, as the two halves a scene and an own act take. */
export function built(bones: readonly Placed[]): Pose {
  const grid = layProps(Array<string>(HEIGHT).fill('.'.repeat(WIDTH)), BONES, bones)
  return {
    left: Object.fromEntries(grid.map((row, at) => [at, row.slice(0, WIDTH / 2)])),
    right: Object.fromEntries(grid.map((row, at) => [at, turned(row.slice(WIDTH / 2))])),
  }
}

/** The skull at a place of its own, with eyes of its own. */
export const skullAt = (x: number, y: number, look?: Look): Placed[] => [['skull', x, y], ...(look === undefined ? [] : [[look, x + 2, y + (look === 'large' ? 4 : 5)] as const])]

type Parts = {
  body?: 'sits' | 'slumps' | 'sinks' | 'leans' | 'hangs'
  /** Dots to the right that the body is moved under the skull. */
  sway?: number
  /** Dots that the skull is moved to the right and down. Down by 1 or by whole characters, so that the eyes keep theirs. */
  skull?: readonly [x: number, y: number]
  jaw?: 'shut' | 'ajar' | 'wide' | 'aside' | 'over' | 'none'
  /** One for both sides, or the left and the right one. */
  arms?: Arm | readonly [Arm, Arm]
  /** Without it the builder draws the eyes. */
  look?: Look
  /** Loose bones, behind the arms. */
  loose?: readonly Placed[]
}

/** The skeleton in those parts. */
export function pose({ body = 'sits', sway = 0, skull: [x, y] = [0, 0], jaw = 'shut', arms = 'rest', look, loose = [] }: Parts = {}): Pose {
  const [left, right] = typeof arms === 'string' ? ([arms, arms] as const) : arms
  const widthOf = (bone: Bone) => Math.max(...BONES[bone].map(row => row.length))
  return built([
    [body, sway, NECK],
    ...loose,
    [left, 0, ARMS[left]],
    [right, WIDTH - widthOf(right), ARMS[right], 'flip'],
    ...(jaw === 'none' ? [] : jaw === 'over' ? [['jawOver', SKULL_X + 1 + x, 9 + y] as const] : [[jaw, SKULL_X + x, 9 + y] as const]),
    ...skullAt(SKULL_X + x, y, look),
    // A fist under the chin is in front of it.
    ...(left === 'chin' ? [['chin', 0, ARMS.chin] as const] : []),
  ])
}

const act = (parts: Parts, eyes: Gaze, ms: number) => ({ ...pose(parts), eyes, ms })

/** It drums its fingers, then its ribs, and yawns until its jaw falls off. It goes back on, the wrong way up at first. */
export const SIGNATURE = once(() => [
  act({ arms: ['half', 'low'] }, 'left', 100),
  act({ arms: ['chin', 'drumOne'], skull: [0, 1], jaw: 'aside' }, 'boredLeft', 240),
  ...(['drumTwo', 'drumThree', 'drumOne', 'drumTwo', 'drumThree'] as const).map(finger => act({ arms: ['chin', finger], skull: [0, 1], jaw: 'aside' }, 'boredRight', 80)),
  // That has a beat to it.
  act({ arms: ['half', 'hit'], sway: 1 }, 'right', 120),
  act({ arms: ['hit', 'half'], sway: -1, skull: [0, 1] }, 'closed', 120),
  act({ arms: ['half', 'hit'], sway: 1 }, 'smiling', 100),
  act({ arms: ['hit', 'half'], sway: -1, skull: [0, 1] }, 'closed', 100),
  act({ arms: ['half', 'hit'], sway: 1, jaw: 'ajar' }, 'smiling', 100),
  act({ arms: 'half', jaw: 'ajar', skull: [0, 1] }, 'closed', 80),
  act({ arms: 'up', jaw: 'wide', body: 'slumps' }, 'closed', 320),
  act({ arms: 'half', jaw: 'none', loose: [['lap', 7, 11]] }, 'open', 80),
  act({ arms: 'holds', jaw: 'none', skull: [0, 1], loose: [['lap', 7, 14]] }, 'open', 280),
  act({ arms: 'holds', jaw: 'none', loose: [['lap', 7, 14]] }, 'left', 160),
  act({ arms: 'holds', jaw: 'none', skull: [0, 1], loose: [['lap', 7, 14]] }, 'right', 160),
  act({ arms: 'lifts', jaw: 'over', skull: [0, 1] }, 'closed', 100),
  act({ arms: 'rest', jaw: 'over' }, 'smiling', 320),
  act({ arms: 'lifts', jaw: 'over' }, 'crossed', 160),
  act({ arms: 'holds', jaw: 'none', loose: [['lapOver', 7, 13]] }, 'left', 120),
  act({ arms: 'lifts', skull: [0, 1] }, 'closed', 100),
  act({ arms: 'low' }, 'smiling', 260),
] as const)

/** Filled, with the number left out of it. The wrong way up it is another number. */
const SIX = ['########', '##    ##', '#  #####', '#  #####', '#     ##', '#  ##  #', '#  ##  #', '#  ##  #', '##    ##', '########']
const NINE = once(() => upsideDown(SIX).map(turned))
const card = (key: string, rows: Grid): Grid => ['        ', ...rows.map(row => row.replaceAll('#', key)), '        ']
const CLOCK = (hands: Grid): Grid => [' CCCCCC ', ...hands.map(row => `C${row}C`), ' CCCCCC ']

const props = once(() => ({
  ...BONES,
  clockOne: CLOCK(['  CC  ', '  CC  ', '  CCC ', '      ', '      ', '      ']),
  clockTwo: CLOCK(['      ', '    CC', '  CC  ', '  CC  ', '  CC  ', '      ']),
  clockThree: CLOCK(['      ', '      ', '  CC  ', '  CCC ', ' CC CC', '      ']),
  clockFour: CLOCK(['      ', 'CC    ', ' CCC  ', '  CC  ', '  CC  ', '  CC  ']),
  sun: ['...UU...', '.U....U.', '..UUUU..', 'U.UUUU.U', 'U.UUUU.U', '..UUUU..', '.U....U.', '...UU...'],
  moon: ['..LLLL..', '.LLL....', 'LLL.....', 'LLL.....', 'LLL.....', 'LLLL..L.', '.LLLLLL.', '..LLLL..'],
  night: Array<string>(HEIGHT + 4).fill('N'.repeat(WIDTH)),
  webSmall: ['WWWWWWWW', 'WW...W', 'W.W..W', 'W..W.W', 'W...W', 'WWWW', 'W', 'W'],
  web: ['WWWWWWWWWWWWWWWW', 'WW...W....W....W', 'W.W..W....W...W', 'W..W.W...W....W', 'W...WW...W...W', 'WWWWWW..W....W', 'W.....W.W...W', 'W......W....W', 'W...WW..W..W', 'W..W.....W.W', 'WWW.......W', 'W.......WW.W', 'W.....WW', 'W..WWW', '.WW', 'W'],
  sprout: boxed(['VV....VV', 'VVVVVVVV', '...VV...', '...VV...']),
  stalk: boxed(['VV......', 'VVVV....', '..VVV...', '...VV.VV', '...VVVVV', '...VVV..', '...VV...', '...VV...']),
  flower: boxed(['.FF..FF.', 'FFFFFFFF', '.FFFFFF.', 'FFF..FFF', '...VV...', 'VV.VV...', 'VVVVV.VV', '..VVVVVV', '...VVV..', '...VV...', '...VV...', '...VV...']),
  wilted: boxed(['..HHHH..', '.HH..HH.', 'HHH..HH.', 'HHH..HH.', '.....HH.', '.HH.HHH.', 'HHHHHH..', 'H...HH..', '....HH..', '....HH..', '....HH..', '....HH..']),
  withered: boxed(['HHHH....', 'HHHHHHH.', 'HH..HHHH', 'H.....HH']),
  spider: boxed(['S.S..S.S', '.SSSSSS.', 'S.SSSS.S', 'S.S..S.S']),
  spiderKnits: boxed(['SS....SS', '..SSSS..', 'SSSSSSSS', '.S.SS.S.']),
  scarf: boxed(['KKKK', '.KKK', 'KKKK', 'KKK.']),
  scarfPale: boxed(['LLLL', 'LLL.', 'LLLL', '.LLL']),
  bell: boxed(['...AA...', '..AAAA..', '.AAAAAA.', '.AAAAAA.', '.AAAAAA.', 'AAAAAAAA', '...AA...', '...AA...']),
  bellSwings: boxed(['.AA.....', 'AAAAA...', 'AAAAAAA.', '.AAAAAAA', '.AAAAAA.', '..AAAA.A', '...AA.AA', '....A.AA']),

  called: card('D', SIX),
  ticket: card('P', SIX),
  ticketSide: boxed(['', '', 'PPPPPPPP', 'PP   PPP', 'P     PP', 'P PPP PP', 'P PPP PP', 'PP P   P', 'PPPPPPPP', 'PPPPPPPP', '', '']),
  ticketRight: card('P', NINE()),
} satisfies Special['props']))

const scene = (parts: Parts, ms: number, over: readonly Placed[] = [], more: Partial<SceneStep> = {}): SceneStep => ({ ...pose({ look: 'open', ...parts }), eyes: 'none', over, ms, ...more })

/** How it sits through the years: upright, against one side and the other, and lower and lower. */
const WAITS: readonly Parts[] = [
  { arms: ['chin', 'low'], skull: [0, 1], look: 'bored' },
  { body: 'leans', arms: ['low', 'rest'], skull: [-2, 0], look: 'bored' },
  { arms: ['rest', 'low'], skull: [2, 0], look: 'left' },
  { body: 'slumps', arms: 'low', skull: [0, 1], jaw: 'ajar', look: 'closed' },
  { body: 'sinks', arms: 'low', skull: [-2, 4], look: 'closed' },
  { body: 'sinks', arms: 'low', skull: [2, 4], jaw: 'ajar', look: 'closed' },
]
const CLOCKS = ['clockOne', 'clockTwo', 'clockThree', 'clockFour'] as const
const PLANTS: readonly Placed[] = [['sprout', -2, 20], ['stalk', -2, 16], ['flower', -2, 12], ['flower', -2, 12], ['wilted', -2, 12], ['withered', -2, 20]]
/** Days and nights pass over it, quicker and quicker. */
const YEARS = once(() => Array.from({ length: 12 }, (_, at): SceneStep => {
  const isNight = at % 2 === 1
  const sky: Placed = [isNight ? 'moon' : 'sun', 18, at % 4 < 2 ? 0 : -2]
  const web: readonly Placed[] = at < 3 ? [] : at < 7 ? [['webSmall', -2, 0]] : [['web', -2, 0]]
  return scene(WAITS[Math.min(Math.floor(at / 2) + (at % 2), WAITS.length - 1)]!, at < 4 ? 120 : 80, [[CLOCKS[at % 4]!, -2, 0], ...web, sky, PLANTS[Math.floor(at / 2)]!], isNight ? { lit: [['night', -SIDE, 0]] } : {})
}))

const ASLEEP: Parts = { body: 'sinks', arms: 'low', skull: [0, 4], look: 'closed' }
const OLD: readonly Placed[] = [['web', -2, 0], ['withered', -2, 20]]
const knitted = (rows: number): Placed[] => Array.from({ length: rows }, (_, row): Placed => [row % 2 === 0 ? 'scarf' : 'scarfPale', 18, 8 + row * 4])
const KNITTING = once(() => Array.from({ length: 6 }, (_, at): SceneStep =>
  scene({ ...ASLEEP, skull: [at % 4 < 2 ? 0 : 2, 4], jaw: at % 2 === 0 ? 'shut' : 'ajar' }, 100, [...OLD, ...knitted(Math.min(4, at)), [at % 2 === 0 ? 'spider' : 'spiderKnits', at % 4 < 2 ? 8 : 10, 4]]),
))

/** Bones all over the place, in the air and on the ground. */
const heap = (look: Look, bones: readonly Placed[], ms: number, over: readonly Placed[] = []): SceneStep => ({ ...built(bones.flatMap(bone => (bone[0] === 'skull' ? skullAt(bone[1], bone[2], look) : [bone]))), eyes: 'none', over, ms })

const CALLED: Placed = ['called', -2, 0]

/** It waits for its turn while the years go by, and a spider knits it a scarf. The bell! It falls to pieces for joy, and its ticket was upside down. */
export const SPECIAL: Special = {
  palette: { C: '#c9a6ff', U: '#ffc94a', L: '#fff1b0', N: '#5f78d8', W: '#8e9cb8', H: '#a8804e', S: '#9a6be0', K: '#5aa78c', A: '#ffb52e', D: '#6fe08a' },
  props,
  steps: () => [
    scene({ arms: ['rest', 'half'], skull: [-2, 0], look: 'right' }, 180, [['clockOne', -2, 0], ['ticket', 18, 0]]),
    scene({ arms: ['rest', 'half'], look: 'left', skull: [-2, 1] }, 180, [['clockOne', -2, 0], ['ticket', 18, 0]]),
    ...YEARS(),
    scene(ASLEEP, 80, [...OLD, ['spider', 8, 0]]),
    ...KNITTING(),
    scene({ ...ASLEEP, look: 'large' }, 100, [...OLD, ...knitted(4), ['spider', 8, 4], ['bellSwings', 18, 0]]),
    scene({ ...ASLEEP, look: 'right', jaw: 'ajar' }, 80, [...OLD, ...knitted(4), ['spiderKnits', 8, 4], ['bellSwings', 18, 0, 'flip']]),
    scene({ ...ASLEEP, look: 'left', skull: [0, 1] }, 100, [CALLED, ...knitted(3), ['spider', 8, 0], ['bell', 18, 0]]),
    scene({ ...ASLEEP, look: 'large', arms: ['low', 'half'] }, 140, [CALLED, ['ticket', 18, 8]]),
    scene({ body: 'hangs', arms: 'out', jaw: 'ajar', look: 'smiling' }, 80, [['scarf', -2, 12], ['scarfPale', -2, 16], ['scarf', -2, 20]], { lift: 4 }),
    scene({ body: 'hangs', arms: 'up', jaw: 'shut', look: 'large' }, 140, [['scarf', -2, 16], ['scarfPale', -2, 20], ['ticket', 18, 0]], { lift: 4 }),
    scene({ body: 'hangs', arms: 'half', jaw: 'ajar', look: 'smiling' }, 80, [['ticket', 18, 4]]),
    scene({ body: 'hangs', arms: 'up', jaw: 'shut', look: 'large' }, 100, [['ticket', 18, 0]], { lift: 4 }),
    // Too much joy for so few joints.
    heap('large', [['ribs', 6, 8], ['hand', 0, 2], ['hand', 23, 0], ['femurTilted', 0, 10], ['femurTilted', 21, 10, 'flip'], ['skull', 6, 0]], 80),
    heap('crossed', [['ribs', 6, 12], ['femurTilted', 0, 2, 'flip'], ['femurTilted', 21, 4], ['hand', 1, 14], ['jaw', 9, 0], ['skull', 6, 4]], 100),
    heap('crossed', [['femur', 0, 16], ['femur', 16, 16], ['shin', 1, 8], ['hand', 22, 12], ['jaw', 9, 16], ['skull', 6, 4]], 80),
    heap('crossed', [['femur', 0, 16], ['femur', 16, 16], ['hand', 1, 12], ['hand', 22, 12], ['jaw', 9, 16, 'flip'], ['skull', 6, 8]], 180),
    // Like this?
    heap('left', [['ribs', 6, 0], ['hand', 1, 0], ['hand', 22, 0], ['femurTilted', 1, 4, 'flip'], ['femurTilted', 20, 4], ['shin', 0, 11], ['shin', 23, 11], ['skull', 6, 8]], 200),
    heap('right', [['ribs', 6, 0], ['hand', 0, 4], ['hand', 23, 4], ['femurTilted', 1, 4], ['femurTilted', 20, 4, 'flip'], ['shin', 0, 11], ['shin', 23, 11], ['skull', 6, 8]], 160),
    heap('closed', [['ribs', 8, 10], ['femurTilted', 0, 2, 'flip'], ['femurTilted', 21, 6], ['hand', 1, 14], ['shin', 23, 0], ['skull', 4, 0]], 80),
    scene({ arms: ['up', 'rest'], look: 'closed', body: 'slumps', skull: [0, 1] }, 80, [['femur', 6, 0]]),
    scene({ arms: ['rest', 'out'], look: 'smiling', jaw: 'over' }, 200, [['femur', 6, 0], CALLED, ['ticket', 18, 8]]),
    scene({ arms: ['rest', 'out'], look: 'right', jaw: 'over', skull: [0, 1] }, 120, [['femur', 6, 0], CALLED, ['ticketSide', 18, 8]]),
    scene({ arms: ['low', 'out'], look: 'right', jaw: 'ajar' }, 240, [['femur', 6, 0], CALLED, ['ticketRight', 18, 8]]),
    scene({ arms: ['low', 'out'], look: 'left', jaw: 'ajar', skull: [0, 1] }, 160, [['femur', 6, 0], CALLED, ['ticketRight', 18, 8]]),
    scene({ arms: ['chin', 'rest'], look: 'bored', skull: [0, 1], body: 'slumps' }, 140, [['femurTilted', 18, 0], ['ticketRight', 18, 12]]),
    scene({ arms: ['chin', 'low'], look: 'smiling', skull: [0, 1] }, 120, [['clockOne', -2, 0], ['sprout', 18, 20]]),
  ],
}

/** Without the room at the sides, where a beaten one does not reach. */
export const within = (rows: HalfRows): HalfRows => Object.fromEntries(Object.entries(rows).map(([at, row]) => [at, row.slice(SIDE)]))
