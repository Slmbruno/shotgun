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
      <TooltipTrigger className="bg-destructive/[0.16] hover:bg-destructive/30 grid size-6 cursor-default place-content-center rounded">
        <AlertTriangle className="stroke-primary-red" size={16} />
      </TooltipTrigger>

      <TooltipContent side="bottom" className="max-w-sm">
        <div className="space-y-2">
          <p className="text-primary-red font-semibold">
            Risk Score: {data.risk.rugged ? 10 : data.risk.score}/10
          </p>

          {data.risk.rugged ? (
            <p className="text-primary-red text-xs font-semibold"> RUGGED TOKEN</p>
          ) : (
            <div className="space-y-1">
              {data.risk.risks.map((risk, index) => (
                <p key={index} className="text-foreground-secondary text-xs">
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
