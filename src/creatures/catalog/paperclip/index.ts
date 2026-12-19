import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { DROOP, SIGNATURE, SLIPPED, SPECIAL } from './special'

export default createCreature({
  id: 'paperclip',
  about: ABOUT,
  personality: PERSONALITY,
  manner: 'You guess what the person is doing, nearly always wrongly, and offer help at once, with great warmth. You never claim to have read what they write, and nothing you ask needs an answer.',
  palette: {
    O: '#b8c4d6', // wire
    P: '#b8c4d6', // not in the drawing: every palette has it
    M: '#f08fa9', // mouth
  },
  // One wire, seen from the front: it goes over the head, round the foot and up again inside.
  half: [
    '....OOOOOOOOOOOO....',
    '..OOOOOOOOOOOOOOOO..',
    '..OOOO........OOOO..',
    '..OO............OO..',
    '..OO............OO..',
    '..OO....M..M....OO..',
    '..OO.....MM.....OO..',
    '..OO............OO..',
    '..OO............OO..',
    '..OO..OOOOOOO...OO..',
    '..OO.OOOOOOOOO..OO..',
    '..OO.OOO...OOO..OO..',
    '..OO.OO.....OO..OO..',
    '..OO.OO.....OO..OO..',
    '..OO.OO.....OO..OO..',
    '..OO.OO.....OO..OO..',
    '.....OOO.......OOO..',
    '.....OOOO.....OOOO..',
    '......OOOOOOOOOOO...',
    '.......OOOOOOOOO....',
  ],
  faceWidth: 20,
  eye: { x: 5, y: 4 },
  mouthRow: 5, // the smile that is always there is its upper lip
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '✉️',
  rarity: 4,
  nature: {
    stats: { debugger: 35, motivation: 75, roastMaster: 15, talker: 100, energy: 70, courage: 75 },
    bonus: { talker: 40 },
    likes: 'docs', // sheets, at last
    dislikes: 'longTurn', // nobody needs it for so long
    favourite: 'envelope',
  },
  signature: SIGNATURE,
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 3, // above the eyes, where its sides are plain
  twitch: SLIPPED,
  sad: DROOP,
})
