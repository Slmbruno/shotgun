import React from "react"
import { View } from "react-native"

import { Text } from "~/components/ui/text"

import { FREntry } from "@shotgun/types/funding-rate"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

type Props = {
  data: FREntry
  protocol: PerpsProtocolKeys
}

const FRCell = ({ data, protocol }: Props) => {
  const percentage = data.stats[protocol]

  if (!percentage)
    return (
      <View className={cn("flex-1 px-3 py-2 text-end")}>
        <Text className="text-muted-foreground">--/--</Text>
      </View>
    )

  return (
    <View
      className={cn("flex-1 px-3 py-2 text-end", {
        "text-muted-foreground": !percentage,
        "bg-[#56FC93]/35": Number(percentage) < 0,
        "bg-[#58DB88]/30": Number(percentage) < -0.01,
        "bg-[#336D4A]/25": Number(percentage) < -0.05,
        "bg-[#7B2A2A]/25": Number(percentage) > 0,
        "bg-[#AB3434]/30": Number(percentage) > 0.01,
        "bg-[#F44747]/35": Number(percentage) > 0.05,
      })}
    >
      <Text>{formatPercentage(percentage, { decimals: 4 })}</Text>
    </View>
  )
}

export default FRCell
