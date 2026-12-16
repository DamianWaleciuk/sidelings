import type { Mood } from '../../types'

/** Rows of one character per dot: a palette key, or `.` for a empty dot. */
export type Grid = readonly string[]

/** Palette key to a colour: `#rrggbb` or a theme key such as `text`. */
export type Palette = Readonly<Record<string, string>>

/** One step of an animation: the grid shown and for how long. */
export type Step = { grid: Grid; ms: number }

/** Steps played in a loop; the first one is also the still picture for reduced motion. */
export type Animation = readonly [Step, ...Step[]]

export type Creature = {
  id: string
  /** Size of every grid, in dots: whole character cells of 2 by 4. */
  width: number
  height: number
  palette: Palette
  animations: Readonly<Record<Mood, Animation>>
}

export const EMPTY = '.'
