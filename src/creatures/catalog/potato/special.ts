import { once } from '../../model/late'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import { lay, layProps } from '../../model/scene'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** A pose is put together from parts, on a canvas as wide as the pet with the room on its sides. It is drawn whole, as no potato is the same on both sides. */
const [WIDTH, HEIGHT, SIDE] = [24, 20, 2]
const GROUND = HEIGHT - 1

/**
 * The one drawing all the others are made from: the highest and the lowest row of each of its columns, a digit each (`a` is 10).
 * Long, low and askew, with blunt ends and nothing on top: rounder it is a pumpkin, and with a sprout an apple or a cat.
 */
const BODY = { top: 'dcbaaa99988877777889', foot: 'ghiijjjjjjjiiihhggfe' }
/** The eyes of its skin: the column of the body, the row and the colour. Dark ones would take a part of the line at the bottom with them, so those have its colour. */
const FLECKS = [[3, 13, 'P'], [4, 13, 'P'], [12, 9, 'P'], [13, 9, 'P'], [15, 10, 'P'], [9, 10, 'O'], [3, 16, 'O'], [12, 16, 'O'], [13, 16, 'O'], [7, 17, 'O'], [8, 17, 'O']] as const

/** Where its face is, in one row of characters. No line comes into it, whatever the body does, nor when it sinks by a row to breathe. */
const FACE = { left: 8, right: 19, top: 12, bottom: 15 }
const isBesideFace = (x: number) => x < FACE.left || x > FACE.right

/** What is made of it: its left column on the canvas, its size, how far its back is lower at the right end and higher at the left one, and how far it is off the ground. */
type Shape = { from?: number; wide?: number; high?: number; sink?: number; up?: number }
const SHAPES = {
  sits: {},
  // With room for arms.
  stands: { from: 4, wide: 18 },
  stretches: { from: 4, wide: 18, high: 15, sink: -1 },
  crouches: { from: 0, wide: 24, high: 11 },
  swells: { from: 0, wide: 24, high: 16 },
  leansLeft: { from: 4, wide: 18, sink: -3 },
  leansRight: { from: 4, wide: 18, high: 12, sink: 2 },
  jumps: { from: 4, wide: 18, up: 2 },
  bows: { from: 4, wide: 18, high: 10, sink: 1 },
  dozes: { high: 12 },
  sulks: { high: 11 },
} as const satisfies Record<string, Shape>

const LENGTH = BODY.top.length
const TALL = 13
/** The line round it in that shape with its flecks, and where its top is in each column. */
function reshape({ from = SIDE, wide = LENGTH, high = TALL, sink = 0, up = 0 }: Shape) {
  const toRow = (row: number) => Math.round(GROUND - ((GROUND - row) * high) / TALL) - up
  const rowAt = (side: keyof typeof BODY, x: number) => toRow(parseInt(BODY[side][Math.round(((x - from) * (LENGTH - 1)) / (wide - 1))] ?? '', 36))
  const columns = Array.from({ length: WIDTH }, (_, x) => {
    const top = rowAt('top', x) + Math.round((sink * (x - WIDTH / 2)) / (WIDTH / 2))
    const foot = rowAt('foot', x)
    if (isBesideFace(x)) return [top, x === FACE.right + 1 ? Math.max(FACE.bottom, foot) : foot] as const
    return [Math.min(FACE.top - 2, top), Math.max(FACE.bottom + 1, foot)] as const
  })
  const isIn = (x: number, y: number) => columns[x] !== undefined && y >= columns[x][0] && y <= columns[x][1]
  const isEdge = (x: number, y: number) => isIn(x, y) && !(isIn(x - 1, y) && isIn(x + 1, y) && isIn(x, y - 1) && isIn(x, y + 1))
  const flecks = FLECKS.map(([at, row, key]) => {
    const x = from + Math.round((at * (wide - 1)) / (LENGTH - 1))
    const y = toRow(row)
    return { x, y: isBesideFace(x) ? y : row < FACE.top ? Math.min(FACE.top - 2, y) : Math.max(FACE.bottom + 1, y), key }
  })
  const body = Array.from({ length: HEIGHT }, (_, y) =>
    Array.from({ length: WIDTH }, (_, x) => (isEdge(x, y) ? 'O' : (flecks.find(fleck => fleck.x === x && fleck.y === y)?.key ?? '.'))).join(''))
  return { body, tops: columns.map(([top]) => top) }
}

/** In the four rows over the middle of its head; a fan is at the upper edge of the canvas, on a mast. */
const TOPS = {
  none: [],
  // Waiting for the next picture.
  dots1: ['....GG..............', '....GG..............', '.........GG...GG....', '.........GG...GG....'],
  dots2: ['.........GG.........', '.........GG.........', '....GG........GG....', '....GG........GG....'],
  dots3: ['..............GG....', '..............GG....', '....GG...GG.........', '....GG...GG.........'],
  // A sprout, and then a fan, seen from the side: its blades go from broad to narrow and round again.
  bud: ['....................', '........GGGG........', '........GGGG........', '.........GG.........'],
  fan1: ['FFFFFFF......FFFFFFF', 'FFFFFFFFFFFFFFFFFFFF'],
  fan2: ['....FFFF....FFFF....', '....FFFFFFFFFFFF....'],
  fan3: ['........FFFF........', '........FFFF........'],
  blur1: ['FF.FF.FF.FF.FF.FF.FF', '.FF.FF.FF.FF.FF.FF.F'],
  blur2: ['.FF.FF.FF.FF.FF.FF.F', 'F.FF.FF.FF.FF.FF.FF.'],
} as const satisfies Record<string, Grid>

/** The arms are sprouts, which are in it until it acts: left ones, from where they grow up or down. The right ones are these turned round. */
const ARMS = {
  none: [],
  down: ['.G', 'GG', 'GG', 'G.', 'G.'],
  half: ['GG..', 'GGG.', '.GGG', '..GG'],
  up: ['GG..', 'GG..', 'GG..', 'GGG.', '.GG.', '.GG.', '.GGG', '..GG', '..GG'],
  hip: ['.G', 'GG', 'G.', 'G.', 'GG', '.G'],
  flexed: ['.GG.', 'GGG.', 'GG..', 'GG..', 'GGG.', '.GGG', '.GGG', '..GG'],
} as const satisfies Record<string, Grid>
/** The columns of its skin where the arms grow. */
const SHOULDERS = { left: 4, right: 20 } as const
/** Beside the left end, and on the right one, which is higher and leaves room for what hangs only. */
function arm(name: keyof typeof ARMS, tops: readonly number[], isRight: boolean): Placed {
  const rows: Grid = ARMS[name]
  const hangs = rows[0]?.length === 2
  const width = hangs ? 2 : 4
  const shoulder = tops[isRight ? SHOULDERS.right : SHOULDERS.left]! + 1
  const y = hangs ? shoulder : shoulder - rows.length + (isRight ? 0 : 1)
  return isRight ? [`arm:${name}`, WIDTH - width, y, 'flip'] : [`arm:${name}`, SHOULDERS.left - width, y]
}

/** What is over its skin, from four rows above it, and each column as high as the skin is there: split open, it stands off on both sides and what is inside shows. */
const OVER = {
  plain: [],
  crack: ['', '', '', '', '........CC..CC..', '........CCCCCC..', '..........CC....', '..........CC....'],
  splits: ['', '', '', '', '......CC.CCC.CCCC......', '....O.CCCCCC.CCCCC.O....', '....OOC.CCCCCCC.CCOO....', '.....O..CC..CC....O.....'],
  baked: ['.........CC.CCC.........', '........CCCCCCCC........', '........CCCCCCCC........', '........CCC.CCCC........', '....OOCCCCCCCCCCCCOO....', '....OOCC.CCCCCC.CCOO....', '.....OCCCCCCCCCCCCO.....', '.......CC..CC..CC.......'],
} as const satisfies Record<string, Grid>
const drape = (over: Grid, tops: readonly number[]): Grid =>
  Array.from({ length: HEIGHT }, (_, y) => Array.from({ length: WIDTH }, (_, x) => (y >= FACE.top && !isBesideFace(x) ? '.' : (over[y - tops[x]! + 4]?.[x] ?? '.'))).join(''))

type Arm = keyof typeof ARMS
type Parts = { skin?: keyof typeof SHAPES; top?: keyof typeof TOPS; arms?: readonly [Arm, Arm]; over?: keyof typeof OVER; mouth?: 'smile' | 'frown' }

const turned = (row: string) => [...row].reverse().join('')
const PARTS = {
  ...TOPS,
  ...Object.fromEntries(Object.entries(ARMS).map(([name, rows]) => [`arm:${name}`, rows])),
  mast: ['FF'],
  smile: ['M..M', '.MM.'],
  frown: ['.MM.', 'M..M'],
} as Record<string, Grid>

/** The potato in those parts, as a scene and an own act take it. The room on the right is the first dots of a row of `right`. */
export function pose({ skin = 'sits', top = 'none', arms = ['none', 'none'], over = 'plain', mouth = 'smile' }: Parts = {}) {
  const [left, right] = arms
  const { body, tops } = reshape(SHAPES[skin])
  const middle = tops[WIDTH / 2]!
  const isFan = top.startsWith('fan') || top.startsWith('blur')
  const mast = Array.from({ length: middle - 2 }, (_, at): Placed => ['mast', 11, 2 + at])
  const grid = layProps(lay(body, drape(OVER[over], tops), 0, 0), PARTS, [
    [mouth, 12, 13],
    ...(isFan ? mast : []),
    [top, 2, isFan ? 0 : middle - 4],
    arm(left, tops, false),
    arm(right, tops, true),
  ])
  const rows = (of: (row: string) => string): HalfRows => Object.fromEntries(grid.map((row, at) => [at, of(row)]))
  return { left: rows(row => row.slice(0, -SIDE)), right: rows(row => turned(row).slice(0, SIDE).padEnd(WIDTH - SIDE, '.')) }
}
/** The same for rows that have no room beside them. */
export const rowsOf = (parts: Parts): HalfRows => Object.fromEntries(Object.entries(pose(parts).left).map(([at, row]) => [at, row.slice(SIDE)]))

/** Light of this row of characters and of those under it, in colours that move up with every step. It stays off the face. */
const LIGHTS = ['R', 'V', 'A', 'J']
const glow = (rows: number, step: number): Grid =>
  Array.from({ length: HEIGHT }, (_, y) => {
    const cell = Math.floor(y / 4)
    const colour = cell < HEIGHT / 4 - rows ? '.' : LIGHTS[(cell + step) % LIGHTS.length]!
    return Array.from({ length: WIDTH }, (_, x) => (y >= FACE.top && y <= FACE.bottom && !isBesideFace(x) ? '.' : colour)).join('')
  })
/** How many rows, and the step: first it climbs, then it stays and runs. */
const GLOWS = [[1, 0], [1, 1], [2, 2], [3, 3], [4, 0], [4, 1], [4, 2], [4, 3]] as const
const glows = once(() => Object.fromEntries(GLOWS.map(([rows, step]) => [`glow${rows}${step}`, glow(rows, step)])))
const hot = (rows: number): Grid => glow(rows, 0).map(row => row.replace(/[^.]/g, 'R'))

export const SPARK: Grid = ['..S.', '.SSS', '..S.', '....']

const props = once(() => ({
  ...glows(),
  hot2: hot(2),
  hot4: hot(4),
  spark: SPARK,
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
} satisfies Special['props']))

export const on = (parts: Parts, rest: Omit<SceneStep, 'left' | 'right'>): SceneStep => ({ ...pose(parts), ...rest })
/** The same prop on both sides of it, at that row of the frame. */
const sides = (name: keyof ReturnType<typeof props>, y: number): Placed[] => [[name, -2, y], [name, 18, y, 'flip']]
const lights = (rows: number, step: number, lift = 0): Pick<SceneStep, 'lit' | 'lift'> => ({ lit: [[`glow${rows}${step % LIGHTS.length}`, -2, 4 - lift]], lift })

const FANS = ['fan1', 'fan2', 'fan3', 'fan2'] as const

/** Everything on ultra: it lights up, polishes itself, grows a fan and takes off, which is more than a potato can take. */
export const SPECIAL: Special = {
  palette: { R: '#ff5a5a', V: '#c08bff', A: '#4aa8ff', J: '#3fe0c5', S: '#e8eef5', F: '#9fb4c8', C: '#fff0c2', Y: '#ffd21f' },
  props,
  steps: () => [
    // It strains, a little more each time.
    on({ skin: 'crouches' }, { eyes: 'closed', ms: 160 }),
    on({ skin: 'swells' }, { eyes: 'closed', ...lights(1, 0), ms: 100 }),
    on({ skin: 'crouches' }, { eyes: 'closed', ...lights(1, 1), ms: 100 }),
    on({ skin: 'swells' }, { eyes: 'open', ...lights(2, 2), ms: 100 }),
    // It is lit up, and polishes itself for it.
    on({ skin: 'stands', arms: ['flexed', 'flexed'] }, { eyes: 'smiling', ...lights(3, 3), ms: 120 }),
    on({ skin: 'stretches', arms: ['half', 'half'] }, { eyes: 'open', ...lights(4, 3), ms: 80 }),
    on({ skin: 'leansLeft', arms: ['half', 'up'] }, { eyes: 'right', ...lights(4, 4), ms: 100 }),
    on({ skin: 'leansLeft', arms: ['hip', 'half'] }, { eyes: 'right', ...lights(4, 5), over: [['spark', 14, 4]], ms: 100 }),
    on({ skin: 'stands', arms: ['half', 'half'] }, { eyes: 'open', ...lights(4, 6), ms: 80 }),
    on({ skin: 'leansRight', arms: ['up', 'hip'] }, { eyes: 'left', ...lights(4, 7), ms: 100 }),
    on({ skin: 'leansRight', arms: ['half', 'hip'] }, { eyes: 'left', ...lights(4, 8), over: [['spark', 2, 4]], ms: 100 }),
    // The sprout goes in, and something else comes out.
    on({ skin: 'crouches', top: 'bud' }, { eyes: 'closed', ...lights(4, 9), ms: 120 }),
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
    on({ skin: 'leansRight', top: 'none', over: 'baked' }, { eyes: 'right', over: [['butter', 6, 4]], ms: 240 }),
    // The pat of butter, which came in between two of them.
    on({ skin: 'crouches', top: 'none', over: 'baked' }, { eyes: 'closed', over: [['butterFlat', 6, 8]], ms: 100 }),
    on({ skin: 'stretches', top: 'none', over: 'baked' }, { eyes: 'open', over: [['butterTall', 6, 4]], ms: 80 }),
    on({ skin: 'stands', top: 'none', over: 'baked', arms: ['hip', 'hip'] }, { eyes: 'smiling', over: [['butter', 6, 4], ['spark', -2, 0]], ms: 320 }),
    // And it can do it again.
    on({ skin: 'crouches', top: 'none', over: 'splits' }, { eyes: 'closed', over: [['butterFlat', 6, 12]], ms: 100 }),
    on({ skin: 'stretches', arms: ['up', 'up'] }, { eyes: 'smiling', over: [['butter', 6, 0]], ms: 160 }),
    on({ skin: 'stands', arms: ['half', 'half'] }, { eyes: 'smiling', over: [['butterOff', 16, 8]], ms: 80 }),
    on({}, { eyes: 'wink', over: [['butterOff', 16, 20]], ms: 200 }),
  ],
}

/** The potato as it sits, whole. */
export const SITTING: Grid = Object.values(rowsOf({}))
