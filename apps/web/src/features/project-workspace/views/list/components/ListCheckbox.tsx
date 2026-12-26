import { Check, Minus } from 'lucide-react'

interface ListCheckboxProps {
  checked: boolean
  indeterminate?: boolean
  disabled?: boolean
  ariaLabel: string
  onChange: () => void
}

export default function ListCheckbox({
  checked,
  indeterminate = false,
  disabled = false,
  ariaLabel,
  onChange,
}: ListCheckboxProps) {
  const isActive = checked || indeterminate

  return (
    <label className="relative inline-flex size-5 cursor-pointer items-center justify-center">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-label={ariaLabel}
        ref={(el) => {
          if (el) el.indeterminate = indeterminate
        }}
        onChange={onChange}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={`grid size-4 place-items-center rounded-[4px] border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring peer-disabled:opacity-50 ${
          isActive
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-white/20 bg-transparent hover:border-white/40'
        }`}
      >
        {indeterminate ? (
          <Minus className="size-3" strokeWidth={3} />
        ) : (
          checked && <Check className="size-3" strokeWidth={3} />
        )}
      </span>
    </label>
  )
}
