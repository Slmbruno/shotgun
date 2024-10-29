import React from "react"

import { useIsDesktop } from "../../hooks"

import { formatAmount } from "../../utils/format"

type Props = {
  data: {
    total_volume: number
    total_orders: number
  }
}
const VolumeCell = ({ data }: Props) => {
  const isDesktop = useIsDesktop()

  return (
    <div className="text-end">
      <p>{formatAmount(data.total_volume, { abbreviate: true })}</p>
      {!isDesktop && <p className="text-text-secondary">{data.total_orders} Orders</p>}
    </div>
  )
}

export default VolumeCell
