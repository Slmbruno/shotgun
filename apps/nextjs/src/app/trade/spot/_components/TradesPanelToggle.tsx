import React from "react"
import { PanelBottom, PanelRight } from "lucide-react"

import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { cn } from "@shotgun/utils"
import { useSettingsStore } from "@shotgun/zustand"

const TradesPanelToggle = () => {
  const showTradesPanel = useSettingsStore((s) => s.tradesPanel)
  const { setShowTradesPanel } = useSettingsStore((s) => s.actions)

  return (
    <button
      onClick={() => setShowTradesPanel(!showTradesPanel)}
      className={cn(
        "hover:bg-accent text-foreground-secondary hover:text-foreground flex h-5 items-center gap-1 rounded p-1"
      )}
    >
      <Tooltip>
        <TooltipTrigger className="h-5" asChild>
          <button
            onClick={() => setShowTradesPanel(!showTradesPanel)}
            className={cn(
              "hover:bg-accent text-foreground-secondary hover:text-foreground flex h-5 items-center gap-1 rounded p-1"
            )}
          >
            {showTradesPanel ? (
              <PanelBottom className="size-3" />
            ) : (
              <PanelRight className="size-3" />
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent>
          {showTradesPanel ? "Collapse Trades Panel" : "Expand Trades Panel"}
        </TooltipContent>
      </Tooltip>
    </button>
  )
}

export default TradesPanelToggle
