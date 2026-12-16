import type { Elements, RenderElement } from 'claude-code'

import { LANGUAGES, LANGUAGE_CODES } from '../../language'
import type { Language } from '../../language'
import type { Wording } from '../../words'
import { settingsStyles } from '../styles/panes'
import { CHOSEN, LOOKS } from '../styles/theme'

export const SETTINGS_PANE = 'settings'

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
    <Box {...settingsStyles.pane}>
      <Box {...settingsStyles.part}>
        <Text {...LOOKS.title}>{words.languageTitle}</Text>
        <Box {...settingsStyles.languages}>
          {LANGUAGE_CODES.map(code => {
            const { own } = LANGUAGES[code]
            const isChosen = code === words.language
            return <Button key={`language-${code}`} label={isChosen ? `${CHOSEN}${own}` : own} dimColor={!isChosen} onPress={() => speak(code)} />
          })}
        </Box>
      </Box>
      <Box {...settingsStyles.part}>
        <Text {...LOOKS.title}>{words.bowl}</Text>
        {stats.map(line => (
          <Text>{line}</Text>
        ))}
      </Box>
      <Box {...settingsStyles.buttons}>
        <Button key="settings-feed" label={words.feedOrTake} {...LOOKS.faint} onPress={feed} />
        <Button key="close" label={words.close} role="dismiss" onPress={close} />
      </Box>
    </Box>
  )
}
