import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SIGNATURE, SPECIAL } from './special'

export default createCreature({
  id: 'skeleton',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Polite and unhurried, it measures every matter, however small, with a length of time far too long for it, told as if that were nothing. It is cheerful about that and never blames anybody for it.',
  palette: {
    O: '#eceff4', // bones
    M: '#eceff4',
    P: '#ffdf6b', // its ticket
    E: '#b4d88a', // a mossy light in the sockets
    V: '#5f9f58', // moss that grew on it while it waited
    F: '#ff9fc0', // the flower in the moss
  },
  half: [
    '........V.F.',
    '......OOVVFF',
    '.....OOOVVFF',
    '.....O....OO',
    '.....O....OO',
    '.....O....OO',
    '.....O....O.',
    '.....O....O.',
    '......O.OOOO',
    '.......O....',
    '.......OOOOO',
    '........OOOO',
    '...........O',
    '...OOOOOOOOO',
    '..O........O',
    '..O..OOOOOOO',
    '.O.........O',
    '.O....OOOOOO',
    'OOO........O',
    'OO.OOO..OOOO',
  ],
  eye: { x: 7, y: 5 },
  mouthRow: 8,
  gait: 'walk',
  // A bony hand is up, and the foot under it is off the ground.
  step: {
    12: 'O.O........O',
    13: 'O.OOOOOOOOOO',
    14: 'OOO........O',
    15: '.OO..OOOOOOO',
    16: '...........O',
    17: '...OOOOOOOOO',
    18: '...OO......O',
    19: '........OOOO',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🎃',
  rarity: 2,
  nature: {
    stats: { debugger: 30, motivation: 55, roastMaster: 40, talker: 75, energy: 10, courage: 100 },
    bonus: { courage: 40 },
    likes: 'longTurn', // at last somebody else who has time
    dislikes: 'rush', // it has only just sat down
    favourite: 'cold-coffee',
  },
  signature: SIGNATURE,
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 4, // over the eyes, so that they keep to their characters
  // The flower turns to the side.
  twitch: { 0: '.......V..FF', 1: '......OOVFFF' },
  // The jaw hangs, with room for a tear, the ribs lie upon each other and the arms on the ground.
  sad: {
    8: '.....O....OO',
    9: '.....O....O.',
    10: '.....O......',
    11: '.....O......',
    12: '......O...O.',
    13: '.......OOOOO',
    14: '...........O',
    15: '...OOOOOOOOO',
    16: '..O.OOOOOOOO',
    17: '..O........O',
    18: '.OO..OOOOOOO',
    19: 'OO.OOOO.OOOO',
  },
})
