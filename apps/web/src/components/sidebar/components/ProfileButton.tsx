import { LogOut, Settings, SlidersHorizontal } from 'lucide-react'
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
import { usePreferencesModal } from '@/features/preferences/store/usePreferencesModal'
import { useAuthStore } from '@/stores/useAuthStore'

export default function ProfileButton() {
  const { user, logout } = useAuthStore()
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
              <div
                className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                style={{ backgroundColor: user?.color_hex ?? '#52525b' }}
              >
                {user?.initials ?? 'US'}
              </div>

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
