import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Trade } from "@shotgun/types"
import { formatAmount } from "@shotgun/utils/format"

type Props = {
  data: Trade
}
const OrdersSizeCell = ({ data }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="flex flex-col gap-1">
      <p className="text-base font-medium">{formatCurrency(data.size, { precision: 2 })}</p>
      <p className="text-foreground-tertiary text-xs">
        {formatAmount(data.size / data.entry_price, {
          precision: 2,
        })}{" "}
        {data.index_token.denom}
      </p>
    </div>
  )
}

export default OrdersSizeCell
