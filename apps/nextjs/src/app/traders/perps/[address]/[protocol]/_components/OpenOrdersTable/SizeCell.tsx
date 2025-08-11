import { Row } from "@tanstack/react-table"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Trade } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { formatAmount } from "@shotgun/utils/format"

type Props = {
  row: Row<Trade>
}

const SizeCell = ({ row }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const isHyperLiquid = row.original.protocol === PerpsProtocolKeys.HYPERLIQUID

  const sizeAmount = isHyperLiquid
    ? row.original.uiSize
    : row.original.size / row.original.entry_price

  const sizeValue = isHyperLiquid
    ? row.original.uiSize * (row.original.index_token.price ?? 0)
    : row.original.size

  return (
    <div className="flex flex-col gap-1">
      <p className="text-base font-medium">{formatCurrency(sizeValue, { precision: 2 })}</p>
      <p className="text-foreground-tertiary text-xs">
        {formatAmount(sizeAmount, {
          precision: 2,
        })}{" "}
        {row.original.index_token.denom}
      </p>
    </div>
  )
}

export default SizeCell
