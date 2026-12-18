import { expect, mock } from 'claude-code/testing'

import { createWatcher } from '../src/pet/awareness/watcher'
import { BUBBLE_RANGE, FAST_MS } from '../src/click-rules'
import grumpyCat from '../src/creatures/catalog/grumpy-cat'
import rabbit from '../src/creatures/catalog/rabbit'
import { wordsIn } from '../src/words'
import { BITE } from '../src/food/bowl'
import { speakTo } from '../src/language'
import type { Gender } from '../src/language'
import { voiceOf } from '../src/pet/line'
import { quietOf } from '../src/pet/nature'
import { anglesFor, buildQuestion, readReply } from '../src/pet/question'
import { BREATH_MS } from '../src/pet/speech'
import { textOfBubble } from './bubble-words'
import { test } from './kit'

const CELL = {
  plugin: 'sidelings',
  component: 'BesidePrompt',
  surface: 'terminal',
  props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} },
} as const

const wordsOf = (drawn = '') => drawn.replace(/[│╭╮╰╯─\s]+/g, ' ').trim()
const typed = (text: string) => ({ text, wait: false, origin: { kind: 'composer' } }) as const
const command = (args: string) =>
  ({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }) as const
/** Has the rabbit greet: a written line at once, where petting brings one only now and then. */
const GREET = command('pets rabbit')
const PETS = { rabbit: 1 }
const usage = { input_tokens: 700, output_tokens: 20, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }
const FED = { bowl: { tokens: 1_000_000, days: {} } }
/** Nowhere to place the card, so that the stats come as text. */
const NO_ROOM = { value: { isPlaced: false, reason: 'no room' } } as const
/** Three lines of a bubble. */
const LONG = 'Client angry again? I would hide under the desk and wait there until somebody brings carrots.'
const NOON = new Date(2026, 11, 17, 12)
const answer = (text: string) => ({ value: { isAnswered: true, text, usage } }) as const

test('a question holds the character, the prompt, the events and the earlier lines', () => {
  const { system, prompt } = buildQuestion({
    pet: 'rabbit',
    character: 'A grumpy pirate.',
    language: 'pl',
    gender: 'any',
    nature: rabbit.nature,
    voice: [{ occasion: 'error', line: 'Shiver me ears.' }],
    angle: 'Demand rum.',
    moment: 'error',
    work: { prompt: 'fix the login', events: ['edited login.ts', 'a step failed'] },
    said: ['Arr.'],
    at: NOON,
  })
  expect(system).toContain('A grumpy pirate.')
  expect(system).toContain('casual Polish')
  expect(system).toContain('- a step has failed: Shiver me ears.')
  for (const part of ['fix the login', 'edited login.ts; a step failed', '- Arr.', 'Demand rum.']) expect(prompt).toContain(part)
})

test('a question tells the local day and time, so that the pet makes up no other', () => {
  const ask = (at: Date) =>
    buildQuestion({ pet: 'duck', character: '', language: 'en', gender: 'any', nature: rabbit.nature, voice: [], angle: '', moment: 'idle', work: { events: [] }, said: [], at }).prompt
  expect(ask(new Date(2026, 11, 17, 14, 5))).toContain('It is Thursday, 14:05, afternoon')
  for (const [hour, part] of [[0, 'night'], [4, 'night'], [5, 'morning'], [12, 'afternoon'], [18, 'evening'], [22, 'night']] as const) {
    expect(ask(new Date(2026, 11, 18, hour))).toContain(`It is Friday, ${String(hour).padStart(2, '0')}:00, ${part}`)
  }
})

test('a question on nothing speaks of nothing, and wants no silence', () => {
  const ask = (moment: 'idle' | 'prompt') => {
    const { system, prompt } = buildQuestion({ pet: 'duck', character: 'Asks back.', language: 'en', gender: 'any', nature: rabbit.nature, voice: [], angle: anglesFor(moment)[0], moment, work: { events: [] }, said: ['Arr.'], at: NOON })
    return `${system}\n${prompt}`
  }
  for (const part of ['Asks back.', 'Nothing happens', '- Arr.', anglesFor('idle')[0]]) expect(ask('idle')).toContain(part)
  for (const part of ['dark mode', 'single dash', 'failed tests', '<prompt>']) expect([part, ask('idle').includes(part), part !== '<prompt>' && !ask('prompt').includes(part)]).toEqual([part, false, false])
  expect(anglesFor('idle')).not.toEqual(anglesFor('prompt'))
})

test('the manner of a pet goes before the rules on speech', () => {
  const ask = (manner?: string) =>
    buildQuestion({ pet: 'duck', character: '', language: 'en', gender: 'any', nature: rabbit.nature, voice: [], angle: '', moment: 'prompt', work: { events: [] }, said: [], at: NOON, manner }).system
  const manner = 'Every line you say is a question.'
  const system = ask(manner)
  const line = `How you speak, whatever the rules below say: ${manner}`
  expect(system).toContain(line)
  expect(system.indexOf(line)).toBeLessThan(system.indexOf('Rules:'))
  expect(ask()).not.toContain('How you speak')
})

test('the model is shown a few of its lines, each with what it was said to', () => {
  const voice = voiceOf(rabbit, 'pl', 'any', () => 0)
  expect(voice.map(({ occasion }) => occasion)).toEqual(['done', 'done', 'error', 'error', 'idle'])
  expect(new Set(voice.map(({ line }) => line)).size).toBe(5)
  for (const { occasion, line } of voice) expect(rabbit.lines.pl[occasion].map(own => speakTo('any', own))).toContain(line)
  expect(voiceOf(rabbit, 'pl', 'any', () => 0.99)).not.toEqual(voice)
  // With nothing to react to, mostly those for that.
  expect(voiceOf(rabbit, 'pl', 'any', () => 0, true).map(({ occasion }) => occasion)).toEqual(['done', 'error', 'idle', 'idle', 'idle'])
})

test('a question on the end of a turn holds the report, and how far the pet believes it', () => {
  const ask = (creature: typeof rabbit, moment: 'done' | 'step') =>
    buildQuestion({
      pet: 'pet',
      character: '',
      language: 'en',
      gender: 'any',
      nature: creature.nature,
      voice: [],
      angle: '',
      moment,
      work: { prompt: 'fix the login', answer: 'The login works now.', events: [] },
      said: [],
      at: NOON,
    }).prompt
  expect(ask(grumpyCat, 'done')).toContain('The login works now.')
  expect(ask(grumpyCat, 'done')).toContain('Do not believe a word')
  expect(ask(rabbit, 'done')).not.toContain('Do not believe a word')
  expect(ask(grumpyCat, 'step')).not.toContain('The login works now.')
})

test('a reply becomes one plain line, silence, or nothing of use', () => {
  expect(readReply('"Login again? Yawn." 🐰\nAnd more.')).toBe('Login again? Yawn.')
  expect(readReply('\u001b[31mRed\u2026 it\u2019s late')).toBe("[31mRed... it's late")
  expect(readReply('¿Otra vez? „Łóżko” czeka…')).toBe('¿Otra vez? "Łóżko" czeka...')
  expect(readReply('「ログイン」か〜。眠い！😴')).toBe('「ログイン」かー。眠い！')
  expect(readReply('眠'.repeat(55))).toBeUndefined()
  expect(readReply(' - ')).toBeNull()
  expect(readReply('')).toBeUndefined()
  expect(readReply('x'.repeat(109))).toBeUndefined()
})

test('the model is told how to speak to the person, and shown lines that do', () => {
  const ask = (gender: Gender) => {
    const creature = { lines: { ...rabbit.lines, pl: { ...rabbit.lines.pl, idle: ['{Padłeś|Padłaś|Koniec sił}?'] } } }
    return buildQuestion({ pet: 'duck', character: '', language: 'pl', gender, nature: rabbit.nature, voice: voiceOf(creature, 'pl', gender, () => 0), angle: '', moment: 'prompt', work: { events: [] }, said: [], at: NOON }).system
  }
  for (const [gender, rule, line] of [['he', 'is masculine, as in "zrobiłeś', 'Padłeś?'], ['she', 'is feminine, as in "zrobiłaś', 'Padłaś?'], ['any', 'Assume no gender', 'Koniec sił?']] as const) {
    const system = ask(gender)
    expect([system.includes(rule), system.includes(`: ${line}`), system.includes('|')]).toEqual([true, true, false])
  }
})

test('of three lines the one the model picked is said, or another where it is too long', () => {
  const three = ['Login again.', 'The door forgot you.', 'Knock louder.']
  const reply = (lines: string[], choice: string) => [...lines, choice].join('\n')
  expect(readReply(reply(three, '2'))).toBe('The door forgot you.')
  expect(readReply(reply(three.map((line, index) => `${index + 1}. ${line}`), '3'))).toBe('Knock louder.')
  expect(readReply(three.join('\n\n'))).toBe('Login again.')
  expect(readReply(reply(['Login again.', 'x'.repeat(200), 'Knock louder.'], '2'))).toBe('Login again.')
  // The owl counts its remarks by itself.
  expect(readReply(reply(['4. Behind the ear.', '46b. No ear there.', 'Sit down.'], '1'))).toBe('4. Behind the ear.')
  expect(readReply('-\n1')).toBeNull()
})

test('a line the pet has said is not picked again, however it is written', () => {
  const three = 'Login again.\nThe door forgot you.\nKnock louder.\n1'
  expect(readReply(three, ['login AGAIN'])).toBe('The door forgot you.')
  expect(readReply(three, ['Login again.', 'The door forgot you.'])).toBe('Knock louder.')
  expect(readReply(three, ['Login again.', 'The door forgot you.', 'Knock louder!'])).toBeUndefined()
  expect(readReply('眠い！\n寝る。\n1', ['眠い'])).toBe('寝る。')
})

test('of a model that thinks aloud only the three lines before the number count', () => {
  const thoughts = 'Nudge the person. Under 12 words.\n\nIdeas:\n1. Paste something.\n\nCheck: line 2 is clearer.\n'
  const three = 'Paste something.\nNo tests, no fun.\nRun it. Slip a little.'
  expect(readReply(`${thoughts}${three}\n2`)).toBe('No tests, no fun.')
  expect(readReply(`${thoughts}${three}\n2`, ['No tests, no fun.'])).toBe('Paste something.')
  // Cut short, nobody can tell a line from a thought.
  expect(readReply(`${thoughts}${three}`)).toBeUndefined()
})

for (const choice of ['**2**', '(2)', 'Number: 2', 'Numer: **2**', '番号：2', '2.', '2 - a stranger gets it', '2. The door is the joke.', '2 because of the door', '(2) it is the shortest', 'Line 2', 'I pick 2.', 'Number: 2 - shortest']) {
  test(`a choice written as "${choice}" is understood`, () => {
    expect(readReply(`Login again.\nThe door forgot you.\nKnock louder.\n${choice}`)).toBe('The door forgot you.')
  })
}

test('a line with a number in it is no choice', () => {
  expect(readReply('Login again.\nThe door forgot you.\n2 doors, no key.')).toBe('Login again.')
  expect(readReply('One more thought.\n1. Login again.\n2. The door forgot you.\n3. Knock louder.')).toBeUndefined()
  expect(readReply('One more thought.\nLogin again.\nThe door forgot you.\nI have told you that 2 times.')).toBeUndefined()
})

test('a heading is no line however it is dressed up, and a line is said without its dress', () => {
  expect(readReply('**Ideas:**\nMy cave echoes.\nYou snore.')).toBe('My cave echoes.')
  expect(readReply('"Ideas:"\nA one.\nB two.')).toBe('A one.')
  expect(readReply('**My cave echoes.**\nB.\nC.\n1')).toBe('My cave echoes.')
  expect(readReply('## _Ideas:_\n1. **"My cave echoes."**\n2. *You snore.*\n2')).toBe('You snore.')
  // Signs of the line itself stay.
  for (const line of ['*yawns* Login again.', '*yawns* Login *again*', 'I call __init__ that.', 'They say it is "done"', 'I would rather write C#']) expect(readReply(line)).toBe(line)
})

test('asterisks that hide a swear word stay in the line', () => {
  expect(readReply('Ty zj****!\nNo i co, k****?\nZnowu ty.\n1')).toBe('Ty zj****!')
  expect(readReply('k****, znowu ty, zj****\nInna linia.\nTrzecia linia.\n1')).toBe('k****, znowu ty, zj****')
})

test('a row that ends in a colon is no line', () => {
  expect(readReply('Ideas:\nLogin again.')).toBe('Login again.')
  expect(readReply('Ideas:')).toBeUndefined()
  expect(readReply('Here they are:\nLogin again.\nThe door forgot you.\n2')).toBe('The door forgot you.')
  expect(readReply('考え：\n眠い！\n寝る。\n2')).toBe('寝る。')
})

test('the watcher tells of the work without commands, paths or a whole long prompt', () => {
  const watcher = createWatcher()
  watcher.sawPrompt('x'.repeat(5_000), 14)
  watcher.sawTool({ file: 'C:\\secret\\Login.tsx', isError: false })
  watcher.sawTool({ command: 'curl -H "token: abc"', isError: true })
  expect(watcher.work()).toEqual({ prompt: 'x'.repeat(600), events: ['edited Login.tsx', 'a step failed'] })

  watcher.sawPrompt('next', 14)
  expect(watcher.work()).toEqual({ prompt: 'next', events: [] })
})

test('of an answer the watcher tells the start, without blocks of code', () => {
  const watcher = createWatcher()
  watcher.sawTurnEnd(0, 'Done.\n```sh\ncurl secret\n```\nAll `good`.\n  ~~~\nsecret\n  ~~~\n- Bye.\n```\nsecret, cut short')
  expect(watcher.work().answer?.split(/\n+/)).toEqual(['Done.', 'All `good`.', '- Bye.'])
  watcher.sawTurnEnd(0, 'x'.repeat(5_000))
  expect(watcher.work().answer).toBe('x'.repeat(600))
  watcher.sawTurnEnd(0, '')
  expect(watcher.work().answer).toBeUndefined()
  watcher.sawTurnEnd(0, 'Done.')
  watcher.sawPrompt('next', 14)
  expect(watcher.work().answer).toBeUndefined()
})

test('after words about a prompt the next are about what Claude answered', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, FED)
  const asked: string[] = []
  on('model.complete', (_, e) => {
    asked.push(e.prompt)
    return answer(`Remark ${asked.length}.`)
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  const ui = await $.ui.mount(CELL)
  const takeTurn = async () => {
    await $.prompt.submit(typed('fix the login'))
    await $.turn.complete({ answer: 'The login works now.', durationMs: 1_000, isAborted: false, turnId: 'a', reason: 'answer' })
  }
  const close = async () => {
    // Nothing waits for the pet to think, so the bubble may come a little later.
    for (let tries = 0; tries < 50 && (await ui.find({ key: 'bubble' })) === undefined; tries += 1);
    await ui.pointer({ type: 'down', x: 3, y: 1, button: 'left', in: 'bubble' })
    await clock.advance(5 * 60_000 * quietOf(rabbit.nature))
  }
  for (let turn = 0; turn < 3; turn += 1) {
    await takeTurn()
    await close()
  }
  expect(asked.map(prompt => prompt.includes('The login works now.'))).toEqual([false, true, false])
  await ui.unmount()
})

test('a fed pet says what the model answers, in its own character', async ($, on) => {
  mock.clock(on, { now: new Date(2026, 11, 17, 14, 5).getTime() })
  mock.store(on, { bowl: { tokens: 100_000, days: {} } })
  on('ui.open', () => NO_ROOM)
  const asked: Array<{ system?: string; prompt: string }> = []
  on('model.complete', (_, e) => {
    asked.push(e)
    return answer(LONG)
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  const ui = await $.ui.mount(CELL)

  await $.prompt.submit(typed('the client is angry'))
  expect(textOfBubble(await ui.find({ key: 'bubble' }))).toBe(LONG)
  expect(asked).toHaveLength(1)
  expect(asked[0]?.system).toContain(rabbit.about.en.character)
  expect(asked[0]?.prompt).toContain('the client is angry')
  expect(asked[0]?.prompt).toContain('It is Thursday, 14:05')

  // What the remark took is gone from the bowl and counted.
  const profile = (await $.command.run(command('profile')))?.text
  expect(profile).toMatch(/Bowl +tokens: 99\.2k,/)
  expect(profile).toMatch(/Today +tokens: 720, remarks: 1,/)
  await ui.unmount()
})

test('a greeting does not hold back its own words, however little is in the bowl', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, { bowl: { tokens: 9_000, days: {} }, pets: PETS })
  let calls = 0
  on('model.complete', () => {
    calls += 1
    return answer('Login again.')
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  const ui = await $.ui.mount(CELL)
  await $.command.run(GREET)
  expect(await ui.find({ key: 'bubble' })).toBeDefined()
  await clock.advance(2_000)
  await $.prompt.submit(typed('fix the login'))
  await clock.settle()
  expect(calls).toBe(1)
  // They come once the greeting has closed.
  await clock.advance(6_000 + BREATH_MS)
  expect(wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text)).toBe('Login again.')

  // The next one waits as long as so few tokens ask for.
  await ui.pointer({ type: 'down', x: 3, y: 1, button: 'left', in: 'bubble' })
  await clock.advance(5 * 60_000)
  await $.prompt.submit(typed('fix the login'))
  expect(calls).toBe(1)
  await ui.unmount()
})

test('its own words stay until clicked, nothing takes their place, and then it rests', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, FED)
  let calls = 0
  on('model.complete', () => {
    calls += 1
    return answer(`Remark ${calls}.`)
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  const ui = await $.ui.mount(CELL)
  const shown = async () => wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text)
  await $.prompt.submit(typed('fix the login'))
  await clock.advance(5 * 60_000)
  await $.prompt.submit(typed('fix the login'))
  // One of these clicks would bring a bubble.
  for (let count = 0; count < BUBBLE_RANGE[1]; count += 1) {
    await clock.advance(FAST_MS + 1)
    await $.command.run(command('pet'))
  }
  expect(await shown()).toBe('Remark 1.')
  expect(calls).toBe(1)

  await ui.pointer({ type: 'down', x: 3, y: 1, button: 'left', in: 'bubble' })
  const rest = 5 * 60_000 * quietOf(rabbit.nature)
  await clock.advance(rest - 1)
  await $.prompt.submit(typed('fix the login'))
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()
  expect(calls).toBe(1)
  await clock.advance(1)
  // The first prompt after words about one is let go, for what comes of it.
  await $.prompt.submit(typed('fix the login'))
  expect(calls).toBe(1)
  await $.prompt.submit(typed('fix the login'))
  expect(await shown()).toBe('Remark 2.')
  await ui.unmount()
})

test('a hungry pet greets before it begs', async ($, on) => {
  mock.clock(on)
  mock.store(on, { bowl: { tokens: BITE - 1, days: {} }, pets: PETS })
  const ui = await $.ui.mount(CELL)
  const shown = async () => wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text)
  await $.command.run(GREET)
  expect([...rabbit.lines.en.hello, ...rabbit.personality.hello]).toContain(await shown())
  await $.command.run(GREET)
  expect([...rabbit.lines.en.hungry, ...rabbit.personality.hungry]).toContain(await shown())
  await ui.unmount()
})

test('a hungry pet says so between its other lines, not too often, and asks no model', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, { bowl: { tokens: BITE - 1, days: {} }, pets: PETS })
  let calls = 0
  on('model.complete', () => {
    calls += 1
    return answer('Hm.')
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  const ui = await $.ui.mount(CELL)
  await $.command.run(GREET)
  await $.command.run(GREET)
  expect([...rabbit.lines.en.hungry, ...rabbit.personality.hungry]).toContain(wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text))

  await clock.advance(9 * 60_000)
  await $.prompt.submit(typed('fix the login'))
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()
  await clock.advance(60_000)
  await $.prompt.submit(typed('fix the login'))
  const shown = async () => wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text)
  expect(rabbit.personality.topics.login).toContain(await shown())
  const begging = [...rabbit.lines.en.hungry, ...rabbit.personality.hungry]
  const isBegging = []
  for (let i = 0; i < 4; i += 1) {
    await $.command.run(GREET)
    isBegging.push(begging.includes(await shown()))
  }
  expect(isBegging).toEqual([true, false, true, false])
  expect(calls).toBe(0)
  await ui.unmount()
})

test('a dash is silence', async ($, on) => {
  mock.clock(on)
  mock.store(on, FED)
  on('model.complete', () => answer('-'))
  on('prompt.submit', (_, e) => ({ text: e.text }))
  const ui = await $.ui.mount(CELL)
  await $.prompt.submit(typed('fix the login'))
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()
  await ui.unmount()
})

for (const [reason, left] of [
  ['empty-reply', 1_000_000 - 720],
  // What a request cut short cost is not known, so the whole bite counts.
  ['aborted', 1_000_000 - BITE - usage.output_tokens],
] as const) {
  test(`a written line is said when the answer is ${reason}`, async ($, on) => {
    mock.clock(on)
    mock.store(on, FED)
    on('model.complete', () => ({ value: { isAnswered: false, reason, usage } }) as const)
    on('ui.open', () => NO_ROOM)
    on('prompt.submit', (_, e) => ({ text: e.text }))
    const ui = await $.ui.mount(CELL)
    await $.prompt.submit(typed('fix the login'))
    expect(rabbit.personality.topics.login).toContain(wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text))
    expect((await $.command.run(command('profile')))?.text).toContain(`tokens: ${wordsIn('en').shortCount(left)},`)
    await ui.unmount()
  })
}

test('the prompt does not wait for the pet to think', async ($, on) => {
  mock.clock(on)
  mock.store(on, FED)
  let finish = () => {}
  const thinking = new Promise<void>(resolve => (finish = resolve))
  on('model.complete', async () => {
    await thinking
    return answer('Finally.')
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  const sent = await $.prompt.submit(typed('fix the login'))
  expect(sent).toMatchObject({ text: 'fix the login' })
  finish()
})

/** A pet that thinks until `finish` lets the first answer come; `asked` is what the model was asked. */
const thinkSlowly = (on: Parameters<typeof mock.clock>[0], text: string) => {
  let finish = () => {}
  const thinking = new Promise<void>(resolve => (finish = resolve))
  const asked: string[] = []
  on('model.complete', async (_, e) => {
    asked.push(e.prompt)
    if (asked.length === 1) await thinking
    return answer(text)
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  return { asked, finish: () => finish() }
}

for (const [name, pet, args, isSaid] of [
  ['go with it when another is chosen', 'beaver', 'pets rabbit', false],
  ['go with it when it is hidden', 'beaver', 'pets hide', false],
  ['go with it when it is put to bed', 'beaver', 'sleep', false],
  ['are said when the same one is chosen again', 'beaver', 'pets beaver', true],
  ['are said when the oldest, out for one no longer there, is chosen', 'dodo', 'pets beaver', true],
] as const) {
  test(`words a pet is still thinking of ${name}`, async ($, on) => {
    const clock = mock.clock(on)
    mock.store(on, { ...FED, settings: { pet }, pets: { beaver: 1, rabbit: 1 } })
    const { asked, finish } = thinkSlowly(on, 'What a dam!')
    const ui = await $.ui.mount(CELL)
    await $.prompt.submit(typed('fix the login'))
    await $.command.run(command(args))
    finish()
    // Past the greeting.
    await clock.advance(8_000)
    await clock.advance(BREATH_MS)
    expect(asked).toHaveLength(1)
    const isOpen = (await ui.find({ key: 'bubble' })) !== undefined
    expect(isOpen && wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text) === 'What a dam!').toBe(isSaid)
    await ui.unmount()
  })
}

test('a pet is told its own earlier lines, and none of the one before it', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, { ...FED, settings: { pet: 'beaver' }, pets: { beaver: 1, rabbit: 1 } })
  const { asked, finish } = thinkSlowly(on, '-')
  finish()
  const ui = await $.ui.mount(CELL)
  const shown = async () => wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text)
  await $.command.run(command('pets beaver'))
  const own = await shown()
  await $.prompt.submit(typed('fix the login'))
  await clock.advance(1)
  await $.command.run(command('pets rabbit'))
  const greeting = await shown()
  await clock.advance(60 * 60_000)
  // The prompt after a remark about one is let go.
  await $.prompt.submit(typed('fix the login'))
  await $.prompt.submit(typed('fix the login'))
  await clock.advance(1)
  expect(asked).toHaveLength(2)
  expect([asked[0]?.includes(own), asked[1]?.includes(own), asked[1]?.includes(greeting)]).toEqual([true, false, true])
  await ui.unmount()
})

test('in the desktop app its own words about a prompt are shown, with time enough to think of them', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, { ...FED, settings: { pet: 'beaver' }, pets: { beaver: 1 } })
  const limits: unknown[] = []
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('model.complete', (_, e) => {
    limits.push(e.timeoutMs)
    return answer('What a dam!')
  })
  const ui = await $.ui.mount({ ...CELL, surface: 'desktop' })
  await $.prompt.submit(typed('fix the login'))
  await clock.advance(BREATH_MS)
  expect((await ui.findAll({ type: 'Text', in: 'bubble' })).map(({ text }) => text).join(' ')).toBe('What a dam!')
  expect(limits).toEqual([20_000])
  await ui.unmount()
})
