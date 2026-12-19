import { EMPTY } from '../../model/creature'
import { once } from '../../model/late'
import { CELL_HEIGHT, CELL_WIDTH } from '../../model/paint'
import { CLEAR } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

// Every pose is drawn anew from how wide, how high and how slanted it is, and from where its shutter is.

/** The frame: the disk with the room at its sides and the rows for the hop. */
const [WIDTH, HEIGHT, SIDE, HOP] = [24, 24, 2, 4]
const [SIZE, MIDDLE] = [20, 11.5]

const EYES = {
  open: ['EE', 'EE'],
  closed: ['', 'EEE'],
  smiling: ['.EE.', 'E..E'],
  wide: ['EEE', 'E.E', 'EEE'],
  crossed: ['E.E', '.E.', 'E.E'],
} satisfies Record<string, Grid>
const MOUTHS = {
  smile: ['M..M', '.MM.'],
  frown: ['.MM.', 'M..M'],
  flat: ['', 'MMMM'],
  gasp: ['.MM.', 'M..M', '.MM.'],
  grin: ['MMMM', 'MMMM', '.MM.'],
  /** What a shutter does to a nose. */
  bump: ['.MM.', 'MMMM', 'MMMM'],
  none: [],
} satisfies Record<string, Grid>

/** Half of what was on it is crossed out, and in its corner is the arrow that gives it away. */
const LABEL: Grid = ['LLLLLLLLLLLL', 'L........LLL', 'LLLLLLLLLLLL', 'L.....LLLLLL', '.RRRLLLLLLLL', '..RRL......L', '.R.RLLLLLLLL', 'R...L...LLLL']
/** Of metal, where the drive takes hold of it, with a hole for a pin. Under it is the lower edge, which is in its characters. */
export const HUB: Grid = ['..SSSS..', '.SSSSSS.', 'SSS..SSS', 'SSS..S.S', '.SSSSSS.', '..SSSS..', '........', 'SSSSSSSS']
export const HUB_TURNED: Grid = ['..SSSS..', '.SS.SSS.', 'SSS..SSS', 'SSS..SSS', '.SSSSSS.', '..SSSS..', '........', 'SSSSSSSS']

type Shutter = {
  /** How far it has slid to the right, and down from the upper edge. */
  x?: number
  y?: number
  wide?: number
  high?: number
  /** Its hole: the columns from its left edge, and the rows from its upper one. */
  hole?: readonly [x: number, y: number, wide: number, high: number]
}
export type Pose = {
  wide?: number
  high?: number
  /** Its middle, and how high it is over the floor. */
  x?: number
  up?: number
  /** How many dots its upper edge is further right than its lower one. */
  lean?: number
  /** How far its sides swell out. */
  bulge?: number
  /** The middle of its face, where that is not its own. */
  faceAt?: number
  shutter?: Shutter | 'gone'
  /** Seen from behind, with this hub. */
  back?: Grid
  eyes?: keyof typeof EYES
  /** Where they look, in dots. */
  look?: number
  mouth?: keyof typeof MOUTHS
  /** Characters that nothing may be drawn in, as the recipe puts its eyes or a tear there. */
  reserved?: Grid
}

/** A canvas of the frame on which a character belongs to the first colour drawn in it, as it has only one. */
function createCanvas() {
  const dots = Array.from({ length: HEIGHT }, () => Array<string>(WIDTH).fill(EMPTY))
  const owners = new Map<number, string>()
  const put = (x: number, y: number, key: string) => {
    const [column, row] = [Math.round(x), Math.round(y)]
    if (key === EMPTY || dots[row]?.[column] === undefined) return
    const cell = Math.floor(row / CELL_HEIGHT) * WIDTH + Math.floor(column / CELL_WIDTH)
    if ((owners.get(cell) ?? key) !== key) return
    owners.set(cell, key)
    dots[row]![column] = key === CLEAR ? EMPTY : key
  }
  const stamp = (drawing: Grid, x: number, y: number) => drawing.forEach((line, dy) => [...line].forEach((key, dx) => put(x + dx, y + dy, key)))
  return { put, stamp, toGrid: (): Grid => dots.map(row => row.join('')) }
}

/** How far each corner is drawn in, from its outermost row: round ones, and the one that is cut off. */
const [ROUND, CUT] = [[1], [4, 3, 2, 1]] as const

export function disk(pose: Pose = {}): Grid {
  const { wide = SIZE, high = SIZE, x: middle = MIDDLE, up = 0, lean = 0, bulge = 0, faceAt, shutter = {}, back, eyes, look = 0, mouth = 'smile', reserved = [] } = pose
  const top = HEIGHT - up - high
  const { put, stamp, toGrid } = createCanvas()
  /** The middle of a row. */
  const middleAt = (row: number) => middle + lean * (0.5 - row / (high - 1))

  // The face fills one row of characters, and the shutter ends over it.
  const face = Math.floor((top + Math.max(6, (8 * high) / SIZE)) / CELL_HEIGHT) * CELL_HEIGHT
  stamp(reserved, 0, 0)
  if (shutter !== 'gone') {
    const { x = 0, y = 0, wide: across = Math.round(wide * 0.6), high: down = Math.min(7, face - top), hole = [across - 4, 1, 2, down - 3] } = shutter
    for (let row = 0; row < down; row += 1) {
      for (let column = 0; column < across; column += 1) {
        const isHole = column >= hole[0] && column < hole[0] + hole[2] && row >= hole[1] && row < hole[1] + hole[3]
        put(middleAt(row + y) + x - (across - 1) / 2 + column, top + y + row, isHole ? EMPTY : 'S')
      }
    }
  }
  if (back) stamp(back, middleAt(high - 4) - 3.5, top + high - back.length)
  else {
    // On whole characters, or the eyes and the mouth are in each other's.
    const at = faceAt ?? middle + 2 * Math.round((middleAt(face - top) - middle) / 2)
    const apart = Math.max(4, (4 * wide) / SIZE)
    if (eyes) for (const side of [-1, 1]) stamp(EYES[eyes], Math.round(at + side * apart + look - (EYES[eyes].at(-1)!.length - 1) / 2), face)
    stamp(MOUTHS[mouth], Math.round(at - 1.5), face + 1)
    const label = LABEL.slice(high < 15 ? 4 : 0).map(row => row.slice(0, Math.floor(wide / 2) * 2 - 4))
    stamp(label, Math.round(middleAt(high - 4) - (label[0]!.length - 1) / 2), top + high - label.length)
  }

  let before: readonly [number, number] | undefined
  for (let row = 0; row < high; row += 1) {
    const swell = bulge * Math.sin((Math.PI * row) / (high - 1))
    const inset = (upper: readonly number[]) => Math.max(upper[row] ?? 0, ROUND[high - 1 - row] ?? 0)
    const [left, right] = (back ? [inset(CUT), inset(ROUND)] : [inset(ROUND), inset(CUT)]).map((by, side) => Math.round(middleAt(row) + (side === 0 ? -1 : 1) * ((wide - 1) / 2 + swell - by))) as [number, number]
    const isEdge = row === 0 || row === high - 1
    for (let column = left; column <= right; column += 1) {
      const isNext = before !== undefined && (column < before[0] || column > before[1])
      if (isEdge || isNext || column === left || column === right) put(column, top + row, 'O')
    }
    before = [left, right]
  }
  // What the shutter covers while it is shut.
  if (!back && wide >= SIZE - 2) stamp(Array<string>(5).fill('BBBB'), middleAt(3) + 2.5, top + 1)
  return toGrid()
}

/** Without the room around it, as the recipe has it. */
const within = (grid: Grid): Grid => grid.slice(HOP).map(row => row.slice(SIDE, WIDTH - SIDE))
export const rowsOf = (grid: Grid, from = 0): HalfRows => Object.fromEntries(grid.slice(HOP).map(row => row.slice(from, WIDTH - SIDE)).entries())

const blanks = (rows: readonly string[]): Grid => [...Array<string>(12).fill(''), ...rows]
/** The characters of its eyes when it sits, and those a tear runs through. */
const SOCKETS = blanks(Array<string>(4).fill('......    ....    '))
const TEARS = [...SOCKETS, ...Array<string>(4).fill('......    ')]

export const DISK = within(disk({ reserved: SOCKETS }))
/** Asleep, or startled for a moment: the shutter slips. */
export const SLIPPED = once(() => rowsOf(disk({ shutter: { x: -4 }, reserved: SOCKETS }), SIDE))
export const DROOP = once(() => rowsOf(disk({ high: 18, shutter: { x: 2, high: 4 }, mouth: 'frown', reserved: TEARS }), SIDE))
/** Stepped on: bent in at the waist, and the shutter hangs by one side. */
export const BEATEN = once(() => rowsOf(disk({ high: 18, bulge: -2, lean: 4, shutter: { x: -5, y: 2, high: 4 }, reserved: SOCKETS }), SIDE))

const act = (pose: Pose, eyes: Gaze, ms: number) => {
  // An own act has no room on the right, so what leans is narrower and further left.
  const { lean = 0 } = pose
  const leaning = lean === 0 ? {} : { x: MIDDLE - 1, wide: SIZE + 2 - Math.max(2, Math.abs(lean)), faceAt: MIDDLE }
  const grid = disk({ reserved: SOCKETS, ...leaning, ...pose })
  // The recipe draws the eyes over everything: where metal covers them, it has their colour.
  const isMetal = (x: number, y: number) => y >= 12 && y < 16 && ((x >= 6 && x < 10) || (x >= 14 && x < 18))
  return { left: rowsOf(grid.map((row, y) => [...row].map((key, x) => (key === 'S' && isMetal(x, y) ? 'E' : key)).join(''))), eyes, ms }
}
const FAR_SOCKET = blanks(Array<string>(4).fill('..............    '))
/** The shutter pulled down like a blind, with the far eye at its hole. */
const PEEPS: Pose = { shutter: { wide: 16, high: 16, hole: [8, 7, 7, 5] }, mouth: 'none', reserved: FAR_SOCKET }
const COVERED: Pose = { shutter: { wide: 16, high: 16, hole: [10, 2, 2, 4] }, reserved: [] }
const behind = (back: Grid, pose: Pose = {}): Pose => ({ back, high: 16, shutter: { wide: 12, high: 8, hole: [2, 1, 2, 4] }, reserved: [], ...pose })

/** Fidgets with its shutter, hides behind it, spins round to show what it has on its back, and shuts it on its own nose. */
export const SIGNATURE = once(() => [
  act({ shutter: { x: -4 } }, 'left', 160),
  act({ shutter: { x: 4 }, lean: 2 }, 'right', 120),
  act({ shutter: { x: -4 }, lean: -2 }, 'left', 80),
  act({ shutter: { x: 4 }, lean: 2, mouth: 'grin' }, 'right', 80),
  act({ shutter: { x: -4 }, lean: -4, mouth: 'grin' }, 'smiling', 80),
  act({ shutter: { wide: 14, high: 8 }, high: 18 }, 'open', 80),
  act(COVERED, 'closed', 200),
  act(PEEPS, 'left', 240),
  act(PEEPS, 'right', 200),
  act(PEEPS, 'closed', 80),
  act({ shutter: { y: 12, wide: 16, high: 8, hole: [10, 2, 2, 4] } }, 'smiling', 280),
  act({ wide: 16, lean: -4 }, 'closed', 100),
  act({ wide: 14, shutter: { high: 5 } }, 'closed', 80),
  act(behind(HUB_TURNED, { wide: 16 }), 'closed', 80),
  act(behind(HUB), 'closed', 240),
  act(behind(HUB_TURNED, { lean: 2 }), 'closed', 120),
  act({ wide: 14, lean: 2 }, 'closed', 80),
  act({ high: 18, mouth: 'grin' }, 'smiling', 160),
  act({ high: 16, shutter: { y: -4 }, mouth: 'grin' }, 'closed', 200),
  act({ high: 14, shutter: { y: 2, high: 8 }, mouth: 'none' }, 'crossed', 200),
  act({ high: 16, lean: 4, shutter: { x: 2, high: 4 }, mouth: 'bump' }, 'crossed', 160),
  act({ high: 18, lean: -4, shutter: { x: -2, high: 5 }, mouth: 'bump' }, 'crossed', 160),
  act({ shutter: { high: 5 }, mouth: 'bump' }, 'left', 280),
  act({}, 'smiling', 240),
] as const)

/** Nothing shows through it: what is between its first and its last dot is wiped out. */
export const solid = (grid: Grid): Grid => grid.map(row => row.replace(/[^.].*[^.]/, inside => inside.replaceAll(EMPTY, CLEAR)))

/** So many of its twelve characters are full, and around the others is a line. */
const bar = (full: number, key: string): Grid =>
  [0, 1, 2, 3].map(y => {
    const empty = 2 * (12 - full)
    const line = y === 0 || y === 3 ? 'K'.repeat(empty) : `K${EMPTY.repeat(Math.max(0, empty - 2))}K`
    return key.repeat(2 * full) + line.slice(0, empty)
  })

export const SPARK: Grid = ['Y..Y', '.YY.', 'YYYY', '.Y..']

const props: Record<string, Grid> = {
  other: ['DDDDDD..', 'D.DDD.D.', 'D.DDD..D', 'D......D', 'D.DDDD.D', 'D.D..D.D', 'D.DDDD.D', 'DDDDDDDD'],
  arrow: ['...RRRRR', '....RRRR', '...RRRRR', '..RRR.RR', '.RRR...R', 'RRR.....', 'RR......', 'RR......'],
  walks: ['...RRRRR', '....RRRR', '..RRRRRR', '.RRRR.RR', 'RRRR...R', 'RRR.....', 'R..R....', 'RR.RR...'],
  walksOn: ['...RRRRR', '....RRRR', '..RRRRRR', '.RRRR.RR', 'RRRR...R', 'RRR.....', '.RR.....', '.RRR....'],
  shutter: ['SSSSSSSSSSSS', 'SSSSSSSS..SS', 'SSSSSSSS..SS', 'SSSSSSSS..SS', 'SSSSSSSS..SS', 'SSSSSSSSSSSS', 'SSSSSSSSSSSS'],
  spark: SPARK,
  sparkTurned: ['.Y..', 'YYY.', '.YYY', 'Y..Y'],
  glint: ['.Y..', 'YYY.', '.Y..'],
  drop: ['.T', 'TT', 'TT'],
  flash: ['Y....YY....YY....Y', '.Y...YY....YY...Y.', '..Y..YY....YY..Y..', '..YY..Y....Y..YY..', '...YY..........Y..', 'YY..............YY', '.YYY..........YYY.', '..................'],
  confetti: ['GG....YY......RR....DD..', 'GG....YY......RR....DD..', '........................', '........................', '..RR......DD......GG....', '..RR......DD......GG....'],
  confettiLower: ['..YY....GG......DD....RR', '...Y....G.......D.....RR', '........................', '........................', 'DD....RR....YY....GG..YY', 'D.....RR.....Y....G...YY'],
}

let drawn = 0
/** The disk in a pose, with things of the scene over and behind it. */
function shown(ms: number, pose: Pose, over: readonly Placed[] = [], back: readonly Placed[] = []): SceneStep {
  const name = `disk ${(drawn += 1)}`
  props[name] = solid(disk(pose))
  return { isGone: true, behind: back, over: [[name, -SIDE, 0], ...over], ms }
}
/** How far it is: green, or orange where it is stuck. */
function loaded(full: number, key: 'G' | 'D' = 'G'): Placed {
  const name = `bar ${full}${key}`
  props[name] ??= bar(full, key)
  return [name, -SIDE, 0]
}
/** Something is being written: it shakes, and is fuller each time. */
const grinding = (beat: number): SceneStep => {
  const side = beat % 2 === 0 ? -1 : 1
  return shown(
    80,
    { wide: 18, bulge: beat / 2, lean: beat < 4 ? side * 2 : 0, shutter: { x: side * 2, high: 6 }, eyes: beat % 3 === 2 ? 'closed' : 'wide', look: Math.min(side, 0), mouth: 'flat' },
    [loaded(8 + Math.floor(beat / 2)), [side < 0 ? 'spark' : 'sparkTurned', side < 0 ? 18 : -2, 4], ['spark', side < 0 ? -2 : 18, 8]],
  )
}
const falling = (beat: number): Placed[] => [['confetti', -SIDE, beat * 4 - 4], ['confettiLower', -SIDE, beat * 4 - 12]]

/** Installs all the games. It takes another disk, sparks and confetti, and out comes a single shortcut. */
export const SPECIAL: Special = {
  palette: { K: '#8f96a3', G: '#5fd37a', Y: '#ffe14d', D: '#ff9d3c' },
  props,
  // Once only, as each disk shown is added to the props.
  steps: once(() => [
    shown(120, { high: 18, eyes: 'wide' }, [loaded(0)]),
    shown(80, { lean: -4, eyes: 'open', mouth: 'grin' }, [loaded(1)]),
    shown(80, { wide: 18, eyes: 'smiling', mouth: 'grin' }, [loaded(3)]),
    shown(80, { lean: 4, eyes: 'open', mouth: 'grin' }, [loaded(4)]),
    shown(80, { high: 17, wide: 22, eyes: 'closed', mouth: 'grin' }, [loaded(4)]),
    shown(160, { lean: 2, eyes: 'smiling', mouth: 'grin' }, [loaded(9)]),
    // Back it goes.
    shown(100, { lean: -4, eyes: 'wide', mouth: 'gasp' }, [loaded(5, 'D')]),
    shown(200, { high: 16, wide: 22, eyes: 'open', mouth: 'frown' }, [loaded(2, 'D')]),
    // The next disk, please.
    shown(80, { wide: 16, x: 7.5, lean: -2, eyes: 'open', look: 1, mouth: 'gasp' }, [loaded(2, 'D'), ['other', 18, 16]]),
    shown(120, { wide: 16, x: 7.5, eyes: 'wide' }, [loaded(2, 'D'), ['other', 14, 16]]),
    shown(80, { high: 14, wide: 22, shutter: { x: -4, high: 4 }, eyes: 'closed', mouth: 'grin' }, [['other', 10, 0]]),
    shown(80, { high: 18, shutter: { x: -4 }, eyes: 'wide', mouth: 'gasp' }, [], [['other', 10, 0]]),
    shown(120, { high: 18, wide: 18, bulge: 3, eyes: 'closed', mouth: 'flat' }, [loaded(4)]),
    shown(100, { wide: 18, eyes: 'smiling', mouth: 'grin' }, [loaded(7)]),
    ...Array.from({ length: 7 }, (_, beat) => grinding(beat)),
    // The last bit takes as long as all the others.
    shown(280, { wide: 18, bulge: 3, eyes: 'open', mouth: 'flat' }, [loaded(11), ['drop', 18, 4]]),
    shown(120, { wide: 18, high: 18, bulge: 3, shutter: { high: 4 }, eyes: 'closed', mouth: 'flat' }, [loaded(12)]),
    shown(80, { high: 14, wide: 22, shutter: 'gone', eyes: 'closed', mouth: 'grin' }, [['shutter', 4, 4], ['flash', 1, 0]]),
    shown(80, { wide: 14, high: 18, shutter: 'gone', eyes: 'wide', mouth: 'grin' }, [['shutter', 4, -4]], falling(0)),
    shown(100, { high: 16, up: 4, lean: 4, shutter: 'gone', eyes: 'smiling', mouth: 'grin' }, [], falling(1)),
    shown(100, { high: 14, wide: 22, shutter: 'gone', eyes: 'smiling', mouth: 'grin' }, [], falling(2)),
    shown(100, { high: 16, up: 4, lean: -4, shutter: 'gone', eyes: 'smiling', mouth: 'grin' }, [], falling(3)),
    // And now, all the games.
    shown(120, { high: 16, shutter: 'gone', eyes: 'open', mouth: 'flat' }, [], falling(5)),
    shown(120, { high: 14, wide: 22, shutter: 'gone', eyes: 'closed', mouth: 'flat' }, [], [['arrow', 6, 6]]),
    shown(120, { high: 16, wide: 18, shutter: 'gone', eyes: 'wide', mouth: 'grin' }, [['arrow', 6, 0]]),
    shown(280, { high: 14, wide: 22, shutter: 'gone', eyes: 'smiling', mouth: 'grin' }, [['arrow', 6, 0], ['glint', 0, 4], ['glint', 16, 0]]),
    shown(120, { high: 16, shutter: 'gone', eyes: 'smiling', mouth: 'grin' }, [['arrow', 6, 0], ['glint', 2, 0], ['glint', 16, 4]]),
    // It has legs. Over the head it goes, and off to where the games are.
    shown(120, { high: 16, shutter: 'gone', eyes: 'wide', mouth: 'flat' }, [['walks', 6, 0]]),
    shown(100, { high: 16, shutter: 'gone', eyes: 'closed', mouth: 'flat' }, [['walksOn', 10, 0]]),
    shown(120, { high: 16, shutter: 'gone', eyes: 'open', look: 1, mouth: 'gasp' }, [['walks', 14, 0]]),
    shown(80, { high: 16, wide: 18, x: 9.5, lean: 4, shutter: 'gone', eyes: 'open', look: 1, mouth: 'gasp' }, [['walksOn', 18, 4]]),
    shown(120, { high: 14, wide: 18, x: 9.5, lean: 4, shutter: 'gone', eyes: 'wide', mouth: 'gasp' }, [['walks', 16, 16]]),
    shown(200, { high: 18, wide: 18, shutter: 'gone', eyes: 'open', look: 1, mouth: 'frown' }),
    shown(80, { high: 16, shutter: 'gone', eyes: 'open', mouth: 'flat' }, [['shutter', 4, 0]]),
    shown(120, { high: 12, wide: 24, shutter: { y: -2, x: 2, high: 4 }, eyes: 'crossed', mouth: 'flat' }, [['spark', -2, 8], ['sparkTurned', 18, 8]]),
    { left: rowsOf(disk({ wide: 18, shutter: { x: 2 }, reserved: SOCKETS })), eyes: 'left', ms: 120 },
    { eyes: 'smiling', ms: 200 },
  ]),
}
