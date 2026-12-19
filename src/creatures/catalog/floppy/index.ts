import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { DISK, DROOP, SIGNATURE, SLIPPED, SPECIAL } from './special'

export default createCreature({
  id: 'floppy',
  about: ABOUT,
  personality: PERSONALITY,
  manner: 'Every line opens with a boast about something you own, and in the same breath it slips out that it is only a pointer to it, or that it worked at somebody else\'s place.',
  palette: {
    O: '#5b8def', // plastic
    P: '#5b8def', // not in the drawing: every palette has it
    S: '#dfe7f0', // shutter and hub
    L: '#f3dca0', // label
    R: '#ff4d5e', // the arrow on it
    B: '#9a6a4c', // the disk inside
    M: '#ff9ab0',
    E: '#dfe7f0', // as the shutter, which covers the eyes
  },
  half: DISK,
  faceWidth: 20,
  eye: { x: 5, y: 8 },
  mouthRow: 9, // the smile that is always there is its upper lip
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '🧃',
  rarity: 1,
  nature: {
    stats: { debugger: 0, motivation: 70, roastMaster: 10, talker: 100, energy: 40, courage: 60 },
    bonus: { talker: 40 },
    likes: 'install', // it has done that to everything, in a way
    dislikes: 'database', // that does not fit on it
    favourite: 'juice-box',
  },
  signature: SIGNATURE,
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 7, // between the shutter and the eyes
  twitch: SLIPPED,
  sad: DROOP,
})
