import type { Elements, RenderElement } from 'claude-code'

import { CELL_WIDTH, paint } from '../src/creatures/model/paint'
import type { Grid, Palette } from '../src/creatures/model/creature'
import { isHungry } from '../src/food/bowl'
import type { Bowl } from '../src/food/bowl'
import { showDollars, showTokens, worthOf } from '../src/food/costs'
import { FOODS } from '../src/food/foods'

export const FEED_PANE = 'feed'
export const FEED_ROWS = 13

type Parts = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button'>

export type FeedActions = {
  feed: (tokens: number) => Promise<unknown>
  /** Takes tokens back, all of them unless told how many. */
  take: (tokens?: number) => Promise<unknown>
  close: () => Promise<unknown>
}

/** A still drawing in braille, for where no animation is needed. */
export function drawGrid({ Box, Text }: Pick<Parts, 'Box' | 'Text'>, grid: Grid, palette: Palette): RenderElement {
  return (
    <Box flexDirection="column" width={(grid[0]?.length ?? 0) / CELL_WIDTH}>
      {paint(grid, palette).map(runs => (
        <Text>
          {runs.map(({ text, color }) => (
            <Text color={color}>{text}</Text>
          ))}
        </Text>
      ))}
    </Box>
  )
}

/** What is in the bowl, in words. */
export function describeBowl(bowl: Bowl): string {
  if (isHungry(bowl)) return 'The bowl is empty.'
  const { remarks, dollars } = worthOf(bowl.tokens, bowl.days)
  return `In the bowl: ${showTokens(bowl.tokens)} tokens, about ${showTokens(remarks)} remarks or ${showDollars(dollars)}.`
}

/** The menu: what there is to eat, what it costs, and what is in the bowl. */
export function drawFeedPane(parts: Parts, pet: string, bowl: Bowl, { feed, take, close }: FeedActions): RenderElement {
  const { Box, Text, Button } = parts
  return (
    <Box flexDirection="column">
      <Text bold>{`Feed your ${pet}`}</Text>
      <Text>{describeBowl(bowl)}</Text>
      <Box flexDirection="row" flexWrap="wrap" columnGap={3}>
        {FOODS.map(({ id, tokens, palette, grid }, index) => {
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
