import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { HALF, SIGNATURE, SPECIAL } from './special'

export default createCreature({
  id: 'mimic',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'It praises itself like a salesperson: as an advert, a label, a guarantee, a review by itself or a single word. At the very end its hunger slips out. Never a word of money.',
  palette: {
    O: '#b9793f', // boards
    G: '#ffd257', // corners, bands and the lock
    W: '#f5efdc', // teeth
    R: '#e8506a', // tongue
    M: '#e8506a',
    E: '#ffe066',
    P: '#f0839a', // not in the drawing: every palette has it
  },
  half: HALF,
  eye: { x: 8, y: 4 },
  mouthRow: 8,
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '🗝️',
  rarity: 4,
  nature: {
    stats: { debugger: 65, motivation: 90, roastMaster: 40, talker: 95, energy: 5, courage: 75 },
    bonus: { talker: 20, motivation: 20 },
    likes: 'install', // something is being unpacked
    dislikes: 'docs', // they say what is in a thing before it is opened
    favourite: 'backpack',
  },
  signature: SIGNATURE,
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 3, // over the eyes, where its sides are plain
  // A corner of the lid comes off its nails.
  twitch: { 0: '.GG..GGOOOOOOO', 1: 'GGG.GG........', 2: 'G.GGOOOOOOOOOO' },
  // The lid sinks, the teeth are small and the tongue lies on the floor.
  sad: {
    0: '..............',
    1: '......GGGOOOOO',
    2: '...GGGG.......',
    3: '.GGG..OOOOOOOO',
    8: '.WW.WW........',
    9: '.WW.WW........',
    10: '..............',
    12: 'O.............',
    13: 'O..........RRR',
    14: 'O..WW.WW..RRRR',
    15: 'O..WW.WW..RRRR',
    16: 'OOOO......RRRR',
    17: 'GG........RRRR',
    18: 'GGG...RRRRRRRR',
    19: 'GGGG..RRRRRRRR',
  },
})
