export const OCCASIONS = ['hello', 'done', 'error', 'pet', 'sleep', 'kind', 'poke', 'roast', 'hungry'] as const
/**
 * When a pet speaks. `done` is the end of a turn, not a success: its lines
 * must hold even when the work went wrong. `kind` warms and `poke` teases a person who has
 * done nothing for a while: never about looks, wits or who they are. `roast` is the same
 * from a pet that holds nothing back: looks and skills too, but never origin,
 * faith, gender, weight or health. `hungry` is said in place of
 * all the others while the bowl is empty, and tells how to feed the pet.
 */
export type Occasion = (typeof OCCASIONS)[number]

export const TOPICS = [
  // What the prompt is about.
  'tests',
  'bug',
  'login',
  'database',
  'design',
  'refactor',
  'release',
  'docs',
  'rush',
  'thanks',
  // What happened during the work.
  'commit',
  'push',
  'install',
  'testsFailed',
  'errorStreak', // {count}
  'sameFile', // {file}, {count}
  'longTurn', // {minutes}
  'lateNight',
] as const
/** What a pet can joke about. A line may hold the details named beside its topic. */
export type Topic = (typeof TOPICS)[number]

/**
 * How a pet talks: its character in a sentence or two, for the model, and the
 * lines written for it. Address the reader without assuming a gender. A topic
 * left out is simply not joked about.
 */
export type Personality = Readonly<Record<Occasion, readonly string[]>> & {
  readonly character: string
  readonly topics: Readonly<Partial<Record<Topic, readonly string[]>>>
}
