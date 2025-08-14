"use client"

import Image from "next/image"
import { motion } from "framer-motion"
import { LucideIcon } from "lucide-react"

import { cn } from "@shotgun/utils"

type Tab<T> = {
  value: T
  label: string
  Icon?: LucideIcon
  image?: string
}

interface Props<T> {
  tabs: Tab<T>[]
  activeTab: T
  onChange: (tab: T) => void
  role?: string
  size?: "sm" | "md" | "lg"
  className?: string
  buttonClassName?: string
  variant?: "buy-sell"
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
  variant,
}: Props<T>) => {
  return (
    <div
      className={cn(
        "border-input relative flex gap-1 border text-center",
        {
          "h-7 rounded-md": size === "sm",
          "h-9 rounded-md p-[3px]": size === "md",
          "h-10 rounded-[10px]": size === "lg",
        },
        className
      )}
    >
      {tabs.map((tab, index) => (
        <button
          key={index}
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onChange(tab.value)
          }}
          className={cn(
            "relative grid w-full place-content-center text-xs whitespace-nowrap transition lg:text-sm",
            activeTab === tab.value
              ? "text-foreground font-semibold"
              : "text-foreground-secondary hover:bg-accent",
            {
              "rounded-md px-1": size === "sm",
              "rounded-lg px-3 py-1": size === "md",
              "rounded-lg px-3": size === "lg",
              "text-positive":
                variant && (activeTab === "buy" || activeTab === "long") && activeTab === tab.value,
              "text-destructive":
                variant &&
                (activeTab === "sell" || activeTab === "short") &&
                activeTab === tab.value,
            },
            buttonClassName
          )}
        >
          <div className="relative z-10 flex items-center gap-2">
            {tab.Icon ? (
              <tab.Icon size={16} className="rounded-full" />
            ) : tab.image ? (
              <Image
                src={tab.image}
                alt={tab.label}
                width={16}
                height={16}
                className="bg-foreground rounded-full"
              />
            ) : null}

            <p>{tab.label}</p>
          </div>

          {activeTab === tab.value && (
            <motion.span
              layoutId={`pill-tab-${role}`}
              transition={{ type: "spring", duration: 0.3 }}
              className={cn(
                "bg-border-secondary absolute inset-0 z-0 rounded-xs transition-colors",
                {
                  "bg-positive/10":
                    variant === "buy-sell" && (activeTab === "buy" || activeTab === "long"),
                  "bg-destructive/10":
                    variant === "buy-sell" && (activeTab === "sell" || activeTab === "short"),
                }
              )}
            />
          )}
        </button>
      ))}
    </div>
  )
}

export default TabSwitch
