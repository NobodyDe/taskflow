import { create } from 'zustand'
import type { PreferenceSectionId } from '../constants/preferencesNavigation'

interface PreferencesModalState {
  isOpen: boolean
  activeSection: PreferenceSectionId
  open: (section?: PreferenceSectionId) => void
  close: () => void
  setActiveSection: (section: PreferenceSectionId) => void
}

export const usePreferencesModal = create<PreferencesModalState>((set) => ({
  isOpen: false,
  activeSection: 'profile',
  open: (section = 'profile') => set({ isOpen: true, activeSection: section }),
  close: () => set({ isOpen: false }),
  setActiveSection: (activeSection) => set({ activeSection }),
}))
