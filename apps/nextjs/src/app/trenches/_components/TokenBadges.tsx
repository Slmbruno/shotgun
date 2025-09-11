import React from "react"
import { ChefHat, Crosshair, Ghost, UserRoundCheck } from "lucide-react"

import { Badge } from "~/components/ui/Badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TrenchData } from "@shotgun/types/trenches"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

export const TokenBadges = ({ data, className }: { data: TrenchData; className?: string }) => {
  return (
    <div className={cn("flex w-full items-center justify-between", className)}>
      <Tooltip>
        <TooltipTrigger>
          <Badge
            variant="outline"
            className={cn("h-5", data.top_10_percent > 15 ? "text-destructive" : "text-primary")}
          >
            <UserRoundCheck className="size-3" />
            {formatPercentage(data.top_10_percent, { decimals: 0 })}
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <p>Top 10 Holders</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger>
          <Badge
            variant="outline"
            className={cn("h-5", data.dev_percent > 25 ? "text-destructive" : "text-primary")}
          >
            <ChefHat className="size-3" />
            {formatPercentage(data.dev_percent, { decimals: 0 })}
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <p>Dev Holding</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger>
          <Badge
            variant="outline"
            className={cn("h-5", data.snipers_percent > 5 ? "text-destructive" : "text-primary")}
          >
            <Crosshair className="size-3" />
            {formatPercentage(data.snipers_percent, { decimals: 0 })}
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <p>Snipers</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger>
          <Badge
            variant="outline"
            className={cn("h-5", data.insiders_percent > 5 ? "text-destructive" : "text-primary")}
          >
            <Ghost className="size-3" />
            {formatPercentage(data.insiders_percent, { decimals: 0 })}
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <p>Insiders</p>
        </TooltipContent>
      </Tooltip>
    </div>
  )
}
