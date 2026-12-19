import type { Language } from '../../language'
import type { Scene } from './scene'

/** When a creature says a line of its own, and how many it has for it: 30 in all. `idle` is said to a person who does nothing, `risen` when it is back from its grave. */
export const OWN_LINES = { hello: 3, done: 3, error: 3, pet: 3, sleep: 2, idle: 8, hungry: 6, risen: 2 } as const
export type OwnOccasion = keyof typeof OWN_LINES

/** How many lines a creature has for each scene it plays: what it says when the scene is over. */
export const SCENE_LINES = { special: 2, encore: 2 } as const

/** What only this creature would say, in every language. Those for `hungry` name the command that feeds it. */
export type Lines = Readonly<Record<Language, Readonly<Record<OwnOccasion, readonly string[]> & Partial<Record<Scene, readonly string[]>>>>>
