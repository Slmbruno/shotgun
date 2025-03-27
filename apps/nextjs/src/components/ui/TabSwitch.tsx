"use client"

import { ForwardRefExoticComponent, RefAttributes } from "react"
import { motion } from "framer-motion"
import { LucideProps } from "lucide-react"

import { cn } from "@shotgun/utils"

interface Props<T> {
  tabs: {
    value: T
    label: string
    Icon?: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>
  }[]
  activeTab: T
  size?: "small" | "medium" | "large"
  variant?: "default" | "secondary"
  className?: string
  pillClassname?: string
  buttonClassName?: string
  role?: string
  onChange: (tab: T) => void
}

const TabSwitch = <T extends string>({
  tabs,
  activeTab,
  onChange,
  className = "",
  pillClassname = "",
  buttonClassName = "",
  size = "medium",
  variant = "default",
  role = "switch",
}: Props<T>) => {
  return (
    <div
      className={cn(
        "relative flex gap-1 border border-border-secondary bg-background p-0.5 text-center",
        {
          "h-7 rounded-md": size === "small",
          "h-9 rounded-[10px]": size === "medium",
          "h-10 rounded-[10px]": size === "large",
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
            activeTab === tab.value ? "text-primary" : "text-text-secondary",
            {
              "hover:bg-hover": variant === "default" && activeTab !== tab.value,
              "hover:bg-hover-secondary": variant === "secondary" && activeTab !== tab.value,
            },
            {
              "rounded-md px-1": size === "small",
              "rounded-lg px-2": size === "medium",
              "rounded-lg px-3": size === "large",
            },
            buttonClassName
          )}
        >
          <span className="relative z-10">{tab.Icon ? <tab.Icon size={16} /> : tab.label}</span>

          {activeTab === tab.value && (
            <motion.span
              layoutId={`pill-tab-${role}`}
              transition={{ type: "spring", duration: 0.3 }}
              className={cn(
                "absolute inset-0 z-0 rounded-md text-text",
                {
                  "border border-[#282D42] bg-[#25283F]": variant === "default",
                  "bg-background": variant === "secondary",
                },
                pillClassname
              )}
            />
          )}
        </button>
      ))}
    </div>
  )
}

export default TabSwitch
