import { createColumnHelper } from "@tanstack/react-table"

import { formatAddress } from "@shotgun/utils/format"

import { SpotTradingTradeWithMaxValue } from "."
import { TimeAgo } from "../AllTradesTable/columns"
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
      <p className="text-foreground-tertiary group-hover:text-foreground group-hover:underline">
        {formatAddress(row.original.wallet, 1)}
      </p>
    ),
  }),
  columnHelper.accessor("time", {
    enableSorting: false,
    header: "Age",
    cell: ({ row }) => <TimeAgo timestamp={row.original.time} />,
  }),
]
