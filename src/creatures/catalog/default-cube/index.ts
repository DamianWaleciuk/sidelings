import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { CUBE, DROOP, SIGNATURE, SPECIAL, STARTLED } from './special'

export default createCreature({
  id: 'default-cube',
  about: ABOUT,
  personality: PERSONALITY,
  manner: 'Every line haggles for its life: first a plea not to be deleted, then exactly one reason to keep it, and the reason is a poor one.',
  palette: {
    O: '#ff9d3c', // the outline of a thing that is selected
    P: '#ff9d3c', // not in the drawing: every palette has it
    G: '#8f96a3', // edges where two sides meet, and shade
    N: '#f08fa9', // nose, mouth and heart
    L: '#ffe1b8', // plaster
  },
  half: CUBE,
  faceWidth: 16,
  eye: { x: 3, y: 8 },
  mouthRow: 9,
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '🧊',
  rarity: 1,
  nature: {
    stats: { debugger: 65, motivation: 50, roastMaster: 30, talker: 85, energy: 50, courage: 0 },
    bonus: { talker: 40 },
    likes: 'design', // it is in every scene, for a while
    dislikes: 'refactor', // that begins with deleting
    favourite: 'sugar-cube',
  },
  signature: SIGNATURE,
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 6, // above the eyes, where its sides are plain
  twitch: STARTLED,
  sad: DROOP,
})
