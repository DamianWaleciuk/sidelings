import type { Creature, Dish } from '../creatures/model/creature'
import { DEFAULT_LANGUAGE } from '../language'
import type { Language } from '../language'

/** Something to feed a pet with, worth `tokens`, and what it is called. */
export type Food = Dish & { tokens: number; name: string }

/** What the four dishes of any menu are worth, so that all pets cost the same to feed. */
const PORTIONS = [10_000, 50_000, 200_000, 1_000_000] as const

/** The menu of a creature with what each dish is worth. */
export function foodsOf({ menu, about }: Pick<Creature, 'menu' | 'about'>, language: Language = DEFAULT_LANGUAGE): Food[] {
  return PORTIONS.map((tokens, index) => ({ ...(menu[index] ?? menu[0]), tokens, name: about[language].dishes[index] ?? '' }))
}

/** Reads how much to feed or take: the name of one of the foods, `50000`, `50,000`, `50k` or `1.5m`. */
export function parseTokens(text: string, foods: readonly Food[]): number | undefined {
  const asked = text.trim().toLowerCase()
  const food = foods.find(({ id, name }) => id === asked || name.toLowerCase() === asked)
  if (food) return food.tokens

  const match = /^(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)([km]?)$/.exec(asked)
  if (!match) return undefined
  const unit = { '': 1, k: 1_000, m: 1_000_000 }[match[2] ?? ''] ?? 1
  const tokens = Math.round(Number((match[1] ?? '').replaceAll(',', '')) * unit)
  return tokens > 0 ? tokens : undefined
}
