import { X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { findPreferenceNavItem } from '../constants/preferencesNavigation'
import { usePreferencesModal } from '../store/usePreferencesModal'
import PreferencesSidebar from './PreferencesSidebar'
import PreferenceSectionPlaceholder from './sections/PreferenceSectionPlaceholder'
import ProfileSection from './sections/ProfileSection'

interface PreferencesModalProps {
  onClose: () => void
}

export default function PreferencesModal({ onClose }: PreferencesModalProps) {
  const activeSection = usePreferencesModal((state) => state.activeSection)
  const setActiveSection = usePreferencesModal((state) => state.setActiveSection)
  const activeItem = findPreferenceNavItem(activeSection)

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-50 flex h-[min(86dvh,760px)] w-[min(92vw,1060px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-border bg-background text-foreground shadow-[0_24px_80px_rgba(0,0,0,0.8)] focus:outline-none md:flex-row"
        >
          <Dialog.Title className="sr-only">Preferências</Dialog.Title>

          <PreferencesSidebar activeSection={activeSection} onSelectSection={setActiveSection} />

          <div className="relative min-h-0 min-w-0 flex-1 overflow-y-auto bg-background">
            <Dialog.Close
              type="button"
              aria-label="Fechar preferências"
              className="absolute top-4 right-4 z-10 grid size-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X className="size-4" aria-hidden />
            </Dialog.Close>

            {activeSection === 'profile' || !activeItem ? (
              <ProfileSection />
            ) : (
              <PreferenceSectionPlaceholder item={activeItem} />
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
