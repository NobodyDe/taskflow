import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { normalizeText } from '@/lib/normalizeText'
import {
  PREFERENCE_NAV_GROUPS,
  type PreferenceSectionId,
} from '../constants/preferencesNavigation'

interface PreferencesSidebarProps {
  activeSection: PreferenceSectionId
  onSelectSection: (section: PreferenceSectionId) => void
}

export default function PreferencesSidebar({
  activeSection,
  onSelectSection,
}: PreferencesSidebarProps) {
  const [query, setQuery] = useState('')
  const normalized = normalizeText(query.trim())

  const visibleGroups = useMemo(() => {
    if (!normalized) return PREFERENCE_NAV_GROUPS
    return PREFERENCE_NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          normalizeText(item.label).includes(normalized) ||
          normalizeText(group.label).includes(normalized)
      ),
    })).filter((group) => group.items.length > 0)
  }, [normalized])

  return (
    <aside
      aria-label="Navegação de preferências"
      className="flex w-full shrink-0 flex-col border-b border-border bg-sidebar md:w-[235px] md:border-r md:border-b-0"
    >
      <div className="p-3.5 pb-2">
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3 size-3.5 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search..."
            aria-label="Buscar preferências"
            className="h-8 w-full rounded-full border border-border bg-card pr-3 pl-8 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-ring focus:outline-none"
          />
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3">
        {visibleGroups.length === 0 ? (
          <p className="px-2 py-2 text-xs text-muted-foreground">Nenhuma opção encontrada.</p>
        ) : (
          visibleGroups.map((group) => (
            <div key={group.id} className="space-y-1">
              <p className="px-2.5 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const isActive = item.id === activeSection
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onSelectSection(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring ${
                          isActive
                            ? 'bg-accent font-medium text-foreground'
                            : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                        }`}
                      >
                        <Icon
                          className={`size-4 shrink-0 ${
                            isActive ? 'text-foreground' : 'text-muted-foreground'
                          }`}
                          aria-hidden
                        />
                        <span className="truncate">{item.label}</span>
                        {item.badge && (
                          <span className="ml-1 rounded-full border border-border px-1.5 py-0.5 text-[10px] leading-none font-medium text-muted-foreground">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))
        )}
      </nav>
    </aside>
  )
}
