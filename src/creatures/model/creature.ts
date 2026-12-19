import type { Mood } from '../../../types'
import type { Lines } from './lines'
import type { Nature } from './nature'
import type { Abouts } from './about'
import type { Personality } from './personality'

/** Rows of one character per dot: a palette key, or `.` for a empty dot. */
export type Grid = readonly string[]

/** Palette key to a colour: `#rrggbb` or a theme key such as `text`. */
export type Palette = Readonly<Record<string, string>>

/** A creature's palette: its outline `O` also colours its speech bubble. */
export type CreaturePalette = Palette & Readonly<Record<'O' | 'P', string>>

/** One step of an animation: the grid shown, for how long, and how many dots to the right where there is room to walk. */
export type Step = { grid: Grid; ms: number; x?: number }

/** Steps played in a loop; the first one is also the still picture for reduced motion, but for those `playOf` has another of. */
export type Animation = readonly [Step, ...Step[]]

/** Stars: 1 is common, 5 the rarest. */
export type Rarity = 1 | 2 | 3 | 4 | 5

/** A food, drawn DISH_SIZE by DISH_SIZE dots in colours of its own. */
export type Dish = { id: string; palette: Palette; grid: Grid }
export const DISH_SIZE = 12
/** What a creature eats, from a bite to a feast. */
export type Menu = readonly [Dish, Dish, Dish, Dish]

export const IDLE_ACTS = ['breathe', 'look', 'stretch', 'signature'] as const
/** What every creature does when there is nothing to do. `signature` is its own and no other's. */
export type IdleAct = (typeof IDLE_ACTS)[number]

export type Creature = {
  id: string
  /** Its name, character, hobby and dishes, in every language. */
  about: Abouts
  /** How it talks. Its own, and nobody can change it. */
  personality: Personality
  /** The form of its speech for the model, in a sentence or two. Left out where its character says it all. */
  manner?: string
  /** Size of every grid, in dots: whole character cells of 2 by 4. */
  width: number
  height: number
  palette: CreaturePalette
  /** Its main colour, for frames, its name and bars: that of the outline unless it has another. */
  accent: string
  /** It just sits: the one picture of it where it does not move, such as the list. Asking for anything below builds all of its frames. */
  still: Grid
  animations: Readonly<Record<Mood, Animation>>
  acts: Readonly<Record<IdleAct, Animation>>
  /** Ways to idle: its acts in different orders, the first one being `animations.idle`. */
  idles: readonly Animation[]
  /** One stride each way, `x` counting forward in dots. */
  stride: Readonly<Record<'left' | 'right', Animation>>
  /** `petted` with the burst behind it, as one scene: `BURST_HEIGHT` rows over the head, and then the whole frame of the creature. The palette has the colours of both. */
  burst: { palette: Palette; animation: Animation }
  /** Its own foods, which look like no other creature's. */
  menu: Menu
  /** What only this creature says, in every language. */
  lines: Lines
  /** One emoji of what it eats, for the button that feeds it. */
  foodIcon: string
  /** The rarer, the less likely it is to hatch. */
  rarity: Rarity
  nature: Nature
}

export const EMPTY = '.'
