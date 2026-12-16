import type { Elements, RenderElement } from 'claude-code'

import type { Creature } from '../../creatures/model/creature'
import type { Owned } from '../../pet/collection'
import { starsOf } from '../../pet/nature'
import type { Wording } from '../../words'
import { STAR_COLOUR } from './card'

export const PETS_PANE = 'pets'
export const PETS_ROWS = 20

const TILE_COLUMNS = 20

type Parts = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button'>

export type PetsProps = {
  owned: readonly Owned[]
  words: Wording
  /** The id of the one that is out, or none while nobody is shown. */
  chosen: string | undefined
  /** Draws a creature sitting still, as the surface can. */
  portrait: (creature: Creature) => RenderElement
  columns: number
  /** The window to stand in the middle of, where there is one. */
  rows?: number
  choose: (id: string) => Promise<unknown>
  hide: () => Promise<unknown>
  close: () => Promise<unknown>
}

/** The person's creatures to choose from, a tile each, or nobody at all. */
export function drawPetsPane({ Box, Text, Button }: Parts, pets: PetsProps): RenderElement {
  const { owned, words, chosen, portrait, columns, rows, choose, hide, close } = pets
  return (
    <Box flexDirection="column" alignItems="center" justifyContent="center" width={columns} minHeight={rows} rowGap={1}>
      <Text bold>{words.yourPets}</Text>
      <Box flexDirection="row" flexWrap="wrap" justifyContent="center" columnGap={2} rowGap={1}>
        {owned.map(({ creature, since }, index) => {
          const { id, palette, about } = creature
          const isOut = id === chosen
          return (
            <Box key={`tile-${id}`} flexDirection="column" alignItems="center" flexShrink={0} width={TILE_COLUMNS} borderStyle="round" borderColor={isOut ? palette.O : undefined} borderDimColor={!isOut} paddingX={1}>
              {portrait(creature)}
              <Text bold color={palette.O}>{about[words.language].name}</Text>
              <Text color={STAR_COLOUR}>{starsOf(creature)}</Text>
              <Text dimColor>{words.day(since)}</Text>
              <Button key={`pet-${id}`} hotkey={index < 9 ? String(index + 1) : undefined} label={isOut ? `✓ ${words.chosen}` : words.choose} onPress={() => choose(id)} />
            </Box>
          )
        })}
      </Box>
      <Box flexDirection="row" flexWrap="wrap" justifyContent="center" columnGap={2}>
        <Button key="hide" hotkey="h" label={`${chosen === undefined ? '✓ ' : ''}${words.hide}`} onPress={hide} />
        <Button key="close" hotkey="c" role="dismiss" label={words.close} onPress={close} />
      </Box>
    </Box>
  )
}
