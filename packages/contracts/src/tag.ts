export interface Tag {
  id: string
  project_id: string
  name: string
  color_hex: string
}

export type CreateTagInput = Pick<Tag, 'name' | 'color_hex'>
