import { lazy } from './lazy'
import type { Personality } from './personality'

export const PERSONALITIES = { lazy } satisfies Record<string, Personality>
export type PersonalityName = keyof typeof PERSONALITIES
