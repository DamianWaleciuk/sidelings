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
