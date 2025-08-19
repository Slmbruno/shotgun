import React from "react"
import Image from "next/image"

import { formatSolAmount } from "@shotgun/utils/format"

type Props = {
  data: {
    total_volume: number
    total_orders: number
  }
}
const VolumeCell = ({ data }: Props) => {
  return (
    <div className="text-end">
      <div className="flex items-center gap-2">
        <span>{formatSolAmount(data.total_volume)}</span>
        <Image src="/Solana.svg" alt="SOL" width={16} height={16} />
      </div>
      <p className="text-foreground-tertiary block lg:hidden">{data.total_orders} Orders</p>
    </div>
  )
}

export default VolumeCell
