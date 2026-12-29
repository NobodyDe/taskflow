import { Zap } from 'lucide-react'
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarSeparator,
} from '@/components/ui/sidebar'
import { useCreateProjectModal } from '@/features/projects/store/useCreateProjectModal'
import NavButtons from './components/NavButtons'
import WorkspaceNav from './components/WorkspaceNav'
import ProjectsDropdown from './components/ProjectsDropdown'
import ProfileButton from './components/ProfileButton'

export default function Sidebar() {
  const openCreateProject = useCreateProjectModal((state) => state.open)

  return (
    <ShadcnSidebar collapsible="icon" className="border-r border-sidebar-border bg-sidebar">
      <SidebarHeader className="border-b border-sidebar-border px-3 py-4">
        <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-foreground">
            <Zap size={16} className="text-black" fill="black" />
          </div>
          <div className="grid text-left leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-semibold text-sidebar-foreground">TaskFlow</span>
            <span className="truncate text-xs text-subtle">Workspace Pro</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-2 py-2">
        <NavButtons />
        <SidebarSeparator className="mx-3 bg-sidebar-border" />
        <WorkspaceNav />
        <SidebarSeparator className="mx-3 bg-sidebar-border" />
        <ProjectsDropdown onCreateProjectClick={openCreateProject} />
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-2">
        <ProfileButton />
      </SidebarFooter>

      <SidebarRail />
    </ShadcnSidebar>
  )
}
