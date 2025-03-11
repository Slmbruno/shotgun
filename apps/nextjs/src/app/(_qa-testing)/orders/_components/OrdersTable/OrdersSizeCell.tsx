import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { SizeCell } from "~/components/tableCells"

import { Trade } from "@shotgun/types"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

type Props = {
  data: Trade
}
const OrdersSizeCell = ({ data }: Props) => {
  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  if (isDesktop) return <p>{formatCurrency(data.size, { abbreviate: !isDesktop })}</p>

  return <SizeCell data={data} />
}

export default OrdersSizeCell
