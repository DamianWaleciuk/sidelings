import type { EngineInterface } from 'claude-code'

import { endHatching, leaveEgg, pressEgg, showEgg } from '../pet/hatching'
import { loadWords } from '../settings'
import { EGG_PANE } from '../ui/panes/egg'
import { PANE_ROWS } from '../ui/styles/panes'
import { DIALOG } from './panes'
import { choosePet } from './pets'

/** Opens the large egg over the whole window. Where it has no room it stays closed, nobody is drawn, and the person is told. */
export async function openEgg($: EngineInterface): Promise<void> {
  const words = await loadWords($)
  await showEgg($)
  const { isPlaced } = await $.ui.open({ id: EGG_PANE, title: words.egg, ...DIALOG, rows: PANE_ROWS.egg, placement: 'full' })
  if (isPlaced) return
  await closeEgg($)
  $.ui.toast(words.noRoomForEgg)
}

/** A click on the large egg. Where another session has opened it meanwhile, the screen closes. */
export async function clickEgg($: EngineInterface): Promise<void> {
  if (!(await pressEgg($))) await closeEgg($)
}

/** The opening of the egg has been played to its end. */
export async function endEgg($: EngineInterface): Promise<void> {
  await endHatching($)
}

/** Closes the screen of the egg. */
export async function closeEgg($: EngineInterface): Promise<void> {
  await $.ui.close({ id: EGG_PANE })
  await afterEgg($)
}

/** The screen of the egg is gone: the first creature somebody gets greets them. */
export async function afterEgg($: EngineInterface): Promise<void> {
  const first = await leaveEgg($)
  if (first !== undefined) await choosePet($, first)
}
