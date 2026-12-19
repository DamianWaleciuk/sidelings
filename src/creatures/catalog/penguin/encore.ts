import { both } from '../../model/scene'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** The crest blown up, and soaked. */
const CREST_UP: HalfRows = { 0: '.Y....OOOO', 1: '.YY.YY....', 2: '..YYYY....', 3: '..........' }
const CREST_WET: HalfRows = { 0: '......OOOO', 1: '...YYY....', 2: '.YY.......', 3: 'Y.........', 4: 'Y.O.......', 5: 'Y.O.......', 6: 'Y.O.....NN', 7: 'Y.O.....NN' }
/** A flipper held out, with the rod in it. */
const HOLDING: HalfRows = { 10: '..OOO.....', 11: 'OOOOO.....', 12: 'OOO.O.R..R', 13: '....O.RRRR', 14: '....O.R..R', 15: '....O.....', 16: '...O......', 17: '...O......' }
/** Both reach for the rod that gets away. */
const REACHING: HalfRows = { 8: '.OO......N', 9: 'OOOO......', 10: 'OOOO......', 11: '..OO......', 12: '...O..R..R', 13: '...O..RRRR', 14: '...O..R..R', 15: '...O......', 16: '...O......', 17: '...O......' }
const FLUNG_UP: HalfRows = { ...CREST_UP, 5: 'O.O.......', 6: 'OOO.....NN', 7: 'OOO.....NN', 8: 'OOO......N', 9: '.OOO......', 10: '.OOO......', 11: '..OO......', 12: '...O..R..R', 13: '...O..RRRR', 14: '...O..R..R', 15: '...O......', 16: '...O......', 17: '...O......' }
/** A flipper at the brim of a hat. */
const TIPPING: HalfRows = {
  1: '...OOOO.....', 2: '..OOO.......', 3: '.OOO........', 4: '.OO.O.......', 5: '.OO.O.......', 6: '.OO.O.....NN', 7: '.OO.O.....NN', 8: '.OOOO......N', 9: '..OOOO......',
  10: '...OOO......', 11: '....OO......', 12: '.....O..R..R', 13: '.....O..RRRR', 14: '.....O..R..R', 15: '.....O......', 16: '.....O......', 17: '.....O......',
}

const props = () => ({
  // From close by: the ice with a hole on the left, and with one in the middle that it fits through.
  ice: ['UUUUUU..WWWWWWWWWWWWWWWW', 'UUUUUU.WWWWWWWWWWWWWWWWW', 'UUUUUU.WWWWWWWWWWWWWWWWW', 'UUUUUUWWWWWWWWWWWWWWWWWW'],
  hole: ['WWUUUUUUUUUUUUUUUUUUUUWW', 'WWUUUUUUUUUUUUUUUUUUUUWW', 'WWWUUUUUUUUUUUUUUUUUUWWW', 'WWWWWWWWWWWWWWWWWWWWWWWW'],
  rod: ['HH..', 'S.H.', 'S.HH', 'S..H', 'S..HH', 'S...H', 'S...H', 'S...HH', 'S....H', 'S....H', 'S', 'S', 'S', 'S', 'S'],
  bent: ['..HHHH', '.HH..H', 'HH...H', 'H....H', 'S....H', 'S....H', 'S....H', 'S....H', 'S', 'S', 'S'],
  float: ['RR', 'RR'],
  drops: ['S....S......S.....S....S', '..S......S......S.......', '.......S......S......S..', 'S...........S...........'],
  bubbles: ['....WW..', '....WW..', '........', 'WW......', 'WW......'],
  splash: ['S.....S....S.....S...S..', '..SS...S..SS..S...SS...S', '.SSSS.SS.SSSS.SS.SSSS.S.', 'SSSSSSSSSSSSSSSSSSSSSSSS'],
  // From further away: the ice from the side, and what is under it.
  slab: ['WWWW.....WWWWWWWWWWWWWWW', 'WWWWUUUUUWWWWWWWWWWWWWWW', 'WWWWUUUUUWWWWWWWWWWWWWWW', 'WWWWUUUUUWWWWWWWWWWWWWWW'],
  angler: ['', '', '...OOOYYY.', '..OOOOYYYY', '..O.OOOO..', 'NNO.OOOO..', 'NNOOOOO...', '..WWWOOO..', '..WWWOOO..', '..WWWOOO..', '..WWWOO...', '..PPPP....'],
  reach: ['HH......', 'SHHH....', 'S..HHH..', 'S....HHH', 'S......H', ...Array<string>(13).fill('S'), 'PP', 'PPP', 'PP'],
  feet: ['PP..PP..', 'PPP.PPP.', '.OO..OO.', '.OOOOOO.', '..OOOOO.', '..OOOO..', '..OOOO..', '..OOOO..'],
  fish: ['......AAAA......', '..AAWWAAAAAA..AA', '.AAAWWAAAAAA.AAA', 'AAAA..AAAAAAAAA.', 'AAAAAAAAAAAAAAA.', '...AAAAAAAAA.AAA', '..AAAAAAAAAA..AA', '.....AAAAA......'],
  gape: ['AA....AAAA......', 'AAAAWWAAAAAA..AA', '.AAAWWAAAAAA.AAA', '..AA..AAAAAAAAA.', '....AAAAAAAAAAA.', '..AAAAAAAAAA.AAA', 'AAAAAAAAAAAA..AA', 'AAA..AAAAA......'],
  towed: ['....YYOOOO....', '....OOOOOOOO..', 'SSNNO.OOOOOOPP', '..NNO.OOOOOOPP', '....OWWWWWOO..', '.....WWWWWW...'],
  // Two gentlemen.
  gent: ['', '', '.YYYOOO...', 'YYYYOOOO..', '..OOOO.O..', '..OOOO.ONN', '..OOOOOONN', '...OOOO...', '..OOWWRR..', '..OOWWRR..', '..OOWWRR..', '..OOWWWW..', '..OOOWWW..', '....PPPP..'],
  gentBows: ['', '', '', '', '.YYYOOO...', 'YYYYOOOO..', '..OOOO.O..', '..OOOOOONN', '..OOOOOONN', '..OOWWRR..', '..OOWWRR..', '..OOWWRR..', '..OOOWWW..', '....PPPP..'],
  hat: ['..JJJJJJ..', '..JJJJJJ..', '..JJJJJJ..', 'JJJJJJJJJJ'],
  guest: ['....AAAAAA....', '.AA.WWAAAAAA..', 'AAAAWWAAAAAAA.', 'AAAA..AAAAAAAA', 'AAAAAAAAAAAAA.', '....AAAAAAAAAA', '.AAAAAAAAAAA..', '...AAAAAAAAA..', 'RR..RR.JJJJJ..', 'RRRRRRJJJJJJ..', 'RRRRRRJJJJJJ..', 'RR..RRJJJJJJ..', '..WWWWJJAAAA..', '..WWWWJJAAAA..', '...WWWJJJJJ.AA', '....JJJJJJ.AAA', '.....AAAAAAAA.', '........AAAAAA'],
  fry: ['.AAAAAA.', 'AA.AA.AA', 'AAAAAAAA', '.AA..AA.'],
  ground: ['WWWWWWWWWWWWWWWWWWWWWWWW', 'WWWWWWWWWWWWWWWWWWWWWWWW'],
} satisfies Special['props'])

const ICE: Placed = ['ice', -2, 20]
const HOLE: Placed = ['hole', -2, 20]
const SLAB: Placed = ['slab', -2, 12]
/** Seen from the side, over and under the ice. */
const below = (over: readonly Placed[], ms: number): SceneStep => ({ isGone: true, over: [...over, SLAB], ms })
const fishing = (fish: Placed, ms: number): SceneStep => below([['angler', 10, 0], ['reach', 3, 3], fish], ms)
/** The fish and the penguin side by side. */
const met = (gent: 'gent' | 'gentBows', hat: number, ms: number, guest = 4): SceneStep => ({ isGone: true, over: [[gent, -4, 8], ['guest', 8, guest], ['hat', 12, hat], ['ground', -2, 22]], ms })

/** Fishes through the ice, until the fish pulls it in. The two come back as friends, and the fish is the one in evening dress. */
export const ENCORE: Special = {
  palette: { U: '#3d74d6', A: '#4fd1a5', J: '#858cab', H: '#b98552' },
  props,
  steps: () => [
    { left: HOLDING, x: 2, eyes: 'left', over: [ICE, ['rod', -2, 4], ['float', -2, 18]], ms: 200 },
    { left: HOLDING, x: 2, eyes: 'boredLeft', over: [ICE, ['rod', -2, 4], ['float', -2, 19]], ms: 160 },
    { left: HOLDING, x: 2, eyes: 'closed', over: [ICE, ['rod', -2, 4], ['float', -2, 18]], ms: 160 },
    // It cannot see what we see.
    fishing(['fish', 15, 16], 120),
    fishing(['fish', 10, 16], 120),
    fishing(['gape', 5, 16], 200),
    fishing(['fish', 2, 16], 80),
    { left: REACHING, right: CREST_UP, mouth: 'open', over: [ICE, ['bent', -2, 8]], ms: 120 },
    { ...both(REACHING), eyes: 'closed', x: 2, over: [ICE, ['bent', 0, 8]], ms: 160 },
    { left: REACHING, right: FLUNG_UP, eyes: 'left', x: -2, over: [ICE, ['bent', -4, 10]], ms: 80 },
    { ...both(FLUNG_UP), mouth: 'open', x: -6, lift: -4, over: [ICE, ['bent', -6, 12]], ms: 100 },
    below([['feet', 3, 4], ['towed', 0, 17]], 120),
    below([['fish', -8, 16], ['towed', 8, 17]], 100),
    below([['fish', 10, 16, 'flip'], ['towed', -4, 17, 'flip']], 100),
    below([['fish', -4, 16], ['towed', 12, 17]], 100),
    // Nobody is left.
    { isGone: true, over: [HOLE, ['bubbles', 8, 14]], ms: 200 },
    { isGone: true, over: [HOLE, ['bubbles', 4, 8, 'flip'], ['bubbles', 10, 12]], ms: 160 },
    { ...both(CREST_WET), eyes: 'closed', lift: -8, over: [HOLE, ['drops', -2, 8]], ms: 120 },
    { ...both(FLUNG_UP), mouth: 'open', lift: 4, over: [['splash', -2, 16], HOLE], ms: 160 },
    { left: CREST_WET, right: CREST_UP, eyes: 'closed', x: -2, over: [['drops', -2, 0]], ms: 80 },
    { left: CREST_UP, right: CREST_WET, eyes: 'closed', x: 2, over: [['drops', -2, 0, 'flip']], ms: 80 },
    { ...both(CREST_WET), eyes: 'right', ms: 160 },
    met('gent', 14, 120, 18),
    met('gent', 4, 100, 8),
    met('gent', 0, 260),
    met('gentBows', 0, 200, 8),
    met('gent', 0, 160),
    met('gentBows', 4, 160, 8),
    met('gent', 12, 80, 16),
    { left: CREST_WET, right: HOLDING, eyes: 'right', over: [['drops', 4, 0]], ms: 80 },
    // It has forgotten its hat. No: its youngest.
    { left: TIPPING, eyes: 'smiling', over: [['hat', 5, 2]], ms: 160 },
    { eyes: 'open', lift: -4, over: [['hat', 5, 0], ['fry', 6, 4], ['ground', -2, 22]], ms: 240 },
    { left: FLUNG_UP, eyes: 'left', x: 2, over: [['hat', -8, 12], ['fry', -6, 16]], ms: 120 },
    { left: HOLDING, eyes: 'left', over: [['drops', -10, 0]], ms: 120 },
    { eyes: 'smiling', ms: 160 },
    { ms: 120 },
  ],
}
