import { CELL_HEIGHT, CELL_WIDTH, paint } from '../src/creatures/model/paint'

type Node = { props?: { width?: number; height?: number; backgroundColor?: string; flexWrap?: string }; children?: unknown[] }

/** The characters a drawing in small boxes would be in braille, so that it can be told from its picture as in the terminal. */
export function brailleOf(drawn: unknown): string {
  const dots: string[] = []
  const walk = (one: unknown): void => {
    if (typeof one !== 'object' || one === null) return
    const { props = {}, children = [] } = one as Node
    if (props.flexWrap !== 'nowrap') return children.forEach(walk)
    const row = (children as Node[]).map(run => (run.props?.backgroundColor === undefined ? '.' : 'X').repeat((run.props?.width ?? 0) * CELL_WIDTH)).join('')
    for (let n = 0; n < (props.height ?? 0) * CELL_HEIGHT; n += 1) dots.push(row)
  }
  if (Array.isArray(drawn)) drawn.forEach(walk)
  else walk(drawn)
  return paint(dots, { X: '#ffffff' }).flatMap(runs => runs.map(run => run.text)).join('')
}
