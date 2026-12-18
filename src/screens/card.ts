import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import type { Act } from '../../types'
import { closePane, openMenu } from '../actions/panes'
import { choosePet } from '../actions/pets'
import { currentPet, loadOwned } from '../pet/collection'
import { currentAct } from '../pet/mood'
import { petOnCard } from '../pet/on-card'
import { movePetAfterDrawing } from '../pet/place'
import { loadSettings, loadWords } from '../settings'
import { drawCardPictures } from '../ui/panel/card-art'
import { drawAppCard } from '../ui/panel/in-app'
import { CARD_PANE, drawCard, spacingIn } from '../ui/panes/card'
import { PANEL_SPACING } from '../ui/styles/panel'
import { drawCardArt } from '../ui/terminal/card-art'

/** A creature on the card that is not out. */
const STILL: Act = { mood: 'idle', id: 0 }

/** The character card, of the pet that is out or of another one the person has. */
export async function renderCard($: EngineInterface, e: RenderInput<'Pane'>): Promise<RenderElement> {
  const { placement, bodyColumns, scroll } = e.props
  // The card has the pet on it, so the one it would cover beside the prompt goes.
  if (e.surface === 'terminal') await movePetAfterDrawing($, placement === 'inline')
  const pet = await petOnCard($)
  const isOut = !(await loadSettings($)).isHidden && (await currentPet($)).id === pet.id
  // Another one stands still, as it is not out to do anything.
  const act = isOut ? await currentAct($) : STILL
  return drawCard($.ui.resolve(e), {
    pet,
    words: await loadWords($),
    since: (await loadOwned($)).find(({ creature }) => creature.id === pet.id)?.since,
    art:
      e.surface === 'vscode'
        ? drawCardPictures($.ui.resolve(e), pet, act)
        : e.surface === 'desktop'
          ? drawAppCard($.ui.resolve(e), pet, act, drawCardArt($.ui.resolve(e), pet, act))
          : drawCardArt($.ui.resolve(e), pet, act),
    columns: bodyColumns,
    rows: placement === 'full' ? scroll.bodyRows : undefined,
    limit: e.surface === 'vscode' ? undefined : scroll.bodyRows,
    spacing: e.surface === 'vscode' ? PANEL_SPACING : spacingIn(scroll.bodyRows),
    feed: async () => {
      await closePane($, CARD_PANE)
      await openMenu($)
    },
    choose: isOut
      ? undefined
      : async () => {
          await closePane($, CARD_PANE)
          await choosePet($, pet.id)
        },
    close: () => closePane($, CARD_PANE),
  })
}
