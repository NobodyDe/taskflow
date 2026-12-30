import type { PreferenceNavItem } from '../../constants/preferencesNavigation'

interface PreferenceSectionPlaceholderProps {
  item: PreferenceNavItem
}

export default function PreferenceSectionPlaceholder({ item }: PreferenceSectionPlaceholderProps) {
  const Icon = item.icon

  return (
    <div className="mx-auto w-full max-w-[660px] px-6 py-10 sm:px-10 sm:py-12">
      <div className="flex items-center gap-2.5">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{item.label}</h1>
        {item.badge && (
          <span className="rounded-full border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">
            {item.badge}
          </span>
        )}
      </div>

      <div className="mt-7 flex flex-col items-center justify-center rounded-xl border border-border bg-card px-6 py-14 text-center">
        <div className="mb-3.5 grid size-11 place-items-center rounded-xl border border-border bg-secondary text-muted-foreground">
          <Icon className="size-5" aria-hidden />
        </div>
        <p className="text-sm font-medium text-foreground">{item.label}</p>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
          As configurações desta seção estarão disponíveis em breve.
        </p>
      </div>
    </div>
  )
}
