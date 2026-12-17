import type { Elements, RenderElement } from 'claude-code'

import { PROMPT_SIGN, queuedStyles } from '../styles/terminal'

/**
 * A prompt that waits for its turn, as the terminal draws it but ending left of the
 * pet and its bubble: the terminal draws its own over all that floats, at full width.
 */
export function drawQueued({ Box, Text }: Elements['terminal'], text: string): RenderElement {
  return (
    <Box {...queuedStyles.row}>
      <Box {...queuedStyles.prompt}>
        <Box {...queuedStyles.sign}>
          <Text>{PROMPT_SIGN}</Text>
        </Box>
        <Box {...queuedStyles.text}>
          <Text>{text}</Text>
        </Box>
      </Box>
    </Box>
  )
}
