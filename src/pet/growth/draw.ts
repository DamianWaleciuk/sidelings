import type { Creature, Rarity } from '../../creatures/model/creature'
import { STAR_CHANCES } from '../../exp-rules'

/** Draws the id of one of the creatures `left`: first how many stars it has, by their chances, then one of those, all alike. Both draws are numbers from 0 up to 1. */
export function drawCreature(left: readonly Pick<Creature, 'id' | 'rarity'>[], star: number, one: number): string | undefined {
  const stars = [...new Set(left.map(({ rarity }) => rarity))].sort((a, b) => a - b)
  let at = star * stars.reduce((sum, rarity) => sum + STAR_CHANCES[rarity], 0)
  const drawn: Rarity | undefined = stars.find(rarity => (at -= STAR_CHANCES[rarity]) < 0) ?? stars.at(-1)
  const alike = left.filter(({ rarity }) => rarity === drawn)
  return alike[Math.floor(one * alike.length)]?.id
}
