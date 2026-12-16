import type { EngineInterface } from 'claude-code'

import { CREATURES } from '../creatures/catalog'
import rabbit from '../creatures/catalog/rabbit'
import type { Creature } from '../creatures/model/creature'
import { loadSettings } from '../settings'

/** A creature of the person's, and when they got it, in milliseconds. */
export type Owned = { creature: Creature; since: number }

const KEY = 'pets'
const TRIES = 5
/** The pet everybody begins with. */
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

/** Gives the person every creature there is, until they hatch from eggs. Safe with other sessions doing the same. */
export async function meetAll($: EngineInterface): Promise<void> {
  const now = await $.clock.now()
  for (let i = 0; i < TRIES; i += 1) {
    const { value, version } = await $.store.get(KEY, { isVersioned: true })
    const saved = savedOf(value)
    const met = Object.keys(CREATURES).filter(id => !(id in saved))
    if (met.length === 0) return
    const { isSet } = await $.store.set(KEY, { ...saved, ...Object.fromEntries(met.map(id => [id, now])) }, { ifVersion: version })
    if (isSet) return
  }
}

/** The creature that is out, the starter where none was chosen. */
export async function currentPet($: EngineInterface): Promise<Creature> {
  const { pet } = await loadSettings($)
  return (pet === undefined ? undefined : CREATURES[pet]) ?? STARTER
}

/** A day as people write it: 16 Dec 2026. */
export const showDay = (ms: number): string => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
