import type { Language } from '../../language'

/** Who a creature is, in words. The English ones are also what the model is told. */
export type About = {
  name: string
  /** Its personality in a sentence or two, for the card. */
  character: string
  /** What it does in its free time, to go after "Your hobby is": it brings it up now and then. */
  hobby: string
  /** The names of its dishes, in the order of its menu. The English ones are also their ids. */
  dishes: readonly [string, string, string, string]
}

export type Abouts = Readonly<Record<Language, About>>
