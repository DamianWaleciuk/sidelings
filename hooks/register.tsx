import type { Register } from 'claude-code'

import { PET } from '../src/creatures/current'
import { CELL_HEIGHT, CELL_WIDTH } from '../src/creatures/model/paint'
import { currentAct, react, rest } from '../src/mood/mood'
import type { PetProps } from '../src/mood/Pet'
import { parseMessage } from '../src/shared/messages'
import type { BubbleProps } from '../src/speech/Bubble'
import { layoutBubble } from '../src/speech/bubble-layout'
import { currentBubble, hush, say } from '../src/speech/speech'
import { ARGUMENTS, runCommand } from './command'

const COLUMNS = PET.width / CELL_WIDTH
const ROWS = PET.height / CELL_HEIGHT

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'sidelings', description: 'Your pet: language, bubbles, animations', argumentHint: ARGUMENTS })
    await rest($)
    await say($, 'hello')
    return next(e)
  })

  on('command.run', { command: 'sidelings' }, async ($, e) => ({ text: await runCommand($, e.args.trim()) }))

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) await rest($)
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    if (ran.deny === undefined && ran.isError === true) {
      await react($, 'sad')
      await say($, 'error')
    }
    return ran
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined && e.reason === 'answer') {
      await react($, 'happy')
      await say($, 'done')
    }
    return next(e)
  })

  on('ui.message', async ($, e, next) => {
    const message = parseMessage(e.data)
    if (message?.type === 'close') await hush($, message.id)
    if (message?.type === 'pet') {
      await react($, 'happy')
      await say($, 'pet', { isAsked: true })
    }
    return next(e)
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const elements = $.ui.resolve(e)
    if (!('Client' in elements) || e.props.maxColumns < COLUMNS) return next(e)

    const { Box, Client } = elements
    const { mood, id } = await currentAct($)
    const isResting = mood === 'idle' || mood === 'sleep'
    const pet: PetProps = { creature: PET.id, mood: isResting && e.props.isWorking ? 'work' : mood, id }

    const open = await currentBubble($)
    const room = { columns: e.props.floatColumns, rows: e.props.floatRows - ROWS }
    const layout = open === null ? undefined : layoutBubble(open.text, room)
    const { O: outline, P: accent } = PET.palette
    const speech: BubbleProps | undefined =
      open !== null && layout !== undefined ? { ...layout, id: open.id, tipRight: COLUMNS / 2, outline, accent } : undefined

    // A cell taller than the prompt is cut, so the pet and its bubble float up from a one-row cell.
    return (
      <Box width={COLUMNS} height={1}>
        <Box position="absolute" bottom={0} left={0}>
          <Client key="pet" module="../src/mood/Pet.tsx" props={pet} width={COLUMNS} height={ROWS} />
        </Box>
        {speech && (
          <Box position="absolute" bottom={ROWS} right={0}>
            <Client key="bubble" module="../src/speech/Bubble.tsx" props={speech} width={speech.width} />
          </Box>
        )}
      </Box>
    )
  })
}
