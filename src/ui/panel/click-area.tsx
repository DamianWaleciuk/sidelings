import type { Elements, RenderElement } from 'claude-code'

/** About how many pixels a column and a line of the band take. */
export const COLUMN = 7
const LINE = 18
/** The share of a line a strip shows: its upper part, as a link is underlined lower down. */
const STRIP_LINES = 0.6
/** How many hard spaces surely fill a column, narrow as they are in some fonts. */
const BLANKS = 3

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
    <Box flexDirection="column" justifyContent="flex-end" height={0} width={columns} marginLeft={left / COLUMN}>
      {Array.from({ length: Math.round(height / LINE / STRIP_LINES) }, (_, index) => (
        <Box flexShrink={0} height={STRIP_LINES} overflow="hidden">
          <Markdown key={`${key}-${index}`} text={`[${' '.repeat(columns * BLANKS)}](https://${key}.invalid)`} onLinkPress={onPress} />
        </Box>
      ))}
    </Box>
  )
}
