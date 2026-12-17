import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Clearable } from '../../types'
import { clearTogether, clearUse } from './log'

/** What the settings ask about, and the next click on it clears. Of this session only: another one asks afresh. */
const clearing = atom({ plugin: 'sidelings', key: 'clearing' } as const, null as Clearable | null)

export async function askedToClear($: EngineInterface): Promise<Clearable | null> {
  return read($, clearing)
}

/** The first click asks, the second one clears; a click on the other button takes the question over. */
export async function pressClear($: EngineInterface, what: Clearable): Promise<void> {
  if ((await read($, clearing)) !== what) {
    await update($, clearing, () => what)
    return
  }
  // The question goes first, so that a store that refuses leaves the settings as they were.
  await update($, clearing, () => null)
  await (what === 'use' ? clearUse($) : clearTogether($)).catch(() => undefined)
}

/** Opening the settings anew forgets a question that was left open. */
export async function forgetClearing($: EngineInterface): Promise<void> {
  await update($, clearing, () => null)
  // A settings pane that is open stays, and must not go on asking.
  $.ui.invalidate('ui.render')
}
