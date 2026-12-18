import type { EngineInterface } from 'claude-code'

import { CREATURES } from '../../creatures/catalog'
import { CLICK_EVERY_MS, EXP_PER_CLICK } from '../../exp-rules'
import { loadSettings, saveSettings } from '../../settings'
import { changeStored } from '../../stored'
import { forgetAll, loadOwned } from '../collection'
import { chancesWith, drawCreature } from './draw'
import { eggsOf, gainExp, readGrowth } from './level'
import type { Growth } from './level'

const KEY = 'growth'
/** The highest level: a pet for each, so there are as many as creatures. */
const MOST = Object.keys(CREATURES).length

/** How far the person is, or undefined where that has not begun: before the start of a session, or where the store failed then. */
export async function loadGrowth($: EngineInterface): Promise<Growth | undefined> {
  const saved = await $.store.get(KEY)
  return saved === undefined ? undefined : readGrowth(saved, (await loadOwned($)).length)
}

/** Has everybody start: with the first eggs, or where there are pets already at a level for each. What waited at the top goes on where there are new creatures. */
export async function beginGrowth($: EngineInterface): Promise<void> {
  const owned = (await loadOwned($)).length
  await changeStored($, KEY, saved => saved, saved => {
    const now = gainExp(readGrowth(saved, owned), 0, MOST)
    return JSON.stringify(now) === JSON.stringify(saved) ? undefined : now
  })
}

/** The level and EXP to show. At the top it must not be told which level that is. */
export async function tellGrowth($: EngineInterface): Promise<{ level: number; exp: number; isTop: boolean }> {
  const { level, exp } = (await loadGrowth($)) ?? readGrowth(undefined, (await loadOwned($)).length)
  return { level, exp, isTop: level >= MOST }
}

/** Takes the pets, the level and the EXP, for good, and leaves the first eggs. The level goes first: without the pets it would be as many eggs. It is written as 1, which with no pets reads as the first eggs, and with pets still there gives none. */
export async function startOver($: EngineInterface): Promise<void> {
  await $.store.set(KEY, { level: 1, exp: 0 } satisfies Growth)
  await forgetAll($)
  await saveSettings($, { pet: undefined, isHidden: false, isAsleep: false })
}

/** Whether the person has opened no egg yet. Not where that cannot be told, as growth has not begun. */
export async function hasNoPet($: EngineInterface): Promise<boolean> {
  return (await loadOwned($)).length === 0 && (await loadGrowth($)) !== undefined
}

/** Whether there is no pet to see: hidden by the person, or they have none yet. */
export async function isAway($: EngineInterface): Promise<boolean> {
  return (await loadSettings($)).isHidden || (await hasNoPet($))
}

/** The eggs that wait to be opened. */
export async function countEggs($: EngineInterface): Promise<number> {
  const growth = await loadGrowth($)
  return growth === undefined ? 0 : eggsOf(growth.level, (await loadOwned($)).length, MOST)
}

/**
 * Draws who is in an egg and writes it down, or answers who was drawn before and not seen
 * yet. `none` where there is no egg, undefined where the store refuses.
 */
export async function drawFromEgg($: EngineInterface): Promise<{ id: string } | 'none' | undefined> {
  try {
    const owned = (await loadOwned($)).map(({ creature }) => creature)
    const left = Object.values(CREATURES).filter(creature => !owned.includes(creature))
    let drawn: string | undefined
    let isNew = false
    const before = await changeStored($, KEY, saved => readGrowth(saved, owned.length), growth => {
      const isKnown = left.some(({ id }) => id === growth.unseen)
      isNew = !isKnown
      drawn = eggsOf(growth.level, owned.length, MOST) === 0 ? undefined : isKnown ? growth.unseen : drawCreature(left, Math.random(), Math.random(), chancesWith(owned.length))
      return drawn === undefined || isKnown ? undefined : { ...growth, unseen: drawn }
    })
    if (drawn === undefined) return 'none'
    if (isNew && before === undefined) return undefined
    // Another session may have opened the last egg while this one drew.
    if (isNew && (await countEggs($)) === 0) {
      await forgetUnseen($)
      return 'none'
    }
    return { id: drawn }
  } catch {
    return undefined
  }
}

/** Who was drawn is the person's now, and no more in an egg. */
export async function forgetUnseen($: EngineInterface): Promise<void> {
  await change($, ({ unseen, ...growth }) => (unseen === undefined ? undefined : growth))
}

/** Changes how far the person is, if that has begun and they have a pet, and answers whether it brought a level. A store that fails loses this change and stops nothing. */
async function change($: EngineInterface, next: (before: Growth) => Growth | undefined): Promise<boolean> {
  let isUp = false
  try {
    const owned = (await loadOwned($)).length
    if (owned === 0) return false
    const before = await changeStored($, KEY, saved => saved, saved => {
      if (saved === undefined) return undefined
      const now = readGrowth(saved, owned)
      const after = next(now)
      isUp = after !== undefined && after.level > now.level
      return after
    })
    return before !== undefined && isUp
  } catch {
    return false
  }
}

/** Adds EXP and answers whether it brought a level. */
export async function gain($: EngineInterface, exp: number): Promise<boolean> {
  return exp > 0 && change($, growth => gainExp(growth, exp, MOST))
}

/** Adds the EXP of a click that brought joy, unless one counted a short while ago in any session, and answers whether it brought a level. */
export async function gainByClick($: EngineInterface): Promise<boolean> {
  const now = await $.clock.now()
  return change($, growth => {
    const { clickedAt = -Infinity } = growth
    // A time to come is from a clock that was set back.
    const isTooSoon = clickedAt <= now && now - clickedAt < CLICK_EVERY_MS
    return isTooSoon ? undefined : { ...gainExp(growth, EXP_PER_CLICK, MOST), clickedAt: now }
  })
}

/** The person has closed the bubble about a new level, in any session. */
export async function clearNews($: EngineInterface): Promise<void> {
  await change($, ({ hasNews, ...growth }) => (hasNews ? growth : undefined))
}
