"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { Cell } from "~/components/tableCells"

import { statsKeysLabelMap } from "~/types"
import { Spot } from "../../types"

const columnHelper = createColumnHelper<Spot>()

export const columns = [
  // columnHelper.display({
  //   header: "Account",
  //   cell: ({ row }) => <AccountCell data={row.original} />,
  // }),
  columnHelper.display({
    header: statsKeysLabelMap["pnl"],
    cell: ({ row }) => <Cell value={row.original.pnl} />,
  }),
  columnHelper.display({
    header: statsKeysLabelMap["losses"],
    cell: ({ row }) => <Cell colorCoded={false} value={row.original.losses} />,
  }),
  columnHelper.display({
    header: statsKeysLabelMap["roi"],
    cell: ({ row }) => <Cell percentage value={row.original.roi} />,
  }),
  columnHelper.display({
    header: statsKeysLabelMap["wins"],
    cell: ({ row }) => <p>{row.original.wins}</p>,
  }),

  columnHelper.display({
    header: statsKeysLabelMap["win_rate"],
    cell: ({ row }) => <Cell percentage colorCoded={false} value={row.original.win_rate} />,
  }),
]
