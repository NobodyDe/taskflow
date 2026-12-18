import { lazy, Suspense, type ReactNode } from 'react'
import { jwtDecode } from 'jwt-decode'
import { createBrowserRouter, Navigate } from 'react-router'
import App from './App'
import LoginPage from './components/login/LoginPage'
import LoadingSpinner from './components/ui/LoadingSpinner'
import { useAuthStore } from './stores/useAuthStore'

const OverviewPage = lazy(() => import('./features/overview/OverviewPage'))
const ProjectsPage = lazy(() => import('./features/projects/ProjectsPage'))
const ProjectBoardPage = lazy(() => import('./features/projects/ProjectBoardPage'))
const TasksPage = lazy(() => import('./features/tasks/TasksPage'))
const CalendarPage = lazy(() => import('./features/calendar/CalendarPage'))
const TimelinePage = lazy(() => import('./features/timeline/TimelinePage'))
const TeamPage = lazy(() => import('./features/team/TeamPage'))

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

function withSuspense(element: ReactNode) {
  return <Suspense fallback={<LoadingSpinner />}>{element}</Suspense>
}

export const router = createBrowserRouter([
  {
    path: '/',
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
        element: withSuspense(<OverviewPage />),
      },
      {
        path: 'projects',
        element: withSuspense(<ProjectsPage />),
      },
      {
        path: 'projects/:projectId',
        element: withSuspense(<ProjectBoardPage />),
      },
      {
        path: 'tasks',
        element: withSuspense(<TasksPage />),
      },
      {
        path: 'calendar',
        element: withSuspense(<CalendarPage />),
      },
      {
        path: 'timeline',
        element: withSuspense(<TimelinePage />),
      },
      {
        path: 'team',
        element: withSuspense(<TeamPage />),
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
