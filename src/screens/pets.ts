import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { openEgg } from '../actions/egg'
import { closePane } from '../actions/panes'
import { choosePet, hidePet } from '../actions/pets'
import { currentPet, loadOwned } from '../pet/collection'
import { countEggs } from '../pet/growth/growth'
import { loadSettings, loadWords } from '../settings'
import { drawStarsPicture, drawStatsPicture, drawStillPicture } from '../ui/panel/card-art'
import { drawEggPicture } from '../ui/panel/egg'
import { drawAppStats, drawAppStill } from '../ui/panel/in-app'
import { PETS_PANE, drawPetsPane } from '../ui/panes/pets'
import { PANE_ROWS } from '../ui/styles/panes'
import { drawStars, drawStats, drawStill } from '../ui/terminal/card-art'
import { drawEggTile } from '../ui/terminal/egg'
import { withPet } from './over-pane'

/** How long the way back stays on the screen after the pet was hidden. */
const HIDDEN_MS = 12_000

/** The list of creatures and eggs. */
export async function renderPets($: EngineInterface, e: RenderInput<'Pane'>): Promise<RenderElement> {
  const { placement, bodyColumns, scroll } = e.props
  const { isHidden } = await loadSettings($)
  const words = await loadWords($)
  const pick = async (change: Promise<void>) => {
    await change
    await closePane($, PETS_PANE)
  }
  const open = async () => {
    await closePane($, PETS_PANE)
    await openEgg($)
  }
  const pets = drawPetsPane($.ui.resolve(e), {
    owned: await loadOwned($),
    eggs: await countEggs($),
    egg: e.surface === 'vscode' || e.surface === 'desktop' ? (key: string) => drawEggPicture($.ui.resolve(e), { key, alt: words.egg, open, isButton: e.surface === 'desktop' }) : drawEggTile($.ui.resolve(e), words.egg, open),
    openEgg: open,
    words,
    chosen: isHidden ? undefined : (await currentPet($)).id,
    portrait: e.surface === 'vscode' ? drawStillPicture($.ui.resolve(e)) : e.surface === 'desktop' ? drawAppStill($.ui.resolve(e)) : drawStill($.ui.resolve(e)),
    stars: e.surface === 'vscode' || e.surface === 'desktop' ? drawStarsPicture($.ui.resolve(e)) : drawStars($.ui.resolve(e)),
    stats: colour => (e.surface === 'vscode' ? drawStatsPicture($.ui.resolve(e), colour) : e.surface === 'desktop' ? drawAppStats($.ui.resolve(e), colour) : drawStats($.ui.resolve(e), colour)),
    columns: bodyColumns,
    rows: placement === 'full' ? scroll.bodyRows : undefined,
    choose: id => pick(choosePet($, id)),
    hide: async () => {
      await pick(hidePet($))
      $.ui.toast(words.hidden, { timeoutMs: HIDDEN_MS })
    },
    close: () => closePane($, PETS_PANE),
  })
  return withPet($, e, PANE_ROWS.pets, pets)
}
