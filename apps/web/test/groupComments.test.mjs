import assert from 'node:assert/strict'
import { test } from 'node:test'
import { groupComments } from '../src/features/tasks/components/comments/groupComments.ts'

const comment = (id, parent_comment_id = null) => ({ id, parent_comment_id })

test('agrupa as respostas no comentário de origem e mantém a ordem da API', () => {
  const comments = [
    comment('a'),
    comment('b'),
    comment('b1', 'b'),
    comment('a1', 'a'),
    comment('a2', 'a'),
  ]
  const threads = groupComments(comments).map(({ comment, replies }) => [
    comment.id,
    replies.map(({ id }) => id),
  ])
  assert.deepEqual(threads, [
    ['a', ['a1', 'a2']],
    ['b', ['b1']],
  ])
  assert.deepEqual(groupComments([]), [])
})
