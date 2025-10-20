import React from "react"
import { PanelBottom, PanelRight } from "lucide-react"

import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { cn } from "@shotgun/utils"
import { useSettingsStore } from "@shotgun/zustand"

const TradesPanelToggle = () => {
  const showTradesPanel = useSettingsStore((s) => s.tradesPanel)
  const { setShowTradesPanel } = useSettingsStore((s) => s.actions)

  return (
    <Tooltip>
      <TooltipTrigger className="h-5" asChild>
        <button
          onClick={() => setShowTradesPanel(!showTradesPanel)}
          className={cn(
            "hover:bg-accent text-foreground-secondary hover:text-foreground hidden h-5 items-center gap-1 rounded p-1 lg:flex"
          )}
        >
          {showTradesPanel ? <PanelBottom className="size-3" /> : <PanelRight className="size-3" />}
        </button>
      </TooltipTrigger>
      <TooltipContent>
        {showTradesPanel ? "Collapse Trades Panel" : "Expand Trades Panel"}
      </TooltipContent>
    </Tooltip>
  )
}

export default TradesPanelToggle
