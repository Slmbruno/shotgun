import { createColumnHelper } from "@tanstack/react-table"

import { SpotTradingTradeWithMaxValue } from "../../_hooks/useTradesData"

import { TimeAgo } from "~/app/trade/spot/_components/AllTradesTable/columns"
import TraderCell from "~/app/trade/spot/_components/TradesPanel/TraderCell"

import { useSettingsStore } from "@shotgun/zustand"

import AmountCell from "./AmountCell"
import AmountHeader from "./AmountHeader"
import PriceCell from "./PriceCell"
import PriceHeader from "./PriceHeader"

const CompactModeSetter: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const compactMode = useSettingsStore((s) => s.trading.compactMode)
  return <div className={compactMode ? "truncate text-xs" : undefined}>{children}</div>
}

const columnHelper = createColumnHelper<SpotTradingTradeWithMaxValue>()

export const columns = [
  columnHelper.display({
    id: "Amount",
    header: () => <AmountHeader tableId="trades-panel-amount" />,
    cell: ({ row }) => {
      return (
        <CompactModeSetter>
          <AmountCell
            isSol
            tableId="trades-panel-amount"
            type={row.original.kind}
            amount={row.original.volume.sol ?? 0}
            value={row.original.volume.usd}
            tx={row.original.tx}
          />
        </CompactModeSetter>
      )
    },
  }),
  columnHelper.display({
    id: "Price",
    header: () => <PriceHeader tableId="trades-panel-price" />,
    cell: ({ row }) => (
      <CompactModeSetter>
        <PriceCell tableId="trades-panel-price" value={row.original.price.usd} />
      </CompactModeSetter>
    ),
  }),
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => (
      <CompactModeSetter>
        <TraderCell wallet={row.original.wallet} kind={row.original.kind} />
      </CompactModeSetter>
    ),
  }),
  columnHelper.accessor("time", {
    enableSorting: false,
    header: "Age",
    cell: ({ row }) => (
      <CompactModeSetter>
        <span className="flex items-center gap-1">
          <TimeAgo timestamp={row.original.time} hash={row.original.tx} />
        </span>
      </CompactModeSetter>
    ),
  }),
]
