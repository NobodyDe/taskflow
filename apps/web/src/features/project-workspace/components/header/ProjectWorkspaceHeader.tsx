import { useState } from 'react'
import { Ellipsis, Settings, Share2, Star, UserPlus } from 'lucide-react'
import { cn } from 'cn'
import type { ProjectWithTaskCounts } from '@taskflow/contracts'
import ImagePicker from '@/components/common/ImagePicker'
import PersonAvatar from '@/components/common/PersonAvatar'
import { imageErrorMessage } from '@/features/files/api'
import { useCurrentPerson } from '@/features/preferences/api'
import { useSaveProjectImage } from '@/features/projects/api'
import ProjectColorBadge from '@/features/projects/components/shared/ProjectColorBadge'
import ProjectStatusDropdown from './ProjectStatusDropdown'
import ProjectWorkspaceTabs from './ProjectWorkspaceTabs'

interface ProjectWorkspaceHeaderProps {
  project: ProjectWithTaskCounts
}

export default function ProjectWorkspaceHeader({ project }: ProjectWorkspaceHeaderProps) {
  const [isStarred, setIsStarred] = useState(false)
  const user = useCurrentPerson()
  const saveImage = useSaveProjectImage(project.id)

  return (
    <header className="shrink-0 border-b border-border bg-background px-6 pt-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <ImagePicker
            label="Alterar foto do projeto"
            hasImage={Boolean(project.image_url)}
            isPending={saveImage.isPending}
            error={imageErrorMessage(saveImage.error)}
            onChange={saveImage.mutate}
          >
            <ProjectColorBadge color={project.color_hex} imageUrl={project.image_url} />
          </ImagePicker>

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
          <PersonAvatar
            person={user}
            title={
              user?.first_name ? `${user.first_name} ${user.last_name ?? ''}`.trim() : 'Membro'
            }
            className="mr-1 size-7 border border-border text-[11px]"
          />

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
