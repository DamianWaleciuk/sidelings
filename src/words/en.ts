import type { Stat } from '../creatures/model/nature'
import type { Topic } from '../creatures/model/personality'
import type { Gender } from '../language'

/**
 * Every word of the mod but what the pet says, in English; the other languages
 * have the same. Numbers come as text. The names of stats and facts stand
 * before a bar or a value, so they are at most 13 columns wide.
 */
export const en = {
  stats: {
    debugger: 'Debugger',
    motivation: 'Motivation',
    roastMaster: 'Roast master',
    talker: 'Talker',
    energy: 'Energy',
    courage: 'Courage',
  } satisfies Record<Stat, string>,
  facts: { rarity: 'Rarity', likes: 'Likes', dislikes: 'Dislikes', hobby: 'Hobby', favourite: 'Loves to eat', since: 'Yours since' },
  you: { pet: 'Favourite pet', pets: 'Pets', streak: 'Streak', best: 'Biggest day', work: 'Work time', since: 'Since' },
  topics: {
    tests: 'writing tests',
    bug: 'hunting bugs',
    login: 'logins',
    database: 'databases',
    design: 'design',
    refactor: 'refactoring',
    release: 'releases',
    docs: 'docs',
    rush: 'being rushed',
    thanks: 'being thanked',
    commit: 'commits',
    push: 'pushing code',
    install: 'installing packages',
    testsFailed: 'failing tests',
    errorStreak: 'errors in a row',
    sameFile: 'editing one file over and over',
    longTurn: 'long waits',
    lateNight: 'late nights',
  } satisfies Record<Topic, string>,

  // Titles and buttons.
  feed: 'feed',
  statsTitle: 'stats',
  profile: 'profile',
  pets: 'pets',
  settings: 'settings',
  sleep: 'sleep',
  wake: 'wake',
  close: 'close',
  choose: 'choose',
  showStats: 'show stats',
  chosen: 'chosen',
  hide: "Don't show a sideling",
  takeHalf: 'take half back',
  takeAll: 'take it all back',
  languageTitle: 'Language',
  genderTitle: 'How your pet speaks to you',
  genders: { he: 'he', she: 'she', any: 'no gender' } satisfies Record<Gender, string>,
  yourPets: 'Your sidelings',
  feedYourPet: 'Feed your pet',

  // The bowl.
  bowl: 'Bowl',
  bowlEmpty: 'The bowl is empty.',
  bowlHolds: (tokens: string, remarks: string, dollars: string) => `In the bowl: ${tokens} tokens, about ${remarks} remarks or ${dollars}.`,
  inBowl: (tokens: string) => `${tokens} tokens in the bowl`,
  tokens: (tokens: string) => `${tokens} tokens`,
  remarks: (remarks: string) => `~${remarks} remarks`,
  nothingBought: 'Nothing is bought here: you let the pet use up to this many tokens of your own account, on Haiku.',
  today: 'Today',
  lastDays: '31 days',

  // The card of the person.
  profileTitle: 'Your profile',
  clear: { use: 'clear feeding and messages', together: 'clear time with pets', all: 'start over' },
  clearSure: 'sure? click again',
  level: (level: string) => `Level ${level}`,
  topLevel: 'MAX',
  periods: { week: 'This week', month: 'This month', lastMonth: 'Last month' },
  used: { tokens: 'tokens fed', messages: 'messages' },
  usedInWords: (tokens: string, messages: string) => `tokens fed: ${tokens}, messages: ${messages}`,
  eaten: { tokens: 'tokens', remarks: 'remarks', cost: 'cost' },
  eatenInWords: (tokens: string, remarks: string, cost: string) => `tokens: ${tokens}, remarks: ${remarks}, cost: ${cost}`,
  record: (days: string) => `best: ${days}`,
  thisMonth: (span: string) => `${span} this month`,

  // Levels and eggs.
  levelUp: 'LEVEL UP! Check /sidelings pets.',
  eggFirst: 'Open your egg first: use /sidelings pets.',
  clickEgg: 'Click the egg',
  egg: 'Egg',
  openEgg: 'open',
  noRoomForEgg: 'The egg needs a larger window. It waits for you.',
  startOverSure: 'all pets, levels and EXP go for good: click again',

  // Answers to commands.
  pickFood: 'Pick something to eat.',
  noRoomForMenu: 'There is no room for the menu: use /sidelings feed with an amount.',
  amounts: (dishes: string) => `Give an amount such as 50k, or one of: ${dishes}.`,
  tooMuch: (tokens: string) => `Too much: the bowl holds ${tokens} tokens.`,
  busy: 'The bowl is in use by another session. Try again.',
  mayUse: 'It may use that much of your own account, on Haiku.',
  gaveBack: (tokens: string) => `The pet gave back ${tokens} tokens.`,
  meet: (name: string) => `Meet your ${name}.`,
  profileOpen: 'Here is your profile.',
  settingsOpen: 'Here are the settings.',
  noRoomForSettings: 'There is no room for the settings. Try /sidelings language.',
  hidden: 'Nobody is shown and no tokens are used. /sidelings pets brings one back.',
  petsOpen: 'Here are your sidelings.',
  petsList: (names: string) => `Yours: ${names}. Try /sidelings pets with a name, or hide.`,
  noSuchPet: (name: string, names: string) => `You have no ${name}. Yours: ${names}.`,
  petIsHere: (name: string) => `Your ${name} is here.`,
  speaks: (language: string, all: string) => `Language: ${language}. Pick one of: ${all}.`,
  noSuchLanguage: (asked: string, all: string) => `There is no ${asked}. Pick one of: ${all}.`,
  speaksNow: (language: string) => `Language set: ${language}.`,
  speaksTo: (gender: string, all: string) => `Spoken to as: ${gender}. Pick one of: ${all}.`,
  speaksToNow: (gender: string) => `Spoken to as: ${gender}.`,
  likesThat: 'It likes that.',
  goodNight: 'Good night. No remarks and no tokens used until /sidelings wake or a click on the pet.',
  goodMorning: 'Good morning.',
  alreadyUp: 'The pet is already up.',
  playing: (mood: string) => `Playing: ${mood}`,
  usage: (commands: string, moods: string) => `Usage: /sidelings ${commands}, where a mood is one of ${moods}`,
}

export type Words = typeof en
