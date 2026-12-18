import { useState, type ComponentProps } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import InputElement from './InputElement'

interface PasswordInputProps extends Omit<ComponentProps<'input'>, 'type'> {
  error?: string
}

export default function PasswordInput({ placeholder = 'Senha', ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye

  return (
    <div className="relative">
      <InputElement
        type={visible ? 'text' : 'password'}
        placeholder={placeholder}
        className="pr-10"
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
        className="absolute top-3.5 right-3.5 text-subtle transition-colors hover:text-muted"
      >
        <Icon size={16} />
      </button>
    </div>
  )
}
