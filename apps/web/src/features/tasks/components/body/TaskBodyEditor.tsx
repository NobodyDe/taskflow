import { useEffect, useRef, useState } from 'react'
import { Placeholder } from '@tiptap/extensions'
import { EditorContent, useEditor } from '@tiptap/react'
import type { RichTextDoc } from '@taskflow/contracts'
import { cn } from '@/lib/utils'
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
  autoFocus?: boolean
  label?: string
  /** Texto exibido enquanto o editor inteiro está vazio. */
  placeholder?: string
  className?: string
}

const keepLocalText = () => true

const SLASH_HINT = 'Digite / para ver os blocos…'

function createExtensions(emptyPlaceholder: string) {
  return [
    ...taskBodyExtensions,
    slashMenu,
    Placeholder.configure({
      includeChildren: true,
      placeholder: ({ editor, node }) => {
        if (node.type.name === 'detailsSummary') return 'Título do toggle'
        return editor.isEmpty ? emptyPlaceholder : SLASH_HINT
      },
    }),
  ]
}

export default function TaskBodyEditor({
  value,
  editable = true,
  onChange,
  onBlur,
  hasUnsaved = keepLocalText,
  autoFocus = false,
  label = 'Descrição da tarefa',
  placeholder = SLASH_HINT,
  className = '',
}: TaskBodyEditorProps) {
  const [extensions] = useState(() => createExtensions(placeholder))
  const current = useRef(serializeBody(value))
  const editor = useEditor({
    extensions,
    content: value,
    editable,
    autofocus: autoFocus,
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': label,
        class: cn(taskBodyStyles, className),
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
