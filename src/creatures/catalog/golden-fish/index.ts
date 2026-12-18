import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { BOUNCE, DROOP, FISH, FOLD, SPECIAL } from './special'

export default createCreature({
  id: 'golden-fish',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Every line announces, with dignity, that a wish has been granted. The second sentence is the catch: it was granted to the letter, and so wrongly.',
  palette: {
    O: '#ffb52e', // body
    P: '#ffb52e', // not in the drawing: every palette has it
    N: '#ff6b7e', // lips, which are its nose here
    M: '#ff6b7e', // lips
    F: '#ff8a2b', // fins and tail
    S: '#ffe08a', // scales
    C: '#fff3b0', // crown
  },
  // Seen from the side: the crown on its head on the left, the tail on the right.
  half: FISH,
  faceWidth: 8,
  hasOneEye: true,
  eye: { x: 4, y: 10 },
  mouthRow: 12,
  gait: 'float',
  menu: MENU,
  lines: LINES,
  foodIcon: '🐚',
  rarity: 5,
  nature: {
    stats: { debugger: 95, motivation: 50, roastMaster: 70, talker: 75, energy: 15, courage: 95 },
    bonus: { debugger: 20, courage: 20 },
    likes: 'release', // everybody wishes for one
    dislikes: 'database', // it looks like a net
    favourite: 'pearl',
  },
  // Two slow waves of its tail, and the crown hops a little later.
  signature: [
    { left: FOLD, eyes: 'left', ms: 280 },
    { left: BOUNCE, eyes: 'left', ms: 200 },
    { eyes: 'left', ms: 360 },
    { left: FOLD, eyes: 'left', ms: 280 },
    { left: BOUNCE, eyes: 'closed', ms: 200 },
    { eyes: 'closed', ms: 120 },
    { eyes: 'smiling', ms: 800 },
  ],
  special: SPECIAL,
  reactions: REACTIONS,
  squashRow: 5, // in the spikes of the crown, so that the face keeps to its characters
  twitch: FOLD,
  sad: DROOP,
})
