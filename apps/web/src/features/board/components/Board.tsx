import Column from './Column'
import StatusBar from './StatusBar'

export default function Board({ projectId }: { projectId: string }) {
  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-background">
      <StatusBar />
      <div className="flex flex-1 gap-5 overflow-x-auto overflow-y-auto p-6">
        <Column projectId={projectId} />
      </div>
    </section>
  )
}
