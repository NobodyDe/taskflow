import type { ChainedCommands } from '@tiptap/core'
import {
  BetweenHorizontalStart,
  BetweenVerticalStart,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  List,
  ListCollapse,
  ListOrdered,
  ListTodo,
  Minus,
  Table,
  TextQuote,
  Trash2,
  Type,
  type LucideIcon,
} from 'lucide-react'
import { normalizeText } from '../../../../lib/normalizeText.ts'

export interface SlashItem {
  id: string
  label: string
  aliases: string[]
  icon: LucideIcon
  hint?: string
  scope?: 'table' | 'outside-table'
  run: (chain: ChainedCommands) => ChainedCommands
}

const TABLE_SIZE = { rows: 3, cols: 3, withHeaderRow: true }

const SLASH_ITEMS: SlashItem[] = [
  {
    id: 'row-below',
    label: 'Inserir linha abaixo',
    aliases: ['row'],
    icon: BetweenHorizontalStart,
    scope: 'table',
    run: (chain) => chain.addRowAfter(),
  },
  {
    id: 'column-right',
    label: 'Inserir coluna à direita',
    aliases: ['column'],
    icon: BetweenVerticalStart,
    scope: 'table',
    run: (chain) => chain.addColumnAfter(),
  },
  {
    id: 'delete-row',
    label: 'Excluir linha',
    aliases: ['delete row'],
    icon: Trash2,
    scope: 'table',
    run: (chain) => chain.deleteRow(),
  },
  {
    id: 'delete-column',
    label: 'Excluir coluna',
    aliases: ['delete column'],
    icon: Trash2,
    scope: 'table',
    run: (chain) => chain.deleteColumn(),
  },
  {
    id: 'delete-table',
    label: 'Excluir tabela',
    aliases: ['delete table'],
    icon: Trash2,
    scope: 'table',
    run: (chain) => chain.deleteTable(),
  },
  {
    id: 'text',
    label: 'Texto',
    aliases: ['text', 'parágrafo'],
    icon: Type,
    run: (chain) => chain,
  },
  {
    id: 'h1',
    label: 'Título 1',
    aliases: ['heading 1', 'h1'],
    icon: Heading1,
    hint: '#',
    run: (chain) => chain.setHeading({ level: 1 }),
  },
  {
    id: 'h2',
    label: 'Título 2',
    aliases: ['heading 2', 'h2'],
    icon: Heading2,
    hint: '##',
    run: (chain) => chain.setHeading({ level: 2 }),
  },
  {
    id: 'h3',
    label: 'Título 3',
    aliases: ['heading 3', 'h3'],
    icon: Heading3,
    hint: '###',
    run: (chain) => chain.setHeading({ level: 3 }),
  },
  {
    id: 'h4',
    label: 'Título 4',
    aliases: ['heading 4', 'h4'],
    icon: Heading4,
    hint: '####',
    run: (chain) => chain.setHeading({ level: 4 }),
  },
  {
    id: 'bullet',
    label: 'Lista com marcadores',
    aliases: ['bulleted list'],
    icon: List,
    hint: '-',
    run: (chain) => chain.toggleBulletList(),
  },
  {
    id: 'ordered',
    label: 'Lista numerada',
    aliases: ['numbered list'],
    icon: ListOrdered,
    hint: '1.',
    run: (chain) => chain.toggleOrderedList(),
  },
  {
    id: 'task',
    label: 'Checklist',
    aliases: ['to-do list', 'todo', 'checkbox', 'lista de tarefas'],
    icon: ListTodo,
    hint: '[]',
    run: (chain) => chain.toggleTaskList(),
  },
  {
    id: 'toggle',
    label: 'Toggle',
    aliases: ['toggle list', 'recolher'],
    icon: ListCollapse,
    hint: '>',
    run: (chain) => chain.setDetails(),
  },
  {
    id: 'table',
    label: 'Tabela',
    aliases: ['table'],
    icon: Table,
    scope: 'outside-table',
    run: (chain) => chain.insertTable(TABLE_SIZE),
  },
  {
    id: 'quote',
    label: 'Citação',
    aliases: ['quote'],
    icon: TextQuote,
    hint: '"',
    run: (chain) => chain.toggleBlockquote(),
  },
  {
    id: 'code',
    label: 'Código',
    aliases: ['code'],
    icon: Code,
    hint: '```',
    run: (chain) => chain.toggleCodeBlock(),
  },
  {
    id: 'divider',
    label: 'Divisor',
    aliases: ['divider', 'linha'],
    icon: Minus,
    hint: '---',
    run: (chain) => chain.setHorizontalRule(),
  },
]

export function filterSlashItems(query: string, inTable: boolean): SlashItem[] {
  const search = normalizeText(query.trim())
  return SLASH_ITEMS.filter(({ label, aliases, scope }) => {
    if (scope && (scope === 'table') !== inTable) return false
    return [label, ...aliases].some((name) => normalizeText(name).includes(search))
  })
}
