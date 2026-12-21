import type { ProjectMember } from '@taskflow/contracts';

export const memberColumns = {
  id: true,
  first_name: true,
  last_name: true,
  position: true,
  color_hex: true,
} as const;

export function toProjectMember(
  member: Omit<ProjectMember, 'initials'>,
): ProjectMember {
  return {
    ...member,
    initials: (
      member.first_name.charAt(0) + member.last_name.charAt(0)
    ).toUpperCase(),
  };
}
