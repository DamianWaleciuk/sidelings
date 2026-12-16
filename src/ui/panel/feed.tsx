import type { Elements, RenderElement } from 'claude-code'

import type { Creature } from '../../creatures/model/creature'
import { describeBowl, isHungry } from '../../food/bowl'
import type { Bowl } from '../../food/bowl'
import { showDollars, worthOf } from '../../food/costs'
import { foodsOf } from '../../food/foods'
import { capital } from '../../words'
import type { Wording } from '../../words'
import type { FeedActions } from '../panes/feed'
import { label } from './label'
import { toSvg } from './svg'

/** Pixels the drawing of a food takes: three for each of its dots. */
const PICTURE = 36
/** Four cards in a row where the panel has the room, else fewer. */
const CARD_COLUMNS = 18

/** The menu for the VS Code panel, which draws no more of a button than its words: a card for each food, with its button at the foot. */
export function drawFeedCards({ Box, Text, Button, Svg }: Elements['vscode'], pet: Creature, bowl: Bowl, words: Wording, { feed, take, close }: FeedActions): RenderElement {
  return (
    <Box flexDirection="column" rowGap={0.6}>
      <Box flexDirection="column">
        <Text bold>{words.feedYourPet}</Text>
        <Text>{describeBowl(bowl, words)}</Text>
      </Box>
      <Box flexDirection="row" flexWrap="wrap" alignItems="stretch" columnGap={1.5} rowGap={0.5}>
        {foodsOf(pet, words.language).map(({ id, name, tokens, palette, grid }) => {
          const { remarks, dollars } = worthOf(tokens, bowl.days)
          return (
            <Box flexDirection="column" flexShrink={0} width={CARD_COLUMNS} borderStyle="round" paddingX={1} paddingY={0.4} rowGap={0.4}>
              <Box flexDirection="row" flexWrap="nowrap" alignItems="center" columnGap={1}>
                <Svg source={toSvg([{ grid, ms: 1000 }], palette)} alt="" width={PICTURE} height={PICTURE} />
                <Box flexDirection="column">
                  <Text bold>{name}</Text>
                  <Text dimColor>{`~${showDollars(dollars)}`}</Text>
                </Box>
              </Box>
              <Box flexDirection="column">
                <Text>{words.tokens(words.count(tokens))}</Text>
                <Text dimColor>{words.remarks(words.count(remarks))}</Text>
              </Box>
              <Button key={`food-${id}`} label={` ${capital(words.feed)} `} onPress={() => feed(tokens)} />
            </Box>
          )
        })}
      </Box>
      <Box flexDirection="row" flexWrap="wrap" columnGap={1} rowGap={0.4}>
        {!isHungry(bowl) && <Button key="take-half" label={label('🥄', capital(words.takeHalf))} dimColor onPress={() => take(Math.ceil(bowl.tokens / 2))} />}
        {!isHungry(bowl) && <Button key="take-all" label={label('🥣', capital(words.takeAll))} dimColor onPress={() => take()} />}
        <Button key="close" role="dismiss" label={label('✕', capital(words.close))} dimColor onPress={close} />
      </Box>
      <Text dimColor>{words.nothingBought}</Text>
    </Box>
  )
}
