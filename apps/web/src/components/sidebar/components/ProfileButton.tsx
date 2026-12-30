import { LogOut, Settings, SlidersHorizontal } from 'lucide-react'
import PersonAvatar from '@/components/common/PersonAvatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { useCurrentPerson } from '@/features/preferences/api'
import { usePreferencesModal } from '@/features/preferences/store/usePreferencesModal'
import { useAuthStore } from '@/stores/useAuthStore'

export default function ProfileButton() {
  const logout = useAuthStore((state) => state.logout)
  const user = useCurrentPerson()
  const openPreferences = usePreferencesModal((state) => state.open)
  const { isMobile } = useSidebar()

  const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(' ') || 'Usuário'

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              tooltip={fullName}
              className="rounded-lg px-2 hover:bg-sidebar-accent data-[state=open]:bg-sidebar-accent"
            >
              <PersonAvatar person={user} className="size-8 text-xs" />

              <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate text-sm font-medium text-sidebar-foreground">
                  {fullName}
                </span>
                {user?.position && (
                  <span className="truncate text-xs text-muted-foreground">{user.position}</span>
                )}
              </div>

              <Settings className="ml-auto size-4 shrink-0 text-muted-foreground transition-colors group-hover/menu-button:text-sidebar-foreground group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            side={isMobile ? 'bottom' : 'right'}
            align="end"
            sideOffset={8}
            className="w-52 border-border bg-popover text-popover-foreground"
          >
            <DropdownMenuItem onClick={() => openPreferences('profile')} className="gap-2">
              <SlidersHorizontal className="size-4" />
              <span>Preferências</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={logout}
              className="gap-2 text-danger focus:bg-danger/10 focus:text-danger"
            >
              <LogOut className="size-4" />
              <span>Sair</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
