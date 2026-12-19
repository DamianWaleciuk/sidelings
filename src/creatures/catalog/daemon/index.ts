import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SIGNATURE, SPECIAL } from './special'

export default createCreature({
  id: 'daemon',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'It whispers like a friend: a small temptation, then the assurance that nobody will see. Sometimes it is a question, a price or a list, and at times the assurance gives it away.',
  palette: {
    O: '#ff4d5a', // skin
    H: '#ffe3b0', // horns
    W: '#fff6e8', // teeth
    M: '#fff6e8',
    D: '#ff5ca8', // the tip of its tail
    P: '#ff9aa2', // puffed cheeks
    K: '#d9b28c', // a plaster
    E: '#ffd84a',
  },
  // It holds the tip of its tail before it, so that the thing does not give it away.
  half: [
    '..H.........',
    '.HH...OOO...',
    '.HHH.O...O..',
    '..HHO.....OO',
    '....O.......',
    '....O.......',
    'O...O.......',
    'OO..O.......',
    '.OOOO.W.....',
    '.O..O.WW....',
    '..O.O..WWWWW',
    '...OO...W.W.',
    '.....OO....D',
    '.....O....DD',
    '...O.O...DDD',
    '..O.O...DD.D',
    '..O.OOO....O',
    '...OOOO....O',
    '.....O.....O',
    '...OOOOOOOOO',
  ],
  eye: { x: 7, y: 5 },
  mouthRow: 9,
  gait: 'walk',
  // On tiptoe: one claw is up, and the foot under it is off the ground.
  step: {
    12: '.O.O.OO....D',
    13: '.OOOO.....DD',
    14: '..OO.....DDD',
    15: '....O...DD.D',
    16: '....O......O',
    17: '.....OOO...O',
    18: '.......O...O',
    19: '........OOOO',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🌶️',
  rarity: 3,
  nature: {
    stats: { debugger: 90, motivation: 85, roastMaster: 60, talker: 60, energy: 10, courage: 35 },
    bonus: { debugger: 20, motivation: 20 },
    likes: 'rush', // who hurries looks at nothing
    dislikes: 'tests', // they tell on people
    favourite: 'forbidden-apple',
  },
  signature: SIGNATURE,
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 4, // over the eyes, so that they keep to their characters
  // An ear pricks up.
  twitch: { 4: 'O...O.......', 5: 'OO..O.......', 6: 'O.O.O.......', 7: '.O.OO.......', 8: '.O..O.W.....' },
  // The ears hang, the grin is gone and the tail lies on the floor.
  sad: {
    6: '....O.......',
    7: '....O.......',
    8: '...OO.......',
    9: '..O.O.......',
    10: '.O..O......W',
    11: 'OOOOO.....W.',
    12: '.....OO.....',
    13: '....O.......',
    14: '...O........',
    15: '..O.........',
    16: '..O.......DD',
    17: '..O.....DDDD',
    18: '.OOO..DDDDDD',
    19: '.OOOOO..DD.D',
  },
})
