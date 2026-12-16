import type { Elements, RenderElement } from 'claude-code'

import type { Creature } from '../../creatures/model/creature'
import { describeBowl, isHungry } from '../../food/bowl'
import type { Bowl } from '../../food/bowl'
import { showDollars, showTokens, worthOf } from '../../food/costs'
import { foodsOf } from '../../food/foods'
import { drawGrid } from '../grid'

export const FEED_PANE = 'feed'
export const FEED_ROWS = 15

type Parts = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button'>

export type FeedActions = {
  feed: (tokens: number) => Promise<unknown>
  /** Takes tokens back, all of them unless told how many. */
  take: (tokens?: number) => Promise<unknown>
  close: () => Promise<unknown>
}

/** The menu: what there is to eat, what it costs, and what is in the bowl. */
export function drawFeedPane(parts: Parts, pet: Creature, bowl: Bowl, { feed, take, close }: FeedActions): RenderElement {
  const { Box, Text, Button } = parts
  return (
    <Box flexDirection="column" rowGap={1}>
      <Box flexDirection="column">
        <Text bold>{`Feed your ${pet.id}`}</Text>
        <Text>{describeBowl(bowl)}</Text>
      </Box>
      <Box flexDirection="row" flexWrap="wrap" columnGap={2} rowGap={1}>
        {foodsOf(pet).map(({ id, tokens, palette, grid }, index) => {
          const { remarks, dollars } = worthOf(tokens, bowl.days)
          const price = `~${showDollars(dollars)}`
          return (
            <Button key={`food-${id}`} hotkey={String(index + 1)} label={`${id}, ${showTokens(tokens)} tokens, ${price}`} onPress={() => feed(tokens)}>
              <Box flexDirection="column">
                {drawGrid(parts, grid, palette)}
                <Text bold>{`${index + 1} ${id}`}</Text>
                <Text>{`${showTokens(tokens)} tokens`}</Text>
                <Text>{price}</Text>
                <Text dimColor>{`~${showTokens(remarks)} remarks`}</Text>
              </Box>
            </Button>
          )
        })}
      </Box>
      <Box flexDirection="row" columnGap={2}>
        {!isHungry(bowl) && <Button key="take-half" hotkey="h" label="take half back" onPress={() => take(Math.ceil(bowl.tokens / 2))} />}
        {!isHungry(bowl) && <Button key="take-all" hotkey="t" label="take it all back" onPress={() => take()} />}
        <Button key="close" hotkey="c" role="dismiss" label="close" onPress={close} />
      </Box>
      <Text dimColor>Nothing is bought here: you let the pet use up to this many tokens of your own account, on Haiku.</Text>
    </Box>
  )
}
