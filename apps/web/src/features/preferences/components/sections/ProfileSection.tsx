import { Pencil } from 'lucide-react'
import { useAuthStore } from '@/stores/useAuthStore'
import { useCurrentUserProfile } from '../../api'

const fieldInputClass =
  'h-9 w-full rounded-lg border border-input bg-secondary px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none sm:w-64'

export default function ProfileSection() {
  const sessionUser = useAuthStore((state) => state.user)
  const { data: profile } = useCurrentUserProfile()

  const firstName = profile?.first_name ?? sessionUser?.first_name ?? ''
  const lastName = profile?.last_name ?? sessionUser?.last_name ?? ''
  const fullName = [firstName, lastName].filter(Boolean).join(' ')
  const title = profile?.position ?? sessionUser?.position ?? ''
  const email = profile?.email ?? ''
  const username = email ? email.split('@')[0] : ''
  const colorHex = profile?.color_hex ?? sessionUser?.color_hex ?? '#52525b'
  const initials =
    ((firstName[0] ?? '') + (lastName[0] ?? '')).toUpperCase() || sessionUser?.initials || 'US'

  return (
    <div className="mx-auto w-full max-w-[660px] px-6 py-10 sm:px-10 sm:py-12">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Profile</h1>

      <section
        aria-label="Informações do perfil"
        className="mt-7 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <span className="text-sm font-medium text-foreground">Profile picture</span>
          <div
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-xs font-semibold text-white"
            style={{ backgroundColor: colorHex }}
            title={fullName || 'Avatar do perfil'}
          >
            {initials}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <span className="text-sm font-medium text-foreground">Email</span>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="truncate text-sm font-medium text-foreground">
              {email || '—'}
            </span>
            <button
              type="button"
              disabled
              aria-label="Editar e-mail (em breve)"
              title="Em breve"
              className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-muted-foreground disabled:cursor-not-allowed"
            >
              <Pencil className="size-3.5" aria-hidden />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <label htmlFor="pref-full-name" className="text-sm font-medium text-foreground">
            Full name
          </label>
          <input
            id="pref-full-name"
            type="text"
            readOnly
            value={fullName}
            placeholder="Seu nome completo"
            className={fieldInputClass}
          />
        </div>

        <div className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <label htmlFor="pref-title" className="block text-sm font-medium text-foreground">
              Title
            </label>
            <p className="mt-0.5 text-xs text-muted-foreground">Your job title or role</p>
          </div>
          <input
            id="pref-title"
            type="text"
            readOnly
            value={title}
            placeholder="Seu cargo"
            className={fieldInputClass}
          />
        </div>

        <div className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <label htmlFor="pref-username" className="block text-sm font-medium text-foreground">
              Username
            </label>
            <p className="mt-0.5 text-xs text-muted-foreground">
              One word, like a nickname or first name
            </p>
          </div>
          <input
            id="pref-username"
            type="text"
            readOnly
            value={username}
            placeholder="usuario"
            className={fieldInputClass}
          />
        </div>
      </section>

      <section aria-labelledby="pref-workspace-access" className="mt-9">
        <h2
          id="pref-workspace-access"
          className="text-base font-semibold tracking-tight text-foreground"
        >
          Workspace access
        </h2>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4">
          <span className="text-sm font-medium text-muted-foreground">
            Remove yourself from workspace
          </span>
          <button
            type="button"
            disabled
            title="Em breve"
            className="text-sm font-medium text-muted-foreground transition-colors disabled:cursor-not-allowed"
          >
            Leave workspace
          </button>
        </div>
      </section>
    </div>
  )
}
