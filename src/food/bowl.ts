import type { EngineInterface } from 'claude-code'

import { NOTHING, addToDay, dayOf, showDollars, worthOf } from './costs'
import type { Days, Tally } from './costs'
import type { Wording } from '../words'

/**
 * The tokens the pet may still spend and what it spent by day, shared by all
 * sessions. Nothing is bought: a full bowl is leave to use the person's account.
 */
export type Bowl = { tokens: number; days: Days }

const KEY = 'bowl'
const TRIES = 5
/** More does not fit, so that a slip of the finger cannot give away much. */
export const FULL = 10_000_000
/** Set aside before each remark, so that sessions speaking at once cannot overspend: what an ordinary one takes (`ESTIMATE` in `costs.ts`) and a little more. With less the pet is hungry. */
export const BITE = 2_200

export const isHungry = ({ tokens }: Bowl): boolean => tokens < BITE

/** What is in the bowl, in words. */
export function describeBowl(bowl: Bowl, words: Wording): string {
  if (isHungry(bowl)) return words.bowlEmpty
  const { remarks, dollars } = worthOf(bowl.tokens, bowl.days)
  return words.bowlHolds(words.count(bowl.tokens), words.count(remarks), showDollars(dollars))
}

const bowlOf = (saved: unknown): Bowl => {
  const { tokens, days } = (saved ?? {}) as Partial<Bowl>
  return { tokens: typeof tokens === 'number' ? tokens : 0, days: days ?? {} }
}

export async function readBowl($: EngineInterface): Promise<Bowl> {
  return bowlOf(await $.store.get(KEY))
}

/** Changes the bowl, safe with other sessions changing it too, and answers what it was. Undefined where `change` refused or they never let go. */
async function changeBowl($: EngineInterface, change: (bowl: Bowl) => Bowl | undefined): Promise<Bowl | undefined> {
  for (let i = 0; i < TRIES; i += 1) {
    const { value, version } = await $.store.get(KEY, { isVersioned: true })
    const before = bowlOf(value)
    const after = change(before)
    if (after === undefined) return undefined
    const { isSet } = await $.store.set(KEY, after, { ifVersion: version })
    if (isSet) {
      $.ui.invalidate('ui.render')
      return before
    }
  }
  return undefined
}

/** Adds tokens, up to a full bowl. Answers whether it could. */
export async function putIn($: EngineInterface, tokens: number): Promise<boolean> {
  const before = await changeBowl($, bowl => ({ ...bowl, tokens: Math.min(FULL, bowl.tokens + tokens) }))
  return before !== undefined
}

/** Takes tokens back, all of them unless told how many, and answers how many that was. */
export async function takeBack($: EngineInterface, tokens = Infinity): Promise<number> {
  const before = await changeBowl($, bowl => ({ ...bowl, tokens: Math.max(0, bowl.tokens - tokens) }))
  return before === undefined ? 0 : Math.min(before.tokens, tokens)
}

/** Sets a bite aside for one remark, or answers false when hungry. */
export async function takeBite($: EngineInterface): Promise<boolean> {
  return (await changeBowl($, bowl => (isHungry(bowl) ? undefined : { ...bowl, tokens: bowl.tokens - BITE }))) !== undefined
}

/** Puts back what is left of a bite, or takes what it went over, and counts what was eaten. */
export async function finishBite($: EngineInterface, eaten: Tally = NOTHING): Promise<void> {
  const day = dayOf(await $.clock.now())
  await changeBowl($, ({ tokens, days }) => ({
    tokens: Math.max(0, tokens + BITE - eaten.input - eaten.output),
    days: addToDay(days, day, eaten),
  }))
}
