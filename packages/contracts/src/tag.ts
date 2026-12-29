/** Tag do catálogo de um usuário, usada nos projetos dele. */
export interface UserTag {
  id: string
  name: string
  color_hex: string
}

/** Tag do catálogo de um projeto, usada nas tarefas dele. */
export interface Tag extends UserTag {
  project_id: string
}

export type CreateTagInput = Pick<Tag, 'name' | 'color_hex'>
