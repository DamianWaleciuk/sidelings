import { both, mirrored } from '../../model/scene'
import { DROOPING, LAMP_OFF, SCREEN_OFF } from './poses'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** An arm straight up beside the head. Rows of 14 dots: it is out at the side. */
const ARM_UP: HalfRows = {
  0: 'P.PP........AA', 1: 'PPPP........AA', 2: 'PPPP.........O', 3: '.PP.OOOOOOOOOO', 4: 'OO.O..........', 5: 'OO.O...VVVVVVV', 6: 'OO.O.VV.......', 7: 'OOOO.V........', 8: 'O.OO.V........', 9: 'O.OO.V........', 10: 'O.OO.V........',
  11: 'OO.O.V........', 12: '.OO.OOOOOOOOOO', 13: '..OO.......O..', 14: '...OOOOOOOOOOO', 15: '....OO........', 16: '....O.PPPPPP', 17: '....O.P.PP.P', 18: '....O.PPPPPP',
}
/** The same with the lamp out, and with the screen out as well. */
const ARM_UP_DARK: HalfRows = { ...ARM_UP, 0: 'P.PP........OO', 1: 'PPPP........OO' }
const ARM_UP_OFF: HalfRows = { ...ARM_UP_DARK, 5: 'OO.O..........', 6: 'OO.O..........', 7: 'OOOO..........', 8: 'O.OO..........', 9: 'O.OO..........', 10: 'O.OO..........', 11: 'OO.O..........' }
/** Both fists out at the sides. */
const FIST: HalfRows = { 13: 'PPP......O..', 14: 'PPPOOOOOOOOO', 15: 'PPPOO.......', 16: '....O.PPPPPP', 17: '....O.P.PP.P', 18: '....O.PPPPPP' }
/** No arm to be seen: its hands are somewhere else. */
const ARMLESS: HalfRows = { ...FIST, 13: '.........O..', 14: '....OOOOOOOO', 15: '....O.......' }
const STAMPING: HalfRows = { ...FIST, 18: '..OOO.PPPPPP', 19: '............' }
/** An arm hangs to the ground. */
const LIMP: HalfRows = { 15: '...OO.......', 16: '..O.O.PPPPPP', 17: '..O.O.P.PP.P', 18: 'PPP.O.PPPPPP', 19: 'P.P.OO......' }
const OFF: HalfRows = { ...SCREEN_OFF, ...LIMP }

const props = () => ({
  // What it feels, on the screen and out of it.
  anger: mirrored(['AA......', 'AAAA....', 'AAAAAA..', '..AAAA..']),
  weeping: ['......TT........TT......', '....TTTT........TTTT....', '..TT................TT..', 'TT....................TT', 'TT....................TT', '.......................T'],
  weepingMore: ['....TTTT........TTTT....', '..TTTT............TTTT..', 'TTT..................TTT', 'TT....................TT', '.T....................T.', 'TTT..................TTT', 'TTTT................TTTT'],
  steam: ['.SS.', 'SSSS', '.SS.', 'SS..'],
  heart1: mirrored(['RR.', 'RRR', '.RR', '..R']),
  heart2: mirrored(['.RRR.', 'RRRRR', '.RRRR', '...RR']),
  heart3: mirrored(['.RRRR..', 'RRRRRRR', 'RRRRRRR', 'RRRRRRR', '.RRRRRR', '..RRRRR', '...RRRR', '.....RR']),
  heart4: mirrored(['..RRRR..', '.RRRRRR.', 'RRWRRRRR', 'RWRRRRRR', 'RWRRRRRR', 'RRRRRRRR', '.RRRRRRR', '..RRRRRR', '...RRRRR', '....RRRR', '.....RRR', '......RR']),
  heart5: mirrored([
    '...RRRRR...', '.RRRRRRRR..', 'RRRRRRRRRR.', 'RRRRRRRRRRR', 'RRRRRRRRRRR', 'RRRRRRRRRRR', 'RRRRRRRRRRR', '.RRRRRRRRRR', '..RRRRRRRRR', '...RRRRRRRR', '....RRRRRRR', '.....RRRRRR', '......RRRRR', '.......RRRR', '........RRR', '.........RR',
  ]),
  heart6: mirrored([
    '...RRRRRRRR...', '..RRRRRRRRRR..', '.RRRRRRRRRRRR.', 'RRRRRRRRRRRRRR', 'RRRRRRRRRRRRRR', 'RRRRRRRRRRRRRR', 'RRRRRRRRRRRRRR', 'RRRRRRRRRRRRRR', 'RRRRRRRRRRRRRR', 'RRRRRRRRRRRRRR', 'RRRRRRRRRRRRRR', '.RRRRRRRRRRRRR',
    '..RRRRRRRRRRRR', '...RRRRRRRRRRR', '....RRRRRRRRRR', '.....RRRRRRRRR', '......RRRRRRRR', '.......RRRRRRR', '........RRRRRR', '.........RRRRR', '..........RRRR', '...........RRR', '............RR', '.............R',
  ]),
  // Its fuse from close by: a glass tube between two caps, and the wire in it.
  glass: mirrored(['SSSSSS........', 'SSSSSSVVVVVVVV', 'SSSSSS........', 'SSSSSS........', 'SSSSSS........', 'SSSSSS........', 'SSSSSS........', 'SSSSSS........', 'SSSSSS........', 'SSSSSS........', 'SSSSSSVVVVVVVV', 'SSSSSS........']),
  wire: ['....EE....EE....', '..EE..EE.E..EE..', 'EE......E.....EE'],
  wireHot: ['...FFFF..FFFF...', '.FFFFFFFFFFFFFF.', 'FFFFFFFFFFFFFFFF', 'FFF...FFF....FFF'],
  bang: ['E......EE......E', '.EE....EE....EE.', '..EEE..EE..EEE..', '....EEEEEEEE....', 'EEEEEEEEEEEEEEEE', '....EEEEEEEE....', '..EEE..EE..EEE..', '.EE....EE....EE.', 'E......EE......E'],
  ends: ['FF............FF', '.FF..........FF.', '..F....S......F.', '.....SS..SS.....'],
  smoke: ['..SS....', '.SSSS...', '..SS.S..', '....SSS.', '.....S..', '...SS...', '...S....'],
  smokeThin: ['.S......', 'SS...S..', '.S..SS..', '.....S..', '..S.....', '........', '...S....'],
  fuse: ['SS    SS', 'SSEEEESS', 'SSEEEESS', 'SS    SS'],
  hands: mirrored(['   PP   ', 'PP PP PP', 'PP PP PP', 'PP PP PP', 'PPPPPPP ', 'PPPPPPP ', 'PPPPPPP ', ' PPPPP  ']),
} satisfies Special['props'])

const STEAM: Placed[] = [['steam', -2, 4], ['steam', 22, 4, 'flip']]
const TUBE: Placed = ['glass', -2, 6]
const feels = (heart: Placed, step: Partial<SceneStep> = {}): SceneStep => ({ eyes: 'none', over: [heart], ms: 100, ...step })

/** Practises its feelings one by one. Love outgrows the screen, and the fuse does not stand it. */
export const ENCORE: Special = {
  palette: { R: '#ff6fa8', W: '#ffd7e6' },
  props,
  steps: () => [
    { left: ARM_UP, eyes: 'left', ms: 160 },
    // Joy.
    { ...both(ARM_UP), eyes: 'smiling', mouth: 'open', lift: 4, ms: 160 },
    { ...both(FIST), eyes: 'smiling', mouth: 'open', ms: 80 },
    { ...both(ARM_UP), eyes: 'smiling', mouth: 'open', lift: 4, ms: 120 },
    // Grief.
    { ...both(DROOPING), eyes: 'closed', over: [['weeping', 0, 14]], ms: 160 },
    { ...both({ ...DROOPING, ...LIMP }), eyes: 'closed', over: [['weepingMore', 0, 14]], ms: 120 },
    { ...both(DROOPING), eyes: 'closed', over: [['weepingMore', 0, 14], ['weeping', 0, 18]], ms: 120 },
    // Anger.
    { ...both(FIST), eyes: 'none', over: [['anger', 4, 12]], ms: 160 },
    { left: STAMPING, right: FIST, eyes: 'none', x: -2, over: [['anger', 2, 12], ...STEAM], ms: 100 },
    { left: FIST, right: STAMPING, eyes: 'none', x: 2, over: [['anger', 6, 12], ...STEAM], ms: 100 },
    // Love.
    { eyes: 'right', ms: 120 },
    feels(['heart1', 9, 12], { ms: 200 }),
    feels(['heart2', 7, 12], { left: LAMP_OFF, right: LAMP_OFF }),
    feels(['heart1', 9, 12], both(FIST)),
    feels(['heart3', 5, 9], both({ ...FIST, ...LAMP_OFF })),
    feels(['heart2', 7, 12], { left: ARM_UP, right: FIST }),
    feels(['heart4', 4, 7], { ...both(ARM_UP_DARK), x: -2 }),
    feels(['heart3', 5, 9], { ...both(ARM_UP), x: 2 }),
    feels(['heart5', 1, 4], { ...both(STAMPING), x: -2 }),
    feels(['heart4', 4, 7], { ...both(FIST), x: 2 }),
    feels(['heart6', -2, 0], { ms: 200 }),
    // And the fuse?
    { isGone: true, over: [TUBE, ['wire', 4, 10]], ms: 160 },
    { isGone: true, over: [TUBE, ['wireHot', 4, 10]], ms: 160 },
    { isGone: true, over: [TUBE, ['bang', 4, 7]], ms: 80 },
    { isGone: true, over: [TUBE, ['ends', 4, 10]], ms: 200 },
    { ...both(OFF), eyes: 'none', over: [['smoke', 8, 0]], ms: 160 },
    { ...both({ ...OFF, ...DROOPING, 10: 'OO..........', 11: '.O..........' }), eyes: 'none', over: [['smokeThin', 8, 0]], ms: 160 },
    // It has a spare one.
    { left: ARM_UP_OFF, right: OFF, eyes: 'none', over: [['fuse', -2, 0]], ms: 160 },
    { left: { ...OFF, ...FIST, 19: '....OO......' }, right: OFF, eyes: 'none', over: [['fuse', 8, 20]], ms: 120 },
    { ...both(LAMP_OFF), eyes: 'boredLeft', ms: 120 },
    { eyes: 'boredRight', ms: 120 },
    feels(['heart1', 9, 12], { ms: 160 }),
    { ...both(ARMLESS), eyes: 'none', over: [['hands', 4, 8], ['heart1', 9, 0]], ms: 240 },
    { left: ARM_UP, eyes: 'smiling', ms: 160 },
    { ms: 120 },
  ],
}
