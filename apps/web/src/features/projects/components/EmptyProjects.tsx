import { ArrowRight, Box, UserPlus, Users } from 'lucide-react'
import AgentIcon from '@/components/icons/AgentIcon'
import { useAuthStore } from '@/stores/useAuthStore'

interface EmptyProjectsProps {
  onCreateProject?: () => void
  onJoinProject?: () => void
}

export default function EmptyProjects({ onCreateProject, onJoinProject }: EmptyProjectsProps) {
  const { user } = useAuthStore()
  const greeting = user?.first_name
    ? `Bem-vindo de volta, ${user.first_name} 👋`
    : 'Bem-vindo de volta 👋'

  return (
    <section className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-12 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-input bg-card text-primary shadow-lg">
        <Box className="size-6" strokeWidth={1.8} />
      </div>

      <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-input bg-accent px-3 py-1 text-xs font-medium text-foreground/85">
        {greeting}
      </span>

      <h1 className="mb-2.5 max-w-lg text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Vamos configurar seu workspace
      </h1>

      <p className="mb-7 max-w-md text-sm leading-relaxed text-muted-foreground">
        Você está a poucos passos de organizar suas tarefas. Crie um novo projeto do zero ou entre
        em um projeto existente da sua equipe.
      </p>

      <div className="mb-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onCreateProject}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-white"
        >
          Crie o seu primeiro projeto
          <ArrowRight className="size-4" />
        </button>

        <button
          type="button"
          onClick={onJoinProject}
          className="inline-flex items-center gap-2 rounded-lg border border-input bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-ring hover:bg-accent"
        >
          <Users className="size-4" />
          Entre em um projeto existente
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <UserPlus className="size-3.5" />
          Convide seu time a qualquer momento
        </span>
        <span className="inline-flex items-center gap-1.5">
          <AgentIcon size={14} />O agente tem liberdade total no seu projeto
        </span>
      </div>
    </section>
  )
}
