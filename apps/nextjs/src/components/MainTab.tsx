"use client"

import { motion } from "framer-motion"

import { cn } from "@shotgun/utils"

import { Badge } from "./ui/Badge"

interface Props<T> {
  activeTab: T
  tabs: { value: T; label: string | React.ReactNode }[]
  onChange: (tab: T) => void
  onClick?: () => void
  disabled?: boolean
  role?: string
  color?: string
  className?: string
  size?: "small" | "medium" | "large"
  badge?: number
}

const MainTab = <T extends string | null>({
  tabs,
  activeTab,
  role,
  onClick,
  onChange,
  disabled,
  className = "",
  badge,
}: Props<T>) => {
  return (
    <div className={cn("relative flex gap-4 transition-all", className)}>
      {tabs.map((tab, index) => (
        <div
          key={index}
          onClick={() => {
            if (disabled) return

            onChange(tab.value)
            onClick && onClick()
          }}
          className={cn(
            "relative flex w-full cursor-pointer place-content-center items-center justify-center gap-2 px-3 py-2 whitespace-nowrap",
            activeTab === tab.value || disabled
              ? "pointer-events-none"
              : "text-foreground-secondary hover:text-foreground"
          )}
        >
          {tab.label}

          {badge !== undefined && (
            <Badge className={cn("", index === 0 ? "block" : "hidden")}>{badge}</Badge>
          )}

          {activeTab === tab.value && (
            <motion.span
              layoutId={role ?? "main-tab-underline"}
              transition={{ duration: 0.3 }}
              className={cn("bg-primary absolute inset-x-0 bottom-0 z-10 h-0.5 rounded-xs")}
            />
          )}
        </div>
      ))}
    </div>
  )
}

export default MainTab
