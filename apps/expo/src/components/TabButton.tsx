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
          "rounded-full border border-background-surface1 px-3 py-1.5 text-xs",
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
        "h-7 whitespace-nowrap rounded-full border px-3 text-xs",
        active
          ? "border-transparent bg-background-surface3 text-primary"
          : "border-border hover:bg-[#34384E]"
      )}
    >
      <Text>{children}</Text>
    </Pressable>
  )
}

export default TabButton
