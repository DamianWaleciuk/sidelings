import type { EngineInterface, Register } from 'claude-code'

import { afterEgg, clickEgg, endEgg } from '../src/actions/egg'
import { returnPet } from '../src/actions/panes'
import { ARGUMENTS, runCommand } from '../src/command'
import { createWatcher } from '../src/pet/awareness/watcher'
import { petIt } from '../src/pet/clicking'
import { currentPet } from '../src/pet/collection'
import { beginGrowth, hasNoPet, isAway } from '../src/pet/growth/growth'
import { expOfTurn } from '../src/pet/growth/level'
import { celebrate, grow, growByRemark, noteTurn, react, rest } from '../src/pet/mood'
import { moodAbout } from '../src/pet/nature'
import { countAgents, movePet, noteAgentRow, noteCuts, noteStatusLine } from '../src/pet/place'
import { hush, notePerson, say } from '../src/pet/speech'
import { logMessage, logTurn } from '../src/profile/log'
import { renderBand } from '../src/screens/band'
import { renderBeside } from '../src/screens/beside'
import { renderCard } from '../src/screens/card'
import { renderEgg } from '../src/screens/egg'
import { renderMenu } from '../src/screens/feed'
import { renderPets } from '../src/screens/pets'
import { renderProfile } from '../src/screens/profile'
import { renderQueued } from '../src/screens/queued'
import { notePetFault } from '../src/screens/revival'
import { renderSettings } from '../src/screens/settings'
import { renderUnder } from '../src/screens/under'
import { loadSettings, loadWords } from '../src/settings'
import { createStroll } from '../src/ui/panel/stroll'
import { CARD_PANE } from '../src/ui/panes/card'
import { EGG_PANE } from '../src/ui/panes/egg'
import { FEED_PANE } from '../src/ui/panes/feed'
import { PETS_PANE } from '../src/ui/panes/pets'
import { PROFILE_PANE } from '../src/ui/panes/profile'
import { SETTINGS_PANE } from '../src/ui/panes/settings'
import { parseMessage } from '../src/ui/terminal/messages'

/** How long it is told where the egg is, to somebody with no pet. */
const EGG_TOLD_MS = 12_000
/** Prompts that come from the person; the others, such as those on a schedule, come also with nobody there. */
const PERSONAL: readonly string[] = ['composer', 'bridge', 'sdk']

/** The id of the pet out as a turn ends, or none where there is none or it cannot be told: that loses its time, not the turn. */
async function petOut($: EngineInterface): Promise<string | undefined> {
  try {
    return (await isAway($)) ? undefined : (await currentPet($)).id
  } catch {
    return undefined
  }
}

export const register: Register = on => {
  const watcher = createWatcher()
  const stroll = createStroll()

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'sidelings', description: 'Your pet: feed it tokens and it comments on your work, animations', argumentHint: ARGUMENTS })
    await movePet($, false)
    // Without it everything goes on, but for EXP.
    await beginGrowth($).catch(() => undefined)
    await countAgents($)
    await rest($)
    await say($, 'hello')
    if ((await hasNoPet($)) && !(await loadSettings($)).isHidden) $.ui.toast((await loadWords($)).eggFirst, { timeoutMs: EGG_TOLD_MS })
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
      await say($, undefined, { about, seen: { moment: 'prompt', work: watcher.work() }, paid: () => growByRemark($) })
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
      await say($, isError ? 'error' : undefined, { about, seen: { moment: isError ? 'error' : 'step', work: watcher.work() }, paid: () => growByRemark($) })
    }
    return ran
  })

  on('turn.complete', async ($, e, next) => {
    const isMain = e.agentId === undefined
    const pet = isMain ? await petOut($) : undefined
    if (isMain) await logTurn($, { ms: e.durationMs, pet })
    if (isMain) await noteTurn($, false)
    const about = isMain && e.reason === 'answer' ? watcher.sawTurnEnd(e.durationMs, e.answer) : undefined
    if (isMain && e.reason === 'answer') await celebrate($, e.durationMs, moodAbout((await currentPet($)).nature, about?.topic))
    // After that joy, so that it does not take the place of the one over a new level.
    if (pet !== undefined) await grow($, expOfTurn(e.durationMs))
    if (isMain && e.reason === 'answer') await say($, 'done', { about, seen: { moment: 'done', work: watcher.work() }, paid: () => growByRemark($) })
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
    if (message?.type === 'egg') await clickEgg($)
    if (message?.type === 'hatched') await endEgg($)
    if (message?.type === 'back') await react($, 'happy')
    if (message?.type === 'cuts') await noteCuts($, message.cuts)
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: FEED_PANE }, ($, e) => renderMenu($, e))
  on('ui.render', { component: 'Pane', requestId: SETTINGS_PANE }, ($, e) => renderSettings($, e))
  on('ui.render', { component: 'Pane', requestId: CARD_PANE }, ($, e) => renderCard($, e))
  on('ui.render', { component: 'Pane', requestId: PETS_PANE }, ($, e) => renderPets($, e))
  on('ui.render', { component: 'Pane', requestId: EGG_PANE }, async ($, e, next) => (await renderEgg($, e)) ?? next(e))
  on('ui.render', { component: 'Pane', requestId: PROFILE_PANE }, ($, e) => renderProfile($, e))

  // Closed by the person; what the mod closes itself, its own hooks do not hear.
  on('ui.close', async ($, e, next) => {
    const closed = await next(e)
    if (e.id === EGG_PANE) await afterEgg($)
    await returnPet($)
    return closed
  })

  // VS Code has no room beside the prompt; the terminal and the desktop app do.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => (await renderBand($, e, stroll)) ?? next(e))

  // The app gave up on the pet that moves; it draws again after this.
  on('ui.fault', { component: 'BesidePrompt', surface: 'desktop' }, async ($, e, next) => {
    notePetFault($, e.element)
    return next(e)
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
  on('ui.render', { component: 'UserMessage', surface: 'terminal' }, async ($, e, next) => (await renderQueued($, e)) ?? next(e))

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => (await renderBeside($, e)) ?? next(e))

  // What floats beside the prompt is cut a third of the window up; the burst goes on over that.
  on('ui.render', { component: 'Underlay', surface: 'terminal' }, async ($, e, next) => (await renderUnder($, e)) ?? next(e))
}
