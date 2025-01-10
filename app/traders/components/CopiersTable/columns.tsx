import { createColumnHelper } from "@tanstack/react-table"
import { Edit, Pause, X } from "lucide-react"

import CopyTradeSheet from "../../[traderAddress]/_components/CopyTradeSheet"
import Identicon from "~/components/Identicon"
import { Cell } from "~/components/tableCells"
import { Button } from "~/components/ui"

import { getTimeDifference } from "~/utils"
import { formatAddress, formatAmount } from "~/utils/format"
import { Copier } from "."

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
    cell: ({}) => <Cell value={23} percentage />,
  }),
  columnHelper.display({
    header: "PnL",
    cell: ({ row }) => <Cell value={row.original.bought} />,
  }),
  columnHelper.display({
    header: "Unr. Gains",
    cell: ({ row }) => <p>{formatAmount(row.original.realized)}</p>,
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
    cell: ({}) => <p>2</p>,
  }),
  columnHelper.display({
    id: "Copy",
    cell: () => (
      <div className="flex w-full gap-4">
        <Button variant="outline" className="w-full gap-2" size="sm">
          <Pause size={16} />
          Pause
        </Button>

        <CopyTradeSheet>
          <Button variant="outline" className="w-full gap-2" size="sm">
            <Edit size={16} />
            Edit
          </Button>
        </CopyTradeSheet>

        <Button variant="outline" className="w-full gap-2" size="sm">
          <X size={16} />
          Stop
        </Button>
      </div>
    ),
  }),
]
