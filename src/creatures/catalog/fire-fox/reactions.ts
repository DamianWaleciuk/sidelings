import { mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'
import { HALF, TAILS_KNOTTED } from './poses'

const flatMouth = (rows: HalfRows): HalfRows => ({
  ...rows,
  18: (rows[18] ?? HALF[18]!).replace('M.M', '...'),
  19: (rows[19] ?? HALF[19]!).replace('..M.', 'MMM.'),
})

const EAR_BENT: HalfRows = flatMouth({
  4: '...OOOO....R..',
  5: '...OKKKOO.R...',
  6: '....OKKKO.R...',
  7: '.....OOOO.R...',
})

const BARS_HALF: Grid = [
  '.GGGGGGGGGGG',
  'GGGGGGGGGGGG',
  ...Array<string>(16).fill('G...G...G...'),
  'GGGGGGGGGGGG',
  'GGGGGGGGGGGG',
]

const TAG: Grid = ['QQQQ', 'QQQQ', 'QQQQ', 'QQQQ', 'ZZZZ', 'ZZZZ', 'ZZZZ', 'ZZZZ', 'QQQQ', 'QQQQ', 'QQQQ']

const BARS = mirrored(BARS_HALF)

const SEALED: Grid = BARS.map((row, y) => {
  const tag = TAG[y - 4]
  return tag === undefined ? row : row.slice(0, 10) + tag + row.slice(14)
})

const props = {
  bars: BARS,
  tag: TAG,
  shards: [
    'GG........................GG',
    'GG........................GG',
    '',
    '',
    '...GG..................GG...',
    '...GG..................GG...',
    '',
    '',
    'G..........................G',
    'G..........................G',
  ],
} satisfies Reactions['props']

export const REACTIONS: Reactions = {
  palette: { G: '#9aa0a8', Q: '#f3ead2', Z: '#d8343a' },
  burst: {
    palette: { Y: '#ffe066', C: '#ff3b3b', V: '#9b5cff', U: '#4fb3ff', L: '#5be37a' },
    bits: [
      ['..C..', '.C.C.', 'C...C', 'C.C.C', '.CCC.'],
      ['UUUUU', '....U', 'UUU.U', 'U...U', 'UUUUU'],
    ],
    way: 'swirl',
  },
  hurt: { left: EAR_BENT, right: flatMouth(TAILS_KNOTTED) },
  grave: SEALED,
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 400 },
    { isGone: true, over: [['grave', 2, 0]], ms: 120 },
    { isGone: true, over: [['grave', -2, 0]], ms: 120 },
    { isGone: true, over: [['bars', 2, 8], ['tag', 12, 16]], ms: 160 },
    { isGone: true, over: [['bars', 2, 8], ['tag', 12, 21]], ms: 160 },
    { eyes: 'open', lift: 4, over: [['shards', 0, 8]], ms: 240 },
    { eyes: 'smiling', over: [['shards', 0, 4]], ms: 240 },
    { ms: 400 },
  ],
}
