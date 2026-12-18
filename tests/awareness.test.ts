import { expect } from 'claude-code/testing'

import { topicOfCommand } from '../src/pet/awareness/command'
import { topicOfPrompt } from '../src/pet/awareness/prompt'
import { createWatcher } from '../src/pet/awareness/watcher'
import { test } from './kit'

test('a prompt is read in English and in Polish, endings and all', () => {
  expect(topicOfPrompt('Fix the login form')).toBe('login')
  expect(topicOfPrompt('napraw logowanie')).toBe('login')
  expect(topicOfPrompt('dodaj testy do tego')).toBe('tests')
  expect(topicOfPrompt('ten przycisk jest brzydki')).toBe('design')
  expect(topicOfPrompt('nie działa')).toBe('bug')
  expect(topicOfPrompt('Dzięki!')).toBe('thanks')
})

test('a word inside another is not a topic', () => {
  expect(topicOfPrompt('the latest contest')).toBeUndefined()
  expect(topicOfPrompt('add a prefix')).toBeUndefined()
})

test('a command is read by what it did', () => {
  expect(topicOfCommand('git add -A && git commit -m "x"', false)).toBe('commit')
  expect(topicOfCommand('git -C repo push origin main', false)).toBe('push')
  expect(topicOfCommand('npm install zod', false)).toBe('install')
  expect(topicOfCommand('npm test', true)).toBe('testsFailed')
  expect(topicOfCommand('npm test | tail -3', false)).toBeUndefined()
  expect(topicOfCommand('git commit -m x', true)).toBeUndefined()
})

test('every third error in a row stands out, and a success starts the count again', () => {
  const { sawTool } = createWatcher()
  const fail = () => sawTool({ command: 'ls nowhere', isError: true })
  expect([fail(), fail()]).toEqual([undefined, undefined])
  expect(fail()).toEqual({ topic: 'errorStreak', details: { count: '3' } })
  sawTool({ command: 'ls', isError: false })
  expect(fail()).toBeUndefined()
})

test('the fourth edit of one file stands out, by the name of the file alone', () => {
  const { sawTool } = createWatcher()
  const edit = (file: string) => sawTool({ file, isError: false })
  for (let i = 0; i < 3; i += 1) expect(edit('C:\\app\\src\\Login.tsx')).toBeUndefined()
  expect(edit('C:\\app\\src\\Login.tsx')).toEqual({ topic: 'sameFile', details: { file: 'Login.tsx', count: '4' } })
})

test('long turns and late hours stand out', () => {
  const watcher = createWatcher()
  expect(watcher.sawTurnEnd(4 * 60_000, 'Done.')).toBeUndefined()
  expect(watcher.sawTurnEnd(7.5 * 60_000, 'Done.')).toEqual({ topic: 'longTurn', details: { minutes: '7' } })
  expect(watcher.sawPrompt('ok', 1)).toEqual({ topic: 'lateNight' })
  expect(watcher.sawPrompt('ok', 14)).toBeUndefined()
})
