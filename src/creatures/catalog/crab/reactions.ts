import { once } from '../../model/late'
import type { Grid } from '../../model/creature'
import { mirrored } from '../../model/scene'
import type { Reactions } from '../../model/reactions'
import { pose, within } from './special'

const BEATEN = once(() => pose({ body: ['dips', 'sits'], claws: ['snapped', 'stump'] }))

/** Of sand, with battlements and a gate; the flag flies from the tower in the middle. */
const CASTLE: Grid = mirrored([
  '........D.DD',
  '........DDDD',
  '........DDDD',
  '........DDDD',
  'DD.DD...DD..',
  'DDDDD...DD..',
  'DDDDDDD.DDDD',
  'DDDDDDDDDDDD',
  'DD..DDDDDDDD',
  'DD..DDDDDD..',
  'DDDDDDDDD...',
  'DDDDDDDDD...',
  'DDDDDDDDD...',
  'DDDDDDDDD...',
])
const FLAG: Grid = ['FFFFFF.', 'FFFFFFF', 'FFFFFF.', 'FF.....', 'SS.....', 'SS.....']

export const props = {
  castle: CASTLE,
  flag: FLAG,
  /** What is left of it, lower each time. */
  heap: ['', '...DD.....DDD.....DD....', '..DDDDD..DDDDDD..DDDDD..', '.DDDDDDDDDDDDDDDDDDDDDD.', 'DDDDDDDDDDDDDDDDDDDDDDDD', 'DDDDDDDDDDDDDDDDDDDDDDDD', 'DDDDDDDDDDDDDDDDDDDDDDDD', 'DDDDDDDDDDDDDDDDDDDDDDDD'],
  low: ['........................', '....DDDD.......DDDDD....', '..DDDDDDDDD..DDDDDDDDD..', 'DDDDDDDDDDDDDDDDDDDDDDDD'],
  /** Beside it, so that none is on its face. */
  grains: ['D...', '..D.', 'D..D', '.D..', '...D', 'D...', '..D.', '.D..'],
} satisfies Reactions['props']

/** Its castle falls, and it comes out of the sand with the flag, to build the whole of it anew. */
export const REACTIONS: Reactions = {
  palette: { D: '#dcb777', F: '#5ac8b4' },
  burst: {
    palette: { W: '#fff3b8', G: '#7fa8ff', R: '#ff5f4a', T: '#3fd6b0', V: '#c987ff' },
    // A gear, a bubble with its gleam, and a small one.
    bits: [['.G.G.', 'GGGGG', '.G.G.', 'GGGGG', '.G.G.'], ['.TTT.', 'T...T', 'T.T.T', 'T...T', '.TTT.'], ['.WW.', 'W..W', 'W..W', '.WW.']],
    way: 'ring',
  },
  hurt: () => ({ left: within(BEATEN().left), right: within(BEATEN().right), mouth: 'flat' }),
  grave: () => [...FLAG.map(row => `...........${row}`), ...CASTLE],
  props,
  risen: () => [
    { isGone: true, over: [['grave', 0, 0]], ms: 240 },
    { isGone: true, over: [['grave', 2, 0]], ms: 80 },
    { isGone: true, over: [['grave', -2, 0]], ms: 80 },
    // Two claws come out behind the towers.
    { ...pose({ claws: 'shut', look: 'shut' }), eyes: 'none', lift: -4, over: [['castle', 2, 10], ['flag', 13, 4]], ms: 80 },
    { ...pose({ claws: 'wide', look: 'shut' }), eyes: 'none', over: [['castle', 2, 10], ['flag', 13, 4]], ms: 160 },
    { ...pose({ claws: 'overShut', look: 'shut', drop: 4 }), eyes: 'none', over: [['heap', 2, 16], ['flag', 13, 8], ['grains', -2, 8], ['grains', 26, 8, 'flip']], ms: 80 },
    { ...pose({ body: 'hangs', claws: ['halfShut', 'wide'], look: 'open', mouth: 'grin' }), eyes: 'none', lift: 4, over: [['flag', 2, 0], ['grains', -2, 12], ['grains', 26, 12, 'flip'], ['low', 2, 20]], ms: 120 },
    { ...pose({ body: 'hangs', claws: ['halfShut', 'open'], look: 'smiling', mouth: 'grin' }), eyes: 'none', lift: 4, over: [['flag', 2, 0], ['grains', -2, 16], ['grains', 26, 16, 'flip'], ['low', 2, 20]], ms: 100 },
    { ...pose({ claws: ['halfShut', 'halfOpen'], look: 'shut', drop: 4 }), eyes: 'none', over: [['flag', 2, 2], ['grains', -2, 20], ['grains', 26, 20, 'flip']], ms: 80 },
    // All of that will have to be built again.
    { ...pose({ claws: ['halfShut', 'halfOpen'], look: 'left', body: 'steps' }), eyes: 'none', over: [['flag', 2, 2]], ms: 160 },
    { ...pose({ claws: ['halfShut', 'halfShut'], look: 'right' }), eyes: 'none', over: [['flag', 2, 2]], ms: 160 },
    { ...pose({ claws: ['wide', 'halfShut'], look: 'smiling', mouth: 'grin', body: 'steps' }), eyes: 'none', over: [['flag', 12, 0]], ms: 100 },
    { ...pose({ claws: ['open', 'shut'], look: 'smiling', mouth: 'grin' }), eyes: 'none', over: [['flag', 22, -2]], ms: 120 },
    { ms: 240 },
  ],
}
