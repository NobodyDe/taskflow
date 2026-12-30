import { normalizeText } from '../../../lib/normalizeText.ts'
import { PROJECT_ICONS, type ProjectIconOption } from '../constants/projectIcons.ts'

const words = (text: string) =>
  normalizeText(text)
    .split(/[\s-]+/)
    .filter(Boolean)

const index = PROJECT_ICONS.map((icon) => ({
  icon,
  words: words(`${icon.label} ${icon.terms}`),
}))

/** Compara o começo das palavras: "sol" não deve trazer "console". */
export function searchProjectIcons(query: string): ProjectIconOption[] {
  const wanted = words(query)
  return index
    .filter((entry) => wanted.every((start) => entry.words.some((word) => word.startsWith(start))))
    .map(({ icon }) => icon)
}
