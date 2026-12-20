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
import { loadSettings, loadWords, saveSettings } from '../settings'
import { drawEmptyBand, drawFoldedBand, drawPetBand } from '../ui/panel/band'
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
  if (e.surface !== 'vscode' || e.props.hasSurvey || e.props.isCollapsed) return undefined
  const { isHidden, isFolded } = await loadSettings($)
  if (isHidden) return undefined
  const pages = {
    pets: byPerson(() => openPets($)),
    profile: byPerson(() => openProfile($)),
    settings: byPerson(() => openSettings($)),
    fold: byPerson(() => saveSettings($, { isFolded: !isFolded })),
  }
  const elements = $.ui.resolve(e)
  const words = await loadWords($)
  const isEggOnly = await hasNoPet($)
  const bubble = isEggOnly ? null : await currentBubble($)
  const actions = { ...pages, hush: byPerson(() => hush($, bubble?.id)) }
  if (isEggOnly) return isFolded ? drawFoldedBand(elements, { words, actions }) : drawEmptyBand(elements, words, pages)
  const pet = await currentPet($)
  const bowl = await readBowl($)
  // Nothing moves in it, so it follows no beat and asks for none.
  if (isFolded) {
    beatIn($, undefined)
    return drawFoldedBand(elements, { out: { pet, bubble, bowl }, words, actions })
  }
  const act = await currentAct($)
  await followBeat($)
  const now = await $.clock.now()
  const band = drawPetBand(elements, {
    pet,
    act: { ...act, mood: moodToShow(act.mood, e.props.isWorking) },
    bubble,
    bowl,
    words,
    columns: e.props.bodyColumns,
    stroll,
    now,
    actions: {
      ...actions,
      feed: byPerson(() => openMenu($)),
      stats: byPerson(() => openCard($)),
      pet: () => petIt($),
      sleep: byPerson(() => goToBed($)),
      wake: byPerson(() => wakeUp($)),
    },
  })
  beatIn($, stroll.redrawIn(now))
  return band
}
