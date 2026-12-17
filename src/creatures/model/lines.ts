import type { Language } from '../../language'

/** When a creature says a line of its own, and how many it has for it: 24 in all. `idle` is said to a person who does nothing. */
export const OWN_LINES = { hello: 3, done: 3, error: 3, pet: 3, sleep: 2, idle: 4, hungry: 6 } as const
export type OwnOccasion = keyof typeof OWN_LINES

/** What only this creature would say, in every language. Those for `hungry` name the command that feeds it; those for `risen`, two where it has a grave of its own, are said when it is back from there. */
export type Lines = Readonly<Record<Language, Readonly<Record<OwnOccasion, readonly string[]>> & { readonly risen?: readonly string[] }>>
