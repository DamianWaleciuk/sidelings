import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { readBowl } from '../food/bowl'
import { currentPet } from '../pet/collection'
import { isAway } from '../pet/growth/growth'
import { currentAct, moodToShow } from '../pet/mood'
import { bubbleCuts, footerRows, isPetInPane, isSurveyOpen } from '../pet/place'
import { currentBubble } from '../pet/speech'
import { loadWords } from '../settings'
import { drawBesideBox, drawOnFloor, drawOverBox, marginIn } from '../ui/terminal/beside-prompt'
import type { BesideProps } from '../ui/terminal/beside-prompt'
import { sizeOf } from '../ui/terminal/standing-pet'
import { lifeOfPet } from './revival'

/** The pet beside the prompt, or nothing where it has no room or is elsewhere. */
export async function renderBeside($: EngineInterface, e: RenderInput<'BesidePrompt'>): Promise<RenderElement | undefined> {
  const pet = await currentPet($)
  const isNarrow = e.props.maxColumns < sizeOf(pet).columns
  if ((isNarrow && e.surface !== 'desktop') || (await isAway($))) return undefined

  const act = await currentAct($)
  const beside: BesideProps = {
    pet,
    act: { ...act, mood: moodToShow(act.mood, e.props.isWorking) },
    bubble: await currentBubble($),
    floatColumns: e.props.floatColumns,
    floatRows: e.props.floatRows,
  }
  if (e.surface === 'desktop') {
    const elements = $.ui.resolve(e)
    return isNarrow ? drawOverBox(elements, { ...beside, ...lifeOfPet() }) : drawBesideBox(elements, { ...beside, maxColumns: e.props.maxColumns, ...lifeOfPet() })
  }
  if (e.surface !== 'terminal' || (await isPetInPane($)) || (await isSurveyOpen($))) return undefined
  return drawOnFloor($.ui.resolve(e), { ...beside, margin: marginIn(pet, e.props.maxColumns), bowl: await readBowl($), words: await loadWords($), footerRows: await footerRows($), windowRows: e.viewport?.rows, cuts: await bubbleCuts($) })
}
