import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'

/** All its teeth, above both paws. */
const TEETH: HalfRows = {
  7: 'WW..OO......NN',
  8: 'WWO...O.FFFFFF',
  9: 'WWOO..O.F.FF.F',
  10: 'WWOOO.O.FF.FF.',
  11: 'WWOOOO..FFFFFF',
}

/** The same, with a paw up to strike. */
const PAW_UP: HalfRows = {
  ...TEETH,
  6: 'OOO.OO........',
  7: 'OOOOOO......NN',
  8: 'C.C.C.O.FFFFFF',
  9: 'C.C.C.O.F.FF.F',
  10: 'C.C.C.O.FF.FF.',
  11: '........FFFFFF',
  12: '..............',
  13: '..............',
  14: '..............',
  15: '..............',
}

/** And drawn through the ground, which flies. */
const PAW_DOWN: HalfRows = {
  ...TEETH,
  12: 'WWWWWW..G..G..',
  13: '..C.C.C....G..',
  14: '...C.C.C..G..G',
  15: '....C.C..GGGGG',
}

export default createCreature({
  id: 'honey-badger',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Two or three flat sentences, eight words in all, full stops only. Danger as a dull chore, then a dry turn. Vary the danger. Never exclaim, never ask, never say that you do not care.',
  palette: {
    O: '#9c8878', // dark lower half
    P: '#9c8878', // not in the drawing: every palette has it
    W: '#e9e6dc', // pale mantle
    C: '#e9e6dc', // claws
    F: '#fffdf2', // teeth
    G: '#b98a4e', // what it digs up
    N: '#e0707a', // nose
    M: '#e0707a', // mouth
  },
  half: [
    '......WWWWWWWW',
    '....WWWWWWWWWW',
    '...WWWWWWWWWWW',
    '...WWW........',
    '..OOO.........',
    '..OOO.........',
    '.W..OO........',
    'WW..OO......NN',
    'WWO..OOO....NN',
    'WWOO..OOOO....',
    'WWOOO...OOO...',
    'WWOOOO....OONN',
    'WWOOOO........',
    '.C.C.C........',
    '.C.C.C........',
    '.C.C.C........',
  ],
  eye: { x: 8, y: 5 },
  mouthRow: 9,
  gait: 'walk',
  step: {
    6: 'OOO.OO........',
    7: 'OOOOOO......NN',
    8: 'C.C.C.OO....NN',
    9: 'C.C.C.OOOO....',
    10: 'C.C.C...OOO...',
    11: '..........OONN',
    12: '..............',
    13: '..............',
    14: '..............',
    15: '..............',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🍯',
  rarity: 3,
  nature: {
    stats: { debugger: 60, motivation: 30, roastMaster: 70, talker: 30, energy: 80, courage: 100 },
    likes: 'bug', // lunch
    dislikes: 'thanks', // it did nothing for anybody
    favourite: 'beehive',
  },
  // Bares its teeth and scratches the ground, one paw after the other, and is done with it.
  signature: [
    { left: TEETH, right: TEETH, ms: 600 },
    { left: PAW_UP, right: TEETH, eyes: 'left', ms: 220 },
    { left: PAW_DOWN, right: TEETH, eyes: 'left', ms: 260 },
    { left: PAW_UP, right: TEETH, eyes: 'left', ms: 220 },
    { left: PAW_DOWN, right: TEETH, eyes: 'left', ms: 260 },
    { left: TEETH, right: PAW_UP, eyes: 'right', ms: 220 },
    { left: TEETH, right: PAW_DOWN, eyes: 'right', ms: 260 },
    { eyes: 'closed', ms: 900 },
  ],
  squashRow: 12,
  // An ear folds away under the mantle.
  twitch: { 4: '...OO.........', 5: '....O.........' },
  // Its cheeks fall in, and the corners of its mouth.
  sad: {
    4: '...OO.........',
    5: '....O.........',
    8: 'WWO..OO.....NN',
    9: 'WWOO..OO......',
    10: 'WWOOO..O....NN',
    11: 'WWOOOO....OO..',
  },
})
