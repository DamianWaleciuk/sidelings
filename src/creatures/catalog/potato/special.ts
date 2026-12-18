import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import { layProps, mirrored } from '../../model/scene'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** A pose is put together from parts, on a canvas as wide as the pet with the room on its sides. */
const [WIDTH, HEIGHT] = [24, 20]

/**
 * The skin: how far it is from the left and from the right edge of the canvas, row by row from `top` down, a digit each
 * (`a` is 10). One string is for both sides. No side is ever quite round, or it is an egg.
 */
type Skin = { top: number; left: string; right?: string }
const SKINS = {
  sits: { top: 4, left: '8543222333222357' },
  // Up on its end, with room for arms.
  stands: { top: 4, left: '9654444554444468' },
  stretches: { top: 4, left: '9765555556555579' },
  crouches: { top: 6, left: '85321110000036' },
  swells: { top: 4, left: '7532110011000025' },
  // Its weight on one side, the hip out.
  leansLeft: { top: 4, left: '7544444443222247', right: 'b986555544444459' },
  leansRight: { top: 4, left: 'b986555544444459', right: '7544444443222247' },
  // Off the ground, in what it draws itself.
  jumps: { top: 4, left: '9654444554468' },
  bows: { top: 6, left: '95444444443347' },
} as const satisfies Record<string, Skin>

const inset = (digit: string) => parseInt(digit, 36)

/** The line round a skin. */
function outline({ top, left, right = left }: Skin): Grid {
  const span = (at: number) => (left[at] === undefined ? undefined : ([inset(left[at]), WIDTH - 1 - inset(right[at]!)] as const))
  const isIn = (x: number, at: number) => {
    const row = span(at)
    return row !== undefined && x >= row[0] && x <= row[1]
  }
  return Array.from({ length: HEIGHT }, (_, y) =>
    Array.from({ length: WIDTH }, (_, x) => {
      const at = y - top
      const isEdge = isIn(x, at) && !(isIn(x - 1, at) && isIn(x + 1, at) && isIn(x, at - 1) && isIn(x, at + 1))
      return isEdge ? 'O' : '.'
    }).join(''),
  )
}

/** On its head, four rows high. */
const TOPS = {
  none: [],
  // A thin, short shoot: with broad leaves it is a fruit or a turnip.
  leaves: ['......GG....GG......', '.......GG..GG.......', '........GGGG........', '.........GG.........'],
  perky: ['......GG....GG......', '......GGG..GGG......', '.......GGGGGG.......', '.........GG.........'],
  limp: ['....................', '......GGGGGGGG......', '....GGGG.GG.GGGG....', '....GG...GG...GG....'],
  blownLeft: ['..GGG...............', '...GGGGGG.GG........', '......GGGGGG........', '.........GG.........'],
  blownRight: ['...............GGG..', '........GG.GGGGGG...', '........GGGGGG......', '.........GG.........'],
  // Waiting for the next picture.
  dots1: ['....GG..............', '....GG..............', '.........GG...GG....', '.........GG...GG....'],
  dots2: ['.........GG.........', '.........GG.........', '....GG........GG....', '....GG........GG....'],
  dots3: ['..............GG....', '..............GG....', '....GG...GG.........', '....GG...GG.........'],
  // Seen from above, as it bows.
  bowed: ['........GGGG........', '......GGGGGGGG......', '....GGGG.GG.GGGG....', '..GGG...........GGG.'],
  // The sprout as a fan, seen from the side: its blades go from broad to narrow and round again.
  bud: ['....................', '........GGGG........', '........GGGG........', '.........GG.........'],
  fan1: ['FFFFFFF......FFFFFFF', 'FFFFFFFFFFFFFFFFFFFF', '.........FF.........', '.........FF.........'],
  fan2: ['....FFFF....FFFF....', '....FFFFFFFFFFFF....', '.........FF.........', '.........FF.........'],
  fan3: ['........FFFF........', '........FFFF........', '.........FF.........', '.........FF.........'],
  blur1: ['FF.FF.FF.FF.FF.FF.FF', '.FF.FF.FF.FF.FF.FF.F', '.........FF.........', '.........FF.........'],
  blur2: ['.FF.FF.FF.FF.FF.FF.F', 'F.FF.FF.FF.FF.FF.FF.', '.........FF.........', '.........FF.........'],
} as const satisfies Record<string, Grid>

/** The left arms, sprouts too, from the edge of the canvas; the right ones are these turned round. */
const ARMS = {
  none: { at: 0, rows: [] },
  down: { at: 10, rows: ['..GG', '.GG.', '.GG.', 'GG..', 'GG..'] },
  half: { at: 8, rows: ['GG..', 'GGG.', '.GGG', '..GG'] },
  up: { at: 1, rows: ['GG..', 'GG..', 'GG..', 'GGG.', '.GG.', '.GG.', '.GGG', '..GG', '..GG', '...G'] },
  hip: { at: 9, rows: ['..GG', '.GG.', 'GG..', 'GG..', '.GG.', '..GG'] },
  flexed: { at: 3, rows: ['.GG.', 'GGG.', 'GG..', 'GG..', 'GGG.', '.GGG', '.GGG', '..GG'] },
} as const satisfies Record<string, { at: number; rows: Grid }>

/** The eyes of a potato: dents with a lid. Those that share a character with the line round it have its colour. */
const DENT = { small: ['PP', '.P'], foot: ['OO'], brow: ['OOOO'] } as const
const DENTS = {
  sitting: [['small', 4, 14], ['small', 18, 14, 'flip'], ['foot', 8, 17], ['foot', 14, 17]],
  wide: [['small', 6, 14], ['small', 16, 14, 'flip'], ['foot', 8, 17], ['foot', 14, 17]],
  narrow: [['small', 6, 14], ['foot', 14, 16], ['foot', 10, 17]],
  high: [['small', 6, 14], ['small', 16, 14, 'flip']],
} as const satisfies Record<string, readonly Placed[]>
const DENTS_OF: Partial<Record<keyof typeof SKINS, keyof typeof DENTS>> = { sits: 'sitting', crouches: 'wide', swells: 'wide', jumps: 'high' }

/** Where it has no arms there is a shoot on each shoulder, which they grow from: one left too long in the cellar. */
const SHOOT = ['GG.', '.GG', '..G']
const shootAt = ({ top, left, right = left }: Skin): Placed[] => [
  ['shoot', inset(left[1]!) - 2, top - 1],
  ['shoot', WIDTH - 1 - inset(right[1]!), top - 1, 'flip'],
]

/**
 * What it wears over its skin. Both baked ones lie over its top, from row 0: split open, the skin stands off on both sides and what is inside shows.
 * A blank takes the line of the skin away.
 */
const OVER = {
  plain: [],
  crack: ['', '', '', '', '........CC..CC..', '........CCCCCC..', '..........CC....', '..........CC....'],
  splits: ['', '', '', '', '......CC.CCC.CCCC......', '....O.CCCCCC.CCCCC.O....', '....OOC.CCCCCCC.CCOO....', '.....O..CC..CC....O.....'],
  baked: ['.........CC.CCC.........', '........CCCCCCCC........', '........CCCCCCCC........', '........CCC.CCCC........', '..OO..CCCCCCCCCCCC..OO..', '..OOO.CC.CCCCCC.CC.OOO..', '...OOOCCCCCCCCCCCCOOO...', '....OO.CC..CC..CC.OO....'],
} as const satisfies Record<string, Grid>

type Arm = keyof typeof ARMS
type Parts = { skin?: keyof typeof SKINS; top?: keyof typeof TOPS; topAt?: readonly [x: number, y: number]; arms?: readonly [Arm, Arm]; over?: keyof typeof OVER }

const turned = (row: string) => [...row].reverse().join('')
const PARTS = {
  ...DENT,
  ...OVER,
  ...TOPS,
  ...Object.fromEntries(Object.entries(SKINS).map(([name, skin]) => [`skin:${name}`, outline(skin)])),
  ...Object.fromEntries(Object.entries(ARMS).map(([name, { rows }]) => [`arm:${name}`, rows])),
  shoot: SHOOT,
  smile: ['M......M', '.MMMMMM.'],
} as Record<string, Grid>

/** The potato in those parts, as the two halves a scene and an own act take. */
export function pose({ skin = 'sits', top = 'leaves', topAt = [0, 0], arms = ['none', 'none'], over = 'plain' }: Parts = {}) {
  const [left, right] = arms
  const isWhole = over === 'plain'
  const grid = layProps(Array<string>(HEIGHT).fill('.'.repeat(WIDTH)), PARTS, [
    [`skin:${skin}`, 0, 0],
    ...DENTS[DENTS_OF[skin] ?? 'narrow'],
    // Where its forehead is high enough, a fold in it.
    ...(isWhole && SKINS[skin].top === 4 ? [['brow', 10, 6] as const] : []),
    ...(isWhole && left === 'none' && right === 'none' ? shootAt(SKINS[skin]) : []),
    [over, 0, 0],
    ['smile', 8, 12],
    [top, 2 + topAt[0], topAt[1]],
    [`arm:${left}`, 0, ARMS[left].at],
    [`arm:${right}`, WIDTH - 4, ARMS[right].at, 'flip'],
  ])
  const rows = (cut: (row: string) => string): HalfRows => Object.fromEntries(grid.map((row, at) => [at, cut(row)]))
  return { left: rows(row => row.slice(0, WIDTH / 2)), right: rows(row => turned(row.slice(WIDTH / 2))) }
}

/** Light of this row of characters and of those under it, in colours that move up with every step. It stays off the face and the dents. */
const LIGHTS = ['R', 'V', 'A', 'J']
const glow = (rows: number, step: number): Grid =>
  mirrored(Array.from({ length: HEIGHT }, (_, y) => {
    const cell = Math.floor(y / 4)
    if (cell < HEIGHT / 4 - rows) return '.'.repeat(WIDTH / 2)
    const colour = LIGHTS[(cell + step) % LIGHTS.length]!
    const beside = cell === 2 || cell === 3 ? 6 : WIDTH / 2
    return colour.repeat(beside).padEnd(WIDTH / 2, '.')
  }))
/** How many rows, and the step: first it climbs, then it stays and runs. */
const GLOWS = [[1, 0], [1, 1], [2, 2], [3, 3], [4, 0], [4, 1], [4, 2], [4, 3]] as const
const glows = Object.fromEntries(GLOWS.map(([rows, step]) => [`glow${rows}${step}`, glow(rows, step)]))
const hot = (rows: number): Grid => glow(rows, 0).map(row => row.replace(/[^.]/g, 'R'))

const props = {
  ...glows,
  hot2: hot(2),
  hot4: hot(4),
  spark: ['..S.', '.SSS', '..S.', '....'],
  // Steam from its sides: out, up and apart.
  steam1: ['....', '....', '....', '....', '..SS', '.SSS', '.SSS', '..S.'],
  steam2: ['....', '.SS.', 'SSSS', 'SSS.', '.SSS', '..S.', '...S', '....'],
  steam3: ['.SS.', 'SS.S', 'S..S', '.SS.', '....', '.S..', '..S.', '....'],
  // Blown off the ground under it.
  dust1: ['.......SSS....SSS.......', '.....SSSS......SSSS.....'],
  dust2: ['..SSS..............SSS..', 'SSSSSS............SSSSSS'],
  dust3: ['.S....................S.', 'SS.S................S.SS'],
  // Where it came down.
  puff1: ['..SS................SS..', '.SSSS..............SSSS.', 'SSSSSS............SSSSSS', 'SSSSS..............SSSSS'],
  puff2: ['.SS..................SS.', 'S..S................S..S', 'S...................S..S', '.SS..................SS.'],
  fanLoose: ['FFFF........', '.FFFFF......', '...FFFFF....', '....FFFFFFF.', '....FF.FFFFF', '...FF.....FF'],
  fanEdge: ['.FF.', '.FF.', '.FF.', '.FFF', '.FFF', '.FF.', '.FF.', '.FF.'],
  butter: ['.YYYYYY.', 'YYYYYYYY', 'YYYYYYYY', 'YYYYYYYY'],
  butterFlat: ['........', '.YYYYYY.', 'YYYYYYYY', 'YY.YY.YY'],
  butterTall: ['.YYYYYY.', '.YYYYYY.', '.YYYYYY.', '.YYYYYY.'],
  butterOff: ['YYYYYY', 'YYYYYY', 'YYYYYY', 'YYYYYY'],
} satisfies Special['props']

const on = (parts: Parts, rest: Omit<SceneStep, 'left' | 'right'>): SceneStep => ({ ...pose(parts), ...rest })
/** The same prop on both sides of it, at that row of the frame. */
const sides = (name: keyof typeof props, y: number): Placed[] => [[name, -2, y], [name, 18, y, 'flip']]
const lights = (rows: number, step: number, lift = 0): Pick<SceneStep, 'lit' | 'lift'> => ({ lit: [[`glow${rows}${step % LIGHTS.length}`, -2, 4 - lift]], lift })

const FANS = ['fan1', 'fan2', 'fan3', 'fan2'] as const

/** Everything on ultra: it lights up, polishes itself, grows a fan and takes off, which is more than a potato can take. */
export const SPECIAL: Special = {
  palette: { R: '#ff5a5a', V: '#c08bff', A: '#4aa8ff', J: '#3fe0c5', S: '#e8eef5', F: '#9fb4c8', C: '#fff0c2', Y: '#ffd21f' },
  props,
  steps: [
    // It strains, a little more each time.
    on({ top: 'limp', skin: 'crouches', topAt: [0, 2] }, { eyes: 'closed', ms: 160 }),
    on({ skin: 'swells', top: 'perky' }, { eyes: 'closed', ...lights(1, 0), ms: 100 }),
    on({ top: 'limp', skin: 'crouches', topAt: [0, 2] }, { eyes: 'closed', ...lights(1, 1), ms: 100 }),
    on({ skin: 'swells', top: 'perky' }, { eyes: 'open', ...lights(2, 2), ms: 100 }),
    // It is lit up, and polishes itself for it.
    on({ skin: 'stands', top: 'perky', arms: ['flexed', 'flexed'] }, { eyes: 'smiling', ...lights(3, 3), ms: 160 }),
    on({ skin: 'leansLeft', top: 'blownRight', arms: ['half', 'up'] }, { eyes: 'right', ...lights(4, 4), ms: 100 }),
    on({ skin: 'leansLeft', top: 'blownRight', arms: ['hip', 'half'] }, { eyes: 'right', ...lights(4, 5), over: [['spark', 14, 4]], ms: 100 }),
    on({ skin: 'stands', top: 'perky', arms: ['half', 'half'] }, { eyes: 'open', ...lights(4, 6), ms: 80 }),
    on({ skin: 'leansRight', top: 'blownLeft', arms: ['up', 'hip'] }, { eyes: 'left', ...lights(4, 7), ms: 100 }),
    on({ skin: 'leansRight', top: 'blownLeft', arms: ['half', 'hip'] }, { eyes: 'left', ...lights(4, 8), over: [['spark', 2, 4]], ms: 100 }),
    // The leaves go in, and something else comes out.
    on({ skin: 'crouches', top: 'bud', topAt: [0, 2] }, { eyes: 'closed', ...lights(4, 9), ms: 120 }),
    on({ skin: 'stretches', top: 'fan3', arms: ['down', 'down'] }, { eyes: 'open', ...lights(4, 10), ms: 120 }),
    ...FANS.map((top, at) => on({ skin: 'stands', top, arms: ['down', 'down'] }, { eyes: at < 2 ? 'left' : 'right', ...lights(4, 11 + at), ms: 100 - at * 5 })),
    // Steam, and the ground is gone.
    ...(['steam1', 'steam2', 'steam3'] as const).map((steam, at) =>
      on(at % 2 === 0 ? { skin: 'stands', top: 'blur1' } : { skin: 'stretches', top: 'blur2' }, { eyes: 'closed', ...lights(4, 15 + at), over: sides(steam, 12 - at * 4), ms: 80 }),
    ),
    on({ skin: 'stretches', top: 'blur1', arms: ['half', 'half'] }, { eyes: 'open', ...lights(4, 18), over: sides('steam1', 16), ms: 80 }),
    on({ skin: 'jumps', top: 'blur2', arms: ['down', 'down'] }, { eyes: 'open', ...lights(4, 19), over: [['dust1', -2, 22]], ms: 80 }),
    on({ skin: 'jumps', top: 'blur1', arms: ['half', 'half'] }, { eyes: 'smiling', ...lights(4, 20, 4), over: [['dust2', -2, 22]], ms: 80 }),
    on({ skin: 'jumps', top: 'blur2', arms: ['up', 'half'] }, { eyes: 'left', ...lights(4, 21, 4), over: [['dust3', -2, 22]], ms: 80 }),
    on({ skin: 'jumps', top: 'blur1', arms: ['half', 'up'] }, { eyes: 'right', ...lights(4, 22, 4), over: [['dust1', -2, 22]], ms: 80 }),
    on({ skin: 'jumps', top: 'blur2', arms: ['up', 'up'] }, { eyes: 'smiling', ...lights(4, 23, 4), over: [['dust2', -2, 22]], ms: 120 }),
    // Too hot: it splits along the top, and the fan goes on without it.
    on({ skin: 'jumps', top: 'blur1', arms: ['half', 'half'] }, { eyes: 'open', lift: 4, lit: [['hot2', -2, 0]], over: [['dust3', -2, 22]], ms: 80 }),
    on({ skin: 'jumps', top: 'fan1', arms: ['down', 'down'], over: 'crack' }, { eyes: 'crossed', lift: 4, lit: [['hot4', -2, 0]], ms: 100 }),
    on({ skin: 'jumps', top: 'none', over: 'splits' }, { eyes: 'crossed', lift: 4, lit: [['hot4', -2, 0]], over: [['fanLoose', 12, -4]], ms: 80 }),
    on({ skin: 'jumps', top: 'none', over: 'baked' }, { eyes: 'open', over: [['fanEdge', 18, 0]], lift: 4, ms: 200 }),
    on({ skin: 'stretches', top: 'none', over: 'baked' }, { eyes: 'open', over: [['fanEdge', 18, 12]], ms: 80 }),
    on({ skin: 'crouches', top: 'none', over: 'baked' }, { eyes: 'closed', lift: -4, over: [['puff1', -2, 20]], ms: 80 }),
    on({ skin: 'swells', top: 'none', over: 'baked' }, { eyes: 'closed', over: [['puff2', -2, 16]], ms: 100 }),
    // Four pictures a second.
    on({ skin: 'leansLeft', top: 'none', over: 'baked' }, { eyes: 'left', ms: 240 }),
    on({ skin: 'crouches', top: 'none', over: 'baked' }, { eyes: 'open', ms: 240 }),
    on({ skin: 'leansRight', top: 'none', over: 'baked' }, { eyes: 'right', over: [['butter', 6, 0]], ms: 240 }),
    // The pat of butter, which came in between two of them.
    on({ skin: 'crouches', top: 'none', over: 'baked' }, { eyes: 'closed', over: [['butterFlat', 6, 0]], ms: 100 }),
    on({ skin: 'stretches', top: 'none', over: 'baked' }, { eyes: 'open', over: [['butterTall', 6, 0]], ms: 80 }),
    on({ skin: 'stands', top: 'none', over: 'baked', arms: ['hip', 'hip'] }, { eyes: 'smiling', over: [['butter', 6, 0], ['spark', -2, 0]], ms: 320 }),
    // And it can do it again.
    on({ skin: 'crouches', top: 'none', over: 'splits' }, { eyes: 'closed', over: [['butterFlat', 6, 4]], ms: 100 }),
    on({ skin: 'stretches', top: 'perky', arms: ['up', 'up'] }, { eyes: 'smiling', over: [['butter', 6, 0]], ms: 160 }),
    on({ skin: 'stands', arms: ['half', 'half'] }, { eyes: 'smiling', over: [['butterOff', 16, 8]], ms: 80 }),
    on({}, { eyes: 'wink', over: [['butterOff', 16, 20]], ms: 200 }),
  ],
}

/** The left half of it as it sits, which is the drawing all the rest is made from. */
export const SITTING: Grid = Object.values(pose().left).map(row => row.slice(2))
