import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** A piece has broken out of the shell and flies off, and one stalk has a knot. */
const CRACKED: HalfRows = {
  0: '.................SSSS.....SS',
  1: '.OO............SS...S....SSS',
  2: '.OO...........S......S...SS.',
  3: '..O....OOO...S....SSS.......',
  4: '...O...O.OO..S..SS.S........',
  5: '...O....OOO.S..S....S.......',
  6: '..OOOOOOOO..S..S...SSS..S...',
  7: '.O........O.S.S...S..SSSS..S',
  8: 'O..........OS.S...S..SS..SSS',
  9: 'O..........OS.S...S.....S..S',
  10: 'O..........OS..S...SSSSS..SS',
  11: 'O..........OS...S........S.S',
  12: 'O....NN....O.S...SS....SS.S.',
  13: 'O...N..N...O.SS....SSSS...S.',
  14: 'O..........O...SS......SS...',
  15: 'O..........O.....SSSSSS.....',
}

/** Its shell with nobody in, on the moss, and a flower. */
export const SHELL: Grid = [
  '...WWWW..........SSSSSS.....',
  '.W.WWWW.W......SS......SS...',
  'WWW.WW.WWW....S..........S..',
  'WWWW..WWWW...S....SSSS....S.',
  '.WWWYYWWW....S..SS....SS..S.',
  '..WWYYWW....S..S........S..S',
  '.WWWYYWWW...S..S...SS...S..S',
  'WWWWYYWWWW..S.S...S..S...S.S',
  'WWW.WW.WWW..S.S...S..S...S.S',
  '.W.WWWW.W...S.S...S.....S..S',
  '...WWWW.....S..S...SSSSS..SS',
  '....WW......S...S........S.S',
  '....GG.......S...SS....SS.S.',
  '.....G.......SS....SSSS...S.',
  '.GG..GG........SS......SS...',
  '.GGG..G..........SSSSSS.....',
  '...GG.GG....................',
  '....GGGG..GG.....GG....G.GG.',
  '..GGGGGGGGGGGGGGGGGGGGGGGGG.',
  'GGGGGGGGGGGGGGGGGGGGGGGGGGGG',
]

/** Only the shell on the ground, and how far the snail is out of it. */
const shellWith = (stalks: HalfRows): HalfRows => ({ ...Object.fromEntries(SHELL.map((row, y) => [y, '.'.repeat(12) + row.slice(12).replace(/G/g, '.')])), ...stalks })
const TIPS = shellWith({
  14: '..OO...OO......SS......SS...',
  15: '..OO...OO........SSSSSS.....',
})
const STALKS = shellWith({
  8: '..OO...OO...S.S...S..S...S.S',
  9: '..OO...OO...S.S...S.....S..S',
  10: '...O....O...S..S...SSSSS..SS',
  11: '...O....O...S...S........S.S',
  12: '....O....O...S...SS....SS.S.',
  13: '....O....O...SS....SSSS...S.',
  14: '....O....O.....SS......SS...',
  15: '....O....O.......SSSSSS.....',
})

const props = {
  moss: SHELL.slice(16),
  flower: SHELL.slice(0, 16).map(row => row.slice(0, 10)),
} satisfies Reactions['props']

/** Nobody has ever come back from there as slowly: stalks first. */
export const REACTIONS: Reactions = {
  palette: { G: '#5fa860', Y: '#ffd257' },
  burst: {
    palette: { D: '#d8f4ff', L: '#9bd650', S: '#ff9a5c', V: '#b79ae0', Y: '#ffe066' },
    // Its shell, and a leaf with a bite out of it.
    bits: [['.SSS.', 'S...S', 'S.S.S', 'S.SS.', '.S...'], ['..LL', '.LLL', 'LL..', 'LLL.', 'L...']],
    way: 'float',
  },
  hurt: { left: CRACKED },
  grave: SHELL,
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 400 },
    { left: TIPS, eyes: 'none', over: [['flower', 0, 0], ['moss', 0, 20]], ms: 350 },
    { left: STALKS, eyes: 'none', over: [['flower', -2, -8], ['moss', 0, 20]], ms: 350 },
    { eyes: 'closed', lift: -4, over: [['moss', 0, 20]], ms: 300 },
    { mouth: 'open', lift: 4, ms: 250 },
    { eyes: 'smiling', ms: 350 },
    { ms: 250 },
  ],
}
