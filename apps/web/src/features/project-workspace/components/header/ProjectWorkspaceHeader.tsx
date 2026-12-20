import { useState } from 'react'
import { Ellipsis, Settings, Share2, Star, UserPlus } from 'lucide-react'
import { cn } from 'cn'
import type { ProjectWithTaskCounts } from '@taskflow/contracts'
import ProjectColorBadge from '@/features/projects/components/shared/ProjectColorBadge'
import { useAuthStore } from '@/stores/useAuthStore'
import ProjectStatusDropdown from './ProjectStatusDropdown'
import ProjectWorkspaceTabs from './ProjectWorkspaceTabs'

interface ProjectWorkspaceHeaderProps {
  project: ProjectWithTaskCounts
}

function getUserInitials(firstName?: string, lastName?: string) {
  const first = firstName?.trim()[0] ?? ''
  const last = lastName?.trim()[0] ?? ''
  return (first + last).toUpperCase() || 'US'
}

export default function ProjectWorkspaceHeader({ project }: ProjectWorkspaceHeaderProps) {
  const [isStarred, setIsStarred] = useState(false)
  const { user } = useAuthStore()
  const initials = getUserInitials(user?.first_name, user?.last_name)

  return (
    <header className="shrink-0 border-b border-border bg-background px-6 pt-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <ProjectColorBadge color={project.color_hex} />

          <h1 className="truncate text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            {project.name}
          </h1>

          <button
            type="button"
            aria-label={isStarred ? 'Remover projeto dos favoritos' : 'Favoritar projeto'}
            aria-pressed={isStarred}
            onClick={() => setIsStarred((prev) => !prev)}
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
          >
            <Star
              className={cn(
                'size-4 transition-colors',
                isStarred && 'fill-amber-400 text-amber-400'
              )}
              aria-hidden
            />
          </button>

          <ProjectStatusDropdown projectId={project.id} status={project.status} />
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div
            title={user?.first_name ? `${user.first_name} ${user.last_name ?? ''}`.trim() : 'Membro'}
            className="mr-1 flex size-7 items-center justify-center rounded-full border border-border bg-accent text-[11px] font-semibold text-foreground"
          >
            {initials}
          </div>

          <button
            type="button"
            aria-label="Convidar membros"
            title="Convidar membros"
            className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
          >
            <UserPlus className="size-4" aria-hidden />
          </button>

          <button
            type="button"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 text-xs font-medium text-foreground transition-colors hover:border-ring hover:bg-hover"
          >
            <Share2 className="size-3.5 text-muted-foreground" aria-hidden />
            <span>Share</span>
          </button>

          <button
            type="button"
            aria-label="Configurações do projeto"
            title="Configurações"
            className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
          >
            <Settings className="size-4" aria-hidden />
          </button>

          <button
            type="button"
            aria-label="Mais opções do projeto"
            title="Mais opções"
            className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
          >
            <Ellipsis className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <ProjectWorkspaceTabs />
    </header>
  )
}
