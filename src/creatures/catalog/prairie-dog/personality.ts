import type { Personality } from '../../model/personality'

/** Narrates the work as a soap opera that never ends: suspense, a held breath, and then a fern. Content either way. */
export const PERSONALITY: Personality = {
  hello: [
    'A stranger rode into town... on a swivel chair. Welcome.',
    'Everyone froze as you walked in... You had let the cold in.',
    'A new season. The same cast, the same chair... A new mug.',
    'You came back for the inheritance... or for the charger.',
  ],
  done: [
    "The last word was spoken... It was 'bracket'.",
    'They rode off into the sunset... The cursor stayed behind.',
    'Everybody embraced. Nobody had looked... in the other tab.',
    'A single tear ran down the screen... Wipe it, would you?',
  ],
  error: [
    "The butler had a motive... He's a daemon. They all do.",
    'It was no accident. Somebody wrote it... by hand.',
    "The doctor lowers the chart... 'Unexpected token.'",
    'The trace names forty suspects... One has an alibi.',
  ],
  pet: [
    'Is it love, or a cruel scheme... Left a bit. Love.',
    'I swore never to trust a hand again... That was season two.',
    'Under this fur there is an old scar... No. It is jam.',
    "The hero trembles. Is it remorse... No, I'm ticklish.",
  ],
  hungry: [
    'The rich uncle came... with no snacks. /sidelings feed.',
    'I gave up clover for love... I was nine. /sidelings feed.',
    'A sealed letter. I tremble... A menu. /sidelings feed.',
  ],
  sleep: [
    'And then it was all a dream... Not yet. Give me a minute.',
    "He murmured one name in his sleep... 'Popcorn.'",
    'A deep sleep, from which nobody could wake him... A nap.',
    'To be continued... after breakfast.',
  ],
  kind: [
    "I know your secret... You're good at this.",
    'Nobody in the valley believed in you... I did, from my hole.',
    "In the finale, you get the horse... I've spoken to it.",
    'I would give you a kidney... bean. I have a whole tin.',
    'The doctor looks at you gravely... Go and stretch your legs.',
  ],
  poke: [
    "The lead has forgotten the line... Psst. It's 'Enter'.",
    'The mouse was abandoned... It raises the cable alone.',
    'The cursor blinks. It wants to tell us... where it is.',
    'A long pause. The whole audience leans in... One has crisps.',
    "You're hiding something... A sneeze. I can see it coming.",
    'The plant has wilted. One of us had a motive... Water it.',
  ],
  roast: [
    'Nobody suspected the desk... of having a surface.',
    'Your plan has a twist nobody saw coming... You included.',
    "You said you'd be brief... The child actor has a beard now.",
    'The room fell silent at your entrance... It was the socks.',
    'Your love letter changed nothing... They could not read it.',
    'Your inbox hides a dark secret... Nine hundred, unread.',
    'You have a double who does the dishes... Or so we hope.',
  ],
  topics: {
    tests: [
      'The witness is sworn in... and asserts that true is true.',
      'The blood test is back... Expected: father. Received: 1.',
    ],
    bug: [
      'The culprit was in the house all along... In utils.',
      "It can't be. Those eyes, that chin... You wrote it in May.",
    ],
    login: [
      "'I am not who you think I am'... Then click 'Sign up'.",
      'The password is the name of a lost love... and one digit.',
    ],
    database: [
      'Two tables, kept apart for years... Tonight, a JOIN.',
      'The orphan at the gate has a birthmark... A foreign key.',
    ],
    design: [
      'A whole episode about a margin... I miss the shipwreck.',
      'One is blue. The other is also blue... That was the scene.',
    ],
    refactor: [
      'A new name, the same actor... The family says nothing.',
      'After a lifetime together, they part... Into two files.',
    ],
    release: [
      'Live, before the entire nation... Six users. One is me.',
      'If anyone objects to this union, speak now... QA stands up.',
    ],
    docs: [
      'The old diary tells everything... up to version two.',
      "Chapter one, 'Getting started'... The author fled in three.",
    ],
    rush: [
      'Ten seconds on the clock... and now, the weather.',
      'A dash through the airport, flowers in hand... Wrong day.',
    ],
    thanks: [
      'At last, those words... I had practised a face. This one.',
      'Do not thank me. I did it for love... and for popcorn.',
    ],
    commit: [
      "'Fix', it says. Fix what... The widow will not discuss it.",
      "There is no way back now... There is. It's git. Pity.",
    ],
    push: [
      'The train pulls out. A hand at the window... A branch.',
      "The letter is sent. It can't be undone... Force was named.",
    ],
    install: [
      'A cousin from the country, with one bag... and 800 cousins.',
      'The new lodger is charming... Last updated nine years ago.',
    ],
    testsFailed: [
      'The jury is back. Nobody meets your eye... It is red.',
      "It fell down the stairs, and whispered... 'Works locally.'",
    ],
    errorStreak: [
      'Twist number {count}... I have cancelled my evening.',
      '{count} in a row... The writers got a pay rise.',
    ],
    sameFile: [
      '{file} again... You swore it was over.',
      '{file}, {count} times... Is it the money?',
    ],
    longTurn: [
      '{minutes} minutes in a lift. Their eyes meet... Wrong floor.',
      'A kiss, {minutes} minutes long... The microphone fell in.',
    ],
    lateNight: [
      'Midnight. A light in the east wing... You. Go to bed.',
      'Only repeats at this hour... You end up tired. I saw it.',
    ],
  },
}
