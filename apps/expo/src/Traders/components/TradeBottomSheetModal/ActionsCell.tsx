import React from "react"
import { View } from "react-native"

import { TradeAction } from "@shotgun/types"

import { ArrowDown } from "~/lib/icons/ArrowDown"
import { ArrowUp } from "~/lib/icons/ArrowUp"
import { Circle } from "~/lib/icons/Circle"
import { RefreshCcw } from "~/lib/icons/RefreshCcw"
import { Square } from "~/lib/icons/Square"
import { X } from "~/lib/icons/X"

type Props = {
  action: TradeAction
}

const ActionsCell = ({ action }: Props) => {
  if (action.is_close) {
    return (
      <View className="flex items-center gap-2">
        {action.type === "LIQUIDATE" ? (
          <>
            <Square size={12} className="stroke-text-muted" />

            <p className="capitalize">{action.type.toLowerCase()}</p>
          </>
        ) : action.type === "MODIFY_COLLATERAL" ? (
          <>
            <RefreshCcw size={12} className="stroke-text-muted" />

            <p className="capitalize">{action.type.toLowerCase()}</p>
          </>
        ) : (
          <>
            <X size={12} className="stroke-text-muted" />
            <p className="capitalize">Close</p>
          </>
        )}
      </View>
    )
  }

  if (action.is_open)
    return (
      <View className="flex items-center gap-2">
        <Circle size={12} className="stroke-text-muted" />
        <p className="capitalize">Open</p>
      </View>
    )

  return (
    <View className="flex items-center gap-2">
      {action.type === "DECREASE" ? (
        <ArrowDown size={12} className="stroke-[#E9595C]" />
      ) : action.type === "INCREASE" ? (
        <ArrowUp size={12} className="stroke-[#60CA8B]" />
      ) : (
        <RefreshCcw size={12} className="stroke-[#777E8C]" />
      )}

      <p className="capitalize">{action.type.replaceAll("_", " ").toLowerCase()}</p>
    </View>
  )
}

export default ActionsCell
