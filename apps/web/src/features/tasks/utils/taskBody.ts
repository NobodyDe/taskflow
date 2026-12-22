import type { RichTextDoc, RichTextNode } from '@taskflow/contracts'

export function textToBody(text: string | null): RichTextDoc | null {
  if (!text?.trim()) return null
  const content = text
    .split('\n')
    .map((line): RichTextNode =>
      line ? { type: 'paragraph', content: [{ type: 'text', text: line }] } : { type: 'paragraph' }
    )
  return { type: 'doc', content }
}

export function cleanBody(doc: RichTextDoc): RichTextDoc | null {
  const nodes = doc.content ?? []
  const last = nodes.findLastIndex((node) => node.type !== 'paragraph' || node.content?.length)
  return last === -1 ? null : { ...doc, content: nodes.slice(0, last + 1) }
}
