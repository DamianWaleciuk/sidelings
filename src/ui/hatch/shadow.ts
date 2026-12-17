import { EMPTY } from '../../creatures/model/creature'
import type { Grid } from '../../creatures/model/creature'

/** The key of all the dots of a shadow. */
export const SHADOW_KEY = 'O'

/** The drawing as one filled shape: all that no way leads to from the edge of its frame. The floor is closed. */
export function shadowOf(still: Grid): Grid {
  const [width, height] = [still[0]?.length ?? 0, still.length]
  const outside = new Set<number>()
  const todo: [number, number][] = []
  for (let x = 0; x < width; x += 1) todo.push([x, 0])
  for (let y = 0; y < height - 1; y += 1) todo.push([0, y], [width - 1, y])
  while (todo.length > 0) {
    const [x, y] = todo.pop()!
    const at = y * width + x
    if (x < 0 || y < 0 || x >= width || y >= height || outside.has(at) || still[y]?.[x] !== EMPTY) continue
    outside.add(at)
    todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
  }
  return still.map((row, y) => [...row].map((_, x) => (outside.has(y * width + x) ? EMPTY : SHADOW_KEY)).join(''))
}

const sharedBy = (a: number, b: number): number => (b === 0 ? a : sharedBy(b, a % b))

/** Which of `count` shadows is shown so many steps before the last one, which is `target`. They jump about, and all come before any comes again. */
export function shadowIndex(target: number, stepsLeft: number, count: number): number {
  let jump = 5
  while (sharedBy(jump, count) > 1) jump += 1
  return (target + stepsLeft * jump) % count
}
