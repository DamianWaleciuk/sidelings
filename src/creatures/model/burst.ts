import { BURST_HEIGHT, BURST_MS, BURST_SCRAPS } from '../../click-rules'
import { TICK_MS } from './animation'
import { EMPTY } from './creature'
import { CELL_HEIGHT, CELL_WIDTH } from './paint'
import type { Animation, Grid, Step } from './creature'
import type { Burst } from './reactions'

// What a person tuning the look may want to change; the size, the length and the number of scraps are in `src/click-rules.ts`.

/** So many steps last one tick, the bang and the spray; those after them last two. */
const QUICK_STEPS = 7
/** In how many ms what flies has covered half of its way; a smaller number is a harder bang. */
const SPRAY_MS = 55
/** The part of its way that the bang gives it; the rest it drifts on until the end. */
const SPRAY_PART = 0.88
/** How fast things fall once they do, in heights of the way to the ground in the whole time; a larger number has them down sooner. */
const FALL_SPEED = 3.2
/** In how much of the whole time they get that fast; a larger number has them hang in the air for longer. */
const HANG = 0.25
/** How long a thing lies on the ground before it goes out. */
const LYING_MS = 160
/** The part of the scraps that go out in the air with a spark; the others fall until they are down. */
const SPARKING = 0.35
/** When, in parts of the whole time, the first and the last of those go out. */
const SPARKS_FROM = 0.4
const SPARKS_TO = 0.75
/** From when on, in parts of the whole time, what is still in the air goes out too, one by one to the end. */
const LAST_SPARKS_FROM = 0.75
/** How far behind a scrap its trail is, and until when, in parts of the whole time, it has one. */
const TRAIL_MS = 60
const TRAILS_TO = 0.6
/** From when on, in parts of the whole time, things fall in a `ring`, a `swirl` and, those that sink, a `float`; in the other ways from the bang on. A larger number keeps the shape for longer. */
const RING_FALLS_FROM = 0.1
const SWIRL_FALLS_FROM = 0.15
const FLOAT_SINKS_FROM = 0.1
/** In how much of the whole time the pieces of `rain` begin to fall, one after the other. */
const RAIN_BEGINS_IN = 0.2
/** In how much of the whole time many particles are shot off. */
const VOLLEY = 0.3
/** How many dots from its place a thing may be drawn where that is taken: a scrap, which is left out if there is no room; a particle or a spark, which never is; and what comes to lie on the ground, to either side. */
const SCRAP_NUDGE = 2
const PLACED_NUDGE = 4
const GROUND_NUDGE = 6

/** A shorter burst would have no room for the fall. */
const MIN_TICKS = 20
const TICKS = Math.max(MIN_TICKS, Math.ceil(BURST_MS / TICK_MS))
/** How long a burst lasts in truth: `BURST_MS` in whole ticks. */
export const BURST_LENGTH_MS = TICKS * TICK_MS
/** The row of the bang: the foot of those the creature leaves for its hop, so that it is right on the head. */
const BANG_ROW = BURST_HEIGHT + CELL_HEIGHT - 1
/** How many particles fly among the scraps; where there are more, they are the burst. */
const FEW = 3

/** One thing that flies: its place among all of its kind and two numbers like drawn ones, all from 0 up to 1 and always the same for it. */
type Piece = { share: number; luck: number; chance: number }
/** How far the spray is, from 0 to 1, fast at first; and the time from the bang to the end, from 0 to 1. */
type Moment = { out: number; time: number }
/** A place: `x` from -1 at the left edge to 1, `y` from 1 at the top over 0, where the bang is, to -1 on the ground. What is further is at the edge. */
type Place = { x: number; y: number }
type Path = (piece: Piece, moment: Moment) => Place

const { PI, abs, ceil, cos, floor, max, min, round, sin, sqrt } = Math
/** From -1 to 1, so that the pieces are side by side. */
const sideOf = ({ share }: Piece) => share * 2 - 1
/** Evenly from the middle outwards, but with few right at the bang. */
const reachOf = ({ luck }: Piece) => 0.35 + 0.65 * sqrt(luck)
/** How far a thing has come down that began to fall at `from`: faster and faster, and then evenly, as paper does. */
const fallen = (time: number, from = 0) => FALL_SPEED * (sqrt(max(0, time - from) ** 2 + HANG ** 2) - HANG)

const ARMS = 2
const RIBS = 7

const PATHS: Record<Burst['way'], Path> = {
  // A high jet that parts and falls to both sides.
  fountain: (piece, { out, time }) => ({
    x: sideOf(piece) * (0.65 * out + 0.5 * time),
    y: (1.2 - 0.4 * abs(sideOf(piece)) - 0.45 * piece.luck) * out - fallen(time),
  }),
  // One even ring that grows as it leaves the head, with a few pieces inside of it.
  ring: ({ share, luck }, { out, time }) => {
    const reach = (luck > 0.85 ? 0.4 : 1) * out
    return { x: cos(share * 2 * PI) * reach, y: 0.52 * out + sin(share * 2 * PI) * 0.48 * reach - fallen(time, RING_FALLS_FROM) }
  },
  // Up at once, and then straight down, each when its turn comes.
  rain: (piece, { out, time }) => ({
    x: sideOf(piece) * out,
    y: (1 - 0.3 * piece.luck) * out - fallen(time, RAIN_BEGINS_IN * piece.chance),
  }),
  // Out along the arms of a spiral that goes on turning as it sinks.
  swirl: ({ share }, { out, time }) => {
    const along = (share * ARMS) % 1
    const reach = (0.2 + 0.8 * along) * out
    const angle = (floor(share * ARMS) / ARMS + 0.5 * along - 0.4 * out - 0.8 * time) * 2 * PI
    return { x: cos(angle) * reach, y: 0.5 * out + sin(angle) * 0.5 * reach - fallen(time, SWIRL_FALLS_FROM) }
  },
  // Straight rays out of the head, that bend to the ground.
  fan: (piece, { out, time }) => {
    const angle = (0.04 + 0.92 * (1 - round(piece.share * (RIBS - 1)) / (RIBS - 1))) * PI
    const reach = reachOf(piece) * out
    return { x: cos(angle) * reach, y: sin(angle) * reach - fallen(time) }
  },
  // A pop, after which most hang and drift up, from side to side, and the others sink.
  float: (piece, { out, time }) => ({
    x: sideOf(piece) * (0.9 * out) + sin((time * 1.2 + piece.luck) * 2 * PI) * 0.1 * time,
    y: (0.05 + 0.7 * piece.chance) * out + (piece.luck > 0.4 ? 0.45 * time : -fallen(time, FLOAT_SINKS_FROM)),
  }),
}

/** A dot with the key of its colour, from the top left one of what it belongs to. */
type Dot = { x: number; y: number; key: string }

const dotsOf = (grid: Grid): Dot[] => grid.flatMap((row, y) => [...row].flatMap((key, x) => (key === EMPTY ? [] : [{ x, y, key }])))

/** A scrap seen from its sides, one after the other, so that it flutters. */
const SCRAPS: readonly (readonly Grid[])[] = [
  [['##'], ['#'], ['#', '#'], ['#']],
  [['###'], ['#.', '.#'], ['#', '#'], ['.#', '#.']],
  [['#.', '.#'], ['##'], ['.#', '#.'], ['#']],
  [['##', '#.'], ['##'], ['.#', '##'], ['#', '#']],
  [['#'], ['#', '#'], ['#'], ['##']],
]
/** The flash, before anything flies: a ball, and then a star, in the middle of the head. */
const FLASH: readonly Grid[] = [
  ['.##.', '####', '####'],
  ['....#....', '.#..#..#.', '..#...#..', '....#....', '##.###.##', '...###...'],
]
/** Lines of speed by step after the bang: how far from it they begin and end, in dots. */
const LINES = [[4, 7], [8, 11]] as const
const LINE_ANGLES = [0.07, 0.24, 0.42, 0.6, 0.78, 0.93]
/** A scrap that has come down. */
const FLAT: Grid = ['##']
const SPARK: Grid = ['.#.', '#.#', '.#.']

/** Where a piece looks for room, the nearest first, and how far that is, in dots. */
const around = (nudge: number) => {
  const offsets = Array.from({ length: nudge * 2 + 1 }, (_, at) => at - nudge)
  return offsets.flatMap(y => offsets.map(x => ({ x, y, far: abs(x) + abs(y) }))).sort((a, b) => a.far - b.far)
}
const AROUND_SCRAP = around(SCRAP_NUDGE)
/** Wider, as it is for what is never left out. */
const AROUND_PLACED = around(PLACED_NUDGE)
/** Only to the sides, for what lies on the ground. */
const ALONG = around(GROUND_NUDGE).filter(({ y }) => y === 0)

/** How much worse a dot that is cut off, or covers another thing, is than one that only touches it. */
const LOST = 8

/** Dots to draw on. Pieces neither touch nor share a character with another colour, or they melt into a blob. */
function createSky(width: number, height: number) {
  const rows = Array.from({ length: height }, () => Array<string>(width).fill(EMPTY))
  // Kept up with every dot, as many places are tried for each piece: the dots with a lit one beside them, and the colour of each character.
  const touched = new Set<number>()
  const colours: string[] = []
  const cellOf = (x: number, y: number) => floor(y / CELL_HEIGHT) * width + floor(x / CELL_WIDTH)

  /** Whether the character there has no other colour. */
  const isFree = (x: number, y: number, key: string) => (colours[cellOf(x, y)] ?? key) === key

  /** How much is wrong with these dots here. */
  const faultsAt = (dots: readonly Dot[], left: number, top: number) => {
    let faults = 0
    for (const dot of dots) {
      const [x, y] = [left + dot.x, top + dot.y]
      // Cut at an edge is worst.
      if (x < 0 || x >= width || y < 0 || y >= height) faults += LOST
      // So is to cover another thing, which would be gone without an end.
      else if (rows[y]![x] !== EMPTY) faults += LOST
      else faults += (touched.has(y * width + x) ? 1 : 0) + (isFree(x, y, dot.key) ? 0 : 1)
    }
    return faults
  }

  const put = (dots: readonly Dot[], left: number, top: number) => {
    for (const dot of dots) {
      const [x, y] = [left + dot.x, top + dot.y]
      if (x < 0 || x >= width || y < 0 || y >= height) continue
      rows[y]![x] = dot.key
      colours[cellOf(x, y)] = dot.key
      for (const dy of [-1, 0, 1]) for (const dx of [-1, 0, 1]) if (x + dx >= 0 && x + dx < width) touched.add((y + dy) * width + x + dx)
    }
  }
  return {
    put,
    /** A dot of a line, right there or not at all. It may touch others, as those of its own line do. */
    dash: (x: number, y: number, key: string) => {
      if (isFree(x, y, key)) put([{ x: 0, y: 0, key }], x, y)
    },
    /** Puts a thing at the nearest place with room for it and tells where that is, or leaves it out. */
    scatter: (dots: readonly Dot[], left: number, top: number, places = AROUND_SCRAP) => {
      const free = places.find(({ x, y }) => faultsAt(dots, left + x, top + y) === 0)
      if (!free) return undefined
      const spot = { dots, left: left + free.x, top: top + free.y }
      put(spot.dots, spot.left, spot.top)
      return spot
    },
    /** Puts what must be seen where the least is wrong; a place further off must be better by more. */
    place: (dots: readonly Dot[], left: number, top: number) => {
      let best = { x: left, y: top, cost: Infinity }
      for (const { x, y, far } of AROUND_PLACED) {
        if (far / 2 >= best.cost) break
        const cost = faultsAt(dots, left + x, top + y) + far / 2
        if (cost < best.cost) best = { x: left + x, y: top + y, cost }
      }
      put(dots, best.x, best.y)
    },
    grid: (): Grid => rows.map(row => row.join('')),
  }
}

const turned = (grid: Grid): Grid => Array.from({ length: max(...grid.map(row => row.length)) }, (_, x) => grid.map(row => row[x] ?? EMPTY).reverse().join(''))

/** The drawing, nose up, with its nose to where it flies. */
function pointed(grid: Grid, x: number, y: number): Grid {
  const right = turned(grid)
  // Up or down wherever it can be: lying on its side it is seen only at the top of its way.
  if (abs(x) > abs(y) * 2.5) return x > 0 ? right : turned(turned(right))
  return y >= 0 ? grid : turned(right)
}

const scattered = (index: number, step: number) => ((index + 0.5) * step) % 1

/** Few are spread evenly; many are shot off one after the other, each far from the one before, or they would fly as one lump. */
const piecesOf = (count: number, isVolley = false): Piece[] =>
  Array.from({ length: count }, (_, index) => ({
    share: isVolley ? scattered(index, 0.618) : (index + 0.5) / count,
    luck: scattered(index, isVolley ? 0.57 : 0.618),
    chance: isVolley ? index / count : scattered(index, 0.755),
  }))

/** How long each step takes. An odd tick goes to the quick ones, so that the steps only ever grow. */
function paceOf(): number[] {
  const quick = QUICK_STEPS + ((TICKS - QUICK_STEPS) % 2)
  return [...Array<number>(quick).fill(TICK_MS), ...Array<number>((TICKS - quick) / 2).fill(TICK_MS * 2)]
}

/** What a thing does in a step: it flies, lies on the ground, or goes out where it is. */
type State = { at: Place; does: 'fly' | 'lie' | 'spark' }

type Thing = {
  piece: Piece
  states: readonly (State | undefined)[]
  /** Its drawing on the ground, where it flutters no more. */
  lying: (at: Place) => readonly Dot[]
  /** Where it lies, from when it has come down. */
  spot?: { dots: readonly Dot[]; left: number; top: number } | undefined
}

/**
 * An explosion over the head of a creature, as wide as it, with nothing of the creature in it: a flash, scraps in all the
 * colours that shoot out, flutter and fall to the ground or go out on the way, and its particles among them.
 * `height` is that of the sky and of the creature's frame under it. The last step is empty.
 */
export function createBurst({ palette, bits, way, count = FEW, isSteered = false }: Burst, { width, height }: { width: number; height: number }): Animation {
  const keys = Object.keys(palette)
  const bright = keys[0]!
  const keyOf = (index: number) => keys[index % keys.length]!
  const inKey = (grid: Grid, key: string) => dotsOf(grid).map(dot => ({ ...dot, key }))
  const path = PATHS[way]
  /** The top left dot of a drawing of this size that is there, all of it in the sky or on the ground. */
  const cornerOf = ({ x, y }: Place, wide: number, high: number) => {
    const row = y >= 0 ? (1 - y) * BANG_ROW : BANG_ROW - y * (height - 1 - BANG_ROW)
    return {
      left: min(width - wide, max(0, round(((x + 1) / 2) * (width - 1) - (wide - 1) / 2))),
      top: min(height - high, max(0, round(row - (high - 1) / 2))),
    }
  }
  const sizeOf = (grid: Grid) => [max(...grid.map(row => row.length)), grid.length] as const
  const boxOf = (dots: readonly Dot[]) => [max(...dots.map(({ x }) => x)) + 1, max(...dots.map(({ y }) => y)) + 1] as const

  const pace = paceOf()
  const starts = pace.map((_, step) => pace.slice(0, step).reduce((sum, ms) => sum + ms, 0))
  const banged = starts[FLASH.length - 1]!
  const whole = starts.at(-1)! - banged
  const lastStep = pace.length - 2
  /** The moment of a thing shot off at `from`. Before that it is still at the bang, so that it always flies away from there. */
  const momentAt = (ms: number, from = 0): Moment => {
    const since = max(0, ms - banged - from)
    const time = since / (whole - from)
    return { out: SPRAY_PART * (1 - 2 ** (-since / SPRAY_MS)) + (1 - SPRAY_PART) * time, time }
  }

  /** What a thing does in every step, from the first in which it flies to its last. `sparksAt` is when it goes out if it is still in the air. */
  const statesOf = (piece: Piece, first: number, sparksAt: number, from = 0): (State | undefined)[] => {
    const states: (State | undefined)[] = []
    let downAt: number | undefined
    for (let step = first; step <= lastStep; step += 1) {
      const ms = starts[step]!
      const moment = momentAt(ms, from)
      if (moment.time === 0) continue
      const at = path(piece, moment)
      if (at.y <= -1) downAt ??= ms
      if (downAt !== undefined) {
        if (ms - downAt >= LYING_MS) break
        states[step] = { at: { x: at.x, y: -1 }, does: 'lie' }
      } else {
        const isOut = moment.time >= sparksAt || step === lastStep
        states[step] = { at, does: isOut ? 'spark' : 'fly' }
        if (isOut) break
      }
    }
    return states
  }
  const between = (from: number, to: number, part: number) => from + (to - from) * part

  const isVolley = count > FEW
  const particles = piecesOf(count, isVolley).map((piece, index): Thing & { from: number; bit: Grid } => {
    const from = isVolley ? piece.chance * VOLLEY * whole : 0
    // In the first step they would cover the spray.
    const states = statesOf(piece, FLASH.length + 1, between(LAST_SPARKS_FROM, 1, piece.chance), from)
    const bit = bits[index % bits.length]!
    return { piece, from, bit, states, lying: ({ x }) => dotsOf(isSteered ? pointed(bit, x || 1, 0) : bit) }
  })
  // Many particles take the room of scraps.
  const scraps = piecesOf(max(0, round(((BURST_SCRAPS - max(0, count - FEW)) * width) / 24))).map((piece, index): Thing & { key: string; sides: readonly Grid[] } => {
    const { chance } = piece
    const sparksAt = chance < SPARKING ? between(SPARKS_FROM, SPARKS_TO, chance / SPARKING) : between(LAST_SPARKS_FROM, 1, (chance - SPARKING) / (1 - SPARKING))
    const key = keyOf(index)
    return { piece, key, sides: SCRAPS[index % SCRAPS.length]!, states: statesOf(piece, FLASH.length, sparksAt), lying: () => inKey(FLAT, key) }
  })

  /** To be called for one step after the other: where a thing has come to lie is kept in it for the steps after. And what is drawn first takes the room, so in each of them the order of things tells which must be seen. */
  const drawStep = (step: number): Grid => {
    const sky = createSky(width, height)
    const flash = FLASH[step]
    if (flash) {
      sky.put(inKey(flash, bright), round((width - flash[0]!.length) / 2), BANG_ROW + 1 - flash.length)
      return sky.grid()
    }
    const sparks: { at: Place; key: string }[] = []

    // What lies already stays where it is. What comes down lies beside it, or goes out where there is no room.
    const down = [...particles, ...scraps].filter(({ states }) => states[step]?.does === 'lie')
    for (const { spot } of down) if (spot) sky.put(spot.dots, spot.left, spot.top)
    for (const thing of down) {
      if (step > 0 && thing.states[step - 1]?.does === 'lie') continue
      const { at } = thing.states[step]!
      const dots = thing.lying(at)
      const { left, top } = cornerOf(at, ...boxOf(dots))
      thing.spot = sky.scatter(dots, left, top, ALONG)
      if (!thing.spot) sparks.push({ at, key: dots[0]!.key })
    }

    for (const { piece, from, bit, states } of particles) {
      const state = states[step]
      if (!state || state.does === 'lie') continue
      const { at, does } = state
      if (does === 'spark') {
        sparks.push({ at, key: dotsOf(bit)[0]!.key })
        continue
      }
      const last = path(piece, momentAt(starts[step - 1]!, from))
      const grid = isSteered ? pointed(bit, (at.x - last.x) * (width / 2), (at.y - last.y) * BANG_ROW) : bit
      const { left, top } = cornerOf(at, ...sizeOf(grid))
      sky.place(dotsOf(grid), left, top)
    }

    const line = LINES[step - FLASH.length]
    if (line) {
      LINE_ANGLES.forEach((angle, index) => {
        // White-hot at first, and then in all the colours.
        const key = step === FLASH.length ? bright : keyOf(index)
        for (let far = line[0]; far <= line[1]; far += 1) sky.dash(round((width - 1) / 2 + cos(angle * PI) * far), round(BANG_ROW - sin(angle * PI) * far), key)
      })
    }

    scraps.forEach(({ key, sides, states }, index) => {
      const state = states[step]
      if (!state || state.does === 'lie') return
      if (state.does === 'spark') {
        sparks.push({ at: state.at, key })
        return
      }
      const side = sides[(step + index) % sides.length]!
      const { left, top } = cornerOf(state.at, ...sizeOf(side))
      sky.scatter(inKey(side, key), left, top)
    })
    // After all that could cover them, or a thing would be gone without its spark.
    for (const { at, key } of sparks) {
      const { left, top } = cornerOf(at, ...sizeOf(SPARK))
      sky.place(inKey(SPARK, key), left, top)
    }
    // Dots on the way they came, where there is room left.
    for (const { piece, key, states } of scraps) {
      if (states[step]?.does !== 'fly' || momentAt(starts[step]!).time > TRAILS_TO) continue
      const { left, top } = cornerOf(path(piece, momentAt(starts[step]! - TRAIL_MS)), 1, 1)
      sky.scatter(inKey(['#'], key), left, top)
    }
    return sky.grid()
  }

  const blank: Grid = Array<string>(height).fill(EMPTY.repeat(width))
  const steps = pace.map((ms, step): Step => ({ grid: step > lastStep ? blank : drawStep(step), ms }))
  // All may be gone a little early: that is one empty step and not two.
  const end = steps.findLastIndex(({ grid }) => grid.some((row, y) => row !== blank[y])) + 1
  return [...steps.slice(0, end), { grid: blank, ms: pace.slice(end).reduce((sum, ms) => sum + ms, 0) }] as unknown as Animation
}
