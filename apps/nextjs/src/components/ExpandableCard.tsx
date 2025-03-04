import React, { useState } from "react"
import { motion } from "framer-motion"
import { ChevronUp, LucideIcon } from "lucide-react"
import { parseAsStringLiteral, useQueryState } from "nuqs"

import { TradeStatus } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { TabSwitch } from "./ui"

type Props = {
  title: string
  children: React.ReactNode
  Icon?: LucideIcon
  tab?: boolean
  className?: string
}

function ExpandableCard({ className = "", tab, title, children, Icon }: Props) {
  const [isExpanded, setIsExpanded] = useState(true)

  const [activeTab, setActiveTab] = useQueryState(
    "orders",
    parseAsStringLiteral(Object.values(TradeStatus)).withDefault(TradeStatus.OPEN)
  )
  const isDesktop = useIsDesktop()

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
        className="flex cursor-pointer items-center justify-between bg-gradient-to-r from-white/[0.04] to-white/10 px-4 py-2 hover:bg-white/5"
      >
        <div className="flex items-center gap-2">
          {Icon && <Icon className="size-4 stroke-[#777E8C]" />}

          {title}

          {tab && (
            <TabSwitch
              role="orders"
              className="w-fit"
              activeTab={activeTab}
              onChange={setActiveTab}
              size={isDesktop ? "medium" : "small"}
              tabs={[
                { value: TradeStatus.OPEN, label: "Open" },
                { value: TradeStatus.CLOSE, label: "Closed" },
              ]}
            />
          )}
        </div>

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
