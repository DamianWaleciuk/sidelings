import { both, halved } from '../../model/scene'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** Its head is below and its feet are above. The eyes are in the other rows, as they are upside down too. */
const HANGING = [
  '.KKKK.PPPP..', '.KKKKKPPP...', '.KKKKK......', '.KKKKK......', '..KKKK....NN', '..KKKK..OONN', '..KKK..O....', '...KK.O.....',
  '.....O......', '....O.......', '....O.......', '....O.......', '..KKKO......', '.KKKK.OOOOKK', '.KKKK.....KK', '..KK........',
] as const
const DOZES: HalfRows = { 9: '....O..EEE..' }
const SMILES: HalfRows = { 9: '....O..E..E.', 10: '....O...EE..' }
const LOOKS: HalfRows = { 9: '....O...EE..', 10: '....O...EE..' }
const GAPES: HalfRows = { 8: '.....O.EEEE.', 9: '....O..EEEE.', 10: '....O..EEEE.' }
const SCREAMS: HalfRows = { ...GAPES, 0: 'PP.KKK..MMM.', 1: 'PPPKK..M....', 2: '.PPKK..M....', 3: '..KKKK..MMMM' }
/** The ears blown up by the wind of the fall. */
const FALLS: HalfRows = { ...SCREAMS, 11: 'KKK.O.......', 12: 'KKKKO.......', 13: 'KKK..OOOOOKK', 14: '..........KK', 15: '............' }

/** It hangs, and swings: the further from the branch, the further to the side. */
const hangs = (sway: number, rows: HalfRows): Pick<SceneStep, 'left' | 'right' | 'eyes'> => ({
  ...halved(
    HANGING.map((row, at) => {
      const half = rows[at] ?? row
      const whole = `..${half}${[...half].reverse().join('')}..`
      const by = 2 * Math.round((sway * at) / 30)
      return by < 0 ? whole.slice(-by) + '.'.repeat(-by) : '.'.repeat(by) + whole.slice(0, whole.length - by)
    }),
  ),
  eyes: 'none',
})

/** An arm thrown up, as at the end of a number. */
const ARM_UP: HalfRows = { 3: 'PPP.KO......', 4: 'PPPPO.......', 5: '.KK.O.......', 6: '.KKKO.......', 7: '..KKKO......', 8: '..KKKKO.....' }
/** And held out to the side, for the bow. */
const ARM_OUT: HalfRows = { 8: 'PPP.KKO.....', 9: 'PPPKKKKO....', 10: '.PKKKK..OONN' }
const EAR_FLAT: HalfRows = { 0: '............', 1: '..........KK', 2: '......OOOOKK', 3: '.KKKKO......', 4: 'KKKKO.......', 5: 'KKK.O.......' }

const HEAP = ['.......GG......HH...........', '...GG.GGGG.HH.HHHH..GG......', '..GGGGGGGGHHHHHHHHGGGGGG....', '.GGGGGG.GGHHHH.HHHGGG.GGHH..', 'HHHGGGGGGGGHHHHGGGGGGGHHHHH.', 'HHHHH.GGGGGGHHGGGG.GGHHHHHHG', 'GGHHHHHGGG.GGGGHHHHGGGG.HHGG', 'GGGGHHHHGGGGGGHHHHHHGGGGGGGG']
const props = () => ({
  branch: ['..GG..................GG....', 'HHHHHHHHHHHHHHHHHHHHHHHHHHHH', 'HHHHHHHHHHHHHHHHHHHHHHHHHHHH', '......GG............GG......'],
  /** It gives way at the tail. */
  bent: ['HHHH..GG............GG..HHHH', 'HHHHHHHHHHHH.HHHHHHHHHHHHHHH', '.....HHHHHHHH.HHHHHHHHH.....', '.......GG..HHH.HHH..........'],
  half: ['HHHHHH......', 'HHHHHHHHH...', '...HHHHHHHH.', '..GG..HHHH.H'],
  tail: ['.PPPP.', 'PPPPPP', 'PPPPPP', '.PPPP.'],
  stub: ['..PPPP..', 'HPPPPPPH', 'HPPPPPPH', '..PPPP..'],
  crack: ['Y..Y..Y', '.Y...Y.', 'Y..Y..Y'],
  leaf: ['.GG', 'GGG', 'GG.'],
  wind: ['W...W', 'W...W', 'W...W', '....W', 'W....', 'W...W'],
  heap: HEAP,
  low: HEAP.slice(2),
  leaves: ['.GG......HH.......GG........', 'GGG..........GG......HH..GG.', '......GG.....GG...........GG', '..HH.......HH......GG.......', '........GG......HH......HH..'],
  /** All that is to be seen of it: the feet, and the tail that has not let go. */
  feet: ['PP......', 'PPP.....', '.PPP.PP.', '..KKKPPP', '..KKKKPP', '..KKKK..', '..KKKK..', '..KKKK..'],
  stiff: ['HPPPPH', '.PPPP.', '..PP..', '..PP..', '.PP...', '.PP...', '..PP..', '..PP..', '..PP..', '..PP..'],
  star: ['..Y..', '.YYY.', 'YYYYY', '.YYY.', '..Y..'],
  spark: ['Y.Y', '.Y.', 'Y.Y'],
  /** What it gives itself for the jump. */
  ten: [' WW   WWWW  ', 'WWW  WW  WW ', ' WW  WW  WW ', ' WW  WW  WW ', ' WW  WW  WW ', ' WW  WW  WW ', ' WW   WWWW  ', '            ', 'HHHHHHHHHHHH', '.....HH.....', '.....HH.....', '.....HH.....'],
  one: ['.WW.........', 'WWW.........', '.WW.........', '.WW.........', '.WW.........', '.WW.........', '.WW.........', '            ', 'HHHHHHHHHHHH', '.....HH.....', '.....HH.....', '.....HH.....'],
  nought: [' WWWW  ', 'WW  WW ', 'WW  WW ', 'WW  WW ', 'WW  WW ', 'WW  WW ', ' WWWW  '],
} satisfies Special['props'])

const BRANCH: readonly Placed[] = [['branch', -2, 0], ['tail', 9, 0]]
const BROKEN: readonly Placed[] = [['half', -2, 0], ['half', 14, 0, 'flip']]
/** Both arms up: there, done. */
const ta = (more: Omit<SceneStep, 'left' | 'right'>): SceneStep => ({ ...both(ARM_UP), ...more })

/** Hangs by its tail till the branch breaks. A leap, of course. It was meant to be one, and it has brought the marks. */
export const ENCORE: Special = {
  palette: { H: '#9a6b40' },
  props,
  steps: () => [
    { ...hangs(0, DOZES), over: BRANCH, ms: 160 },
    { ...hangs(2, DOZES), over: BRANCH, ms: 120 },
    { ...hangs(4, SMILES), over: BRANCH, ms: 160 },
    { ...hangs(0, SMILES), over: BRANCH, ms: 100 },
    { ...hangs(-4, SMILES), over: BRANCH, ms: 160 },
    { ...hangs(2, SMILES), over: BRANCH, ms: 100 },
    { ...hangs(4, LOOKS), over: [...BRANCH, ['crack', 17, 1]], ms: 120 },
    { ...hangs(0, LOOKS), over: [['bent', -2, 0], ['tail', 9, 0], ['leaf', 20, 6]], ms: 240 },
    { ...hangs(0, GAPES), over: [['bent', -2, 0], ['tail', 9, 0], ['crack', 16, 0], ['leaf', 22, 14]], ms: 200 },
    { ...hangs(0, SCREAMS), over: [...BROKEN, ['stub', 8, 0], ['crack', 0, 4], ['crack', 18, 4]], ms: 120 },
    { ...hangs(2, FALLS), lift: -4, over: [['stub', 8, 4], ['wind', -2, 0], ['wind', 21, 2]], ms: 80 },
    { ...hangs(-2, FALLS), lift: -8, over: [['stub', 8, 8], ['wind', 0, 4], ['wind', 20, 0]], ms: 80 },
    { isGone: true, over: [['leaves', -2, 2], ['leaves', -2, 8, 'flip'], ['low', -2, 14]], ms: 100 },
    // Head first.
    { isGone: true, behind: [['feet', 2, 6], ['feet', 14, 6, 'flip'], ['stiff', 9, 3]], over: [['heap', -2, 12]], ms: 240 },
    { isGone: true, behind: [['feet', 0, 8], ['feet', 14, 4, 'flip'], ['stiff', 9, 3, 'flip']], over: [['heap', -2, 12]], ms: 120 },
    { isGone: true, behind: [['feet', 2, 4], ['feet', 16, 8, 'flip'], ['stiff', 9, 4]], over: [['heap', -2, 12]], ms: 120 },
    { isGone: true, over: [['heap', -2, 12, 'flip'], ['leaf', 10, 6]], ms: 120 },
    // Has anybody seen that?
    { left: EAR_FLAT, eyes: 'left', lift: -4, over: [['low', -2, 16], ['leaf', 4, 4]], ms: 200 },
    { right: EAR_FLAT, eyes: 'right', lift: -4, over: [['low', -2, 16, 'flip'], ['leaf', 4, 4]], ms: 200 },
    ta({ eyes: 'smiling', mouth: 'open', lift: 4, over: [['leaves', -2, 14]], ms: 120 }),
    ta({ eyes: 'smiling', mouth: 'open', over: [['star', -2, 0], ['star', 21, 0], ['leaves', -2, 17, 'flip']], ms: 200 }),
    { ...both(ARM_OUT), eyes: 'closed', lift: -4, over: [['spark', 0, 2], ['spark', 20, 4]], ms: 160 },
    ta({ eyes: 'smiling', over: [['spark', -2, 1], ['star', 10, 0], ['spark', 23, 1]], ms: 120 }),
    { left: { ...ARM_OUT, ...EAR_FLAT }, right: ARM_OUT, eyes: 'closed', lift: -4, over: [['star', 4, 1], ['spark', 21, 2]], ms: 160 },
    // Ten. And who holds it up?
    { right: ARM_UP, eyes: 'right', lift: -4, over: [['ten', 14, 2]], ms: 280 },
    { left: ARM_UP, right: ARM_UP, eyes: 'smiling', mouth: 'open', lift: -4, over: [['ten', 14, 0], ['star', -2, 0]], ms: 240 },
    { right: ARM_UP, eyes: 'smiling', lift: -4, over: [['ten', 14, 2], ['half', 0, 0]], ms: 80 },
    // What is left of the branch comes down as well, and takes the nought with it.
    { left: EAR_FLAT, right: ARM_UP, lift: -4, over: [['one', 14, 2], ['nought', 4, 0], ['half', 20, 2, 'flip'], ['crack', 19, 6]], ms: 200 },
    ta({ eyes: 'smiling', mouth: 'open', lift: -4, over: [['one', 14, 2], ['nought', -2, 13]], ms: 240 }),
    { left: EAR_FLAT, eyes: 'smiling', ms: 120 },
    { ms: 160 },
  ],
}
