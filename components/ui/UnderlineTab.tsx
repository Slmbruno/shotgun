"use client"

import { motion } from "framer-motion"

import { cn } from "../../utils"

interface Props<T> {
  activeTab: T
  tabs: { value: T; label: string }[]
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
    <div className={cn("relative flex border-b border-border", className)}>
      {tabs.map((tab, index) => (
        <div
          key={index}
          onClick={() => onChange(tab.value)}
          className={cn(
            "relative grid w-full cursor-pointer place-content-center whitespace-nowrap px-3 py-2 transition-all",
            activeTab === tab.value
              ? "pointer-events-none bg-gradient-to-b from-[rgba(62,192,220,0)] to-[rgba(100,123,247,0.05)] font-semibold text-primary"
              : ""
          )}
        >
          {tab.label}

          {activeTab === tab.value && (
            <motion.span
              layoutId={role ?? "underline-tab"}
              transition={{ duration: 0.3 }}
              className={cn(color, "absolute inset-x-0 bottom-0 z-10 h-0.5")}
            />
          )}
        </div>
      ))}
    </div>
  )
}

export default UnderlineTab
