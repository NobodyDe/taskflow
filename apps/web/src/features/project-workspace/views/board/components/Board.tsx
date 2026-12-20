import Column from './Column'

export default function Board({ projectId }: { projectId: string }) {
  return (
    <div className="flex min-h-0 flex-1 gap-5 overflow-x-auto overflow-y-auto p-6">
      <Column projectId={projectId} />
    </div>
  )
}
