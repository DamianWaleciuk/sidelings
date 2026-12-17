import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** All its teeth, in the lower half of its face. */
const TEETH: HalfRows = {
  8: 'WW.OOOOOFFFFFF',
  9: 'WW..OOOOF.FF.F',
  10: 'WWW..OOOFF.FF.',
  11: 'WWWW..OOFFFFFF',
}

/** The same, with a paw up to strike. */
const PAW_UP: HalfRows = {
  ...TEETH,
  6: 'OOO.O.........',
  7: 'OOOOOO......NN',
  8: 'C.C.C.OOFFFFFF',
  9: 'C.C.C.OOF.FF.F',
  10: 'C.C.C.OOFF.FF.',
  11: '......OOFFFFFF',
  12: '..............',
  13: '..............',
  14: '..............',
  15: '..............',
}

/** One ear folded down, as in `twitch`. */
const EAR_DOWN: HalfRows = {
  0: '......WWWWWWWW',
  1: '....WWWWWWWWWW',
  2: '.OO.WWWWWWWWWW',
  3: 'OOOOWW........',
  4: 'O.OOOO........',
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
    '..OO..WWWWWWWW',
    '.OOOWWWWWWWWWW',
    '.OOOWWWWWWWWWW',
    '..OOWW........',
    '..OOOO........',
    '..OOO.........',
    '..OOO.........',
    '..OOOO......NN',
    'WW.OOOO...OONN',
    'WW..OOOOOOOO..',
    'WWW..OOOOOOO..',
    'WWWW...OOOOONN',
    'WWWWOO........',
    'WWOOOO........',
    '.OOOOO........',
    '.O.O.O........',
  ],
  eye: { x: 8, y: 5 },
  mouthRow: 9,
  gait: 'walk',
  step: {
    6: 'OOO.O.........',
    7: 'OOOOOO......NN',
    8: 'C.C.C.O...OONN',
    9: 'C.C.C.OOOOOO..',
    10: 'C.C.C.OOOOOO..',
    11: '.......OOOOONN',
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
    stats: { debugger: 65, motivation: 25, roastMaster: 75, talker: 15, energy: 60, courage: 100 },
    bonus: { courage: 40 },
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
  special: SPECIAL,
  reactions: REACTIONS,
  squashRow: 12,
  // An ear folds down.
  twitch: EAR_DOWN,
  // Both ears down, and the corners of its mouth.
  sad: {
    ...EAR_DOWN,
    8: 'WW.OOOO.....NN',
    9: 'WW..OOOO......',
    10: 'WWW..OOO....NN',
    11: 'WWWW..OO..OO..',
  },
})
