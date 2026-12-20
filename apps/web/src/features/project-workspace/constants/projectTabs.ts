import type { ComponentType } from 'react'
import {
  Activity,
  Calendar,
  Columns3,
  GanttChart,
  LayoutGrid,
  List,
  Paperclip,
  Table2,
} from 'lucide-react'

export interface ProjectTabItem {
  path: string
  label: string
  icon: ComponentType<{ className?: string }>
}

export const PROJECT_WORKSPACE_TABS: ProjectTabItem[] = [
  { path: 'overview', label: 'Overview', icon: LayoutGrid },
  { path: 'board', label: 'Board', icon: Columns3 },
  { path: 'list', label: 'List', icon: List },
  { path: 'table', label: 'Table', icon: Table2 },
  { path: 'calendar', label: 'Calendar', icon: Calendar },
  { path: 'timeline', label: 'Timeline', icon: GanttChart },
  { path: 'files', label: 'Files', icon: Paperclip },
  { path: 'activity', label: 'Activity', icon: Activity },
]
