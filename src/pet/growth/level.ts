import { EXP_PER_LEVEL, EXP_PER_MINUTE, FIRST_EGGS, MOST_MINUTES } from '../../exp-rules'

/**
 * How far the person is. The level counts the pets they have and the eggs not opened yet,
 * so eggs are never written down. `clickedAt` is when a click last brought EXP, `hasNews`
 * that nobody has closed the bubble about a new level yet, `unseen` the creature drawn from
 * an egg that nobody has seen come out.
 */
export type Growth = { level: number; exp: number; clickedAt?: number; hasNews?: boolean; unseen?: string }

const MINUTE = 60_000

/** Adds EXP, with as many levels as it brings, up to `most`, the creatures there are. There the bar fills once more and waits for a new one. */
export function gainExp(growth: Growth, exp: number, most: number): Growth {
  const total = growth.exp + exp
  const levels = Math.min(Math.floor(total / EXP_PER_LEVEL), Math.max(0, most - growth.level))
  const left = Math.min(EXP_PER_LEVEL, total - levels * EXP_PER_LEVEL)
  return { ...growth, level: growth.level + levels, exp: left, ...(levels > 0 && { hasNews: true }) }
}

/** The eggs that wait for somebody who has so many of the creatures there are. */
export const eggsOf = (level: number, owned: number, most: number): number => Math.max(0, Math.min(level, most) - owned)

/** The EXP of a turn this long. */
export const expOfTurn = (ms: number): number => (ms > 0 ? Math.min(MOST_MINUTES, ms / MINUTE) * EXP_PER_MINUTE : 0)

/** The lowest level somebody with so many pets can have: one for each, or with none the eggs everybody starts with. */
const leastLevel = (owned: number): number => (owned === 0 ? FIRST_EGGS : owned)

/** What was saved, for somebody with so many pets. Where it is damaged they keep the pets, and nothing else is known. */
export function readGrowth(saved: unknown, owned: number): Growth {
  const { level, exp, clickedAt, hasNews, unseen } = (saved ?? {}) as Partial<Record<keyof Growth, unknown>>
  if (!Number.isInteger(level) || !Number.isFinite(exp) || (level as number) < 1 || (exp as number) < 0) return { level: leastLevel(owned), exp: 0 }
  return {
    // Never fewer than the pets: a start over cut short, or an older session that gave them back, would show eggs that are not there.
    level: Math.max(level as number, leastLevel(owned)),
    exp: exp as number,
    ...(Number.isFinite(clickedAt) && { clickedAt: clickedAt as number }),
    ...(hasNews === true && { hasNews }),
    ...(typeof unseen === 'string' && { unseen }),
  }
}
