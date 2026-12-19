import { once } from '../../model/late'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import { layProps, mirrored } from '../../model/scene'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** A pose is put together from parts, on a canvas as wide as the pet with the room on its sides. */
const [WIDTH, HEIGHT, SIDE] = [28, 20, 2]
const WING = 5

/** From the beak up it is the same in most bodies; left halves, the two dots of room at the side included. */
const HEAD = ['', '', '......OO', '.....O', '.....O', '.....O', '.....O', '.....O', '.....O', '.....OKK', '.....OKKK', '.....OKK']
const whole = (rows: Grid): Grid => mirrored(rows.map(row => row.padEnd(WIDTH / 2, '.')))

const BODIES = {
  sits: whole([...HEAD, '.....O', '.....O', '.....O', '.....O', '.....O....PPPP', '.....O..PPPPPP', '......O.NN.PPP', '.......NNNN.OO']),
  // Fuller with every breath, until the cheeks and the head are round too.
  full: whole([...HEAD, '....O', '...O', '...O', '...O', '...O....PPPPPP', '...O....PPPPPP', '...O....PPPPPP', '....OONNNN.OOO']),
  fuller: whole([...HEAD.slice(0, 8), '....O', '....O.KK', '...O..KKK', '...O..KK', '..O', '..O', '..O', '..O', '..O...PPPPPPPP', '..O...PPPPPPPP', '..O...PPPPPPPP', '...OOONNNNOOOO']),
  round: whole([...HEAD.slice(0, 6), '....O', '....O', '...O..KK', '..O...KKKK', '..O...KKKK', '.O....KK', '.O', '.O', '.O......PPPPPP', '.O......PPPPPP', '.O..PPPPPPPPPP', '.O..PPPPPPPPPP', '.O..PPPPPPPPPP', '..OOOONNNNOOOO']),
  bursting: whole(['', '', '.....OOO', '...OO', '..O', '..O', '..O', '.O', '.O..KKKK', 'O...KKKKKK', 'O...KKKKKK', 'O...KKKK', 'O', 'O', 'O.....PPPPPPPP', 'O.....PPPPPPPP', 'O.PPPPPPPPPPPP', 'O.PPPPPPPPPPPP', 'O.PPPPPPPPPPPP', '.OOOOONNNNOOOO']),
  // Off the ground, with its feet hanging.
  jumps: whole([...HEAD, '.....O', '.....O', '.....O....PPPP', '......O.PPPPPP', '.......OO.PPPP', '......NN..OOOO', '.....NNN', '.....N.N']),
  // These two are lower: 4 and 8 rows of them are under the ground, see `LOW` and `FLAT`.
  crouches: whole([...HEAD, '...O......PPPP', '..O...PPPPPPPP', '..O...NN.PPPPP', '...OONNNN.OOOO']),
  lies: whole(['', '', '......OO', '.....O', '.....O', '.....O', '.....O', '....O', '...O..KK', '..O...KKK', '.O..NN', '.OONNNNOOO']),
} as const

/** Left halves too, as the crest may go up on one side first. */
const CRESTS = {
  flat: ['', '', '........OOCCCC', '..........CCCC'],
  rest: ['........CC.C.C', '.........CCCCC', '..........CCCC', '............CC'],
  half: ['', '......CC..CC.C', '.......CCCCCCC', '..........CCCC'],
  up: ['....CC..CC..CC', '.....CC.CC..CC', '......CCCCCCCC', '........CCCCCC'],
  wide: ['CC..CC..CC..CC', '.CC..CC.CC..CC', '..CCCCCCCCCCCC', '......CCCCCCCC'],
  // Laid back, to leave room for a beak in the air.
  back: ['..CC', '.CC.CC', '..CCCCCC', '....CCCC'],
  backWide: ['CC..CC', '.CC.CCCC', '..CCCCCC', '....CCCC'],
  // The same beside a wing that is up.
  tucked: ['', '....CC', '....CCCC', '.....CCC'],
  hangs: ['', '....CC.CCCC', '..CCC.CCCCCCCC', '.CC......CCCCC', 'CC'],
} as const

/** Eight dots wide, from under the crest down. */
const UPPER = ['..NNNN..', 'NNNNNNNN', 'NNNNNNNN', 'NNNNNNNN', 'NNNNNNNN', '.NNNNNN.', '.NNNNNN.', '..NNNN..']
const BEAKS = {
  shut: UPPER,
  ajar: [...UPPER, '', '.NNNNNN.', '..NNNN..'],
  wide: [...UPPER.slice(0, 5), 'NNNNNNNN', 'N.NNNN.N', 'N..NN..N', 'N.RRRR.N', 'N.RRRR.N', 'NNRRRRNN', '.NNNNNN.'],
  // A raspberry: the tongue flaps from one side to the other.
  tongue: [...UPPER, '..RRRR..', '.RRRR...', 'RRRR....', 'RRR.....'],
  tongueOver: [...UPPER, '..RRRR..', '...RRRR.', '....RRRR', '.....RRR'],
  tongueLong: [...UPPER, '..RRRR..', '..RRRR..', '..RRRR..', '...RR...'],
  // In the air, as it has no more to do with anybody. It begins at the top, where the crest makes room.
  up: ['...NN...', '...NN...', '..NNNN..', '..NNNN..', '.NNNNNN.', '.NNNNNN.', 'NNNNNNNN', 'NNNNNNNN', 'NNNNNNNN', '.NNNNNN.'],
  // Short, as the rest of it is on the ground.
  panting: [...UPPER.slice(0, 4), '.RRRR...', 'RRRR....', 'RRRR....', 'RRR.....'],
  gasping: [...UPPER.slice(0, 4), '..RRRR..', '..RRRR..', '...RR...'],
} as const

/** The left ones, each at its place; the right ones are these turned round. */
const WINGS = {
  none: { at: 0, rows: [] },
  rest: { at: 13, rows: ['...WW', '..WWW', '..WWW', '..WWW', '..WWW', '...WW', '....W'] },
  tiny: { at: 12, rows: ['....W', '..WWW', '.WWWW', '..WW.'] },
  down: { at: 13, rows: ['...WW', '..WWW', '.WWWW', 'WWWWW', 'WWWWW', 'WW.W.', 'W....'] },
  half: { at: 11, rows: ['...WW', '.WWWW', 'WWWWW', 'WWWW.', 'WW...'] },
  out: { at: 8, rows: ['WWW..', '.WWW.', 'WWWWW', '.WWWW', 'WWWWW', '..WWW', '....W'] },
  up: { at: 1, rows: ['W.W..', 'W.WW.', 'WWWW.', 'WWWW.', '.WWW.', 'WWWWW', '.WWWW', '.WWWW', '..WWW', '..WWW', '...WW', '...WW', '....W'] },
  flat: { at: 8, rows: ['..W..', '.WW..', 'WW...', 'WWW..'] },
} as const

type Wing = keyof typeof WINGS
type CrestName = keyof typeof CRESTS
type Parts = {
  body?: keyof typeof BODIES
  beak?: keyof typeof BEAKS
  /** Dots to the right that the face is turned. */
  turn?: number
  /** One for both sides, or the left and the right one. */
  crest?: CrestName | readonly [CrestName, CrestName]
  wings?: Wing | readonly [Wing, Wing]
}
type Pose = { left: HalfRows; right: HalfRows }

const pair = <T extends string>(one: T | readonly [T, T]) => (typeof one === 'string' ? ([one, one] as const) : one)
const turned = (row: string) => [...row].reverse().join('')

/** The bird in those parts, as the two halves a scene and an own act take. */
export function pose({ body = 'sits', beak = 'shut', turn = 0, crest = 'rest', wings = 'rest' }: Parts = {}): Pose {
  const [crests, sides] = [pair(crest), pair(wings)]
  const parts = {
    body: BODIES[body],
    beak: BEAKS[beak],
    leftCrest: CRESTS[crests[0]].map(row => row.padEnd(WIDTH / 2, '.')),
    rightCrest: CRESTS[crests[1]].map(row => row.padEnd(WIDTH / 2, '.')),
    leftWing: WINGS[sides[0]].rows,
    rightWing: WINGS[sides[1]].rows.map(row => row.padEnd(WING, '.')),
  }
  const grid = layProps(Array<string>(HEIGHT).fill('.'.repeat(WIDTH)), parts, [
    ['body', 0, 0],
    ['leftWing', 0, WINGS[sides[0]].at],
    ['rightWing', WIDTH - WING, WINGS[sides[1]].at, 'flip'],
    ['leftCrest', 0, 0],
    ['rightCrest', WIDTH / 2, 0, 'flip'],
    ['beak', 10 + turn, beak === 'up' ? 0 : 4],
  ])
  return {
    left: Object.fromEntries(grid.map((row, at) => [at, row.slice(0, WIDTH / 2)])),
    right: Object.fromEntries(grid.map((row, at) => [at, turned(row.slice(WIDTH / 2))])),
  }
}

/** How far the two low bodies are in the ground. */
export const LOW = -4
export const FLAT = -8

export const CROUCHING = once(() => pose({ body: 'crouches', crest: 'flat', wings: 'none' }))

/** Screaming to both sides, in the air and on the ground, its wings on their way up, down and between. They take all the room there is, so it stays at its place. */
export const BEATS = once(() => [
  { ...pose({ body: 'jumps', beak: 'wide', turn: -2, crest: 'wide', wings: 'up' }), eyes: 'left', lift: 4 },
  { ...pose({ body: 'jumps', beak: 'wide', turn: -2, crest: 'up', wings: 'out' }), eyes: 'left', lift: 4 },
  { ...pose({ body: 'sits', beak: 'wide', turn: 2, crest: 'half', wings: 'down' }), eyes: 'right', lift: 0 },
  { ...pose({ body: 'sits', beak: 'wide', turn: 2, crest: 'up', wings: 'half' }), eyes: 'right', lift: 0 },
] as const)

/** Blanks round it, so that it can be read over the feathers. */
export const boxed = (rows: Grid): Grid => rows.map(row => row.padEnd(Math.max(...rows.map(({ length }) => length)), '.').replaceAll('.', ' '))

/** So many rows of the whole frame from below in red; the bill and the eyes keep their colours. */
const red = (rows: number): Grid =>
  Array.from({ length: HEIGHT + 4 }, (_, y) => {
    if (y < HEIGHT + 4 - rows) return ''
    const beside = y >= 8 && y < 12 ? 6 : y >= 12 && y < 16 ? 10 : WIDTH / 2
    return mirrored(['A'.repeat(beside).padEnd(WIDTH / 2, '.')])[0]!
  })

export const props = once(() => ({
  hashSmall: boxed(['.H..H.', 'HHHHHH', '.H..H.', 'HHHHHH']),
  hash: boxed(['..H..H..', '..H..H..', 'HHHHHHHH', '..H..H..', '..H..H..', 'HHHHHHHH', '..H..H..', '..H..H..']),
  hashSpun: boxed(['...H..H.', '...H..H.', 'HHHHHHHH', '..H..H..', '..H..H..', 'HHHHHHHH', '.H..H...', '.H..H...']),
  bangSmall: boxed(['SS', 'SS', '..', 'SS']),
  bang: boxed(['..SS', '..SS', '..SS', '..SS', '..SS', '....', '..SS', '..SS']),
  bangSpun: boxed(['....SS', '....SS', '...SS.', '...SS.', '..SS..', '......', '.SS...', '.SS...']),
  starSmall: boxed(['V.V.', '.V..', 'V.V.', '....']),
  star: boxed(['...V....', 'V..V..V.', '.VVVVV..', '..VVV...', '.VVVVV..', 'V..V..V.', '...V....', '........']),
  starSpun: boxed(['.V...V..', '..V.V...', '..VVV...', 'VVVVVVV.', '..VVV...', '..V.V...', '.V...V..', '........']),
  // The last word, upright, and tumbling.
  curse: ['.HHHHHH.', 'HHHHHHHH', 'HHHHHHHH', 'HHHHHHHH', '.HHHHHH.', '.HHHHHH.', '..HHHH..', '..HHHH..', '........', '.HHHHHH.', '.HHHHHH.', '..HHHH..'],
  curseTilted: ['.........HHHH.', '.......HHHHHHH', '......HHHHHHHH', '.....HHHHHHHH.', '....HHHHHHHH..', '...HHHHHHH....', '...HHHHH......', '..............', '.HHH..........', 'HHHHH.........', 'HHHHH.........', '.HHH..........'],
  curseSquashed: ['....HH', '.HHHHH', 'HHHHHH', 'HHHHHH', 'HHHHHH', 'HHHHHH', 'HHHHHH', '.HHHHH', '.HHHHH', '......', '.HHHHH', 'HHHHHH', '.HHHHH'],
  featherBlue: ['..WW', '.WWW', 'WWW.', 'W...'],
  featherPink: ['.CC.', 'CCC.', '.CCC', '...C'],
  featherGreen: ['O...', 'OOO.', '.OOO', '..O.'],
  stars: ['S......S', '', '...S....', '', 'S......S'],
  ...Object.fromEntries([1, 2, 3, 4, 5].map(level => [`red${level}`, red(level * 4)])),
} satisfies Special['props']))

/** Up from the beak, over the shoulder and down, larger and turning. On the right; the left is the same turned round. */
const ARC = [
  { x: 20, y: 12, look: 'Small' },
  { x: 20, y: 8, look: '' },
  { x: 18, y: 0, look: 'Spun' },
  { x: 20, y: 4, look: '' },
  { x: 20, y: 12, look: 'Spun' },
] as const
const WORDS = ['hash', 'bang', 'star'] as const

/** What flies at that beat: a new one leaves the beak at every beat, to each side in turn. */
function flying(beat: number, last: number): Placed[] {
  return ARC.flatMap(({ x, y, look }, age): Placed[] => {
    const start = beat - age
    if (start < 0 || start > last) return []
    const name = `${WORDS[start % WORDS.length]!}${look}` as keyof ReturnType<typeof props>
    return start % 2 === 0 ? [[name, x, y]] : [[name, WIDTH - 2 * SIDE - x - props()[name]![0]!.length, y, 'flip']]
  })
}

/** One feather after the other comes down, beside the bird. */
function shed(beat: number): Placed[] {
  const [side, at] = [Math.floor(beat / 4), beat % 4]
  const name = (['featherBlue', 'featherPink', 'featherGreen'] as const)[side]
  return name === undefined || at === 0 ? [] : [side % 2 === 0 ? [name, -2, at * 8 - 4] : [name, 22, at * 8 - 4, 'flip']]
}

const breath = (parts: Parts, level: number, ms: number): SceneStep => ({ ...pose(parts), eyes: 'closed', ...(level > 0 ? { lit: [[`red${level}`, -SIDE, 0]] } : {}), ms })
const SHAKING = once(() => pose({ body: 'fuller', crest: 'up', wings: 'none' }))
const BURSTING = once(() => pose({ body: 'bursting', crest: 'wide', wings: 'tiny' }))
const ROUND = once(() => pose({ body: 'round', crest: 'wide', wings: 'tiny' }))
const LYING = once(() => pose({ body: 'lies', beak: 'panting', crest: 'hangs', wings: 'flat' }))
const GASPING = once(() => pose({ body: 'lies', beak: 'gasping', crest: 'hangs', wings: 'flat' }))

const BEATING = 13

/** Swells with rage until it is red, curses all round it, is hit by its own last word, and has one more to say. */
export const SPECIAL: Special = {
  palette: { H: '#ff5a5a', S: '#ffffff', V: '#c08bff', A: '#ff4530' },
  props,
  steps: () => [
    { ...pose({ crest: 'flat' }), eyes: 'left', ms: 200 },
    // Three breaths, each past what it can hold and a little back.
    breath({ body: 'full', crest: 'half', wings: 'tiny' }, 0, 100),
    breath({ body: 'fuller', crest: 'half', wings: 'tiny' }, 1, 100),
    breath({ body: 'full', crest: 'half', wings: 'tiny' }, 1, 100),
    breath({ body: 'fuller', crest: 'up', wings: 'tiny' }, 2, 100),
    breath({ body: 'round', crest: 'up', wings: 'tiny' }, 2, 100),
    breath({ body: 'fuller', crest: 'up', wings: 'tiny' }, 2, 100),
    breath({ body: 'round', crest: 'wide', wings: 'tiny' }, 3, 100),
    // It trembles. Only the narrow one has room to move.
    ...([[SHAKING(), 2, 3], [BURSTING(), 0, 4], [SHAKING(), -2, 4], [ROUND(), 0, 4], [SHAKING(), 2, 5]] as const).map(
      ([body, x, level], at): SceneStep => ({ ...body, x, eyes: at % 2 === 0 ? 'right' : 'left', lit: [[`red${level}`, x - SIDE, 0]], ms: 80 }),
    ),
    { ...BURSTING(), eyes: 'crossed', lit: [['red5', -SIDE, 0]], ms: 320 },
    { ...CROUCHING(), lift: LOW, eyes: 'closed', ms: 80 },
    ...Array.from({ length: BEATING }, (_, beat): SceneStep => ({
      ...BEATS()[beat % BEATS().length]!,
      over: [...flying(beat, BEATING - 4), ...shed(beat)],
      ms: 100,
    })),
    // The last one hits the edge, comes back and lands on its head.
    { ...pose({ body: 'jumps', beak: 'wide', turn: 2, crest: 'up', wings: 'out' }), lift: 4, eyes: 'right', over: [['curseTilted', 12, 8]], ms: 100 },
    { ...BEATS()[2], over: [['curseSquashed', 20, 4]], ms: 100 },
    { ...pose({ beak: 'ajar', crest: 'up', wings: 'half' }), eyes: 'right', over: [['curseTilted', 10, -4, 'flip']], ms: 120 },
    { ...CROUCHING(), lift: LOW, eyes: 'closed', over: [['curse', 8, -4]], ms: 80 },
    { ...LYING(), lift: FLAT, eyes: 'crossed', over: [['curse', 8, 0], ['stars', 0, 4], ['stars', 16, 4]], ms: 160 },
    { ...GASPING(), lift: FLAT, eyes: 'crossed', over: [['curseTilted', 16, 0], ['featherPink', 2, 0]], ms: 100 },
    // Out of breath, while a feather comes down.
    ...[4, 0, 4, 0].map((x, at): SceneStep => ({
      ...(at % 2 === 0 ? LYING() : GASPING()),
      lift: FLAT,
      eyes: 'closed',
      over: [at % 2 === 0 ? ['featherPink', x, at * 4 + 4] : ['featherPink', x, at * 4 + 4, 'flip']],
      ms: 160,
    })),
    { ...CROUCHING(), lift: LOW, eyes: 'open', ms: 120 },
    { ...pose({ crest: 'flat' }), eyes: 'open', ms: 280 },
    { ...pose({ beak: 'ajar', crest: 'half' }), eyes: 'open', over: [['starSmall', 16, 16]], ms: 120 },
    { eyes: 'open', over: [['starSmall', 22, 4]], ms: 160 },
  ],
}
