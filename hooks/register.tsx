import type { EngineInterface, Register, RenderElement, RenderInput } from 'claude-code'

import { ARGUMENTS, choosePet, feed, hidePet, openCard, openMenu, openPets, openSettings, punish, readProfile, readStats, runCommand, runGender, runLanguage } from '../src/command'
import { readBowl } from '../src/food/bowl'
import { createWatcher } from '../src/pet/awareness/watcher'
import { beatIn, followBeat } from '../src/pet/beat'
import { petIt } from '../src/pet/clicking'
import { currentPet, loadOwned, meetAll } from '../src/pet/collection'
import { celebrate, currentAct, goToBed, noteTurn, react, rest, wakeUp } from '../src/pet/mood'
import { moodAbout } from '../src/pet/nature'
import { bubbleCuts, footerRows, isPetInPane, noteCuts, movePet, movePetAfterDrawing, countAgents, noteAgentRow, noteStatusLine } from '../src/pet/place'
import { isQueued } from '../src/pet/queue'
import { currentBubble, hush, notePerson, say } from '../src/pet/speech'
import { askedToClear, pressClear } from '../src/profile/clearing'
import { logMessage, logTurn } from '../src/profile/log'
import { loadSettings, loadWords } from '../src/settings'
import { drawPetBand } from '../src/ui/panel/band'
import { drawCardPictures, drawStarsPicture, drawStatsPicture, drawStillPicture } from '../src/ui/panel/card-art'
import { drawFeedCards } from '../src/ui/panel/feed'
import { REDRAW_MS, createStroll } from '../src/ui/panel/stroll'
import { CARD_PANE, drawCard, spacingIn } from '../src/ui/panes/card'
import { FEED_PANE, drawFeedPane } from '../src/ui/panes/feed'
import type { FeedActions } from '../src/ui/panes/feed'
import { PETS_PANE, drawPetsPane } from '../src/ui/panes/pets'
import { PROFILE_PANE, drawProfile } from '../src/ui/panes/profile'
import { SETTINGS_PANE, drawSettingsPane } from '../src/ui/panes/settings'
import { PANEL_SPACING } from '../src/ui/styles/panel'
import { PANE_ROWS, PROFILE } from '../src/ui/styles/panes'
import { PROMPT_COLUMNS } from '../src/ui/styles/terminal'
import { drawBesideBox, drawOnFloor, marginIn } from '../src/ui/terminal/beside-prompt'
import type { BesideProps } from '../src/ui/terminal/beside-prompt'
import { drawCardArt, drawStars, drawStats, drawStill } from '../src/ui/terminal/card-art'
import { parseMessage } from '../src/ui/terminal/messages'
import { drawOverPane } from '../src/ui/terminal/over-pane'
import { drawQueued } from '../src/ui/terminal/queued'
import { sizeOf } from '../src/ui/terminal/standing-pet'
import type { Mood } from '../types'

/** How long the way back stays on the screen after the pet was hidden. */
const HIDDEN_MS = 12_000
/** Prompts that come from the person; the others, such as those on a schedule, come also with nobody there. */
const PERSONAL: readonly string[] = ['composer', 'bridge', 'sdk']

/** What a button does, as something the person has done. */
const byPerson =
  <T,>(act: () => T) =>
  (): T => {
    notePerson()
    return act()
  }

/** A pet with nothing else to do works along while Claude does. */
const moodToShow = (mood: Mood, isWorking: boolean): Mood => (isWorking && (mood === 'idle' || mood === 'bored' || mood === 'sleep') ? 'work' : mood)

/** Puts the pet on top of a pane that stands above the terminal's prompt, where it would cover the pet. */
async function withPet($: EngineInterface, e: RenderInput<'Pane'>, rows: number, content: RenderElement): Promise<RenderElement> {
  if (e.surface !== 'terminal' || (await loadSettings($)).isHidden) return content
  const isAbovePrompt = e.props.placement === 'inline'
  await movePetAfterDrawing($, isAbovePrompt)
  if (!isAbovePrompt) return content
  const { bodyColumns, scroll } = e.props
  return drawOverPane($.ui.resolve(e), content, { pet: await currentPet($), act: await currentAct($), bubble: await currentBubble($), bodyColumns, rows, scroll })
}

/** Puts the pet back beside the prompt once no pane is left. */
async function returnPet($: EngineInterface): Promise<void> {
  if (!(await $.ui.panes()).some(({ isPlaced }) => isPlaced)) await movePet($, false)
}

/** The id of the pet out as a turn ends, or none where it is hidden or cannot be told: that loses its time, not the turn. */
async function petOut($: EngineInterface): Promise<string | undefined> {
  try {
    return (await loadSettings($)).isHidden ? undefined : (await currentPet($)).id
  } catch {
    return undefined
  }
}

async function closePane($: EngineInterface, id: string): Promise<void> {
  await $.ui.close({ id })
  await returnPet($)
}

export const register: Register = on => {
  const watcher = createWatcher()
  const stroll = createStroll()

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'sidelings', description: 'Your pet: feed it tokens and it comments on your work, animations', argumentHint: ARGUMENTS })
    await movePet($, false)
    await meetAll($)
    await countAgents($)
    await rest($)
    await say($, 'hello')
    return next(e)
  })

  on('command.run', { command: 'sidelings' }, async ($, e) => {
    notePerson()
    return { text: await runCommand($, e.args.trim()) }
  })

  on('prompt.submit', async ($, e, next) => {
    if (PERSONAL.includes(e.origin.kind)) notePerson()
    if (e.command === undefined && e.isMeta !== true) {
      if (PERSONAL.includes(e.origin.kind)) await logMessage($)
      const hour = new Date(await $.clock.now()).getHours()
      const about = watcher.sawPrompt(e.text, hour)
      const felt = moodAbout((await currentPet($)).nature, about?.topic)
      if (felt) await react($, felt)
      await say($, undefined, { about, seen: { moment: 'prompt', work: watcher.work() } })
    }
    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) await noteTurn($, true)
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    if (ran.deny !== undefined) return ran

    const isError = ran.isError === true
    const about = watcher.sawTool({
      command: e.tool === 'Bash' || e.tool === 'PowerShell' ? e.command : undefined,
      file: e.tool === 'Edit' || e.tool === 'Write' ? e.file_path : undefined,
      isError,
    })
    const felt = isError ? 'sad' : moodAbout((await currentPet($)).nature, about?.topic)
    if (felt) await react($, felt)
    if (isError || about !== undefined) {
      await say($, isError ? 'error' : undefined, { about, seen: { moment: isError ? 'error' : 'step', work: watcher.work() } })
    }
    return ran
  })

  on('turn.complete', async ($, e, next) => {
    const isMain = e.agentId === undefined
    if (isMain) await logTurn($, { ms: e.durationMs, pet: await petOut($) })
    if (isMain) await noteTurn($, false)
    if (isMain && e.reason === 'answer') {
      const about = watcher.sawTurnEnd(e.durationMs, e.answer)
      await celebrate($, e.durationMs, moodAbout((await currentPet($)).nature, about?.topic))
      await say($, 'done', { about, seen: { moment: 'done', work: watcher.work() } })
    }
    const done = await next(e)
    // After the others, as the status of the agent may not be final before.
    if (!isMain) await countAgents($)
    return done
  })

  on('ui.message', async ($, e, next) => {
    const message = parseMessage(e.data)
    if (message !== undefined && message.type !== 'cuts') notePerson()
    if (message?.type === 'close') await hush($, message.id)
    if (message?.type === 'pet') await petIt($)
    if (message?.type === 'back') await react($, 'happy')
    if (message?.type === 'cuts') await noteCuts($, message.cuts)
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: FEED_PANE }, async ($, e) => {
    const pet = await currentPet($)
    const bowl = await readBowl($)
    const words = await loadWords($)
    const actions: FeedActions = {
      feed: tokens => feed($, tokens),
      take: tokens => punish($, tokens),
      close: () => closePane($, FEED_PANE),
    }
    if (e.surface === 'vscode') return drawFeedCards($.ui.resolve(e), pet, bowl, words, actions)
    return withPet($, e, PANE_ROWS.feed, drawFeedPane($.ui.resolve(e), pet, bowl, words, actions))
  })

  on('ui.render', { component: 'Pane', requestId: SETTINGS_PANE }, async ($, e) => {
    const settings = drawSettingsPane($.ui.resolve(e), {
      words: await loadWords($),
      gender: (await loadSettings($)).gender,
      stats: await readStats($),
      clearing: await askedToClear($),
      address: gender => runGender($, gender),
      speak: code => runLanguage($, code),
      clear: what => pressClear($, what),
      feed: () => openMenu($),
      close: () => closePane($, SETTINGS_PANE),
    })
    return withPet($, e, PANE_ROWS.settings, settings)
  })

  on('ui.render', { component: 'Pane', requestId: CARD_PANE }, async ($, e) => {
    const { placement, bodyColumns, scroll } = e.props
    // The card has the pet on it, so the one it would cover beside the prompt goes.
    if (e.surface === 'terminal') await movePetAfterDrawing($, placement === 'inline')
    const act = await currentAct($)
    const pet = await currentPet($)
    return drawCard($.ui.resolve(e), {
      pet,
      words: await loadWords($),
      since: (await loadOwned($)).find(({ creature }) => creature.id === pet.id)?.since,
      art: e.surface === 'vscode' ? drawCardPictures($.ui.resolve(e), pet, act) : drawCardArt($.ui.resolve(e), pet, act),
      columns: bodyColumns,
      rows: placement === 'full' ? scroll.bodyRows : undefined,
      limit: e.surface === 'vscode' ? undefined : scroll.bodyRows,
      spacing: e.surface === 'vscode' ? PANEL_SPACING : spacingIn(scroll.bodyRows),
      feed: async () => {
        await closePane($, CARD_PANE)
        await openMenu($)
      },
      close: () => closePane($, CARD_PANE),
    })
  })

  on('ui.render', { component: 'Pane', requestId: PETS_PANE }, async ($, e) => {
    const { placement, bodyColumns, scroll } = e.props
    const { isHidden } = await loadSettings($)
    const words = await loadWords($)
    const pick = async (change: Promise<void>) => {
      await change
      await closePane($, PETS_PANE)
    }
    const pets = drawPetsPane($.ui.resolve(e), {
      owned: await loadOwned($),
      words,
      chosen: isHidden ? undefined : (await currentPet($)).id,
      portrait: e.surface === 'vscode' ? drawStillPicture($.ui.resolve(e)) : drawStill($.ui.resolve(e)),
      stars: e.surface === 'vscode' ? drawStarsPicture($.ui.resolve(e)) : drawStars($.ui.resolve(e)),
      stats: colour => (e.surface === 'vscode' ? drawStatsPicture($.ui.resolve(e), colour) : drawStats($.ui.resolve(e), colour)),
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
  })

  on('ui.render', { component: 'Pane', requestId: PROFILE_PANE }, async ($, e) => {
    const { placement, bodyColumns, scroll } = e.props
    // As on the card of the pet, the one it would cover beside the prompt goes.
    if (e.surface === 'terminal') await movePetAfterDrawing($, placement === 'inline')
    const act = await currentAct($)
    const pet = await currentPet($)
    return drawProfile($.ui.resolve(e), {
      words: await loadWords($),
      details: await readProfile($),
      colour: pet.palette.O,
      art: e.surface === 'vscode' ? drawCardPictures($.ui.resolve(e), pet, act) : drawCardArt($.ui.resolve(e), pet, act),
      columns: bodyColumns,
      // The panel is as high as what is on it, and scrolls.
      rows: placement === 'full' && e.surface !== 'vscode' ? scroll.bodyRows : undefined,
      limit: e.surface === 'vscode' ? undefined : scroll.bodyRows,
      spacing: e.surface === 'vscode' ? PANEL_SPACING : PROFILE.spacing,
      settings: async () => {
        await closePane($, PROFILE_PANE)
        await openSettings($)
      },
      close: () => closePane($, PROFILE_PANE),
    })
  })

  // Closed by the person; what the mod closes itself, its own hooks do not hear.
  on('ui.close', async ($, e, next) => {
    const closed = await next(e)
    await returnPet($)
    return closed
  })

  // VS Code has no room beside the prompt; the terminal and the desktop app do.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'vscode' || e.props.hasSurvey || e.props.isCollapsed || (await loadSettings($)).isHidden) return next(e)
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
        feed: byPerson(() => openMenu($)),
        stats: byPerson(() => openCard($)),
        pets: byPerson(() => openPets($)),
        pet: () => petIt($),
        sleep: byPerson(() => goToBed($)),
        wake: byPerson(() => wakeUp($)),
        settings: byPerson(() => openSettings($)),
        hush: byPerson(() => hush($, bubble?.id)),
      },
    })
    beatIn($, stroll.isGoing() ? REDRAW_MS : undefined)
    return band
  })

  // Only looked at, to know where the prompt's lower line is.
  on('ui.render', { component: 'StatusLine' }, async ($, e, next) => {
    await noteStatusLine($, e.props.text)
    return next(e)
  })

  // Likewise: the rows the list of agents takes under the prompt.
  on('ui.render', { component: 'AgentRow', surface: 'terminal' }, async ($, e, next) => {
    noteAgentRow($)
    return next(e)
  })

  // The terminal draws prompts that wait at full width, over the pet and its bubble.
  on('ui.render', { component: 'UserMessage', surface: 'terminal' }, async ($, e, next) => {
    const { origin, isExpanded, text } = e.props
    if (origin.kind !== 'composer' || isExpanded) return next(e)
    // Where there is no pet beside the prompt there is nothing to make room for.
    if (e.viewport?.isFullscreen !== true || e.viewport.columns - PROMPT_COLUMNS < sizeOf(await currentPet($)).columns) return next(e)
    if ((await loadSettings($)).isHidden || !(await isQueued($, e.requestId))) return next(e)
    return drawQueued($.ui.resolve(e), text)
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const pet = await currentPet($)
    if (e.props.maxColumns < sizeOf(pet).columns || (await loadSettings($)).isHidden) return next(e)

    const act = await currentAct($)
    const beside: BesideProps = {
      pet,
      act: { ...act, mood: moodToShow(act.mood, e.props.isWorking) },
      bubble: await currentBubble($),
      floatColumns: e.props.floatColumns,
      floatRows: e.props.floatRows,
    }
    if (e.surface === 'desktop') return drawBesideBox($.ui.resolve(e), beside)
    if (e.surface !== 'terminal' || (await isPetInPane($))) return next(e)
    return drawOnFloor($.ui.resolve(e), { ...beside, margin: marginIn(pet, e.props.maxColumns), bowl: await readBowl($), words: await loadWords($), footerRows: await footerRows($), windowRows: e.viewport?.rows, cuts: await bubbleCuts($) })
  })
}
