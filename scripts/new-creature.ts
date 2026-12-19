/** Adds a creature from a plain starter drawing: npm run new -- <id>. With no id, only rebuilds the registry. */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { DISH_SIZE, EMPTY } from '../src/creatures/model/creature'
import { OWN_LINES } from '../src/creatures/model/lines'
import { OCCASIONS } from '../src/creatures/model/personality'
import { LANGUAGE_CODES } from '../src/language'
import { CREATURES_DIR, writeRegistry } from './registry'

const starter = (id: string) => `import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

export default createCreature({
  id: '${id}',
  about: ABOUT,
  personality: PERSONALITY,
  manner: 'TODO', // the form of its speech, in one or two English sentences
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
  mouthRow: 9, // right under the nose
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '🍽️', // one emoji of what it eats
  rarity: 1, // stars: 1 is common, 5 the rarest
  // Who it is. Stats are percentages: the pool of its stars and the bonus, which is in its one or two key stats. Likes and dislikes are topics from src/creatures/model/personality.ts.
  nature: {
    stats: { debugger: 15, motivation: 45, roastMaster: 45, talker: 45, energy: 45, courage: 85 },
    bonus: { courage: 40 },
    likes: 'thanks',
    dislikes: 'testsFailed',
    favourite: 'feast',
  },
  // What only this creature does when idle: rows that change on either side, drawn as left halves.
  signature: [
    { eyes: 'left', ms: 400 },
    { eyes: 'closed', left: { 8: '..O.PP.P.N' }, ms: 600 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 12,
})
`

/** A ball this wide, to be drawn over. */
function ball(size: number): string[] {
  const middle = (DISH_SIZE - 1) / 2
  const isIn = (x: number, y: number) => Math.hypot(x - middle, y - middle) < size / 2
  return Array.from({ length: DISH_SIZE }, (_, y) => Array.from({ length: DISH_SIZE }, (_, x) => (isIn(x, y) ? 'F' : EMPTY)).join(''))
}

const dish = (name: string, size: number) => `  {
    id: '${name}',
    palette: { F: '#ff9f43' },
    grid: [
${ball(size).map(row => `      '${row}',`).join('\n')}
    ],
  },
`

const starterMenu = () => `import type { Menu } from '../../model/creature'

/** From a bite to a feast. Draw what only this creature eats, and name it. */
export const MENU: Menu = [
${[dish('bite', 4), dish('snack', 7), dish('meal', 9), dish('feast', 12)].join('')}]
`

const starterSpecial = () => `import type { Special } from '../../model/scene'

const props = {
  star: ['..S..', '.SSS.', 'SSSSS', '.SSS.', '..S..'],
} satisfies Special['props']

/** TODO: the first big thing only this creature does. 28 to 45 steps of 80 to 400 ms (only the last may be longer), 22 or more different frames, 4.4 to 5 seconds in all. It winds up, does it and settles. Poses that functions make wait in a function too: see "Computed drawings" in src/creatures/CLAUDE.md. */
export const SPECIAL: Special = {
  palette: { S: '#ffd24a' },
  props,
  steps: () => [
    { eyes: 'left', ms: 500 },
    { eyes: 'closed', lift: -4, ms: 300 },
    { eyes: 'smiling', lift: 4, over: [['star', 0, 0], ['star', 15, 0]], ms: 900 },
    { eyes: 'smiling', mouth: 'open', ms: 1300 },
  ],
}
`

const starterEncore = () => `import type { Special } from '../../model/scene'

const props = {
  heart: ['.H.H.', 'HHHHH', 'HHHHH', '.HHH.', '..H..'],
} satisfies Special['props']

/** TODO: its second big scene, a gag of its own that is not in its special, signature or risen. 28 to 45 steps of 80 to 400 ms (only the last may be longer), 22 or more different frames, 4.4 to 5 seconds in all. It winds up, gets worse, has its twist, a small gag after it seems over, and it sits as ever. */
export const ENCORE: Special = {
  palette: { H: '#ff6b7e' },
  props,
  steps: () => [
    { eyes: 'left', ms: 500 },
    { eyes: 'closed', lift: -4, ms: 300 },
    { eyes: 'smiling', lift: 4, over: [['heart', 0, 0], ['heart', 15, 0]], ms: 900 },
    { eyes: 'smiling', mouth: 'open', ms: 1300 },
  ],
}
`

const starterReactions = () => `import type { Reactions } from '../../model/reactions'

/** What it does when clicked. TODO: particles, a beaten pose and a grave that only this creature could have, and how it comes back. */
export const REACTIONS: Reactions = {
  palette: { G: '#8d93a6' },
  burst: {
    // The first is the flash, best the brightest.
    palette: { S: '#ffd24a', R: '#ff6b7e', G: '#7bd88f', B: '#5cc8ff' },
    bits: [['S.S', '.S.', 'S.S'], ['RRR', 'R.R', 'RRR']],
    way: 'fountain',
  },
  // As left halves; the crossed eyes and the mouth are added.
  hurt: { left: { 0: '...OO.....', 1: '..O..OOOOO' }, mouth: 'open' },
  grave: [
    '...GGGGGG...',
    '.GG      GG.',
    'G    GG    G',
    'G  GGGGGG  G',
    'G    GG    G',
    'G    GG    G',
    'G          G',
    'GGGGGGGGGGGG',
  ],
  // From its grave, with a jump, to itself with its eyes open, in 1.2 to 2.5 seconds.
  risen: () => [
    { isGone: true, over: [['grave', 0, 0]], ms: 400 },
    { isGone: true, over: [['grave', 2, 0]], ms: 100 },
    { isGone: true, over: [['grave', -2, 0]], ms: 100 },
    { lift: 4, ms: 300 },
    { eyes: 'smiling', ms: 200 },
    { ms: 300 },
  ],
}
`

const todo = (occasion: string, count: number) =>
  `    ${occasion}: [${Array.from({ length: count }, (_, index) => `'TODO ${occasion} ${index + 1}'`).join(', ')}],`

const starterLines = () => `import type { Lines } from '../../model/lines'

/** What only this creature would say. "special" and "encore" are about its two big scenes, each said right after it. The check refuses every TODO. */
export const LINES: Lines = {
${LANGUAGE_CODES.map(code => `  ${code}: {\n${Object.entries(OWN_LINES).map(([occasion, count]) => todo(occasion, count)).join('\n')}\n  },`).join('\n')}
}
`

const starterAbout = () => `import type { Abouts } from '../../model/about'

/** The dishes are in the order of the menu, and the English ones are its ids. */
export const ABOUT: Abouts = {
${LANGUAGE_CODES.map(code => `  ${code}: { name: 'TODO', character: 'TODO', hobby: 'TODO', dishes: ['bite', 'snack', 'meal', 'feast'] },`).join('\n')}
}
`

const starterPersonality = () => `import type { Personality } from '../../model/personality'

/** How it talks in English, beside its own lines. Jokes about work go under topics. */
export const PERSONALITY: Personality = {
${OCCASIONS.map(occasion => todo(occasion, 2).slice(2)).join('\n')}
  topics: {},
}
`

const id = process.argv[2]
if (id !== undefined) {
  if (!/^[a-z]+(-[a-z]+)*$/.test(id)) throw new Error(`"${id}" is not a name like red-panda`)
  const folder = join(CREATURES_DIR, id)
  if (existsSync(folder)) throw new Error(`${folder} is there already`)
  mkdirSync(folder)
  writeFileSync(join(folder, 'index.ts'), starter(id))
  writeFileSync(join(folder, 'special.ts'), starterSpecial())
  writeFileSync(join(folder, 'encore.ts'), starterEncore())
  writeFileSync(join(folder, 'reactions.ts'), starterReactions())
  writeFileSync(join(folder, 'menu.ts'), starterMenu())
  writeFileSync(join(folder, 'lines.ts'), starterLines())
  writeFileSync(join(folder, 'about.ts'), starterAbout())
  writeFileSync(join(folder, 'personality.ts'), starterPersonality())
}
writeRegistry()
console.log(id === undefined ? 'Registry rebuilt.' : `Draw it in src/creatures/catalog/${id}/index.ts, its two big scenes in special.ts and encore.ts, what it does when clicked in reactions.ts, its food in menu.ts and its words in about.ts, lines.ts and personality.ts, then: npm run preview -- ${id}\nIts reactions go into OWN in tests/reactions.test.ts too, as a test cannot find them by itself.`)
