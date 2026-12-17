/** The languages a pet speaks. `english` is the name for the model, `own` the one on the buttons. */
export const LANGUAGES = {
  en: { english: 'English', own: 'English' },
  pl: { english: 'Polish', own: 'Polski' },
  de: { english: 'German', own: 'Deutsch' },
  es: { english: 'Spanish', own: 'Español' },
  fr: { english: 'French', own: 'Français' },
  ja: { english: 'Japanese', own: '日本語' },
  pt: { english: 'Brazilian Portuguese', own: 'Português' },
} as const
export type Language = keyof typeof LANGUAGES

export const DEFAULT_LANGUAGE: Language = 'en'
export const LANGUAGE_CODES = Object.keys(LANGUAGES) as Language[]

/** The language a person means by its code or either of its names. */
export function readLanguage(text: string): Language | undefined {
  const wanted = text.trim().toLowerCase()
  return LANGUAGE_CODES.find(code => [code, LANGUAGES[code].english, LANGUAGES[code].own].some(name => name.toLowerCase() === wanted))
}

/** How the person is spoken to where the grammar asks for a gender, in the order of the forms in a line; `any` gives none away. */
export const GENDERS = ['he', 'she', 'any'] as const
export type Gender = (typeof GENDERS)[number]

export const isGender = (text: unknown): text is Gender => (GENDERS as readonly unknown[]).includes(text)

/** A line as it is said to the person: `{Wróciłeś|Wróciłaś|Jesteś}!` is one of the three. */
export const speakTo = (gender: Gender, line: string): string =>
  line.replace(/\{([^{}|]*)\|([^{}|]*)\|([^{}|]*)\}/g, (_, ...forms: string[]) => forms[GENDERS.indexOf(gender)] ?? '')
