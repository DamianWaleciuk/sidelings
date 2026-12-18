import type { Rarity } from './creatures/model/creature'

// The numbers of EXP, levels and eggs: change them here to tune how fast somebody gets new pets.

/** For each minute of a turn of Claude while the pet is out. */
export const EXP_PER_MINUTE = 1

/** No turn brings more minutes than this: one may wait for an answer all night. */
export const MOST_MINUTES = 60

/** For a remark in the pet's own words, paid from the bowl. */
export const EXP_PER_REMARK = 3

/** For a click that brings joy, and how many ms must pass before another one counts, in any session. */
export const EXP_PER_CLICK = 2
export const CLICK_EVERY_MS = 300_000

/** What every level takes; a smaller number brings eggs sooner. */
export const EXP_PER_LEVEL = 1_500

/** How likely an egg has a creature of so many stars, in percent. Where none of some stars is left, the others share what those had. */
export const STAR_CHANCES: Record<Rarity, number> = { 1: 55, 2: 27, 3: 12, 4: 5, 5: 1 }

/** The same for the second egg somebody opens, and for no other. */
export const SECOND_EGG_CHANCES: Record<Rarity, number> = { 1: 20, 2: 45, 3: 29, 4: 5, 5: 1 }

/** How many eggs everybody starts with, also after starting over. */
export const FIRST_EGGS = 2
