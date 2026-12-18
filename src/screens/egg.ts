import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { clickEgg, closeEgg } from '../actions/egg'
import { openCard } from '../actions/panes'
import { choosePet } from '../actions/pets'
import { CREATURES } from '../creatures/catalog'
import { currentHatching } from '../pet/hatching'
import { loadWords } from '../settings'
import { drawHatchingPicture } from '../ui/panel/egg'
import { drawEggPane, drawStillEgg } from '../ui/panes/egg'
import { drawStars, drawStill } from '../ui/terminal/card-art'
import { drawEgg } from '../ui/terminal/egg'
import { drawHatching } from '../ui/terminal/hatching'

/** The large egg, or nothing where this session has none open. */
export async function renderEgg($: EngineInterface, e: RenderInput<'Pane'>): Promise<RenderElement | undefined> {
  const hatching = await currentHatching($)
  if (hatching === null) return undefined
  const { placement, bodyColumns, scroll } = e.props
  const { phase, isFirst } = hatching
  const words = await loadWords($)
  const creature = phase === 'shown' && hatching.creature !== undefined ? CREATURES[hatching.creature] : undefined
  const open = () => clickEgg($)
  const art =
    e.surface === 'vscode' || e.surface === 'desktop'
      ? drawHatchingPicture($.ui.resolve(e), { hatching, words, columns: bodyColumns, open, isButton: e.surface === 'desktop' })
      : e.surface === 'terminal'
        ? drawHatching($.ui.resolve(e), hatching, words, { columns: bodyColumns, rows: scroll.bodyRows })
        : drawStillEgg($.ui.resolve(e), { creature, words, egg: drawEgg($.ui.resolve(e), 'large'), portrait: drawStill($.ui.resolve(e)), stars: drawStars($.ui.resolve(e)) })
  return drawEggPane($.ui.resolve(e), {
    art,
    phase,
    isFirst,
    words,
    columns: bodyColumns,
    rows: placement === 'full' ? scroll.bodyRows : undefined,
    open,
    choose: async () => {
      await closeEgg($)
      if (creature !== undefined) await choosePet($, creature.id)
    },
    stats: async () => {
      await closeEgg($)
      if (creature !== undefined) await openCard($, creature)
    },
    close: () => closeEgg($),
  })
}
