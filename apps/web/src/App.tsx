import { Outlet } from 'react-router'
import Header from '@/components/Header'
import Sidebar from '@/components/sidebar/Sidebar'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'

export default function App() {
  return (
    <TooltipProvider>
      <SidebarProvider className="h-screen w-screen overflow-hidden">
        <Sidebar />
        <SidebarInset className="flex h-screen flex-1 flex-col overflow-hidden bg-background">
          <Header />
          <Outlet />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
