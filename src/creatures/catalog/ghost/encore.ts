import { both, mirrored, solid } from '../../model/scene'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** A hand up beside its head. */
const HAND_UP: HalfRows = {
  5: '.O..O..O....', 6: 'O.OO.OO.....', 7: 'O..O........', 8: 'OO..........', 9: '.OO.........', 10: '...O........',
  11: '...O......NN', 12: '...O.....N..', 13: '...O........',
}

/** In a sheet with two holes to look out of, down to the ground. */
const SHEET: HalfRows = {
  0: '........SSSS', 1: '......SSSSSS', 2: '.....SSSSSSS', 3: '....SSSSSSSS', 4: '....SSSSSSSS', 5: '...SS....SSS', 6: '...S......SS', 7: '...S......SS',
  8: '...S......SS', 9: '...S......SS', 10: '..SSS....SSS', 11: '..SSSSSSSSSS', 12: '..SSSSSSSSSS', 13: '..SSSSSSSSSS', 14: '.SSSSSSSSSSS', 15: '.SSSS.SSSSSS',
  16: '.SSSS.SSSSSS', 17: 'SSSSS.SSSSSS', 18: 'SSS.SSSS..SS', 19: '.S...SS....S',
}
/** With a hand up in it. Rows with a corner of it out at the side are of 14 dots. */
const WAVING: HalfRows = {
  ...SHEET, 1: '.S......SSSSSS', 2: 'SSS....SSSSSSS', 3: 'SSSS..SSSSSSSS', 4: 'SSSSS.SSSSSSSS', 5: 'SSSSSSS....SSS', 6: 'SSSSSS......SS', 7: 'SSSSSS......SS',
  8: '.SSSSS......SS', 9: '..SSSS......SS', 10: '..SSSSS....SSS', 14: '..SSSSSSSSSS', 15: '..SSS.SSSSSS', 16: '..SSS.SSSSSS', 17: '..SSS.SSSSSS', 18: '..S.SSSS..SS', 19: '.....SS....S',
}
const HOWL: HalfRows = { 11: '..SSSSSSSS..', 12: '..SSSSSSS...', 13: '..SSSSSSS...', 14: '..SSSSSSS...', 15: '..SSS.SSSS..' }
/** Its hem is held up like a curtain. */
const CURTAIN: HalfRows = {
  ...SHEET, 11: '..SSSSSSSS..', 12: '.SSSSSS.....', 13: '.SSSSS......', 14: '.SSSS.......', 15: 'SSSSS.......', 16: 'SSSS........', 17: 'SSSS........', 18: 'SSSS........', 19: '.SS.........',
}
/** The air goes out of it. */
const SINKING: HalfRows = {
  0: '............', 1: '............', 2: '............', 3: '............', 4: '............', 5: '............', 6: '............', 7: '............',
  8: '.......SSSSS', 9: '.....SSSSSSS', 10: '....SSS..SSS', 11: '...SS.....SS', 12: '...SS.....SS', 13: '..SSSS...SSS', 14: '..SSSSSSSSSS', 15: '.SSSSSSSSSSS', 16: 'SSSSS.SSSSSS', 17: 'SSSS.SSSSSSS', 18: 'SSSSSSSS..SS', 19: '.SSS..SSSSSS',
}

const DOME = ['.....OOOO.....', '...OO    OO...', '..O        O..', '.O          O.']
const SIDES = ['O            O', 'O            O']
const HEM = ['O  OO    OO  O', ' OO  OOOO  OO ']

const props = () => ({
  cloth: mirrored(['SSSSSSSSSSSSSS', 'SSSSSSSSSSSSSS', 'SSSSSS.SSSSSSS', 'SSSSS.SSSSSSSS', 'SSSSS.SSSSS.SS', 'SSSSSSSSSSS.SS', 'SS.SSSSS.SSSSS', 'S...SSS...SS..']),
  /** The other ghost, half as large. */
  small: [...DOME, 'O   EE  EE   O', 'O   EE  EE   O', ...SIDES, ...HEM],
  smallLeft: [...DOME, 'O EE  EE     O', 'O EE  EE     O', ...SIDES, ...HEM],
  smallRight: [...DOME, 'O     EE  EE O', 'O     EE  EE O', ...SIDES, ...HEM],
  smallSmiles: [...DOME, 'O   E    E   O', 'O  E E  E E  O', ...SIDES, ...HEM],
  smallBoo: [...DOME, 'O   EE  EE   O', 'O   EE  EE   O', ...SIDES, 'O   NNNNNN   O', 'O   N    N   O', 'O   NNNNNN   O', ...HEM],
  eyes: ['EE  EE', 'EE  EE'],
  heap: ['........SSSSS...........', '.....SSSSSSSSSSS........', '...SSSSS..SSSS..SSS.....', '..SSSSS....SS....SSSS...', '.SSSSSS....SS....SSSSSS.', 'SSSSSSSS..SSSS..SSSSSSSS', 'SSS.SSSSSSSSSSSSSSS.SSSS', '.SSSS.SSSSSSS.SSSSSSS.S.'],
  // It is under the sheet now, which trails behind it.
  train: solid(['..............SSSSSSS...', '............SSSSSSSSSSS.', '...........SSSSSSSSSSSSS', '..........SSS    SS    S', '.........SSSS EE SS EE S', '........SSSSS EE SS EE S', '...SSSSSSSSSS    SS    S', 'SSSSSS.SSSSSSSSSSSSSSSSS', '.SSSSSSSSS.SSSSSSS.SSSS.']),
  peek: solid(['....SSSSSSSS....', '..SSSSSSSSSSSS..', '.SSSSSSSSSSSSSS.', '.SS    SS    SS.', 'SSS EE SS EE SSS', 'SSS EE SS EE SSS', 'SSS    SS    SSS', 'SSSSSSSSSSSSSSSS', 'SSSSSSSSSSSSSSSS', 'SSSS.SSSSSSS.SSS', '.SS...SSS.....S.']),
} satisfies Special['props'])

const sheet = (rows: Partial<Pick<SceneStep, 'left' | 'right'>>, step: Omit<SceneStep, 'left' | 'right'>): SceneStep => ({ left: SHEET, right: SHEET, ...rows, ...step })
const SMALL_BY: Placed = ['smallSmiles', -2, 12]

/** Goes haunting in a sheet, as they do in pictures. Somebody smaller has been in there all along, is better at it, and keeps the sheet. */
export const ENCORE: Special = {
  palette: { S: '#d9d4ee' },
  props,
  steps: () => [
    { left: HAND_UP, eyes: 'left', ms: 160 },
    { right: HAND_UP, eyes: 'right', ms: 160 },
    { ...both(HAND_UP), eyes: 'smiling', over: [['cloth', -2, -4]], ms: 160 },
    { ...both(HAND_UP), eyes: 'closed', lift: -4, over: [['cloth', -2, 4]], ms: 100 },
    sheet({}, { eyes: 'none', lift: -4, ms: 100 }),
    sheet({}, { eyes: 'closed', ms: 100 }),
    sheet({}, { ms: 120 }),
    // Hoo.
    sheet({ left: WAVING }, { eyes: 'left', x: -2, ms: 120 }),
    sheet({ right: WAVING }, { eyes: 'right', x: 2, ms: 120 }),
    sheet(both(WAVING), { eyes: 'smiling', lift: 4, ms: 100 }),
    sheet(both({ ...WAVING, ...HOWL }), { lift: 4, ms: 160 }),
    sheet({ left: { ...WAVING, ...HOWL }, right: { ...SHEET, ...HOWL } }, { x: -2, ms: 100 }),
    sheet({ left: { ...SHEET, ...HOWL }, right: { ...WAVING, ...HOWL } }, { x: 2, ms: 100 }),
    sheet(both({ ...WAVING, ...HOWL }), { lift: 4, ms: 160 }),
    // Four eyes?
    sheet(both(CURTAIN), { eyes: 'smiling', over: [['eyes', 9, 20]], ms: 160 }),
    sheet(both(CURTAIN), { eyes: 'left', over: [['eyes', 6, 20]], ms: 120 }),
    sheet(both(CURTAIN), { eyes: 'right', over: [['eyes', 12, 20]], ms: 120 }),
    sheet({ left: CURTAIN, right: { ...WAVING, ...CURTAIN } }, { lift: 4, over: [['small', 5, 12]], ms: 200 }),
    sheet(both(CURTAIN), { eyes: 'left', x: 2, over: [['smallLeft', 2, 12]], ms: 120 }),
    sheet({}, { eyes: 'left', x: 8, over: [['smallLeft', -2, 12]], ms: 120 }),
    sheet({}, { eyes: 'left', x: 8, over: [['smallRight', -2, 12]], ms: 200 }),
    sheet(both(WAVING), { eyes: 'left', x: 8, lift: 4, over: [['smallBoo', -2, 8]], ms: 120 }),
    sheet(both({ ...WAVING, ...HOWL }), { x: 10, lift: 4, over: [['smallBoo', -2, 9]], ms: 160 }),
    // That was too much for somebody.
    sheet(both(SINKING), { eyes: 'none', x: 4, over: [['smallRight', -2, 12]], ms: 100 }),
    { isGone: true, over: [['heap', 2, 16], ['smallRight', -2, 12]], ms: 200 },
    { isGone: true, over: [['heap', 2, 16], SMALL_BY], ms: 160 },
    { isGone: true, over: [['train', -2, 13]], ms: 160 },
    { left: HAND_UP, eyes: 'right', x: -18, over: [['train', 6, 13]], ms: 120 },
    { eyes: 'right', x: -12, over: [['train', 12, 13]], ms: 120 },
    { right: HAND_UP, eyes: 'right', x: -6, over: [['train', 20, 13]], ms: 160 },
    { eyes: 'right', ms: 160 },
    { left: HAND_UP, x: -10, mouth: 'open', lift: 4, over: [['peek', 14, 13]], ms: 160 },
    { ...both(HAND_UP), x: -10, mouth: 'open', lift: 4, over: [['peek', 14, 9]], ms: 120 },
    { ...both(HAND_UP), x: -4, over: [['peek', 20, 13]], ms: 100 },
    { eyes: 'boredRight', ms: 200 },
    { ms: 120 },
  ],
}
