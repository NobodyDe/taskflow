import {
  Bell,
  Box,
  Flag,
  GitPullRequest,
  Globe,
  Hexagon,
  Laptop,
  Link2,
  Paintbrush,
  SlidersHorizontal,
  User,
  UserCheck,
  type LucideIcon,
} from 'lucide-react'

export type PreferenceSectionId =
  | 'general'
  | 'appearance'
  | 'notifications'
  | 'workbench'
  | 'reviews-git'
  | 'local-agents'
  | 'personalization'
  | 'skills'
  | 'mcp-connectors'
  | 'profile'
  | 'connected-accounts'
  | 'security-access'

export interface PreferenceNavItem {
  id: PreferenceSectionId
  label: string
  icon: LucideIcon
  badge?: string
}

export interface PreferenceNavGroup {
  id: string
  label: string
  items: PreferenceNavItem[]
}

export const PREFERENCE_NAV_GROUPS: PreferenceNavGroup[] = [
  {
    id: 'preferences',
    label: 'Preferences',
    items: [
      { id: 'general', label: 'General', icon: SlidersHorizontal },
      { id: 'appearance', label: 'Appearance', icon: Paintbrush },
      { id: 'notifications', label: 'Notifications', icon: Bell },
      { id: 'workbench', label: 'Workbench', icon: Hexagon, badge: 'Beta' },
    ],
  },
  {
    id: 'code',
    label: 'Code',
    items: [
      { id: 'reviews-git', label: 'Reviews & Git', icon: GitPullRequest },
      { id: 'local-agents', label: 'Local agents', icon: Laptop },
    ],
  },
  {
    id: 'agent',
    label: 'TaskFlow Agent',
    items: [
      { id: 'personalization', label: 'Personalization', icon: Flag },
      { id: 'skills', label: 'Skills', icon: Box },
      { id: 'mcp-connectors', label: 'MCP connectors', icon: Globe },
    ],
  },
  {
    id: 'account',
    label: 'Account',
    items: [
      { id: 'profile', label: 'Profile', icon: User },
      { id: 'connected-accounts', label: 'Connected accounts', icon: Link2 },
      { id: 'security-access', label: 'Security & access', icon: UserCheck },
    ],
  },
]

export function findPreferenceNavItem(id: PreferenceSectionId): PreferenceNavItem | undefined {
  for (const group of PREFERENCE_NAV_GROUPS) {
    const found = group.items.find((item) => item.id === id)
    if (found) return found
  }
  return undefined
}
