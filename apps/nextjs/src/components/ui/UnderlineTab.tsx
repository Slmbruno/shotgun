"use client"

import { motion } from "framer-motion"
import { LucideIcon } from "lucide-react"

import { cn } from "@shotgun/utils"

interface Props<T> {
  activeTab: T
  tabs: { value: T; label: string; Icon?: LucideIcon }[]
  onChange: (tab: T) => void
  role?: string
  color?: string
  className?: string
  size?: "small" | "medium" | "large"
}

const UnderlineTab = <T extends string | null>({
  tabs,
  color = "bg-text",
  activeTab,
  role,
  onChange,
  className = "",
}: Props<T>) => {
  return (
    <div className={cn("relative flex border-b border-white/10", className)}>
      {tabs.map((tab, index) => (
        <div
          key={index}
          onClick={() => onChange(tab.value)}
          className={cn(
            "relative flex w-full cursor-pointer place-content-center items-center gap-1 p-3 whitespace-nowrap transition-all",
            activeTab === tab.value
              ? "pointer-events-none bg-linear-to-b from-[rgba(62,192,220,0)] to-[rgba(100,123,247,0.05)] font-bold"
              : "text-muted-foreground"
          )}
        >
          {tab.Icon && <tab.Icon size={16} />}
          {tab.label}

          {activeTab === tab.value && (
            <motion.span
              layoutId={role ?? "underline-tab"}
              transition={{ duration: 0.3 }}
              className={cn(color, "absolute inset-x-0 bottom-0 z-10 h-px")}
            />
          )}
        </div>
      ))}
    </div>
  )
}

export default UnderlineTab
