import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { feed, punish } from '../actions/feeding'
import { closePane } from '../actions/panes'
import { readBowl } from '../food/bowl'
import { currentPet } from '../pet/collection'
import { loadWords } from '../settings'
import { drawFeedCards } from '../ui/panel/feed'
import { FEED_PANE, drawFeedPane } from '../ui/panes/feed'
import type { FeedActions } from '../ui/panes/feed'
import { PANE_ROWS } from '../ui/styles/panes'
import { withPet } from './over-pane'

/** The menu. In VS Code and the desktop app its foods are pictures. */
export async function renderMenu($: EngineInterface, e: RenderInput<'Pane'>): Promise<RenderElement> {
  const pet = await currentPet($)
  const bowl = await readBowl($)
  const words = await loadWords($)
  const actions: FeedActions = {
    feed: tokens => feed($, tokens),
    take: tokens => punish($, tokens),
    close: () => closePane($, FEED_PANE),
  }
  if (e.surface === 'vscode' || e.surface === 'desktop') return drawFeedCards($.ui.resolve(e), pet, bowl, words, actions)
  return withPet($, e, PANE_ROWS.feed, drawFeedPane($.ui.resolve(e), pet, bowl, words, actions))
}
