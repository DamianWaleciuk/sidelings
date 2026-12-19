import { both, mirrored } from '../../model/scene'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** The paw with the remote, held out. */
const HOLDS: HalfRows = { 9: '.O.O......', 10: 'OOOOOO......', 11: 'O...........', 12: 'OOOOOOOO..WW' }
const EARS_UP: HalfRows = { 1: '..OOOO....', 2: '.OOO......', 3: '.OOO......', 4: '...O......' }
const EARS_DOWN: HalfRows = { 2: '...O......', 3: '..OO......', 4: '.OOO......', 5: '.OOO......', 6: '.OOO.....N' }
/** The ears out to the side with the force of it. */
const EARS_OUT: HalfRows = { 1: '....OO....', 2: 'OOOO......', 3: 'OOOO......', 4: '.OOO......' }
/** The cheeks wide from wailing, the belly in. */
const WAILS: HalfRows = { ...EARS_DOWN, 7: '.O.......N', 8: '.O........', 9: '.O........', 10: '..OOO.....', 12: '.....O..WW', 13: '.OOOOOOOWW', 14: 'O....O..WW', 15: '.OOOOO.OWW' }
/** Both paws at the nose. */
const BLOWS: HalfRows = { 9: '...O..OO..', 10: '....OOO...', 11: '..OOO.....', 12: '.O..OO..WW', 13: '..OOOOOOWW' }
/** Every hair of it on end. */
const SINGED: HalfRows = {
  0: '...O.OO.OO', 1: '.O.OO.O...', 2: '..OO......', 3: 'OOOO......', 4: '..OO......', 5: 'O..O......', 6: '.OOO.....N', 7: 'O.O......N', 8: '.OO.......', 9: 'O..O......',
  10: '.OO.OO....', 11: 'O..O.O....', 12: '.OO.OO..WW', 13: 'O...OOOOWW', 14: '.OO.O.OOWW', 15: 'O.O.O..OWW', 16: '.OO.O.WWWW',
}
const ARMS_OUT: HalfRows = { 9: 'OO.O......', 10: 'O.OOOO....', 11: '.O...O....', 12: '..OOOO..WW' }

const SCREEN = `XX${' '.repeat(20)}XX`
const props = {
  /** Under the screen, over who sinks out of it. */
  foot: ['X'.repeat(24), 'X'.repeat(24), '   XX              XX   ', '  XX                XX  '],
  set: ['......X..........X......', '.......X........X.......', '........X......X........', '.........X....X.........', 'X'.repeat(24), 'X'.repeat(24), ...Array<string>(14).fill(SCREEN), 'X'.repeat(24), 'X'.repeat(24), '...XX..............XX...', '..XX................XX..'],
  /** The two of the series: he with a hat and a moustache, she with her hair. */
  he: ['..HHHH..', '..HHHH..', 'HHHHHHHH', '        ', 'OOOOOOOO', 'OO OO OO', 'OOOOOOOO', 'OOOOOOOO', 'H.HHHH.H', 'HHH  HHH', '        ', '        '],
  she: ['.LLLLLL.', 'LLLLLLLL', 'LLLLLLLL', 'LLLLLLLL', 'LLOOOOLL', 'LL OO LL', 'LLOOOOLL', 'LLOOOOLL', 'LL.RR.LL', 'LL.RR.LL', 'LL....LL', 'LL....LL'],
  heart: ['R..R', 'RRRR', 'RRRR', '.RR.'],
  halfHeart: ['R.', 'RR', 'R.', 'RR'],
  snow: ['V.VV..V.V..VV.V...V.', '.V...VV..V..V..VV..V', 'VV.V...VV..V..V..VV.', '..V.VV...V..VV..V..V'],
  truth: ['RR', 'RR', 'RR', 'RR', 'RR', '  ', 'RR', 'RR'],
  /** The light of the screen. */
  glow: ['VVVVVV............VVVVVV', ...Array<string>(23).fill('VVVV................VVVV')],
  glowLess: Array<string>(24).fill('VV....................VV'),
  remote: ['XXXX', 'RRXX', 'RRXX', 'RRXX', 'X  X', 'XXXX', 'X  X', 'XXXX'],
  remoteHot: ['.RRRR.', 'RRYYRR', 'RRYYRR', 'RRRRRR', 'RR  RR', 'RRRRRR', 'RR  RR', '.RRRR.'],
  sparks: ['Y...Y..Y', '..Y...Y.', 'Y..Y...Y'],
  drop: ['T.', 'TT', 'TT'],
  stream: Array<string>(12).fill('TT'),
  /** As they cry in comics. */
  spurt: ['..TTTT..', '.TTTTTT.', 'TTT..TTT', 'TT....TT', 'TT......', 'T.......', 'TT......', '.T......'],
  spurtHigh: ['TTTT....', 'TTTTTT..', 'T..TTTT.', 'T....TTT', '......TT', 'T.......', '.T......', '........'],
  pool: ['..TTT......TTTTT....TT..', 'TTTTTTTTTTTTTTTTTTTTTTTT', 'TTTTTTTTTTTTTTTTTTTTTTTT', 'TTTTTTTTTTTTTTTTTTTTTTTT'],
  hanky: ['.SSSSSS.', 'SSSSSSSS', 'SSS SSSS', 'SSSS SSS', 'SSSSSSSS', 'SS.SSSSS', 'S...SSS.', '.....S..'],
  boom: mirrored(['Y.........YY', '.YY...Y...YY', '..YYY.YY.YYY', '...YYYYYYYYY', '....YYYRRYYY', 'YY.YYYRRRRRR', '.YYYYRRRRRRR', '..YYYRRRRRRR', '.YYYYRRRRRRR', 'YYYYYYRRRRRR', '...YYYYRRYYY', '..YYYYYYYYYY', '.YYY..YY.YYY', 'YY....Y...YY', 'Y.........YY', '...........Y']),
  boomHuge: mirrored(['YY....YY..YY', 'YYYY..YYYYYY', '.YYYYYYYYRRR', '..YYYYRRRRRR', 'YYYYRRRRRRRR', 'YYYRRRRRRRRR', 'YYRRRRRR.RRR', 'YRRRRRR...RR', 'YYRRRR......', 'YYYRRRR...RR', 'YYRRRRRR.RRR', 'YYYRRRRRRRRR', 'YYYYYRRRRRRR', '..YYYYYRRRRR', '.YYYYYYYYYYY', 'YYYY..YYY.YY', 'YY....YY...Y']),
  smoke: ['....SSSS......SSSSS.....', '..SSSSSSSS..SSSSSSSSS...', '.SSSSSSSSSSSSSSSSSSSSSS.', 'SSSSSSSS..SSSSSSS..SSSSS', 'SSSS..SSSSSSSSSSSSSSSSSS', '.SSSSSSSSSSS..SSSSSSSSS.', '..SSSSSSSSSSSSSSSSSSSS..', '....SSSS....SSSSS..SS...'],
  wisps: ['..SS.........SSS........', '.S..S.......S...S...SS..', '.....S..SS..........S...', 'SS......S.S......SS.....'],
  hat: ['....HHHHHHHHHHHH....', '....HHHHHHHHHHHH....', '....HHHHHHHHHHHH....', '....HHHHHHHHHHHH....', 'HHHHHHHHHHHHHHHHHHHH', 'HHHHHHHHHHHHHHHHHHHH', '                    '],
  moustache: ['H..............H', 'HH..HHHHHHHH..HH', 'HHHHHHH..HHHHHHH', '.HHHHH....HHHHH.'],
} satisfies Special['props']

/** A shot of the television, with what is on it. */
const shows = (cast: readonly Placed[], ms: number): SceneStep => ({ isGone: true, over: [['set', -2, 0], ...cast], ms })
const DRESSED: readonly Placed[] = [['hat', 0, 0], ['moustache', 2, 12]]
const STREAMS: readonly Placed[] = [['stream', 4, 12], ['stream', 14, 12]]

/** Cries over its series until the remote can take no more of it. What comes out is the man of the series, and who he was. */
export const ENCORE: Special = {
  palette: { H: '#a678e8', L: '#ff8fc0', S: '#c9ced8', V: '#86b6ff', X: '#8d93a8', Y: '#ffd24a' },
  props: () => props,
  steps: () => [
    { left: HOLDS, lit: [['glow', -2, 0]], over: [['remote', -2, 8]], ms: 160 },
    shows([['he', 0, 8], ['she', 12, 8]], 200),
    shows([['he', 0, 8], ['heart', 8, 8], ['she', 12, 8]], 160),
    { left: { ...HOLDS, ...EARS_UP }, right: EARS_UP, eyes: 'smiling', lit: [['glowLess', -2, 0]], over: [['remote', -2, 8]], ms: 160 },
    shows([['he', 0, 12], ['halfHeart', 8, 8, 'flip'], ['halfHeart', 10, 16], ['she', 12, 8], ['foot', -2, 20]], 200),
    { ...both(EARS_DOWN), lit: [['glow', -2, 0]], over: [['drop', 4, 12]], ms: 160 },
    { ...both(EARS_DOWN), eyes: 'closed', lit: [['glowLess', -2, 0]], over: STREAMS, ms: 120 },
    { ...both(WAILS), eyes: 'closed', mouth: 'open', over: [['spurt', -2, 4], ['spurt', 14, 4, 'flip'], ...STREAMS], ms: 120 },
    { ...both({ ...WAILS, ...EARS_UP }), eyes: 'closed', mouth: 'open', over: [['spurtHigh', -2, 4], ['spurtHigh', 14, 4, 'flip'], ...STREAMS], ms: 120 },
    { ...both({ ...EARS_DOWN, ...BLOWS }), eyes: 'closed', over: [['hanky', 6, 12]], ms: 160 },
    { ...both({ ...EARS_OUT, ...BLOWS }), eyes: 'closed', lift: 4, over: [['hanky', 6, 9]], ms: 120 },
    shows([['she', 6, 8], ['stream', 2, 8], ['stream', 16, 8]], 160),
    { left: { ...WAILS, ...EARS_OUT }, right: WAILS, eyes: 'closed', mouth: 'open', over: [['spurt', -2, 4], ['spurtHigh', 14, 4, 'flip'], ['pool', -2, 20]], ms: 120 },
    { left: WAILS, right: { ...WAILS, ...EARS_OUT }, eyes: 'closed', mouth: 'open', over: [['spurtHigh', -2, 4], ['spurt', 14, 4, 'flip'], ['pool', -2, 16, 'flip'], ['pool', -2, 20]], ms: 120 },
    // Enough. Another channel.
    { left: { ...HOLDS, ...EARS_DOWN }, right: EARS_DOWN, eyes: 'left', over: [['remote', -2, 8], ['pool', -2, 20]], ms: 160 },
    shows([['snow', 0, 8], ['snow', 0, 12, 'flip'], ['snow', 0, 16]], 120),
    { left: { ...HOLDS, ...EARS_UP }, eyes: 'left', over: [['remoteHot', -2, 8], ['sparks', -2, 4]], ms: 120 },
    { left: { ...HOLDS, ...EARS_OUT }, right: EARS_OUT, eyes: 'left', x: 2, over: [['remoteHot', -2, 6], ['sparks', 0, 2, 'flip'], ['sparks', -2, 16]], ms: 120 },
    { left: HOLDS, right: EARS_UP, eyes: 'left', x: 2, over: [['remoteHot', 0, 8], ['sparks', -2, 2], ['sparks', -2, 18, 'flip']], ms: 100 },
    { isGone: true, over: [['boom', -2, 4]], ms: 80 },
    { isGone: true, over: [['boomHuge', -2, 3]], ms: 100 },
    { ...both(SINGED), eyes: 'closed', over: [['smoke', -2, 0], ['smoke', -2, 8, 'flip'], ['smoke', -2, 16]], ms: 120 },
    { ...both(SINGED), eyes: 'closed', over: [...DRESSED, ['smoke', -2, 16, 'flip']], ms: 160 },
    { ...both(SINGED), over: [...DRESSED, ['wisps', -2, 18]], ms: 280 },
    // The very same.
    shows([['he', 6, 8], ['truth', 0, 9], ['truth', 18, 9]], 240),
    { left: { ...SINGED, ...HOLDS }, right: SINGED, eyes: 'left', over: DRESSED, ms: 160 },
    { ...both(ARMS_OUT), eyes: 'closed', x: -2, over: [['hat', -2, -4], ['moustache', 0, 12]], ms: 120 },
    { ...both({ ...ARMS_OUT, ...EARS_OUT }), eyes: 'closed', lift: -8, over: [['hat', 4, 0], ['moustache', 2, 20]], ms: 120 },
    { isGone: true, over: [['hat', 0, 14], ['wisps', -2, 10]], ms: 160 },
    { eyes: 'left', lift: -8, over: [['moustache', 2, 20]], ms: 160 },
    { ...both(EARS_UP), eyes: 'right', over: [['moustache', 2, 20]], ms: 160 },
    { ...both(EARS_DOWN), eyes: 'smiling', ms: 120 },
    { ms: 160 },
  ],
}
