"use client"

import { ForwardRefExoticComponent, RefAttributes } from "react"
import { motion } from "framer-motion"
import { LucideProps } from "lucide-react"

import { cn } from "@shotgun/utils"

type Tab<T> = {
  value: T
  label: string
  Icon?: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>
}

interface Props<T> {
  tabs: Tab<T>[]
  activeTab: T
  onChange: (tab: T) => void
  role?: string
  size?: "sm" | "md" | "lg"
  className?: string
  buttonClassName?: string
}

//TODO: convert to use Radix UI
const TabSwitch = <T extends string>({
  tabs,
  activeTab,
  onChange,
  className = "",
  buttonClassName = "",
  size = "md",
  role = "switch",
}: Props<T>) => {
  return (
    <div
      className={cn(
        "bg-muted relative flex gap-1 text-center",
        {
          "h-7 rounded-md": size === "sm",
          "h-9 rounded-lg p-1": size === "md",
          "h-10 rounded-[10px]": size === "lg",
        },
        className
      )}
    >
      {tabs.map((tab, index) => (
        <button
          key={index}
          onClick={(e) => {
            e.stopPropagation()
            onChange(tab.value)
          }}
          className={cn(
            "relative grid w-full place-content-center whitespace-nowrap transition",
            activeTab === tab.value ? "text-secondary-foreground" : "text-muted-foreground",
            {
              "rounded-md px-1": size === "sm",
              "rounded-lg px-3 py-1": size === "md",
              "rounded-lg px-3": size === "lg",
            },
            buttonClassName
          )}
        >
          <span className="relative z-10">{tab.Icon ? <tab.Icon size={16} /> : tab.label}</span>

          {activeTab === tab.value && (
            <motion.span
              layoutId={`pill-tab-${role}`}
              transition={{ type: "spring", duration: 0.3 }}
              className="bg-secondary absolute inset-0 z-0 rounded-md"
            />
          )}
        </button>
      ))}
    </div>
  )
}

export default TabSwitch
