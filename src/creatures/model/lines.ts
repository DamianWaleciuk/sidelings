import type { Language } from '../../language'

/** When a creature says a line of its own, and how many it has for it: 34 in all. `idle` is said to a person who does nothing, `risen` when it is back from its grave, `special` and `encore` when the scene of that name is over. */
export const OWN_LINES = { hello: 3, done: 3, error: 3, pet: 3, sleep: 2, idle: 8, hungry: 6, risen: 2, special: 2, encore: 2 } as const
export type OwnOccasion = keyof typeof OWN_LINES

/** What only this creature would say, in every language. Those for `hungry` name the command that feeds it. */
export type Lines = Readonly<Record<Language, Readonly<Record<OwnOccasion, readonly string[]>>>>
