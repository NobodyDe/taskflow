import { Plus } from 'lucide-react'
import { NavLink } from 'react-router'
import { cn } from 'cn'
import { PROJECT_WORKSPACE_TABS } from '../../constants/projectTabs'

export default function ProjectWorkspaceTabs() {
  return (
    <nav
      aria-label="Visualizações do projeto"
      className="-mb-px flex items-center gap-1 overflow-x-auto"
    >
      {PROJECT_WORKSPACE_TABS.map(({ path, label, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          className={({ isActive }) =>
            cn(
              'inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 pt-1 pb-3 text-xs font-medium whitespace-nowrap transition-colors',
              isActive
                ? 'border-foreground text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            )
          }
        >
          <Icon className="size-3.5 shrink-0" aria-hidden />
          <span>{label}</span>
        </NavLink>
      ))}

      <button
        type="button"
        aria-label="Adicionar visualização"
        title="Adicionar visualização"
        className="ml-1 inline-flex shrink-0 items-center justify-center rounded-md p-1.5 mb-2 text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
      >
        <Plus className="size-3.5" aria-hidden />
      </button>
    </nav>
  )
}
