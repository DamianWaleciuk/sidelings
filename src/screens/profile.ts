import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { closePane, openSettings, readProfile } from '../actions/panes'
import { currentPet } from '../pet/collection'
import { hasNoPet } from '../pet/growth/growth'
import { currentAct } from '../pet/mood'
import { movePetAfterDrawing } from '../pet/place'
import { loadWords } from '../settings'
import { drawCardPictures } from '../ui/panel/card-art'
import { drawAppCard } from '../ui/panel/in-app'
import { PROFILE_PANE, drawProfile } from '../ui/panes/profile'
import { PANEL_SPACING } from '../ui/styles/panel'
import { PROFILE } from '../ui/styles/panes'
import { drawCardArt } from '../ui/terminal/card-art'

/** The card of the person. */
export async function renderProfile($: EngineInterface, e: RenderInput<'Pane'>): Promise<RenderElement> {
  const { placement, bodyColumns, scroll } = e.props
  // As on the card of the pet, the one it would cover beside the prompt goes.
  if (e.surface === 'terminal') await movePetAfterDrawing($, placement === 'inline')
  const act = await currentAct($)
  const pet = await currentPet($)
  return drawProfile($.ui.resolve(e), {
    words: await loadWords($),
    details: await readProfile($),
    colour: pet.palette.O,
    hasNoPet: await hasNoPet($),
    art:
      e.surface === 'vscode'
        ? drawCardPictures($.ui.resolve(e), pet, act)
        : e.surface === 'desktop'
          ? drawAppCard($.ui.resolve(e), pet, act, drawCardArt($.ui.resolve(e), pet, act))
          : drawCardArt($.ui.resolve(e), pet, act),
    columns: bodyColumns,
    // The panel is as high as what is on it, and scrolls.
    rows: placement === 'full' && e.surface !== 'vscode' ? scroll.bodyRows : undefined,
    limit: e.surface === 'vscode' ? undefined : scroll.bodyRows,
    spacing: e.surface === 'vscode' ? PANEL_SPACING : PROFILE.spacing,
    settings: async () => {
      await closePane($, PROFILE_PANE)
      await openSettings($)
    },
    close: () => closePane($, PROFILE_PANE),
  })
}
