import { EMPTY } from '../../model/creature'
import { once } from '../../model/late'
import { CELL_HEIGHT, CELL_WIDTH } from '../../model/paint'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows } from '../../model/recipe'
import type { SceneStep, Special } from '../../model/scene'

// It is one line of wire, so every pose is a line through some points, and from one to another the wire bends: each piece of it turns by a part of the way.

/** The frame: the clip with the room at its sides and the rows for the hop. */
const [WIDTH, HEIGHT, SIDE, HOP] = [24, 24, 2, 4]
/** The wire is as many dots thick. */
const THICK = 2

type Point = readonly [x: number, y: number]
/** A drawing of wire, from its outer end to its inner one, at the top left dots of the frame. */
type Shape = {
  line: readonly Point[]
  /** The dot right of the middle of its face, and the row of its eyes. Where it sits, unless told. */
  face?: Point
  /** How far its eyes are from there; those that are near leave no room for a mouth. */
  apart?: number
}

/** Once around, from an angle: 0 is on the right, 0.25 at the foot. */
const circle = (x: number, y: number, wide: number, from: number, high = wide): Point[] =>
  Array.from({ length: 13 }, (_, at) => {
    const angle = (from + at / 12) * 2 * Math.PI
    return [x + Math.cos(angle) * wide, y + Math.sin(angle) * high]
  })

const INNER_LOOP: readonly Point[] = [[17, 21], [15, 22], [9, 22], [7, 20], [7, 15], [9, 13], [12.4, 13], [14, 14.4], [14, 18]]
const OVER_HEAD: readonly Point[] = [[4, 6], [4.6, 5], [7, 4], [15, 4], [17.4, 5], [18, 6], [18, 20]]
const SHAPES = {
  clip: { line: [[4, 18], ...OVER_HEAD, ...INNER_LOOP] },
  /** Its outer end sticks out. */
  flicks: { line: [[2, 18], [2, 14], [4, 11], ...OVER_HEAD, ...INNER_LOOP] },
  droops: { line: [[2, 22], [2, 18], [4, 14], [4, 8], [6, 6], [9, 5], [14, 6], [17, 8], [18, 11], [20, 16], [20, 20], [18, 22], [9, 22], [7, 20], [8, 18], [10, 17], [14, 18], [16, 19]] },
  beaten: { line: [[2, 20], [2, 15], [4, 11], [4, 6], [7, 4], [10, 4], [12, 6], [14, 4], [18, 4], [19, 9], [17, 13], [20, 17], [19, 21], [15, 22], [9, 21], [6, 18], [8, 14], [13, 15], [14, 19], [11, 18]] },
  /** Open, to take hold of something. */
  gapes: { line: [[2, 6], [4, 3], [9, 2], [16, 4], [18, 8], [18, 18], [16, 22], [9, 22], [6, 18], [8, 14], [13, 15]] },
  straight: { line: [[11, 4], [11, 22]] },
  bowsLeft: { line: [[8, 4], [12, 10], [12, 16], [10, 22]] },
  bowsRight: { line: [[14, 4], [10, 10], [10, 16], [12, 22]] },
  // Not how it goes.
  hook: { line: [[3, 14], [3, 6], [5, 4], [9, 4], [11, 6], [11, 22]] },
  zigzag: { line: [[18, 4], [11, 6], [11, 12], [4, 14], [4, 18], [16, 18], [16, 22], [8, 22]] },
  knot: { line: [[0, 22], [8, 22], [15, 18], [16, 14], [13, 12], [9, 12], [6, 14], [7, 18], [14, 22], [22, 22]] },
  // What somebody might need.
  key: { line: [[18, 22], [12, 22], [12, 18], [16, 18], [12, 18], [12, 14], ...circle(11, 7, 8, 0.25, 6)], face: [12, 5] },
  duck: { line: [[0, 9], [4, 7], [4, 5], [7, 2], [11, 2], [14, 5], [14, 9], [13, 12], [19, 12], [22, 9], [22, 17], [21, 20], [18, 22], [7, 22], [4, 20], [3, 17], [5, 12], [0, 10]], face: [10, 5], apart: 4 },
  umbrella: { line: [[6, 19], [6, 21], [7, 22], [10, 22], [11, 21], [11, 11], [14, 13], [17, 11], [20, 13], [22, 12], [21, 8], [18, 4], [14, 2], [8, 2], [4, 4], [1, 8], [0, 12], [2, 13], [5, 11], [8, 13], [11, 11]], face: [12, 6], apart: 4 },
  // Seen from the side, with more and more between its jaws.
  nips: { line: [[0, 12], [5, 12], [7, 6], [10, 4], [17, 4], [20, 7], [20, 19], [17, 22], [10, 22], [7, 20], [5, 15], [0, 15]], face: [14, 8] },
  grips: { line: [[0, 8], [6, 8], [10, 4], [17, 4], [20, 7], [20, 19], [17, 22], [10, 22], [6, 18], [0, 18]], face: [14, 8] },
  strains: { line: [[0, 2], [17, 4], [20, 7], [20, 19], [17, 22], [0, 22]], face: [14, 8] },
} satisfies Record<string, Shape>
type ShapeName = keyof typeof SHAPES
const shapeOf = (name: ShapeName): Required<Shape> => ({ face: [12, 8], apart: 6, ...SHAPES[name] })

/** Pieces that a wire is made of. */
const PIECES = 400
/** A wire as its length and the way each piece goes, counted on from the first, so that no turn is lost. */
type Wire = { long: number; ways: readonly number[]; middle: number }

function wireOf(name: ShapeName): Wire {
  const { line } = shapeOf(name)
  const parts = line.slice(1).flatMap(([x, y], at) => {
    const [fromX, fromY] = line[at]!
    const long = Math.hypot(x - fromX, y - fromY)
    return long === 0 ? [] : [{ way: Math.atan2(y - fromY, x - fromX), long }]
  })
  const long = parts.reduce((sum, part) => sum + part.long, 0)
  let way = parts[0]!.way
  const turned = parts.map(part => ({ ...part, way: (way += Math.atan2(Math.sin(part.way - way), Math.cos(part.way - way))) }))
  const ways = Array.from({ length: PIECES }, (_, at) => {
    let left = ((at + 0.5) / PIECES) * long
    return (turned.find(part => (left -= part.long) <= 0) ?? turned.at(-1)!).way
  })
  const across = line.map(([x]) => x)
  return { long, ways, middle: (Math.min(...across) + Math.max(...across)) / 2 }
}

const mix = (from: number, to: number, part: number) => from + (to - from) * part
/** The wire laid out from its first piece on, standing on the floor, no wider than the frame and no higher than it is told. */
function layOut({ long, ways, middle }: Wire, tall: number): Point[] {
  let [x, y] = [0, 0]
  const points = ways.map((way): Point => [(x += (Math.cos(way) * long) / PIECES), (y += (Math.sin(way) * long) / PIECES)])
  points.unshift([0, 0])
  const [xs, ys] = [points.map(([at]) => at), points.map(([, at]) => at)]
  const [left, right, top, foot] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const size = Math.min(1, (WIDTH - THICK) / (right - left), (tall - THICK) / (foot - top))
  const half = ((right - left) / 2) * size
  const at = Math.min(WIDTH - THICK - half, Math.max(half, middle))
  return points.map(([px, py]) => [at + (px - (left + right) / 2) * size, HEIGHT - THICK + (py - foot) * size])
}

/** Each in four columns, the right eye turned round. */
const EYES = {
  open: ['.EE.', '.EE.'],
  closed: ['', 'EEE.'],
  smiling: ['.EE.', 'E..E'],
  startled: ['.EE.', '.EE.', '.EE.'],
  pleading: ['..EE', '.EE.'],
} satisfies Record<string, Grid>
const MOUTHS = {
  smile: ['', 'M..M', '.MM.'],
  grin: ['', 'MMMM', 'MMMM', '.MM.'],
  gasp: ['', '.MM.', 'M..M', '.MM.'],
  flat: ['', '', 'MMMM'],
  frown: ['', '', '.MM.', 'M..M'],
  none: [],
} satisfies Record<string, Grid>

type Sheet = {
  x: number
  y: number
  wide?: number
  high?: number
  /** Dots its upper edge is further right than its lower one, and how far the wind bends its sides. */
  lean?: number
  wave?: number
  /** Before the clip, which does not show through it. */
  isOver?: boolean
}
export const GLINT: Grid = ['.Y..', 'YYY.', '.Y..']
const THINGS = {
  wind: ['..VVVVVVVV', '', '', '', '', '', '', '', 'VVVVVV', '', '', '', '', '', '', '', '....VVVVVVVVVV'],
  windOn: ['', '', '', '', 'VVVVVVVVVV', '', '', '', '', '', '', '', '......VVVVVV', '', '', '', '', '', '', '', 'VVVVVV'],
  glint: GLINT,
  shine: ['...YY...', '...YY...', '........', 'YY....YY', 'YY....YY', '........', '...YY...', '...YY...'],
} satisfies Record<string, Grid>

export type Pose = {
  /** A shape, or so much of the way from one to another. */
  shape?: ShapeName | readonly [from: ShapeName, to: ShapeName, part: number]
  x?: number
  up?: number
  /** Parts of its own size, from the floor. */
  wide?: number
  high?: number
  /** Dots its top is further right than its foot. */
  lean?: number
  eyes?: keyof typeof EYES | 'none'
  look?: number
  mouth?: keyof typeof MOUTHS
  isGone?: boolean
  sheets?: readonly Sheet[]
  things?: readonly (readonly [thing: keyof typeof THINGS, x: number, y: number])[]
  /** Characters left free for the eyes or the tear of the recipe. */
  reserved?: Grid
}

/** The whole frame. A character has one colour, so it belongs to the first that draws in it: the face, the wire, and then what is behind. */
export function draw(pose: Pose): Grid {
  const { shape = 'clip', x = 0, up = 0, wide = 1, high = 1, lean = 0, eyes = 'none', look = 0, mouth = 'smile', isGone, sheets = [], things = [], reserved = [] } = pose
  const dots = Array.from({ length: HEIGHT }, () => Array<string>(WIDTH).fill(EMPTY))
  const owners = new Map<number, string>()
  const put = (atX: number, atY: number, key: string) => {
    const [column, row] = [Math.round(atX), Math.round(atY)]
    if (key === EMPTY || dots[row]?.[column] === undefined) return
    const cell = Math.floor(row / CELL_HEIGHT) * WIDTH + Math.floor(column / CELL_WIDTH)
    if ((owners.get(cell) ?? key) !== key) return
    owners.set(cell, key)
    if (key !== 'X') dots[row]![column] = key
  }
  const stamp = (drawing: Grid, atX: number, atY: number) => drawing.forEach((line, dy) => [...line].forEach((key, dx) => put(atX + dx, atY + dy, key)))

  /** The recipe draws its eyes, and those do not move. */
  const isFixed = reserved.length > 0
  stamp(reserved, 0, 0)
  const laySheet = ({ x: left, y: top, wide: across = 18, high: down = 14, lean: aside = 0, wave = 0, isOver = false }: Sheet) => {
    const edge = (row: number) => left + aside * (1 - row / (down - 1)) + wave * Math.sin((row / (down - 1)) * 2 * Math.PI)
    for (let row = 0; row < down; row += 1) {
      const isEdge = row === 0 || row === down - 1
      for (let column = 0; column < across; column += 1) if (isEdge || column === 0 || column === across - 1) put(edge(row) + column, top + row, 'W')
    }
    // What is written on it: nobody can read it.
    for (let row = 4; row < down - 2; row += 4) for (let column = 3; column < across - (row % 8 === 0 ? 7 : 3); column += 1) put(edge(row) + column, top + row, 'L')
    if (isOver) for (let row = 0; row < down; row += 1) for (let column = 0; column < across; column += 1) put(edge(row) + column, top + row, 'X')
  }
  sheets.filter(({ isOver }) => isOver).forEach(laySheet)
  if (!isGone) {
    const [from, to, part] = typeof shape === 'string' ? [shape, shape, 0] as const : shape
    const [a, b] = [wireOf(from), wireOf(to)]
    const points = layOut({ long: mix(a.long, b.long, part), middle: mix(a.middle, b.middle, part), ways: a.ways.map((way, at) => mix(way, b.ways[at]!, part)) }, isFixed ? HEIGHT - HOP : HEIGHT)
    const [foot, middle] = [HEIGHT - THICK, 11]
    const moved = ([atX, atY]: Point): Point => [middle + (atX - middle) * wide + x + (lean * (foot - atY)) / (HEIGHT - HOP), foot - (foot - atY) * high - up]
    const [near, far] = [shapeOf(from), shapeOf(to)]
    const [faceX, faceY] = moved([mix(near.face[0], far.face[0], part), mix(near.face[1], far.face[1], part)])
    const apart = 2 * Math.round(mix(near.apart, far.apart, part) / 2)
    // On whole characters, or the eyes and the mouth are in each other's.
    const at = isFixed ? { x: 12, y: 8 } : { x: CELL_WIDTH * Math.round(faceX / CELL_WIDTH), y: apart === 6 ? CELL_HEIGHT * Math.round(faceY / CELL_HEIGHT) : Math.round(faceY) }
    if (eyes !== 'none') {
      stamp(EYES[eyes], at.x - apart + look, at.y)
      stamp(EYES[eyes].map(row => [...row.padEnd(4, EMPTY)].reverse().join('')), at.x + apart - 4 + look, at.y)
    }
    if (apart === 6) stamp(MOUTHS[mouth], at.x - 2, at.y)
    for (const point of points.map(moved)) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) put(point[0] + dx, point[1] + dy, 'O')
  }

  sheets.filter(({ isOver }) => !isOver).forEach(laySheet)
  for (const [name, atX, atY] of things) stamp(THINGS[name], atX, atY)
  return dots.map(row => row.join(''))
}

/** The characters of its eyes when it sits, and those a tear runs through. */
const SOCKETS: Grid = ['', '', '', '', '', '', '', '', '......XXXX....XXXX', '......XXXX....XXXX', '......XXXX....XXXX', '......XXXX....XXXX']
const TEARS: Grid = [...SOCKETS, '......XXXX', '......XXXX', '......XXXX', '......XXXX']

export const rowsOf = (grid: Grid, from = 0): HalfRows => Object.fromEntries(grid.slice(HOP).map(row => row.slice(from, WIDTH - SIDE)).entries())
/** Asleep, or startled for a moment: an end of it slips. */
export const SLIPPED = once(() => rowsOf(draw({ shape: 'flicks', reserved: SOCKETS }), SIDE))
export const DROOP = once(() => rowsOf(draw({ shape: 'droops', mouth: 'frown', reserved: TEARS }), SIDE))
/** Dented and sprung, and it still smiles. */
export const BEATEN = once(() => rowsOf(draw({ shape: 'beaten', reserved: SOCKETS }), SIDE))

const act = (pose: Pose, eyes: Gaze, ms: number) => ({ left: rowsOf(draw({ reserved: SOCKETS, ...pose })), eyes, ms })

/** Unbends with an effort, is straight, has no idea how it went, and ends up in a knot. Once shaken, it is itself again, and proud. */
export const SIGNATURE = once(() => [
  act({ high: 0.9, wide: 1.1 }, 'closed', 160),
  act({ shape: ['clip', 'straight', 0.2], mouth: 'flat' }, 'right', 100),
  act({ shape: ['clip', 'straight', 0.4], mouth: 'flat' }, 'closed', 120),
  act({ shape: ['clip', 'straight', 0.25], mouth: 'gasp' }, 'open', 100),
  act({ shape: ['clip', 'straight', 0.6], x: 4, mouth: 'flat' }, 'closed', 100),
  act({ shape: 'bowsLeft', mouth: 'none' }, 'open', 80),
  act({ shape: 'bowsRight', mouth: 'none' }, 'open', 80),
  act({ shape: 'straight', mouth: 'none' }, 'open', 360),
  act({ shape: ['straight', 'bowsLeft', 0.5], mouth: 'none' }, 'left', 160),
  act({ shape: ['straight', 'hook', 0.5], x: -4, mouth: 'none' }, 'left', 80),
  act({ shape: 'hook', mouth: 'none' }, 'left', 240),
  act({ shape: ['hook', 'zigzag', 0.5], mouth: 'none' }, 'closed', 80),
  act({ shape: 'zigzag', mouth: 'none' }, 'right', 240),
  act({ shape: ['zigzag', 'knot', 0.5], mouth: 'none' }, 'closed', 80),
  act({ shape: 'knot', mouth: 'flat' }, 'open', 320),
  act({ shape: 'knot', high: 0.8, lean: -4, mouth: 'flat' }, 'closed', 80),
  act({ shape: 'knot', wide: 0.9, lean: 4, mouth: 'flat' }, 'closed', 80),
  act({ shape: 'knot', high: 0.8, lean: -6, mouth: 'flat' }, 'closed', 80),
  act({ shape: ['knot', 'clip', 0.6], x: -2, mouth: 'gasp' }, 'open', 80),
  act({ shape: 'gapes', mouth: 'gasp' }, 'open', 80),
  act({ high: 0.9, wide: 1.1, mouth: 'grin' }, 'closed', 100),
  act({ lean: 2, mouth: 'grin' }, 'smiling', 120),
  act({ mouth: 'grin' }, 'smiling', 320),
] as const)

type Shot = readonly [ms: number, pose: Pose]
/** A frame drawn for each shot, and the steps that show them. */
const propsOf = (shots: readonly Shot[]): Record<string, Grid> => Object.fromEntries(shots.map(([, pose], at) => [`shot ${at}`, draw(pose)]))
const stepsOf = (shots: readonly Shot[]): SceneStep[] => shots.map(([ms], at) => ({ isGone: true, over: [[`shot ${at}`, -SIDE, 0]], ms }))

/** Up on a sheet, which it holds by the upper edge. */
const held = (pose: Pose, sheet: Partial<Sheet> = {}): Pose => {
  const { x = 0, up = 8 } = pose
  return { high: 0.7, mouth: 'grin', ...pose, up, sheets: [{ x, y: 17 - up, wide: 24, high: 15, ...sheet }, ...(pose.sheets ?? [])] }
}

const SHOTS = once((): readonly Shot[] => [
  [100, { high: 0.7, wide: 1.1, eyes: 'startled', mouth: 'gasp' }],
  [120, { high: 1.1, eyes: 'smiling', mouth: 'grin' }],
  // A key, for no door.
  [80, { shape: ['clip', 'key', 0.3], eyes: 'closed', mouth: 'flat' }],
  [80, { shape: ['clip', 'key', 0.7], eyes: 'closed', mouth: 'flat' }],
  [80, { shape: 'key', high: 0.85, eyes: 'startled', mouth: 'grin' }],
  [200, { shape: 'key', eyes: 'smiling', mouth: 'grin' }],
  [100, { shape: 'key', lean: 2, eyes: 'open', look: 1 }],
  [160, { shape: 'key', high: 0.8, eyes: 'pleading', mouth: 'frown' }],
  // A duck.
  [80, { shape: ['key', 'duck', 0.3], eyes: 'closed' }],
  [80, { shape: ['key', 'duck', 0.7], eyes: 'closed' }],
  [80, { shape: 'duck', high: 0.85, eyes: 'startled' }],
  [200, { shape: 'duck', eyes: 'smiling' }],
  [100, { shape: 'duck', wide: 0.9, lean: -2, eyes: 'open', look: -1 }],
  [160, { shape: 'duck', high: 0.8, eyes: 'pleading' }],
  // An umbrella.
  [80, { shape: ['duck', 'umbrella', 0.3], eyes: 'closed' }],
  [80, { shape: ['duck', 'umbrella', 0.7], eyes: 'closed' }],
  [80, { shape: 'umbrella', high: 0.85, eyes: 'startled' }],
  [200, { shape: 'umbrella', eyes: 'smiling' }],
  [100, { shape: 'umbrella', lean: 2, eyes: 'open', look: 1 }],
  [160, { shape: 'umbrella', high: 0.85, eyes: 'pleading' }],
  [80, { shape: ['umbrella', 'droops', 0.5], eyes: 'closed' }],
  [200, { shape: 'droops', eyes: 'pleading', mouth: 'frown' }],
  // Then there is a wind.
  [100, { x: -2, lean: -2, eyes: 'open', look: 1, mouth: 'flat', things: [['wind', 18, 1]] }],
  [80, { x: -2, lean: -2, high: 0.9, eyes: 'startled', mouth: 'gasp', sheets: [{ x: 18, y: 1, wide: 14, high: 12, lean: 3 }], things: [['windOn', 20, 9]] }],
  [80, { high: 0.7, wide: 1.1, eyes: 'startled', mouth: 'gasp', sheets: [{ x: 8, y: 0, wide: 14, high: 9, lean: -2 }] }],
  [80, { high: 0.6, wide: 1.2, eyes: 'smiling', mouth: 'grin', sheets: [{ x: 3, y: 0, wide: 14, high: 9, lean: 2 }], things: [['wind', 18, 1]] }],
  [80, { shape: 'gapes', up: 4, high: 0.9, eyes: 'startled', mouth: 'gasp', sheets: [{ x: -2, y: 8, wide: 24, high: 14, lean: 2 }] }],
  // Snap. It holds on, and so does the wind.
  [140, held({ eyes: 'closed', things: [['shine', 18, 0]] })],
  [80, held({ x: -8, lean: 3, eyes: 'startled', mouth: 'gasp', things: [['wind', 18, 1]] }, { lean: 4, wave: 1, high: 13 })],
  [80, held({ x: -18, lean: 3, eyes: 'startled', mouth: 'gasp', things: [['windOn', 10, 1]] }, { lean: 4, wave: -1, high: 13 })],
  [100, { isGone: true, things: [['wind', 6, 1], ['windOn', 14, 0]] }],
  // Once round the world.
  [80, held({ x: 16, lean: 3, eyes: 'smiling', things: [['wind', 0, 1]] }, { lean: 4, wave: 1, high: 13 })],
  [80, held({ x: 6, lean: 3, eyes: 'smiling', things: [['windOn', -2, 1]] }, { lean: 4, wave: -1, high: 13 })],
  [80, held({ up: 4, wide: 1.1, eyes: 'closed' }, { high: 11 })],
  // Exactly what it is for.
  [100, held({ wide: 1.2, eyes: 'smiling' })],
  [180, held({ lean: 1, eyes: 'smiling', things: [['glint', 20, 0]] })],
  [120, held({ wide: 1.2, eyes: 'closed' })],
  [120, held({ lean: -1, eyes: 'smiling', things: [['glint', 20, 4], ['glint', 0, 0]] })],
  // Another one, in the face. It does not mind.
  [80, held({ eyes: 'open', look: 1, sheets: [{ x: 14, y: 0, wide: 18, high: 13, lean: -2, isOver: true }] })],
  [120, held({ wide: 0.9, eyes: 'closed', sheets: [{ x: 2, y: 1, wide: 20, high: 13, isOver: true }] })],
  [80, held({ lean: -1, eyes: 'startled', sheets: [{ x: -8, y: 0, wide: 18, high: 13, lean: 2, isOver: true }] })],
  [160, held({ wide: 1.2, eyes: 'smiling' })],
  // And filed.
  [80, held({ up: 4, eyes: 'closed' })],
  [80, held({ up: 0, eyes: 'closed' })],
])

/** It would be anything for you: a key, a duck, an umbrella. What it is good at comes by on the wind. */
export const SPECIAL: Special = {
  palette: { W: '#f4f7ff', L: '#6fa8f0', V: '#7486a6', Y: '#ffe680' },
  props: () => propsOf(SHOTS()),
  steps: () => [...stepsOf(SHOTS()), { eyes: 'smiling', ms: 200 }] as unknown as readonly [SceneStep, ...SceneStep[]],
}
