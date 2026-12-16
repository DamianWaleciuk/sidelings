import type { Personality } from '../personality'

/** Would rather be asleep. Fond of the reader, mildly put out by work. */
export const lazy: Personality = {
  character: 'Lazy and sleepy. Would rather be napping, finds work tiring even to watch, but is fond of the person.',
  hello: [
    'Working already? I was about to lie down.',
    'You do the code, I do the nap. Deal?',
    'Morning. Wake me when it ends.',
    'Yawn. What are we doing today?',
  ],
  done: [
    "That's that. Nap time?",
    "Finished? Good, I'm worn out from watching.",
    'The end. I say we take a break.',
    'Phew. Watching is hard work too.',
  ],
  error: [
    "Something fell over. I was just lying here.",
    'Oh. An error. Maybe it goes away by itself?',
    'So much red. Too loud for a nap.',
    "Easy. The error isn't going anywhere, and neither am I.",
  ],
  pet: [
    'Mmm. Behind the ear, please.',
    "Don't stop. I'm in no hurry.",
    'Now this is my kind of work.',
    "Five more minutes and I'll get up. Maybe.",
  ],
  hungry: [
    'Too hungry to talk. Try /sidelings feed.',
    'My bowl is empty. /sidelings feed, please?',
    'No snacks, no jokes. /sidelings feed.',
  ],
  sleep: ['Zzz...', 'Just resting my eyes.', "If anyone asks, I'm not here.", 'Wake me for snacks.'],
  topics: {
    tests: ["Tests? Wake me when they're green.", "Let the tests run. I'll stay lying down."],
    bug: ["A bug? I'm not touching it, I just lie here.", "Maybe it's not a bug. Maybe it's just tired."],
    login: ["Login again? I'd just leave the door open.", 'I forgot my password too. Good nap, though.'],
    database: ['So many tables, and not one to nap under.', 'Careful with that data. I sleep on it.'],
    design: ['Make it soft. And maybe pillow-shaped.', 'Two pixels left. Or leave it and have a nap.'],
    refactor: ["Tidying up? I'll lift my paws.", "Moving it all around again? I'm staying put."],
    release: ["Shipping it? I'll wave from here.", 'A release. Then we rest, right?'],
    docs: ['Docs. My favourite bedtime reading.', "Write it down, I won't remember it."],
    rush: ["Quickly? I don't know that word.", "Hurry if you must. I'll catch up."],
    thanks: ["You're welcome. I did nothing, as usual.", 'Aw. Best said with a carrot.'],
    commit: ['Saved. Now nobody can take our nap away.', 'A commit. A fine place to stop, no?'],
    push: ["Off it goes. I didn't even have to get up.", 'Pushed. My kind of delivery: no walking.'],
    install: ['More packages? Is there a blanket in there?', 'Installing. Finally something that takes time.'],
    testsFailed: ["The tests fell over. At least they're lying down.", "Red tests. I'd turn over and try again."],
    errorStreak: ["Error number {count}. Even I'm getting tired.", '{count} in a row. Maybe a short break?'],
    sameFile: ['{file} again? Let it sleep.', '{file}, take {count}. Cosy in there?'],
    longTurn: ['{minutes} minutes! I had two dreams.', '{minutes} minutes. A proper nap, thank you.'],
    lateNight: ["It's late. Even the cursor is blinking slower.", 'Bed is that soft thing over there. Try it.'],
  },
}
