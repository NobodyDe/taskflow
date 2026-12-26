import { EditorContent, useEditor } from '@tiptap/react'
import type { RichTextDoc } from '@taskflow/contracts'
import { cn } from '@/lib/utils'
import { taskBodyExtensions } from '../body/taskBodyExtensions'
import { taskBodyStyles } from '../body/taskBodyStyles'
import { commentTextClass } from './commentStyles'

export default function CommentBody({ value }: { value: RichTextDoc }) {
  const editor = useEditor({
    extensions: taskBodyExtensions,
    content: value,
    editable: false,
    editorProps: {
      attributes: { role: 'none', class: cn(taskBodyStyles, commentTextClass) },
    },
  })

  return <EditorContent editor={editor} />
}
