import type { EngineInterface, Register, RenderElement, RenderInput } from 'claude-code'

import { ARGUMENTS, feed, openMenu, openSettings, punish, readStats, runCommand, runPersonality } from '../src/command'
import { PET } from '../src/creatures/current'
import { readBowl } from '../src/food/bowl'
import { PERSONALITIES, personalityOf } from '../src/personalities'
import type { PersonalityName } from '../src/personalities'
import { createWatcher } from '../src/pet/awareness/watcher'
import { currentAct, goToBed, petIt, react, rest, wakeUp } from '../src/pet/mood'
import { isPetInPane, movePet, movePetAfterDrawing } from '../src/pet/place'
import { currentBubble, hush, say } from '../src/pet/speech'
import { loadSettings } from '../src/settings'
import { drawPetBand } from '../src/ui/panel/band'
import { drawFeedCards } from '../src/ui/panel/feed'
import { createStroll } from '../src/ui/panel/stroll'
import { FEED_PANE, FEED_ROWS, drawFeedPane } from '../src/ui/panes/feed'
import type { FeedActions } from '../src/ui/panes/feed'
import { SETTINGS_PANE, SETTINGS_ROWS, drawSettingsPane } from '../src/ui/panes/settings'
import { drawBesidePrompt } from '../src/ui/terminal/beside-prompt'
import { parseMessage } from '../src/ui/terminal/messages'
import { drawOverPane } from '../src/ui/terminal/over-pane'
import { COLUMNS } from '../src/ui/terminal/standing-pet'
import type { Mood } from '../types'

/** A pet with nothing else to do works along while Claude does. */
const moodToShow = (mood: Mood, isWorking: boolean): Mood => (isWorking && (mood === 'idle' || mood === 'sleep') ? 'work' : mood)

/** Puts the pet on top of a pane that stands above the terminal's prompt, where it would cover the pet. */
async function withPet($: EngineInterface, e: RenderInput<'Pane'>, rows: number, content: RenderElement): Promise<RenderElement> {
  if (e.surface !== 'terminal') return content
  const isAbovePrompt = e.props.placement === 'inline'
  await movePetAfterDrawing($, isAbovePrompt)
  if (!isAbovePrompt) return content
  const { bodyColumns, scroll } = e.props
  return drawOverPane($.ui.resolve(e), content, { act: await currentAct($), bubble: await currentBubble($), bodyColumns, rows, scroll })
}

/** Puts the pet back beside the prompt once no pane is left. */
async function returnPet($: EngineInterface): Promise<void> {
  if (!(await $.ui.panes()).some(({ isPlaced }) => isPlaced)) await movePet($, false)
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
    await rest($)
    await say($, 'hello')
    return next(e)
  })

  on('command.run', { command: 'sidelings' }, async ($, e) => ({ text: await runCommand($, e.args.trim()) }))

  on('prompt.submit', async ($, e, next) => {
    if (e.command === undefined && e.isMeta !== true) {
      const hour = new Date(await $.clock.now()).getHours()
      const about = watcher.sawPrompt(e.text, hour)
      await say($, undefined, { about, seen: { moment: 'prompt', work: watcher.work() } })
    }
    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) await rest($)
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
    if (isError) await react($, 'sad')
    if (isError || about !== undefined) {
      await say($, isError ? 'error' : undefined, { about, seen: { moment: isError ? 'error' : 'step', work: watcher.work() } })
    }
    return ran
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined && e.reason === 'answer') {
      await react($, 'happy')
      const about = watcher.sawTurnEnd(e.durationMs)
      await say($, 'done', { about, seen: { moment: 'done', work: watcher.work() } })
    }
    return next(e)
  })

  on('ui.message', async ($, e, next) => {
    const message = parseMessage(e.data)
    if (message?.type === 'close') await hush($, message.id)
    if (message?.type === 'pet') await petIt($)
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: FEED_PANE }, async ($, e) => {
    const bowl = await readBowl($)
    const actions: FeedActions = {
      feed: tokens => feed($, tokens),
      take: tokens => punish($, tokens),
      close: () => closePane($, FEED_PANE),
    }
    if (e.surface === 'vscode') return drawFeedCards($.ui.resolve(e), PET.id, bowl, actions)
    return withPet($, e, FEED_ROWS, drawFeedPane($.ui.resolve(e), PET.id, bowl, actions))
  })

  on('ui.render', { component: 'Pane', requestId: SETTINGS_PANE }, async ($, e) => {
    const { personality } = await loadSettings($)
    const settings = drawSettingsPane($.ui.resolve(e), {
      pet: PET.id,
      character: personalityOf(personality, PET.personality).character,
      chosen: personality ?? PET.personality,
      names: Object.keys(PERSONALITIES) as PersonalityName[],
      stats: await readStats($),
      choose: text => runPersonality($, text.trim()),
      feed: () => openMenu($),
      close: () => closePane($, SETTINGS_PANE),
    })
    return withPet($, e, SETTINGS_ROWS, settings)
  })

  // Closed by the person; what the mod closes itself, its own hooks do not hear.
  on('ui.close', async ($, e, next) => {
    const closed = await next(e)
    await returnPet($)
    return closed
  })

  // VS Code has no room beside the prompt; the terminal and the desktop app do.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'vscode' || e.props.hasSurvey || e.props.isCollapsed) return next(e)
    const { mood } = await currentAct($)
    return drawPetBand($.ui.resolve(e), {
      pet: PET,
      mood: moodToShow(mood, e.props.isWorking),
      bubble: await currentBubble($),
      bowl: await readBowl($),
      columns: e.props.bodyColumns,
      stroll,
      now: await $.clock.now(),
      actions: {
        feed: () => openMenu($),
        pet: () => petIt($),
        sleep: () => goToBed($),
        wake: () => wakeUp($),
        settings: () => openSettings($),
        hush: () => hush($),
      },
    })
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const elements = $.ui.resolve(e)
    if (!('Client' in elements) || e.props.maxColumns < COLUMNS) return next(e)
    if (e.surface === 'terminal' && (await isPetInPane($))) return next(e)

    const { mood, id } = await currentAct($)
    return drawBesidePrompt(elements, {
      act: { mood: moodToShow(mood, e.props.isWorking), id },
      bubble: await currentBubble($),
      floatColumns: e.props.floatColumns,
      floatRows: e.props.floatRows,
    })
  })
}
