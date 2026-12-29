import { Box } from 'lucide-react'

interface ProjectColorFieldProps {
  value: string
  onChange: (color: string) => void
}

export default function ProjectColorField({ value, onChange }: ProjectColorFieldProps) {
  return (
    <label
      title="Cor do projeto"
      style={{ backgroundColor: `${value}33`, color: value }}
      className="relative grid size-8 place-items-center rounded-md transition-[filter] hover:brightness-125 has-focus-visible:outline-2 has-focus-visible:outline-indigo-400"
    >
      <Box className="size-[18px]" aria-hidden />
      <input
        type="color"
        aria-label="Cor do projeto"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </label>
  )
}
