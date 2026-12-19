import { once } from '../../model/late'
import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { pose, rowsOf, SITTING, SPECIAL } from './special'

/** It sinks and lies in its own tear, which has the colour of the characters under the eye. No fleck is where the tear runs. */
const SULKING = once(() => rowsOf({ skin: 'sulks', mouth: 'frown' }))
const SAD = once(() => ({ ...SULKING(), 17: SULKING()[17]!.slice(0, 6) + '....' + SULKING()[17]!.slice(10), 19: SULKING()[19]!.slice(0, 6) + 'TTTT' + SULKING()[19]!.slice(10) }))

export default createCreature({
  id: 'potato',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'In each line the picture freezes: whole words come two or three times, at another place every time, never parts of words. Then a proud end about how powerful you are.',
  palette: {
    O: '#c99a5b', // skin
    P: '#8a6236', // the dents it calls eyes
    G: '#b9a2d8', // sprouts: those of a potato are pale and purple
    M: '#e8806a',
    E: '#f5f5f5',
  },
  half: SITTING,
  faceWidth: 24, // drawn whole, as it is crooked, and its face is right of its middle
  eye: { x: 7, y: 12 },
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
  signature: once(() => [
    { ...pose({ skin: 'crouches' }), eyes: 'left', ms: 240 },
    { ...pose({ skin: 'stands', arms: ['flexed', 'flexed'] }), eyes: 'smiling', ms: 200 },
    { ...pose({ skin: 'crouches' }), eyes: 'closed', ms: 120 },
    { ...pose({ skin: 'leansLeft', arms: ['hip', 'half'] }), eyes: 'left', ms: 100 },
    { ...pose({ skin: 'stands', arms: ['half', 'down'] }), eyes: 'open', ms: 100 },
    { ...pose({ skin: 'leansRight', arms: ['up', 'hip'] }), eyes: 'right', ms: 120 },
    // Now it hangs between two pictures.
    { ...pose({ skin: 'stands', top: 'dots1', arms: ['half', 'down'] }), eyes: 'open', ms: 80 },
    { ...pose({ skin: 'leansRight', top: 'dots1', arms: ['up', 'hip'] }), eyes: 'right', ms: 160 },
    { ...pose({ skin: 'stands', top: 'dots2', arms: ['half', 'down'] }), eyes: 'open', ms: 80 },
    { ...pose({ skin: 'leansRight', top: 'dots2', arms: ['up', 'hip'] }), eyes: 'right', ms: 160 },
    { ...pose({ skin: 'stands', top: 'dots3', arms: ['half', 'down'] }), eyes: 'open', ms: 80 },
    { ...pose({ skin: 'leansRight', top: 'dots3', arms: ['up', 'hip'] }), eyes: 'right', ms: 160 },
    // Back to the start, and all that is missing at once.
    { ...pose({ skin: 'leansLeft', top: 'dots1', arms: ['hip', 'half'] }), eyes: 'left', ms: 120 },
    { ...pose({ skin: 'crouches', top: 'dots2' }), eyes: 'closed', ms: 160 },
    { ...pose({ skin: 'jumps', arms: ['up', 'up'] }), eyes: 'open', ms: 140 },
    { ...pose({ skin: 'crouches' }), eyes: 'closed', ms: 80 },
    { ...pose({ skin: 'stretches', arms: ['up', 'up'] }), eyes: 'smiling', ms: 280 },
    { ...pose({ skin: 'stands', arms: ['half', 'half'] }), eyes: 'closed', ms: 80 },
    { ...pose({ skin: 'bows', arms: ['hip', 'half'] }), eyes: 'closed', ms: 320 },
    { ...pose({ skin: 'stands', arms: ['hip', 'half'] }), eyes: 'open', ms: 100 },
    { ...pose({ skin: 'leansLeft', arms: ['hip', 'hip'] }), eyes: 'wink', ms: 320 },
  ]),
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 11, // over the eyes, where its sides are plain
  twitch: once(() => rowsOf({ skin: 'dozes' })),
  sad: SAD,
})
