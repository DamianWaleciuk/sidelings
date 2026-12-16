import { grumpy } from './grumpy'
import { lazy } from './lazy'
import type { Personality } from './personality'

export const PERSONALITIES = { lazy, grumpy } satisfies Record<string, Personality>
export type PersonalityName = keyof typeof PERSONALITIES

const isName = (text: string): text is PersonalityName => Object.hasOwn(PERSONALITIES, text)

/**
 * The personality chosen for a pet, by name or in the person's own words. Own
 * words are for the model; the written lines stay those the pet came with.
 */
export function personalityOf(chosen: string | undefined, own: PersonalityName): Personality {
  if (chosen === undefined) return PERSONALITIES[own]
  return isName(chosen) ? PERSONALITIES[chosen] : { ...PERSONALITIES[own], character: chosen }
}
