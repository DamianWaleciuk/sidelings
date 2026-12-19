import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { pose, SIGNATURE, SITTING, SPECIAL, within } from './special'

export default createCreature({
  id: 'moth',
  about: ABOUT,
  personality: PERSONALITY,
  manner: 'Every line starts a thought and breaks it off in the middle, as something shines. Vary where it breaks; at times the thought never comes back, or the line ends at once.',
  palette: {
    O: '#e6b566', // feelers and tail
    B: '#f6ead2', // fur
    W: '#b07f58', // wings
    Y: '#ffd257', // the eye spots on them
    P: '#f08fa9', // nose
    E: '#f5f5f5',
  },
  half: SITTING,
  eye: { x: 10, y: 6 },
  mouthRow: 9,
  gait: 'float',
  menu: MENU,
  lines: LINES,
  foodIcon: '💡',
  rarity: 2,
  nature: {
    stats: { debugger: 75, motivation: 40, roastMaster: 35, talker: 50, energy: 100, courage: 10 },
    bonus: { energy: 40 },
    likes: 'lateNight', // that is when the lamps are on
    dislikes: 'bug', // it takes that personally
    favourite: 'light-bulb',
  },
  signature: SIGNATURE,
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 3, // in the crown, so that only what is over the eyes moves
  twitch: () => within(pose({ feelers: 'half' }).left),
  sad: () => within(pose({ feelers: 'droop', wings: 'down' }).left),
})
