import type { EngineInterface } from 'claude-code'

import type { Clearable } from '../../types'
import { startOver } from '../pet/growth/growth'
import { leaveGrave, react } from '../pet/mood'
import { forgetWords, hush, say } from '../pet/speech'
import { clearTogether, clearUse } from '../profile/log'
import { loadWords, saveSettings } from '../settings'

/** Brings a creature out in place of the one there is, also where nobody was shown. */
export async function choosePet($: EngineInterface, id: string): Promise<void> {
  await saveSettings($, { pet: id, isHidden: false })
  // What the last one was saying goes with it, and so does its grave.
  await leaveGrave($)
  await hush($)
  await react($, 'happy')
  await say($, 'hello', { isAsked: true })
}

/** Shows nobody, in any session: no pet, no remarks and no tokens used. */
export async function hidePet($: EngineInterface): Promise<void> {
  await saveSettings($, { isHidden: true })
  await leaveGrave($)
  await forgetWords($)
}

/** What each button of the settings that clears something does at its second click. */
export async function clear($: EngineInterface, what: Clearable): Promise<void> {
  if (what === 'use') return clearUse($)
  if (what === 'together') return clearTogether($)
  await startOver($)
  // The pet that was out is gone, and what it was saying with it.
  await leaveGrave($)
  await forgetWords($)
  // As at the first start.
  $.ui.toast((await loadWords($)).eggFirst)
}
