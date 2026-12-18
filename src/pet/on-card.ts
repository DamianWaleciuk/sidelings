import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Creature } from '../creatures/model/creature'
import { currentPet, loadOwned } from './collection'

/** The creature whose card is open in this session, where it is not the one that is out. */
const onCard = atom({ plugin: 'sidelings', key: 'onCard' } as const, null as string | null)

/** The card shows this creature of the person's, or the one that is out where none is named. */
export async function showOnCard($: EngineInterface, id?: string): Promise<void> {
  await update($, onCard, () => id ?? null)
}

/** Who the card shows: the creature named for it while the person has it, else the one that is out. */
export async function petOnCard($: EngineInterface): Promise<Creature> {
  const id = await read($, onCard)
  const owned = id === null ? undefined : (await loadOwned($)).find(({ creature }) => creature.id === id)
  return owned?.creature ?? (await currentPet($))
}
