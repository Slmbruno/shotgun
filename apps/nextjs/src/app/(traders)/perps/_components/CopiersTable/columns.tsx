import { createColumnHelper } from "@tanstack/react-table"

import Identicon from "~/components/Identicon"
import { Cell } from "~/components/tableCells"

import { getTimeDifference } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { Copier } from "."
import CopyTradeActionsCell from "./CopyTradeActionsCell"

const columnHelper = createColumnHelper<Copier>()

export const columns = [
  columnHelper.display({
    header: "Copy Trading Wallets",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Identicon string={row.original.address} />
        <p>{formatAddress(row.original.address)}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "ROI",
    cell: ({ row }) => <Cell value={row.original.roi} percentage />,
  }),
  columnHelper.display({
    header: "PnL",
    cell: ({ row }) => <Cell value={row.original.pnl} />,
  }),
  columnHelper.display({
    header: "Bought",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell value={row.original.bought} colorCoded={false} />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Sold",
    cell: ({ row }) => <Cell value={row.original.sold} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Tracking Txs",
    cell: ({ row }) => (
      <p className="text-green-300">
        {row.original.txs_sent} / <span className="text-red-300">{row.original.txs_received}</span>
      </p>
    ),
  }),
  columnHelper.display({
    header: "Last Trade",
    cell: ({ row }) => <p>{getTimeDifference(row.original.last_active)}</p>,
  }),
  columnHelper.display({
    header: "Open Positions",
    cell: () => <p>2</p>,
  }),
  columnHelper.display({
    id: "Actions",
    cell: ({ row }) => <CopyTradeActionsCell address={row.original.address} />,
  }),
  columnHelper.display({
    header: "Copied By",
    cell: () => <Identicon string="0xfc18a9ca2da118854f47de5d2e70d0c4e6dc19b0" />,
  }),
]
