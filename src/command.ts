import type { EngineInterface } from 'claude-code'

import type { Mood } from '../types'
import type { Creature } from './creatures/model/creature'
import { FULL, describeBowl, putIn, readBowl, takeBack } from './food/bowl'
import { NOTHING, dayOf, dollarsOf, showDollars, totalOf } from './food/costs'
import type { Tally } from './food/costs'
import { foodsOf, parseTokens } from './food/foods'
import { LANGUAGES, LANGUAGE_CODES, readLanguage } from './language'
import { currentPet, loadOwned } from './pet/collection'
import { tellNature } from './pet/nature'
import { goToBed, petIt, react, wakeUp } from './pet/mood'
import { hush, say } from './pet/speech'
import { loadWords, saveSettings } from './settings'
import { FEED_PANE, FEED_ROWS } from './ui/panes/feed'
import { CARD_PANE, CARD_ROWS } from './ui/panes/card'
import { PETS_PANE, PETS_ROWS } from './ui/panes/pets'
import { SETTINGS_PANE, SETTINGS_ROWS } from './ui/panes/settings'
import { capital, wordsIn } from './words'
import type { Wording } from './words'

/** Moods to look at by hand; going to bed has a command of its own. */
const MOODS: readonly Mood[] = ['idle', 'bored', 'work', 'eat', 'happy', 'sad']

export const ARGUMENTS = '[feed [amount] | punish [amount] | stats | pets [name | hide] | settings | pet | sleep | wake | language [name] | <mood>]'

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

/** What can be typed after `feed` and `punish`. */
const amountsFor = (pet: Creature, words: Wording) => words.amounts(foodsOf(pet, words.language).map(({ name }) => name).join(', '))

/** How the panes open. Without a colour of its own the terminal paints a pane grey. */
const DIALOG = { focus: true, closeOnEscape: true, backgroundColor: 'transparent' } as const

/** Opens the menu and answers with what to do next. */
export async function openMenu($: EngineInterface): Promise<string> {
  const words = await loadWords($)
  const { isPlaced } = await $.ui.open({ id: FEED_PANE, title: capital(words.feed), ...DIALOG, rows: FEED_ROWS })
  return isPlaced ? words.pickFood : `${words.noRoomForMenu} ${amountsFor(await currentPet($), words)}`
}

async function runFeed($: EngineInterface, amount: string): Promise<string> {
  if (amount === '') return openMenu($)
  const pet = await currentPet($)
  const words = await loadWords($)
  const tokens = parseTokens(amount, foodsOf(pet, words.language))
  if (tokens === undefined) return amountsFor(pet, words)
  if (tokens > FULL) return words.tooMuch(words.count(FULL))
  if (!(await feed($, tokens))) return words.busy
  return `${describeBowl(await readBowl($), words)} ${words.mayUse}`
}

async function runPunish($: EngineInterface, amount: string): Promise<string> {
  const pet = await currentPet($)
  const words = await loadWords($)
  const tokens = amount === '' ? undefined : parseTokens(amount, foodsOf(pet, words.language))
  if (amount !== '' && tokens === undefined) return amountsFor(pet, words)
  return `${words.gaveBack(words.count(await punish($, tokens)))} ${describeBowl(await readBowl($), words)}`
}

const tell = (when: string, tally: Tally, { count, tally: inWords }: Wording) =>
  `${when}: ${inWords(count(tally.remarks), count(tally.input), count(tally.output), showDollars(dollarsOf(tally)))}`

/** What is in the bowl and what was eaten, a line each. */
export async function readStats($: EngineInterface): Promise<string[]> {
  const bowl = await readBowl($)
  const words = await loadWords($)
  const today = bowl.days[dayOf(await $.clock.now())] ?? NOTHING
  return [describeBowl(bowl, words), tell(words.today, today, words), tell(words.lastDays, totalOf(bowl.days), words)]
}

/** Opens the card of the pet, over the whole window where there is one, and answers with what to do next. */
export async function openCard($: EngineInterface): Promise<string> {
  const words = await loadWords($)
  const { isPlaced } = await $.ui.open({ id: CARD_PANE, title: capital(words.statsTitle), ...DIALOG, rows: CARD_ROWS, placement: 'full' })
  const pet = await currentPet($)
  const { name, character } = pet.about[words.language]
  return isPlaced ? words.meet(name) : [character, ...tellNature(pet, words), ...(await readStats($))].join('\n')
}

/** Opens the settings and answers with what to do next. */
export async function openSettings($: EngineInterface): Promise<string> {
  const words = await loadWords($)
  const { isPlaced } = await $.ui.open({ id: SETTINGS_PANE, title: capital(words.settings), ...DIALOG, rows: SETTINGS_ROWS })
  return isPlaced ? words.settingsOpen : words.noRoomForSettings
}

/** Brings a creature out in place of the one there is, also where nobody was shown. */
export async function choosePet($: EngineInterface, id: string): Promise<void> {
  await saveSettings($, { pet: id, isHidden: false })
  // What the last one was saying goes with it.
  await hush($)
  await react($, 'happy')
  await say($, 'hello', { isAsked: true })
}

/** Shows nobody, in any session: no pet, no remarks and no tokens used. */
export async function hidePet($: EngineInterface): Promise<void> {
  await saveSettings($, { isHidden: true })
  await hush($)
}

/** Opens the list of creatures, or chooses one by id or name, or with `hide` none. */
async function runPets($: EngineInterface, chosen: string): Promise<string> {
  const words = await loadWords($)
  if (chosen === 'hide') {
    await hidePet($)
    return words.hidden
  }
  const owned = (await loadOwned($)).map(({ creature }) => creature)
  const names = owned.map(({ id }) => id).join(', ')
  if (chosen === '') {
    const { isPlaced } = await $.ui.open({ id: PETS_PANE, title: capital(words.pets), ...DIALOG, rows: PETS_ROWS, placement: 'full' })
    return isPlaced ? words.petsOpen : words.petsList(names)
  }
  const nameOf = ({ about }: Creature) => about[words.language].name
  const pet = owned.find(creature => [creature.id, nameOf(creature)].some(name => name.toLowerCase() === chosen.toLowerCase()))
  if (pet === undefined) return words.noSuchPet(chosen, names)
  await choosePet($, pet.id)
  return words.petIsHere(nameOf(pet))
}

/** Opens the list of creatures and answers with what to do next. */
export async function openPets($: EngineInterface): Promise<string> {
  return runPets($, '')
}

/** Chooses the language of the pet and its menus, by code or name; with nothing, tells which it is. */
export async function runLanguage($: EngineInterface, chosen: string): Promise<string> {
  const words = await loadWords($)
  const all = LANGUAGE_CODES.map(code => `${LANGUAGES[code].own} (${code})`).join(', ')
  if (chosen === '') return words.speaks(LANGUAGES[words.language].own, all)
  const language = readLanguage(chosen)
  if (language === undefined) return words.noSuchLanguage(chosen, all)
  await saveSettings($, { language })
  return wordsIn(language).speaksNow(LANGUAGES[language].own)
}

/** Runs `/sidelings <argument>` and answers with the line to show. */
export async function runCommand($: EngineInterface, argument: string): Promise<string> {
  const [name = '', ...typed] = argument.split(/\s+/)
  const rest = typed.join(' ')
  if (name === 'feed') return runFeed($, rest)
  if (name === 'punish') return runPunish($, rest)
  if (name === 'stats' || name === 'stat') return openCard($)
  if (name === 'pets') return runPets($, rest)
  if (name === 'settings') return openSettings($)
  if (name === 'language') return runLanguage($, rest)
  const words = await loadWords($)
  if (name === 'pet') {
    await petIt($)
    return words.likesThat
  }
  if (name === 'sleep') {
    await goToBed($)
    return words.goodNight
  }
  if (name === 'wake') return (await wakeUp($)) ? words.goodMorning : words.alreadyUp
  if (isMood(argument)) {
    await react($, argument)
    return words.playing(argument)
  }
  return words.usage(ARGUMENTS, MOODS.join(', '))
}
