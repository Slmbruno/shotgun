import { createColumnHelper } from "@tanstack/react-table"

import { TempTokenAction } from "."

const columnHelper = createColumnHelper<TempTokenAction>()

export const columns = [
  columnHelper.display({
    header: "Token/Last Active",
  }),
  columnHelper.display({
    header: "Unrealized",
  }),
  columnHelper.display({
    header: "Total PRofit",
  }),
  columnHelper.display({
    header: "Balance",
  }),
  columnHelper.display({
    header: "Position",
  }),
  columnHelper.display({
    header: "Bought Avg",
  }),
  columnHelper.display({
    header: "Sold Avg",
  }),
  columnHelper.display({
    header: "30D Txs",
  }),
]
