"use client"

import { createColumnHelper } from "@tanstack/react-table"

import { Wallet } from "@shotgun/types/account"

import ActionCell from "./ActionCell"
import BalanceCell from "./BalanceCell"
import CheckboxCell from "./CheckboxCell"
import WalletCell from "./WalletCell"

const columnHelper = createColumnHelper<Wallet>()

export const columns = [
  columnHelper.display({
    header: "",
    id: "Checkbox",
    cell: ({ row }) => <CheckboxCell wallet={row.original} />,
  }),
  columnHelper.display({
    header: "Wallet",
    cell: ({ row }) => <WalletCell wallet={row.original} />,
  }),
  columnHelper.display({
    header: "Balance",
    cell: ({ row }) => <BalanceCell wallet={row.original} />,
  }),
  columnHelper.display({
    id: "Actions",
    cell: ({ row }) => <ActionCell wallet={row.original} />,
  }),
]
