import type { ComponentProps } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'

const button = tv({
  base: 'flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-muted disabled:cursor-wait disabled:opacity-60',
  variants: {
    variant: {
      primary: 'bg-primary font-medium text-void hover:bg-white',
      secondary: 'border border-line bg-card text-foreground hover:bg-hover',
    },
  },
  defaultVariants: {
    variant: 'primary',
  },
})

interface ButtonProps extends ComponentProps<'button'>, VariantProps<typeof button> {}

export default function Button({ variant, className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={button({ variant, className })} {...props} />
}
