import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Button from '@/components/common/Button'
import InputElement from '@/components/common/InputElement'
import PasswordInput from '@/components/common/PasswordInput'
import { useCreateAccount } from '@/features/auth/api/create-account'
import { AuthHeading } from '@/features/auth/components/AuthLayout'

const AVATAR_COLORS = ['#fafafa', '#4f8ef7', '#9b5de5', '#00c896', '#f7c948', '#e05c7a']

const nameField = z
  .string()
  .min(3, 'Use pelo menos 3 caracteres.')
  .regex(/^\D+$/, 'Não use números.')

const accountSchema = z
  .object({
    first_name: nameField,
    last_name: nameField,
    position: nameField,
    email: z.email('Digite um email válido.'),
    password: z.string().min(8, 'Use pelo menos 8 caracteres.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas precisam ser iguais.',
    path: ['confirmPassword'],
  })

type AccountForm = z.infer<typeof accountSchema>

interface RegisterPageProps {
  email: string
  onLogin: () => void
}

export default function RegisterPage({ email, onLogin }: RegisterPageProps) {
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0])
  const [serverError, setServerError] = useState('')
  const { mutate: createAccount, isPending } = useCreateAccount()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AccountForm>({
    resolver: zodResolver(accountSchema),
    defaultValues: { email },
  })

  function handleCreateAccount(data: AccountForm) {
    createAccount(
      {
        first_name: data.first_name,
        last_name: data.last_name,
        position: data.position,
        color_hex: avatarColor,
        email: data.email,
        password: data.password,
      },
      {
        onSuccess: () => navigate('/', { replace: true }),
        onError: () => setServerError('Não foi possível criar a conta. Tente novamente.'),
      }
    )
  }

  return (
    <>
      <AuthHeading title="Criar conta" subtitle="Leva menos de um minuto." />
      <form onSubmit={handleSubmit(handleCreateAccount)} className="grid gap-2">
        <div className="grid grid-cols-2 gap-2">
          <InputElement
            placeholder="Nome"
            autoFocus
            {...register('first_name')}
            error={errors.first_name?.message}
          />
          <InputElement
            placeholder="Sobrenome"
            {...register('last_name')}
            error={errors.last_name?.message}
          />
        </div>
        <InputElement
          type="email"
          placeholder="nome@empresa.com"
          {...register('email')}
          error={errors.email?.message}
        />
        <InputElement
          placeholder="Cargo, ex: Frontend Developer"
          {...register('position')}
          error={errors.position?.message}
        />

        <div className="flex items-center justify-between py-1.5">
          <span className="text-[13px] text-muted">Cor do avatar</span>
          <div className="flex gap-2">
            {AVATAR_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Cor ${color}`}
                aria-pressed={avatarColor === color}
                onClick={() => setAvatarColor(color)}
                className="size-[18px] rounded-full outline-offset-2 aria-pressed:outline-1 aria-pressed:outline-foreground"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <PasswordInput
            autoComplete="new-password"
            {...register('password')}
            error={errors.password?.message}
          />
          <PasswordInput
            placeholder="Confirmar"
            autoComplete="new-password"
            {...register('confirmPassword')}
            error={errors.confirmPassword?.message}
          />
        </div>

        {serverError && <p className="text-left text-xs text-danger">{serverError}</p>}
        <Button type="submit" disabled={isPending} className="mt-2">
          Criar conta
        </Button>
      </form>
      <p className="mt-5 text-sm text-muted">
        Já tem conta?{' '}
        <button
          type="button"
          onClick={onLogin}
          className="font-medium text-foreground hover:underline"
        >
          Entrar
        </button>
      </p>
    </>
  )
}
