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
  className?: string
}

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
  className = '',
}: TaskBodyEditorProps) {
  const current = useRef(serializeBody(value))
  const hasLocalChanges = useRef(false)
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
      hasLocalChanges.current = true
      onChange(body)
    },
    onBlur,
  })

  useEffect(() => {
    editor.setEditable(editable, false)
  }, [editor, editable])

  // Mostra a versão vinda da API, sem passar por cima do que ainda não foi salvo.
  useEffect(() => {
    const incoming = serializeBody(value)
    if (incoming === current.current) {
      hasLocalChanges.current = false
    } else if (!hasLocalChanges.current && !editor.isFocused) {
      current.current = incoming
      editor.commands.setContent(value, { emitUpdate: false })
    }
  }, [editor, value])

  return <EditorContent editor={editor} />
}
