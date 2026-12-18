import { LayoutGrid } from 'lucide-react'
import { SidebarTrigger } from '@/components/ui/sidebar'

export default function OverviewPage() {
  return (
    <section className="flex flex-1 flex-col bg-background">
      <header className="flex items-center gap-3 border-b border-border px-6 py-4">
        <SidebarTrigger className="text-muted-foreground hover:bg-sidebar-accent hover:text-foreground" />
        <h1 className="text-base font-semibold tracking-tight text-foreground">Overview</h1>
      </header>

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
