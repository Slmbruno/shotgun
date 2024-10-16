import React from "react"

import { SizeCell } from "../../../components/tableCells"
import { useCurrencyFormatter, useIsDesktop } from "../../../hooks"
import { Trade } from "../../../types"

type Props = {
  data: Trade
}
const OrdersSizeCell = ({ data }: Props) => {
  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  if (isDesktop) return <p>{formatCurrency(data.size, { abbreviate: true })}</p>

  return <SizeCell data={data} />
}

export default OrdersSizeCell
