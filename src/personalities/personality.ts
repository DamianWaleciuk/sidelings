export const LANGUAGES = ['en', 'pl'] as const
export type Language = (typeof LANGUAGES)[number]

export const OCCASIONS = ['hello', 'done', 'error', 'pet', 'sleep'] as const
/**
 * When a pet speaks. `done` is the end of a turn, not a success: its lines
 * must hold even when the work went wrong.
 */
export type Occasion = (typeof OCCASIONS)[number]

/** Lines by language and occasion. Address the reader without assuming a gender. */
export type Personality = Readonly<Record<Language, Readonly<Record<Occasion, readonly string[]>>>>
