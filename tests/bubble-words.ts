/** All the words of a bubble as `ui.find({ key: 'bubble' })` gives it, those on its other pages too; undefined where there is none. */
export function textOfBubble(bubble: { props: Record<string, unknown> } | undefined): string | undefined {
  const drawn = bubble?.props['props'] as { pages: string[][] } | undefined
  return drawn?.pages.flat().join(' ').trim()
}
