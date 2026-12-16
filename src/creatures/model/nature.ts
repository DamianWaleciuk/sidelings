import type { Topic } from '../../personalities/personality'

/**
 * What a creature is good at and how it behaves, each from 0 to 100 percent. Every one
 * must change something that can be seen: what they do is in src/pet/nature.ts.
 */
export const STATS = {
  debugger: 'Debugger', // how much sense it makes of errors
  motivation: 'Motivation', // how much it cheers the work on; the less, the more it mocks it
  roastMaster: 'Roast master', // kind words for the person when low, insults when high
  talker: 'Talker', // how often it speaks, within what the bowl allows
  energy: 'Energy', // how fast it moves, how far it walks and how soon it does something again
  courage: 'Courage', // how it takes errors, and how long it is sad
} as const
export type Stat = keyof typeof STATS

/** Who a creature is, whatever personality the person gives it. */
export type Nature = {
  stats: Readonly<Record<Stat, number>>
  /** The work that pleases it, and the work it grumbles at. */
  likes: Topic
  dislikes: Topic
  /** What it does in its free time, to go after "Your hobby is": it brings it up now and then. */
  hobby: string
  /** The name of the dish on its menu that it is happiest about. */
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
