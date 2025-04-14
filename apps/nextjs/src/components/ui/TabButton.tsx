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
          active ? "text-primary bg-white/[0.04]" : "bg-transparent text-white"
        )}
      >
        {children}
      </button>
    )

  return (
    <button
      {...props}
      className={cn(
        "h-7 rounded-full border px-3 text-xs whitespace-nowrap",
        active
          ? "bg-background-surface3 text-primary border-transparent lg:font-semibold"
          : "border-border hover:bg-[#34384E]"
      )}
    >
      {children}
    </button>
  )
}

export default TabButton
