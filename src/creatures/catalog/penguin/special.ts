import type { Special } from '../../model/scene'

const props = {
  slider: [
    '.....OOOOOO.......',
    '...YYYOOOOOOOOO...',
    '..OOOOOOOOOOOOOOO.',
    'NNO.EEOOOOOOOOOOOO',
    'NNO.EEWWOOOOOOOOOO',
    '.NO...WWWWOOOOO.PP',
    '..OORRWWWWWWWW.PPP',
    '...RRWWWWWWWWWW.P.',
  ],
  spray: ['....W...W.', '.W....W..W', '...W.WW.W.', 'W..WWWWWWW', '.WWWWWWWWW'],
  lines: ['SSSSSSSS', '', '', '..SSSSSS', '', '', 'SSSSSS'],
  snow: ['WWWW.WWWWWWWWWW.WWWW', 'WWWWWWWWWWWWWWWWWWWW'],
  pile: ['......WWWWWW........', '....WWWWWWWWWWW.....', '..WWWWWWWWWWWWWWWW..', '.WWWWWWWWWWWWWWWWWW.', 'WWWWWWWWWWWWWWWWWWWW', 'WWWWWWWWWWWWWWWWWWWW'],
  cap: ['......WWWWWWWW......', '.....WWWWWWWWWW.....'],
} satisfies Special['props']

/** Throws itself on its belly, shoots past twice and ends in a snowdrift. */
export const SPECIAL: Special = {
  palette: { W: '#eef6ff', S: '#8fb7d9' },
  props,
  steps: [
    { eyes: 'left', over: [['snow', 0, 22]], ms: 350 },
    { eyes: 'smiling', lift: 4, over: [['snow', 0, 22]], ms: 200 },
    { isGone: true, over: [['slider', 2, 14], ['snow', 0, 22]], ms: 130 },
    { isGone: true, over: [['slider', -6, 14], ['spray', 10, 17], ['snow', 0, 22]], ms: 110 },
    { isGone: true, over: [['slider', -14, 14], ['spray', 4, 17], ['lines', 12, 13], ['snow', 0, 22]], ms: 110 },
    { isGone: true, over: [['spray', -4, 17], ['snow', 0, 22]], ms: 350 },
    { isGone: true, over: [['slider', -14, 14, 'flip'], ['snow', 0, 22]], ms: 100 },
    { isGone: true, over: [['lines', -4, 13, 'flip'], ['slider', -4, 14, 'flip'], ['snow', 0, 22]], ms: 100 },
    { isGone: true, over: [['lines', 0, 13, 'flip'], ['slider', 6, 14, 'flip'], ['spray', -2, 17, 'flip'], ['snow', 0, 22]], ms: 100 },
    { isGone: true, over: [['spray', 6, 17, 'flip'], ['snow', 0, 22]], ms: 350 },
    { isGone: true, over: [['slider', 8, 12], ['snow', 0, 22]], ms: 100 },
    { isGone: true, over: [['pile', 0, 18], ['spray', 0, 8], ['spray', 10, 10, 'flip']], ms: 250 },
    { isGone: true, over: [['pile', 0, 18]], ms: 500 },
    { eyes: 'closed', lift: -8, over: [['cap', 0, 11], ['pile', 0, 18]], ms: 250 },
    { eyes: 'open', over: [['cap', 0, 3], ['snow', 0, 22]], ms: 350 },
    { eyes: 'smiling', over: [['cap', 0, 3], ['snow', 0, 22]], ms: 800 },
  ],
}
