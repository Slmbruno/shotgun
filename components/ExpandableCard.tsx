import React, { useState } from "react"
import { motion } from "framer-motion"
import { ChevronUp } from "lucide-react"

import { cn } from "~/utils"

interface Props {
  title: string
  children: React.ReactNode
  totalSize?: number
  totalSelected?: number
  className?: string
  expanded?: boolean
}

function ExpandableCard({ className, title, children }: Props) {
  const [isExpanded, setIsExpanded] = useState(true)

  return (
    <div
      className={cn(
        "flex flex-col overflow-clip rounded-xl border border-border-secondary bg-white/[0.02]",
        isExpanded ? "min-h-0 flex-1" : "",
        className
      )}
    >
      <header
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex cursor-pointer items-center justify-between bg-gradient-to-r from-[rgba(255,255,255,0.04)] to-[rgba(255,255,255,0.1)] px-4 py-2 hover:bg-white/5"
      >
        {title}

        <div className="grid content-center p-1">
          <motion.div
            initial={{ rotate: 0, transformOrigin: "center" }}
            animate={{ rotate: isExpanded ? 0 : 180 }}
            transition={{ duration: 0.2 }}
            style={{ display: "inline-block" }}
          >
            <ChevronUp size={16} className="stroke-text-secondary" />
          </motion.div>
        </div>
      </header>

      {isExpanded && <div className="min-h-0 flex-1">{children}</div>}
    </div>
  )
}

export default ExpandableCard
