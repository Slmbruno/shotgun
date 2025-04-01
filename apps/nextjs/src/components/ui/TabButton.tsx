"use client"

import React from "react"

import { cn } from "@shotgun/utils"

type Props = {
  active: boolean
  secondary?: boolean
} & React.ButtonHTMLAttributes<HTMLButtonElement>

const TabButton = ({ active, children, secondary, ...props }: Props) => {
  if (secondary)
    return (
      <button
        {...props}
        className={cn(
          "h-9 rounded-lg px-3 text-xs lg:text-sm",
          active ? "bg-white/[0.04] text-primary" : "bg-transparent text-white"
        )}
      >
        {children}
      </button>
    )

  return (
    <button
      {...props}
      className={cn(
        "h-7 whitespace-nowrap rounded-full border px-3 text-xs",
        active
          ? "border-transparent bg-background-surface3 text-primary lg:font-semibold"
          : "border-border hover:bg-[#34384E]"
      )}
    >
      {children}
    </button>
  )
}

export default TabButton
