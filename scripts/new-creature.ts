/** Adds a creature from a plain starter drawing: npm run new -- <id>. With no id, only rebuilds the registry. */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { CREATURES_DIR, writeRegistry } from './registry'

const starter = (id: string) => `import { createCreature } from '../../model/recipe'

export default createCreature({
  id: '${id}',
  personality: 'lazy',
  palette: {
    O: '#a894cc', // outline
    P: '#f08fa9', // cheeks
    N: '#f08fa9', // nose
  },
  // The left half only; the right half is its mirror image. Leave the eyes out.
  half: [
    '......OOOO',
    '....OO....',
    '...O......',
    '..O.......',
    '..O.......',
    '..O.......',
    '..O.......',
    '..O.......',
    '..O.PP...N',
    '..O.......',
    '...O......',
    '...O......',
    '..O.......',
    '..O..OO...',
    '..O.O..O..',
    '...OOOOOOO',
  ],
  eye: { x: 6, y: 4 },
  squashRow: 12,
})
`

const id = process.argv[2]
if (id !== undefined) {
  if (!/^[a-z]+(-[a-z]+)*$/.test(id)) throw new Error(`"${id}" is not a name like red-panda`)
  const folder = join(CREATURES_DIR, id)
  if (existsSync(folder)) throw new Error(`${folder} is there already`)
  mkdirSync(folder)
  writeFileSync(join(folder, 'index.ts'), starter(id))
}
writeRegistry()
console.log(id === undefined ? 'Registry rebuilt.' : `Draw it in src/creatures/catalog/${id}/index.ts, then: npm run preview -- ${id}`)
