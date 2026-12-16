import { site } from '../data/content'

/** Replaces {herName} / {yourName} in any string from the content file. */
export const fill = (s) =>
  typeof s === 'string' ? s.replaceAll('{herName}', site.herName).replaceAll('{nickname}', site.nickname).replaceAll('{yourName}', site.yourName) : s

export const roman = (n) => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][n] || String(n)
