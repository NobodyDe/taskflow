import { InputRule, wrappingInputRule, type Extensions } from '@tiptap/core'
import { Blockquote } from '@tiptap/extension-blockquote'
import { Details, DetailsContent, DetailsSummary } from '@tiptap/extension-details'
import { HardBreak } from '@tiptap/extension-hard-break'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { TableKit } from '@tiptap/extension-table'
import { StarterKit } from '@tiptap/starter-kit'
import { isSafeHref } from '@taskflow/contracts'

// Como no Notion: " cria citação e > cria toggle.
const Quote = Blockquote.extend({
  addInputRules() {
    return [wrappingInputRule({ find: /^\s*["“]\s$/, type: this.type })]
  },
})

const Toggle = Details.extend({
  addInputRules() {
    return [
      new InputRule({
        find: /^\s*>\s$/,
        handler: ({ range, chain }) => {
          chain().deleteRange(range).setDetails().run()
        },
      }),
    ]
  },
})

// O padrão também captura Ctrl+Enter, que envia o formulário de nova tarefa.
const LineBreak = HardBreak.extend({
  addKeyboardShortcuts() {
    return { 'Shift-Enter': () => this.editor.commands.setHardBreak() }
  },
})

export const taskBodyExtensions: Extensions = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3, 4] },
    link: { openOnClick: false, defaultProtocol: 'https', isAllowedUri: isSafeHref },
    blockquote: false,
    hardBreak: false,
  }),
  Quote,
  LineBreak,
  TaskList,
  TaskItem.configure({ nested: true }),
  TableKit,
  Toggle,
  DetailsSummary,
  DetailsContent,
]
