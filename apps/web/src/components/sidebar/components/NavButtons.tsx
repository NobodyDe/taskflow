import type { ComponentType } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Box, CircleUser, Users } from 'lucide-react'
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import AgentIcon from '@/components/icons/AgentIcon'

interface NavItem {
  id: 'overview' | 'your-work' | 'team' | 'agent'
  label: string
  icon: ComponentType<{ className?: string; size?: number }>
  to?: string
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: Box, to: '/overview' },
  { id: 'your-work', label: 'Your Work', icon: CircleUser },
  { id: 'team', label: 'Team', icon: Users, to: '/team' },
  { id: 'agent', label: 'Agent', icon: AgentIcon },
]

export default function NavButtons() {
  const { pathname } = useLocation()

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu className="gap-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon, to }) => {
            const isActive = to ? pathname.startsWith(to) : false

            return (
              <SidebarMenuItem key={id}>
                {to ? (
                  <SidebarMenuButton
                    asChild
                    isActive={isActive}
                    tooltip={label}
                    className="h-9 rounded-lg px-2.5 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground"
                  >
                    <NavLink to={to}>
                      <Icon className="size-4 shrink-0" />
                      <span>{label}</span>
                    </NavLink>
                  </SidebarMenuButton>
                ) : (
                  <SidebarMenuButton
                    isActive={isActive}
                    tooltip={label}
                    className="h-9 rounded-lg px-2.5 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground"
                  >
                    <Icon className="size-4 shrink-0" />
                    <span>{label}</span>
                  </SidebarMenuButton>
                )}
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
