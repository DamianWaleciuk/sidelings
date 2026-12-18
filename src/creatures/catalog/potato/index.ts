import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { pose, SITTING, SPECIAL } from './special'

export default createCreature({
  id: 'potato',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'In each line the picture freezes: whole words come two or three times, at another place every time, never parts of words. Then a proud end about how powerful you are.',
  palette: {
    O: '#c99a5b', // skin
    P: '#8a6236', // the dents it calls eyes
    G: '#7ccf5a', // sprout
    M: '#e8806a',
    E: '#f5f5f5',
  },
  half: SITTING,
  eye: { x: 5, y: 8 },
  mouthRow: 13, // the mouth that is always there is its upper lip
  gait: 'hop',
  menu: MENU,
  lines: LINES,
  foodIcon: '🧈',
  rarity: 1,
  nature: {
    stats: { debugger: 10, motivation: 95, roastMaster: 30, talker: 70, energy: 0, courage: 75 },
    bonus: { motivation: 40 },
    likes: 'longTurn', // at last somebody works at its speed
    dislikes: 'install', // no room
    favourite: 'butter',
  },
  // A dashing dance, of which some pictures are missing: it hangs, goes back, catches up in one leap and bows for how smooth that was.
  signature: [
    { ...pose({ skin: 'crouches', top: 'limp', topAt: [0, 2] }), eyes: 'left', ms: 240 },
    { ...pose({ skin: 'stands', top: 'perky', arms: ['flexed', 'flexed'] }), eyes: 'smiling', ms: 200 },
    { ...pose({ skin: 'crouches', top: 'limp', topAt: [0, 2] }), eyes: 'closed', ms: 120 },
    { ...pose({ skin: 'leansLeft', top: 'blownRight', arms: ['hip', 'half'] }), eyes: 'left', ms: 100 },
    { ...pose({ skin: 'stands', arms: ['half', 'down'] }), eyes: 'open', ms: 100 },
    { ...pose({ skin: 'leansRight', top: 'blownLeft', arms: ['up', 'hip'] }), eyes: 'right', ms: 120 },
    // Now it hangs between two pictures.
    { ...pose({ skin: 'stands', top: 'dots1', arms: ['half', 'down'] }), eyes: 'open', ms: 80 },
    { ...pose({ skin: 'leansRight', top: 'dots1', arms: ['up', 'hip'] }), eyes: 'right', ms: 160 },
    { ...pose({ skin: 'stands', top: 'dots2', arms: ['half', 'down'] }), eyes: 'open', ms: 80 },
    { ...pose({ skin: 'leansRight', top: 'dots2', arms: ['up', 'hip'] }), eyes: 'right', ms: 160 },
    { ...pose({ skin: 'stands', top: 'dots3', arms: ['half', 'down'] }), eyes: 'open', ms: 80 },
    { ...pose({ skin: 'leansRight', top: 'dots3', arms: ['up', 'hip'] }), eyes: 'right', ms: 160 },
    // Back to the start, and all that is missing at once.
    { ...pose({ skin: 'leansLeft', top: 'dots1', arms: ['hip', 'half'] }), eyes: 'left', ms: 120 },
    { ...pose({ skin: 'crouches', top: 'dots2', topAt: [0, 2] }), eyes: 'closed', ms: 160 },
    { ...pose({ skin: 'jumps', top: 'perky', arms: ['up', 'up'] }), eyes: 'open', ms: 140 },
    { ...pose({ skin: 'crouches', top: 'limp', topAt: [0, 2] }), eyes: 'closed', ms: 80 },
    { ...pose({ skin: 'stretches', top: 'perky', arms: ['up', 'up'] }), eyes: 'smiling', ms: 280 },
    { ...pose({ skin: 'stands', arms: ['half', 'half'] }), eyes: 'closed', ms: 80 },
    { ...pose({ skin: 'bows', top: 'bowed', topAt: [0, 4], arms: ['hip', 'half'] }), eyes: 'closed', ms: 320 },
    { ...pose({ skin: 'stands', arms: ['hip', 'half'] }), eyes: 'open', ms: 100 },
    { ...pose({ skin: 'leansLeft', top: 'blownLeft', arms: ['hip', 'hip'] }), eyes: 'wink', ms: 320 },
  ],
  special: SPECIAL,
  reactions: REACTIONS,
  squashRow: 7, // over the eyes, so that they keep to their characters
  twitch: { 0: '..........', 1: '...GGG....', 2: '.....GGGGG' },
  // Its leaves hang, and so does its mouth. No dents where the tear runs.
  sad: {
    0: '..........',
    1: '.......GGG',
    2: '.....GGG.G',
    3: '.....G...G',
    4: '......OOOO',
    5: '.GGOOO....',
    6: 'GGOO......',
    7: 'GO........',
    12: 'O.......MM',
    13: 'O.......M.',
    14: 'O.........',
    15: 'O.........',
  },
})
