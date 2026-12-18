import type { ReactNode } from 'react'
import DotGrid from './DotGrid'

interface AuthHeadingProps {
  title: string
  subtitle?: string
}

export function AuthHeading({ title, subtitle }: AuthHeadingProps) {
  return (
    <header className="mb-5">
      <h1 className="text-[22px] font-semibold tracking-tight">{title}</h1>
      {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
    </header>
  )
}

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-void px-4 py-10">
      <DotGrid />
      <section className="relative w-full max-w-[400px] rounded-2xl border border-line bg-card px-6 pt-8 pb-7 text-center sm:px-8">
        <div className="mx-auto mb-5 flex size-12 items-center justify-center rounded-full border border-line font-semibold tracking-tight">
          TF
        </div>
        {children}
        <p className="mt-5 text-xs leading-relaxed text-subtle">
          Ao continuar, você concorda com os Termos de uso e a Política de privacidade.
        </p>
      </section>
    </main>
  )
}
