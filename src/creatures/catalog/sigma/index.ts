import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { DROOP, HEAD, RAISED, SIGNATURE, SPECIAL } from './special'

export default createCreature({
  id: 'sigma',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Short and indifferent, about yourself in the third person, as a narrator would. First the great claim, then a small truth slips out. Never "I", unless by mistake.',
  palette: {
    O: '#6fc7a4', // like a statue that has stood in the rain
    P: '#6fc7a4', // not in the drawing: every palette has it
    H: '#d9ffee', // the light on its hair
    E: '#ffe066', // eyes
    M: '#ff9aa8', // full lips
  },
  // Seen from the side: the face on the left, the ear and the hair on the right.
  half: HEAD,
  faceWidth: 16,
  eye: { x: 4, y: 8 },
  mouthRow: 13, // between its lips, which are in the drawing
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '🪞',
  rarity: 3,
  nature: {
    stats: { debugger: 55, motivation: 60, roastMaster: 95, talker: 20, energy: 10, courage: 100 },
    bonus: { roastMaster: 20, courage: 20 },
    likes: 'design', // it is one
    dislikes: 'thanks', // it never knows what to do with its face
    favourite: 'mirror',
  },
  signature: SIGNATURE,
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 1, // in its hair, so that the face keeps to its characters
  twitch: RAISED,
  sad: DROOP,
})
