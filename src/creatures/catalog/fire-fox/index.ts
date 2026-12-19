import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { EARS_DOWN, EAR_FLICK, HALF, TAILS_UP, WAVE } from './poses'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

export default createCreature({
  id: 'fire-fox',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Speak in short, gruff growls from far above, and call the reader "brat". Any praise slips out by accident and is taken back in the next breath.',
  palette: {
    O: '#ff8a1a',
    R: '#e8621a',
    A: '#ffb347',
    K: '#9a3412',
    P: '#ffb36b',
    W: '#fff4e0',
    N: '#7a2e14',
    M: '#7a2e14',
    E: '#ff2e2e',
  },
  half: HALF,
  eye: { x: 8, y: 13 },
  mouthRow: 17,
  gait: 'walk',
  step: {
    20: 'RR...O....OOOO',
    21: 'R.R..O...OO...',
    22: 'R..R.O...OO...',
    23: '.RRROOOOO.....',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🍜',
  rarity: 5,
  nature: {
    stats: { debugger: 45, motivation: 75, roastMaster: 90, talker: 15, energy: 75, courage: 100 },
    bonus: { roastMaster: 15, courage: 25 },
    likes: 'release',
    dislikes: 'login',
    favourite: 'fried-tofu',
  },
  signature: [
    { eyes: 'boredLeft', ms: 600 },
    { left: WAVE[0], right: WAVE[0], eyes: 'boredRight', ms: 160 },
    { left: WAVE[1], right: WAVE[1], eyes: 'boredRight', ms: 160 },
    { left: WAVE[2], right: WAVE[2], eyes: 'boredRight', ms: 160 },
    { left: WAVE[3], right: WAVE[3], eyes: 'boredRight', ms: 160 },
    { left: TAILS_UP, right: TAILS_UP, eyes: 'smiling', ms: 900 },
    { eyes: 'boredLeft', ms: 500 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 21,
  twitch: EAR_FLICK,
  sad: EARS_DOWN,
})
