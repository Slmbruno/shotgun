"use client"

import { motion } from "framer-motion"

import { cn } from "@shotgun/utils"

import { Badge } from "./ui/Badge"

interface Props<T> {
  activeTab: T
  tabs: { value: T; label: string }[]
  onChange: (tab: T) => void
  onClick?: () => void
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
  className = "",
  badge,
}: Props<T>) => {
  return (
    <div className={cn("relative flex gap-4 transition-all", className)}>
      {tabs.map((tab, index) => (
        <div
          key={index}
          onClick={() => {
            onChange(tab.value)
            onClick && onClick()
          }}
          className={cn(
            "relative flex w-full cursor-pointer place-content-center items-center justify-center gap-2 whitespace-nowrap px-3 py-2",
            activeTab === tab.value ? "pointer-events-none" : "text-muted-foreground"
          )}
        >
          {tab.label}

          {badge !== undefined && index === 0 && (
            <Badge className="size-5 bg-[#1F243C]! text-[#9BAFFE]">{badge}</Badge>
          )}

          {activeTab === tab.value && (
            <motion.span
              layoutId={role ?? "main-tab-underline"}
              transition={{ duration: 0.3 }}
              className={cn("absolute inset-x-0 bottom-0 z-10 h-0.5 rounded-xs bg-primary")}
            />
          )}
        </div>
      ))}
    </div>
  )
}

export default MainTab
