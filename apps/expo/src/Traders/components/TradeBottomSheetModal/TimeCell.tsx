import { Linking, TouchableOpacity } from "react-native"

import { useDateFormatter, useTimeFormatter } from "@shotgun/hooks"

import { Text } from "~/components/ui/text"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { TradeAction } from "@shotgun/types"

import { ArrowUpRight } from "~/lib/icons/ArrowUpRight"

type Props = {
  action: TradeAction
}

const TimeCell = ({ action }: Props) => {
  const { formatDate } = useDateFormatter()
  const formatTime = useTimeFormatter()

  const handlePress = () => {
    const url = PERPS_PROTOCOLS[action.protocol].explorer + action.tx_hash
    Linking.openURL(url).catch((err) => console.error("Failed to open URL:", err))
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
    >
      <Text style={{ color: "#5689D6", textDecorationLine: "underline" }}>
        {formatDate(action.block_time)} |{" "}
        {formatTime(action.block_time, {
          year: "numeric",
          hour: "numeric",
          minute: "numeric",
          hour12: false,
        }).replace(":", "h")}
      </Text>
      <ArrowUpRight size={12} color="#A0A0A0" /> {/* Adjust color to match muted text */}
    </TouchableOpacity>
  )
}

export default TimeCell
