import type { Elements, RenderElement } from 'claude-code'

import type { Hatching } from '../../../types'
import type { Creature } from '../../creatures/model/creature'
import { petName } from '../../words'
import type { Wording } from '../../words'
import { eggStyles } from '../styles/panes'
import { LOOKS } from '../styles/theme'

export const EGG_PANE = 'egg'

type Parts = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button'>

export type EggProps = {
  /** The egg, its animation or who came out of it, as the surface can. */
  art: RenderElement
  phase: Hatching['phase']
  /** Whether the person has no other pet: then this one comes out by itself. */
  isFirst: boolean
  words: Wording
  columns: number
  /** How high a full window is. */
  rows?: number
  open: () => Promise<unknown>
  choose: () => Promise<unknown>
  /** Opens the card of who came out. */
  stats: () => Promise<unknown>
  close: () => Promise<unknown>
}

/** The screen of the large egg, with the keys for who has no mouse: to open it, and then to choose who came out or see its card. While it opens there are none, so that nobody misses who it is. */
export function drawEggPane({ Box, Button }: Parts, { art, phase, isFirst, words, columns, rows, open, choose, stats, close }: EggProps): RenderElement {
  return (
    <Box {...eggStyles.pane} width={columns} minHeight={rows}>
      {art}
      <Box {...eggStyles.buttons}>
        {phase === 'egg' && <Button key="open-egg" hotkey="o" label={words.openEgg} onPress={open} />}
        {phase === 'shown' && !isFirst && <Button key="choose" hotkey="p" label={words.choose} onPress={choose} />}
        {phase === 'shown' && <Button key="stats" hotkey="s" label={words.showStats} onPress={stats} />}
        {phase === 'shown' && <Button key="close" hotkey="c" role="dismiss" label={words.close} onPress={close} />}
      </Box>
    </Box>
  )
}

/** The egg with what to do, or who came out of it with its name and stars, where nothing moves. */
export function drawStillEgg({ Box, Text }: Omit<Parts, 'Button'>, { creature, words, egg, portrait, stars }: { creature?: Creature; words: Wording; egg: RenderElement; portrait: (creature: Creature) => RenderElement; stars: (creature: Creature) => RenderElement }): RenderElement {
  if (creature === undefined) {
    return (
      <Box key="egg" {...eggStyles.still}>
        {egg}
        <Text {...LOOKS.faint}>{words.clickEgg}</Text>
      </Box>
    )
  }
  return (
    <Box key="hatched" {...eggStyles.still}>
      {stars(creature)}
      {portrait(creature)}
      <Text {...LOOKS.title} color={creature.palette.O}>{petName(creature, words.language)}</Text>
    </Box>
  )
}
