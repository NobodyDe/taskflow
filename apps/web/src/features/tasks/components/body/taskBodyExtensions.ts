import { InputRule, wrappingInputRule, type Editor, type Extensions } from '@tiptap/core'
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

// O padrão, com o toggle fechado, cria o texto fora dele.
function enterEmptyToggle({ state, view, commands }: Editor) {
  const { $from } = state.selection
  if ($from.parent.type.name !== 'detailsSummary') return false
  const isEmpty = $from.node(-1).child(1).textContent === ''
  const toggle = view.nodeDOM($from.before(-1))
  if (!isEmpty || !(toggle instanceof HTMLElement)) return false
  if (!toggle.classList.contains('is-open')) toggle.querySelector('button')?.click()
  return commands.setTextSelection($from.after() + 2)
}

const Toggle = Details.extend({
  addKeyboardShortcuts() {
    const shortcuts = this.parent?.() ?? {}
    return {
      ...shortcuts,
      Enter: (props) => enterEmptyToggle(props.editor) || Boolean(shortcuts.Enter?.(props)),
    }
  },

  addInputRules() {
    return [
      new InputRule({
        find: /^\s*>\s$/,
        handler: ({ range, chain }) => {
          chain().deleteRange(range).clearNodes().setDetails().run()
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
    link: { defaultProtocol: 'https', isAllowedUri: isSafeHref, shouldAutoLink: isSafeHref },
    blockquote: false,
    hardBreak: false,
  }),
  Quote,
  LineBreak,
  TaskList,
  TaskItem.configure({ nested: true }),
  TableKit,
  Toggle.configure({
    renderToggleButton: ({ element, isOpen }) => {
      element.setAttribute('aria-label', isOpen ? 'Recolher' : 'Expandir')
    },
  }),
  DetailsSummary,
  DetailsContent,
]
