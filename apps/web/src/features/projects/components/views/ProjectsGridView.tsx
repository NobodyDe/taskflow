import type { ProjectWithTaskCounts } from '@taskflow/contracts'
import ProjectCard from './ProjectCard'

export default function ProjectsGridView({ projects }: { projects: ProjectWithTaskCounts[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-3">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  )
}
