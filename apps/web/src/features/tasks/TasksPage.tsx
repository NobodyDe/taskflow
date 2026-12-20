import { ListChecks } from 'lucide-react'

export default function TasksPage() {
  return (
    <section className="flex min-h-0 flex-1 flex-col bg-background">
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-input bg-card text-primary shadow-lg">
          <ListChecks className="size-6" strokeWidth={1.8} />
        </div>
        <h2 className="mb-2 text-xl font-semibold tracking-tight text-foreground">
          Todas as tarefas do workspace
        </h2>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          Visualize, filtre e priorize tarefas de todos os seus projetos em uma única lista.
        </p>
      </div>
    </section>
  )
}
