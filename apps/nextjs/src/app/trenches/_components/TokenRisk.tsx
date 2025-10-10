import React from "react"
import { AlertTriangle } from "lucide-react"

import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"

type RiskProps = {
  data: TrenchData
}

const Risk = ({ data }: RiskProps) => {
  if (!data.risk || !(data.risk.score > 0 && data.curve_status === CurveStatus.LATEST)) {
    return null
  }
  return (
    <Tooltip>
      <TooltipTrigger>
        <div className="absolute top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 transform cursor-help">
          <AlertTriangle
            className="text-red-500"
            size={12 + data.risk.score * 4} // Size scales from 16px (score 1) to 52px (score 10)
          />
        </div>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="max-w-sm">
        <div className="space-y-2">
          <p className="font-semibold">Risk Score: {data.risk.rugged ? 10 : data.risk.score}/10</p>
          {data.risk.rugged ? (
            <p className="text-xs font-semibold text-red-400">⚠️ RUGGED TOKEN</p>
          ) : (
            <div className="space-y-1">
              {data.risk.risks.map((risk, index) => (
                <p key={index} className="text-muted-foreground text-xs">
                  {risk.description}
                </p>
              ))}
            </div>
          )}
        </div>
      </TooltipContent>
    </Tooltip>
  )
}

export default Risk
