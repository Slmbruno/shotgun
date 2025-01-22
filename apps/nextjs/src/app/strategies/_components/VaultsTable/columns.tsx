import { createColumnHelper } from "@tanstack/react-table"

import Identicon from "~/components/Identicon"
import { Cell } from "~/components/tableCells"
import { Button } from "~/components/ui"

import { formatAmount } from "@shotgun/utils/format"

import { Vault } from "../../types"

const columnHelper = createColumnHelper<Vault>()

export const columns = [
  columnHelper.display({
    header: "Vault Name",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Identicon string={row.original.address} />
        <p>{row.original.name}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Realized PnL",
    cell: ({ row }) => (
      <div className="text-end">
        <Cell value={row.original.pnl} />
        <Cell value={row.original.roi} percentage />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Win Rate",
    cell: ({ row }) => <Cell value={row.original.win_rate} percentage colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Runtime",
    cell: ({ row }) => <p>{row.original.runtime}d</p>,
  }),
  columnHelper.display({
    header: "Copiers",
    cell: ({ row }) => <p>{formatAmount(row.original.copiers)}</p>,
  }),
  columnHelper.display({
    header: "TVL",
    cell: ({ row }) => <Cell value={row.original.tvl} />,
  }),
  columnHelper.display({
    id: "copy",
    cell: () => <Button variant="outline">Copy</Button>,
  }),
]
