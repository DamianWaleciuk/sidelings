import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { pose, SPECIAL } from './special'

/** Yapping at somebody on one side: the beak open, shut, open again and slowly shut. */
const yap = (gaze: 'left' | 'right', wings: readonly ['rest' | 'half', 'rest' | 'half']) =>
  ([['wide', 'up', 120], ['shut', 'half', 80], ['wide', 'wide', 120], ['ajar', 'up', 80], ['shut', 'half', 120]] as const).map(
    ([beak, crest, ms]) => ({ ...pose({ beak, crest, wings, turn: gaze === 'left' ? -2 : 2 }), eyes: gaze, ms }),
  )

export default createCreature({
  id: 'foul-fowl',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Every line calls the person a rude name, after thanks and praise too; no kind word, none on health or body. Often swear, in your own language: first letters, then asterisks, never the whole word.',
  palette: {
    O: '#7bd84f', // feathers
    C: '#ff6bb5', // crest
    N: '#ffc93c', // bill and feet
    M: '#ffc93c', // the lower half of the bill
    W: '#4aa8ff', // wings
    P: '#ffe9a8', // breast
    K: '#ff8a3c', // cheeks
    R: '#e8506a', // tongue
    E: '#f5f5f5',
  },
  half: [
    '......CC.C.C',
    '.......CCCCC',
    '....OO..CCCC',
    '...O......CC',
    '...O......NN',
    '...O....NNNN',
    '...O....NNNN',
    '...O....NNNN',
    '...O....NNNN',
    '...OKK...NNN',
    '...OKKK..NNN',
    '...OKK....NN',
    '...O........',
    '.WWO........',
    'WWWO........',
    'WWWO........',
    'WWWO....PPPP',
    'WWWO..PPPPPP',
    '.WW.O.NN.PPP',
    '..W..NNNN.OO',
  ],
  eye: { x: 5, y: 5 },
  hasEyeLine: true, // it looks at people with its lids half down
  mouthRow: 12,
  gait: 'walk',
  // A swagger: the wing is flung up and the foot under it comes high off the ground.
  step: {
    8: 'W..O....NNNN',
    9: 'WW.OKK...NNN',
    10: 'WWWOKKK..NNN',
    11: 'WWWOKK....NN',
    12: '.WWO........',
    13: '..WO........',
    14: '...O........',
    15: '...O........',
    16: '..NNNN..PPPP',
    17: '.NNNNNN.PPPP',
    18: '....O.PPPPPP',
    19: '.....OOOOOOO',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🥜',
  rarity: 4,
  nature: {
    stats: { debugger: 40, motivation: 0, roastMaster: 100, talker: 100, energy: 75, courage: 55 },
    bonus: { roastMaster: 20, talker: 20 },
    likes: 'testsFailed', // something new to be rude about
    dislikes: 'thanks', // it has a name to lose
    favourite: 'cracker',
  },
  // It looks somebody over, mocks them to both sides, waves them off, blows a raspberry and turns its beak up, with one eye on what they say to that.
  signature: () => [
    { ...pose({ crest: 'flat' }), eyes: 'left', ms: 300 },
    { ...pose({ crest: ['half', 'flat'] }), eyes: 'left', ms: 80 },
    { ...pose({ crest: ['up', 'half'] }), eyes: 'open', ms: 80 },
    { ...pose({ crest: 'wide' }), eyes: 'open', ms: 200 },
    ...yap('left', ['half', 'rest']),
    ...yap('right', ['rest', 'half']),
    { ...pose({ crest: 'half', wings: ['rest', 'out'] }), eyes: 'closed', ms: 100 },
    { ...pose({ crest: 'half', wings: ['rest', 'up'] }), eyes: 'closed', ms: 140 },
    { ...pose({ beak: 'tongueLong', crest: 'up', wings: ['rest', 'out'] }), eyes: 'smiling', ms: 160 },
    { ...pose({ beak: 'tongue', crest: 'wide', wings: 'half' }), eyes: 'smiling', ms: 120 },
    { ...pose({ beak: 'tongueOver', crest: 'up', wings: 'out' }), eyes: 'smiling', ms: 120 },
    { ...pose({ beak: 'up', crest: 'backWide', wings: 'half' }), eyes: 'closed', ms: 240 },
    // Is anybody still looking? Go away.
    { ...pose({ beak: 'up', crest: 'back', wings: ['half', 'rest'] }), eyes: 'wink', ms: 240 },
    { ...pose({ beak: 'up', crest: 'backWide', wings: ['out', 'rest'] }), eyes: 'closed', ms: 100 },
    { ...pose({ beak: 'up', crest: ['tucked', 'back'], wings: ['up', 'rest'] }), eyes: 'closed', ms: 140 },
    { ...pose({ beak: 'up', crest: 'backWide', wings: ['out', 'rest'] }), eyes: 'closed', ms: 120 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 3, // under the crest, so that the face keeps to its characters
  twitch: { 0: '.CCC....CC.C', 1: '..CCCCCCCCCC' },
  // The crest lies flat, the cheeks have no colour and the wings are on the ground.
  sad: {
    0: '............',
    1: '............',
    2: '....OOO..CCC',
    3: '...O....CCCC',
    9: '...O.....NNN',
    10: '...O.....NNN',
    11: '...O......NN',
    13: '...O........',
    14: '.WWO........',
    15: '.WWO........',
    18: 'WWW.O.NN.PPP',
    19: 'WWWW.NNNN.OO',
  },
})
