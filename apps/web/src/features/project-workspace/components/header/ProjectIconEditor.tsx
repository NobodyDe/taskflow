import type { ProjectWithTaskCounts } from '@taskflow/contracts'
import { imageErrorMessage } from '@/features/files/api'
import { useSaveProjectImage, useUpdateProject } from '@/features/projects/api'
import ProjectIconPicker from '@/features/projects/components/icon-picker/ProjectIconPicker'

interface ProjectIconEditorProps {
  project: Pick<ProjectWithTaskCounts, 'id' | 'color_hex' | 'icon' | 'image_url'>
}

export default function ProjectIconEditor({ project }: ProjectIconEditorProps) {
  const update = useUpdateProject()
  const saveImage = useSaveProjectImage()
  const projectId = project.id
  const error = update.isError
    ? 'Não foi possível salvar o ícone. Tente de novo.'
    : imageErrorMessage(saveImage.error)

  function changeImage(file: File | null) {
    update.reset()
    saveImage.mutate({ projectId, file })
  }

  async function changeIcon(icon: string) {
    saveImage.reset()
    try {
      await update.mutateAsync({ projectId, icon })
      // Só depois do ícone: se ele falhar, a imagem atual continua.
      if (project.image_url) await saveImage.mutateAsync({ projectId, file: null })
    } catch {
      // As duas mutações guardam o próprio erro, mostrado abaixo.
    }
  }

  return (
    <>
      <ProjectIconPicker
        color={project.color_hex}
        icon={project.icon}
        imageUrl={project.image_url}
        isPending={saveImage.isPending}
        onColorChange={(color_hex) => {
          saveImage.reset()
          update.mutate({ projectId, color_hex })
        }}
        onIconChange={changeIcon}
        onImageChange={changeImage}
      />
      {error && (
        <p role="alert" className="min-w-0 text-xs text-danger">
          {error}
        </p>
      )}
    </>
  )
}
