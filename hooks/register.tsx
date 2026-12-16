import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer } from 'claude-code'

import { CELL_HEIGHT, CELL_WIDTH } from '../src/core/paint'
import rabbit from '../src/creatures/rabbit'
import type { PetProps } from '../src/ui/Pet'
import type { Act, Mood } from '../types'

const REACTION_MS = 4_000
const SLEEP_AFTER_MS = 3 * 60_000
/** The one pet there is, until pets can be collected. */
const PET = rabbit
const COLUMNS = PET.width / CELL_WIDTH
const ROWS = PET.height / CELL_HEIGHT
const MOODS: readonly Mood[] = ['idle', 'work', 'happy', 'sad', 'sleep']

const act = atom({ plugin: 'sidelings', key: 'act' } as const, { mood: 'idle', id: 0 } as Act)

const isMood = (text: string): text is Mood => (MOODS as readonly string[]).includes(text)

let settling: Timer | undefined

async function show($: EngineInterface, mood: Mood): Promise<void> {
  await update($, act, now => ({ mood, id: now.id + 1 }))
}

/** Back to idling, and off to sleep when nothing happens for a while. */
async function rest($: EngineInterface): Promise<void> {
  settling?.cancel()
  await show($, 'idle')
  settling = $.clock.after(SLEEP_AFTER_MS, () => void show($, 'sleep'))
}

async function react($: EngineInterface, mood: Mood): Promise<void> {
  settling?.cancel()
  await show($, mood)
  settling = $.clock.after(REACTION_MS, () => void rest($))
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'sidelings',
      description: 'Preview a pet animation',
      argumentHint: `[${MOODS.join(' | ')}]`,
    })
    await rest($)
    return next(e)
  })

  on('command.run', { command: 'sidelings' }, async ($, e) => {
    const mood = e.args.trim()
    if (!isMood(mood)) return { text: `Usage: /sidelings ${MOODS.join(' | ')}` }
    await react($, mood)
    return { text: `Playing: ${mood}` }
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) await rest($)
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    if (ran.deny === undefined && ran.isError === true) await react($, 'sad')
    return ran
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined && e.reason === 'answer') await react($, 'happy')
    return next(e)
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const elements = $.ui.resolve(e)
    if (!('Client' in elements) || e.props.maxColumns < COLUMNS) return next(e)

    const { mood, id } = await read($, act)
    const isResting = mood === 'idle' || mood === 'sleep'
    const shown: PetProps = { creature: PET.id, mood: isResting && e.props.isWorking ? 'work' : mood, id }
    const { Box, Client } = elements

    // A cell taller than the prompt is cut, so the pet floats up from a one-row cell.
    return (
      <Box width={COLUMNS} height={1}>
        <Box position="absolute" bottom={0} left={0}>
          <Client key="pet" module="../src/ui/Pet.tsx" props={shown} width={COLUMNS} height={ROWS} />
        </Box>
      </Box>
    )
  })
}
