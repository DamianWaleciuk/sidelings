import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { EYE, HALF, slideHead, SPECIAL } from './special'

export default createCreature({
  id: 'glitchy-goat',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Short release notes: what you broke, removed or added, stated as a change in the new version. Then a few deadpan words that make clear it was meant to be so.',
  palette: {
    O: '#e9e4d8', // coat
    H: '#b08d5c', // horns
    P: '#f0a0b0', // ears
    N: '#f0a0b0', // nose
    M: '#f0a0b0', // mouth, in the colour of the nose
    V: '#d9b36a', // beard
    K: '#8a6f4d', // hooves
    E: '#ffd257',
  },
  half: HALF,
  eye: EYE,
  mouthRow: 14,
  gait: 'glitch',
  menu: MENU,
  lines: LINES,
  foodIcon: '🥫',
  rarity: 2,
  nature: {
    stats: { debugger: 0, motivation: 45, roastMaster: 35, talker: 30, energy: 100, courage: 100 },
    bonus: { energy: 20, courage: 20 },
    likes: 'bug', // it made that one itself
    dislikes: 'tests', // they spoil all the fun
    favourite: 'traffic-cone',
  },
  // Its head slides off its neck, trembles there and snaps back. The eyes are late, so for a while there are too many.
  signature: [
    { eyes: 'left', ms: 300 },
    { ...slideHead(4), eyes: 'left', ms: 700 },
    { ...slideHead(3), eyes: 'left', ms: 80 },
    { ...slideHead(4), eyes: 'left', ms: 80 },
    { ...slideHead(3), eyes: 'left', ms: 80 },
    { ...slideHead(4), eyes: 'left', ms: 500 },
    { eyes: 'closed', ms: 200 },
    { eyes: 'smiling', ms: 800 },
  ],
  special: SPECIAL,
  reactions: REACTIONS,
  squashRow: 4, // in the horns, so that the face keeps to its characters
  twitch: {
    4: 'OO.....HHH..',
    5: '.OPO...HHOOO',
    6: '..PPOO......',
    7: '..OPPO......',
  },
  // The ears hang, and the jaw as well.
  sad: {
    5: '.......HHOOO',
    6: '.....O......',
    7: '...OOO......',
    8: '..OOOO......',
    9: '.OPPOO......',
    10: 'OPPPOO......',
    11: 'OPPOOO......',
    12: '.OO..O....NN',
    13: '...OOO....NN',
    14: '...OOO......',
    15: '...OOO......',
    16: '..KKKKOOOOVV',
    18: '.KK..K....VV',
    19: '.KK..K.....V',
  },
})
