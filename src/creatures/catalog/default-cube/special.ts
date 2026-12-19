import { EMPTY } from '../../model/creature'
import { once } from '../../model/late'
import { lay } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

// It is a real cube: its corners are turned and laid flat, and of its edges only those one can see are drawn.

/** The frame: the cube with the room at its sides and the rows for the hop. */
const [WIDTH, HEIGHT, SIDE, HOP] = [24, 20, 2, 4]

type Point = readonly [x: number, y: number, z: number]
type Dot = readonly [x: number, y: number]
/** A small drawing on the side that faces us, with its middle so many dots from that of the side. */
type Mark = readonly [drawing: Grid, x: number, y: number]
type Shape = {
  /** Degrees: turned around itself, and rolled onto another side. */
  yaw?: number
  roll?: number
  /** Half of its width and height, in dots. */
  wide?: number
  high?: number
  /** Half of how far its back is to the right of its front, and above it. */
  deep?: number
  tall?: number
  /** Its middle, and how high it is over the floor. */
  x?: number
  up?: number
  marks?: readonly Mark[]
  /** Corners that are out of place, by their number in `CORNERS`, and by how many dots. */
  bent?: Readonly<Record<number, Dot>>
  /** Only its edges, as dashed grey lines that begin so many dots later. */
  dashes?: number
}

const spin = (a: number, b: number, degrees: number) => {
  const angle = (degrees * Math.PI) / 180
  return [a * Math.cos(angle) - b * Math.sin(angle), a * Math.sin(angle) + b * Math.cos(angle)] as const
}
function turned([x, y, z]: Point, { yaw = 0, roll = 0 }: Shape): Point {
  const [rolledX, rolledY] = spin(x, y, roll)
  const [turnedX, turnedZ] = spin(rolledX, z, yaw)
  return [turnedX, rolledY, turnedZ]
}

const SIGNS = [-1, 1] as const
/** The front ones first, of those the upper ones, and of those the left one. */
const CORNERS = SIGNS.flatMap(z => SIGNS.flatMap(y => SIGNS.map((x): Point => [x, y, z])))
/** The six sides, by the direction they face. */
const SIDES = [0, 1, 2].flatMap(axis => SIGNS.map(sign => [0, 1, 2].map(at => (at === axis ? sign : 0)) as unknown as Point))
const isOn = (corner: Point, side: Point) => side.every((sign, axis) => sign === 0 || corner[axis] === sign)
/** Two corners each, which differ in one direction only. */
const EDGES = CORNERS.flatMap((from, a) => CORNERS.flatMap((to, b) => (b > a && from.filter((at, axis) => at !== to[axis]).length === 1 ? [[a, b] as const] : [])))

/** The character a dot is in. */
const cellOf = (x: number, y: number) => (y >> 2) * WIDTH + (x >> 1)

/** A canvas as large as the frame. `shade` leaves the characters of the outline alone, as they have one colour each. */
function createCanvas() {
  const dots = Array.from({ length: HEIGHT }, () => Array<string>(WIDTH).fill(EMPTY))
  const outlined = new Set<number>()
  const put = (x: number, y: number, key: string) => {
    const [column, row] = [Math.round(x), Math.round(y)]
    if (dots[row]?.[column] === undefined) return
    dots[row]![column] = key
    if (key === 'O') outlined.add(cellOf(column, row))
  }
  const shade = (x: number, y: number, key = 'G') => {
    if (!outlined.has(cellOf(Math.round(x), Math.round(y)))) put(x, y, key)
  }
  return { put, shade, toGrid: (): Grid => dots.map(row => row.join('')) }
}

/** Lays small drawings with their middles at these dots. What is grey there makes room, as a character has one colour. */
function mark(grid: Grid, marks: readonly Mark[]): Grid {
  return marks.reduce((under, [drawing, x, y]) => {
    const [left, top] = [Math.round(x - (drawing[0]!.length - 1) / 2), Math.round(y - (drawing.length - 1) / 2)]
    const taken = new Set(drawing.flatMap((line, dy) => [...line].flatMap((key, dx) => (key === EMPTY ? [] : [cellOf(left + dx, top + dy)]))))
    const cleared = under.map((line, row) => line.replace(/G/g, (key, column: number) => (taken.has(cellOf(column, row)) ? EMPTY : key)))
    return lay(cleared, drawing, left, top)
  }, grid)
}

/** Every other dot of a side, from its first corner towards the next two. In plain numbers, as this is most of the work when the catalog loads. */
function shadeSide(shade: (x: number, y: number) => void, corners: readonly Dot[]) {
  const [[x, y], [acrossX, acrossY], [downX, downY]] = [corners[0]!, corners[1]!, corners[2]!]
  for (let u = 0.02; u < 1; u += 0.045) {
    for (let v = 0.02; v < 1; v += 0.045) {
      const column = Math.round(x + (acrossX - x) * u + (downX - x) * v)
      const row = Math.round(y + (acrossY - y) * u + (downY - y) * v)
      if ((column + row) % 2 === 0) shade(column, row)
    }
  }
}

/** The middles of its front and of its frame when it sits. */
const [HALF_WIDE, HALF_HIGH, MIDDLE] = [7.5, 5.5, 11.5]

/** Orange around it, as a thing that is selected, grey where two of its sides meet, and the side away from the light is shaded. */
export function cube(shape: Shape = {}): Grid {
  const { wide = HALF_WIDE, high = HALF_HIGH, deep = 2, tall = 2, x: middle = MIDDLE, up = 0, marks = [], bent = {}, dashes } = shape
  const flat = (point: Point) => {
    const [x, y, z] = turned(point, shape)
    return [wide * x + deep * z, high * y - tall * z] as const
  }
  const floor = HEIGHT - 1 - up - Math.max(...CORNERS.map(corner => flat(corner)[1]))
  const place = (point: Point) => {
    const [x, y] = flat(point)
    return [middle + x, floor + y] as const
  }
  const places = CORNERS.map((corner, at) => {
    const [[x, y], [dx, dy]] = [place(corner), bent[at] ?? [0, 0]]
    return [x + dx, y + dy] as const
  })
  const seen = SIDES.filter(side => {
    const [x, y, z] = turned(side, shape)
    return (tall / high) * y - (deep / wide) * x + z < -0.001
  })

  const { put, shade, toGrid } = createCanvas()
  const drawEdge = ([a, b]: (typeof EDGES)[number], key: string) => {
    const [[x, y], [toX, toY]] = [places[a]!, places[b]!]
    const length = Math.max(Math.abs(toX - x), Math.abs(toY - y), 1)
    for (let at = 0; at <= length; at += 1) {
      if (dashes === undefined || (at + dashes) % 5 < 3) put(x + ((toX - x) * at) / length, y + ((toY - y) * at) / length, key)
    }
  }
  const sidesOf = ([a, b]: (typeof EDGES)[number]) => seen.filter(side => isOn(CORNERS[a]!, side) && isOn(CORNERS[b]!, side)).length
  for (const edge of EDGES.filter(one => sidesOf(one) === 2)) drawEdge(edge, 'G')
  for (const edge of EDGES.filter(one => sidesOf(one) === 1)) drawEdge(edge, dashes === undefined ? 'O' : 'G')
  if (dashes !== undefined) return toGrid()

  const shaded = seen.find(side => turned(side, shape)[0] > 0.6)
  if (shaded !== undefined) {
    shadeSide(shade, places.filter((_, at) => isOn(CORNERS[at]!, shaded)))
  }
  const isTurnedAway = !seen.some(([, , z]) => z === -1)
  return isTurnedAway ? toGrid() : mark(toGrid(), marks.map(([drawing, x, y]): Mark => [drawing, ...place([x / HALF_WIDE, y / HALF_HIGH, -1])]))
}

const EYES = {
  open: ['EE', 'EE'],
  small: ['E', 'E'],
  closed: ['EEE'],
  smiling: ['.EE.', 'E..E'],
  dead: ['E.E', '.E.', 'E.E'],
} satisfies Record<string, Grid>
const MOUTHS = {
  nose: ['NN'],
  smile: ['N..N', '.NN.'],
  wobbly: ['N.N.', '.N.N'],
  tongue: ['NN', 'NN', 'NN'],
} satisfies Record<string, Grid>
/** Eyes that look so many dots aside, and a mouth between them. */
export const face = (eyes: keyof typeof EYES, mouth: keyof typeof MOUTHS = 'nose', x = 0, y = 0): Mark[] => [
  [EYES[eyes], x - 4, y - 1],
  [EYES[eyes], x + 4, y - 1],
  [MOUTHS[mouth], 0, -1.5 + (MOUTHS[mouth].length - 1) / 2],
]

/** Without the room around it, as the recipe has it. */
export const within = (grid: Grid): Grid => grid.slice(HOP).map(row => row.slice(SIDE, WIDTH - SIDE))
/** As rows of a pose, which may use the room on the left. */
export const rowsOf = (grid: Grid, from = 0): HalfRows => Object.fromEntries(grid.slice(HOP).map(row => row.slice(from, WIDTH - SIDE)).entries())

const NOSE: Mark[] = [[MOUTHS.nose, 0, -1.5]]
export const CUBE = within(cube({ marks: NOSE }))
/** Asleep, or startled for a moment: it draws its back in. */
export const STARTLED = once(() => rowsOf(cube({ x: 10.5, deep: 1, tall: 1, marks: NOSE }), SIDE))
/** Its back sags, and where the tears land there is a puddle. */
export const DROOP = once(() => rowsOf(lay(cube({ bent: { 4: [-2, 3], 5: [0, 3], 7: [0, 2] }, marks: NOSE }), ['TTTT'], SIDE + 2, HEIGHT - 1), SIDE))
/** Corners pushed in and pulled out, like those of a net somebody leant on. */
export const BEATEN = once(() => rowsOf(cube({ bent: { 0: [2, -2], 4: [1, 3], 5: [-5, 2], 7: [1, 4], 1: [-1, 2] }, marks: NOSE }), SIDE))

/** Two strips, crossed, over one eye: in one row of characters, between its upper edge and its eyes. */
const PLASTER: Grid = [
  'LLL..LLL',
  '..LLLL..',
  '..LLLL..',
  'LLL..LLL',
]
/** They end over the last row of characters, which belongs to its lower edge, and their tips are between the eyes. */
const HEART: Grid = [
  '..NNN..NNN..',
  'NNNNNNNNNNNN',
  '.NNNNNNNNNN.',
  '...NNNNNN...',
  '....NNNN....',
  '....NNNN....',
  '.....NN.....',
]
const HEARTBEAT: Grid = [
  '.NN..NN.',
  'NNNNNNNN',
  '.NNNNNN.',
  '..NNNN..',
  '..NNNN..',
  '...NN...',
]

/** The recipe draws the eyes where they always are, whatever is turned under them, so shade and plaster make room there. */
const SOCKETS: Grid = Array<string>(4).fill('....    ....    ')
const makeRoom = (grid: Grid): Grid => {
  const cleared = lay(grid, SOCKETS, 0, HOP + 8)
  return grid.map((row, y) => [...row].map((key, x) => ('GL'.includes(key) ? cleared[y]![x] : key)).join(''))
}
const act = (shape: Shape, eyes: Gaze, ms: number) => ({ left: rowsOf(makeRoom(cube(shape))), eyes, ms })
/** Turned around itself, or rolled onto a corner, it takes more room: so much smaller it fits. */
const round = { wide: 7, high: 4.8, tall: 1.7 }
const onCorner = { wide: 6.8, high: 4.2, deep: 1.7, tall: 1.7 }
/** Its chest out, so that there is room on it over the eyes. */
const showing = (thing: Grid, left: number, shape: Shape, eyes: Gaze, ms: number) => {
  const front = { wide: 9.5, high: 6, deep: 1, tall: 1, x: 10.5, ...shape }
  return { left: rowsOf(makeRoom(lay(cube(front), thing, left, 8))), eyes, ms }
}

/** Turns over its edges to show what else it has to offer: nothing, a plaster, and all its heart. Its eyes never leave the one who might delete it. */
export const SIGNATURE = once(() => [
  act({ marks: NOSE, high: 5 }, 'left', 200),
  act({ yaw: -14, high: 4.5 }, 'closed', 120),
  act({ ...round, yaw: 28 }, 'left', 80),
  act({ ...round, yaw: 55 }, 'left', 80),
  act({ ...round, yaw: -20 }, 'open', 80),
  act({ yaw: 8, high: 5 }, 'open', 80),
  act({}, 'right', 320),
  act({ high: 4.5, wide: 8 }, 'closed', 100),
  act({ ...onCorner, roll: 25 }, 'closed', 80),
  act({ ...onCorner, roll: 50 }, 'open', 80),
  act({ ...onCorner, roll: -20 }, 'open', 80),
  showing(PLASTER, 10, {}, 'left', 320),
  showing(PLASTER, 10, { tall: 0.5 }, 'closed', 120),
  act({ ...round, yaw: 30 }, 'closed', 80),
  act({ ...round, yaw: -40 }, 'closed', 80),
  showing(HEART, 4, {}, 'smiling', 240),
  showing(HEARTBEAT, 6, { tall: 0.5 }, 'closed', 100),
  showing(HEART, 4, { tall: 1.5 }, 'smiling', 280),
  act({ ...round, yaw: 40 }, 'open', 80),
  act({ ...round, yaw: -45 }, 'right', 80),
  act({ ...round, yaw: -18 }, 'right', 80),
  act({ yaw: 12, high: 5 }, 'open', 100),
  act({ marks: NOSE, high: 4.5, wide: 8 }, 'closed', 120),
  act({ marks: NOSE }, 'right', 280),
] as const)

/** Nothing shows through it: what is between its first and its last dot is wiped out. */
const solid = (grid: Grid): Grid => grid.map(row => row.replace(/[^.].*[^.]/, inside => inside.replaceAll(EMPTY, ' ')))

type Round = { x?: number; up?: number; wide?: number; high?: number; marks?: readonly Mark[] }
const around = (draw: (angle: number) => void, from = 0, to = 360) => {
  for (let degrees = from; degrees <= to; degrees += 3) draw((degrees * Math.PI) / 180)
}
/** Marks of these begin at the middle of the thing. */
const moved = (marks: readonly Mark[], x: number, y: number) => marks.map(([drawing, dx, dy]): Mark => [drawing, x + dx, y + dy])

/** Its light comes from the upper left, as that of the cube. */
function ball({ x = MIDDLE, up = 0, wide = 8, high = 7, marks = [] }: Round): Grid {
  const { put, shade, toGrid } = createCanvas()
  const y = HEIGHT - 1 - up - high
  around(angle => put(x + Math.cos(angle) * wide, y + Math.sin(angle) * high, 'O'))
  for (const size of [0.6, 0.75]) around(angle => shade(x + Math.cos(angle) * wide * size, y + Math.sin(angle) * high * size), -10, 80)
  return mark(toGrid(), moved(marks, x, y))
}

function cone({ x = MIDDLE, up = 0, wide = 7.5, high = 7.5, marks = [] }: Round): Grid {
  const { put, shade, toGrid } = createCanvas()
  const [base, top] = [HEIGHT - 3 - up, HEIGHT - 1 - up - 2 * high]
  for (let at = 0; at <= 1; at += 0.04) for (const side of SIGNS) put(x + side * wide * at, top + (base - top) * at, 'O')
  around(angle => put(x + Math.cos(angle) * wide, base + Math.sin(angle) * 2, 'O'), 0, 180)
  for (let row = Math.ceil(top); row <= base + 1; row += 1) {
    const reach = (wide * (row - top)) / (base - top)
    for (let column = Math.ceil(reach * 0.4); column < reach; column += 1) if ((column + row) % 2 === 0) shade(Math.floor(x) + column, row)
  }
  return mark(toGrid(), moved(marks, x, base - 3))
}

/** Seen from above, with pink icing on its upper half. */
function donut({ x = MIDDLE, up = 0, wide = 7.5, high = 7.5, marks = [] }: Round): Grid {
  const { put, toGrid } = createCanvas()
  const y = HEIGHT - 1 - up - high
  around(angle => put(x + Math.cos(angle) * wide, y + Math.sin(angle) * high, 'O'))
  around(angle => put(x + Math.cos(angle) * wide * 0.3, y + Math.sin(angle) * high * 0.3, 'O'))
  for (const size of [0.6, 0.8]) around(angle => put(x + Math.cos(angle) * wide * size, y + Math.sin(angle) * high * size, 'N'), 200, 340)
  return mark(toGrid(), moved(marks, x, y))
}

/** Solid, with a gap around it, so that it stands out from what it is over. */
const POINTER: Grid = ['K .....', 'KK ....', 'KKK ...', 'KKKK ..', 'KKKKK .', 'KKKKKK ', 'KKKKKKK', 'KKKK   ', 'KK KK .', 'K  KK .', ' .  KK ', '...    ']
/** Another thing of the scene, nobody's favourite. */
const NEIGHBOUR: Grid = ['...CC...', '...CC...', '..C  C..', '..C  C..', '.C    C.', '.C K KC.', 'C      C', 'CCCCCCCC']
const keyed = (grid: Grid, key: string): Grid => grid.map(row => row.replace(/[^. ]/g, key))

/** What is left of the frame beside its neighbour. */
const ASIDE = 15.5
const small = { x: ASIDE, wide: 5.5, high: 4.5, deep: 1.5, tall: 1.5 }
const tiny = { x: ASIDE, wide: 4, high: 4, deep: 1, tall: 1 }
/** Its eyes are closer together then. */
export const near = (eyes: keyof typeof EYES, y = 0, apart = 4): Mark[] => [[EYES[eyes], -apart, y], [EYES[eyes], apart, y]]
const DEAD = once((): Mark[] => [...near('dead', -0.5, 5), [MOUTHS.tongue, 0, 0]])

export const DROP: Grid = ['.D', 'DD', 'DD']

const props = once(() => ({
  ducks: cube({ high: 4.5, wide: 8, marks: face('open', 'nose', 1, -1) }),
  ducksLower: cube({ high: 4, wide: 8.5, tall: 1, marks: face('closed', 'nose', 0, -1) }),
  leansAway: cube({ x: 13.5, yaw: -18, roll: 8, high: 5, wide: 7, marks: face('open', 'nose', 0, 0) }),
  hops: cube({ x: 13.5, up: 4, roll: -10, wide: 6.5, high: 5, marks: face('open', 'nose') }),
  turnsRight: cube({ x: 9.5, yaw: 22, high: 5, wide: 7, marks: face('open', 'nose', 1, -1) }),
  shrinks: cube({ x: 13.5, wide: 6.5, high: 5, marks: face('closed', 'wobbly') }),
  small: cube({ ...small, marks: near('open', -2) }),
  tiny: cube({ ...tiny, marks: near('small', -2, 3) }),
  tinySquat: cube({ ...tiny, wide: 5, high: 2 }),
  turnsAway: cube({ ...small, yaw: 35, marks: near('closed', -2) }),
  hides: cube({ ...small, yaw: -8 }),
  peeks: cube({ ...small, yaw: -48, marks: [[EYES.open, 0, -2]] }),
  topples: cube({ ...small, roll: 40, marks: near('open') }),
  topplesMore: cube({ ...small, wide: 5, roll: 110, marks: near('closed') }),
  dead: cube({ ...small, high: 5, marks: DEAD() }),
  deadPoked: cube({ ...small, x: 17, high: 5, wide: 5, marks: DEAD() }),
  ball: ball({ x: ASIDE, wide: 7.5, high: 7, marks: [...near('open', -1, 3), [MOUTHS.smile, 0, 1.5]] }),
  ballUp: ball({ x: ASIDE, up: 5, wide: 6, high: 7, marks: near('open', -2, 3) }),
  ballFlat: ball({ x: ASIDE, wide: 7.5, high: 5, marks: near('closed', -1, 3) }),
  donut: donut({ x: 15, wide: 8, marks: near('open', 2, 4.5) }),
  donutTall: donut({ x: ASIDE, up: 3, wide: 5.5, high: 8 }),
  cone: cone({ x: ASIDE, marks: near('open', 0, 2) }),
  coneLow: cone({ x: ASIDE, high: 6, wide: 8, marks: near('closed', 0, 2.5) }),
  coneStares: cone({ x: 17.5, high: 8.5, wide: 5.5, marks: near('small', 0, 1.5) }),
  coneShivers: cone({ x: 17.5, high: 7, wide: 5, marks: near('small', 0, 1.5) }),
  springs: cube({ x: ASIDE, wide: 4.5, high: 7, deep: 1.5, tall: 1.5, marks: near('open', -3) }),
  sighs: cube({ high: 4, wide: 8, marks: face('closed', 'nose', 0, -1) }),
  swells: cube({ high: 6.5, wide: 8, up: 1, marks: face('closed') }),
  proud: cube({ high: 7.5, wide: 8.5, marks: face('smiling', 'smile') }),
  notices: cube({ high: 7, wide: 8, x: 10.5, marks: face('open', 'nose', 1, 0) }),
  caught: cube({ high: 5, wide: 7, up: 2, x: 9.5, marks: face('open', 'nose', 1, 0) }),
  blank: cube(),
  turnsBlank: cube({ yaw: -40, wide: 7 }),
  peeksBack: cube({ yaw: -48, wide: 7, marks: [[EYES.open, 0, -2]] }),
  pointer: POINTER,
  neighbour: NEIGHBOUR,
  neighbourChosen: keyed(NEIGHBOUR, 'O'),
  click: ['R...R...R', '.R.....R.', '.........', 'RR.....RR', '.........', '.R.....R.', 'R...R...R'],
  puff: ['.CC..CC.', 'C..CC..C', 'C......C', '.CC..CC.', 'C..CC..C', '.CC..CC.'],
  puffGone: ['C......C', '..C..C..', '........', '..C..C..', 'C......C'],
  drop: DROP,
} satisfies Special['props']))
type Prop = keyof ReturnType<typeof props>

/** A pose of the whole frame, and things at dots of it. */
const pose = (name: Prop, x = 0): Placed => [name, x - SIDE, 0]
const at = (name: Prop, x: number, y: number): Placed => [name, x - SIDE, y]
const shown = (ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over, ms })
const THERE = at('neighbour', 0, 12)
/** Over the cube, where it thinks. */
const OVER = at('pointer', 2, 0)

/** A pointer looks for something to delete, and the cube does all it can not to be it. */
export const SPECIAL: Special = {
  palette: { K: '#eef3ff', C: '#5fd3bc', D: '#5cc8ff', R: '#ffe14d' },
  props: () => Object.fromEntries(Object.entries(props()).map(([name, grid]) => [name, name === 'click' ? grid : solid(grid)])),
  steps: () => [
    // Once around it.
    { eyes: 'right', over: [['pointer', 16, 0]], ms: 120 },
    shown(80, pose('ducks'), at('pointer', 12, 0)),
    shown(80, pose('ducksLower'), at('pointer', 4, 0)),
    shown(100, pose('leansAway'), at('pointer', -2, 4)),
    shown(80, pose('hops'), at('pointer', 0, 12)),
    shown(80, pose('turnsRight'), at('pointer', 18, 12)),
    shown(80, pose('ducks'), at('pointer', 18, 0)),
    // Smaller is harder to see. It was not alone, by the way.
    shown(80, THERE, pose('shrinks'), at('pointer', 10, 0)),
    shown(100, THERE, pose('small'), OVER),
    shown(80, THERE, pose('tinySquat'), OVER),
    ...[0, 2, -2, 0].map((x, beat) => shown(80, THERE, pose('tiny', x), OVER, at('drop', beat % 2 === 0 ? 12 : 20, 4))),
    // Behind its own corner.
    shown(80, THERE, pose('turnsAway'), OVER),
    shown(120, THERE, pose('hides'), OVER),
    shown(160, THERE, pose('peeks'), OVER),
    // Dead already.
    shown(80, THERE, pose('topples'), OVER),
    shown(80, THERE, pose('topplesMore'), OVER),
    shown(160, THERE, pose('dead'), OVER),
    shown(100, THERE, pose('deadPoked'), at('pointer', 6, 4)),
    // Useful, in all shapes.
    shown(80, THERE, pose('ballFlat'), OVER),
    shown(100, THERE, pose('ballUp'), OVER),
    shown(160, THERE, pose('ball'), OVER),
    shown(80, THERE, pose('donutTall'), OVER),
    shown(180, THERE, pose('donut'), OVER),
    shown(80, THERE, pose('coneLow'), OVER),
    shown(200, THERE, pose('cone'), OVER),
    // Cones are out.
    shown(120, pose('coneStares'), THERE, at('pointer', 4, 12)),
    shown(120, pose('coneShivers'), at('neighbourChosen', 0, 8), at('click', 0, 4), at('pointer', 4, 12)),
    shown(80, pose('coneStares'), at('puff', 0, 8), at('pointer', 4, 12)),
    shown(120, pose('coneShivers'), at('puffGone', 0, 8), at('pointer', 4, 8)),
    shown(80, pose('springs'), at('pointer', 0, 4)),
    // It is over. Nobody was ever braver.
    shown(160, pose('sighs'), at('drop', 2, 4)),
    shown(80, pose('swells')),
    shown(240, pose('proud')),
    shown(120, pose('notices'), at('pointer', 20, 8)),
    shown(100, pose('caught'), at('pointer', 18, 4)),
    // Nobody is in.
    shown(80, pose('turnsBlank'), at('pointer', 18, 4)),
    shown(200, pose('blank'), at('pointer', 18, 4)),
    shown(80, pose('blank'), at('pointer', 20, 0)),
    shown(160, pose('peeksBack')),
    { eyes: 'right', ms: 120 },
    { eyes: 'smiling', ms: 240 },
  ],
}
