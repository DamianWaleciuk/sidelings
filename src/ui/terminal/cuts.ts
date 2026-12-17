import type { Cut } from '../../../types'
import type { PagedBubble } from '../bubble-layout'
import { pageBubble } from '../bubble-layout'
import { MIN_TEXT, SIDES } from '../styles/bubble'

/** The rows free from `bottom` up, over these columns. */
export function freeRows(cuts: readonly Cut[], { right, columns, bottom, most }: { right: number; columns: number; bottom: number; most: number }): number {
  const above = cuts.filter(cut => cut.right < right + columns && right < cut.right + cut.columns && cut.bottom + cut.rows > bottom)
  return Math.max(0, Math.min(most, ...above.map(cut => cut.bottom)) - bottom)
}

export type Spot = {
  /** Its right edge, and how wide it may be. */
  right: number
  columns: number
  /** Where its foot may be, the best first. */
  bottoms: readonly number[]
  /** What its arrow takes, of the rows or of the columns. */
  tipRows: number
  tipColumns: number
  /** The rows there are in all. */
  most: number
}

/** Lays a text out where nothing cuts it, narrower where that shows more of it at once. */
export function fitBetween(text: string, cuts: readonly Cut[], { right, columns, bottoms, tipRows, tipColumns, most }: Spot): { layout: PagedBubble; bottom: number } | undefined {
  let best: { layout: PagedBubble; bottom: number } | undefined
  for (const bottom of bottoms) {
    for (let width = columns; width >= MIN_TEXT + SIDES + tipColumns; width -= 1) {
      const layout = pageBubble(text, { columns: width - tipColumns, rows: freeRows(cuts, { right, columns: width, bottom, most }) - tipRows })
      if (layout && (best === undefined || layout.pages.length < best.layout.pages.length)) best = { layout, bottom }
      // With nothing in the way a narrower one shows no more.
      if (best?.layout.pages.length === 1) return best
      if (cuts.length === 0) break
    }
  }
  return best
}
