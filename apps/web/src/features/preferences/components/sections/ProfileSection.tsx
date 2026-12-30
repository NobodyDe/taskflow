import { Pencil } from 'lucide-react'
import ImagePicker from '@/components/common/ImagePicker'
import PersonAvatar from '@/components/common/PersonAvatar'
import { imageErrorMessage } from '@/features/files/api'
import { useCurrentPerson, useCurrentUserProfile, useSaveAvatar } from '../../api'

const fieldInputClass =
  'h-9 w-full rounded-lg border border-input bg-secondary px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none sm:w-64'

export default function ProfileSection() {
  const currentPerson = useCurrentPerson()
  const saveAvatar = useSaveAvatar()
  const { data: profile } = useCurrentUserProfile()

  const firstName = profile?.first_name ?? currentPerson?.first_name ?? ''
  const lastName = profile?.last_name ?? currentPerson?.last_name ?? ''
  const fullName = [firstName, lastName].filter(Boolean).join(' ')
  const title = profile?.position ?? currentPerson?.position ?? ''
  const email = profile?.email ?? ''
  const username = email ? email.split('@')[0] : ''

  return (
    <div className="mx-auto w-full max-w-[660px] px-6 py-10 sm:px-10 sm:py-12">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Profile</h1>

      <section
        aria-label="Informações do perfil"
        className="mt-7 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <span className="text-sm font-medium text-foreground">Profile picture</span>
          <ImagePicker
            label="Alterar foto de perfil"
            hasImage={Boolean(currentPerson?.avatar_url)}
            isPending={saveAvatar.isPending}
            error={imageErrorMessage(saveAvatar.error)}
            onChange={saveAvatar.mutate}
            className="flex-row-reverse"
          >
            <PersonAvatar
              person={currentPerson}
              className="size-9 border border-white/10 text-xs"
            />
          </ImagePicker>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <span className="text-sm font-medium text-foreground">Email</span>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="truncate text-sm font-medium text-foreground">{email || '—'}</span>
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
