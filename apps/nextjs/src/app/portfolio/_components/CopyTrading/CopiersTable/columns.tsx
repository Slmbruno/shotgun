import { createColumnHelper } from "@tanstack/react-table"

import Identicon from "~/components/Identicon"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell } from "~/components/tableCells"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { TraderType } from "@shotgun/types"
import { getTimeDifference } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { Copier } from "."
import CopyTradeActionsCell from "./CopyTradeActionsCell"

const columnHelper = createColumnHelper<Copier>()

export const columns = [
  columnHelper.display({
    header: "CopyTrading Wallets",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Identicon string={row.original.address} size={32} />
        <div>
          <p>{formatAddress(row.original.address)}</p>
          <div className="flex items-center gap-1">
            <p className="text-foreground-tertiary">{formatAddress(row.original.address)}</p>
            <CopyButton text={row.original.address} size={12} />
          </div>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Type",
    cell: ({ row }) => (
      <Badge
        className={
          row.original.type === TraderType.PERPS
            ? "bg-[#AB99DE14] text-[#AB99DE]"
            : "bg-[#E9998614] text-[#E99986]"
        }
      >
        {row.original.type}
      </Badge>
    ),
  }),
  columnHelper.accessor("roi", {
    header: () => <MinMaxPopver title="ROI" />,
    cell: ({ row }) => <Cell value={row.original.roi} percentage />,
  }),
  columnHelper.accessor("pnl", {
    header: () => <MinMaxPopver title="PnL" />,

    cell: ({ row }) => <Cell value={row.original.pnl} />,
  }),
  columnHelper.accessor("bought", {
    header: () => <MinMaxPopver title="Bought" />,
    cell: ({ row }) => (
      <div className="text-end">
        <Cell value={row.original.bought} colorCoded={false} />
      </div>
    ),
  }),
  columnHelper.accessor("sold", {
    header: () => <MinMaxPopver title="Sold" />,
    cell: ({ row }) => <Cell value={row.original.sold} colorCoded={false} />,
  }),
  columnHelper.display({
    id: "Tracking Txs",
    header: () => <MinMaxPopver title="Tracking Txs" />,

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
  columnHelper.accessor("open_pos", {
    header: () => <MinMaxPopver title="Open Orders" />,
    cell: ({ row }) => <p>{row.original.open_pos}</p>,
  }),
  columnHelper.display({
    header: "Copied By",
    cell: () => <Identicon string="0xfc18a9ca2da118854f47de5d2e70d0c4e6dc19b0" />,
  }),
  columnHelper.display({
    id: "Actions",
    cell: () => <CopyTradeActionsCell />,
  }),
]
