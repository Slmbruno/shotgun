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
          "rounded-full border border-background-surface1 px-3 py-1.5 text-xs lg:px-4 lg:py-2 lg:text-sm",
          active ? "bg-background-surface1 text-white" : "bg-background-surface hover:bg-[#34384E]"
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
