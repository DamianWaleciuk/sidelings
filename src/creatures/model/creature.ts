import type { Mood } from '../../../types'
import type { PersonalityName } from '../../personalities'

/** Rows of one character per dot: a palette key, or `.` for a empty dot. */
export type Grid = readonly string[]

/** Palette key to a colour: `#rrggbb` or a theme key such as `text`. */
export type Palette = Readonly<Record<string, string>>

/** A creature's palette: its outline `O` and its accent `P` also colour its speech bubble. */
export type CreaturePalette = Palette & Readonly<Record<'O' | 'P', string>>

/** One step of an animation: the grid shown, for how long, and how many dots to the right where there is room to walk. */
export type Step = { grid: Grid; ms: number; x?: number }

/** Steps played in a loop; the first one is also the still picture for reduced motion. */
export type Animation = readonly [Step, ...Step[]]

export type Creature = {
  id: string
  personality: PersonalityName
  /** Size of every grid, in dots: whole character cells of 2 by 4. */
  width: number
  height: number
  palette: CreaturePalette
  animations: Readonly<Record<Mood, Animation>>
}

export const EMPTY = '.'
