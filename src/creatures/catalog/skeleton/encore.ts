import { once } from '../../model/late'
import { CLEAR } from '../../model/scene'
import { pose } from './special'
import type { Grid } from '../../model/creature'
import type { Placed, Props, SceneStep, Special } from '../../model/scene'

/** The colour each rib sounds in, and where it is: three on the left from the top down, then three on the right. */
const PLACES = { F: [2, 12], U: [2, 16], D: [2, 20], N: [14, 12], C: [14, 16], K: [14, 20] } as const
type Tone = keyof typeof PLACES
const TONES: readonly Tone[] = ['F', 'U', 'D', 'N', 'C', 'K']

const RIB: Grid = ['.TTTTTT.', 'TTTTTTTT', 'TTTTTTTT', '.TTTTTT.']
/** The one that has come loose, on its feet. */
const LOOSE: Grid = ['.TTT', 'TTT.', 'TT..', 'TT..', 'TT..', 'TT..', 'TTT.', '.TTT']
const NOTE: Grid = ['..TTTT', '..T..T', '..T..T', '..T..T', 'TTT.TT', 'TTT.TT', '', '']
const inColour = (rows: Grid, tone: string): Grid => rows.map(row => row.replaceAll('T', tone))

const props = once((): Props => ({
  /** The ribs from nearer, each pair in a row of characters of its own, with nothing else between them. */
  cage: [1, 2, 3].flatMap(() => [' OOOOOOO OO OOOOOOO ', 'OOOOOOO  OO  OOOOOOO', '         OO         ', '         OO         ']),
  gap: Array<string>(4).fill(CLEAR.repeat(8)),
  /** A fist with a bone in it, on the end of a rib. */
  stick: ['O.O.OO', 'OOOOOO', 'OOOOOO', '....OO'],
  ...Object.fromEntries(TONES.flatMap(tone => [[`rib${tone}`, inColour(RIB, tone)], [`note${tone}`, inColour(NOTE, tone)]])),
  loose: inColour(LOOSE, 'C'),
}))

type Parts = NonNullable<Parameters<typeof pose>[0]>
const isLeft = (tone: Tone) => PLACES[tone][0] < 12
const ringing = (tone: Tone): Placed => [`rib${tone}`, ...PLACES[tone]]
const GAP: Placed = ['gap', ...PLACES.C]

const far = (parts: Parts, ms: number, ...over: Placed[]): SceneStep => ({ ...pose({ look: 'open', ...parts }), eyes: 'none', over, ms })
/** Seen from nearer, with its ribs for a xylophone. */
const near = (parts: Parts, ms: number, over: readonly Placed[] = []): SceneStep => ({ ...pose({ look: 'open', ...parts }), eyes: 'none', lift: 4, over: [['cage', 2, 12], ...over], ms })
/** It strikes those ribs, and they sound. */
const strikes = (tones: readonly Tone[], parts: Parts, ms: number, over: readonly Placed[] = []): SceneStep =>
  near({ arms: [tones.some(isLeft) ? 'low' : 'half', tones.every(isLeft) ? 'half' : 'low'], ...parts }, ms, [
    ...over,
    ...tones.flatMap((tone): Placed[] => {
      const [x, y] = [isLeft(tone) ? -2 : 20, PLACES[tone][1]]
      return [ringing(tone), isLeft(tone) ? ['stick', x, y] : ['stick', x, y, 'flip'], [`note${tone}`, x, 0]]
    }),
  ])

/** A concert on its own ribs. One of them comes in late, again and again, is thrown out, and turns out to be the soloist. */
export const ENCORE: Special = {
  // The tones have the colours of its long wait.
  props,
  steps: () => [
    far({ arms: ['half', 'rest'], look: 'left', skull: [0, 1] }, 120),
    far({ arms: ['hit', 'half'], look: 'right' }, 120),
    near({ arms: 'half', look: 'large' }, 160),
    strikes(['F'], { look: 'left' }, 120),
    strikes(['N'], { look: 'right' }, 120),
    strikes(['U'], { look: 'left', skull: [0, 1] }, 100),
    strikes(['K'], { look: 'smiling' }, 100),
    strikes(['D', 'N'], { look: 'smiling', jaw: 'ajar' }, 120),
    strikes(['F', 'K'], { look: 'smiling', skull: [0, 1] }, 120),
    near({ arms: 'up', look: 'closed' }, 160),
    // Who was that?
    near({ arms: 'half', look: 'large' }, 200, [ringing('C'), ['noteC', 20, 0]]),
    near({ arms: 'half', look: 'right', skull: [2, 0] }, 160),
    strikes(['F'], { look: 'left' }, 80),
    strikes(['U', 'N'], { look: 'smiling', jaw: 'ajar' }, 80),
    strikes(['D', 'K'], { look: 'closed', skull: [0, 1] }, 100),
    near({ arms: 'up', look: 'bored' }, 120),
    near({ arms: ['up', 'low'], look: 'right' }, 120, [ringing('C'), ['noteC', 20, 0]]),
    near({ arms: ['half', 'low'], look: 'right', jaw: 'ajar', skull: [2, 0] }, 120),
    near({ arms: ['half', 'low'], look: 'bored', skull: [0, 1] }, 160, [ringing('C'), ['noteC', 20, 0]]),
    // Out with it.
    near({ arms: ['low', 'up'], look: 'right', skull: [-2, 0] }, 200, [GAP, ['loose', 20, 0]]),
    near({ arms: ['low', 'up'], look: 'large', skull: [-2, 1] }, 120, [GAP, ['loose', 20, 0]]),
    near({ arms: ['low', 'out'], look: 'closed', jaw: 'ajar' }, 100, [GAP, ['loose', 24, 4]]),
    strikes(['F'], { look: 'left' }, 100, [GAP]),
    strikes(['N'], { look: 'smiling' }, 100, [GAP]),
    strikes(['U', 'K'], { look: 'closed', skull: [0, 1] }, 100, [GAP]),
    // It goes on by itself, and it is good.
    near({ arms: 'half', look: 'left' }, 160, [GAP, ['loose', -2, 0]]),
    near({ arms: 'low', look: 'large', jaw: 'ajar' }, 120, [GAP, ['loose', -2, 4, 'flip'], ['noteC', 20, 0]]),
    strikes(['D'], { look: 'smiling' }, 80, [GAP, ['loose', 20, 4]]),
    strikes(['N'], { look: 'smiling', skull: [0, 1] }, 80, [GAP, ['loose', -2, 0, 'flip']]),
    strikes(['D', 'K'], { look: 'smiling', jaw: 'ajar' }, 80, [GAP]),
    far({ arms: ['up', 'out'], look: 'left' }, 80, ['loose', 2, 0], ['noteC', 20, 0]),
    far({ arms: 'out', look: 'smiling', jaw: 'ajar', skull: [0, 1] }, 80, ['ribC', 8, 0]),
    far({ arms: ['out', 'up'], look: 'right' }, 80, ['loose', 18, 0, 'flip'], ['noteC', -2, 0]),
    near({ arms: 'out', look: 'smiling', jaw: 'ajar' }, 240, TONES.map(ringing)),
    far({ body: 'slumps', skull: [0, 4], look: 'closed', arms: 'low' }, 200),
    far({ look: 'closed' }, 120),
    // And once more, late.
    far({ arms: ['low', 'half'], look: 'large' }, 200, ['noteC', 20, 0]),
    far({ arms: ['rest', 'hit'], look: 'smiling', skull: [0, 1] }, 160),
    { ms: 160 },
  ],
}
