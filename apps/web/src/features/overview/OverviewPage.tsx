import { LayoutGrid } from 'lucide-react'

export default function OverviewPage() {
  return (
    <section className="flex min-h-0 flex-1 flex-col bg-background">
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl border border-input bg-card text-primary shadow-lg">
          <LayoutGrid className="size-6" strokeWidth={1.8} />
        </div>
        <h2 className="mb-2 text-xl font-semibold tracking-tight text-foreground">
          Visão geral do workspace
        </h2>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          Em breve você poderá acompanhar métricas, progresso e atividades recentes do seu workspace
          em um só lugar.
        </p>
      </div>
    </section>
  )
}
