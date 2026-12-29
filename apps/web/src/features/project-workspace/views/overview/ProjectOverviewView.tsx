import { useProjectMembers, useTasks } from '@/features/tasks/api'
import { useProjectWorkspaceContext } from '../../hooks/useProjectWorkspaceContext'
import OverviewAboutCard from './components/OverviewAboutCard'
import OverviewActivityCard from './components/OverviewActivityCard'
import OverviewCommentsCard from './components/OverviewCommentsCard'
import OverviewDetailsCard from './components/OverviewDetailsCard'
import OverviewProgressCard from './components/OverviewProgressCard'
import OverviewUpcomingCard from './components/OverviewUpcomingCard'

export default function ProjectOverviewView() {
  const { project } = useProjectWorkspaceContext()
  const { data: tasks = [], isPending: tasksLoading, isError: tasksError, refetch } = useTasks(
    project.id
  )
  const { data: members = [], isPending: membersLoading } = useProjectMembers(project.id)

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-[1440px] px-6 py-6 sm:px-8 lg:px-10 lg:py-8">
        {tasksError && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-300"
          >
            Não foi possível carregar todas as tarefas do projeto.
            <button type="button" onClick={() => refetch()} className="underline">
              Tentar novamente
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(22rem,1fr)]">
          <div className="min-w-0 space-y-6">
            <OverviewAboutCard key={project.id} project={project} />
            <OverviewProgressCard project={project} tasks={tasks} isLoading={tasksLoading} />
            <OverviewCommentsCard projectId={project.id} />
          </div>

          <div className="min-w-0 space-y-6">
            <OverviewDetailsCard
              project={project}
              members={members}
              membersLoading={membersLoading}
            />
            <OverviewUpcomingCard projectId={project.id} tasks={tasks} isLoading={tasksLoading} />
            <OverviewActivityCard projectId={project.id} />
          </div>
        </div>
      </div>
    </div>
  )
}
