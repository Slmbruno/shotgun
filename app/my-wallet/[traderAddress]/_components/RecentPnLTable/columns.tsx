import { createColumnHelper } from "@tanstack/react-table"
import { Search } from "lucide-react"

import { Cell } from "~/components/tableCells"
import { Image } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"

import { TempTokenAction } from "."

const columnHelper = createColumnHelper<TempTokenAction>()

export const columns = [
  columnHelper.display({
    header: "Token/Last Active",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Image alt="" src="" className="size-8 rounded-full border border-border" />
        <div>
          <div className="flex items-center gap-1">
            <p>SOL</p>
            <CopyButton text={row.original.name} />
            <Search size={16} />
          </div>
          <p>--/--</p>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Unrealized",
    cell: ({}) => (
      <div className="text-end">
        <Cell value={0} />
        <Cell value={0} percentage />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Realized Profit",
    cell: ({}) => <p>HODL</p>,
  }),
  columnHelper.display({
    header: "Total PRofit",
    cell: ({}) => (
      <div className="text-end">
        <Cell value={0} />
        <Cell value={0} percentage />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Balance",
    cell: ({}) => (
      <div className="text-end">
        <Cell value={0} />
        <p>0.02</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Position",
    cell: () => <p>100%</p>,
  }),
  columnHelper.display({
    header: "Holding Duration",
    cell: () => <p>--/--</p>,
  }),
  columnHelper.display({
    header: "Bought Avg",
    cell: ({}) => (
      <div className="text-end">
        <Cell value={0} />
        <Cell value={0} />
      </div>
    ),
  }),
  columnHelper.display({
    header: "Sold Avg",
    cell: ({}) => (
      <div className="text-end">
        <Cell value={0} />
        <Cell value={0} />
      </div>
    ),
  }),
  columnHelper.display({
    header: "30D Txs",
    cell: () => <p>0/0</p>,
  }),
  columnHelper.display({
    id: "share",
    cell: () => <p>Share</p>,
  }),
]
