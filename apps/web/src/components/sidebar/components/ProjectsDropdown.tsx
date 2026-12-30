import { useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Bell, ChevronDown, Plus, SlidersHorizontal } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
} from '@/components/ui/sidebar'
import { useProjects } from '@/features/projects/api'
import ProjectColorBadge from '@/features/projects/components/shared/ProjectColorBadge'

interface ProjectsDropdownProps {
  notificationsCount?: number
  onNotificationsClick?: () => void
  onOptionsClick?: () => void
  onCreateProjectClick?: () => void
}

export default function ProjectsDropdown({
  notificationsCount = 0,
  onNotificationsClick,
  onOptionsClick,
  onCreateProjectClick,
}: ProjectsDropdownProps) {
  const [open, setOpen] = useState(true)
  const { pathname } = useLocation()
  const { data: projects, isLoading } = useProjects()

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="group/collapsible">
      <SidebarGroup className="group-data-[collapsible=icon]:hidden">
        <div className="flex items-center justify-between px-2 py-1">
          <CollapsibleTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-1.5 rounded-md py-1 pr-2 text-xs font-medium text-muted-foreground transition-colors hover:text-sidebar-foreground"
            >
              <ChevronDown className="size-3.5 transition-transform duration-200 group-data-[state=closed]/collapsible:-rotate-90" />
              <span>Projetos</span>
            </button>
          </CollapsibleTrigger>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={onNotificationsClick}
              aria-label="Notificações"
              title="Notificações"
              className="relative flex h-6 items-center gap-1 rounded-md px-1.5 text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
            >
              <Bell className="size-3.5" />
              <span className="text-[10px] font-semibold tabular-nums text-sidebar-foreground">
                {notificationsCount}
              </span>
              {notificationsCount > 0 && (
                <span className="absolute top-0.5 right-0.5 size-1.5 rounded-full bg-muted-foreground" />
              )}
            </button>

            <button
              type="button"
              onClick={onOptionsClick}
              aria-label="Opções de projetos"
              title="Opções"
              className="flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
            >
              <SlidersHorizontal className="size-3.5" />
            </button>

            <button
              type="button"
              onClick={onCreateProjectClick}
              aria-label="Novo projeto"
              title="Novo projeto"
              className="flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
            >
              <Plus className="size-3.5" />
            </button>
          </div>
        </div>

        <CollapsibleContent>
          <SidebarGroupContent className="mt-1">
            <SidebarMenu className="gap-0.5 pl-1">
              {isLoading &&
                Array.from({ length: 3 }).map((_, index) => (
                  <SidebarMenuItem key={index}>
                    <SidebarMenuSkeleton showIcon />
                  </SidebarMenuItem>
                ))}

              {!isLoading &&
                projects?.map((project) => {
                  const projectPath = `/projects/${project.id}`
                  const isSelected =
                    pathname === projectPath || pathname.startsWith(`${projectPath}/`)

                  return (
                    <SidebarMenuItem key={project.id}>
                      <SidebarMenuButton
                        asChild
                        isActive={isSelected}
                        className="h-8 rounded-lg px-2.5 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground"
                      >
                        <NavLink to={projectPath}>
                          <ProjectColorBadge
                            color={project.color_hex}
                            icon={project.icon}
                            imageUrl={project.image_url}
                            size="xs"
                          />
                          <span className="truncate">{project.name}</span>
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  )
}
