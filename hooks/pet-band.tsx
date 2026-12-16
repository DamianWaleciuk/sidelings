import type { Elements, RenderElement } from 'claude-code'

import type { Animation, Creature } from '../src/creatures/model/creature'
import { toSvg } from '../src/creatures/model/svg'
import { createWalk } from '../src/creatures/model/walk'
import { isHungry } from '../src/food/bowl'
import type { Bowl } from '../src/food/bowl'
import { showTokens } from '../src/food/costs'
import { LAMPS, LAMP_PALETTE } from '../src/mood/lamp'
import type { Stroll } from '../src/mood/stroll'
import type { Bubble, Mood } from '../types'

/** Pixels a dot of the drawings takes. */
const DOT = 2
/** About how many pixels a column of the band is wide. */
const COLUMN = 7
/** The share of the band the pet walks over; the rest is for the buttons and the bubble. */
const TRACK_SHARE = 0.5
const MAX_TRACK = 240

export type BandActions = Record<'feed' | 'pet' | 'sleep' | 'wake' | 'settings' | 'hush', () => Promise<unknown>>
export type BandProps = {
  pet: Creature
  mood: Mood
  bubble: Bubble | null
  bowl: Bowl
  columns: number
  stroll: Stroll
  now: number
  actions: BandActions
}

const shift = ([first, ...rest]: Animation, x: number): Animation => [{ ...first, x }, ...rest.map(step => ({ ...step, x }))]

/**
 * The pet for the VS Code panel, which has no room beside the prompt and runs
 * no drawing code: an image in the band above it, where the pet strolls on the
 * right, with its bubble and the buttons on the left. While it speaks, or does
 * anything but stroll, it stays where it is. The frame and the plugin's name
 * around the band are the editor's own.
 */
export function drawPetBand({ Box, Text, Button, Svg }: Elements['vscode'], band: BandProps): RenderElement {
  const { pet, mood, bubble, bowl, columns, stroll, now, actions } = band
  const track = Math.max(pet.width, Math.min(MAX_TRACK, Math.floor((columns * COLUMN * TRACK_SHARE) / DOT)))
  const walk = createWalk(pet, track)
  const isStrolling = bubble === null && (mood === 'idle' || mood === 'work')

  const draw = (animation: Animation, palette: Creature['palette'] | typeof LAMP_PALETTE, alt: string, startMs = 0) => (
    <Svg source={toSvg(animation, palette, { width: track, startMs })} alt={alt} width={track * DOT} height={animation[0].grid.length * DOT} />
  )
  const drawStanding = () => {
    const x = stroll.stop(walk, now)
    const lamp = LAMPS[mood]
    return (
      <Box flexDirection="column">
        {lamp && draw([{ grid: lamp, ms: 1000, x: x + (pet.width - (lamp[0]?.length ?? 0)) / 2 }], LAMP_PALETTE, 'a lamp')}
        {draw(shift(pet.animations[mood], x), pet.palette, `${pet.id}, ${mood}`)}
      </Box>
    )
  }

  const isEmpty = isHungry(bowl)
  return (
    <Box flexDirection="row" justifyContent="space-between" columnGap={1}>
      <Box flexDirection="column" justifyContent="flex-end" flexShrink={1} rowGap={0.4}>
        {bubble && (
          <Box flexDirection="row" columnGap={1} borderStyle="round" borderColor={pet.palette.O} paddingX={1}>
            <Text>{bubble.text}</Text>
            <Button key="hush" plain dimColor label="×" onPress={actions.hush} />
          </Box>
        )}
        <Box flexDirection="column" rowGap={0.3}>
          {/* Solid only when it is the thing to do; the rest are light outlines. */}
          <Button key="feed" label="🥕 Feed" dimColor={!isEmpty} variant={isEmpty ? 'primary' : 'secondary'} onPress={actions.feed} />
          {mood === 'bed' ? (
            <Button key="wake" label="☀️ Wake" dimColor onPress={actions.wake} />
          ) : (
            <>
              <Button key="pet" label="💜 Pet" dimColor onPress={actions.pet} />
              <Button key="sleep" label="🌙 Sleep" dimColor onPress={actions.sleep} />
            </>
          )}
        </Box>
        <Text dimColor>{isEmpty ? 'The bowl is empty' : `${showTokens(bowl.tokens)} tokens in the bowl`}</Text>
      </Box>
      {/* The settings in the top corner, the pet on the ground. */}
      <Box flexDirection="column" justifyContent="space-between" alignItems="flex-end" flexShrink={0}>
        <Box alignSelf="flex-end">
          <Button key="settings" label="⚙️" dimColor onPress={actions.settings} />
        </Box>
        {isStrolling ? draw(walk, pet.palette, `${pet.id}, strolling`, stroll.go(walk, now)) : drawStanding()}
      </Box>
    </Box>
  )
}
