import React from 'react'
import { Slot } from '@radix-ui/react-slot'

import { cn } from '../../utils'

type ButtonSizes = 'small' | 'medium' | 'large'
type ButtonVariant = 'primary' | 'secondary' | 'clear' | 'error' | 'custom'

type Props = {
  className?: string
  size?: ButtonSizes
  asChild?: boolean
  variant?: ButtonVariant
} & React.ButtonHTMLAttributes<HTMLButtonElement>

const Button = ({
  asChild = false,
  className = '',
  size = 'medium',
  variant = 'primary',
  ...restProps
}: Props) => {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      {...restProps}
      className={cn(
        'cursor-pointer px-4 py-2 disabled:pointer-events-none disabled:opacity-60',
        className,
        {
          ['h-8 rounded-[10px] text-xs']: size === 'small',
          ['h-9 rounded-[10px] text-sm']: size === 'medium',
          ['h-12 rounded-md text-base']: size === 'large',
        },
        {
          ['bg-primary text-background hover:bg-primary-hover disabled:bg-primary-dark']:
            variant === 'primary',
          ['bg-secondary text-text hover:bg-secondary-hover disabled:bg-secondary-dark']:
            variant === 'secondary',
          ['border border-border bg-transparent text-text hover:bg-hover-secondary']:
            variant === 'clear',
          ['bg-loss hover:bg-loss-hover disabled:bg-loss-dark']: variant === 'error',
          ['border border-[#282D42] bg-[#25283F] hover:bg-hover-surface1']: variant === 'custom',
        }
      )}
    />
  )
}

export default Button
