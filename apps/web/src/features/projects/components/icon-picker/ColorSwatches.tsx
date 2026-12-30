import { PROJECT_COLORS } from '../../constants/projectColors'
import CustomColorInput from './CustomColorInput'

interface ColorSwatchesProps {
  value: string
  onPreview: (color: string) => void
  onChange: (color: string) => void
}

export default function ColorSwatches({ value, onPreview, onChange }: ColorSwatchesProps) {
  const isPreset = PROJECT_COLORS.some(({ hex }) => hex === value.toLowerCase())

  return (
    <div
      role="group"
      aria-label="Cor do projeto"
      className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 px-3.5 py-3"
    >
      {PROJECT_COLORS.map(({ hex, label }) => (
        <button
          key={hex}
          type="button"
          aria-label={label}
          aria-pressed={hex === value.toLowerCase()}
          title={label}
          onClick={() => onChange(hex)}
          style={{ backgroundColor: hex }}
          className="group grid size-6 place-items-center rounded-full transition-[filter] hover:brightness-115 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          <span className="hidden size-2 rounded-full bg-white group-aria-pressed:block" />
        </button>
      ))}
      <span aria-hidden className="h-5 w-px bg-white/10" />
      <CustomColorInput
        value={value}
        isSelected={!isPreset}
        onPreview={onPreview}
        onChange={onChange}
      />
    </div>
  )
}
