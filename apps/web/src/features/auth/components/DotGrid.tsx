import { useEffect, useRef } from 'react'

const CELL_SIZE = 8
const DOT_SIZE = 3
const SHADES = [
  '#000000',
  '#000000',
  '#1a1a1a',
  '#262626',
  '#404040',
  '#404040',
  '#737373',
  '#a3a3a3',
  '#d4d4d4',
  '#ffffff',
]
const FLICKER_RATIO = 0.04
const REDUCED_FLICKER_RATIO = 0.004

function randomShade() {
  return SHADES[Math.floor(Math.random() * SHADES.length)]
}

export default function DotGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let cols = 0
    let total = 0
    let frameId = 0
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const flickerRatio = reduceMotion ? REDUCED_FLICKER_RATIO : FLICKER_RATIO

    const paintDot = (index: number) => {
      ctx.fillStyle = randomShade()
      ctx.fillRect(
        (index % cols) * CELL_SIZE,
        Math.floor(index / cols) * CELL_SIZE,
        DOT_SIZE,
        DOT_SIZE
      )
    }

    const fillGrid = () => {
      const ratio = window.devicePixelRatio || 1
      canvas.width = window.innerWidth * ratio
      canvas.height = window.innerHeight * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      cols = Math.ceil(window.innerWidth / CELL_SIZE)
      total = cols * Math.ceil(window.innerHeight / CELL_SIZE)
      for (let i = 0; i < total; i++) paintDot(i)
    }

    const flicker = () => {
      for (let i = 0; i < total * flickerRatio; i++) paintDot(Math.floor(Math.random() * total))
      frameId = requestAnimationFrame(flicker)
    }

    fillGrid()
    window.addEventListener('resize', fillGrid)
    frameId = requestAnimationFrame(flicker)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', fillGrid)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="fixed inset-0 size-full" />
}
