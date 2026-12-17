import type { Rarity } from './creature'
import type { Topic } from './personality'

/**
 * What a creature is good at and how it behaves, each from 0 to 100 percent. Every one
 * must change something that can be seen: what they do is in src/pet/nature.ts.
 */
export const STATS = [
  'debugger', // how much sense it makes of errors
  'motivation', // how much it cheers the work on; the less, the more it mocks it
  'roastMaster', // kind words for the person when low, insults when high
  'talker', // how often it speaks, within what the bowl allows
  'energy', // how fast it moves, how far it walks and how soon it does something again
  'courage', // how it takes errors, and how long it is sad
] as const
export type Stat = (typeof STATS)[number]

/** The points a creature has to spread over its stats: the more stars, the more of them. */
export const POOL: Readonly<Record<Rarity, number>> = { 1: 240, 2: 270, 3: 300, 4: 330, 5: 360 }
/** Points on top of the pool, the same for all, for the one or two stats that make it who it is. */
export const BONUS = 40
/** The most a stat can have without a bonus. */
export const MOST_PLAIN = 75
/** Every creature has a weak side: a stat of no more than this. */
export const WEAK = 15

/** What a creature is like. */
export type Nature = {
  /** What shows and works, the bonus included. */
  stats: Readonly<Record<Stat, number>>
  /** How much of its one or two key stats is the bonus: BONUS in all. */
  bonus: Readonly<Partial<Record<Stat, number>>>
  /** The work that pleases it, and the work it grumbles at. */
  likes: Topic
  dislikes: Topic
  /** The id of the dish on its menu that it is happiest about. */
  favourite: string
}

/** The value for a percentage on the straight line from `none`, at 0, to `full`, at 100. */
export const between = (percent: number, none: number, full: number): number => none + ((full - none) * percent) / 100

/** The value for a percentage, from a list for each fifth of the scale: 0 to 19, 20 to 39 and so on; the last holds 100 too. */
export const byFifth = <T>(percent: number, values: readonly [T, T, T, T, T]): T => values[Math.min(4, Math.floor(percent / 20))] ?? values[2]

/** How slow its steps are: 1 is ordinary, more is slower. */
export const slownessOf = ({ stats }: Nature): number => between(stats.energy, 1.3, 0.7)

/** How long it just sits before it does something again: 1 is ordinary, more is longer. */
export const restOf = ({ stats }: Nature): number => between(stats.energy, 1.8, 0.3)

/** How likely it is to stop for a while at a place it passes on a walk. */
export const stopChanceOf = ({ stats }: Nature): number => between(stats.energy, 0.3, 0.03)
