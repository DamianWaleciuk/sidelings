import { EMPTY } from './creature'
import type { Grid, Palette } from './creature'
import type { Late } from './late'
import type { Gaze, HalfRows } from './recipe'

/** A prop by name, with the dots from the left and from the top to put it at; they may be outside of the frame. `flip` mirrors it. */
export type Placed = readonly [prop: string, x: number, y: number, flip?: 'flip']

/** One step of a scene: the creature, if it is there, moved by `x` dots to the right and `lift` up, with props behind and over it. Its rows may reach into the room at the sides, as those of an own act. */
export type SceneStep = {
  left?: HalfRows
  right?: HalfRows
  eyes?: Gaze
  mouth?: 'open' | 'flat'
  isGone?: boolean
  /** Even, so that its colours stay in their characters. */
  x?: number
  /** Best a multiple of 4, for the same reason. Below 0 it sinks into the ground. */
  lift?: number
  behind?: readonly Placed[]
  /** Props that only give their colour to the dots that are under them, such as a light on the creature. */
  lit?: readonly Placed[]
  over?: readonly Placed[]
  ms: number
}

/** Drawings to lay in a scene, by name. Rows may be of any length. `.` lets through what is under it, a blank wipes it out. */
export type Props = Readonly<Record<string, Grid>>
export type Steps = readonly [SceneStep, ...SceneStep[]]

/** One of the two big things a creature does, drawn in its own frame. A part that takes work to make is given as a function, see `Late`. */
export type Special = {
  /** Colours of the props, with keys the creature does not use itself. */
  palette?: Palette
  props: Late<Props>
  steps: Late<Steps>
}

/** In a prop: wipes out what is under it. */
export const CLEAR = ' '

/** A whole prop from its left half. */
export function mirrored(half: Grid): Grid {
  const width = Math.max(...half.map(row => row.length))
  return half.map(row => {
    const full = row.padEnd(width, EMPTY)
    return full + [...full].reverse().join('')
  })
}

/** A whole drawing of the creature, best with the two dots of room on each side, as the halves that a step takes. */
export function halved(grid: Grid): { left: HalfRows; right: HalfRows } {
  const rows = (cut: (row: string) => string): HalfRows => Object.fromEntries(grid.map((row, at) => [at, cut(row)]))
  return { left: rows(row => row.slice(0, row.length / 2)), right: rows(row => [...row.slice(row.length / 2)].reverse().join('')) }
}

/** The same rows on both halves, for a step in which the creature stays even. */
export function both(rows: HalfRows): { left: HalfRows; right: HalfRows } {
  return { left: rows, right: rows }
}

/** A prop that nothing shows through: what is empty between the ends of a row wipes out. */
export function solid(rows: Grid): Grid {
  return rows.map(row => row.replace(/[^.].*[^.]/, inside => inside.replaceAll(EMPTY, CLEAR)))
}

/** A prop in a box that nothing shows through: all that is empty in it wipes out. */
export function boxed(rows: Grid): Grid {
  const width = Math.max(...rows.map(row => row.length))
  return rows.map(row => row.padEnd(width, EMPTY).replaceAll(EMPTY, CLEAR))
}

/** Lays a drawing over another, with its top left dot at `x`, `y`; what is outside is cut. */
export function lay(under: Grid, over: Grid, x: number, y: number): Grid {
  return under.map((row, at) => {
    const top = over[at - y]
    if (top === undefined) return row
    // Run by run and not dot by dot: all scenes of a creature are put together at once.
    let laid = row
    for (const { 0: run, index } of top.matchAll(/[^.]+/g)) {
      const from = Math.max(0, x + index)
      const to = Math.min(row.length, x + index + run.length)
      if (from < to) laid = laid.slice(0, from) + run.slice(from - x - index, to - x - index).replaceAll(CLEAR, EMPTY) + laid.slice(to)
    }
    return laid
  })
}

/** Gives what is drawn the colours of what is laid over it; where nothing is drawn nothing comes. */
export function light(under: Grid, over: Grid): Grid {
  return under.map((row, y) => [...row].map((key, x) => (key === EMPTY ? key : (over[y]?.[x] ?? EMPTY) === EMPTY ? key : over[y]![x]!)).join(''))
}

/** Lays the props of a step, one over the other. */
export function layProps(under: Grid, props: Props, placed: readonly Placed[] = []): Grid {
  return placed.reduce((grid, [name, x, y, flip]) => {
    const prop = props[name]
    if (prop === undefined) throw new Error(`There is no prop "${name}"`)
    const width = Math.max(...prop.map(row => row.length))
    return lay(grid, flip ? prop.map(row => [...row.padEnd(width, EMPTY)].reverse().join('')) : prop, x, y)
  }, under)
}

/** The big scenes of a creature, in the order they take turns. */
export const SCENES = ['special', 'encore'] as const
export type Scene = (typeof SCENES)[number]
