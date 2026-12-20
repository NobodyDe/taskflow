import { useRef } from 'react'
import { Ellipsis, Pencil, Trash2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface ProjectActionsMenuProps {
  projectName: string
  onRename: () => void
}

export default function ProjectActionsMenu({ projectName, onRename }: ProjectActionsMenuProps) {
  const isRenaming = useRef(false)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Ações do projeto ${projectName}`}
        className="relative z-10 -my-1 -mr-1.5 rounded-md p-1 text-subtle transition-colors hover:bg-hover hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[state=open]:bg-hover data-[state=open]:text-foreground"
      >
        <Ellipsis className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-40"
        onCloseAutoFocus={(event) => {
          if (isRenaming.current) {
            event.preventDefault()
            isRenaming.current = false
          }
        }}
      >
        <DropdownMenuItem
          onSelect={() => {
            isRenaming.current = true
            onRename()
          }}
        >
          <Pencil />
          Renomear
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive">
          <Trash2 />
          Excluir
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
