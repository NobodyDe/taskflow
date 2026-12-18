import type { ComponentType } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Calendar, FolderKanban, GanttChart, ListChecks } from 'lucide-react'
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'

interface WorkspaceNavItem {
  to: string
  label: string
  icon: ComponentType<{ className?: string; size?: number }>
  end?: boolean
}

const WORKSPACE_ITEMS: WorkspaceNavItem[] = [
  { to: '/projects', label: 'Projects', icon: FolderKanban, end: true },
  { to: '/tasks', label: 'Tasks', icon: ListChecks },
  { to: '/calendar', label: 'Calendar', icon: Calendar },
  { to: '/timeline', label: 'Timeline', icon: GanttChart },
]

export default function WorkspaceNav() {
  const { pathname } = useLocation()

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="px-2.5 text-[11px] font-semibold tracking-wider text-muted-foreground/70 uppercase">
        Workspace
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu className="gap-1">
          {WORKSPACE_ITEMS.map(({ to, label, icon: Icon, end }) => {
            const isActive = end ? pathname === to : pathname.startsWith(to)

            return (
              <SidebarMenuItem key={to}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={label}
                  className="h-9 rounded-lg px-2.5 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground"
                >
                  <NavLink to={to} end={end}>
                    <Icon className="size-4 shrink-0" />
                    <span>{label}</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
