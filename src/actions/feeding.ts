import type { EngineInterface } from 'claude-code'

import type { Creature } from '../creatures/model/creature'
import { putIn, takeBack } from '../food/bowl'
import { foodsOf } from '../food/foods'
import { currentPet } from '../pet/collection'
import { react } from '../pet/mood'
import { logFed, logTaken } from '../profile/log'
import type { Wording } from '../words'

/** Puts tokens in the bowl and shows that the pet likes it, and its favourite dish even more. Answers whether it could. */
export async function feed($: EngineInterface, tokens: number): Promise<boolean> {
  const pet = await currentPet($)
  const put = await putIn($, tokens)
  const isFed = put !== undefined
  // Those a full bowl would not take are not counted.
  if (isFed) await logFed($, put)
  const isFavourite = foodsOf(pet).some(food => food.id === pet.nature.favourite && food.tokens === tokens)
  if (isFed) await react($, 'eat', { then: isFavourite ? 'happy' : undefined })
  return isFed
}

/** Takes tokens back, which the pet does not like, and answers how many. */
export async function punish($: EngineInterface, tokens?: number): Promise<number> {
  const taken = await takeBack($, tokens)
  await logTaken($, taken)
  if (taken > 0) await react($, 'sad')
  return taken
}

/** What can be typed after `feed` and `punish`. */
export const amountsFor = (pet: Creature, words: Wording) => words.amounts(foodsOf(pet, words.language).map(({ name }) => name).join(', '))
