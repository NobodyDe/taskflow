import assert from 'node:assert/strict'
import { test } from 'node:test'
import { currentPerson } from '../src/features/preferences/utils/currentPerson.ts'

const profile = {
  id: 'ana',
  first_name: 'Ana',
  last_name: 'Silva',
  position: 'Dev',
  color_hex: '#123456',
  avatar_url: 'https://cdn/a.webp',
}

test('conta recém-criada usa nome, cor e iniciais do perfil', () => {
  assert.deepEqual(currentPerson({ id: 'ana', initials: 'US' }, profile), {
    ...profile,
    initials: 'AS',
  })
})

test('enquanto o perfil carrega, usa os dados da sessão', () => {
  const session = { id: 'ana', first_name: 'Ana', last_name: 'Silva', initials: 'AS' }
  assert.deepEqual(currentPerson(session, undefined), session)
})

test('sem sessão, não há pessoa', () => {
  assert.equal(currentPerson(null, undefined), null)
})
