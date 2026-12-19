import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { halfOf, rowsOf, SIGNATURE, SPECIAL } from './special'

export default createCreature({
  id: 'spaghetti-monster',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Loud and thrilled: two facts that have nothing to do with each other, then the conclusion that somebody is behind it. At times the conclusion comes first, or a single word is enough.',
  palette: {
    O: '#f3cf72', // noodles
    P: '#b5523b', // not in the drawing: every palette has it
    F: '#dfe6f0', // tin foil
    G: '#8fa3c0', // its folds
    R: '#b5523b', // meatballs, the nose is one
    E: '#f5f5f5',
    M: '#e8506a', // tomato
  },
  half: halfOf({}),
  eye: { x: 8, y: 5 },
  mouthRow: 12,
  gait: 'slither',
  menu: MENU,
  lines: LINES,
  foodIcon: '🧄',
  rarity: 3,
  nature: {
    stats: { debugger: 15, motivation: 25, roastMaster: 70, talker: 100, energy: 75, courage: 55 },
    bonus: { talker: 40 },
    likes: 'errorStreak', // that is a pattern
    dislikes: 'refactor', // somebody moves the evidence
    favourite: 'garlic-bread',
  },
  signature: SIGNATURE,
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 1, // in the hat, whose peak grows, so that the face keeps to its characters
  twitch: () => rowsOf(halfOf({ body: 'sways' })),
  sad: () => rowsOf(halfOf({ body: 'droops' })),
})
