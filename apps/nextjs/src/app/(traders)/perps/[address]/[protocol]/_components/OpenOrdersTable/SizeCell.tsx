import { Row } from "@tanstack/react-table"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Trade } from "@shotgun/types"
import { formatAmount } from "@shotgun/utils/format"

type Props = {
  row: Row<Trade>
}

const SizeCell = ({ row }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="flex flex-col gap-1">
      <p className="text-base font-medium">{formatCurrency(row.original.size, { precision: 2 })}</p>
      <p className="text-muted-foreground text-xs">
        {formatAmount(row.original.size / row.original.entry_price, {
          precision: 2,
        })}{" "}
        {row.original.index_token.denom}
      </p>
    </div>
  )
}

export default SizeCell
