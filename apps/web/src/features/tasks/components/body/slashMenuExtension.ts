import { Extension, type Editor } from '@tiptap/core'
import { ReactRenderer } from '@tiptap/react'
import { exitSuggestion, Suggestion, type SuggestionProps } from '@tiptap/suggestion'
import { filterSlashItems, type SlashItem } from './slashItems'
import SlashMenu, { type SlashMenuHandle } from './SlashMenu'

const BLOCKS_WITHOUT_MENU = ['codeBlock', 'detailsSummary']

function findItems(editor: Editor, query: string) {
  return filterSlashItems(query, editor.isActive('table'))
}

function menuProps({ editor, items, command }: SuggestionProps<SlashItem, SlashItem>) {
  return { items, onSelect: command, onClose: () => exitSuggestion(editor.view) }
}

function renderMenu() {
  let menu: ReactRenderer<SlashMenuHandle>
  let unmount: () => void
  return {
    onStart(props: SuggestionProps<SlashItem, SlashItem>) {
      menu = new ReactRenderer(SlashMenu, { editor: props.editor, props: menuProps(props) })
      menu.element.dataset.slashMenu = ''
      menu.element.classList.add('pointer-events-auto', 'z-[60]')
      unmount = props.mount(menu.element)
    },
    onUpdate(props: SuggestionProps<SlashItem, SlashItem>) {
      menu.updateProps(menuProps(props))
    },
    onKeyDown({ event }: { event: KeyboardEvent }) {
      return menu.ref?.handleKey(event) ?? false
    },
    onExit() {
      unmount()
      menu.destroy()
    },
  }
}

export const slashMenu = Extension.create({
  name: 'slashMenu',

  addProseMirrorPlugins() {
    return [
      Suggestion<SlashItem, SlashItem>({
        editor: this.editor,
        char: '/',
        allowSpaces: true,
        decorationClass: 'slash-query',
        decorationEmptyClass: 'slash-query-empty',
        decorationContent: 'Digite para buscar',
        floatingUi: { strategy: 'fixed' },
        allow: ({ state, range }) =>
          !BLOCKS_WITHOUT_MENU.includes(state.doc.resolve(range.from).parent.type.name),
        // Sem resultado, a barra é só texto comum.
        shouldShow: ({ editor, query }) =>
          !query.startsWith(' ') && findItems(editor, query).length > 0,
        items: ({ editor, query }) => findItems(editor, query),
        command: ({ editor, range, props: item }) => {
          const chain = editor.chain().focus().deleteRange(range)
          // Item de lista só aceita alguns blocos: a linha vira texto simples antes de mudar de tipo.
          if (item.scope !== 'table') chain.clearNodes()
          item.run(chain).run()
        },
        render: renderMenu,
      }),
    ]
  },
})
