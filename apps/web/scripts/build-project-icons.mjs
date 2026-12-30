// Extrai do Phosphor só os desenhos do catálogo, para o app não carregar a biblioteca inteira.
import { readFile, writeFile } from 'node:fs/promises'
import { PROJECT_ICONS } from '../src/features/projects/constants/projectIcons.ts'

const output = new URL('../src/features/projects/constants/projectIconPaths.ts', import.meta.url)
const source = new URL(import.meta.resolve('@iconify-json/ph/icons.json'))
const { icons } = JSON.parse(await readFile(source, 'utf8'))

const lines = PROJECT_ICONS.map(({ name }) => {
  const path = icons[`${name}-fill`]?.body.match(/^<path fill="currentColor" d="([^"]+)"\/>$/)?.[1]
  if (!path) throw new Error(`O Phosphor não tem um desenho preenchido simples para "${name}".`)
  const key = /^[a-z]+$/.test(name) ? name : `'${name}'`
  return `  ${key}: '${path}',`
})

await writeFile(
  output,
  `// Gerado por scripts/build-project-icons.mjs. Não edite à mão.
// Desenhos do Phosphor Icons (https://phosphoricons.com), licença MIT, (c) Phosphor Icons.
// prettier-ignore
export const PROJECT_ICON_PATHS: Record<string, string> = {
${lines.join('\n')}
}
`
)
console.log(`${lines.length} ícones gerados.`)
