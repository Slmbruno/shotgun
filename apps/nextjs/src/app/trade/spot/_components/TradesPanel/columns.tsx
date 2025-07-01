import { createColumnHelper } from "@tanstack/react-table"

import { getTimeDifference } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { SpotTradingTradeWithMaxValue } from "."
import AmountCell from "./AmountCell"
import AmountHeader from "./AmountHeader"
import PriceCell from "./PriceCell"
import PriceHeader from "./PriceHeader"

const columnHelper = createColumnHelper<SpotTradingTradeWithMaxValue>()

export const columns = [
  columnHelper.display({
    id: "Amount",
    header: () => <AmountHeader tableId="trades-panel-amount" />,
    cell: ({ row }) => (
      <AmountCell
        tableId="trades-panel-amount"
        type={row.original.kind}
        amount={row.original.volume_sol}
        value={row.original.volume_usd}
      />
    ),
  }),
  columnHelper.display({
    id: "Price",
    header: () => <PriceHeader tableId="trades-panel-price" />,
    cell: ({ row }) => (
      <PriceCell
        tableId="trades-panel-price"
        market_cap={row.original.market_cap_usd}
        value={row.original.price_usd}
      />
    ),
  }),
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => (
      <p className="text-muted-foreground">{formatAddress(row.original.wallet, 1)}</p>
    ),
  }),
  columnHelper.accessor("time", {
    enableSorting: false,
    header: "Age",
    cell: ({ row }) => (
      <p className="text-muted-foreground opacity-60">{getTimeDifference(row.original.time)}</p>
    ),
  }),
]
