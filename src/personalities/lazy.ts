import type { Personality } from './personality'

export const lazy: Personality = {
  en: {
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
    sleep: ['Zzz...', 'Just resting my eyes.', "If anyone asks, I'm not here.", 'Wake me for snacks.'],
  },
  pl: {
    hello: [
      'Już pracujemy? Dopiero miałem się położyć.',
      'Ty kod, ja drzemka. Umowa?',
      'Dzień dobry. Obudź mnie na koniec.',
      'Ziew. Co dziś robimy?',
    ],
    done: [
      'No i koniec. To co, drzemka?',
      'Już? Dobrze, zmęczyło mnie to patrzenie.',
      'Koniec. Należy się przerwa.',
      'Uff. Patrzenie to też ciężka praca.',
    ],
    error: [
      'Coś się wywróciło. Ja tylko leżałem.',
      'Oj. Błąd. Może sam przejdzie?',
      'Ile czerwonego. Za głośno na drzemkę.',
      'Spokojnie. Błąd nie ucieknie, ja też nie.',
    ],
    pet: [
      'Mmm. Jeszcze za uszkiem.',
      'Nie przestawaj. Mnie się nie spieszy.',
      'O, taką pracę to ja lubię.',
      'Jeszcze pięć minut i wstaję. Może.',
    ],
    sleep: ['Zzz...', 'Tylko na chwilę zamknę oczy.', 'Jakby co, nie ma mnie.', 'Obudź mnie na przekąski.'],
  },
}
