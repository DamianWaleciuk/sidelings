import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { closePane } from '../actions/panes'
import { clear } from '../actions/pets'
import { askedToClear, pressClear } from '../profile/clearing'
import { loadSettings, loadWords, saveSettings } from '../settings'
import { SETTINGS_PANE, drawSettingsPane } from '../ui/panes/settings'
import { PANE_ROWS } from '../ui/styles/panes'
import { withPet } from './over-pane'

/** The settings. */
export async function renderSettings($: EngineInterface, e: RenderInput<'Pane'>): Promise<RenderElement> {
  const settings = drawSettingsPane($.ui.resolve(e), {
    words: await loadWords($),
    gender: (await loadSettings($)).gender,
    clearing: await askedToClear($),
    address: gender => saveSettings($, { gender }),
    speak: language => saveSettings($, { language }),
    clear: what => pressClear($, what, () => clear($, what)),
    close: () => closePane($, SETTINGS_PANE),
  })
  return withPet($, e, PANE_ROWS.settings, settings)
}
