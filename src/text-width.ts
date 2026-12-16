/** Characters that take two columns: Chinese, Japanese and Korean, and their punctuation. For use in a regular expression. */
export const WIDE = '\\u1100-\\u115f\\u2e80-\\u303e\\u3041-\\ua4cf\\uac00-\\ud7a3\\uf900-\\ufaff\\ufe30-\\ufe6f\\uff00-\\uff60\\uffe0-\\uffe6'

const WIDE_ONES = new RegExp(`[${WIDE}]`, 'g')

/** How many columns a text takes in a terminal. */
export const columnsOf = (text: string): number => text.length + (text.match(WIDE_ONES)?.length ?? 0)
