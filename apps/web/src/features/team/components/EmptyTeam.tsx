import { LogIn, Plus } from 'lucide-react'

interface EmptyTeamProps {
  onCreateTeam?: () => void
  onJoinTeam?: () => void
}

const SAMPLE_AVATARS = [
  { initials: 'HS', color: '#6366f1', featured: false },
  { initials: 'MT', color: '#10b981', featured: true },
  { initials: 'LC', color: '#f59e0b', featured: false },
]

export default function EmptyTeam({ onCreateTeam, onJoinTeam }: EmptyTeamProps) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-12 text-center">
      <div className="mb-5 flex items-center justify-center" aria-hidden="true">
        {SAMPLE_AVATARS.map((avatar, index) => (
          <div
            key={avatar.initials}
            style={{ backgroundColor: avatar.color }}
            className={`flex items-center justify-center rounded-full border-2 border-background font-semibold text-white shadow-md ${
              avatar.featured ? 'z-10 size-12 text-sm' : 'size-10 text-xs'
            } ${index > 0 ? '-ml-2.5' : ''}`}
          >
            {avatar.initials}
          </div>
        ))}
      </div>

      <h1 className="mb-2 text-xl font-semibold tracking-tight text-foreground">
        Nenhum time encontrado
      </h1>

      <p className="mb-6 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Crie uma equipe ou entre em uma para colaborar nos projetos.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onCreateTeam}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-white"
        >
          <Plus className="size-4" />
          Criar time
        </button>

        <button
          type="button"
          onClick={onJoinTeam}
          className="inline-flex items-center gap-2 rounded-lg border border-input bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-ring hover:bg-accent"
        >
          <LogIn className="size-4" />
          Entrar em um time
        </button>
      </div>
    </section>
  )
}
