import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** The gills folded down along the cheek. */
const FOLDED: HalfRows = {
  0: '..............',
  1: '.........OOOOO',
  2: '......OOO.....',
  3: '..PPOO........',
  4: '.PP.O.........',
  5: '.P.PO.........',
  6: '.PPPO.........',
  7: '.P.PO.....N...',
  8: '.PPPO......NNN',
  9: '.P.P.O........',
  10: '.PP...OOO.....',
}

/** The gills stand out like a fan. */
const SPREAD: HalfRows = {
  0: 'PP.P..........',
  1: 'PPPP.....OOOOO',
  2: '.PPP..OOO.....',
  3: '....OO........',
  4: 'PP.PO.........',
  5: 'PPPPO.........',
  6: 'PP.PO.........',
  8: '.PPPO......NNN',
  9: 'PPPP.O........',
  10: 'PP.P..OOO.....',
}

/** The face hangs as well, and is longer for it: the tear runs where the chin was. */
const DOWNCAST: HalfRows = {
  ...FOLDED,
  7: '.P.PO.........',
  8: '.PPPO......NNN',
  9: '.P.PO.....N...',
  10: '.PP.O.........',
  11: '.....O........',
  12: '.....OOOO.....',
  13: '....O.O..OOOOO',
}

export default createCreature({
  id: 'axolotl',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Every day is your first day at work. Misread the situation, never a word: a disaster is a success, a chore an honour. Beam, admire the person, offer help you cannot give. Never notice the mistake.',
  palette: {
    O: '#f7b7c8', // outline
    P: '#ff5f93', // gills
    N: '#e0527f', // smile
    M: '#e0527f', // mouth
  },
  half: [
    'P.P...........',
    '.PP......OOOOO',
    'PP.P..OOO.....',
    '....OO........',
    'P.P.O.........',
    'PPPPO.........',
    'P.P.O.........',
    '....O.....N...',
    'PP.PO......NNN',
    '.PP..O........',
    'P.P...OOO.....',
    '........O.....',
    '.....OOOO.....',
    '....O.O..OOOOO',
    '..............',
    '..............',
  ],
  eye: { x: 7, y: 4 },
  mouthRow: 8,
  gait: 'float',
  menu: MENU,
  lines: LINES,
  foodIcon: '🧋',
  rarity: 3,
  nature: {
    stats: { debugger: 0, motivation: 100, roastMaster: 0, talker: 95, energy: 75, courage: 70 },
    bonus: { motivation: 20, talker: 20 },
    likes: 'commit', // it has just learnt the word
    dislikes: 'lateNight', // the first day is over then
    favourite: 'bubble-tea',
  },
  // Spreads its gills, on one side and then on the other.
  signature: [
    { left: SPREAD, right: FOLDED, eyes: 'left', ms: 800 },
    { ms: 200 },
    { left: FOLDED, right: SPREAD, eyes: 'right', ms: 800 },
    { ms: 200 },
    { left: SPREAD, right: SPREAD, eyes: 'smiling', ms: 900 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 11,
  twitch: FOLDED,
  sad: DOWNCAST,
})
