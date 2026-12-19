import { both } from '../../model/scene'
import { CROUCH, FLEX_HALF, FLEX_UP } from './poses'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** Gloves before its chest, and knocked together. */
const GUARD: HalfRows = {
  16: '.O.YYYY.HH', 17: 'O.YYYYYYHH', 18: 'O.YYYYYYHH', 19: '.O.YYYY.HH', 20: '....KKKKKK', 21: '....KKKKKK', 22: '....KKKK..', 23: '....K..K..',
}
const BUMP: HalfRows = { ...GUARD, 16: '.OOO.YYYYY', 17: 'O...YYYYYY', 18: 'O...YYYYYY', 19: '.OOO.YYYYY' }
/** The arm of this side is away, in a punch. */
const ARM_AWAY: HalfRows = { ...GUARD, 16: '...HHHHHHH', 17: '...HHHHHHH', 18: '...HHHHHHH', 19: '...HHHHHHH' }
/** The glove drawn back behind its ear. */
const WIND_UP: HalfRows = { ...FLEX_HALF, 8: 'YYYY........', 9: 'YYYY......NN', 10: 'YYYY......NN', 11: 'YYYY.......M' }
const FLEXED: HalfRows = { ...FLEX_UP, 4: 'YYY.HHHHHHHH', 5: 'YYY.HHHHHHHH', 6: 'YYY.........', 7: 'YYY.........' }
/** An ear bent by what hit it, the arms flung out. */
const REELING: HalfRows = {
  0: '..........', 1: '..........', 2: 'OOOO.O.O.O', 3: '.WWWOOOO.O', 16: 'YYYOOHHHHHHH', 17: 'YYYOOHHHHHHH', 18: 'YYY..HHHHHHH', 19: '.....HHHHHHH', 20: '......KKKKKK', 21: '......KKKKKK',
  22: '....KKKKKK..', 23: '...KK....K..', 24: '..SSSS......', 25: '.S.S.SS.....', 26: 'SSSSSSSS....', 27: 'SSSSSSS.....',
}

const BAG: Grid = [
  ...Array<string>(4).fill('...II...'), '..I..I..', '..I..I..', '.I....I.', '.I....I.',
  '.UUUUUU.', 'UUUUUUUU', 'UUUUUUUU', 'UUUUUUUU', 'WWWWWWWW', 'WWWWWWWW', 'WWWWWWWW', ...Array<string>(10).fill('UUUUUUUU'), '.UUUUUU.',
]
/** The bag on its chain, its foot swung aside by so many dots. Its drawing starts where the foot is furthest to the left. */
const swung = (by: number): Grid => BAG.map((row, at) => '.'.repeat(Math.max(0, -by) + Math.round((by * at) / BAG.length)) + row)

const props = () => ({
  bag: BAG,
  bagNudged: swung(2),
  bagSwings: swung(4),
  bagFlies: swung(14),
  bagBack: swung(-6),
  bagHits: swung(-12),
  /** Its arm straight out, a glove at the end. */
  fist: ['....YYYY.', 'OOOYYYYYY', 'OOOYYYYYY', '....YYYY.'],
  fistLong: ['.....YYYYY.', 'OOOOYYYYYYY', 'OOOOYYYYYYY', '.....YYYYY.'],
  // The bag has some, too.
  glove: ['   DDDD   ', '  DDDDDD  ', '  DDDDDD  ', '   DDDD   '],
  gloveUp: ['   DDDD   ', '  DDDDDD  ', '  DDDDDD  ', '   DDDD   ', '....UU....', '....UU....', '....UU....', '....UU....'],
  gloveOut: ['.DDDD.....', 'DDDDDDUUUU', 'DDDDDDUUUU', '.DDDD.....'],
  pow: ['G..G..G', '.G.G.G.', '..GGG..', 'GGG.GGG', '..GGG..', '.G.G.G.', 'G..G..G'],
  stars: ['..G......G......G...', '.GGG....GGG....GGG..', '..G......G......G...'],
  starsMore: ['......G......G......', '.....GGG....GGG.....', '......G......G......'],
  raised: ['.OO.', '.OO.', '.OO.', '.OO.', '.OO.', '.OO.', 'OOO.', 'OO..'],
} satisfies Special['props'])

const STILL: Placed = ['bag', 14, 0]
const spars = (over: readonly Placed[], step: Partial<SceneStep> = {}): SceneStep => ({ ...both(GUARD), eyes: 'right', x: -6, over, ms: 100, ...step })

/** Works on a punching bag. The bag hits back, and it has gloves of its own. */
export const ENCORE: Special = {
  // Its gloves are of the gold of its first scene, the bag has the colours of its barbell and the soil.
  props,
  steps: () => [
    { ...both(GUARD), ms: 160 },
    { ...both(BUMP), eyes: 'closed', ms: 100 },
    { ...both(GUARD), eyes: 'smiling', x: -2, lift: 4, ms: 120 },
    spars([['bag', 14, -12]]),
    spars([STILL], { ms: 160 }),
    spars([['bagNudged', 14, 0], ['fist', 8, 20]], { right: ARM_AWAY, x: -4, ms: 80 }),
    spars([STILL], { ms: 80 }),
    spars([['bagSwings', 14, 0], ['fistLong', 7, 16]], { right: ARM_AWAY, x: -4, ms: 80 }),
    spars([STILL], { left: BUMP, right: BUMP }),
    spars([STILL], { left: WIND_UP, right: GUARD, eyes: 'closed', x: -2, ms: 200 }),
    spars([['bagFlies', 14, 0], ['fistLong', 10, 16], ['pow', 15, 8]], { right: ARM_AWAY, x: -2, lift: 4, ms: 120 }),
    // Done, and it does not look round.
    { left: FLEX_HALF, right: FLEXED, eyes: 'smiling', ms: 120 },
    { ...both(FLEXED), eyes: 'smiling', ms: 240 },
    { ...both(FLEXED), eyes: 'wink', over: [['bagBack', 16, 0]], ms: 160 },
    { ...both(REELING), eyes: 'crossed', x: -6, over: [['bagHits', 4, 0], ['pow', 6, 0]], ms: 160 },
    spars([['bagSwings', 14, 0]], { ...both(REELING), eyes: 'closed', x: -10 }),
    spars([STILL], { eyes: 'boredRight', ms: 200 }),
    // What is that?
    spars([STILL, ['glove', 8, 20], ['glove', 16, 20]], { ms: 160 }),
    spars([STILL, ['gloveUp', 8, 12], ['gloveUp', 16, 12]], { ...both(BUMP), eyes: 'open', ms: 160 }),
    spars([['bagBack', 8, 0], ['gloveOut', 8, 12], ['glove', 16, 16]], { ...both(REELING), eyes: 'closed', x: -8, ms: 80 }),
    spars([STILL, ['glove', 8, 16], ['glove', 16, 12]], { eyes: 'closed', x: -8, ms: 80 }),
    spars([['bagBack', 8, 0], ['gloveOut', 4, 20], ['glove', 16, 12]], { ...both(CROUCH), eyes: 'closed', mouth: 'open', x: -8, ms: 80 }),
    spars([STILL, ['glove', 8, 24], ['glove', 16, 12]], { ...both(REELING), eyes: 'crossed', ms: 160 }),
    spars([['bagBack', 8, 0], ['gloveUp', 2, 12], ['glove', 16, 16]], { ...both(REELING), eyes: 'crossed', lift: 8 }),
    spars([['bagNudged', 14, 0], ['gloveUp', 6, 4], ['glove', 16, 16]], { ...both(CROUCH), eyes: 'none', lift: 24, ms: 120 }),
    { isGone: true, over: [STILL, ['gloveUp', 8, 8], ['gloveUp', 16, 8]], ms: 200 },
    spars([STILL, ['glove', 8, 20], ['glove', 16, 20]], { ...both(REELING), eyes: 'closed', lift: 8, ms: 80 }),
    spars([STILL, ['glove', 8, 20], ['glove', 16, 20], ['stars', -4, 0]], { ...both(CROUCH), eyes: 'crossed', lift: -4, ms: 160 }),
    spars([STILL, ['glove', 8, 20], ['glove', 16, 20], ['starsMore', -4, 0]], { eyes: 'boredLeft', ms: 120 }),
    // A good sport: the winner's arm goes up.
    spars([STILL, ['glove', 16, 20], ['raised', 10, 12], ['glove', 8, 8]], { right: ARM_AWAY, eyes: 'smiling', ms: 120 }),
    spars([STILL, ['glove', 16, 20], ['raised', 10, 4], ['glove', 8, 0]], { right: ARM_AWAY, eyes: 'smiling', lift: 4, ms: 240 }),
    spars([['bag', 14, -10], ['glove', 16, 6]], { left: FLEX_HALF, eyes: 'smiling', x: -2 }),
    { eyes: 'smiling', ms: 120 },
    { ms: 120 },
  ],
}
