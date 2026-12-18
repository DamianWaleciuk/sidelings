import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { currentPet } from '../pet/collection'
import { isAway } from '../pet/growth/growth'
import { currentAct } from '../pet/mood'
import { movePetAfterDrawing } from '../pet/place'
import { currentBubble } from '../pet/speech'
import { drawOverPane } from '../ui/terminal/over-pane'

/** Puts the pet on top of a pane that stands above the terminal's prompt, where it would cover the pet. */
export async function withPet($: EngineInterface, e: RenderInput<'Pane'>, rows: number, content: RenderElement): Promise<RenderElement> {
  if (e.surface !== 'terminal' || (await isAway($))) return content
  const isAbovePrompt = e.props.placement === 'inline'
  await movePetAfterDrawing($, isAbovePrompt)
  if (!isAbovePrompt) return content
  const { bodyColumns, scroll } = e.props
  return drawOverPane($.ui.resolve(e), content, { pet: await currentPet($), act: await currentAct($), bubble: await currentBubble($), bodyColumns, rows, scroll })
}
