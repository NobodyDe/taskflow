import { getSchema } from '@tiptap/core'
import type { RichTextDoc, RichTextNode } from '@taskflow/contracts'
import { taskBodyExtensions } from './taskBodyExtensions.ts'

const schema = getSchema(taskBodyExtensions)

export function textToBody(text: string | null): RichTextDoc | null {
  if (!text?.trim()) return null
  const content = text
    .split('\n')
    .map((line): RichTextNode =>
      line ? { type: 'paragraph', content: [{ type: 'text', text: line }] } : { type: 'paragraph' }
    )
  return { type: 'doc', content }
}

// O editor mantém um parágrafo vazio no fim; ele não faz parte do que o usuário escreveu.
export function cleanBody(doc: RichTextDoc): RichTextDoc | null {
  const nodes = doc.content ?? []
  const last = nodes.findLastIndex((node) => node.type !== 'paragraph' || node.content?.length)
  return last === -1 ? null : { ...doc, content: nodes.slice(0, last + 1) }
}

// O jsonb reordena as chaves, então a comparação passa pelo esquema do editor.
export function serializeBody(doc: RichTextDoc | null): string {
  return JSON.stringify(doc && cleanBody(schema.nodeFromJSON(doc).toJSON()))
}

export function isSupportedBody(doc: RichTextDoc): boolean {
  try {
    schema.nodeFromJSON(doc).check()
    return true
  } catch {
    return false
  }
}
