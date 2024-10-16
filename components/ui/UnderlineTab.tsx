"use client"

import { motion } from "framer-motion"

import { cn } from "../../utils"

interface Props<T> {
  activeTab: T
  tabs: { value: T; label: string }[]
  onChange: (tab: T) => void
  role?: string
  color?: string
  size?: "small" | "medium" | "large"
}

const UnderlineTab = <T extends string | null>({
  tabs,
  color = "bg-text",
  activeTab,
  onChange,
}: Props<T>) => {
  return (
    <div className="relative flex border-b border-border">
      {tabs.map((tab, index) => (
        <div
          key={index}
          onClick={() => onChange(tab.value)}
          className={cn(
            "relative grid w-full cursor-pointer place-content-center whitespace-nowrap px-3 py-1 transition",
            activeTab === tab.value
              ? "pointer-events-none font-semibold text-text"
              : "text-text-secondary"
          )}
        >
          {tab.label}

          {activeTab === tab.value && (
            <motion.span
              layoutId="underline-tab"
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
