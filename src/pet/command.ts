import type { EngineInterface } from 'claude-code'

import type { Mood } from '../../types'
import type { Language } from '../personalities/personality'
import { react } from './mood'
import { isLanguage, saveSettings } from './settings'
import { hush, say } from './speech'

const MOODS: readonly Mood[] = ['idle', 'work', 'happy', 'sad', 'sleep']
const REPLY: Record<Language, string> = { en: 'The pet speaks English now.', pl: 'Stworek mówi teraz po polsku.' }

export const ARGUMENTS = '[en | pl | mute | unmute | <mood>]'

const isMood = (text: string): text is Mood => (MOODS as readonly string[]).includes(text)

/** Runs `/sidelings <argument>` and answers with the line to show. */
export async function runCommand($: EngineInterface, argument: string): Promise<string> {
  if (isLanguage(argument)) {
    await saveSettings($, { language: argument })
    await say($, 'hello', { isAsked: true })
    return REPLY[argument]
  }
  if (argument === 'mute') {
    await saveSettings($, { isMuted: true })
    await hush($)
    return 'Muted. /sidelings unmute brings the bubbles back.'
  }
  if (argument === 'unmute') {
    await saveSettings($, { isMuted: false })
    await say($, 'hello', { isAsked: true })
    return 'Bubbles are back.'
  }
  if (isMood(argument)) {
    await react($, argument)
    return `Playing: ${argument}`
  }
  return `Usage: /sidelings ${ARGUMENTS}, where a mood is one of ${MOODS.join(', ')}`
}
