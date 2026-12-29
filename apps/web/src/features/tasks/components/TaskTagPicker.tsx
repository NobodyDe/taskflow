import { useCreateTag, useTags } from '@/features/tags/api'
import TagPicker, { type TagPickerProps } from '@/features/tags/components/TagPicker'

interface TaskTagPickerProps extends Omit<TagPickerProps, 'catalog' | 'create' | 'group'> {
  projectId: string
}

export default function TaskTagPicker({ projectId, ...props }: TaskTagPickerProps) {
  const catalog = useTags(projectId, props.open)
  const create = useCreateTag(projectId)
  return <TagPicker {...props} group="Tags do projeto" catalog={catalog} create={create} />
}
