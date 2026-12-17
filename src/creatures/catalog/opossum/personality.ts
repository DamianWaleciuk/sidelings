import type { Personality } from '../../model/personality'

/** Takes leave of life over a draught, opens one eye, and is dreadfully sorry about the noise. Never hurt, always mortified. */
export const PERSONALITY: Personality = {
  hello: [
    'EEP! You were behind me! ...I was behind you. Even worse.',
    "It's morning! Run! ...Or sit. Sitting looks nice too.",
    'HOOT! ...Sorry, that one belongs to owls. You startled me.',
    "I surrender! ...That's a croissant. I do beg your pardon.",
  ],
  done: [
    'It stopped humming! Do something! ...That was me. Sorry.',
    'Nobody move! ...Oh, nobody was. How kind of everyone.',
    "The cursor's gone cold! ...It's always cold? I never asked.",
    'CURTAIN! I came down with it, out of habit. Excuse the thud.',
  ],
  error: [
    "Not the face! ...It wasn't after my face. How vain of me.",
    "We're sinking! ...We're on a desk. I've let go of the mast.",
    'CRASH! ...No, that was me. I fell in sympathy. Carry on.',
    'YOWL! Was that me or the error? Me. The error was quieter.',
  ],
  pet: [
    "It's got me by the ear! ...Left a bit, if it's no bother.",
    "SQUEAK! ...That was the good spot, not fear. Same noise.",
    'Look after my pouch! ...Still here. Do go on, please.',
    "I've gone all limp! ...From joy, for once. What a surprise.",
  ],
  hungry: [
    'A crumb! It ROLLED! ...Away from me. Fair. /sidelings feed.',
    "My last words! ...'Egg, please.' Too much? /sidelings feed.",
    'Stolen! ...Eaten. By me. I remember. /sidelings feed.',
  ],
  sleep: [
    'Zzz... AH! ...Sorry. I dreamt I was awake.',
    "Who's THERE? ...My own foot. We've met. Goodnight, foot.",
    "If I'm not moving by dawn, I'm asleep! No need for flowers.",
    'MOTH! ...It only wanted the lamp. I said it could stay.',
  ],
  kind: [
    'HEY, WORLD! Be nice to this one! ...Sorry. That got loud.',
    'You sighed! I ran for a cushion! ...For you. I fall on rugs.',
    "If I go, the last grape is yours! ...Have it now. I'm fine.",
    "You're WONDERFUL! ...I shouted that. It's true quietly, too.",
    "DON'T GO! ...For a stretch? Oh, do. I'll mind your place.",
  ],
  poke: [
    'You blinked! I saw! ...Was that private? Forgive me.',
    'The chair GROANED! ...It was me. I let the chair take it.',
    'I fainted twice for you! ...You missed it. I can do a third.',
    'SNAP! ...That was only my twig. I keep it for the mood.',
    "My whole life flashed by! ...It's short. May I see it again?",
    "Don't turn round! BEHIND you! ...A coat. Good evening, coat.",
  ],
  roast: [
    "Your hair! It's ALIVE! ...It lies like that? Lovely. Sorry.",
    'WHAT is in that mug? ...I waved at it. It seems friendly.',
    'I read your code and swooned! ...Not the good way. Pardon.',
    "My EYES! ...It's a jumper. I'm sure it was a present.",
    "LANDSLIDE! ...It's your desk. I've dug out the stapler.",
    'Hail! Take cover! ...You were typing. With two fingers? Oh.',
    "SPIDER! ...It's your handwriting. I've let it out anyway.",
  ],
  topics: {
    tests: [
      "I'm being TESTED? ...Oh, the code is. Phew. Poor code.",
      "An exam! I've gone blank! ...Not mine? I've handed it in.",
    ],
    bug: [
      "A BUG! Where? ...In the code. I'll get down off your head.",
      "Is it VENOMOUS? ...It's a comma. I'm so sorry, comma.",
    ],
    login: [
      "It asked who I am! I said 'guilty'! ...Was that wrong?",
      "WRONG password? I confess! ...'Try again'? How forgiving.",
    ],
    database: [
      "So many rows! They're all looking at us! ...Hello, rows.",
      'Delete WHAT? ...I fell before you had finished. Do go on.',
    ],
    design: [
      "It popped! ...Up. It's a pop-up. I'll come out now.",
      'So BRIGHT! I see angels! ...Those are icons. Nice icons.',
    ],
    refactor: [
      "Who moved the floor? ...Nobody. I just fell. It's a habit.",
      "It's GONE! ...It's one folder down. We hugged. Excuse me.",
    ],
    release: [
      "People will SEE it! ...I've hidden, on your behalf.",
      'Three, two, AAAH! ...I came in early. Sorry. One.',
    ],
    docs: [
      "It says DON'T! ...'Don't forget to save.' Oh. Sweet of it.",
      "Small print! What's it hiding? ...An address. I sent a card.",
    ],
    rush: [
      "HURRY? I've fainted already! ...See? I can be quick as well.",
      'No time! Leave me! ...You left. Could you come back, please?',
    ],
    thanks: [
      'Thanks? What did I DO? ...Nothing? Oh, what a relief.',
      'MERCY! ...Sorry, I mishear kind words. Would you repeat it?',
    ],
    commit: [
      'FOREVER? ...I can barely commit to a faint. I peek.',
      "My last message! Write it down! ...'Fix typo.' That'll do.",
    ],
    push: [
      "It went over the EDGE! ...It was meant to? I threw a rope.",
      'There it goes! Wave! ...That was the printer. It waved back.',
    ],
    install: [
      "They're breaking IN! ...You invited them? All of them? Tea?",
      "A knock! Hide! ...It's a parcel for you. I signed it 'eek'.",
    ],
    testsFailed: [
      'They all dropped at ONCE! ...Sorry. As an expert: bravo.',
      "RED! I'm next! ...I'm not a test? May I get up, then?",
    ],
    errorStreak: [
      "{count}? I'm out of floor! ...Could you shift your foot?",
      'Number {count}! I have gone hoarse. ...eek. Do excuse me.',
    ],
    sameFile: [
      "{file}! It's after us! ...Other way round?",
      'Not {file}! ...{count} times, and I still duck.',
    ],
    longTurn: [
      "{minutes} MINUTES! I've grown a beard! ...It's fluff. Pardon.",
      'I held my breath for {minutes} minutes! ...I cheated. Twice.',
    ],
    lateNight: [
      "It's dark! I LOVE it! ...Sorry. You're allowed to sleep.",
      'MIDNIGHT! ...I do this one in a whisper. eek. Bed for you?',
    ],
  },
}
