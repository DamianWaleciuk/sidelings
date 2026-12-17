import type { Placed, SceneStep, Special } from '../../model/scene'

const props = {
  ring: ['.DDDD.', 'DDDDDD', 'DD  DD', 'DD  DD', 'DDDDDD', '.DDDD.'],
  gem: ['.GGGG.', 'GGGGGG', '.GGGG.', '..GG..'],
  coin: ['.YY.', 'YYYY', 'YYYY', '.YY.'],
  paws: ['OO....................OO', 'OOO..................OOO', '.OO..................OO.'],
  glint: ['..W..', 'WW.WW', '..W..'],
} satisfies Special['props']

/** The places of a thing on its way over the head, from paw to paw. */
const ARC = [[1, 11], [1, 4], [5, 0], [11, 0], [16, 4], [17, 11]] as const
const at = (prop: keyof typeof props, place: number): Placed => {
  const [x, y] = ARC[place % ARC.length] ?? ARC[0]
  return [prop, x, y]
}
const juggle = (beat: number): SceneStep => ({
  eyes: beat % 2 === 0 ? 'left' : 'right',
  lift: -8,
  over: [['paws', 0, beat % 2 === 0 ? 15 : 17], at('ring', beat), at('gem', beat + 2), at('coin', beat + 4)],
  ms: 130,
})

/** Juggles with what it has found, and has it all the moment somebody looks. */
export const SPECIAL: Special = {
  palette: { D: '#f58fc0', G: '#5fe0e8', Y: '#ffd24a', W: '#ffffff' },
  props,
  steps: [
    { eyes: 'left', ms: 300 },
    { eyes: 'right', ms: 300 },
    ...([0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5].map(juggle) as [SceneStep, ...SceneStep[]]),
    { eyes: 'open', lift: -8, over: [['ring', 9, 0], ['gem', 1, 2], ['coin', 18, 1]], ms: 200 },
    { eyes: 'closed', lift: -4, over: [['ring', 9, 2], ['gem', 1, 4], ['coin', 18, 4]], ms: 130 },
    { eyes: 'boredLeft', over: [['gem', 1, 16], ['ring', 9, 18], ['coin', 18, 16]], ms: 550 },
    { eyes: 'smiling', over: [['gem', 1, 16], ['ring', 9, 18], ['coin', 18, 16], ['glint', 0, 14]], ms: 800 },
  ],
}
