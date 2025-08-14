import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"

import { TopTrader } from "@shotgun/types/trending"
import { formatAmount } from "@shotgun/utils/format"

import SpotTraderCell from "../AllTradesTable/SpotTraderCell"
import RemainingCell from "./RemainingCell"

const columnHelper = createColumnHelper<TopTrader>()

export const columns = [
  columnHelper.display({
    id: "Rank",
    cell: ({ row }) => <p className="text-foreground-tertiary">{row.index + 1}</p>,
  }),
  columnHelper.display({
    header: "Trader",
    cell: ({ row }) => <SpotTraderCell data={row.original} />,
  }),
  // columnHelper.display({
  //   header: "Sol Balance",
  //   cell: ({ row }) => <Cell value={row.original.pnl} precision={2} signed />,
  // }),
  columnHelper.display({
    header: "Bought",
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5">
        <Cell value={row.original.bought_usd} colorCoded={false} />
        <p className="text-foreground-tertiary">
          {formatAmount(row.original.bought, { abbreviate: true })}{" "}
          {row.original.tokenInfo?.metadata.symbol}
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Sold",
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5">
        <Cell value={row.original.sold_usd} colorCoded={false} />
        <p className="text-foreground-tertiary">
          {formatAmount(row.original.sold, { abbreviate: true })}{" "}
          {row.original.tokenInfo?.metadata.symbol}
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: "PnL",
    cell: ({ row }) => <Cell value={row.original.pnl} precision={2} signed />,
  }),
  columnHelper.display({
    header: "Remaining",
    cell: ({ row }) => <RemainingCell row={row.original} />,
  }),
]
