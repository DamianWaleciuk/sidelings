import type { EngineInterface } from 'claude-code'

import { dayOf, msOf } from '../day'
import { changeStored } from '../stored'
import { NO_USE, addUse, takeFed } from './use'
import type { DayOfUse, DaysOfUse } from './use'

/** What was used by day; `since` is the moment of the first entry. */
export type Use = { since?: number; days: DaysOfUse }
/** Time with each creature, by its id, in ms. */
export type Together = Readonly<Record<string, number>>

const USE = 'use'
const TOGETHER = 'together'

const isAmount = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

/** Only the amounts that are numbers, so that one damaged id costs no more than itself. */
function amountsOf(saved: unknown): Record<string, number> {
  return Object.fromEntries(Object.entries(isRecord(saved) ? saved : {}).filter((entry): entry is [string, number] => isAmount(entry[1])))
}

/** A day with every field a number, or nothing: a day half there would give NaN in a sum. */
function dayOfUse(saved: unknown): DayOfUse | undefined {
  if (!isRecord(saved)) return undefined
  const { messages, tokens, ms } = saved
  if (!isAmount(messages) || !isAmount(tokens) || !isAmount(ms)) return undefined
  return { messages, tokens, ms }
}

/** `2026-02-31` is not a day, though it looks like one. */
const isDay = (day: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(day) && dayOf(msOf(day)) === day

function useOf(saved: unknown): Use {
  const { since, days } = isRecord(saved) ? saved : {}
  const kept: Record<string, DayOfUse> = {}
  for (const [day, one] of Object.entries(isRecord(days) ? days : {})) {
    const read = isDay(day) ? dayOfUse(one) : undefined
    if (read !== undefined) kept[day] = read
  }
  return { since: isAmount(since) ? since : undefined, days: kept }
}

const togetherOf = (saved: unknown): Together => amountsOf(saved)

export async function readUse($: EngineInterface): Promise<Use> {
  return useOf(await $.store.get(USE))
}

export async function readTogether($: EngineInterface): Promise<Together> {
  return togetherOf(await $.store.get(TOGETHER))
}

async function addToUse($: EngineInterface, more: DayOfUse): Promise<void> {
  const now = await $.clock.now()
  await changeStored($, USE, useOf, ({ since, days }) => ({ since: since ?? now, days: addUse(days, dayOf(now), more) }))
}

async function addToTogether($: EngineInterface, pet: string, ms: number): Promise<void> {
  await changeStored($, TOGETHER, togetherOf, together => ({ ...together, [pet]: (together[pet] ?? 0) + ms }))
}

// A failed write loses only its own entry: counting must never stop a turn, the pet or the hooks below.
const swallow = (): void => undefined

/** Counts a message the person wrote. */
export async function logMessage($: EngineInterface): Promise<void> {
  await addToUse($, { ...NO_USE, messages: 1 }).catch(swallow)
}

/** Time of a turn of the main loop; `pet` is not given where the pet is hidden. The tokens of Claude are not counted. */
export async function logTurn($: EngineInterface, turn: { ms: number; pet?: string }): Promise<void> {
  const { ms, pet } = turn
  // One value that is not a number would make the whole day unreadable.
  if (!isAmount(ms) || ms === 0) return
  const writes = [addToUse($, { ...NO_USE, ms })]
  if (pet !== undefined) writes.push(addToTogether($, pet, ms))
  await Promise.all(writes.map(write => write.catch(swallow)))
}

/** Counts tokens that went into the bowl. */
export async function logFed($: EngineInterface, tokens: number): Promise<void> {
  if (!isAmount(tokens) || tokens === 0) return
  await addToUse($, { ...NO_USE, tokens }).catch(swallow)
}

/** Takes tokens that came out of the bowl off what was counted; nothing counted, nothing written. */
export async function logTaken($: EngineInterface, tokens: number): Promise<void> {
  if (!isAmount(tokens) || tokens === 0) return
  await changeStored($, USE, useOf, ({ since, days }) => (Object.values(days).some(one => one.tokens > 0) ? { since, days: takeFed(days, tokens) } : undefined)).catch(swallow)
}

export async function clearUse($: EngineInterface): Promise<void> {
  await $.store.delete(USE)
  $.ui.invalidate('ui.render')
}

export async function clearTogether($: EngineInterface): Promise<void> {
  await $.store.delete(TOGETHER)
  $.ui.invalidate('ui.render')
}
