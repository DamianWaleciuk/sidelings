import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { currentPet } from '../pet/collection'
import { isAway } from '../pet/growth/growth'
import { isQueued } from '../pet/queue'
import { PROMPT_COLUMNS } from '../ui/styles/terminal'
import { drawQueued } from '../ui/terminal/queued'
import { sizeOf } from '../ui/terminal/standing-pet'

/** A prompt that waits: the terminal draws it at full width, over the pet and its bubble. Nothing where there is no pet to make room for. */
export async function renderQueued($: EngineInterface, e: RenderInput<'UserMessage'>): Promise<RenderElement | undefined> {
  const { origin, isExpanded, text } = e.props
  if (e.surface !== 'terminal' || origin.kind !== 'composer' || isExpanded) return undefined
  // Where there is no pet beside the prompt there is nothing to make room for.
  if (e.viewport?.isFullscreen !== true || e.viewport.columns - PROMPT_COLUMNS < sizeOf(await currentPet($)).columns) return undefined
  if ((await isAway($)) || !(await isQueued($, e.requestId))) return undefined
  return drawQueued($.ui.resolve(e), text)
}
