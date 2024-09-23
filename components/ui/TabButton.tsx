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
        'h-7 whitespace-nowrap rounded-full border px-3 text-xs',
        active
          ? 'border-transparent bg-background-surface3 text-primary lg:font-semibold'
          : 'border-border hover:bg-[#34384E]'
      )}
    >
      {children}
    </button>
  )
}

export default TabButton
