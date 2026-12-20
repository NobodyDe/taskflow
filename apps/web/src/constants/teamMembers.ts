export interface TeamMember {
  initials: string
  name: string
  color: string
  role: string
}

export const teamMembers: TeamMember[] = [
  { initials: 'AM', name: 'Ana Martins', color: '#0a84ff', role: 'Product Designer' },
  { initials: 'JS', name: 'João Silva', color: '#bf5af2', role: 'Frontend Dev' },
  { initials: 'RK', name: 'Rafael Kosta', color: '#ff9500', role: 'Backend Dev' },
  { initials: 'LM', name: 'Luana Melo', color: '#32d74b', role: 'QA Engineer' },
  { initials: 'CT', name: 'Carlos Torres', color: '#ff3b30', role: 'DevOps' },
]
