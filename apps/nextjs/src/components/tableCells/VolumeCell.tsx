import React from "react"

import { formatAmount } from "@shotgun/utils/format"

type Props = {
  data: {
    total_volume: number
    total_orders: number
  }
}
const VolumeCell = ({ data }: Props) => {
  return (
    <div className="text-end">
      <p>{formatAmount(data.total_volume, { abbreviate: true })}</p>
      <p className="text-foreground-tertiary block lg:hidden">{data.total_orders} Orders</p>
    </div>
  )
}

export default VolumeCell
