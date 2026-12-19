import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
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
    E: '#7cc0ff', // a light deep in the sockets
  },
  half: [
    '........OOOO',
    '......OOOOOO',
    '.....OOOOOOO',
    '....OO....OO',
    '....OO....OO',
    '....OO....OO',
    '....OO....O.',
    '....OO....O.',
    '.....OOOOOOO',
    '......OO.O..',
    '......O.....',
    '.......OOOOO',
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
  reactions: REACTIONS,
  squashRow: 2, // in the forehead, so that the eyes keep to their characters
  // The top of its skull comes loose.
  twitch: { 0: '......OOOO.O' },
  // The jaw hangs, with room for a tear, the ribs lie upon each other and the arms on the ground.
  sad: {
    8: '....OO....OO',
    9: '....OO....O.',
    10: '.....O......',
    11: '.....O......',
    12: '.....OO...O.',
    13: '......OOOOOO',
    14: '...........O',
    15: '...OOOOOOOOO',
    16: '..O.OOOOOOOO',
    17: '..O........O',
    18: '.OO..OOOOOOO',
    19: 'OO.OOOO.OOOO',
  },
})
