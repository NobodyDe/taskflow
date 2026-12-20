import { ChevronDown } from 'lucide-react'
import { PROJECT_STATUSES, type ProjectStatus } from '@taskflow/contracts'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { isValidProjectStatus, useUpdateProject } from '@/features/projects/api'
import { PROJECT_STATUS } from '@/features/projects/constants/projectStatus'

interface ProjectStatusDropdownProps {
  projectId: string
  status: ProjectStatus
}

export default function ProjectStatusDropdown({
  projectId,
  status,
}: ProjectStatusDropdownProps) {
  const updateProject = useUpdateProject()
  const currentConfig = PROJECT_STATUS[status]

  function handleStatusChange(nextStatus: string) {
    if (!isValidProjectStatus(nextStatus) || nextStatus === status) return
    updateProject.mutate({ projectId, status: nextStatus })
  }

  return (
    <div className="inline-flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Alterar status do projeto"
            disabled={updateProject.isPending}
            className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 text-xs font-medium text-foreground/90 transition-colors hover:border-ring hover:bg-hover focus-visible:border-ring focus-visible:outline-none disabled:opacity-70 data-[state=open]:border-ring"
          >
            <span
              className="size-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: currentConfig.color }}
              aria-hidden
            />
            <span>{currentConfig.label}</span>
            <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="start" className="w-44">
          <DropdownMenuRadioGroup value={status} onValueChange={handleStatusChange}>
            {PROJECT_STATUSES.map((statusKey) => {
              const config = PROJECT_STATUS[statusKey]
              return (
                <DropdownMenuRadioItem key={statusKey} value={statusKey}>
                  <span
                    className="size-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: config.color }}
                    aria-hidden
                  />
                  {config.label}
                </DropdownMenuRadioItem>
              )
            })}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {updateProject.isError && (
        <span role="alert" className="text-xs text-danger">
          Erro ao atualizar status
        </span>
      )}
    </div>
  )
}
