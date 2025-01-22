"use client"

import React, { Dispatch, SetStateAction } from "react"
import { motion } from "framer-motion"
import { LucideProps } from "lucide-react"

import { cn } from "@shotgun/utils"

export type BottomMenuRoute = {
  text: string
  Icon: React.ForwardRefExoticComponent<
    Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>
  >
}

type Props = {
  initialState: [string, Dispatch<SetStateAction<string>>]
  navItems: BottomMenuRoute[]
}

const BottomMenu = ({ navItems, initialState }: Props) => {
  const [selected, setSelected] = initialState

  return (
    <div className="flex h-12 w-full shrink-0 border-t border-border-secondary bg-background">
      {navItems.map((entry) => (
        <button
          key={entry.text}
          onClick={() => setSelected(entry.text)}
          className={cn(
            "relative flex flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 whitespace-nowrap px-2 pb-2 pt-1.5 transition",
            selected === entry.text ? "font-semibold text-primary" : "text-text-secondary"
          )}
        >
          <entry.Icon size={16} className="shrink-0" />

          <p className="text-xxs">{entry.text.toUpperCase()}</p>

          {selected === entry.text && (
            <motion.span
              layoutId="bottom-menu-tab"
              transition={{ duration: 0.3 }}
              className={cn("absolute inset-x-0 top-0 z-10 h-px bg-primary")}
            />
          )}
        </button>
      ))}
    </div>
  )
}

export default BottomMenu
