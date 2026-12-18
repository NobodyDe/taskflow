import { Plus, Search } from 'lucide-react'
import type { ProjectWithTaskCounts } from '@taskflow/contracts'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { useAuthStore } from '@/stores/useAuthStore'
import ProjectCard from './card/ProjectCard'

export default function ProjectsList({ projects }: { projects: ProjectWithTaskCounts[] }) {
  const { user } = useAuthStore()

  return (
    <section className="flex h-screen flex-1 flex-col overflow-hidden bg-background">
      <header className="shrink-0 border-b border-border px-4 pt-8 pb-6 sm:px-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <SidebarTrigger className="mt-1 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground" />
            <div>
              <h1 className="mb-1 text-2xl font-semibold tracking-tight text-foreground">
                {user?.first_name ? `Olá, ${user.first_name}` : 'Olá'}
              </h1>
              <p className="text-sm text-muted-foreground">No que vamos trabalhar hoje?</p>
            </div>
          </div>

          <button
            type="button"
            className="flex shrink-0 items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-white"
          >
            <Plus className="size-4" />
            Projeto
          </button>
        </div>

        <div className="relative">
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-subtle" />
          <input
            type="search"
            aria-label="Buscar projetos"
            placeholder="Buscar projetos..."
            className="h-10 w-full rounded-lg border border-border bg-secondary pr-4 pl-10 text-sm text-foreground placeholder:text-subtle focus:border-ring focus:outline-none"
          />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  )
}
