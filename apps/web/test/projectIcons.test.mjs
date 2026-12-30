import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PROJECT_ICON_PATHS } from '../src/features/projects/constants/projectIconPaths.ts'
import { PROJECT_ICONS } from '../src/features/projects/constants/projectIcons.ts'
import { projectIconPath } from '../src/features/projects/utils/projectIconPath.ts'
import { searchProjectIcons } from '../src/features/projects/utils/searchProjectIcons.ts'

const names = PROJECT_ICONS.map(({ name }) => name)
const search = (query) => searchProjectIcons(query).map(({ name }) => name)

test('cada ícone do catálogo tem um desenho, e não sobra desenho sem uso', () => {
  assert.deepEqual(Object.keys(PROJECT_ICON_PATHS).sort(), [...names].sort())
})

test('os nomes cabem no formato aceito pela API', () => {
  for (const name of names) assert.match(name, /^(?=.{1,40}$)[a-z0-9]+(-[a-z0-9]+)*$/)
})

test('cada ícone tem um rótulo próprio, para o leitor de tela distinguir', () => {
  const labels = PROJECT_ICONS.map(({ label }) => label)
  assert.deepEqual(
    labels.filter((label, index) => labels.indexOf(label) !== index),
    []
  )
})

test('sem ícone, desconhecido ou com nome de propriedade de objeto mostra o cubo', () => {
  const cube = PROJECT_ICON_PATHS.cube
  for (const name of [null, 'nao-existe', 'constructor']) assert.equal(projectIconPath(name), cube)
  assert.equal(projectIconPath('rocket'), PROJECT_ICON_PATHS.rocket)
})

test('a busca em português ignora acentos, maiúsculas e espaços nas pontas', () => {
  assert.ok(search('foguete').includes('rocket'))
  assert.deepEqual(search('  CAFÉ '), search('cafe'))
  assert.ok(search('café').includes('coffee'))
})

test('a busca casa o começo das palavras, e todas elas precisam aparecer', () => {
  assert.ok(search('fog').includes('rocket'))
  assert.ok(!search('guete').includes('rocket'))
  assert.deepEqual(search('globo américas'), ['globe-hemisphere-west'])
})

test('sem texto mostra tudo, e sem resultado devolve vazio', () => {
  assert.equal(search('   ').length, PROJECT_ICONS.length)
  assert.deepEqual(search('xyzxyz'), [])
})
