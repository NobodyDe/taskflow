import { useEffect, useRef } from 'react'

interface CustomColorInputProps {
  value: string
  isSelected: boolean
  onPreview: (color: string) => void
  onChange: (color: string) => void
}

export default function CustomColorInput({
  value,
  isSelected,
  onPreview,
  onChange,
}: CustomColorInputProps) {
  const input = useRef<HTMLInputElement>(null)
  const unsaved = useRef<string | null>(null)
  const save = useRef(onChange)

  useEffect(() => {
    save.current = onChange
  })

  // O onChange do React dispara a cada movimento no seletor do navegador. O evento nativo
  // `change` dispara uma vez, quando a pessoa termina de escolher.
  useEffect(() => {
    const element = input.current
    function commit() {
      if (unsaved.current) save.current(unsaved.current)
      unsaved.current = null
    }
    element?.addEventListener('change', commit)
    return () => {
      element?.removeEventListener('change', commit)
      commit()
    }
  }, [])

  return (
    <label
      title="Outra cor"
      className="relative grid size-6 place-items-center rounded-full bg-[conic-gradient(#f44,#fa0,#fe0,#4d4,#0cc,#48f,#b4f,#f4a,#f44)] transition-[filter] hover:brightness-115 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-indigo-400"
    >
      {isSelected && (
        <span
          aria-hidden
          style={{ backgroundColor: value }}
          className="size-3.5 rounded-full border-2 border-white"
        />
      )}
      <input
        ref={input}
        type="color"
        aria-label="Outra cor"
        value={value}
        onChange={(event) => {
          unsaved.current = event.target.value
          onPreview(event.target.value)
        }}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </label>
  )
}
