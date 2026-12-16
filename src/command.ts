import type { EngineInterface } from 'claude-code'

import type { Mood } from '../types'
import type { Creature } from './creatures/model/creature'
import { FULL, describeBowl, putIn, readBowl, takeBack } from './food/bowl'
import { NOTHING, dayOf, dollarsOf, showDollars, showTokens, totalOf } from './food/costs'
import type { Tally } from './food/costs'
import { foodsOf, parseTokens } from './food/foods'
import { LANGUAGES, LANGUAGE_CODES, readLanguage } from './language'
import { currentPet, loadOwned } from './pet/collection'
import { tellNature } from './pet/nature'
import { goToBed, petIt, react, wakeUp } from './pet/mood'
import { hush, say } from './pet/speech'
import { PERSONALITIES, personalityOf } from './personalities'
import { loadSettings, saveSettings } from './settings'
import { FEED_PANE, FEED_ROWS } from './ui/panes/feed'
import { CARD_PANE, CARD_ROWS } from './ui/panes/card'
import { PETS_PANE, PETS_ROWS } from './ui/panes/pets'
import { SETTINGS_PANE, SETTINGS_ROWS } from './ui/panes/settings'

/** Moods to look at by hand; going to bed has a command of its own. */
const MOODS: readonly Mood[] = ['idle', 'bored', 'work', 'eat', 'happy', 'sad']
const MAX_CHARACTER = 300

export const ARGUMENTS = '[feed [amount] | punish [amount] | stats | pets [name | hide] | settings | pet | sleep | wake | personality <name or description> | language [name] | <mood>]'

const isMood = (text: string): text is Mood => (MOODS as readonly string[]).includes(text)

/** Puts tokens in the bowl and shows that the pet likes it, and its favourite dish even more. Answers whether it could. */
export async function feed($: EngineInterface, tokens: number): Promise<boolean> {
  const pet = await currentPet($)
  const isFed = await putIn($, tokens)
  const isFavourite = foodsOf(pet).some(food => food.id === pet.nature.favourite && food.tokens === tokens)
  if (isFed) await react($, 'eat', isFavourite ? 'happy' : undefined)
  return isFed
}

/** Takes tokens back, which the pet does not like, and answers how many. */
export async function punish($: EngineInterface, tokens?: number): Promise<number> {
  const taken = await takeBack($, tokens)
  if (taken > 0) await react($, 'sad')
  return taken
}

const amountsFor = (pet: Creature) => `an amount such as 50k, or one of ${pet.menu.map(({ id }) => id).join(', ')}`

/** How the panes open. Without a colour of its own the terminal paints a pane grey. */
const DIALOG = { focus: true, closeOnEscape: true, backgroundColor: 'transparent' } as const

/** Opens the menu and answers with what to do next. */
export async function openMenu($: EngineInterface): Promise<string> {
  const { isPlaced } = await $.ui.open({ id: FEED_PANE, title: 'Feed', ...DIALOG, rows: FEED_ROWS })
  return isPlaced ? 'Pick something to eat.' : `There is no room for the menu. Try /sidelings feed with ${amountsFor(await currentPet($))}.`
}

async function runFeed($: EngineInterface, amount: string): Promise<string> {
  if (amount === '') return openMenu($)
  const pet = await currentPet($)
  const tokens = parseTokens(amount, foodsOf(pet))
  if (tokens === undefined) return `Feed it ${amountsFor(pet)}.`
  if (tokens > FULL) return `Too much: the bowl holds ${showTokens(FULL)} tokens.`
  if (!(await feed($, tokens))) return 'The bowl is in use by another session. Try again.'
  return `${describeBowl(await readBowl($))} It may use that much of your own account, on Haiku.`
}

async function runPunish($: EngineInterface, amount: string): Promise<string> {
  const pet = await currentPet($)
  const tokens = amount === '' ? undefined : parseTokens(amount, foodsOf(pet))
  if (amount !== '' && tokens === undefined) return `Take ${amountsFor(pet)}, or nothing to take it all.`
  return `The pet gave back ${showTokens(await punish($, tokens))} tokens. ${describeBowl(await readBowl($))}`
}

const tell = (when: string, tally: Tally) =>
  `${when}: ${showTokens(tally.remarks)} remarks, ${showTokens(tally.input)} tokens in, ${showTokens(tally.output)} out, about ${showDollars(dollarsOf(tally))}`

/** What is in the bowl and what was eaten, a line each. */
export async function readStats($: EngineInterface): Promise<string[]> {
  const bowl = await readBowl($)
  const today = bowl.days[dayOf(await $.clock.now())] ?? NOTHING
  return [describeBowl(bowl), tell('Today', today), tell('Last 31 active days', totalOf(bowl.days))]
}

/** Opens the card of the pet, over the whole window where there is one, and answers with what to do next. */
export async function openCard($: EngineInterface): Promise<string> {
  const { isPlaced } = await $.ui.open({ id: CARD_PANE, title: 'Stats', ...DIALOG, rows: CARD_ROWS, placement: 'full' })
  const pet = await currentPet($)
  return isPlaced ? `Meet your ${pet.id}.` : [...tellNature(pet), ...(await readStats($))].join('\n')
}

/** Opens the settings and answers with what to do next. */
export async function openSettings($: EngineInterface): Promise<string> {
  const { isPlaced } = await $.ui.open({ id: SETTINGS_PANE, title: 'Settings', ...DIALOG, rows: SETTINGS_ROWS })
  return isPlaced ? 'Here are the settings.' : 'There is no room for the settings. Try /sidelings personality or language.'
}

/** Brings a creature out in place of the one there is, also where nobody was shown. */
export async function choosePet($: EngineInterface, id: string): Promise<void> {
  await saveSettings($, { pet: id, isHidden: false })
  // What the last one was saying goes with it.
  await hush($)
  await react($, 'happy')
  await say($, 'hello', { isAsked: true })
}

/** How to get a hidden pet back, as nothing of it is left to click. */
export const HIDDEN = 'Nobody is shown and no tokens are used. /sidelings pets brings one back.'

/** Shows nobody, in any session: no pet, no remarks and no tokens used. */
export async function hidePet($: EngineInterface): Promise<void> {
  await saveSettings($, { isHidden: true })
  await hush($)
}

/** Opens the list of creatures, or chooses one by name, or with `hide` none. */
async function runPets($: EngineInterface, chosen: string): Promise<string> {
  if (chosen === 'hide') {
    await hidePet($)
    return HIDDEN
  }
  const names = (await loadOwned($)).map(({ creature }) => creature.id)
  if (chosen === '') {
    const { isPlaced } = await $.ui.open({ id: PETS_PANE, title: 'Pets', ...DIALOG, rows: PETS_ROWS, placement: 'full' })
    return isPlaced ? 'Here are your sidelings.' : `Yours: ${names.join(', ')}. Try /sidelings pets with a name, or hide.`
  }
  if (!names.includes(chosen)) return `You have no ${chosen}. Yours: ${names.join(', ')}.`
  await choosePet($, chosen)
  return `Your ${chosen} is here.`
}

/** Opens the list of creatures and answers with what to do next. */
export async function openPets($: EngineInterface): Promise<string> {
  return runPets($, '')
}

/** Chooses a personality by name or description, or with `reset` the pet's own; with nothing, tells which it is. */
export async function runPersonality($: EngineInterface, chosen: string): Promise<string> {
  const pet = await currentPet($)
  if (chosen === '') {
    const { personality } = await loadSettings($)
    const names = Object.keys(PERSONALITIES).join(', ')
    return `Personality: ${personalityOf(personality, pet.personality).character}\nPick one of ${names}, describe your own, or reset.`
  }
  if (chosen === 'reset') {
    await saveSettings($, { personality: undefined })
    return `The pet is itself again: ${pet.personality}.`
  }
  if (chosen.length > MAX_CHARACTER) return `Too long: describe it in at most ${MAX_CHARACTER} characters.`
  await saveSettings($, { personality: chosen })
  return `Personality set: ${chosen}`
}

/** Chooses what the pet speaks, by code or name; with nothing, tells what it is. */
export async function runLanguage($: EngineInterface, chosen: string): Promise<string> {
  const names = LANGUAGE_CODES.map(code => `${LANGUAGES[code].own} (${code})`).join(', ')
  if (chosen === '') return `Your pet speaks ${LANGUAGES[(await loadSettings($)).language].own}. Pick one of ${names}.`
  const language = readLanguage(chosen)
  if (language === undefined) return `It does not speak ${chosen}. Pick one of ${names}.`
  await saveSettings($, { language })
  return `Your pet speaks ${LANGUAGES[language].own} now.`
}

/** Runs `/sidelings <argument>` and answers with the line to show. */
export async function runCommand($: EngineInterface, argument: string): Promise<string> {
  const [name = '', ...words] = argument.split(/\s+/)
  const rest = words.join(' ')
  if (name === 'feed') return runFeed($, rest)
  if (name === 'punish') return runPunish($, rest)
  if (name === 'stats' || name === 'stat') return openCard($)
  if (name === 'pets') return runPets($, rest)
  if (name === 'settings') return openSettings($)
  if (name === 'personality') return runPersonality($, rest)
  if (name === 'language') return runLanguage($, rest)
  if (name === 'pet') {
    await petIt($)
    return 'It likes that.'
  }
  if (name === 'sleep') {
    await goToBed($)
    return 'Good night. No remarks and no tokens used until /sidelings wake or a click on the pet.'
  }
  if (name === 'wake') return (await wakeUp($)) ? 'Good morning.' : 'The pet is already up.'
  if (isMood(argument)) {
    await react($, argument)
    return `Playing: ${argument}`
  }
  return `Usage: /sidelings ${ARGUMENTS}, where a mood is one of ${MOODS.join(', ')}`
}
