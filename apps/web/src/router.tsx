import type { ReactNode } from 'react'
import { jwtDecode } from 'jwt-decode'
import { createBrowserRouter, Navigate } from 'react-router'
import App from './App'
import LoginPage from '@/features/auth/LoginPage'
import LoadingScreen from '@/features/auth/components/LoadingScreen'
import { useAuthStore } from './stores/useAuthStore'

interface ProtectedRouteProps {
  children: ReactNode
}

function isTokenValid(token: string | null) {
  if (!token) return false
  try {
    const decoded = jwtDecode<{ exp?: number }>(token)
    if (decoded.exp && decoded.exp * 1000 <= Date.now()) {
      return false
    }
    return true
  } catch {
    return false
  }
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, accessToken } = useAuthStore()

  if (!isAuthenticated || !isTokenValid(accessToken)) {
    return <Navigate to="/login" replace />
  }

  return children
}

export const router = createBrowserRouter([
  {
    path: '/',
    HydrateFallback: LoadingScreen,
    element: (
      <ProtectedRoute>
        <App />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/overview" replace />,
      },
      {
        path: 'overview',
        lazy: () =>
          import('@/features/overview/OverviewPage').then((module) => ({
            Component: module.default,
          })),
        handle: { label: 'Overview', path: '/overview' },
      },
      {
        path: 'projects',
        lazy: () =>
          import('@/features/projects/ProjectsPage').then((module) => ({
            Component: module.default,
          })),
        handle: { label: 'Projects', path: '/projects' },
      },
      {
        path: 'projects/:projectId/tasks/:taskId',
        lazy: () =>
          import('@/features/tasks/TaskDetailPage').then((module) => ({
            Component: module.default,
          })),
        handle: { label: 'Projects', path: '/projects' },
      },
      {
        path: 'projects/:projectId',
        lazy: () =>
          import('@/features/project-workspace/ProjectWorkspaceLayout').then((module) => ({
            Component: module.default,
          })),
        handle: { label: 'Projects', path: '/projects' },
        children: [
          {
            index: true,
            element: <Navigate to="overview" replace />,
          },
          {
            path: 'overview',
            lazy: () =>
              import('@/features/project-workspace/views/overview/ProjectOverviewView').then(
                (module) => ({
                  Component: module.default,
                })
              ),
          },
          {
            path: 'board',
            lazy: () =>
              import('@/features/project-workspace/views/board/ProjectBoardView').then(
                (module) => ({
                  Component: module.default,
                })
              ),
            handle: { showTasksToolbar: true },
          },
          {
            path: 'list',
            lazy: () =>
              import('@/features/project-workspace/views/list/ProjectListView').then((module) => ({
                Component: module.default,
              })),
            handle: { showTasksToolbar: true, showGroupControl: true },
          },
          {
            path: 'table',
            lazy: () =>
              import('@/features/project-workspace/views/table/ProjectTableView').then(
                (module) => ({
                  Component: module.default,
                })
              ),
            handle: { showTasksToolbar: true },
          },
          {
            path: 'calendar',
            lazy: () =>
              import('@/features/project-workspace/views/calendar/ProjectCalendarView').then(
                (module) => ({
                  Component: module.default,
                })
              ),
            handle: { showTasksToolbar: true },
          },
          {
            path: 'timeline',
            lazy: () =>
              import('@/features/project-workspace/views/timeline/ProjectTimelineView').then(
                (module) => ({
                  Component: module.default,
                })
              ),
            handle: { showTasksToolbar: true },
          },
          {
            path: 'files',
            lazy: () =>
              import('@/features/project-workspace/views/files/ProjectFilesView').then(
                (module) => ({
                  Component: module.default,
                })
              ),
          },
          {
            path: 'activity',
            lazy: () =>
              import('@/features/project-workspace/views/activity/ProjectActivityView').then(
                (module) => ({
                  Component: module.default,
                })
              ),
          },
          {
            path: '*',
            element: <Navigate to="overview" replace />,
          },
        ],
      },
      {
        path: 'tasks',
        lazy: () =>
          import('@/features/tasks/TasksPage').then((module) => ({
            Component: module.default,
          })),
        handle: { label: 'Tasks', path: '/tasks' },
      },
      {
        path: 'calendar',
        lazy: () =>
          import('@/features/calendar/CalendarPage').then((module) => ({
            Component: module.default,
          })),
        handle: { label: 'Calendar', path: '/calendar' },
      },
      {
        path: 'timeline',
        lazy: () =>
          import('@/features/timeline/TimelinePage').then((module) => ({
            Component: module.default,
          })),
        handle: { label: 'Timeline', path: '/timeline' },
      },
      {
        path: 'team',
        lazy: () =>
          import('@/features/team/TeamPage').then((module) => ({
            Component: module.default,
          })),
        handle: { label: 'Team', path: '/team' },
      },
    ],
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/Login',
    element: <Navigate to="/login" replace />,
  },
])
