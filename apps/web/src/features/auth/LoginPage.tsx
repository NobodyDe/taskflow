import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import { Pencil } from 'lucide-react'
import Button from '@/components/common/Button'
import InputElement from '@/components/common/InputElement'
import PasswordInput from '@/components/common/PasswordInput'
import { useCheckEmail } from '@/features/auth/api/check-email'
import { useLogin } from '@/features/auth/api/login'
import AuthLayout, { AuthHeading } from '@/features/auth/components/AuthLayout'
import SocialLogin from '@/features/auth/components/SocialLogin'
import RegisterPage from './RegisterPage'

type Step = 'email' | 'password' | 'register'

interface EmailStepProps {
  email: string
  onEmailChange: (email: string) => void
  onContinue: (emailExists: boolean) => void
  onRegister: () => void
}

function EmailStep({ email, onEmailChange, onContinue, onRegister }: EmailStepProps) {
  const [error, setError] = useState('')
  const { mutate: checkEmail, isPending } = useCheckEmail()

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!email.includes('@')) {
      setError('Digite um email válido.')
      return
    }
    checkEmail(email, {
      onSuccess: (data) => onContinue(data.userEmailExist),
      onError: () => setError('Não foi possível verificar o email. Tente novamente.'),
    })
  }

  return (
    <>
      <AuthHeading title="Entrar no Taskflow" subtitle="Use o email da sua conta." />
      <form onSubmit={handleSubmit} className="grid gap-2.5">
        <InputElement
          type="email"
          placeholder="nome@empresa.com"
          autoFocus
          value={email}
          error={error}
          onChange={(e) => {
            onEmailChange(e.target.value)
            setError('')
          }}
        />
        <Button type="submit" disabled={isPending}>
          Continuar com email
        </Button>
      </form>
      <hr className="my-4 border-line" />
      <SocialLogin />
      <p className="mt-6 text-sm text-muted">
        Ainda não tem conta?{' '}
        <button
          type="button"
          onClick={onRegister}
          className="font-medium text-foreground hover:underline"
        >
          Criar conta
        </button>
      </p>
    </>
  )
}

interface PasswordStepProps {
  email: string
  onEditEmail: () => void
}

function PasswordStep({ email, onEditEmail }: PasswordStepProps) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { mutate: login, isPending } = useLogin()
  const navigate = useNavigate()

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!password.trim()) {
      setError('Digite sua senha.')
      return
    }
    login(
      { email, password },
      {
        onSuccess: () => navigate('/'),
        onError: () => setError('Email ou senha incorretos.'),
      }
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1 className="text-[22px] font-semibold tracking-tight">Digite sua senha</h1>
      <div className="mt-2.5 mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-line py-1 pr-1.5 pl-3 text-[13px] text-muted">
        <span className="truncate">{email}</span>
        <button
          type="button"
          onClick={onEditEmail}
          aria-label="Trocar email"
          className="p-0.5 transition-colors hover:text-foreground"
        >
          <Pencil size={14} />
        </button>
      </div>
      <PasswordInput
        autoFocus
        value={password}
        error={error}
        onChange={(e) => {
          setPassword(e.target.value)
          setError('')
        }}
      />
      <div className="mt-2 mb-3.5 text-right">
        <button type="button" className="text-[13px] text-muted hover:text-foreground">
          Esqueci minha senha
        </button>
      </div>
      <Button type="submit" disabled={isPending}>
        Entrar
      </Button>
    </form>
  )
}

export default function LoginPage() {
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')

  return (
    <AuthLayout>
      {step === 'email' && (
        <EmailStep
          email={email}
          onEmailChange={setEmail}
          onContinue={(emailExists) => setStep(emailExists ? 'password' : 'register')}
          onRegister={() => setStep('register')}
        />
      )}
      {step === 'password' && <PasswordStep email={email} onEditEmail={() => setStep('email')} />}
      {step === 'register' && <RegisterPage email={email} onLogin={() => setStep('email')} />}
    </AuthLayout>
  )
}
