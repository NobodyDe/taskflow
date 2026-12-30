import type { ProjectMember } from '@taskflow/contracts'

type SessionPerson = Pick<ProjectMember, 'id' | 'initials'> & Partial<ProjectMember>
type ProfilePerson = Omit<ProjectMember, 'initials'>

/** O token pode não ter nome nem cor, como logo após o cadastro: o perfil tem prioridade. */
export function currentPerson(
  session: SessionPerson | null,
  profile: ProfilePerson | undefined
): SessionPerson | null {
  if (!session || !profile) return session
  const initials = (profile.first_name.charAt(0) + profile.last_name.charAt(0)).toUpperCase()
  return { ...session, ...profile, initials }
}
