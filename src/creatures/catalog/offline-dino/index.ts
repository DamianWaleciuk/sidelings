import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { DINO, DROOP, FLICKED, SIGNATURE, SPECIAL } from './special'

export default createCreature({
  id: 'offline-dino',
  about: ABOUT,
  personality: PERSONALITY,
  manner: 'Very short, quiet sentences, two or three of them. The first holds a small hope and the last one drops. Never an exclamation mark.',
  palette: {
    O: '#7fae9a', // outline
    P: '#7fae9a', // not in the drawing: every palette has it
    M: '#7fae9a', // its mouth is a line of the outline
    S: '#f0a35e', // the crest down its back
    V: '#e9dcae', // the aerial
  },
  // Seen from the side: the nose on the left, the tail on the right.
  half: DINO,
  faceWidth: 12,
  hasOneEye: true,
  eye: { x: 9, y: 5 },
  mouthRow: 8,
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '🍪',
  rarity: 3,
  nature: {
    stats: { debugger: 75, motivation: 0, roastMaster: 55, talker: 70, energy: 95, courage: 45 },
    bonus: { energy: 40 },
    likes: 'sameFile', // that one is here, and needs no network
    dislikes: 'push', // it would need a signal
    favourite: 'cookie',
  },
  signature: SIGNATURE,
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 12, // under its chin, so that the face keeps to its characters
  twitch: FLICKED,
  sad: DROOP,
})
