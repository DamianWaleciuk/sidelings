import type { Elements, RenderElement } from 'claude-code'

import { LANGUAGES, LANGUAGE_CODES } from '../../language'
import type { Language } from '../../language'
import type { Wording } from '../../words'

export const SETTINGS_PANE = 'settings'
/** Enough for the pet on top of it to have a bubble. */
export const SETTINGS_ROWS = 12

type Parts = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button'>

export type SettingsProps = {
  words: Wording
  stats: readonly string[]
  speak: (language: Language) => Promise<unknown>
  feed: () => Promise<unknown>
  close: () => Promise<unknown>
}

/** The language of the pet and its menus, and what it has eaten. */
export function drawSettingsPane({ Box, Text, Button }: Parts, { words, stats, speak, feed, close }: SettingsProps): RenderElement {
  return (
    <Box flexDirection="column" rowGap={1}>
      <Box flexDirection="column">
        <Text bold>{words.languageTitle}</Text>
        <Box flexDirection="row" flexWrap="wrap" columnGap={1}>
          {LANGUAGE_CODES.map(code => {
            const { own } = LANGUAGES[code]
            const isChosen = code === words.language
            return <Button key={`language-${code}`} label={isChosen ? `✓ ${own}` : own} dimColor={!isChosen} onPress={() => speak(code)} />
          })}
        </Box>
      </Box>
      <Box flexDirection="column">
        <Text bold>{words.bowl}</Text>
        {stats.map(line => (
          <Text>{line}</Text>
        ))}
      </Box>
      <Box flexDirection="row" columnGap={1}>
        <Button key="settings-feed" label={words.feedOrTake} dimColor onPress={feed} />
        <Button key="close" label={words.close} role="dismiss" onPress={close} />
      </Box>
    </Box>
  )
}
