import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import { layProps, mirrored } from '../../model/scene'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** A pose is put together from parts, on a canvas as wide as the pet with the room on its sides. It is drawn whole, as no potato is the same on both sides. */
const [WIDTH, HEIGHT, SIDE] = [24, 20, 2]

/**
 * The skin: the highest and the lowest row of each column of the canvas, a digit each (`a` is 10), and none where there is no potato.
 * It is oblong and crooked, with two blunt ends: even and round it is a turnip, an onion or a tomato, and with a pointed end a pear.
 * `root` is the column its one sprout grows from. `flecks` are the eyes of a potato, spread unevenly.
 */
type Skin = { top: string; foot: string; root: number; flecks: readonly Placed[] }
const SKINS = {
  sits: {
    top: '..dba9888877766666678a..',
    foot: '..hijjjjjjjjjjiiihhgfd..',
    root: 6,
    flecks: [['dot', 8, 10], ['lid', 12, 9], ['dash', 17, 9], ['dash', 4, 14], ['dot', 19, 13], ['dot', 10, 17], ['lid', 14, 16], ['earth', 4, 16]],
  },
  // Up on one end, with room for arms.
  stands: {
    top: '....9888654444444568....',
    foot: '....hijjjjjjjjjjiihf....',
    root: 6,
    flecks: [['lid', 10, 8], ['dot', 14, 6], ['dash', 15, 10], ['dot', 5, 14], ['dash', 13, 17], ['earth', 6, 16]],
  },
  stretches: {
    top: '.....98865444444458.....',
    foot: '.....ijjjjjjjjjjiig.....',
    root: 6,
    flecks: [['lid', 10, 8], ['dot', 14, 6], ['dash', 14, 10], ['dash', 13, 17], ['earth', 6, 16]],
  },
  crouches: {
    top: 'dba9888889988888888999ac',
    foot: 'hijjjjjjjjjjjjjjjjiiihgf',
    root: 6,
    flecks: [['dash', 7, 10], ['dot', 12, 11], ['lid', 17, 10], ['dot', 3, 14], ['dash', 19, 14], ['dash', 14, 17], ['earth', 4, 16]],
  },
  swells: {
    top: 'b98888886544444444445679',
    foot: 'gijjjjjjjjjjjjjjjjiihhfd',
    root: 6,
    flecks: [['dot', 5, 10], ['lid', 10, 8], ['lid', 18, 8], ['dash', 3, 14], ['dot', 20, 12], ['dash', 14, 17], ['earth', 4, 16]],
  },
  // Its weight on one side, the hip out.
  leansLeft: {
    top: '...988886444445678ac....',
    foot: '...hijjjjjjjjjjjjjih....',
    root: 6,
    flecks: [['lid', 9, 8], ['dot', 13, 6], ['dash', 14, 10], ['dot', 18, 14], ['dash', 12, 17], ['earth', 6, 16]],
  },
  leansRight: {
    top: '....cba98864444444568...',
    foot: '....hijjjjjjjjjjjjiih...',
    root: 8,
    flecks: [['dash', 8, 10], ['lid', 15, 7], ['dot', 12, 9], ['dot', 5, 14], ['dash', 13, 17], ['earth', 6, 16]],
  },
  // Off the ground, in what it draws itself.
  jumps: {
    top: '....9888654444444568....',
    foot: '....dfggghhhhggggggd....',
    root: 6,
    flecks: [['lid', 10, 8], ['dot', 14, 6], ['dash', 15, 10]],
  },
  bows: {
    top: '...b9888888888888899b...',
    foot: '...hijjjjjjjjjjjjjjih...',
    root: 6,
    flecks: [['dash', 7, 10], ['dot', 16, 10], ['dash', 13, 17], ['earth', 6, 16]],
  },
  // Sunk, and without a fleck where the tear runs.
  sulks: {
    top: '..ecb988888877777889ac..',
    foot: '..hijjjjjjjjjjjjjjiihg..',
    root: 6,
    flecks: [['lid', 12, 10], ['dash', 17, 10], ['dot', 4, 14], ['earth', 12, 16]],
  },
  // One end is gone, straight off.
  cut: {
    top: '..dba98888777666666.....',
    foot: '..hijjjjjjjjjjjiiii.....',
    root: 6,
    flecks: [['dash', 4, 14], ['dot', 11, 9], ['dash', 12, 17], ['earth', 4, 16]],
  },
} as const satisfies Record<string, Skin>

/** The line round a skin. */
function outline({ top, foot }: Skin): Grid {
  const isIn = (x: number, y: number) => y >= parseInt(top[x]!, 36) && y <= parseInt(foot[x]!, 36)
  const isEdge = (x: number, y: number) => isIn(x, y) && !(isIn(x - 1, y) && isIn(x + 1, y) && isIn(x, y - 1) && isIn(x, y + 1))
  return Array.from({ length: HEIGHT }, (_, y) => Array.from({ length: WIDTH }, (_, x) => (isEdge(x, y) ? 'O' : '.')).join(''))
}
/** Where a skin begins, so that what is on its head goes down with it. */
const highest = ({ top }: Skin) => Math.min(...[...top].filter(digit => digit !== '.').map(digit => parseInt(digit, 36)))

/** In the colour of the skin, as they share its characters, but for the earth it came out of. */
const FLECKS = { dot: ['O'], dash: ['OO'], lid: ['OO', '.O'], earth: ['.PP.P', 'PPP', '.PPPP', '..PPPP'] } as const satisfies Record<string, Grid>

/** Its one sprout, a stub on its lower end, in the four rows over it. In the middle of the top it is the stalk of a fruit. */
const SPROUTS = {
  stub: ['......', '.GG...', '.GG...', '..GG..'],
  perky: ['.GG...', '.GG...', '.GG...', '..GG..'],
  limp: ['......', '......', '......', 'GGGG..'],
  blownLeft: ['......', '......', 'GGG...', '..GG..'],
  blownRight: ['......', '......', '..GGG.', '..GG..'],
} as const satisfies Record<string, Grid>

/** In the place of the sprout, four rows high and over the middle of its head. */
const TOPS = {
  none: [],
  // Waiting for the next picture.
  dots1: ['....GG..............', '....GG..............', '.........GG...GG....', '.........GG...GG....'],
  dots2: ['.........GG.........', '.........GG.........', '....GG........GG....', '....GG........GG....'],
  dots3: ['..............GG....', '..............GG....', '....GG...GG.........', '....GG...GG.........'],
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

/**
 * What it wears over its skin. Both baked ones lie over its top, from four rows above it: split open, the skin stands off on both sides and what is inside shows.
 * A blank takes the line of the skin away.
 */
const OVER = {
  plain: [],
  crack: ['', '', '', '', '........CC..CC..', '........CCCCCC..', '..........CC....', '..........CC....'],
  splits: ['', '', '', '', '......CC.CCC.CCCC......', '....O.CCCCCC.CCCCC.O....', '....OOC.CCCCCCC.CCOO....', '.....O..CC..CC....O.....'],
  baked: ['.........CC.CCC.........', '........CCCCCCCC........', '........CCCCCCCC........', '........CCC.CCCC........', '..OO..CCCCCCCCCCCC..OO..', '..OOO.CC.CCCCCC.CC.OOO..', '...OOOCCCCCCCCCCCCOOO...', '....OO.CC..CC..CC.OO....'],
  // Under the knife: the cut end, and a strip of peel that hangs down the other one.
  beaten: ['', '', '', '', '..................CC', '..................CCC', '..................CCC', '.....C............CCCC', '...CC.............CCCC', 'O.CC..............CCCC', 'OOC...............CCCC', '.OC...............CCCC', 'OOC...............CCCC', 'O.C...............CCC', 'OO................CCC', '.O................CC'],
} as const satisfies Record<string, Grid>

type Arm = keyof typeof ARMS
type Top = keyof typeof SPROUTS | keyof typeof TOPS
type Parts = { skin?: keyof typeof SKINS; top?: Top; arms?: readonly [Arm, Arm]; over?: keyof typeof OVER; mouth?: 'smile' | 'frown' }

const turned = (row: string) => [...row].reverse().join('')
const PARTS = {
  ...FLECKS,
  ...SPROUTS,
  ...OVER,
  ...TOPS,
  ...Object.fromEntries(Object.entries(SKINS).map(([name, skin]) => [`skin:${name}`, outline(skin)])),
  ...Object.fromEntries(Object.entries(ARMS).map(([name, { rows }]) => [`arm:${name}`, rows])),
  smile: ['M..M', '.MM.'],
  frown: ['.MM.', 'M..M'],
} as Record<string, Grid>

/** The potato in those parts, as a scene and an own act take it. The room on the right is the first dots of a row of `right`. */
export function pose({ skin = 'sits', top = 'stub', arms = ['none', 'none'], over = 'plain', mouth = 'smile' }: Parts = {}) {
  const [left, right] = arms
  const { top: upper, root, flecks } = SKINS[skin]
  const head = highest(SKINS[skin]) - 4
  const grid = layProps(Array<string>(HEIGHT).fill('.'.repeat(WIDTH)), PARTS, [
    [`skin:${skin}`, 0, 0],
    ...flecks,
    [over, 0, head],
    [mouth, 10, 13],
    top in SPROUTS ? [top, root - 2, parseInt(upper[root]!, 36) - 4] : [top, 2, head],
    [`arm:${left}`, 0, ARMS[left].at],
    [`arm:${right}`, WIDTH - 4, ARMS[right].at, 'flip'],
  ])
  const rows = (of: (row: string) => string): HalfRows => Object.fromEntries(grid.map((row, at) => [at, of(row)]))
  return { left: rows(row => row.slice(0, -SIDE)), right: rows(row => turned(row).slice(0, SIDE).padEnd(WIDTH - SIDE, '.')) }
}
/** The same for rows that have no room beside them. */
export const rowsOf = (parts: Parts): HalfRows => Object.fromEntries(Object.entries(pose(parts).left).map(([at, row]) => [at, row.slice(SIDE)]))

/** Light of this row of characters and of those under it, in colours that move up with every step. It stays off the face. */
const LIGHTS = ['R', 'V', 'A', 'J']
const glow = (rows: number, step: number): Grid =>
  mirrored(Array.from({ length: HEIGHT }, (_, y) => {
    const cell = Math.floor(y / 4)
    if (cell < HEIGHT / 4 - rows) return '.'.repeat(WIDTH / 2)
    const colour = LIGHTS[(cell + step) % LIGHTS.length]!
    const beside = cell === 3 ? 6 : WIDTH / 2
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
    on({ top: 'limp', skin: 'crouches' }, { eyes: 'closed', ms: 160 }),
    on({ skin: 'swells', top: 'perky' }, { eyes: 'closed', ...lights(1, 0), ms: 100 }),
    on({ top: 'limp', skin: 'crouches' }, { eyes: 'closed', ...lights(1, 1), ms: 100 }),
    on({ skin: 'swells', top: 'perky' }, { eyes: 'open', ...lights(2, 2), ms: 100 }),
    // It is lit up, and polishes itself for it.
    on({ skin: 'stands', top: 'perky', arms: ['flexed', 'flexed'] }, { eyes: 'smiling', ...lights(3, 3), ms: 120 }),
    on({ skin: 'stretches', top: 'perky', arms: ['half', 'half'] }, { eyes: 'open', ...lights(4, 3), ms: 80 }),
    on({ skin: 'leansLeft', top: 'blownRight', arms: ['half', 'up'] }, { eyes: 'right', ...lights(4, 4), ms: 100 }),
    on({ skin: 'leansLeft', top: 'blownRight', arms: ['hip', 'half'] }, { eyes: 'right', ...lights(4, 5), over: [['spark', 14, 4]], ms: 100 }),
    on({ skin: 'stands', top: 'perky', arms: ['half', 'half'] }, { eyes: 'open', ...lights(4, 6), ms: 80 }),
    on({ skin: 'leansRight', top: 'blownLeft', arms: ['up', 'hip'] }, { eyes: 'left', ...lights(4, 7), ms: 100 }),
    on({ skin: 'leansRight', top: 'blownLeft', arms: ['half', 'hip'] }, { eyes: 'left', ...lights(4, 8), over: [['spark', 2, 4]], ms: 100 }),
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
    on({ skin: 'leansRight', top: 'none', over: 'baked' }, { eyes: 'right', over: [['butter', 6, 0]], ms: 240 }),
    // The pat of butter, which came in between two of them.
    on({ skin: 'crouches', top: 'none', over: 'baked' }, { eyes: 'closed', over: [['butterFlat', 6, 4]], ms: 100 }),
    on({ skin: 'stretches', top: 'none', over: 'baked' }, { eyes: 'open', over: [['butterTall', 6, 0]], ms: 80 }),
    on({ skin: 'stands', top: 'none', over: 'baked', arms: ['hip', 'hip'] }, { eyes: 'smiling', over: [['butter', 6, 0], ['spark', -2, 0]], ms: 320 }),
    // And it can do it again.
    on({ skin: 'crouches', top: 'none', over: 'splits' }, { eyes: 'closed', over: [['butterFlat', 6, 8]], ms: 100 }),
    on({ skin: 'stretches', top: 'perky', arms: ['up', 'up'] }, { eyes: 'smiling', over: [['butter', 6, 0]], ms: 160 }),
    on({ skin: 'stands', arms: ['half', 'half'] }, { eyes: 'smiling', over: [['butterOff', 16, 8]], ms: 80 }),
    on({}, { eyes: 'wink', over: [['butterOff', 16, 20]], ms: 200 }),
  ],
}

/** The potato as it sits, whole. */
export const SITTING: Grid = Object.values(rowsOf({}))
