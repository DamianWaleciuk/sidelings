import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { currentPet } from '../pet/collection'
import { isAway } from '../pet/growth/growth'
import { currentAct } from '../pet/mood'
import { footerRows, isPetInPane, isSurveyOpen } from '../pet/place'
import { currentBubble } from '../pet/speech'
import { PROMPT_COLUMNS } from '../ui/styles/terminal'
import { marginIn } from '../ui/terminal/beside-prompt'
import { drawOverReach } from '../ui/terminal/over-reach'
import { sizeOf } from '../ui/terminal/standing-pet'

/** The rest of a burst, under the window: what floats beside the prompt is cut a third of the window up. */
export async function renderUnder($: EngineInterface, e: RenderInput<'Underlay'>): Promise<RenderElement | undefined> {
  if (e.surface !== 'terminal') return undefined
  const pet = await currentPet($)
  const maxColumns = e.props.columns - PROMPT_COLUMNS
  if (maxColumns < sizeOf(pet).columns || (await isAway($)) || (await isPetInPane($)) || (await isSurveyOpen($))) return undefined
  const sky = { pet, act: await currentAct($), bubble: await currentBubble($), margin: marginIn(pet, maxColumns), footerRows: await footerRows($), windowRows: e.props.rows }
  return drawOverReach($.ui.resolve(e), sky)
}
