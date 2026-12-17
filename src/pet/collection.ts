import type { EngineInterface } from 'claude-code'

import { CREATURES } from '../creatures/catalog'
import rabbit from '../creatures/catalog/rabbit'
import type { Creature } from '../creatures/model/creature'
import { loadSettings } from '../settings'
import { changeStored } from '../stored'

/** A creature of the person's, and when they got it, in milliseconds. */
export type Owned = { creature: Creature; since: number }

const KEY = 'pets'
/** The pet everybody began with before there were eggs. */
const STARTER: Creature = rabbit

type Saved = Readonly<Record<string, number>>

const savedOf = (value: unknown): Saved =>
  Object.fromEntries(Object.entries((value ?? {}) as Record<string, unknown>).filter((entry): entry is [string, number] => typeof entry[1] === 'number'))

/** The person's creatures, the first they got first. One no longer in the catalog is kept in the store, but not listed. */
export async function loadOwned($: EngineInterface): Promise<Owned[]> {
  const saved = savedOf(await $.store.get(KEY))
  return Object.entries(saved)
    .flatMap(([id, since]) => {
      const creature = CREATURES[id]
      return creature ? [{ creature, since }] : []
    })
    .sort((a, b) => a.since - b.since)
}

/** Writes down that the person has a creature from now on, or leaves the day where they had it already. */
export async function meet($: EngineInterface, id: string): Promise<void> {
  const now = await $.clock.now()
  await changeStored($, KEY, savedOf, saved => (id in saved ? undefined : { ...saved, [id]: now }))
}

/** Takes all creatures from the person. */
export async function forgetAll($: EngineInterface): Promise<void> {
  await $.store.delete(KEY)
  $.ui.invalidate('ui.render')
}

/** The creature that is out: the one chosen, or the oldest of the person's. Who never chose had the starter out, and keeps it. With no pets at all it is one nobody sees: ask `isAway` first. */
export async function currentPet($: EngineInterface): Promise<Creature> {
  const { pet } = await loadSettings($)
  const chosen = pet === undefined ? undefined : CREATURES[pet]
  if (chosen !== undefined) return chosen
  const owned = (await loadOwned($)).map(({ creature }) => creature)
  return (pet === undefined && owned.includes(STARTER) ? STARTER : owned[0]) ?? STARTER
}
