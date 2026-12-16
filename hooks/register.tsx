import type { Register } from 'claude-code'

import { createWatcher } from '../src/awareness/watcher'
import { PET } from '../src/creatures/current'
import { CELL_HEIGHT, CELL_WIDTH } from '../src/creatures/model/paint'
import { readBowl } from '../src/food/bowl'
import { LAMPS, LAMP_PALETTE } from '../src/mood/lamp'
import { currentAct, goToBed, petIt, react, rest, wakeUp } from '../src/mood/mood'
import { createStroll } from '../src/mood/stroll'
import type { PetProps } from '../src/mood/Pet'
import { PERSONALITIES, personalityOf } from '../src/personalities'
import type { PersonalityName } from '../src/personalities'
import { loadSettings } from '../src/settings/settings'
import { parseMessage } from '../src/shared/messages'
import type { BubbleProps } from '../src/speech/Bubble'
import { layoutBubble } from '../src/speech/bubble-layout'
import { currentBubble, hush, say } from '../src/speech/speech'
import type { Mood } from '../types'
import { ARGUMENTS, feed, openMenu, openSettings, punish, readStats, runCommand, runPersonality } from './command'
import { FEED_PANE, drawFeedPane, drawGrid } from './feed-pane'
import { drawPetBand } from './pet-band'
import { SETTINGS_PANE, drawSettingsPane } from './settings-pane'

const COLUMNS = PET.width / CELL_WIDTH
const ROWS = PET.height / CELL_HEIGHT

/** A pet with nothing else to do works along while Claude does. */
const moodToShow = (mood: Mood, isWorking: boolean): Mood => (isWorking && (mood === 'idle' || mood === 'sleep') ? 'work' : mood)

export const register: Register = on => {
  const watcher = createWatcher()
  const stroll = createStroll()

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'sidelings', description: 'Your pet: feed it tokens and it comments on your work, animations', argumentHint: ARGUMENTS })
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

  on('ui.render', { component: 'Pane', requestId: FEED_PANE }, async ($, e) =>
    drawFeedPane($.ui.resolve(e), PET.id, await readBowl($), {
      feed: tokens => feed($, tokens),
      take: tokens => punish($, tokens),
      close: () => $.ui.close({ id: FEED_PANE }),
    }),
  )

  on('ui.render', { component: 'Pane', requestId: SETTINGS_PANE }, async ($, e) => {
    const { personality } = await loadSettings($)
    return drawSettingsPane($.ui.resolve(e), {
      pet: PET.id,
      character: personalityOf(personality, PET.personality).character,
      chosen: personality ?? PET.personality,
      names: Object.keys(PERSONALITIES) as PersonalityName[],
      stats: await readStats($),
      choose: text => runPersonality($, text.trim()),
      feed: () => openMenu($),
      close: () => $.ui.close({ id: SETTINGS_PANE }),
    })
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

    const { Box, Client } = elements
    const { mood, id } = await currentAct($)
    const pet: PetProps = { creature: PET.id, mood: moodToShow(mood, e.props.isWorking), id }

    const open = await currentBubble($)
    const room = { columns: e.props.floatColumns, rows: e.props.floatRows - ROWS }
    const layout = open === null ? undefined : layoutBubble(open.text, room)
    const { O: outline, P: accent } = PET.palette
    const speech: BubbleProps | undefined =
      open !== null && layout !== undefined ? { ...layout, id: open.id, tipRight: COLUMNS / 2, outline, accent } : undefined

    const lamp = LAMPS[mood]
    const lampColumns = (lamp?.[0]?.length ?? 0) / CELL_WIDTH
    const hasLampRoom = lamp !== undefined && lamp.length / CELL_HEIGHT <= room.rows

    // A cell taller than the prompt is cut, so the pet and its bubble float up from a one-row cell.
    return (
      <Box width={COLUMNS} height={1}>
        <Box position="absolute" bottom={0} left={0}>
          <Client key="pet" module="../src/mood/Pet.tsx" props={pet} width={COLUMNS} height={ROWS} />
        </Box>
        {lamp && hasLampRoom && (
          <Box position="absolute" bottom={ROWS} left={(COLUMNS - lampColumns) / 2}>
            {drawGrid(elements, lamp, LAMP_PALETTE)}
          </Box>
        )}
        {speech && (
          <Box position="absolute" bottom={ROWS} right={0}>
            <Client key="bubble" module="../src/speech/Bubble.tsx" props={speech} width={speech.width} />
          </Box>
        )}
      </Box>
    )
  })
}
