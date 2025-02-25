import React from "react"
import { View } from "react-native"

import { Text } from "~/components/ui/text"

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
            <Square size={12} className="stroke-muted-foreground" />

            <Text className="capitalize">{action.type.toLowerCase()}</Text>
          </>
        ) : action.type === "MODIFY_COLLATERAL" ? (
          <>
            <RefreshCcw size={12} className="stroke-muted-foreground" />

            <Text className="capitalize">{action.type.toLowerCase()}</Text>
          </>
        ) : (
          <>
            <X size={12} className="stroke-muted-foreground" />
            <Text className="capitalize">Close</Text>
          </>
        )}
      </View>
    )
  }

  if (action.is_open)
    return (
      <View className="flex items-center gap-2">
        <Circle size={12} className="stroke-muted-foreground" />
        <Text className="capitalize">Open</Text>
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

      <Text className="capitalize">{action.type.replaceAll("_", " ").toLowerCase()}</Text>
    </View>
  )
}

export default ActionsCell
