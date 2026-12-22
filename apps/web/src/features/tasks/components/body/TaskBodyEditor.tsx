import { useEffect, useRef } from 'react'
import { Placeholder } from '@tiptap/extensions'
import { EditorContent, useEditor } from '@tiptap/react'
import type { RichTextDoc } from '@taskflow/contracts'
import { slashMenu } from './slashMenuExtension'
import { cleanBody, serializeBody } from './taskBody'
import { taskBodyExtensions } from './taskBodyExtensions'
import { taskBodyStyles } from './taskBodyStyles'

interface TaskBodyEditorProps {
  value: RichTextDoc | null
  editable?: boolean
  onChange: (value: RichTextDoc | null) => void
  onBlur?: () => void
  /** Diz se há texto ainda não salvo, que uma versão vinda da API não pode substituir. */
  hasUnsaved?: () => boolean
  className?: string
}

const keepLocalText = () => true

const extensions = [
  ...taskBodyExtensions,
  slashMenu,
  Placeholder.configure({
    includeChildren: true,
    placeholder: ({ node }) =>
      node.type.name === 'detailsSummary' ? 'Título do toggle' : 'Digite / para ver os blocos…',
  }),
]

export default function TaskBodyEditor({
  value,
  editable = true,
  onChange,
  onBlur,
  hasUnsaved = keepLocalText,
  className = '',
}: TaskBodyEditorProps) {
  const current = useRef(serializeBody(value))
  const editor = useEditor({
    extensions,
    content: value,
    editable,
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': 'Descrição da tarefa',
        class: `${taskBodyStyles} ${className}`,
      },
    },
    onUpdate({ editor }) {
      const body = cleanBody(editor.getJSON() as RichTextDoc)
      const next = JSON.stringify(body)
      if (next === current.current) return
      current.current = next
      onChange(body)
    },
    onBlur,
  })

  useEffect(() => {
    editor.setEditable(editable, false)
  }, [editor, editable])

  // Mostra a versão vinda da API. Fora do histórico, para Ctrl+Z não trazer a antiga de volta.
  useEffect(() => {
    const incoming = serializeBody(value)
    if (incoming === current.current || hasUnsaved()) return
    current.current = incoming
    editor.chain().setMeta('addToHistory', false).setContent(value, { emitUpdate: false }).run()
  }, [editor, value, hasUnsaved])

  return <EditorContent editor={editor} />
}
