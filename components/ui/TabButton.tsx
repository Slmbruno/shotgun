'use client'

import React from 'react'

import { cn } from '../../utils'

type Props = {
  active: boolean
} & React.ButtonHTMLAttributes<HTMLButtonElement>

const TabButton = ({ active, children, ...props }: Props) => {
  return (
    <button
      {...props}
      className={cn(
        'whitespace-nowrap rounded-full bg-primary px-3 py-1',
        active
          ? 'bg-primary text-background'
          : 'bg-background-surface1 text-text-secondary hover:bg-[#34384E]'
      )}
    >
      {children}
    </button>
  )
}

export default TabButton
