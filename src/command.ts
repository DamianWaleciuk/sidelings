import type { EngineInterface } from 'claude-code'

import type { Mood } from '../types'
import { PET } from './creatures/current'
import { FULL, describeBowl, putIn, readBowl, takeBack } from './food/bowl'
import { NOTHING, dayOf, dollarsOf, showDollars, showTokens, totalOf } from './food/costs'
import type { Tally } from './food/costs'
import { FOODS, parseTokens } from './food/foods'
import { goToBed, petIt, react, wakeUp } from './pet/mood'
import { PERSONALITIES, personalityOf } from './personalities'
import { loadSettings, saveSettings } from './settings'
import { FEED_PANE, FEED_ROWS } from './ui/panes/feed'
import { SETTINGS_PANE, SETTINGS_ROWS } from './ui/panes/settings'

/** Moods to look at by hand; going to bed has a command of its own. */
const MOODS: readonly Mood[] = ['idle', 'work', 'happy', 'sad']
const MAX_CHARACTER = 300

export const ARGUMENTS = '[feed [amount] | punish [amount] | stats | settings | pet | sleep | wake | personality <name or description> | <mood>]'

const isMood = (text: string): text is Mood => (MOODS as readonly string[]).includes(text)

/** Puts tokens in the bowl and shows that the pet likes it. Answers whether it could. */
export async function feed($: EngineInterface, tokens: number): Promise<boolean> {
  const isFed = await putIn($, tokens)
  if (isFed) await react($, 'happy')
  return isFed
}

/** Takes tokens back, which the pet does not like, and answers how many. */
export async function punish($: EngineInterface, tokens?: number): Promise<number> {
  const taken = await takeBack($, tokens)
  if (taken > 0) await react($, 'sad')
  return taken
}

const AMOUNTS = `an amount such as 50k, or one of ${FOODS.map(({ id }) => id).join(', ')}`

/** How both panes open. Without a colour of its own the terminal paints a pane grey. */
const DIALOG = { focus: true, closeOnEscape: true, backgroundColor: 'transparent' } as const

/** Opens the menu and answers with what to do next. */
export async function openMenu($: EngineInterface): Promise<string> {
  const { isPlaced } = await $.ui.open({ id: FEED_PANE, title: 'Feed', ...DIALOG, rows: FEED_ROWS })
  return isPlaced ? 'Pick something to eat.' : `There is no room for the menu. Try /sidelings feed with ${AMOUNTS}.`
}

async function runFeed($: EngineInterface, amount: string): Promise<string> {
  if (amount === '') return openMenu($)
  const tokens = parseTokens(amount)
  if (tokens === undefined) return `Feed it ${AMOUNTS}.`
  if (tokens > FULL) return `Too much: the bowl holds ${showTokens(FULL)} tokens.`
  if (!(await feed($, tokens))) return 'The bowl is in use by another session. Try again.'
  return `${describeBowl(await readBowl($))} It may use that much of your own account, on Haiku.`
}

async function runPunish($: EngineInterface, amount: string): Promise<string> {
  const tokens = amount === '' ? undefined : parseTokens(amount)
  if (amount !== '' && tokens === undefined) return `Take ${AMOUNTS}, or nothing to take it all.`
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

/** Opens the settings and answers with what to do next. */
export async function openSettings($: EngineInterface): Promise<string> {
  const { isPlaced } = await $.ui.open({ id: SETTINGS_PANE, title: 'Settings', ...DIALOG, rows: SETTINGS_ROWS })
  return isPlaced ? 'Here are the settings.' : 'There is no room for the settings. Try /sidelings personality and /sidelings stats.'
}

/** Chooses a personality by name or description, or with `reset` the pet's own; with nothing, tells which it is. */
export async function runPersonality($: EngineInterface, chosen: string): Promise<string> {
  if (chosen === '') {
    const { personality } = await loadSettings($)
    const names = Object.keys(PERSONALITIES).join(', ')
    return `Personality: ${personalityOf(personality, PET.personality).character}\nPick one of ${names}, describe your own, or reset.`
  }
  if (chosen === 'reset') {
    await saveSettings($, { personality: undefined })
    return `The pet is itself again: ${PET.personality}.`
  }
  if (chosen.length > MAX_CHARACTER) return `Too long: describe it in at most ${MAX_CHARACTER} characters.`
  await saveSettings($, { personality: chosen })
  return `Personality set: ${chosen}`
}

/** Runs `/sidelings <argument>` and answers with the line to show. */
export async function runCommand($: EngineInterface, argument: string): Promise<string> {
  const [name = '', ...words] = argument.split(/\s+/)
  const rest = words.join(' ')
  if (name === 'feed') return runFeed($, rest)
  if (name === 'punish') return runPunish($, rest)
  if (name === 'stats') return (await readStats($)).join('\n')
  if (name === 'settings') return openSettings($)
  if (name === 'personality') return runPersonality($, rest)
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
