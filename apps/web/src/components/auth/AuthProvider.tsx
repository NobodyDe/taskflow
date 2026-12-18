import { useEffect, useState, type ReactNode } from 'react'
import LoadingScreen from './LoadingScreen'
import { refreshToken } from '@/features/auth/api/refresh-token'

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsloading] = useState<boolean>(true)

  useEffect(() => {
    async function checkLogin() {
      try {
        await refreshToken()
      } catch {
        console.log('usuario não logado')
      } finally {
        setIsloading(false)
      }
    }
    checkLogin()
  }, [])

  if (isLoading) {
    return <LoadingScreen />
  }

  return children
}
