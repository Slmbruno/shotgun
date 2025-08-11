import { createColumnHelper } from "@tanstack/react-table"
import { Edit, Trash } from "lucide-react"

import Identicon from "~/components/Identicon"
import { Cell } from "~/components/tableCells"
import CopyButton from "~/components/ui/CopyButton"

import { formatAddress, formatAmount } from "@shotgun/utils/format"

import { StrategyWallet } from "../../../types"

const columnHelper = createColumnHelper<StrategyWallet>()

export const columns = [
  columnHelper.display({
    header: "Wallet",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Identicon string={row.original.address} />

        <p>{row.original.name ?? formatAddress(row.original.address)}</p>
        <CopyButton text={row.original.address} />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Balance",
    cell: ({ row }) => <Cell value={row.original.balance} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Realized PnL",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell value={row.original.pnl} />
        <Cell value={row.original.pnl_change} percentage />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Unrealized PnL",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell value={row.original.unrealized_pnl} />
        <Cell value={row.original.pnl_change} percentage />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Total Invested",
    cell: ({ row }) => <Cell value={row.original.invested} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Win Rate",
    cell: ({ row }) => <Cell value={row.original.win_rate} percentage colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Total Orders",
    cell: ({ row }) => <p>{formatAmount(row.original.orders)}</p>,
  }),
  columnHelper.display({
    header: "Best Assets",
    cell: () => <div className="flex"></div>,
  }),
  columnHelper.display({
    header: "Actions",
    cell: () => (
      <div className="flex gap-1">
        <button className="p-1.5">
          <Edit size={12} className="text-foreground-tertiary" />
        </button>
        <button className="p-1.5">
          <Trash size={12} className="text-foreground-tertiary" />
        </button>
      </div>
    ),
  }),
]
