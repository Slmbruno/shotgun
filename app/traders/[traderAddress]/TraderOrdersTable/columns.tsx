import { createColumnHelper } from "@tanstack/react-table"

import { Cell, EntryCell, SizeCell } from "../../../../components/tableCells"
import LiquidationCell from "../../../../components/tableCells/LiquidationCell"
import { Image } from "../../../../components/ui"

import { PROTOCOLS } from "../../../../constants/protocols"
import { Trade } from "../../../../types"
import { getTimeDifference } from "../../../../utils"

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: "Time",
    cell: ({ row }) => (
      <div>
        {getTimeDifference(row.original.open_block_time)}

        <div className="flex items-center gap-1">
          <Image
            alt=""
            src={PROTOCOLS[row.original.protocol].image}
            className="size-3 shrink-0 rounded-full border border-border"
          />
          <p className="text-text-secondary">{PROTOCOLS[row.original.protocol].name}</p>
        </div>
      </div>
    ),
  }),
  columnHelper.display({
    header: "Protocol",
    cell: ({ row }) => (
      <p className="capitalize text-text-secondary">
        {`${PROTOCOLS[row.original.protocol].name} • ${PROTOCOLS[row.original.protocol].chainName.toLowerCase()}`}
      </p>
    ),
  }),
  columnHelper.display({
    header: "Entry",
    cell: ({ row }) => <EntryCell row={row} />,
  }),
  columnHelper.display({
    header: "Size",
    cell: ({ row }) => <SizeCell data={row.original} />,
  }),
  columnHelper.display({
    header: "Leverage",
    cell: ({ row }) => <p>{row.original.leverage.toFixed(1)}x</p>,
  }),
  columnHelper.display({
    header: "Liq. Price",
    cell: ({ row }) => <LiquidationCell data={row.original} />,
  }),
  columnHelper.display({
    header: "Paid Fees",
    cell: ({ row }) => <Cell value={row.original.fee} colorCoded={false} />,
  }),
  columnHelper.display({
    header: "Unr. PnL",
    cell: ({ row }) => <Cell value={row.original.unrealised_pnl} />,
  }),
  columnHelper.display({
    header: "PnL",
    cell: ({ row }) => <Cell value={row.original.realised_pnl} />,
  }),
]
