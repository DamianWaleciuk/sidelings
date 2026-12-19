import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** The raised arm lies down along the others. */
export const ARM_LOW: HalfRows = { 1: '........OO....', 2: '.......O......', 3: '......O.......', 4: '......O.......', 5: '......O.......', 6: '......O.......', 7: '......O.......', 8: '.......O...N..', 9: '.......O....NN', 10: '..OO...O......', 11: '.O..OOOO......' }
/** One arm holds something to its ear, then two, then all four of them. */
const ONE: HalfRows = { ...ARM_LOW, 8: '.OO....O...N..', 9: 'OO.....O....NN', 10: 'OO.....O......', 11: '.OOOOOOO......' }
const TWO: HalfRows = { ...ONE, 7: '.OO...O.......', 11: 'OOOOOOOO......', 12: 'OO..OOO.OO..OO', 13: 'OO.....OO..OO.', 14: '.OOOOOOOO..OO.', 15: '...OOO.OO..OO.', 16: '......OO.O.OO.', 17: '.........OOO..' }
const ALL: HalfRows = { ...TWO, 12: 'OO..OOOOOO..OO', 13: 'OO.OOOOOO..OOO', 14: '.OOO..O...OO..', 15: 'OO..OOO..OO...', 16: 'OOOOO..OOO....', 17: '..OOOOOO......' }
/** Over, under and through each other. */
const TANGLED: HalfRows = {
  ...ARM_LOW, 8: '....OOOO.......N', 9: '..OOO..OOO....N.', 10: '.OO..OOO.OOO....', 11: '.O..OO.OOO.OOOOO', 12: 'OO.OO..OO..OO..O', 13: 'O..O..OOOOOO..OO', 14: 'O.OOOOO..OO..OO.', 15: 'OOO..O...O.OOO.O', 16: '.O..OOOOOOOO..OO', 17: '.OOOO...O...OOO.', 18: '...OOOOOOOOOO...',
}
const TANGLED_TOO: HalfRows = {
  ...ARM_LOW, 8: '..OOOO.........N', 9: '.OO..OOOOO....N.', 10: 'OO.OOO..OOOO....', 11: 'O..O.OOO...OOO.O', 12: 'O.OO..O.OOO..OOO', 13: 'OOO.OOOOO.OO...O', 14: '.OOOO..OO..OOOOO', 15: '..O..OOOOOO..O..', 16: 'OOOOOO...O.OOO.O', 17: 'O...O..OOOOO.OOO', 18: 'OOOOOOOO..OOO...',
}
/** Wound up in its own arms. */
const WOUND: HalfRows = {
  ...ARM_LOW, 8: '......OOOOOOOO', 9: '.....OO.P..P..', 10: '......OOOOOOOO', 11: '..............', 12: '....OOOOOOOOOO', 13: '...OO.P..P..P.', 14: '....OOOOOOOOOO', 15: '..............', 16: '..OOOOOOOOOOOO', 17: '.OO.P..P..P..P', 18: '..OOOOOOOOOOOO',
}
const WOUND_TIGHTER: HalfRows = {
  ...ARM_LOW, 8: '.....OOOOOOOOO', 9: '....OO..P..P..', 10: '.....OOOOOOOOO', 11: '..............', 12: '.....OOOOOOOOO', 13: '....OO.P..P..P', 14: '.....OOOOOOOOO', 15: '..............', 16: '.OO.OOOOOOOOOO', 17: 'OOOOOP..P..P..', 18: '.OO.OOOOOOOOOO',
}
/** All of them at once, as far as they go. */
const SPRUNG: HalfRows = {
  ...ARM_LOW, 0: 'OO........OOOO', 1: 'OOO.....OO....', 2: '..OO...O......', 3: '...OO.O.......', 4: '....OOO.......', 7: 'OOOO..O.......', 8: 'O..OOO.O...N..', 9: '.....OOO....NN', 10: '.......O......', 11: '.OOOOOOO......', 12: 'OO..OOO.OO..OO', 13: 'O..OO..OO..OO.', 14: '..OO..OO...OO.', 15: '.OO..OO....OO.', 16: 'OO..OO....OO..', 17: 'O..OO....OO...',
}
/** They hang, and one is still looking for its place. */
export const SPENT: HalfRows = { ...ARM_LOW, 11: '...OOOOO......', 12: '..OOOOO.OO..OO', 13: '.OO.OO.OO..OO.', 14: '.O..OO.OO..OO.', 15: '.O..OO.OO..OO.', 16: '.O..O..O...O..', 17: 'OO..O..O...O..' }

const PHONE: Grid = ['        ', 'KKKKKKKK', 'KK    KK', '  KKKK  ', ' KK  KK ', ' KK  KK ', 'KKKKKKKK', '        ']
const RINGING: Grid = ['  KKKKKK', 'KKKK  KK', 'KK      ', '  KKKK  ', ' KK  KK ', ' KK  KK ', 'KKKKKKKK', '        ']
const HANDSET: Grid = ['.KKK', 'KKKK', 'KK  ', 'KK  ', 'KK  ', 'KK  ', 'KKKK', '.KKK']
const FLAT: Grid = ['.KKKKKK.', 'KKKKKKKK', 'KK....KK', 'KK....KK']
const COLOURS = ['C', 'Y', 'G', 'W'] as const
const inColour = (drawing: Grid, key: string): Grid => drawing.map(row => row.replaceAll('K', key))

const props = () => ({
  ...(Object.fromEntries(COLOURS.flatMap(key => [
    [`phone${key}`, inColour(PHONE, key)], [`ringing${key}`, inColour(RINGING, key)], [`handset${key}`, inColour(HANDSET, key)], [`flat${key}`, inColour(FLAT, key)],
  ])) as Record<`${'phone' | 'ringing' | 'handset' | 'flat'}${(typeof COLOURS)[number]}`, Grid>),
} satisfies Special['props'])

/** Eight of them, all round it. */
const PLACES = [[-2, 0], [22, 0], [-2, 8], [22, 8], [-2, 16], [22, 16], [6, 16], [14, 16]] as const
const phones = (beat: number): Placed[] => PLACES.map(([x, y], at) => [`${(at + beat) % 2 ? 'phone' : 'ringing'}${COLOURS[(at * 3 + (at >> 2)) % 4]}`, x, y])
/** What it holds to its ears: `count` on each side. */
const calls = (count: number): Placed[] => ([[2, 4], [-2, 4], [2, 12], [-2, 12]] as const).slice(0, count).flatMap(([x, y], at): Placed[] => [
  [`handset${COLOURS[at]}` as string, x, y], [`handset${COLOURS[(at + 2) % 4]}` as string, 24 - x, y, 'flip'],
])
const LOOSE: Placed[] = [['handsetC', -2, 4], ['handsetG', 26, 4, 'flip'], ['flatY', 0, 20], ['handsetW', 26, 16, 'flip']]
const rings = (beat: number, over: readonly Placed[]): Placed[] => [...over, [beat % 2 ? 'phoneY' : 'ringingY', 10, 0]]
const answers = (rows: HalfRows, count: number, step: Pick<SceneStep, 'eyes' | 'mouth' | 'ms'>): SceneStep => ({ left: rows, right: rows, over: calls(count), ...step })

/** Eight phones ring at once. It has an arm for each, and then it has a knot. */
export const ENCORE: Special = {
  palette: { C: '#5cb8ff', G: '#5fe0a0' },
  props,
  steps: () => [
    { left: ARM_LOW, right: ARM_LOW, eyes: 'smiling', ms: 160 },
    { left: ARM_LOW, right: ARM_LOW, over: phones(0), ms: 120 },
    { left: ARM_LOW, right: ARM_LOW, eyes: 'left', over: phones(1), ms: 120 },
    { left: ARM_LOW, right: ARM_LOW, eyes: 'right', over: phones(0), ms: 120 },
    { left: ARM_LOW, right: ARM_LOW, mouth: 'open', over: phones(1), ms: 120 },
    answers(ONE, 1, { eyes: 'left', ms: 160 }),
    answers(TWO, 2, { eyes: 'right', ms: 160 }),
    answers(TWO, 3, { eyes: 'left', mouth: 'open', ms: 120 }),
    answers(ALL, 4, { eyes: 'smiling', mouth: 'open', ms: 240 }),
    { ...answers(ALL, 4, { eyes: 'left', mouth: 'flat', ms: 120 }), left: TWO },
    { ...answers(ALL, 4, { eyes: 'right', mouth: 'open', ms: 120 }), right: TWO },
    { left: TANGLED, right: TANGLED_TOO, eyes: 'left', over: LOOSE, ms: 120 },
    { left: TANGLED_TOO, right: TANGLED, eyes: 'right', over: LOOSE, ms: 120 },
    { left: TANGLED, right: TANGLED_TOO, over: LOOSE, ms: 240 },
    { left: WOUND, right: WOUND_TIGHTER, eyes: 'closed', x: -2, over: LOOSE, ms: 120 },
    { left: WOUND_TIGHTER, right: WOUND, eyes: 'closed', x: 2, over: LOOSE, ms: 120 },
    { left: WOUND, right: WOUND, over: LOOSE, ms: 240 },
    // And now a ninth.
    { left: WOUND, right: WOUND, lift: -4, over: rings(0, LOOSE), ms: 120 },
    { left: WOUND, right: WOUND, lift: -4, over: rings(1, LOOSE), ms: 120 },
    { left: WOUND_TIGHTER, right: WOUND, eyes: 'boredLeft', lift: -4, over: rings(0, LOOSE), ms: 160 },
    { left: WOUND, right: WOUND_TIGHTER, eyes: 'boredRight', lift: -4, over: rings(1, LOOSE), ms: 160 },
    { left: WOUND_TIGHTER, right: WOUND_TIGHTER, eyes: 'closed', lift: -4, over: rings(0, LOOSE), ms: 120 },
    { left: SPRUNG, right: SPRUNG, eyes: 'closed', mouth: 'open', lift: 4, over: [['handsetC', -2, 8], ['handsetG', 26, 8, 'flip'], ['flatY', 4, 20], ['flatW', 18, 20]], ms: 100 },
    { left: SPRUNG, right: SPRUNG, mouth: 'open', over: [['flatC', 0, 0], ['flatG', 20, 0], ['flatY', 10, 0]], ms: 120 },
    { left: SPENT, right: SPENT, eyes: 'closed', ms: 240 },
    { left: ARM_LOW, right: SPENT, eyes: 'smiling', ms: 240 },
    { left: ARM_LOW, right: ARM_LOW, eyes: 'right', over: [['flatY', 18, 20]], ms: 120 },
    // Yes?
    { left: ARM_LOW, right: ONE, eyes: 'right', mouth: 'open', over: [['handsetY', 22, 4, 'flip']], ms: 240 },
    { left: ARM_LOW, eyes: 'smiling', ms: 80 },
    { ms: 120 },
  ],
}
