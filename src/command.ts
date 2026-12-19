import type { EngineInterface } from 'claude-code'

import type { Mood } from '../types'
import { amountsFor, feed, punish } from './actions/feeding'
import { openCard, openMenu, openPets, openProfile, openSettings } from './actions/panes'
import { choosePet, hidePet } from './actions/pets'
import type { Creature } from './creatures/model/creature'
import { FULL, describeBowl, readBowl } from './food/bowl'
import { foodsOf, parseTokens } from './food/foods'
import { GENDERS, LANGUAGES, LANGUAGE_CODES, isGender, readLanguage } from './language'
import { bury, petIt, rise } from './pet/clicking'
import { currentPet, loadOwned } from './pet/collection'
import { hasNoPet } from './pet/growth/growth'
import { goToBed, playScene, react, wakeUp } from './pet/mood'
import { loadSettings, loadWords, saveSettings } from './settings'
import { petName, wordsIn } from './words'

/** Moods to look at by hand; going to bed has a command of its own, and `special` is either big scene, in turn. */
const MOODS: readonly Mood[] = ['idle', 'bored', 'work', 'eat', 'happy', 'sad', 'special', 'petted', 'hurt', 'grave', 'risen']

export const ARGUMENTS = '[feed [amount] | punish [amount] | stats | profile | pets [name | hide] | settings | pet | sleep | wake | language [name] | gender [he | she | any] | <mood>]'

const isMood = (text: string): text is Mood => (MOODS as readonly string[]).includes(text)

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

/** Opens the list of creatures, or chooses one by id or name, or with `hide` none. */
async function runPets($: EngineInterface, chosen: string): Promise<string> {
  if (chosen === '') return openPets($)
  const words = await loadWords($)
  if (chosen === 'hide') {
    await hidePet($)
    return words.hidden
  }
  const owned = (await loadOwned($)).map(({ creature }) => creature)
  const nameOf = (creature: Creature) => petName(creature, words.language)
  const pet = owned.find(creature => [creature.id, nameOf(creature)].some(name => name.toLowerCase() === chosen.toLowerCase()))
  if (pet === undefined && (await hasNoPet($))) return words.eggFirst
  if (pet === undefined) return words.noSuchPet(chosen, owned.map(nameOf).join(', '))
  await choosePet($, pet.id)
  return words.petIsHere(nameOf(pet))
}

/** Chooses the language of the pet and its menus, by code or name; with nothing, tells which it is. */
async function runLanguage($: EngineInterface, chosen: string): Promise<string> {
  const words = await loadWords($)
  const all = LANGUAGE_CODES.map(code => `${LANGUAGES[code].own} (${code})`).join(', ')
  if (chosen === '') return words.speaks(LANGUAGES[words.language].own, all)
  const language = readLanguage(chosen)
  if (language === undefined) return words.noSuchLanguage(chosen, all)
  await saveSettings($, { language })
  return wordsIn(language).speaksNow(LANGUAGES[language].own)
}

/** Chooses how the pet speaks to the person; with nothing, or what there is not, tells how it does and what can be chosen. */
async function runGender($: EngineInterface, chosen: string): Promise<string> {
  const words = await loadWords($)
  if (!isGender(chosen)) return words.speaksTo(words.genders[(await loadSettings($)).gender], GENDERS.map(one => `${one} (${words.genders[one]})`).join(', '))
  await saveSettings($, { gender: chosen })
  return words.speaksToNow(words.genders[chosen])
}

/** What needs a pet, beside the moods. */
const FOR_A_PET: readonly string[] = ['feed', 'punish', 'stats', 'stat', 'pet', 'sleep', 'wake']

/** Runs `/sidelings <argument>` and answers with the line to show. */
export async function runCommand($: EngineInterface, argument: string): Promise<string> {
  const [name = '', ...typed] = argument.split(/\s+/)
  const rest = typed.join(' ')
  if ((FOR_A_PET.includes(name) || isMood(argument)) && (await hasNoPet($))) return (await loadWords($)).eggFirst
  if (name === 'feed') return runFeed($, rest)
  if (name === 'punish') return runPunish($, rest)
  if (name === 'stats' || name === 'stat') return openCard($)
  if (name === 'profile') return openProfile($)
  if (name === 'pets') return runPets($, rest)
  if (name === 'settings') return openSettings($)
  if (name === 'language') return runLanguage($, rest)
  if (name === 'gender') return runGender($, rest)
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
    if (argument === 'grave') await bury($)
    else if (argument === 'risen') await rise($)
    else if (argument === 'special') await playScene($)
    else await react($, argument, { hasBurst: argument === 'petted' })
    return words.playing(argument)
  }
  return words.usage(ARGUMENTS, MOODS.join(', '))
}
