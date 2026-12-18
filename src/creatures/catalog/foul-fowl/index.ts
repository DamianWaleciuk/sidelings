import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { CREST_UP, SCREAM, SPECIAL } from './special'

/** The crest lies flat before it goes up. */
const CREST_DOWN: HalfRows = {
  0: '............',
  1: '............',
  2: '....OOO.CCCC',
  3: '...O....CCCC',
}

export default createCreature({
  id: 'foul-fowl',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Every line calls the person a rude name, after thanks and praise too; no kind word, none on health or body. Often swear, in your own language: first letters, then asterisks, never the whole word.',
  palette: {
    O: '#7bd84f', // feathers
    C: '#ff6bb5', // crest
    N: '#ffc93c', // bill and feet
    M: '#ffc93c', // the lower half of the bill
    W: '#4aa8ff', // wings
    P: '#ffe9a8', // breast
    K: '#ff8a3c', // cheeks
    R: '#e8506a', // tongue
    E: '#f5f5f5',
  },
  half: [
    '......CC.C.C',
    '.......CCCCC',
    '....OO..CCCC',
    '...O......CC',
    '...O......NN',
    '...O....NNNN',
    '...O....NNNN',
    '...O....NNNN',
    '...O....NNNN',
    '...OKK...NNN',
    '...OKKK..NNN',
    '...OKK....NN',
    '...O........',
    '.WWO........',
    'WWWO........',
    'WWWO........',
    'WWWO....PPPP',
    'WWWO..PPPPPP',
    '.WW.O.NN.PPP',
    '..W..NNNN.OO',
  ],
  eye: { x: 5, y: 5 },
  hasEyeLine: true, // it looks at people with its lids half down
  mouthRow: 12,
  gait: 'walk',
  // A wing half up and the foot under it off the ground.
  step: {
    12: 'W..O........',
    13: 'WWWO........',
    14: 'WWWO........',
    15: '.W.O........',
    16: '...ONN..PPPP',
    17: '...NNNN.PPPP',
    18: '....O.PPPPPP',
    19: '.....OOOOOOO',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🥜',
  rarity: 4,
  nature: {
    stats: { debugger: 40, motivation: 0, roastMaster: 100, talker: 100, energy: 75, courage: 55 },
    bonus: { roastMaster: 20, talker: 20 },
    likes: 'testsFailed', // something new to be rude about
    dislikes: 'thanks', // it has a name to lose
    favourite: 'cracker',
  },
  // The crest shoots up, and it screams abuse at somebody on either side.
  signature: [
    { left: CREST_DOWN, right: CREST_DOWN, eyes: 'left', ms: 400 },
    { left: CREST_UP, right: CREST_UP, eyes: 'left', ms: 200 },
    { left: SCREAM, right: SCREAM, eyes: 'left', ms: 500 },
    { left: CREST_UP, right: CREST_UP, eyes: 'right', ms: 160 },
    { left: SCREAM, right: SCREAM, eyes: 'right', ms: 500 },
    { left: CREST_DOWN, right: CREST_DOWN, eyes: 'closed', ms: 500 },
  ],
  special: SPECIAL,
  reactions: REACTIONS,
  squashRow: 3, // under the crest, so that the face keeps to its characters
  twitch: { 0: '........CC.C', 1: '.....CCCCCCC' },
  // The crest lies flat, the cheeks have no colour and the wings are on the ground.
  sad: {
    0: '............',
    1: '............',
    2: '....OOO..CCC',
    3: '...O....CCCC',
    9: '...O.....NNN',
    10: '...O.....NNN',
    11: '...O......NN',
    13: '...O........',
    14: '.WWO........',
    15: '.WWO........',
    18: 'WWW.O.NN.PPP',
    19: 'WWWW.NNNN.OO',
  },
})
