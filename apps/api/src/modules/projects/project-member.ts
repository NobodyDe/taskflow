import type { ProjectMember } from '@taskflow/contracts';
import { publicFileUrl } from '@/storage/public-file-url';

/** Forma de consultar uma pessoa: só campos públicos, mais a chave da foto. */
export const memberShape = {
  columns: {
    id: true,
    first_name: true,
    last_name: true,
    position: true,
    color_hex: true,
  },
  with: { avatar: { columns: { object_key: true } } },
} as const;

export type MemberRow = Omit<ProjectMember, 'initials' | 'avatar_url'> & {
  avatar: { object_key: string } | null;
};

export function toProjectMember({
  avatar,
  ...member
}: MemberRow): ProjectMember {
  return {
    ...member,
    initials: (
      member.first_name.charAt(0) + member.last_name.charAt(0)
    ).toUpperCase(),
    avatar_url: avatar && publicFileUrl(avatar.object_key),
  };
}
