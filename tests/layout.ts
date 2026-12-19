import type { RenderElement } from 'claude-code'

import { columnsOf, wrap } from '../src/text-width'

/** Where something drawn stands, in columns and rows from the top left corner. */
export type Placed = { type: string; key: string | undefined; text: string; x: number; y: number; width: number; height: number }
type Node = { type: string; key?: string | null; props?: Record<string, unknown>; children?: unknown }
type Laid = { width: number; height: number; items: Placed[] }

const number = (value: unknown) => (typeof value === 'number' ? value : 0)
const listOf = (children: unknown): unknown[] => (Array.isArray(children) ? children.flatMap(listOf) : children === undefined || children === null || typeof children === 'boolean' ? [] : [children])
const textOf = (node: unknown): string => (typeof node === 'object' ? listOf(childrenOf(node as Node)).map(textOf).join('') : String(node))
const childrenOf = ({ children, props }: Node) => children ?? props?.['children']
/** Hard blanks break no line. */
const linesOf = (text: string, columns: number) => wrap(text.replace(/[\u00a0\u202f]/g, '_'), Math.max(1, columns))

/** What the space left over puts before the first of `count` parts, and between two of them. */
function spread(how: unknown, left: number, count: number): readonly [before: number, between: number] {
  if (how === 'center') return [left / 2, 0]
  if (how === 'flex-end') return [left, 0]
  if (how === 'space-between') return [0, count > 1 ? left / (count - 1) : 0]
  return [0, 0]
}

function lay(node: Node, room: number, isStretched: boolean, isFrameAround: boolean): Laid {
  const { type, key } = node
  const props = node.props ?? {}
  const text = type === 'Button' ? `[ ${String(props['label'])} ]` : textOf(node)
  const done = (width: number, height: number, items: Placed[] = []): Laid => ({
    width,
    height,
    items: [{ type, key: key ?? (props['key'] as string | undefined), text, x: 0, y: 0, width, height }, ...items],
  })
  if (type === 'Text' || type === 'Button') {
    const lines = linesOf(text, room)
    return done(Math.max(0, ...lines.map(columnsOf)), Math.max(1, lines.length))
  }
  if (type !== 'Box') return done(typeof props['width'] === 'number' ? props['width'] : room, typeof props['height'] === 'number' ? props['height'] : 1)

  const border = props['borderStyle'] === undefined ? 0 : 1
  const [edgeX, edgeY] = [border + number(props['paddingX']), border + number(props['paddingY'])]
  const isRow = props['flexDirection'] !== 'column'
  const given = typeof props['width'] === 'number' ? props['width'] + (isFrameAround ? 2 * edgeX : 0) : isStretched ? room : undefined
  const inner = (given ?? room) - 2 * edgeX
  const children = listOf(childrenOf(node)).filter((child): child is Node => typeof child === 'object')
  const gap = number(props[isRow ? 'columnGap' : 'rowGap'])
  const gaps = gap * Math.max(0, children.length - 1)
  const isCrossStretched = !isRow && (props['alignItems'] ?? 'stretch') === 'stretch'
  // In a row, what has no width of its own takes what the others leave.
  const fixed = isRow ? children.reduce((sum, child) => sum + number(child.props?.['width']), gaps) : 0
  const parts = children.map(child => lay(child, inner - (isRow && typeof child.props?.['width'] !== 'number' ? fixed : 0), isCrossStretched, isFrameAround))
  const marginOf = (index: number) => (isRow ? 0 : number(children[index]?.props?.['marginTop']))
  const sum = (side: 'width' | 'height') => parts.reduce((all, part, index) => all + part[side] + (side === 'height' ? marginOf(index) : 0), gaps)
  const most = (side: 'width' | 'height') => Math.max(0, ...parts.map(part => part[side]))
  const width = given ?? (isRow ? sum('width') : most('width')) + 2 * edgeX
  const height = typeof props['height'] === 'number' ? props['height'] : Math.max(number(props['minHeight']), (isRow ? most('height') : sum('height')) + 2 * edgeY)

  const [main, cross] = isRow ? (['width', 'height'] as const) : (['height', 'width'] as const)
  const within = { width: width - 2 * edgeX, height: height - 2 * edgeY }
  const [before, between] = spread(props['justifyContent'], within[main] - sum(main), parts.length)
  let at = before
  const items = parts.flatMap((part, index) => {
    const off = props['alignItems'] === 'center' ? (within[cross] - part[cross]) / 2 : isRow ? 0 : number(children[index]?.props?.['marginLeft'])
    at += marginOf(index)
    const [dx, dy] = isRow ? [at, off] : [off, at]
    at += part[main] + gap + between
    return part.items.map(item => ({ ...item, x: item.x + edgeX + dx, y: item.y + edgeY + dy }))
  })
  return done(width, height, items)
}

/** Lays out what was drawn as the surfaces do, as far as the cards need it; for what only the place of things tells. With `isFrameAround`, as in VS Code, the border and the padding of a box come around its width. */
export const placeAll = (drawn: RenderElement, columns: number, isFrameAround = false): Placed[] => lay(drawn as unknown as Node, columns, true, isFrameAround).items
