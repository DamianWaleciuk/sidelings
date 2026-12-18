import type { Creature, Rarity } from '../../creatures/model/creature'
import { SECOND_EGG_CHANCES, STAR_CHANCES } from '../../exp-rules'

type Chances = Readonly<Record<Rarity, number>>

/** The chances in the next egg of somebody with so many pets: with one it is their second. */
export const chancesWith = (owned: number): Chances => (owned === 1 ? SECOND_EGG_CHANCES : STAR_CHANCES)

/** Draws the id of one of the creatures `left`: first how many stars it has, by the `chances`, then one of those, all alike. Both draws are numbers from 0 up to 1. */
export function drawCreature(left: readonly Pick<Creature, 'id' | 'rarity'>[], star: number, one: number, chances: Chances = STAR_CHANCES): string | undefined {
  const stars = [...new Set(left.map(({ rarity }) => rarity))].sort((a, b) => a - b)
  let at = star * stars.reduce((sum, rarity) => sum + chances[rarity], 0)
  const drawn: Rarity | undefined = stars.find(rarity => (at -= chances[rarity]) < 0) ?? stars.at(-1)
  const alike = left.filter(({ rarity }) => rarity === drawn)
  return alike[Math.floor(one * alike.length)]?.id
}
