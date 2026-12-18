import type { EngineInterface } from 'claude-code'

import { CREATURES } from '../creatures/catalog'
import type { Creature } from '../creatures/model/creature'
import { readBowl } from '../food/bowl'
import { currentPet, loadOwned } from '../pet/collection'
import { countEggs, tellGrowth } from '../pet/growth/growth'
import { tellNature } from '../pet/nature'
import { showOnCard } from '../pet/on-card'
import { movePet } from '../pet/place'
import { forgetClearing } from '../profile/clearing'
import { readTogether, readUse } from '../profile/log'
import { loadWords } from '../settings'
import { CARD_PANE } from '../ui/panes/card'
import { FEED_PANE } from '../ui/panes/feed'
import { PETS_PANE } from '../ui/panes/pets'
import { PROFILE_PANE, profileOf, tellProfile } from '../ui/panes/profile'
import type { ProfileDetails } from '../ui/panes/profile'
import { SETTINGS_PANE } from '../ui/panes/settings'
import { PANE_LOOK, PANE_ROWS } from '../ui/styles/panes'
import { capital, petName } from '../words'
import { amountsFor } from './feeding'

/** How the panes open. */
export const DIALOG = { focus: true, closeOnEscape: true, ...PANE_LOOK } as const

/** Opens the menu and answers with what to do next. */
export async function openMenu($: EngineInterface): Promise<string> {
  const words = await loadWords($)
  const { isPlaced } = await $.ui.open({ id: FEED_PANE, title: capital(words.feed), ...DIALOG, rows: PANE_ROWS.feed })
  return isPlaced ? words.pickFood : `${words.noRoomForMenu} ${amountsFor(await currentPet($), words)}`
}

/** Opens the card of the pet, or of another creature of the person's, over the whole window where there is one, and answers with what to do next. */
export async function openCard($: EngineInterface, creature?: Creature): Promise<string> {
  const words = await loadWords($)
  await showOnCard($, creature?.id)
  const { isPlaced } = await $.ui.open({ id: CARD_PANE, title: capital(words.statsTitle), ...DIALOG, rows: PANE_ROWS.card, placement: 'full' })
  const pet = creature ?? (await currentPet($))
  return isPlaced ? words.meet(petName(pet, words.language)) : [pet.about[words.language].character, ...tellNature(pet, words)].join('\n')
}

/** What the card of the person shows. A creature no longer in the catalog has kept its time, but is nobody to name. */
export async function readProfile($: EngineInterface): Promise<ProfileDetails> {
  const words = await loadWords($)
  const pets = Object.entries(await readTogether($)).flatMap(([id, ms]) => {
    // What every object inherits, such as `constructor`, is no creature.
    const creature = Object.hasOwn(CREATURES, id) ? CREATURES[id] : undefined
    return creature ? [{ name: petName(creature, words.language), ms }] : []
  })
  return profileOf(await readUse($), pets, (await loadOwned($)).length, await readBowl($), await $.clock.now(), words, await tellGrowth($))
}

/** Opens the card of the person, over the whole window where there is one, and answers with what to do next. */
export async function openProfile($: EngineInterface): Promise<string> {
  const words = await loadWords($)
  const { isPlaced } = await $.ui.open({ id: PROFILE_PANE, title: capital(words.profile), ...DIALOG, rows: PANE_ROWS.profile, placement: 'full' })
  return isPlaced ? words.profileOpen : tellProfile(await readProfile($), words).join('\n')
}

/** Opens the settings and answers with what to do next. */
export async function openSettings($: EngineInterface): Promise<string> {
  await forgetClearing($)
  const words = await loadWords($)
  const { isPlaced } = await $.ui.open({ id: SETTINGS_PANE, title: capital(words.settings), ...DIALOG, rows: PANE_ROWS.settings })
  return isPlaced ? words.settingsOpen : words.noRoomForSettings
}

/** Opens the list of creatures and answers with what to do next. */
export async function openPets($: EngineInterface): Promise<string> {
  const words = await loadWords($)
  const owned = await loadOwned($)
  const names = owned.map(({ creature }) => petName(creature, words.language)).join(', ')
  const { isPlaced } = await $.ui.open({ id: PETS_PANE, title: capital(words.pets), ...DIALOG, rows: PANE_ROWS.pets, placement: 'full' })
  if (isPlaced) return words.petsOpen
  if (owned.length === 0) return words.noRoomForEgg
  return (await countEggs($)) > 0 ? `${words.petsList(names)} ${words.noRoomForEgg}` : words.petsList(names)
}

/** Puts the pet back beside the prompt once no pane is left. */
export async function returnPet($: EngineInterface): Promise<void> {
  if (!(await $.ui.panes()).some(({ isPlaced }) => isPlaced)) await movePet($, false)
}

export async function closePane($: EngineInterface, id: string): Promise<void> {
  await $.ui.close({ id })
  await returnPet($)
}
