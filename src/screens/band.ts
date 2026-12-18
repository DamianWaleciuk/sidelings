import type { EngineInterface, RenderElement, RenderInput } from 'claude-code'

import { openCard, openMenu, openPets, openProfile, openSettings } from '../actions/panes'
import { readBowl } from '../food/bowl'
import { beatIn, followBeat } from '../pet/beat'
import { petIt } from '../pet/clicking'
import { currentPet } from '../pet/collection'
import { hasNoPet } from '../pet/growth/growth'
import { currentAct, goToBed, moodToShow, wakeUp } from '../pet/mood'
import { noteSurvey } from '../pet/place'
import { currentBubble, hush, notePerson } from '../pet/speech'
import { loadSettings, loadWords } from '../settings'
import { drawEmptyBand, drawPetBand } from '../ui/panel/band'
import { REDRAW_MS } from '../ui/panel/stroll'
import type { Stroll } from '../ui/panel/stroll'

/** What a button does, as something the person has done. */
const byPerson =
  <T,>(act: () => T) =>
  (): T => {
    notePerson()
    return act()
  }

/** The band over the prompt of VS Code, which has no room beside it. */
export async function renderBand($: EngineInterface, e: RenderInput<'AbovePrompt'>, stroll: Stroll): Promise<RenderElement | undefined> {
  if (e.surface === 'terminal') await noteSurvey($, e.props.hasSurvey)
  if (e.surface !== 'vscode' || e.props.hasSurvey || e.props.isCollapsed || (await loadSettings($)).isHidden) return undefined
  const pages = {
    pets: byPerson(() => openPets($)),
    profile: byPerson(() => openProfile($)),
    settings: byPerson(() => openSettings($)),
  }
  if (await hasNoPet($)) return drawEmptyBand($.ui.resolve(e), await loadWords($), pages)
  const act = await currentAct($)
  const bubble = await currentBubble($)
  await followBeat($)
  const band = drawPetBand($.ui.resolve(e), {
    pet: await currentPet($),
    act: { ...act, mood: moodToShow(act.mood, e.props.isWorking) },
    bubble,
    bowl: await readBowl($),
    words: await loadWords($),
    columns: e.props.bodyColumns,
    stroll,
    now: await $.clock.now(),
    actions: {
      ...pages,
      feed: byPerson(() => openMenu($)),
      stats: byPerson(() => openCard($)),
      pet: () => petIt($),
      sleep: byPerson(() => goToBed($)),
      wake: byPerson(() => wakeUp($)),
      hush: byPerson(() => hush($, bubble?.id)),
    },
  })
  beatIn($, stroll.isGoing() ? REDRAW_MS : undefined)
  return band
}
