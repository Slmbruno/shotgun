"use client"

import React from "react"
import { Pressable, PressableProps } from "react-native"

import { cn } from "@shotgun/utils"

import { Text } from "./ui/text"

type Props = {
  active: boolean
  secondary?: boolean
  children: React.ReactNode
} & PressableProps

const TabButton = ({ active, children, secondary, ...props }: Props) => {
  if (secondary)
    return (
      <Pressable
        {...props}
        className={cn(
          "border-background-surface1 rounded-full border px-3 py-1.5 text-xs",
          active ? "bg-background-surface1 text-white" : "bg-background-surface hover:bg-[#34384E]"
        )}
      >
        <Text>{children}</Text>
      </Pressable>
    )

  return (
    <Pressable
      {...props}
      className={cn(
        "h-7 rounded-full border px-3 text-xs whitespace-nowrap",
        active
          ? "bg-background-surface3 text-primary border-transparent"
          : "border-border hover:bg-[#34384E]"
      )}
    >
      <Text>{children}</Text>
    </Pressable>
  )
}

export default TabButton
