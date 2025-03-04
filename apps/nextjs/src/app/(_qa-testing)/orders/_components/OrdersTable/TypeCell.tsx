import React from "react"

import { Badge } from "~/components/ui/Badge"

import { Trade } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

type Props = {
  data: Trade
}

const TypeCell = ({ data }: Props) => {
  const isDesktop = useIsDesktop()

  return (
    <Badge
      className={cn(
        data.is_long ? "bg-[#60CA8B]/10 text-[#60CA8B]" : "bg-[#E9595C]/10 text-[#E9595C]"
      )}
    >
      {isDesktop ? (data.is_long ? "LONG" : "SHORT") : data.is_long ? "L" : "S"}
    </Badge>
  )
}

export default TypeCell
