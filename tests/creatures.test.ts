import { expect, test } from 'claude-code/testing'

import { EMPTY } from '../src/creatures/model/creature'
import { CELL_HEIGHT, CELL_WIDTH, paint } from '../src/creatures/model/paint'
import { CREATURES } from '../src/creatures/catalog'

for (const [id, creature] of Object.entries(CREATURES)) {
  test(`${id} is drawn in whole cells, every frame its size, in its own colours`, () => {
    expect(creature.id).toBe(id)
    expect([creature.width % CELL_WIDTH, creature.height % CELL_HEIGHT]).toEqual([0, 0])

    const faults = Object.entries(creature.animations).flatMap(([mood, animation]) =>
      animation.flatMap(({ grid }, index) => {
        const where = `${mood} ${index}`
        const rows = grid.length === creature.height ? [] : [`${where}: ${grid.length} rows`]
        return rows.concat(
          grid.flatMap((row, y) => {
            const isWide = row.length === creature.width
            const unknown = [...row].filter(key => key !== EMPTY && !(key in creature.palette))
            return isWide && unknown.length === 0 ? [] : [`${where}, row ${y}: "${row}"`]
          }),
        )
      }),
    )
    expect(faults).toEqual([])
  })
}

test('a block of 2 by 4 dots becomes one braille character', () => {
  const palette = { A: '#111111', B: '#222222' }

  expect(paint(['A...BB', 'A...BB', 'A...BB', 'A...BA'], palette)).toEqual([
    [{ text: '⡇', color: '#111111' }, { text: ' ' }, { text: '⣿', color: '#222222' }],
  ])
})
