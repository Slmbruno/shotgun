"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronUp } from "lucide-react"

import { cn } from "../utils"

// Deprecated ???
const Dropdown = ({
  children,
  name,
  show = true,
}: {
  children: React.ReactNode
  name: string
  sub?: string
  show?: boolean
}) => {
  const [showDropdown, setShowDropdown] = useState(show)

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border-secondary",
        showDropdown ? "min-h-0 flex-1" : "" // apply flex-1 only when the dropdown is open
      )}
    >
      <header
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex w-full cursor-pointer justify-between border-b border-border-background bg-gradient-to-r from-[rgba(255,255,255,0.04)] to-[rgba(255,255,255,0.1)] px-4 py-2"
      >
        <p>{name}</p>

        <div className="grid content-center p-1">
          <motion.div
            initial={{ rotate: 0, transformOrigin: "center" }}
            animate={{ rotate: showDropdown ? 0 : 180 }}
            transition={{ duration: 0.2 }}
            style={{ display: "inline-block" }}
          >
            <ChevronUp size={16} className="stroke-text-secondary" />
          </motion.div>
        </div>
      </header>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ maxHeight: 0, opacity: 0 }}
            animate={{ maxHeight: "1000px", opacity: 1 }} // Set a large enough value for maxHeight
            exit={{ maxHeight: 0, opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="custom-scrollbar overflow-auto"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Dropdown
