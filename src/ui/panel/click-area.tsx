import type { Elements, RenderElement } from 'claude-code'

import { CLICK, COLUMN, LINE, clickStyles } from '../styles/panel'

const { stripLines, blanks } = CLICK

/**
 * A place to click over what was drawn just before it, given in pixels. The
 * editor takes no click on a picture and draws none inside a button, so strips
 * of blank links lie over it: they take no height and reach up from its foot.
 */
export function drawClickArea(
  { Box, Markdown }: Pick<Elements['vscode'], 'Box' | 'Markdown'>,
  { key, left = 0, width, height, onPress }: { key: string; left?: number; width: number; height: number; onPress: () => Promise<unknown> },
): RenderElement {
  const columns = Math.floor(width / COLUMN)
  return (
    <Box {...clickStyles.area} width={columns} marginLeft={left / COLUMN}>
      {Array.from({ length: Math.round(height / LINE / stripLines) }, (_, index) => (
        <Box {...clickStyles.strip}>
          <Markdown key={`${key}-${index}`} text={`[${' '.repeat(columns * blanks)}](https://${key}.invalid)`} onLinkPress={onPress} />
        </Box>
      ))}
    </Box>
  )
}
