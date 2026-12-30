import { useEffect, useState } from 'react'

/** Endereço temporário para mostrar um arquivo que ainda não foi enviado. */
export function useObjectUrl(file: File | null): string | null {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!file) return
    const next = URL.createObjectURL(file)
    setUrl(next)
    return () => {
      setUrl(null)
      URL.revokeObjectURL(next)
    }
  }, [file])

  return url
}
