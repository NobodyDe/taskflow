import { lazy, Suspense } from 'react'
import { Outlet, useNavigate } from 'react-router'
import type { Project } from '@taskflow/contracts'
import Header from '@/components/Header'
import Sidebar from '@/components/sidebar/Sidebar'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { usePreferencesModal } from '@/features/preferences/store/usePreferencesModal'
import { useCreateProjectModal } from '@/features/projects/store/useCreateProjectModal'

const CreateProjectModal = lazy(
  () => import('@/features/projects/components/create/CreateProjectModal')
)
const PreferencesModal = lazy(
  () => import('@/features/preferences/components/PreferencesModal')
)

export default function App() {
  const navigate = useNavigate()
  const { isOpen, close } = useCreateProjectModal()
  const { isOpen: isPreferencesOpen, close: closePreferences } = usePreferencesModal()

  function openProject(project: Project) {
    close()
    navigate(`/projects/${project.id}/overview`)
  }

  return (
    <TooltipProvider>
      <SidebarProvider className="h-screen w-screen overflow-hidden">
        <Sidebar />
        <SidebarInset className="flex h-screen flex-1 flex-col overflow-hidden bg-background">
          <Header />
          <Outlet />
        </SidebarInset>
      </SidebarProvider>
      {isOpen && (
        <Suspense>
          <CreateProjectModal onClose={close} onCreated={openProject} />
        </Suspense>
      )}
      {isPreferencesOpen && (
        <Suspense>
          <PreferencesModal onClose={closePreferences} />
        </Suspense>
      )}
    </TooltipProvider>
  )
}
