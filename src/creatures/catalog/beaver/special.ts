import type { Special } from '../../model/scene'

const CROWN = ['...LLLL...', '.LLLLLLLL.', 'LLLLLLLLLL', 'LLLLLLLLLL', '.LLLLLLLL.', 'LLLLLLLLLL', 'LLLLLLLLLL', '.LLLLLLLL.']

const props = {
  tree: [...CROWN, ...Array<string>(16).fill('...KKKK...')],
  gnawed: [...CROWN, ...Array<string>(8).fill('...KKKK...'), '...KK     ', '...K      ', '...KK     ', ...Array<string>(5).fill('...KKKK...')],
  leaning: [
    '', '',
    '.LLLL.........',
    'LLLLLL........',
    'LLLLLLL.......',
    'LLLLLLLL......',
    '.LLLLLLLK.....',
    '..LLLLLKKK....',
    '....LLLKKKK...',
    '.......KKKK...',
    '........KKKK..',
    '........KKKK..',
    '.........KKKK.',
    '.........KKKK.',
  ],
  stump: ['..K..', '.KKKK', '.KKKK', '.KKKK', '.KKKK'],
  log: ['.LLLLLL.................', 'LLLLLLLLKKKKKKKKKKKKKKK.', 'LLLLLLLLKKKKKKKKKKKKKKKW', 'LLLLLLLLKKKKKKKKKKKKKKKW', '.LLLLLL.KKKKKKKKKKKKKKK.'],
  chips: ['W....W..', '...W....', '.W....W.', '....W...'],
  dust: ['..D..D......D....D......D..', '.DDD...DD..DDD..DDD..DDD..D'],
} satisfies Special['props']

/** Gnaws through a tree, and down it comes. */
export const SPECIAL: Special = {
  palette: { L: '#57b35c', K: '#a8703c' },
  props,
  steps: [
    { eyes: 'left', x: 8, behind: [['tree', 0, 0]], ms: 450 },
    { eyes: 'smiling', x: 8, behind: [['tree', 0, 0]], ms: 350 },
    ...[0, 1, 2].flatMap(() => [
      { eyes: 'closed', x: 4, over: [['gnawed', 0, 0], ['chips', 8, 10]], ms: 130 },
      { eyes: 'closed', x: 6, over: [['gnawed', 0, 0], ['chips', 6, 13, 'flip']], ms: 130 },
    ] as const),
    { eyes: 'left', x: 8, over: [['gnawed', 0, 0]], ms: 350 },
    { eyes: 'left', x: 8, over: [['leaning', -4, 5], ['stump', 2, 19]], ms: 160 },
    { eyes: 'closed', x: 8, lift: 4, over: [['log', 0, 19], ['dust', 0, 17]], ms: 180 },
    { eyes: 'open', x: 4, over: [['log', 0, 19]], ms: 300 },
    { eyes: 'smiling', mouth: 'open', x: 4, over: [['log', 0, 19]], ms: 900 },
  ],
}
