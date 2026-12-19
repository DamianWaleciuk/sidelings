import { createCreature, type HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SIGNATURE, SPECIAL } from './special'

/** The claw on one side snaps shut. */
const SNAP: HalfRows = { 0: '..CCC.........', 1: '.CCCCC........', 2: 'CCCCCC........', 3: 'CCCCCC........', 4: 'OOOOOO........', 5: 'OOOOOO........' }

export default createCreature({
  id: 'crab',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Whatever it is about, every line ends with having to write that thing anew, from scratch: as a plan, a sigh, an offer, a threat or a slip. It never calls the code bad, it just cannot leave it alone.',
  palette: {
    O: '#f0604f', // shell
    C: '#ffe0b8', // tips of the claws
    P: '#ffa08c', // cheeks
    M: '#ffd257',
    E: '#f5f5f5',
  },
  half: [
    '..CC..........',
    '.CCC..CC......',
    'CCC...CC......',
    'CCC...CC......',
    'OOO..OOO......',
    'OOOOOOOO......',
    '.OOOOOO.......',
    '..OOOO........',
    '...OO....OO...',
    '...OO....OO...',
    '....OOOOOOOOOO',
    '....OOOOOOOOOO',
    '.OOOOO........',
    'O..OOO..PP....',
    'O.OOOO..PP...M',
    '.O..OO........',
    '.O.OOOO.......',
    '...O..OOOOOOOO',
    '..O..OO..OOOOO',
    '..O..O........',
  ],
  eye: { x: 9, y: 5 },
  mouthRow: 13,
  gait: 'walk',
  // The feet of one side go ahead, and the claw over them shuts.
  step: {
    ...SNAP,
    12: '..OOOO........',
    13: 'OO.OOO..PP....',
    15: 'O.O..OO.......',
    16: 'O..OOOO.......',
    17: 'O.O...OOOOOOOO',
    18: '.O..OOO..OOOOO',
    19: '.O.O..........',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '⚙️',
  rarity: 2,
  nature: {
    stats: { debugger: 85, motivation: 100, roastMaster: 35, talker: 70, energy: 15, courage: 5 },
    bonus: { motivation: 20, debugger: 20 },
    likes: 'refactor', // at last somebody else who begins anew
    dislikes: 'sameFile', // patched again, and not written again
    favourite: 'gear',
  },
  signature: SIGNATURE,
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 3, // in the claws, so that the eyes keep to their characters
  twitch: SNAP,
  // The claws hang to the ground, the shell sinks and the eyes hang off the bent tips of their stalks, with room for a tear under them.
  sad: {
    0: '..............',
    1: '..............',
    2: '..............',
    3: '..............',
    4: '............O.',
    5: '...........EO.',
    6: '...........EO.',
    7: '............O.',
    8: '..OOO.......O.',
    9: '.OOOOO......O.',
    10: '.OO.OO......O.',
    11: 'OOO..OOO....OO',
    12: 'OOOO..OOOOOO..',
    13: 'OO.OO.O......M',
    14: 'OO.OO.O.....M.',
    15: 'OO..O.O.......',
    16: 'CC.CC.O.......',
    17: 'CC.CC..OOOOOOO',
    18: 'CC..C.OO.OOOOO',
    19: '.C....O..O....',
  },
})
